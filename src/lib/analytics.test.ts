import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

test("the demo and the main app send no visitor events", () => {
  const root = join(import.meta.dir, "..");
  const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter(
    (file) => /\.[jt]sx?$/.test(file) && !file.includes(".test."),
  );
  expect(files).toContain(join("app", "layout.tsx"));
  for (const file of files) {
    expect(readFileSync(join(root, file), "utf8"), file).not.toMatch(
      /OPEN_ANALYTICS_|\/oa\.js|data-collector|data-oa-|\boa\??\.track\b/,
    );
  }
});
