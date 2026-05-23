import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const MODELS = {
  scheduler: "claude-sonnet-4-5",
  parser: "claude-haiku-4-5",
  tutor: "claude-sonnet-4-5",
} as const;
