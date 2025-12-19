/**
 * executor.ts - ed script executor
 */

import { spawn } from "node:child_process";
import * as path from "node:path";
import * as fs from "node:fs";

const SCRIPTS_DIR = path.join(import.meta.dirname || __dirname, "..", "scripts");

// Main menu
export function getMenu(): string {
  return `[g]it  [h]ub  [s]earch  [?]

g: i(nit) a(dd) c(ommit) p(ush) b(ranch) m(erge) l(og)
h: n(ew) c(lone) p(r) i(ssue) s(ync) f(ork)
s: 1-8(phase) t(opic) e(ngine) c(odes)

FORMAT: <script>:<sequence>
EXAMPLE: g:icp = init, commit, push
         h:np  = new repo, create pr
         s:1t  = phase 1, set topic

UNIVERSAL: .=execute q=quit ?=help`;
}

// Script-specific menus
const SCRIPT_MENUS: Record<string, string> = {
  g: `[g]it commands:
i = init      (git init)
a = add       (git add -A)
c = commit    (git commit -s -m "msg")
p = push      (git push origin)
b = branch    (git checkout -b)
m = merge     (git merge)
l = log       (git log --oneline)
s = status    (git status)
d = diff      (git diff)

.=execute with defaults  q=back  ?=help`,

  h: `[h]ub (gh) commands:
n = new       (gh repo create)
c = clone     (gh repo clone)
p = pr        (gh pr create)
i = issue     (gh issue create)
s = sync      (gh repo sync)
f = fork      (gh repo fork)
v = view      (gh repo view)
l = list      (gh repo list)

.=execute with defaults  q=back  ?=help`,

  s: `[s]earch (fravia) phases:
1 = S1 Reconnaissance
2 = S2 Surface Scan
3 = S3 Deep Documents
4 = S4 Structural
5 = S5 High-Signal
6 = S6 Negative-Space
7 = S7 Temporal
8 = S8 Regional

t = set topic
e = select engine
c = set codes

.=execute  q=back  ?=help`,
};

// Execute command sequence
export async function executeScript(script: string, sequence: string): Promise<string> {
  // Show script menu if no sequence
  if (!sequence || sequence === "?") {
    return SCRIPT_MENUS[script] || "?";
  }

  // Parse and execute sequence
  const results: string[] = [];
  
  switch (script) {
    case "g":
      return executeGit(sequence);
    case "h":
      return executeGh(sequence);
    case "s":
      return executeSearch(sequence);
    case "?":
      return "?";
    default:
      return "?";
  }
}

// Git operations
async function executeGit(sequence: string): Promise<string> {
  const results: string[] = [];
  const chars = sequence.split("");
  
  for (const char of chars) {
    switch (char) {
      case "i":
        results.push(await runCmd("git", ["init"]));
        break;
      case "a":
        results.push(await runCmd("git", ["add", "-A"]));
        break;
      case "c":
        results.push(await runCmd("git", ["commit", "-s", "-m", "update"]));
        break;
      case "p":
        results.push(await runCmd("git", ["push", "origin", "HEAD"]));
        break;
      case "b":
        results.push("branch: need name (use g:b:name)");
        break;
      case "m":
        results.push(await runCmd("git", ["merge"]));
        break;
      case "l":
        results.push(await runCmd("git", ["log", "--oneline", "-10"]));
        break;
      case "s":
        results.push(await runCmd("git", ["status", "-s"]));
        break;
      case "d":
        results.push(await runCmd("git", ["diff", "--stat"]));
        break;
      case ".":
        // Accept defaults, continue
        break;
      case "q":
        return "aborted";
      default:
        results.push(`unknown: ${char}`);
    }
  }
  
  return results.join("\n---\n") || "done";
}

// GitHub CLI operations
async function executeGh(sequence: string): Promise<string> {
  const results: string[] = [];
  const chars = sequence.split("");
  
  for (const char of chars) {
    switch (char) {
      case "n":
        results.push("gh repo create: need name (use h:n:name)");
        break;
      case "c":
        results.push("gh repo clone: need repo (use h:c:owner/repo)");
        break;
      case "p":
        results.push(await runCmd("gh", ["pr", "create", "--fill"]));
        break;
      case "i":
        results.push("gh issue create: need title");
        break;
      case "s":
        results.push(await runCmd("gh", ["repo", "sync"]));
        break;
      case "f":
        results.push(await runCmd("gh", ["repo", "fork", "--clone=false"]));
        break;
      case "v":
        results.push(await runCmd("gh", ["repo", "view", "--web"]));
        break;
      case "l":
        results.push(await runCmd("gh", ["repo", "list", "--limit", "10"]));
        break;
      case ".":
        break;
      case "q":
        return "aborted";
      default:
        results.push(`unknown: ${char}`);
    }
  }
  
  return results.join("\n---\n") || "done";
}

// Fravia search operations
async function executeSearch(sequence: string): Promise<string> {
  const results: string[] = [];
  const chars = sequence.split("");
  
  let phase = 0;
  let topic = "";
  let engine = "google";
  
  for (const char of chars) {
    if (char >= "1" && char <= "8") {
      phase = parseInt(char);
      results.push(`phase: S${phase}`);
    } else {
      switch (char) {
        case "t":
          results.push("topic: need value (use s:1t:topic)");
          break;
        case "e":
          results.push("engines: g(oogle) b(ing) y(andex) d(dg)");
          break;
        case "c":
          results.push("codes: A-Z=blocks s,f,t,u,c,l,a=filters");
          break;
        case ".":
          if (phase > 0) {
            results.push(`executing S${phase} search...`);
            // Would call fravia-mcp here
          }
          break;
        case "q":
          return "aborted";
        default:
          results.push(`unknown: ${char}`);
      }
    }
  }
  
  return results.join("\n") || getMenu();
}

// Run shell command
async function runCmd(cmd: string, args: string[]): Promise<string> {
  return new Promise((resolve) => {
    const proc = spawn(cmd, args, { 
      shell: process.platform === "win32",
      cwd: process.cwd(),
    });
    
    let stdout = "";
    let stderr = "";
    
    proc.stdout?.on("data", (d) => { stdout += d.toString(); });
    proc.stderr?.on("data", (d) => { stderr += d.toString(); });
    
    proc.on("close", (code) => {
      if (code === 0) {
        resolve(stdout.trim() || "(done)");
      } else {
        resolve(`error(${code}): ${stderr.trim() || stdout.trim()}`);
      }
    });
    
    proc.on("error", (err) => {
      resolve(`error: ${err.message}`);
    });
    
    // Timeout after 30s
    setTimeout(() => {
      proc.kill();
      resolve("timeout");
    }, 30000);
  });
}

