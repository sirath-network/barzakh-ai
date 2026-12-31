const upstream = require("@ai-sdk/provider-utils");
const { InvalidArgumentError, JSONParseError, TypeValidationError } = require("@ai-sdk/provider");

const validatorSymbol = Symbol.for("vercel.ai.validator");

// SDK 4 reads these results synchronously when parsing messages and tool arguments.
function safeValidateTypes({ value, schema }) {
  try {
    if (schema[validatorSymbol] && !schema.validate) return { success: true, value };
    const parsed = schema[validatorSymbol] ? schema.validate(value) : schema.safeParse(value);
    if (parsed.success) {
      return { success: true, value: schema[validatorSymbol] ? parsed.value : parsed.data };
    }
    return { success: false, error: TypeValidationError.wrap({ value, cause: parsed.error }) };
  } catch (cause) {
    return { success: false, error: TypeValidationError.wrap({ value, cause }) };
  }
}

function safeParseJSON({ text, schema }) {
  try {
    const value = upstream.secureJsonParse(text);
    const parsed = schema ? safeValidateTypes({ value, schema }) : { success: true, value };
    return parsed.success ? { ...parsed, rawValue: value } : parsed;
  } catch (cause) {
    return { success: false, error: new JSONParseError({ text, cause }) };
  }
}

function parseProviderOptions({ provider, providerOptions, schema }) {
  const value = providerOptions?.[provider];
  if (value == null) return undefined;
  const parsed = safeValidateTypes({ value, schema });
  if (parsed.success) return parsed.value;
  throw new InvalidArgumentError({
    argument: "providerOptions",
    message: `invalid ${provider} provider options`,
    cause: parsed.error,
  });
}

module.exports = {
  ...upstream,
  createEventSourceParserStream: () => new upstream.EventSourceParserStream(),
  parseProviderOptions,
  safeParseJSON,
  safeValidateTypes,
  validatorSymbol,
};
