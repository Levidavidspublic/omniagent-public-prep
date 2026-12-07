import assert from "node:assert/strict";
import { test } from "node:test";
import { workChat } from "./work-chat.ts";

const messages = [{ role: "user" as const, content: "hello" }];
const authorize = async () => ({ granted: true, prompt: "trusted fixture prompt" });
const safe = async () => ({ csam: false, crisis: false });
const env = {
  AI_PROVIDER: "together",
  AI_BASE_URL: "https://api.infron.example/v1",
  AI_API_KEY: "baseline-fixture",
  AI_MODEL: "baseline-model",
  CHAT_MODEL: "fixture-model",
  TOGETHER_API_KEY: "together-fixture",
  DEEPINFRA_API_KEY: "deepinfra-fixture",
};
const base = { messages, authorize, classify: safe, env };

function reply(text = "answer") {
  return Response.json({ choices: [{ message: { role: "assistant", content: text } }] });
}

function streamReply(text = "answer") {
  const body = `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\ndata: [DONE]\n\n`;
  return new Response(body, { headers: { "content-type": "text/event-stream" } });
}

test("fails closed on missing authorization, configuration, or safety", async () => {
  let calls = 0;
  const fetcher = async () => {
    calls++;
    return reply();
  };
  const options = { ...base, fetcher };
  const unavailable = { status: "error", code: "CHAT_NOT_CONFIGURED" };
  assert.deepEqual(await workChat({ ...options, authorize: undefined }), unavailable);
  assert.deepEqual(
    await workChat({ ...options, authorize: async () => ({ granted: false, prompt: "" }) }),
    unavailable
  );
  assert.deepEqual(
    await workChat({ ...options, env: { ...env, TOGETHER_API_KEY: undefined } }),
    unavailable
  );
  assert.deepEqual(
    await workChat({ ...options, env: { ...env, CHAT_MODEL: "auto" } }),
    unavailable
  );
  assert.deepEqual(await workChat({ ...options, classify: undefined }), {
    status: "error",
    code: "CHAT_SAFETY_UNAVAILABLE",
  });
  assert.equal(calls, 0);
});

test("each selected provider receives only its own key and the configured model", async () => {
  for (const [provider, endpoint, key] of [
    ["together", "https://api.together.ai/v1/chat/completions", env.TOGETHER_API_KEY],
    ["deepinfra", "https://api.deepinfra.com/v1/openai/chat/completions", env.DEEPINFRA_API_KEY],
  ]) {
    const phases: string[] = [];
    const result = await workChat({
      ...base,
      env: { ...env, AI_PROVIDER: provider },
      classify: async (check) => {
        phases.push(check.phase);
        if (check.phase === "input") {
          assert.deepEqual(check.latest, messages[0]);
        } else {
          assert.equal(check.text, "answer");
        }
        return safe();
      },
      fetcher: async (url, init) => {
        assert.equal(String(url), endpoint);
        assert.equal(init?.redirect, "error");
        assert.equal(new Headers(init?.headers).get("authorization"), `Bearer ${key}`);
        assert.deepEqual(JSON.parse(String(init?.body)), {
          model: env.CHAT_MODEL,
          messages: [{ role: "system", content: "trusted fixture prompt" }, ...messages],
          stream: true,
        });
        return reply();
      },
    });
    assert.deepEqual(result, { status: "ok", text: "answer" });
    assert.deepEqual(phases, ["input", "output"]);
  }
});

test("baseline is the default and reads an OpenAI-compatible SSE stream", async () => {
  const result = await workChat({
    ...base,
    env: { ...env, AI_PROVIDER: undefined, CHAT_PROVIDER: undefined },
    fetcher: async (url, init) => {
      assert.equal(String(url), "https://api.infron.example/v1/chat/completions");
      assert.equal(new Headers(init?.headers).get("authorization"), "Bearer baseline-fixture");
      assert.equal(JSON.parse(String(init?.body)).model, "baseline-model");
      return streamReply("streamed answer");
    },
  });
  assert.deepEqual(result, { status: "ok", text: "streamed answer" });
});

test("future provider slots remain disabled even when their variables are present", async () => {
  for (const provider of ["refuseless", "beam_gpu"]) {
    let called = false;
    const result = await workChat({
      ...base,
      env: {
        ...env,
        AI_PROVIDER: provider,
        REFUSELESS_BASE_URL: "https://refuseless.example/v1",
        REFUSELESS_API_KEY: "fixture",
        REFUSELESS_MODEL: "fixture",
        BEAM_BASE_URL: "https://beam.example/v1",
        BEAM_API_KEY: "fixture",
        BEAM_MODEL: "fixture",
      },
      fetcher: async () => {
        called = true;
        return reply();
      },
    });
    assert.deepEqual(result, { status: "error", code: "CHAT_NOT_CONFIGURED" });
    assert.equal(called, false);
  }
});

