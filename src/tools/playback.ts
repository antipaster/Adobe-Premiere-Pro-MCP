import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callPremiere, toolResult } from "../bridge.js";

export function registerPlaybackTools(server: McpServer) {

  server.registerTool(
    "set_playhead",
    {
      description: "Set the playhead (CTI) position on the active sequence",
      inputSchema: {
        time: z.number().describe("Time in seconds"),
      },
    },
    async ({ time }) => toolResult(await callPremiere("setPlayhead", [time]))
  );

  server.registerTool(
    "get_playhead",
    {
      description: "Get the current playhead position",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getPlayhead"))
  );

  server.registerTool(
    "play",
    {
      description: "Start playback of the active sequence",
      inputSchema: {
        speed: z.number().optional().describe("Playback speed multiplier (1 = normal, -1 = reverse, 2 = 2x, etc.)"),
      },
    },
    async ({ speed }) => toolResult(await callPremiere("play", [speed ?? 1]))
  );

  server.registerTool(
    "stop",
    {
      description: "Stop playback of the active sequence",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("stop"))
  );

  server.registerTool(
    "step_forward",
    {
      description: "Step forward by a number of frames",
      inputSchema: {
        frames: z.number().optional().describe("Number of frames to step (default: 1)"),
      },
    },
    async ({ frames }) => toolResult(await callPremiere("stepForward", [frames || 1]))
  );

  server.registerTool(
    "step_backward",
    {
      description: "Step backward by a number of frames",
      inputSchema: {
        frames: z.number().optional().describe("Number of frames to step (default: 1)"),
      },
    },
    async ({ frames }) => toolResult(await callPremiere("stepBackward", [frames || 1]))
  );

  server.registerTool(
    "go_to_in_point",
    {
      description: "Move the playhead to the sequence in point",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("goToInPoint"))
  );

  server.registerTool(
    "go_to_out_point",
    {
      description: "Move the playhead to the sequence out point",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("goToOutPoint"))
  );

  server.registerTool(
    "go_to_start",
    {
      description: "Move the playhead to the start of the sequence",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("goToStart"))
  );

  server.registerTool(
    "go_to_end",
    {
      description: "Move the playhead to the end of the sequence",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("goToEnd"))
  );

  server.registerTool(
    "go_to_next_edit",
    {
      description: "Move the playhead to the next edit point (cut) on the timeline",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("goToNextEdit"))
  );

  server.registerTool(
    "go_to_previous_edit",
    {
      description: "Move the playhead to the previous edit point (cut) on the timeline",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("goToPreviousEdit"))
  );

  server.registerTool(
    "open_in_source_monitor",
    {
      description: "Open a project item in the Source Monitor",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item to open"),
      },
    },
    async ({ nodeId }) => toolResult(await callPremiere("openInSourceMonitor", [nodeId]))
  );

  server.registerTool(
    "get_source_monitor_clip",
    {
      description: "Get info about the clip currently loaded in the Source Monitor",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getSourceMonitorClip"))
  );

  server.registerTool(
    "set_source_in_out",
    {
      description: "Set in and out points on the clip in the Source Monitor",
      inputSchema: {
        inPoint: z.number().optional().describe("In point in seconds"),
        outPoint: z.number().optional().describe("Out point in seconds"),
      },
    },
    async ({ inPoint, outPoint }) =>
      toolResult(await callPremiere("setSourceInOut", [inPoint ?? -1, outPoint ?? -1]))
  );

  server.registerTool(
    "set_workspace",
    {
      description: "Switch to a specific workspace layout",
      inputSchema: {
        workspaceName: z.string().describe("Name of the workspace (e.g. 'Editing', 'Color', 'Audio', 'Effects', 'Graphics')"),
      },
    },
    async ({ workspaceName }) =>
      toolResult(await callPremiere("setWorkspace", [workspaceName]))
  );

  server.registerTool(
    "set_label_defaults",
    {
      description: "Get the current zoom level and visible range of the timeline",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getTimelineZoom"))
  );
}
