import Anthropic from "@anthropic-ai/sdk";
import { betaJSONSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/beta/json-schema";

const MODELS = {
  haiku: {
    model: "claude-haiku-5-5",
    // At "low" Haiku skipped rules of the long prompts, such as which year a
    // date without one belongs to.
    effort: "medium",
    hasFallback: false,
  },
  opus: {
    model: "claude-opus-5-6",
    effort: "low",
    // If a safety filter declines a harmless message, another model answers it.
    // Haiku has no such fallback.
    hasFallback: true,
  },
} as const;

export class ClaudeJsonError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryAfterMs = 0,
  ) {
    super(message);
    this.name = "ClaudeJsonError";
  }
}

function retryAfterMs(value: string | null | undefined) {
  if (!value) return 0;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1_000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? 0 : Math.max(0, date - Date.now());
}

/**
 * Maps text (and optionally an image) to one JSON object that follows `schema`.
 * `instructions` must stay the same between requests, because each text is
 * cached; put the most widely shared one first. Anything that changes, such as
 * today's date, goes in `volatileInstructions`.
 *
 * A timeout throws an error named "AbortError"; every other failure throws
 * ClaudeJsonError. Nothing is retried here: callers own their time budget.
 */
export async function askClaudeForJson(input: {
  purpose: string;
  model: keyof typeof MODELS;
  instructions: string[];
  volatileInstructions?: string;
  content: Anthropic.Beta.BetaContentBlockParam[];
  schema: object;
  timeoutMs: number;
}): Promise<any> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new ClaudeJsonError("ANTHROPIC_API_KEY is not configured", 503);

  const settings = MODELS[input.model];
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: input.timeoutMs });
  // Limits such as "maximum" are not part of the API's schema support; the
  // helper moves them into the field descriptions.
  const { type, schema } = betaJSONSchemaOutputFormat(input.schema as any);

  let response: Anthropic.Beta.BetaMessage;
  try {
    response = await client.beta.messages.create({
      model: settings.model,
      max_tokens: 8_000,
      output_config: { effort: settings.effort, format: { type, schema } },
      ...(settings.hasFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      system: [
        ...input.instructions.map(text => ({ type: "text" as const, text, cache_control: { type: "ephemeral" as const } })),
        ...(input.volatileInstructions ? [{ type: "text" as const, text: input.volatileInstructions }] : []),
      ],
      messages: [{ role: "user", content: input.content }],
    });
  } catch (error) {
    if (error instanceof Anthropic.APIConnectionTimeoutError) {
      const timeout = new Error("Claude request timed out");
      timeout.name = "AbortError";
      throw timeout;
    }
    if (error instanceof Anthropic.APIConnectionError) throw new ClaudeJsonError(error.message, 502);
    if (error instanceof Anthropic.APIError) {
      throw new ClaudeJsonError(error.message, error.status || 502, retryAfterMs(error.headers?.get("retry-after")));
    }
    throw error;
  }

  // Token counts only, never the message: shows the real cost per request.
  console.info(JSON.stringify({
    level: "info",
    msg: "claude_usage",
    purpose: input.purpose,
    model: response.model,
    input: response.usage.input_tokens,
    cacheWrite: response.usage.cache_creation_input_tokens,
    cacheRead: response.usage.cache_read_input_tokens,
    output: response.usage.output_tokens,
  }));

  if (response.stop_reason !== "end_turn") {
    // A refusal would be refused again; the other stops can succeed on a retry.
    throw new ClaudeJsonError(`Claude returned no usable answer (${response.stop_reason})`, response.stop_reason === "refusal" ? 422 : 502);
  }
  const text = response.content.filter(block => block.type === "text").at(-1)?.text;
  if (!text) throw new ClaudeJsonError("Claude returned an empty answer", 502);
  try {
    return JSON.parse(text);
  } catch {
    throw new ClaudeJsonError("Claude returned invalid JSON", 502);
  }
}
