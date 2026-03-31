#!/usr/bin/env node

/**
 * Reads the web app's globals.css, auto-extracts all CSS variable values,
 * converts oklch colors to hex, and writes typed theme + token files
 * for the Expo app.
 *
 * No manual token mappings needed — every color variable in :root and .dark
 * is extracted automatically. Variable names are preserved as-is so that
 * NativeWind utility classes match the web (e.g. text-foreground, bg-muted).
 *
 * Usage: node scripts/generate-theme.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const appRoot = resolve(repoRoot, "apps/app");

// ---------------------------------------------------------------------------
// 1. Load config
// ---------------------------------------------------------------------------

const config = JSON.parse(readFileSync(resolve(appRoot, "theme.config.json"), "utf-8"));
const cssPath = resolve(appRoot, config.source);
const outputPath = resolve(appRoot, config.output);

// ---------------------------------------------------------------------------
// 2. Parse CSS variables from globals.css
// ---------------------------------------------------------------------------

const css = readFileSync(cssPath, "utf-8");

/**
 * Extracts CSS custom property declarations from a given selector block.
 * Returns a Map of variable name → value string.
 */
function parseCssBlock(css, selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const blockRegex = new RegExp(`${escapedSelector}\\s*\\{([^}]+)\\}`, "m");
  const match = css.match(blockRegex);
  if (!match) {
    throw new Error(`Could not find CSS block for selector: ${selector}`);
  }

  const vars = new Map();
  const declRegex = /(--[\w-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = declRegex.exec(match[1])) !== null) {
    vars.set(m[1].trim(), m[2].trim());
  }
  return vars;
}

// ---------------------------------------------------------------------------
// 3. oklch → hex conversion
// ---------------------------------------------------------------------------

/**
 * Converts OKLab (L, a, b) to linear sRGB [r, g, b] (unbounded, may be outside 0-1).
 */
function oklabToLinearSrgb(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function isInSrgbGamut(r, g, b) {
  const eps = 0.001;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

/**
 * Converts oklch to hex with proper gamut mapping.
 * If the color is outside sRGB, reduces chroma (binary search) until it fits,
 * matching browser behavior.
 */
function oklchToHex(l, c, h) {
  const hRad = (h * Math.PI) / 180;
  const toSrgb = (x) =>
    x >= 0.0031308 ? 1.055 * Math.pow(x, 1 / 2.4) - 0.055 : 12.92 * x;

  // Binary search: reduce chroma until the color is in gamut
  let lo = 0;
  let hi = c;
  let bestRgb = oklabToLinearSrgb(l, c * Math.cos(hRad), c * Math.sin(hRad));

  if (!isInSrgbGamut(...bestRgb)) {
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      const rgb = oklabToLinearSrgb(l, mid * Math.cos(hRad), mid * Math.sin(hRad));
      if (isInSrgbGamut(...rgb)) {
        lo = mid;
        bestRgb = rgb;
      } else {
        hi = mid;
      }
    }
  }

  const r = Math.round(Math.min(255, Math.max(0, toSrgb(bestRgb[0]) * 255)));
  const g = Math.round(Math.min(255, Math.max(0, toSrgb(bestRgb[1]) * 255)));
  const bl = Math.round(Math.min(255, Math.max(0, toSrgb(bestRgb[2]) * 255)));

  return "#" + [r, g, bl].map((v) => v.toString(16).padStart(2, "0")).join("");
}

/**
 * Converts a CSS color value to a hex string usable in React Native.
 */
function cssColorToNative(value) {
  // oklch(L C H) or oklch(L C H / A%)
  const oklchMatch = value.match(
    /oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/
  );
  if (oklchMatch) {
    const [, l, c, h, a] = oklchMatch;
    const hex = oklchToHex(parseFloat(l), parseFloat(c), parseFloat(h));
    if (a != null) {
      const alpha = a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
      const alphaHex = Math.round(alpha * 255).toString(16).padStart(2, "0");
      return hex + alphaHex;
    }
    return hex;
  }

  if (value.startsWith("#")) {
    return value;
  }

  const rgbaMatch = value.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+%?))?\s*\)/
  );
  if (rgbaMatch) {
    const [, r, g, b, a] = rgbaMatch;
    const hex = "#" + [r, g, b].map((v) => Math.round(parseFloat(v)).toString(16).padStart(2, "0")).join("");
    if (a != null) {
      const alpha = a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
      return hex + Math.round(alpha * 255).toString(16).padStart(2, "0");
    }
    return hex;
  }

  return null; // Not a color value
}

// ---------------------------------------------------------------------------
// 4. Auto-extract color variables from :root and .dark
// ---------------------------------------------------------------------------

const ignorePrefixes = config.ignoreColorPrefixes || ["--chart-", "--sidebar-", "--spacing-"];
const ignoreVars = new Set(config.ignoreColorVars || ["--radius"]);

