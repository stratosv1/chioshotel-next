import Anthropic from "@anthropic-ai/sdk";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { getVercelOidcToken } from "@vercel/oidc";

// Claude is called through Vercel AI Gateway. On Vercel the project's own OIDC
// token signs the request, so there is no provider key to store or rotate.
// AI_GATEWAY_API_KEY is only for running outside Vercel.
const GATEWAY_URL = "https://ai-gateway.vercel.sh";
const DEFAULT_MODEL = "anthropic/claude-haiku-5.5";

export class ClaudeRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryAfterMs = 0,
  ) {
    super(message);
    this.name = "ClaudeRequestError";
  }
}

function retryAfterMs(value: string | null | undefined) {
  if (!value) return 0;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1_000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? 0 : Math.max(0, date - Date.now());
}

type JsonObjectSchema = { readonly type: "object"; readonly [key: string]: unknown };

/** One request to Claude whose answer must match a JSON Schema. */
export async function askClaudeForJson(input: {
  purpose: string;
  /** Texts that stay the same between calls, so each one is cached. */
  instructions: string[];
  /** Text that changes between calls, such as today's date. */
  callInstructions: string;
  content: Anthropic.ContentBlockParam[];
  schema: JsonObjectSchema;
  timeoutMs: number;
}): Promise<any> {
  const model = process.env.CLAUDE_ASSISTANT_MODEL || DEFAULT_MODEL;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), input.timeoutMs);

  try {
    // The token rotates, so it is read on every request.
    const token = process.env.AI_GATEWAY_API_KEY || await getVercelOidcToken();
    const client = new Anthropic({ apiKey: token, baseURL: GATEWAY_URL, maxRetries: 0 });
    const response = await client.messages.create({
      model,
      // Thinking counts toward this limit too.
      max_tokens: 8_000,
      system: [
        ...input.instructions.map((text) => ({ type: "text" as const, text, cache_control: { type: "ephemeral" as const } })),
        { type: "text", text: input.callInstructions },
      ],
      messages: [{ role: "user", content: input.content }],
      output_config: {
        // At "low" Haiku skipped rules of the long prompt, such as which year
        // a date without one belongs to.
        effort: "medium",
        format: { type: "json_schema", schema: jsonSchemaOutputFormat(input.schema as any).schema },
      },
    }, { signal: controller.signal });

    console.info(JSON.stringify({
      level: "info",
      msg: "claude_usage",
      purpose: input.purpose,
      model,
      input: response.usage.input_tokens,
      cacheWrite: response.usage.cache_creation_input_tokens,
      cacheRead: response.usage.cache_read_input_tokens,
      output: response.usage.output_tokens,
    }));

    if (response.stop_reason !== "end_turn") {
      throw new ClaudeRequestError(`Claude stopped without a usable answer (${response.stop_reason})`, 502);
    }
    const text = response.content.findLast((block) => block.type === "text")?.text;
    if (!text) throw new ClaudeRequestError("Claude returned an empty answer", 502);
    return JSON.parse(text);
  } catch (error) {
    if (controller.signal.aborted) throw new DOMException("Claude request timed out", "AbortError");
    if (error instanceof Anthropic.APIConnectionError) throw new ClaudeRequestError(error.message, 503);
    if (error instanceof Anthropic.APIError) {
      throw new ClaudeRequestError(error.message, error.status || 502, retryAfterMs(error.headers?.get("retry-after")));
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
