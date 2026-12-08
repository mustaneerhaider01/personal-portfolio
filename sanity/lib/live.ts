import "server-only";

import { defineLive } from "next-sanity/live";

import { client } from "./client";

/**
 * Optional read token. Without it, Live still streams updates for published
 * content; with it, drafts can be previewed via draft mode.
 */
const token = process.env.SANITY_API_READ_TOKEN || false;

export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: token,
  browserToken: token,
});
