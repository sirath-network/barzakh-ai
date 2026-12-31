export * from "@ai-sdk/provider-utils";

export interface ToolCall<NAME extends string, ARGS> {
  toolCallId: string;
  toolName: NAME;
  args: ARGS;
}

export interface ToolResult<NAME extends string, ARGS, RESULT> extends ToolCall<NAME, ARGS> {
  result: RESULT;
}

export type CoreToolCall<NAME extends string, ARGS> = ToolCall<NAME, ARGS>;
export type CoreToolResult<NAME extends string, ARGS, RESULT> = ToolResult<NAME, ARGS, RESULT>;

import type { EventSourceParserStream, ValidationResult } from "@ai-sdk/provider-utils";
import type { ZodType } from "zod";

export type { IdGenerator as IDGenerator } from "@ai-sdk/provider-utils";

export const validatorSymbol: unique symbol;
export interface Validator<T = unknown> {
  readonly [validatorSymbol]: true;
  readonly validate?: (value: unknown) => ValidationResult<T>;
}

type SyncSchema<T> = Validator<T> | ZodType<T>;
type Parsed<T> = { success: true; value: T; rawValue: unknown } | { success: false; error: Error };

export function createEventSourceParserStream(): EventSourceParserStream;
export function safeValidateTypes<T>(options: { value: unknown; schema: SyncSchema<T> }): ValidationResult<T>;
export function safeParseJSON<T = unknown>(options: { text: string; schema?: SyncSchema<T> }): Parsed<T>;
export function parseProviderOptions<T>(options: {
  provider: string;
  providerOptions?: Record<string, unknown>;
  schema: SyncSchema<T>;
}): T | undefined;
