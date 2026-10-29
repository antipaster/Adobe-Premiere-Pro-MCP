import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callPremiere, toolResult } from "../bridge.js";

export function registerProjectTools(server: McpServer) {

  server.registerTool(
    "get_project_info",
    {
      description: "Get information about the currently open Premiere Pro project (name, path, sequences count, items count, scratch disk paths)",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("getProjectInfo"))
  );

  server.registerTool(
    "save_project",
    {
      description: "Save the current Premiere Pro project",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("saveProject"))
  );

  server.registerTool(
    "save_project_as",
    {
      description: "Save the current project to a new location",
      inputSchema: { path: z.string().describe("Full file path for the new project file (.prproj)") },
    },
    async ({ path }) => toolResult(await callPremiere("saveProjectAs", [path]))
  );

  server.registerTool(
    "open_project",
    {
      description: "Open an existing Premiere Pro project",
      inputSchema: { path: z.string().describe("Full path to the .prproj file") },
    },
    async ({ path }) => toolResult(await callPremiere("openProject", [path]))
  );

  server.registerTool(
    "close_project",
    {
      description: "Close the current project (with optional save)",
      inputSchema: {
        save: z.boolean().optional().describe("Whether to save before closing (default: true)"),
      },
    },
    async ({ save }) => toolResult(await callPremiere("closeProject", [save !== false]))
  );

  server.registerTool(
    "import_media",
    {
      description: "Import media files into the project",
      inputSchema: {
        filePaths: z.array(z.string()).describe("Array of absolute file paths to import"),
        targetBinPath: z.string().optional().describe("Target bin/folder path (e.g. 'Footage/Interviews')"),
        importAsNumberedStills: z.boolean().optional().describe("Import image sequences as numbered stills"),
      },
    },
    async ({ filePaths, targetBinPath, importAsNumberedStills }) =>
      toolResult(await callPremiere("importMedia", [JSON.stringify(filePaths), targetBinPath || "", importAsNumberedStills || false]))
  );

  server.registerTool(
    "import_sequences",
    {
      description: "Import sequences from another Premiere Pro project",
      inputSchema: {
        projectPath: z.string().describe("Path to the source .prproj file"),
        sequenceIds: z.array(z.string()).optional().describe("Specific sequence IDs to import (omit for all)"),
      },
    },
    async ({ projectPath, sequenceIds }) =>
      toolResult(await callPremiere("importSequences", [projectPath, JSON.stringify(sequenceIds || [])]))
  );

  server.registerTool(
    "get_project_items",
    {
      description: "List all items (clips, bins, sequences) in the project panel",
      inputSchema: {
        binPath: z.string().optional().describe("Path to a specific bin, or empty for root"),
        recursive: z.boolean().optional().describe("Whether to list items recursively (default: false)"),
      },
    },
    async ({ binPath, recursive }) =>
      toolResult(await callPremiere("getProjectItems", [binPath || "", recursive || false]))
  );

  server.registerTool(
    "get_project_item_info",
    {
      description: "Get detailed info about a specific project item (duration, frame rate, codec, dimensions, media path, etc.)",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item"),
      },
    },
    async ({ nodeId }) => toolResult(await callPremiere("getProjectItemInfo", [nodeId]))
  );

  server.registerTool(
    "create_bin",
    {
      description: "Create a new bin (folder) in the project panel",
      inputSchema: {
        name: z.string().describe("Name for the new bin"),
        parentBinPath: z.string().optional().describe("Parent bin path (empty for root)"),
      },
    },
    async ({ name, parentBinPath }) =>
      toolResult(await callPremiere("createBin", [name, parentBinPath || ""]))
  );

  server.registerTool(
    "rename_project_item",
    {
      description: "Rename a project item (clip, bin, sequence)",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the item to rename"),
        newName: z.string().describe("New name"),
      },
    },
    async ({ nodeId, newName }) =>
      toolResult(await callPremiere("renameProjectItem", [nodeId, newName]))
  );

  server.registerTool(
    "delete_project_items",
    {
      description: "Delete project items from the project panel",
      inputSchema: {
        nodeIds: z.array(z.string()).describe("Array of nodeIds to delete"),
      },
    },
    async ({ nodeIds }) =>
      toolResult(await callPremiere("deleteProjectItems", [JSON.stringify(nodeIds)]))
  );

  server.registerTool(
    "move_project_item",
    {
      description: "Move a project item to a different bin",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the item to move"),
        targetBinPath: z.string().describe("Target bin path"),
      },
    },
    async ({ nodeId, targetBinPath }) =>
      toolResult(await callPremiere("moveProjectItem", [nodeId, targetBinPath]))
  );

  server.registerTool(
    "set_project_item_in_out",
    {
      description: "Set in and out points on a project item (source clip)",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item"),
        inPoint: z.number().describe("In point in seconds"),
        outPoint: z.number().describe("Out point in seconds"),
      },
    },
    async ({ nodeId, inPoint, outPoint }) =>
      toolResult(await callPremiere("setProjectItemInOut", [nodeId, inPoint, outPoint]))
  );

  server.registerTool(
    "clear_project_item_in_out",
    {
      description: "Clear in/out points on a project item",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item"),
      },
    },
    async ({ nodeId }) => toolResult(await callPremiere("clearProjectItemInOut", [nodeId]))
  );

  server.registerTool(
    "create_proxy",
    {
      description: "Create proxy media for a project item",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item"),
        presetPath: z.string().describe("Path to proxy preset (.epr)"),
      },
    },
    async ({ nodeId, presetPath }) =>
      toolResult(await callPremiere("createProxy", [nodeId, presetPath]))
  );

  server.registerTool(
    "attach_proxy",
    {
      description: "Attach existing proxy media to a project item",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the original project item"),
        proxyPath: z.string().describe("Path to the proxy media file"),
      },
    },
    async ({ nodeId, proxyPath }) =>
      toolResult(await callPremiere("attachProxy", [nodeId, proxyPath]))
  );

  server.registerTool(
    "toggle_proxy_mode",
    {
      description: "Toggle between proxy and full-resolution media globally",
      inputSchema: {
        enable: z.boolean().describe("True to enable proxies, false to use full-res"),
      },
    },
    async ({ enable }) => toolResult(await callPremiere("toggleProxyMode", [enable]))
  );

  server.registerTool(
    "refresh_media",
    {
      description: "Refresh/relink media for a project item (useful after media files are updated on disk)",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item"),
      },
    },
    async ({ nodeId }) => toolResult(await callPremiere("refreshMedia", [nodeId]))
  );

  server.registerTool(
    "find_project_items",
    {
      description: "Search project items by name pattern",
      inputSchema: {
        query: z.string().describe("Search query (matches against item name)"),
        type: z.enum(["all", "clip", "bin", "sequence"]).optional().describe("Filter by item type"),
      },
    },
    async ({ query, type }) =>
      toolResult(await callPremiere("findProjectItems", [query, type || "all"]))
  );

  server.registerTool(
    "set_project_settings",
    {
      description: "Modify project settings (scratch disks, etc.)",
      inputSchema: {
        scratchDiskPath: z.string().optional().describe("Path for scratch disk / cache files"),
        gpuRenderer: z.enum(["Mercury Playback Engine GPU Acceleration (CUDA)", "Mercury Playback Engine GPU Acceleration (OpenCL)", "Mercury Playback Engine Software Only"]).optional().describe("GPU renderer to use"),
      },
    },
    async ({ scratchDiskPath, gpuRenderer }) =>
      toolResult(await callPremiere("setProjectSettings", [scratchDiskPath || "", gpuRenderer || ""]))
  );

  server.registerTool(
    "create_sub_clip",
    {
      description: "Create a sub-clip from a project item with specific in/out points",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the source project item"),
        name: z.string().describe("Name for the sub-clip"),
        inPoint: z.number().describe("In point in seconds"),
        outPoint: z.number().describe("Out point in seconds"),
        hardBoundaries: z.boolean().optional().describe("Lock sub-clip boundaries (default: true)"),
      },
    },
    async ({ nodeId, name, inPoint, outPoint, hardBoundaries }) =>
      toolResult(await callPremiere("createSubClip", [nodeId, name, inPoint, outPoint, hardBoundaries !== false]))
  );

  server.registerTool(
    "relink_media",
    {
      description: "Relink a project item to a different media file on disk",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item to relink"),
        newPath: z.string().describe("New media file path"),
      },
    },
    async ({ nodeId, newPath }) =>
      toolResult(await callPremiere("relinkMedia", [nodeId, newPath]))
  );

  server.registerTool(
    "import_ae_comps",
    {
      description: "Import After Effects compositions into the project",
      inputSchema: {
        aepPath: z.string().describe("Path to the After Effects project (.aep)"),
        compNames: z.array(z.string()).optional().describe("Specific composition names to import (omit for all)"),
        targetBinPath: z.string().optional().describe("Target bin path"),
      },
    },
    async ({ aepPath, compNames, targetBinPath }) =>
      toolResult(await callPremiere("importAEComps", [aepPath, JSON.stringify(compNames || []), targetBinPath || ""]))
  );

  server.registerTool(
    "consolidate_duplicates",
    {
      description: "Consolidate duplicate media in the project",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("consolidateDuplicates"))
  );

  server.registerTool(
    "get_project_item_type_info",
    {
      description: "Check if a project item is an adjustment layer, sequence, merged clip, or multicam clip",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item"),
      },
    },
    async ({ nodeId }) => toolResult(await callPremiere("getProjectItemTypeInfo", [nodeId]))
  );

  server.registerTool(
    "set_scale_to_frame_size",
    {
      description: "Enable 'Scale to Frame Size' on a project item",
      inputSchema: {
        nodeId: z.string().describe("The nodeId of the project item"),
      },
    },
    async ({ nodeId }) => toolResult(await callPremiere("setScaleToFrameSize", [nodeId]))
  );

  server.registerTool(
    "flush_cache",
    {
      description: "Flush the media cache (useful to free disk space or resolve cache issues)",
      inputSchema: {},
    },
    async () => toolResult(await callPremiere("flushCache"))
  );
}
