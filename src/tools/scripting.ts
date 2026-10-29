import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callPremiere, toolResult } from "../bridge.js";

export function registerScriptingTools(server: McpServer) {

  server.registerTool(
    "execute_extendscript",
    {
      description: "Execute arbitrary ExtendScript code in Premiere Pro. Use for operations not covered by other tools. Returns the result as JSON.",
      inputSchema: {
        script: z.string().describe("ExtendScript code to execute. Must return a JSON.stringify'd result."),
      },
    },
    async ({ script }) =>
      toolResult(await callPremiere("executeScript", [script]))
  );

  server.registerTool(
    "execute_qe_script",
    {
      description: "Execute ExtendScript code using the QE (Quantum Engine) DOM. Enables access to internal Premiere functions not in the public API.",
      inputSchema: {
        script: z.string().describe("ExtendScript code using qe.* objects. Must return a JSON.stringify'd result."),
      },
    },
    async ({ script }) =>
      toolResult(await callPremiere("executeScript", ["app.enableQE(); " + script]))
  );

  server.registerTool(
    "get_app_version",
    {
      description: "Get the Premiere Pro application version and build info",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getAppVersion"))
  );

  server.registerTool(
    "undo",
    {
      description: "Undo the last action in Premiere Pro",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("undo"))
  );

  server.registerTool(
    "redo",
    {
      description: "Redo the last undone action",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("redo"))
  );
}
