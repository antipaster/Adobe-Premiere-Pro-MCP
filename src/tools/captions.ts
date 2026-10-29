import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callPremiere, toolResult } from "../bridge.js";

export function registerCaptionTools(server: McpServer) {

  server.registerTool(
    "get_caption_tracks",
    {
      description: "Get all caption/subtitle tracks on the active sequence",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getCaptionTracks"))
  );

  server.registerTool(
    "add_caption_track",
    {
      description: "Add a new caption/subtitle track to the active sequence",
      inputSchema: {
        format: z.enum(["srt", "cea608", "cea708", "teletext", "open"]).optional().describe("Caption format (default: open/burned-in)"),
      },
    },
    async ({ format }) =>
      toolResult(await callPremiere("addCaptionTrack", [format || "open"]))
  );

  server.registerTool(
    "add_caption",
    {
      description: "Add a caption/subtitle segment to a caption track",
      inputSchema: {
        trackIndex: z.number().optional().describe("Caption track index (default: 0)"),
        startTime: z.number().describe("Start time in seconds"),
        endTime: z.number().describe("End time in seconds"),
        text: z.string().describe("Caption text content"),
      },
    },
    async ({ trackIndex, startTime, endTime, text }) =>
      toolResult(await callPremiere("addCaption", [trackIndex ?? 0, startTime, endTime, text]))
  );

  server.registerTool(
    "get_captions",
    {
      description: "Get all caption segments from a caption track",
      inputSchema: {
        trackIndex: z.number().optional().describe("Caption track index (default: 0)"),
      },
    },
    async ({ trackIndex }) =>
      toolResult(await callPremiere("getCaptions", [trackIndex ?? 0]))
  );

  server.registerTool(
    "update_caption",
    {
      description: "Update the text or timing of an existing caption segment",
      inputSchema: {
        trackIndex: z.number().describe("Caption track index"),
        captionIndex: z.number().describe("Caption segment index"),
        text: z.string().optional().describe("New caption text"),
        startTime: z.number().optional().describe("New start time in seconds"),
        endTime: z.number().optional().describe("New end time in seconds"),
      },
    },
    async ({ trackIndex, captionIndex, text, startTime, endTime }) =>
      toolResult(await callPremiere("updateCaption", [
        trackIndex, captionIndex, text ?? null, startTime ?? -1, endTime ?? -1
      ]))
  );

  server.registerTool(
    "remove_caption",
    {
      description: "Remove a caption segment",
      inputSchema: {
        trackIndex: z.number().describe("Caption track index"),
        captionIndex: z.number().describe("Caption segment index"),
      },
    },
    async ({ trackIndex, captionIndex }) =>
      toolResult(await callPremiere("removeCaption", [trackIndex, captionIndex]))
  );

  server.registerTool(
    "import_captions",
    {
      description: "Import captions from an SRT, SCC, or MCC file",
      inputSchema: {
        filePath: z.string().describe("Path to the caption file (.srt, .scc, .mcc)"),
      },
    },
    async ({ filePath }) =>
      toolResult(await callPremiere("importCaptions", [filePath]))
  );

  server.registerTool(
    "export_captions",
    {
      description: "Export captions to a file (SRT, SCC, MCC, etc.)",
      inputSchema: {
        outputPath: z.string().describe("Output file path"),
        format: z.enum(["srt", "scc", "mcc", "stl", "dfxp"]).optional().describe("Export format (default: srt)"),
        trackIndex: z.number().optional().describe("Caption track index to export (default: 0)"),
      },
    },
    async ({ outputPath, format, trackIndex }) =>
      toolResult(await callPremiere("exportCaptions", [outputPath, format || "srt", trackIndex ?? 0]))
  );

  server.registerTool(
    "transcribe_sequence",
    {
      description: "Start automatic speech-to-text transcription of the active sequence (Premiere Pro 2021+)",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("transcribeSequence"))
  );
}
