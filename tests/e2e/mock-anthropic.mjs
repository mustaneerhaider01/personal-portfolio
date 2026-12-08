// Minimal stand-in for the Anthropic Messages API, used by the e2e tests so the
// real /api/chat route can be exercised without an API key or network access.
// It streams SSE events exactly like the API and remembers the last request body.
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_ANTHROPIC_PORT ?? 4010);
const requests = [];

function replyFor(body) {
  const last = body.messages?.at(-1);
  const text = typeof last?.content === "string" ? last.content : "";
  if (/hire|work together|project|quote/i.test(text)) {
    return "That sounds like a great fit for **AI agent development**. Share the details in the [contact page](/contact) and Mustaneer will reply with next steps.";
  }
  if (/python|weather|capital/i.test(text)) {
    return "I can only help with questions about Mustaneer's work, so I'll pass on that one.";
  }
  return "Mustaneer recently built the **TechEmulsion CRM**, an internal outreach CRM with an OAuth 2.1-secured MCP server. See [the project page](/projects/techemulsion-crm).";
}

const sse = (event, data) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/__requests") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(requests));
    return;
  }
  if (req.method === "GET" && req.url === "/__health") {
    res.writeHead(200).end("ok");
    return;
  }
  if (req.method !== "POST" || !req.url?.startsWith("/v1/messages")) {
    res.writeHead(404).end();
    return;
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  const authenticated = Boolean(req.headers["x-api-key"] || req.headers.authorization);
  requests.push({ authenticated, body });

  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
  const usage = { input_tokens: 12, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 2400 };
  res.write(
    sse("message_start", {
      type: "message_start",
      message: { id: "msg_mock", type: "message", role: "assistant", model: body.model, content: [], stop_reason: null, stop_sequence: null, usage },
    }),
  );
  res.write(sse("content_block_start", { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } }));
  const words = replyFor(body).split(/(?<= )/);
  for (const word of words) {
    res.write(sse("content_block_delta", { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: word } }));
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  res.write(sse("content_block_stop", { type: "content_block_stop", index: 0 }));
  res.write(sse("message_delta", { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: words.length } }));
  res.write(sse("message_stop", { type: "message_stop" }));
  res.end();
}).listen(PORT, () => console.log(`mock anthropic listening on ${PORT}`));