function isColorValue(value) {
  return value.startsWith("oklch") || value.startsWith("#") || value.startsWith("rgb");
}

function shouldIncludeVar(varName) {
  if (ignoreVars.has(varName)) return false;
  if (ignorePrefixes.some((p) => varName.startsWith(p))) return false;
  return true;
}

/**
 * Converts a CSS variable name to a camelCase key.
 * --muted-foreground → mutedForeground
 * --primary → primary
 */
function varToCamel(varName) {
  return varName
    .replace(/^--/, "")
    .replace(/-([a-z\d])/g, (_, c) => c.toUpperCase());
}

const lightVars = parseCssBlock(css, ":root");
const darkVars = parseCssBlock(css, ".dark");

// Extract all color variables from :root
const colorKeys = []; // [{ varName, camelKey }]
for (const [varName, value] of lightVars.entries()) {
  if (!shouldIncludeVar(varName)) continue;
  if (!isColorValue(value)) continue;
  colorKeys.push({ varName, camelKey: varToCamel(varName) });
}

// Build theme objects
const themes = { light: {}, dark: {} };
for (const { varName, camelKey } of colorKeys) {
  const lightVal = lightVars.get(varName);
  const darkVal = darkVars.get(varName);
  themes.light[camelKey] = cssColorToNative(lightVal);
  if (darkVal) {
    themes.dark[camelKey] = cssColorToNative(darkVal);
  } else {
    // Fall back to light value if dark doesn't override
    themes.dark[camelKey] = themes.light[camelKey];
  }
}

const keys = Object.keys(themes.light);
console.log(`  Color tokens: ${keys.length} (auto-extracted from CSS)`);

// ---------------------------------------------------------------------------
// 5. Write colors TypeScript file
// ---------------------------------------------------------------------------

const lines = [
  "/**",
  " * AUTO-GENERATED by scripts/generate-theme.mjs",
  " * Source: " + config.source,
  " *",
  " * Do not edit manually. Run: pnpm generate:theme",
  " */",
  "",
];

lines.push(`export type GeneratedThemeColors = {`);
for (const key of keys) {
  const jsKey = /^[a-zA-Z_$]/.test(key) ? key : `"${key}"`;
  lines.push(`  readonly ${jsKey}: string;`);
}
lines.push(`};`);
lines.push("");

for (const [themeName, themeObj] of Object.entries(themes)) {
  lines.push(`export const ${themeName}: GeneratedThemeColors = {`);
  for (const [key, value] of Object.entries(themeObj)) {
    const jsKey = /^[a-zA-Z_$]/.test(key) ? key : `"${key}"`;
    lines.push(`  ${jsKey}: "${value}",`);
  }
  lines.push(`} as const;`);
  lines.push("");
}

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, lines.join("\n"));
console.log(`Generated ${outputPath}`);

// ---------------------------------------------------------------------------
// 6. Generate NativeWind CSS file
// ---------------------------------------------------------------------------

if (config.nativewind) {
  const { cssOutput } = config.nativewind;

  if (cssOutput) {
    const cssOutPath = resolve(appRoot, cssOutput);

    const varLines = [];
    varLines.push("/* AUTO-GENERATED theme variables — do not edit above this line */");
    varLines.push("");

    // Light theme — use original CSS variable names (kebab-case)
    varLines.push(":root {");
    for (const { varName } of colorKeys) {
      varLines.push(`  ${varName}: ${cssColorToNative(lightVars.get(varName))};`);
    }
    varLines.push("}");
    varLines.push("");

    // Dark theme
    varLines.push("@media (prefers-color-scheme: dark) {");
    varLines.push("  :root {");
    for (const { varName } of colorKeys) {
      const darkVal = darkVars.get(varName);
      const val = darkVal ? cssColorToNative(darkVal) : cssColorToNative(lightVars.get(varName));
      varLines.push(`    ${varName}: ${val};`);
    }
    varLines.push("  }");
    varLines.push("}");
    varLines.push("");
    const varsBlock = varLines.join("\n");

    const globalCss = readFileSync(cssOutPath, "utf-8");
    const marker = "/* AUTO-GENERATED theme variables";
    const markerIndex = globalCss.indexOf(marker);
    let newGlobalCss;
    if (markerIndex !== -1) {
      newGlobalCss = globalCss.slice(0, markerIndex) + varsBlock;
    } else {
      newGlobalCss = globalCss.trimEnd() + "\n\n" + varsBlock;
    }

    writeFileSync(cssOutPath, newGlobalCss);
    console.log(`Updated ${cssOutPath}`);
  }
}

// ---------------------------------------------------------------------------
// 7. Generate NativeWind tailwind.config.js colors
// ---------------------------------------------------------------------------

