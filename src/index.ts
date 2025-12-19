/**
 * ed-mcp: ed(1)-driven MCP server
 * 
 * Tools:
 * - ed_menu: Present menu, accept single-char sequence
 * - ed_exec: Execute ed script with arguments
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { getMenu, executeScript } from "./executor.js";

const server = new Server(
  {
    name: "ed-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Tool definitions
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "ed",
        description: `ed(1)-driven command interface. Returns menu, accepts script:sequence.

FORMAT: <script>:<sequence>
  g = git (local)
  h = gh (GitHub)  
  s = search (fravia)
  ? = help

EXAMPLE: "g:icp" = git init, commit, push

UNIVERSAL CODES:
  . = accept defaults, execute
  q = quit/abort
  ? = help (prints "?")`,
        inputSchema: {
          type: "object",
          properties: {
            cmd: { 
              type: "string", 
              description: "Command in format 'script:sequence' (e.g., 'g:icp') or empty for menu" 
            },
          },
          required: [],
        },
      },
    ],
  };
});

// Tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name !== "ed") {
    return { content: [{ type: "text", text: "?" }], isError: true };
  }

  const cmd = String((args as Record<string, unknown>)?.cmd || "");

  // Empty command = show main menu
  if (!cmd || cmd === "?") {
    return { content: [{ type: "text", text: getMenu() }] };
  }

  // Parse script:sequence format
  const match = cmd.match(/^([ghsGHS\?]):?(.*)$/);
  if (!match) {
    return { content: [{ type: "text", text: "?\nFORMAT: <script>:<sequence>\nEXAMPLE: g:icp" }] };
  }

  const script = match[1].toLowerCase();
  const sequence = match[2] || "";

  try {
    const result = await executeScript(script, sequence);
    return { content: [{ type: "text", text: result }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text", text: `?\n${msg}` }], isError: true };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("ed-mcp server running on stdio");
}

main().catch(console.error);

