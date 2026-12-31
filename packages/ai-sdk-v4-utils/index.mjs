export * from "@ai-sdk/provider-utils";
import compat from "./index.cjs";

export const {
  createEventSourceParserStream,
  parseProviderOptions,
  safeParseJSON,
  safeValidateTypes,
  validatorSymbol,
} = compat;
