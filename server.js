import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { spawn } from "child_process";

const server = new Server(
    {
        name: "cmd-integration",
        version: "1.0.0",
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "run_cmd",
                description: "Runs CMD code and returns the output.",
                inputSchema: {
                    type: "object",
                    properties: {
                        code: {
                            type: "string",
                            description: "The CMD code to execute",
                        },
                    },
                    required: ["code"],
                },
            },
        ],
    };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "run_cmd") {
        const code = request.params.arguments.code;

        return new Promise((resolve) => {
            // Add npm global path to environment
            const npmPath = process.env.APPDATA ? `${process.env.APPDATA}\\npm` : "";
            const newEnv = {
                ...process.env,
                PATH: `${process.env.PATH};${npmPath}`
            };

            console.error(`Executing: ${code}`);

            // Use shell: true for better compatibility with npm global commands
            const child = spawn(code, [], {
                env: newEnv,
                shell: true,     // Let Node.js handle the shell invocation
                windowsHide: true // Hide the cmd window
            });

            // Add timeout to prevent hanging (60 seconds)
            const timeout = setTimeout(() => {
                child.kill();
                resolve({
                    content: [{
                        type: "text",
                        text: `Command timed out after 60 seconds.\nPartial stdout:\n${stdout}\nPartial stderr:\n${stderr}`
                    }],
                    isError: true,
                });
            }, 60000);

            let stdout = "";
            let stderr = "";

            child.stdout.on("data", (data) => {
                stdout += data.toString();
            });

            child.stderr.on("data", (data) => {
                stderr += data.toString();
            });

            child.on("close", (exitCode) => {
                clearTimeout(timeout); // Clear the timeout when process completes
                if (exitCode !== 0) {
                    resolve({
                        content: [{
                            type: "text",
                            text: `Exit Code: ${exitCode}\nError Output:\n${stderr}\n\nStandard Output:\n${stdout}`
                        }],
                        isError: true,
                    });
                } else {
                    resolve({
                        content: [{ type: "text", text: stdout || "(No output)" }],
                    });
                }
            });

            child.on("error", (err) => {
                resolve({
                    content: [{ type: "text", text: `Spawn Error: ${err.message}` }],
                    isError: true,
                });
            });
        });
    }
    throw new Error("Tool not found");
});

async function run() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

run().catch(console.error);
