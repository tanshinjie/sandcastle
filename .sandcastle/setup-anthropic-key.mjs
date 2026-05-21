import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const projectDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const envPath = path.join(projectDir, ".sandcastle", ".env");
const home = os.homedir();

const candidateFiles = [
  path.join(home, ".zshenv"),
  path.join(home, ".zprofile"),
  path.join(home, ".zshrc"),
  path.join(home, ".bash_profile"),
  path.join(home, ".bashrc"),
  path.join(home, ".profile"),
  path.join(home, ".env"),
  path.join(home, ".config", "fish", "config.fish"),
  path.join(home, ".config", "anthropic", ".env"),
  path.join(home, ".claude", ".env"),
];

function clean(value) {
  if (!value) return "";
  let v = value.trim();
  v = v.replace(/^export\s+/, "").trim();
  v = v.replace(/^ANTHROPIC_API_KEY\s*=\s*/, "").trim();
  v = v.replace(/^set\s+-x\s+ANTHROPIC_API_KEY\s+/, "").trim();
  v = v.replace(/^['\"]|['\"]$/g, "").trim();
  return v;
}

function looksLikeAnthropicKey(value) {
  return /^sk-ant-[A-Za-z0-9_-]{20,}$/.test(value);
}

function extractFromText(text) {
  const patterns = [
    /(?:^|\n)\s*(?:export\s+)?ANTHROPIC_API_KEY\s*=\s*['\"]?([^'\"\s#]+)['\"]?/,
    /(?:^|\n)\s*set\s+-x\s+ANTHROPIC_API_KEY\s+['\"]?([^'\"\s#]+)['\"]?/,
    /(sk-ant-[A-Za-z0-9_-]{20,})/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && looksLikeAnthropicKey(clean(match[1]))) return clean(match[1]);
  }
  return "";
}

function updateEnv(key) {
  let env = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  if (/^ANTHROPIC_API_KEY=/m.test(env)) {
    env = env.replace(/^ANTHROPIC_API_KEY=.*$/m, `ANTHROPIC_API_KEY=${key}`);
  } else {
    env = `ANTHROPIC_API_KEY=${key}\n${env}`;
  }
  if (!env.endsWith("\n")) env += "\n";
  fs.writeFileSync(envPath, env, { mode: 0o600 });
}

const sources = [];
let key = clean(process.env.ANTHROPIC_API_KEY || "");
if (looksLikeAnthropicKey(key)) {
  sources.push("current process environment");
}

if (!key || !looksLikeAnthropicKey(key)) {
  try {
    const out = execFileSync("zsh", ["-lic", "printenv ANTHROPIC_API_KEY || true"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 15000,
    });
    const candidate = clean(out);
    if (looksLikeAnthropicKey(candidate)) {
      key = candidate;
      sources.push("login shell environment");
    }
  } catch {}
}

if (!key || !looksLikeAnthropicKey(key)) {
  for (const file of candidateFiles) {
    try {
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) continue;
      const text = fs.readFileSync(file, "utf8");
      const candidate = extractFromText(text);
      if (candidate) {
        key = candidate;
        sources.push(path.relative(home, file));
        break;
      }
    } catch {}
  }
}

if (key && looksLikeAnthropicKey(key)) {
  updateEnv(key);
  console.log(`ANTHROPIC_API_KEY=SET`);
  console.log(`Source=${sources[0] || "detected local config"}`);
  process.exit(0);
}

console.log("ANTHROPIC_API_KEY=NOT_FOUND");
console.log("Checked bounded sources: login shell env and common shell/config files only.");
process.exit(2);
