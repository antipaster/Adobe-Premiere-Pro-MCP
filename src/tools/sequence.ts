import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callPremiere, toolResult } from "../bridge.js";

export function registerSequenceTools(server: McpServer) {

  server.registerTool(
    "get_sequences",
    {
      description: "List all sequences in the current project with their properties",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getSequences"))
  );

  server.registerTool(
    "get_active_sequence",
    {
      description: "Get detailed info about the currently active sequence (tracks, position, settings)",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getActiveSequence"))
  );

  server.registerTool(
    "set_active_sequence",
    {
      description: "Set a sequence as the active/open sequence by name or index",
      inputSchema: {
        sequenceName: z.string().optional().describe("Name of the sequence to activate"),
        sequenceIndex: z.number().optional().describe("Index of the sequence to activate"),
      },
    },
    async ({ sequenceName, sequenceIndex }) =>
      toolResult(await callPremiere("setActiveSequence", [sequenceName || "", sequenceIndex ?? -1]))
  );

  server.registerTool(
    "create_sequence",
    {
      description: "Create a new sequence",
      inputSchema: {
        name: z.string().describe("Name for the new sequence"),
        presetPath: z.string().optional().describe("Path to a .sqpreset file. Omit for default settings."),
      },
    },
    async ({ name, presetPath }) =>
      toolResult(await callPremiere("createSequence", [name, presetPath || ""]))
  );

  server.registerTool(
    "create_sequence_from_clip",
    {
      description: "Create a new sequence matching a clip's settings (resolution, frame rate, etc.)",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item to base the sequence on"),
      },
    },
    async ({ nodeId }) => toolResult(await callPremiere("createSequenceFromClip", [nodeId]))
  );

  server.registerTool(
    "clone_sequence",
    {
      description: "Duplicate an existing sequence",
      inputSchema: {
        sequenceName: z.string().optional().describe("Name of the sequence to clone"),
        newName: z.string().optional().describe("Name for the cloned sequence"),
      },
    },
    async ({ sequenceName, newName }) =>
      toolResult(await callPremiere("cloneSequence", [sequenceName || "", newName || ""]))
  );

  server.registerTool(
    "delete_sequence",
    {
      description: "Delete a sequence from the project",
      inputSchema: {
        sequenceId: z.string().describe("The sequence ID to delete"),
      },
    },
    async ({ sequenceId }) => toolResult(await callPremiere("deleteSequence", [sequenceId]))
  );

  server.registerTool(
    "get_sequence_settings",
    {
      description: "Get detailed settings of the active sequence (frame rate, resolution, pixel aspect ratio, field type, etc.)",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getSequenceSettings"))
  );

  server.registerTool(
    "set_sequence_in_out",
    {
      description: "Set in and out points on the active sequence (for export range, etc.)",
      inputSchema: {
        inPoint: z.number().optional().describe("In point in seconds (-1 to clear)"),
        outPoint: z.number().optional().describe("Out point in seconds (-1 to clear)"),
      },
    },
    async ({ inPoint, outPoint }) =>
      toolResult(await callPremiere("setSequenceInOut", [inPoint ?? -1, outPoint ?? -1]))
  );

  server.registerTool(
    "clear_sequence_in_out",
    {
      description: "Clear in and out points on the active sequence",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("clearSequenceInOut"))
  );

  server.registerTool(
    "nest_clips",
    {
      description: "Nest selected clips into a new nested sequence",
      inputSchema: {
        trackType: z.enum(["video", "audio"]).describe("Track type of clips to nest"),
        trackIndex: z.number().describe("Track index"),
        clipIndices: z.array(z.number()).describe("Array of clip indices to nest"),
        nestedSequenceName: z.string().optional().describe("Name for the nested sequence"),
      },
    },
    async ({ trackType, trackIndex, clipIndices, nestedSequenceName }) =>
      toolResult(await callPremiere("nestClips", [trackType, trackIndex, JSON.stringify(clipIndices), nestedSequenceName || ""]))
  );

  server.registerTool(
    "add_tracks",
    {
      description: "Add new video or audio tracks to the active sequence",
      inputSchema: {
        videoTracks: z.number().optional().describe("Number of video tracks to add"),
        audioTracks: z.number().optional().describe("Number of audio tracks to add"),
        position: z.number().optional().describe("Position to insert tracks at (0-based, -1 for end)"),
      },
    },
    async ({ videoTracks, audioTracks, position }) =>
      toolResult(await callPremiere("addTracks", [videoTracks || 0, audioTracks || 0, position ?? -1]))
  );

  server.registerTool(
    "remove_track",
    {
      description: "Remove a track from the active sequence",
      inputSchema: {
        trackType: z.enum(["video", "audio"]).describe("Track type"),
        trackIndex: z.number().describe("Track index to remove"),
      },
    },
    async ({ trackType, trackIndex }) =>
      toolResult(await callPremiere("removeTrack", [trackType, trackIndex]))
  );

  server.registerTool(
    "get_track_info",
    {
      description: "Get detailed info about a specific track (name, locked, muted, clips count, target status)",
      inputSchema: {
        trackType: z.enum(["video", "audio"]).describe("Track type"),
        trackIndex: z.number().describe("Track index"),
      },
    },
    async ({ trackType, trackIndex }) =>
      toolResult(await callPremiere("getTrackInfo", [trackType, trackIndex]))
  );

  server.registerTool(
    "set_track_muted",
    {
      description: "Mute or unmute a track",
      inputSchema: {
        trackType: z.enum(["video", "audio"]).describe("Track type"),
        trackIndex: z.number().describe("Track index"),
        muted: z.boolean().describe("True to mute, false to unmute"),
      },
    },
    async ({ trackType, trackIndex, muted }) =>
      toolResult(await callPremiere("setTrackMuted", [trackType, trackIndex, muted]))
  );

  server.registerTool(
    "set_track_locked",
    {
      description: "Lock or unlock a track",
      inputSchema: {
        trackType: z.enum(["video", "audio"]).describe("Track type"),
        trackIndex: z.number().describe("Track index"),
        locked: z.boolean().describe("True to lock, false to unlock"),
      },
    },
    async ({ trackType, trackIndex, locked }) =>
      toolResult(await callPremiere("setTrackLocked", [trackType, trackIndex, locked]))
  );

  server.registerTool(
    "rename_track",
    {
      description: "Rename a track",
      inputSchema: {
        trackType: z.enum(["video", "audio"]).describe("Track type"),
        trackIndex: z.number().describe("Track index"),
        name: z.string().describe("New track name"),
      },
    },
    async ({ trackType, trackIndex, name }) =>
      toolResult(await callPremiere("renameTrack", [trackType, trackIndex, name]))
  );

  server.registerTool(
    "auto_reframe_sequence",
    {
      description: "Auto-reframe the active sequence to a new aspect ratio (AI-powered reframing)",
      inputSchema: {
        numerator: z.number().describe("Target aspect ratio numerator (e.g. 9 for 9:16 vertical)"),
        denominator: z.number().describe("Target aspect ratio denominator (e.g. 16 for 9:16 vertical)"),
        motionPreset: z.enum(["default", "faster", "slower"]).optional().describe("Motion tracking speed preset (default: 'default')"),
        newName: z.string().optional().describe("Name for the reframed sequence"),
        useNestedSequences: z.boolean().optional().describe("Whether to use nested sequences (default: false)"),
      },
    },
    async ({ numerator, denominator, motionPreset, newName, useNestedSequences }) =>
      toolResult(await callPremiere("autoReframeSequence", [
        numerator, denominator, motionPreset || "default", newName || "", useNestedSequences || false
      ]))
  );

  server.registerTool(
    "scene_edit_detection",
    {
      description: "Detect scene changes/cuts in selected clips and optionally apply cuts, create markers, or create subclips",
      inputSchema: {
        action: z.enum(["ApplyCuts", "CreateMarkers", "CreateSubclips"]).describe("What to do at detected cut points"),
        applyCutsToLinkedAudio: z.boolean().optional().describe("Apply cuts to linked audio too (default: true)"),
        sensitivity: z.string().optional().describe("Detection sensitivity ('low', 'medium', 'high'). Default: 'medium'"),
      },
    },
    async ({ action, applyCutsToLinkedAudio, sensitivity }) =>
      toolResult(await callPremiere("sceneEditDetection", [action, applyCutsToLinkedAudio !== false, sensitivity || "medium"]))
  );

  server.registerTool(
    "create_subsequence",
    {
      description: "Create a subsequence from the in/out range of the active sequence",
      inputSchema: {
        ignoreTrackTargeting: z.boolean().optional().describe("If true, include all tracks regardless of targeting (default: false)"),
      },
    },
    async ({ ignoreTrackTargeting }) =>
      toolResult(await callPremiere("createSubsequence", [ignoreTrackTargeting || false]))
  );

  server.registerTool(
    "set_work_area",
    {
      description: "Set the work area bar in/out points on the active sequence",
      inputSchema: {
        inPoint: z.number().optional().describe("Work area in point in seconds"),
        outPoint: z.number().optional().describe("Work area out point in seconds"),
      },
    },
    async ({ inPoint, outPoint }) =>
      toolResult(await callPremiere("setWorkArea", [inPoint ?? -1, outPoint ?? -1]))
  );

  server.registerTool(
    "get_work_area",
    {
      description: "Get the work area bar in/out points of the active sequence",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getWorkArea"))
  );

  server.registerTool(
    "get_selection",
    {
      description: "Get all currently selected clips on the timeline",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getSelection"))
  );
}
