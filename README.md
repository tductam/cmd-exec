# MCP PowerShell Execution Server (Node.js)

This is a Model Context Protocol (MCP) server that enables executing PowerShell/CMD commands on the host machine. It has been converted from Python to Node.js.

## Prerequisites

-   [Node.js](https://nodejs.org/) (v16 or higher)
-   npm (included with Node.js)

## Installation

1.  Clone this repository or navigate to the directory.
2.  Install dependencies:

    ```bash
    npm install
    ```

## Usage

### Running Locally

You can start the server directly using Node.js:

```bash
node server.js
```

Or using the npm script:

```bash
npm start
```

The server communicates via standard input/output (stdio), so running it directly in a terminal will just wait for input. It is designed to be run by an MCP client.

### Configuration for Claude Desktop

To use this with Claude Desktop, add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "powershell-exec": {
      "command": "node",
      "args": [
        "path/to/file/mcp-powershell-exec/server.js"
      ]
    }
  }
}
```

> **Important (Windows):** Use forward slashes (`/`) or double backslashes (`\\`) in your path. Single backslashes won't work in JSON.

*Update the path to match the actual location of the `server.js` file on your machine.*

## Tools

### `run_cmd`

Executes a command using `cmd.exe`.

-   **Arguments**:
    -   `code`: The executed command string.
-   **Returns**: The standard output of the command.