# 🛠️ DeepSeek Harness (`dsh`): Complete Builder Guide (Install · Setup · Workspace Application)

> **DeepSeek Harness (`dsh`)** is an open-source, MIT-licensed agent runtime from DeepSeek AI. 
> Built on the **Cordis kernel** ("everything is a plugin"), `dsh` turns DeepSeek-V4 and other reasoning models into disciplined, tool-using autonomous software engineers with full trajectory observability.

---

## ⚡ 1. What is DeepSeek Harness?

* 🎛️ **The Agent Hypervisor**: Sits between the DeepSeek reasoning model and your local development environment to manage tool calls, file edits, shell execution, and multi-turn context.
* 🧩 **"Everything is a Plugin" Architecture**: Every capability—LLM adapters, tool registries, file-system drivers, terminal execution, and storage sinks—is a modular plugin.
* 📜 **Full Trajectory Traceability**: Automatically captures every thought, proposed tool call, parameter, exit code, and error trace in an append-only session ledger.
* 🛡️ **Built-in Sandboxing**: Protects against runaway processes, infinite loops, and unauthorized directory traversal.

---

## 📦 2. Installation Methods

Builders can install and run DeepSeek Harness via three flexible methods:

* 🚀 **Option A: Zero-Config Web UI (Recommended for Quickstart)**:
  * Run directly without global installation using `npx`:
    ```bash
    npx @deepseek-ai/dsh web
    ```
  * Launches the local Web UI server at `http://127.0.0.1:3080`.

* 💻 **Option B: Global CLI Installation (Best for Terminal Builders)**:
  * Install globally using npm or pnpm:
    ```bash
    npm install -g @deepseek-ai/dsh
    # or
    pnpm add -g @deepseek-ai/dsh
    ```
  * Verify the CLI binary:
    ```bash
    dsh --version
    dsh --help
    ```

* 🔧 **Option C: Build from Source (For Core Contributors & Plugin Devs)**:
  * Clone the repository and build the workspace:
    ```bash
    git clone https://github.com/deepseek-ai/deepseek-harness.git
    cd deepseek-harness
    pnpm install
    pnpm build
    ```

---

## ⚙️ 3. Environment & Workspace Setup

* 🔑 **1. Configure API Credentials**:
  * Set your DeepSeek API key in your terminal profile (`.zshrc` / `.bashrc`) or project `.env`:
    ```bash
    export DEEPSEEK_API_KEY="sk-your-deepseek-api-key"
    ```
  * Alternatively, configure custom endpoints for local inference (Ollama / vLLM) or alternative providers (OpenRouter):
    ```bash
    export DSH_BASE_URL="http://localhost:11434/v1"
    export DSH_MODEL="deepseek-v4-pro"
    ```

* 📁 **2. Select a Dedicated Workspace Directory**:
  * ⚠️ **Critical Security Rule**: Never run `dsh` from your user root directory (`/Users/username` or `~`) or folders containing master credentials.
  * Always navigate to your dedicated project folder:
    ```bash
    cd /Users/phamdat/biz-team/bd-team
    ```

* 📝 **3. Workspace Configuration File (`dsh.config.json`)**:
  * Create a `dsh.config.json` at the root of your project to lock permissions and execution policies:
    ```json
    {
      "version": "0.1.0",
      "mode": "code",
      "model": "deepseek-v4-pro",
      "workspace": {
        "root": ".",
        "allowedPaths": ["src", "tests", "docs"],
        "denyPaths": [".git", ".env*", "node_modules"]
      },
      "permissions": {
        "fileRead": "allow",
        "fileWrite": "confirm",
        "shellExecute": "confirm"
      },
      "plugins": [
        "@deepseek-ai/plugin-git",
        "@deepseek-ai/plugin-mcp"
      ]
    }
    ```

---

## 🎮 4. Runtime Modes

DeepSeek Harness provides 4 specialized execution modes:

* 💻 **1. Code Mode (`--mode code`)**:
  * Optimized for autonomous software engineering.
  * Enables file-tree navigation, multi-file AST search, syntax-aware patch application, and automated test execution.
* 🛠️ **2. Standard Mode (`--mode standard`)**:
  * Designed for general-purpose multi-turn agent tasks, documentation writing, and technical research.
* 🧪 **3. Minimal Mode (`--mode minimal`)**:
  * Lightweight, headless mode for CI/CD pipelines, automated regression checks, and batch evaluations.
* 🧩 **4. Creator Mode (`--mode creator`)**:
  * Advanced mode enabling the agent to write, compile, and hot-reload new plugins for itself during execution.

---

## 🚀 5. How to Apply `dsh` in Your Daily Workspace Workflow

* 🔍 **Step 1: Start a Harnessed Task**:
  * Run a terminal-based autonomous task:
    ```bash
    dsh run "Refactor payment router to support XRPL memo-bound settlement with regression tests" --mode code
    ```

* 🔌 **Step 2: Connect External MCP Tool Servers**:
  * `dsh` natively supports Model Context Protocol (MCP) servers via stdio or SSE:
    ```bash
    dsh mcp add hypermove --url https://hypermove.xyz/api/mcp
    dsh mcp add web3-tools --command "npx -y @phamnim/web3-webmcp"
    ```

* 🚦 **Step 3: Enforce Verification Gates**:
  * Configure `dsh` to run verification commands automatically after code edits:
    ```bash
    dsh run "Fix token expiration bug" --verify "pnpm test && npx tsc --noEmit"
    ```
  * If the verification command fails, `dsh` intercepts the error and initiates a bounded self-healing loop.

* 📜 **Step 4: Review Traces & Session Handoffs**:
  * Inspect execution traces:
    ```bash
    dsh log --last
    ```
  * Session trajectories and tool calls are saved to `.dsh/traces.jsonl` for full auditability.

---

## 🧩 6. Writing Custom Plugins for `dsh`

Because DeepSeek Harness is built on the Cordis kernel, extending it requires only a few lines of TypeScript:

* 📄 **Create `plugins/workspace-guard.ts`**:
  ```typescript
  import { Plugin, Context } from '@deepseek-ai/dsh-core';

  export default class WorkspaceGuardPlugin implements Plugin {
    name = 'workspace-guard';

    apply(ctx: Context) {
      // Intercept tool calls before execution
      ctx.on('before_tool_call', (event) => {
        if (event.tool === 'write_file' && event.args.path.endsWith('.java')) {
          throw new Error('BLOCKED: Off-stack Java code not permitted in TypeScript workspace');
        }
      });

      // Capture runtime errors
      ctx.on('on_error', (event) => {
        console.warn(`[Guard Log] Caught tool error: ${event.error.message}`);
      });
    }
  }
  ```

---

## 🔒 7. Best Practices for Production Builders

* 🛡️ **Isolate Execution**: Always run agents inside version-controlled repositories with a clean `git status` before starting.
* 💰 **Meter Your Budget**: Set maximum step limits (`--max-steps 15`) and context token ceilings to avoid runaway multi-turn loops.
* 🗜️ **Enable Log Compaction**: Use errors-only log filtering on terminal output to keep prompt token costs minimal.
* 📜 **Maintain Append-Only State**: At the end of every agent session, record a structured handoff note so future sessions maintain complete continuity.
