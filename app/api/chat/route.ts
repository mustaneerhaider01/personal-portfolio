import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

import { buildSystemPrompt, estimateTokens } from "@/lib/chat/system-prompt";
import { checkRateLimit, clientIp } from "@/lib/chat/rate-limit";
import { CHAT_LIMITS } from "@/lib/chat/types";
import { getSiteContent } from "@/lib/content";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = "claude-haiku-5-5";
/** Answers are short by design; this caps the cost of any single reply. */
const MAX_TOKENS = 450;

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(4000),
      }),
    )
    .min(1)
    .max(40),
});

let anthropic: Anthropic | null = null;
function getClient(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  anthropic ??= new Anthropic();
  return anthropic;
}

function json(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers });
}

/** Only accept requests from this site's own pages. */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Keep only the most recent turns, make sure the window starts with a user
 * message, and cap each user message's length.
 */
function trimHistory(messages: z.infer<typeof bodySchema>["messages"]): Anthropic.MessageParam[] {
  const recent = messages.slice(-CHAT_LIMITS.historyWindow);
  const firstUser = recent.findIndex((message) => message.role === "user");
  return recent.slice(Math.max(0, firstUser)).map((message) => ({
    role: message.role,
    content: message.role === "user" ? message.content.slice(0, CHAT_LIMITS.maxInputChars) : message.content,
  }));
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json(403, "Forbidden");

  const limit = checkRateLimit(clientIp(request.headers));
  if (!limit.ok) {
    return json(429, "You're sending messages a little fast. Please try again shortly.", {
      "Retry-After": String(limit.retryAfter),
    });
  }

  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await request.json());
  } catch {
    return json(400, "Invalid request.");
  }

  const messages = trimHistory(parsed.messages);
  const last = messages.at(-1);
  if (!last || last.role !== "user") return json(400, "The last message must come from the visitor.");

  const client = getClient();
  if (!client) return json(503, "The assistant is offline right now. Please use the contact form instead.");

  const content = await getSiteContent();
  const system = buildSystemPrompt(content);
  if (process.env.NODE_ENV !== "production") {
    console.info(`[chat] system prompt ≈ ${estimateTokens(system)} tokens`);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const response = client.messages.stream(
          {
            model: MODEL,
            max_tokens: MAX_TOKENS,
            // Short factual answers don't need reasoning; this keeps latency and cost low.
            thinking: { type: "disabled" },
            output_config: { effort: "low" },
            system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
            messages,
          },
          { signal: request.signal },
        );

        for await (const event of response) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }

        const final = await response.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\nI can't help with that one. Ask me about the work, projects or services instead."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("…"));
        }
        if (process.env.NODE_ENV !== "production") {
          const { input_tokens, output_tokens, cache_read_input_tokens, cache_creation_input_tokens } = final.usage;
          console.info(
            `[chat] usage in=${input_tokens} out=${output_tokens} cache_read=${cache_read_input_tokens ?? 0} cache_write=${cache_creation_input_tokens ?? 0}`,
          );
        }
      } catch (error) {
        if (!request.signal.aborted) {
          console.error("[chat] stream failed", error instanceof Anthropic.APIError ? error.status : error);
          controller.enqueue(
            encoder.encode(
              error instanceof Anthropic.RateLimitError
                ? "The assistant is busy right now. Please try again in a minute."
                : "Sorry, something went wrong on my side. Please try again, or use the [contact page](/contact).",
            ),
          );
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed because the visitor navigated away.
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
