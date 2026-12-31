import assert from "node:assert/strict";
import { test } from "node:test";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText, streamText, tool } from "ai";
import { z } from "zod";

test("chat sends Zod 4 tool parameters and validates the provider's tool call", async () => {
  const provider = createOpenAI({
    apiKey: "test",
    fetch: async (_url, init) => {
      const request = JSON.parse(String(init?.body));
      assert.equal(request.tools[0].function.parameters.properties.city.type, "string");
      return Response.json({
        id: "response", created: 1, model: "test",
        choices: [{
          index: 0,
          message: {
            role: "assistant", content: null,
            tool_calls: [{ id: "call", type: "function", function: { name: "weather", arguments: '{"city":"Jakarta"}' } }],
          },
          finish_reason: "tool_calls",
        }],
        usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
      });
    },
  });
  const result = await generateText({
    model: provider("test"), prompt: "Weather in Jakarta?", maxRetries: 0,
    tools: { weather: tool({ parameters: z.object({ city: z.string() }), execute: async ({ city }) => city }) },
  });
  assert.equal(result.toolResults[0]?.result, "Jakarta");
});

test("chat streams text through the installed provider", async () => {
  const chunk = { choices: [{ index: 0, delta: { content: "hello" }, finish_reason: "stop" }] };
  const provider = createOpenAI({
    apiKey: "test",
    fetch: async () => new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`, {
      headers: { "Content-Type": "text/event-stream" },
    }),
  });
  const result = streamText({ model: provider("test"), prompt: "Hello", maxRetries: 0 });
  let text = "";
  for await (const part of result.textStream) text += part;
  assert.equal(text, "hello");
});
