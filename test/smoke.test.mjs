// Boots the built server over stdio and checks that every tool registers and
// the one tool that doesn't need Premiere Pro answers. Run `npm run build` first.
import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("server starts and registers its tools", async (t) => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["dist/server.js"],
    // Port 0 lets the bridge bind any free port, so a running instance doesn't clash.
    env: { ...process.env, PPRO_MCP_PORT: "0" },
    stderr: "ignore",
  });
  const client = new Client({ name: "smoke-test", version: "0.0.0" });
  await client.connect(transport);
  t.after(() => client.close());

  const { tools } = await client.listTools();
  if (process.env.SMOKE_DUMP) writeFileSync(process.env.SMOKE_DUMP, JSON.stringify(tools, null, 2));

  assert.ok(tools.length >= 170, `expected 170+ tools, got ${tools.length}`);
  const names = tools.map((tool) => tool.name);
  assert.equal(new Set(names).size, names.length, "tool names must be unique");
  for (const tool of tools) {
    assert.ok(tool.description, `${tool.name} has no description`);
    assert.equal(tool.inputSchema.type, "object", `${tool.name} input schema is not an object`);
  }

  const status = await client.callTool({ name: "get_connection_status", arguments: {} });
  const body = JSON.parse(status.content[0].text);
  assert.equal(body.connected, false);
});
