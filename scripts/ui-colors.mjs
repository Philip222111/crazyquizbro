import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Q3-098 counts CSS hex spellings, including artwork. Keep alpha and shorthand
// variants distinct. The second pass flags direct control colors for review.
const src = fileURLToPath(new URL("../apps/web/src/", import.meta.url));
const hex = /#[a-f0-9]{3,8}\b/gi;
const control =
  /\b(?:button|input|textarea|select|summary|ds-switch|focus-visible)\b/;
const all = [];
const exceptions = [];
for (const path of readdirSync(src, { recursive: true }).sort()) {
  if (!path.endsWith(".css") || path === join("design-system", "tokens.css"))
    continue;
  const css = readFileSync(join(src, path), "utf8").replace(
    /\/\*[^]*?\*\//g,
    "",
  );
  all.push(...(css.match(hex) ?? []));
  for (const [, selector, block] of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
    if (!control.test(selector)) continue;
    for (const declaration of block.split(";")) {
      if (
        !/^\s*(?:color|background(?:-color)?|border[\w-]*|outline[\w-]*)\s*:/.test(
          declaration,
        )
      )
        continue;
      if (declaration.match(hex))
        exceptions.push([path, selector.trim(), declaration.trim()]);
    }
  }
}
console.log(
  JSON.stringify(
    {
      occurrences: all.length,
      distinct: new Set(all).size,
      directControlColors: exceptions,
    },
    null,
    2,
  ),
);
