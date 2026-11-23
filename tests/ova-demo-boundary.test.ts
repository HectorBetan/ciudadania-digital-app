import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

/** Traverse actual runtime imports, including lazy chunks, rather than checking one file. */
function runtimeGraph(entry: string) {
  const visited = new Set<string>();
  const external = new Set<string>();
  function walk(file: string) {
    if (visited.has(file)) return;
    visited.add(file);
    if (!/\.[tj]sx?$/.test(file)) return;
    const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const imports: string[] = [];
    function visit(node: ts.Node) {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const clause = node.importClause;
        if (clause?.isTypeOnly) return;
        if (clause && !clause.name && clause.namedBindings && ts.isNamedImports(clause.namedBindings) && clause.namedBindings.elements.every(e => e.isTypeOnly)) return;
        imports.push(node.moduleSpecifier.text);
      }
      if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) imports.push(node.moduleSpecifier.text);
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteral(node.arguments[0])) imports.push(node.arguments[0].text);
      ts.forEachChild(node, visit);
    }
    visit(source);
    for (const spec of imports) {
      if (!spec.startsWith(".") && !spec.startsWith("@/")) { external.add(spec); continue; }
      const base = spec.startsWith("@/") ? path.resolve("src", spec.slice(2)) : path.resolve(path.dirname(file), spec);
      const resolved = [base, ...[".ts", ".tsx", ".js", ".json", "/index.ts", "/index.tsx"].map(ext => base + ext)].find(candidate => existsSync(candidate));
      if (!resolved) throw new Error(`Unresolved import: ${spec} from ${file}`);
      walk(resolved);
    }
  }
  walk(path.resolve(entry));
  return { files: [...visited].map(f => path.relative(process.cwd(), f).replaceAll("\\", "/")), external: [...external] };
}

describe("standalone demo boundary", () => {
  it("shares the full adventure without a classroom API or privileged Firebase dependency", () => {
    const graph = runtimeGraph("apps/guardianes-demo/app/page.tsx");
    expect(graph.files).toContain("src/components/ova/OvaAdventure.tsx");
    expect(graph.files).toContain("src/components/ova/OvaReviewerGuide.tsx");
    expect(graph.files).toContain("src/components/ova/OvaGrandFinal.tsx");
    expect(graph.files).toContain("src/lib/ova/catalog.ts");
    expect(graph.files).toContain("src/lib/ova/challenges.ts");
    expect(graph.files.filter(file => /src\/server\/|src\/app\/api\/|\/apiClient\.ts$|\/firebase(?:Apps)?\.ts$|\/auth\.tsx$|\/useOvaGame\.ts$/.test(file))).toEqual([]);
    expect(graph.external.filter(name => /firebase-admin|server-only|^node:/.test(name))).toEqual([]);
  });
});
