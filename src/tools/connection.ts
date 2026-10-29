import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { isConnected, getPort } from "../bridge.js";

export function registerConnectionTools(server: McpServer) {
  server.registerTool(
    "get_connection_status",
    {
      description: "Check if Premiere Pro is connected to the MCP bridge",
      inputSchema: {},
    },
    async () => ({
      content: [{
        type: "text",
        text: JSON.stringify({ connected: isConnected(), wsPort: getPort() }),
      }],
    })
  );
}