if (config.nativewind?.generateTailwindColors) {
  const twColorsPath = resolve(appRoot, config.nativewind.generateTailwindColors);
  const twLines = [
    "/**",
    " * AUTO-GENERATED by scripts/generate-theme.mjs",
    " * Do not edit manually. Run: pnpm generate:theme",
    " */",
    "",
    "module.exports = {",
  ];
  for (const { varName } of colorKeys) {
    const name = varName.replace(/^--/, ""); // --muted-foreground → muted-foreground
    twLines.push(`  "${name}": "var(${varName})",`);
  }
  twLines.push("};");
  twLines.push("");
  writeFileSync(twColorsPath, twLines.join("\n"));
  console.log(`Generated ${twColorsPath}`);
}

// ---------------------------------------------------------------------------
// 8. Auto-discover and generate design tokens (non-color variables)
//    Scans :root for variable groups like --spacing-*, --shadow-*, etc.
//    Radius is special — parsed from @theme inline calc() expressions.
// ---------------------------------------------------------------------------

{
  const tokensOutPath = resolve(appRoot, config.tokensOutput || "./src/generated/tokens.ts");

  const tokenLines = [
    "/**",
    " * AUTO-GENERATED by scripts/generate-theme.mjs",
    " * Source: " + config.source,
    " *",
    " * Do not edit manually. Run: pnpm generate:theme",
    " */",
    "",
  ];

  // --- Radius tokens (special: parsed from @theme inline calc expressions) ---
  const radiusBaseRaw = lightVars.get("--radius");
  if (radiusBaseRaw) {
    const baseRem = parseFloat(radiusBaseRaw);
    const radiusRegex = /--radius-([[\w-]+):\s*(?:calc\(var\(--radius\)\s*\*\s*([\d.]+)\)|var\(--radius\))/g;
    const radiusEntries = [];
    let rm;
    while ((rm = radiusRegex.exec(css)) !== null) {
      const name = rm[1];
      const multiplier = rm[2] ? parseFloat(rm[2]) : 1;
      const px = Math.round(baseRem * multiplier * 16 * 100) / 100;
      radiusEntries.push([name, px]);
    }

    if (radiusEntries.length > 0) {
      tokenLines.push("export const Radius = {");
      for (const [name, px] of radiusEntries) {
        const key = /^[a-zA-Z_$]/.test(name) ? name : `"${name}"`;
        tokenLines.push(`  ${key}: ${px},`);
      }
      tokenLines.push("} as const;");
      tokenLines.push("");
      console.log(`  Radius tokens: ${radiusEntries.length} (base: ${baseRem}rem)`);
    }
  }

  // --- Auto-discover token groups from :root ---
  // Finds all --prefix-name variables with rem/px/numeric values,
  // groups them by prefix, and generates a named export for each group.
  const tokenGroups = new Map(); // prefix → [[name, pxValue], ...]
  const skipPrefixes = ["--color-", "--font-"]; // these aren't numeric tokens

  for (const [varName, value] of lightVars.entries()) {
    // Skip color values, radius (handled above), and standalone vars
    if (isColorValue(value)) continue;
    if (varName === "--radius") continue;

    // Must have a prefix pattern: --group-name
    const prefixMatch = varName.match(/^--([\w]+)-([\w-]+)$/);
    if (!prefixMatch) continue;

    const [, group, name] = prefixMatch;
    const fullPrefix = `--${group}-`;
    if (skipPrefixes.some((p) => fullPrefix.startsWith(p))) continue;

    // Parse numeric value (rem → px, px → px, plain number → number)
    let numericValue;
    if (value.endsWith("rem")) {
      numericValue = Math.round(parseFloat(value) * 16 * 100) / 100;
    } else if (value.endsWith("px")) {
      numericValue = parseFloat(value);
    } else if (!isNaN(parseFloat(value)) && /^[\d.]+$/.test(value.trim())) {
      numericValue = parseFloat(value);
    }

    if (numericValue == null || isNaN(numericValue)) continue;

    if (!tokenGroups.has(group)) {
      tokenGroups.set(group, []);
    }
    tokenGroups.get(group).push([name, numericValue]);
  }

  for (const [group, entries] of tokenGroups.entries()) {
    // Capitalize first letter for export name: spacing → Spacing, shadow → Shadow
    const exportName = group.charAt(0).toUpperCase() + group.slice(1);
    tokenLines.push(`export const ${exportName} = {`);
    for (const [name, value] of entries) {
      const key = /^[a-zA-Z_$]/.test(name) ? name : `"${name}"`;
      tokenLines.push(`  ${key}: ${value},`);
    }
    tokenLines.push("} as const;");
    tokenLines.push("");
    console.log(`  ${exportName} tokens: ${entries.length}`);
  }

  mkdirSync(dirname(tokensOutPath), { recursive: true });
  writeFileSync(tokensOutPath, tokenLines.join("\n"));
  console.log(`Generated ${tokensOutPath}`);
}