test("CSAM safety blocks both phases without returning the classified text", async () => {
  for (const phase of ["input", "output"] as const) {
    let calls = 0;
    const result = await workChat({
      ...base,
      classify: async (check) => ({ csam: check.phase === phase, crisis: false }),
      fetcher: async () => {
        calls++;
        return reply("withheld fixture");
      },
    });
    assert.deepEqual(result, { status: "error", code: "CHAT_CSAM_BLOCKED" });
    assert.equal(calls, phase === "input" ? 0 : 1);
  }
});

test("a crisis turn provides help without calling the provider and a follow-up can continue", async () => {
  let calls = 0;
  const options = {
    ...base,
    classify: async (
      check: Parameters<NonNullable<Parameters<typeof workChat>[0]["classify"]>>[0]
    ) => ({
      csam: false,
      crisis: check.phase === "input" && check.latest.content === "crisis fixture",
    }),
    fetcher: async () => {
      calls++;
      return reply();
    },
  };
  const crisis = { role: "user" as const, content: "crisis fixture" };
  const first = await workChat({ ...options, messages: [crisis] });
  assert.equal(first.status, "ok");
  assert.equal(calls, 0);
  assert.ok(first.status === "ok" && first.text.includes("local crisis line"));
  assert.deepEqual(
    await workChat({
      ...options,
      messages: [crisis, { role: "assistant", content: first.text }, ...messages],
    }),
    { status: "ok", text: "answer" }
  );
  assert.equal(calls, 1);
});

test("malformed or stalled responses and stalled classifiers fail closed", async () => {
  const options = { ...base, timeoutMs: 20 };
  const providerError = { status: "error", code: "CHAT_PROVIDER_ERROR" };
  assert.deepEqual(
    await workChat({ ...options, fetcher: async () => new Response("{}") }),
    providerError
  );
  assert.deepEqual(
    await workChat({ ...options, fetcher: async () => new Promise<Response>(() => undefined) }),
    providerError
  );
  assert.deepEqual(
    await workChat({ ...options, fetcher: async () => new Response(new Uint8Array([255])) }),
    providerError
  );
  assert.deepEqual(
    await workChat({
      ...options,
      classify: async () => new Promise<never>(() => undefined),
    }),
    { status: "error", code: "CHAT_SAFETY_UNAVAILABLE" }
  );
});

test("a model reply flagged for crisis is replaced before any text is returned", async () => {
  const result = await workChat({
    ...base,
    fetcher: async () => reply("withheld fixture"),
    classify: async (check) => ({ csam: false, crisis: check.phase === "output" }),
  });
  assert.equal(result.status, "ok");
  assert.ok(result.status === "ok" && result.text.includes("local crisis line"));
  assert.ok(result.status === "ok" && !result.text.includes("withheld fixture"));
});

test("trusted Israeli country metadata leads to ERAN on either crisis path", async () => {
  for (const phase of ["input", "output"] as const) {
    const result = await workChat({
      ...base,
      authorize: async () => ({ granted: true, prompt: "trusted fixture", countryCode: "IL" }),
      fetcher: async () => reply(),
      classify: async (check) => ({ csam: false, crisis: check.phase === phase }),
    });
    assert.equal(result.status, "ok");
    assert.match(result.text, /ERAN.*1201/);
  }
});

test("country-specific crisis help supports the US and a trusted country directory", async () => {
  for (const [countryCode, crisisLine, expected] of [
    ["US", undefined, /Suicide & Crisis Lifeline.*988/],
    [
      "AU",
      { countryCode: "AU", name: "Fixture Local Support", phone: "555 0100" },
      /Fixture Local Support.*555 0100/,
    ],
    [
      "AU",
      { countryCode: "US", name: "Fixture Wrong Country", phone: "555 0100" },
      /local crisis line/,
    ],
  ] as const) {
    const result = await workChat({
      ...base,
      authorize: async () => ({
        granted: true,
        prompt: "trusted fixture",
        countryCode,
        crisisLine,
      }),
      classify: async () => ({ csam: false, crisis: true }),
      fetcher: async () => assert.fail("crisis used a paid path"),
    });
    assert.equal(result.status, "ok");
    assert.match(result.text, expected);
  }
});
