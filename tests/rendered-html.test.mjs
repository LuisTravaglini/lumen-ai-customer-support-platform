import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Lumen product shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Lumen — AI Customer Support Platform<\/title>/i);
  assert.match(html, /Enterprise customer support operations powered by AI/i);
  assert.match(html, />Inbox</);
  assert.match(html, />AI Copilot</);
  assert.match(html, />Automations</);
  assert.match(html, />Knowledge</);
  assert.match(html, />Analytics</);
});

test("renders the initial customer support workflow", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /Unable to access our enterprise workspace/);
  assert.match(html, /Northstar Labs/);
  assert.match(html, /Lumen AI detected a critical incident/);
  assert.match(html, /Draft with AI/);
  assert.match(html, /Customer context/);
});

test("does not expose credentials in server-rendered HTML", async () => {
  const response = await render();
  const html = await response.text();

  assert.doesNotMatch(html, /OPENAI_API_KEY/);
  assert.doesNotMatch(html, /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/);
});
