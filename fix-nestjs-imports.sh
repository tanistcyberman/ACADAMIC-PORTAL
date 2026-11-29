#!/usr/bin/env bash
set -e

echo "Scanning src/ for dynamic NestJS imports..."

node -e '
const fs = require("fs");
const path = require("path");

function walk(dir) {
  let results = [];
  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (fullPath.endsWith(".ts")) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = walk("src");
let modifiedCount = 0;

for (const file of files) {
  let content = fs.readFileSync(file, "utf8");
  const original = content;
  const topImports = [];

  // Match: const { A, B } = await import("@nestjs/...");
  content = content.replace(
    /^[ \t]*(?:const|let|var)\s+(\{[^}]+\})\s*=\s*await\s+import\(\s*["\x27](@nestjs\/[^"\x27]+)["\x27]\s*\)\s*;?[ \t]*\r?\n?/gm,
    (_, destructured, pkg) => {
      topImports.push(`import ${destructured.replace(/\s+/g, " ")} from \x27${pkg}\x27;`);
      return "";
    }
  );

  // Match: const Pkg = await import("@nestjs/...");
  content = content.replace(
    /^[ \t]*(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*await\s+import\(\s*["\x27](@nestjs\/[^"\x27]+)["\x27]\s*\)\s*;?[ \t]*\r?\n?/gm,
    (_, identifier, pkg) => {
      topImports.push(`import * as ${identifier} from \x27${pkg}\x27;`);
      return "";
    }
  );

  if (topImports.length > 0) {
    content = topImports.join("\n") + "\n" + content;
    fs.writeFileSync(file, content, "utf8");
    console.log("Fixed:", file);
    modifiedCount++;
  }
}

console.log(`Done! Updated ${modifiedCount} file(s).`);
'

echo "Checking for any remaining dynamic imports..."
grep -rn "import(" src/ || echo "No remaining dynamic imports found!"
