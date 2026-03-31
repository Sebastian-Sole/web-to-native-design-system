#!/usr/bin/env node

/**
 * Reads the web app's globals.css, extracts CSS variable values,
 * converts oklch colors to hex, and writes a typed theme file
 * for the Expo app based on theme.config.json.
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
  // Find the block for this selector
  // Handle both `:root` and `.dark` style selectors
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

function oklchToHex(l, c, h) {
  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  const L_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const M_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const S_ = l - 0.0894841775 * a - 1.291485548 * b;

  const L3 = L_ * L_ * L_;
  const M3 = M_ * M_ * M_;
  const S3 = S_ * S_ * S_;

  const toSrgb = (x) =>
    x >= 0.0031308 ? 1.055 * Math.pow(x, 1 / 2.4) - 0.055 : 12.92 * x;

  const r = Math.round(Math.min(255, Math.max(0, toSrgb(+4.0767416621 * L3 - 3.3077115913 * M3 + 0.2309699292 * S3) * 255)));
  const g = Math.round(Math.min(255, Math.max(0, toSrgb(-1.2684380046 * L3 + 2.6097574011 * M3 - 0.3413193965 * S3) * 255)));
  const bl = Math.round(Math.min(255, Math.max(0, toSrgb(-0.0041960863 * L3 - 0.7034186147 * M3 + 1.707614701 * S3) * 255)));

  return "#" + [r, g, bl].map((v) => v.toString(16).padStart(2, "0")).join("");
}

/**
 * Converts a CSS color value to a hex or rgba string usable in React Native.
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
      // Convert to hex+alpha (#rrggbbaa) for NativeWind compatibility
      const alphaHex = Math.round(alpha * 255).toString(16).padStart(2, "0");
      return hex + alphaHex;
    }
    return hex;
  }

  // Already hex — pass through
  if (value.startsWith("#")) {
    return value;
  }

  // Convert rgb/rgba to hex for NativeWind compatibility
  const rgbaMatch = value.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+%?))?\s*\)/
  );
  if (rgbaMatch) {
    const [, r, g, b, a] = rgbaMatch;
    const hex =
      "#" +
      [r, g, b]
        .map((v) =>
          Math.round(parseFloat(v)).toString(16).padStart(2, "0")
        )
        .join("");
    if (a != null) {
      const alpha = a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
      return hex + Math.round(alpha * 255).toString(16).padStart(2, "0");
    }
    return hex;
  }

  throw new Error(`Unsupported color format: ${value}`);
}

// ---------------------------------------------------------------------------
// 4. Generate theme file
// ---------------------------------------------------------------------------

function buildThemeObject(cssVars, tokenMap) {
  const result = {};
  for (const [nativeKey, cssVar] of Object.entries(tokenMap)) {
    const raw = cssVars.get(cssVar);
    if (raw == null) {
      throw new Error(`CSS variable "${cssVar}" not found in stylesheet`);
    }
    result[nativeKey] = cssColorToNative(raw);
  }
  return result;
}

const themes = {};
for (const [themeName, themeDef] of Object.entries(config.themes)) {
  const cssVars = parseCssBlock(css, themeDef.selector);
  themes[themeName] = buildThemeObject(cssVars, themeDef.tokens);
}

// Build the output TypeScript
const lines = [
  "/**",
  " * AUTO-GENERATED by scripts/generate-theme.mjs",
  " * Source: " + config.source,
  " *",
  " * Do not edit manually. Run: pnpm generate:theme",
  " */",
  "",
];

// Derive the type from the first theme's keys
const firstTheme = Object.values(themes)[0];
const keys = Object.keys(firstTheme);

lines.push(`export type GeneratedThemeColors = {`);
for (const key of keys) {
  lines.push(`  readonly ${key}: string;`);
}
lines.push(`};`);
lines.push("");

for (const [themeName, themeObj] of Object.entries(themes)) {
  lines.push(`export const ${themeName}: GeneratedThemeColors = {`);
  for (const [key, value] of Object.entries(themeObj)) {
    lines.push(`  ${key}: "${value}",`);
  }
  lines.push(`} as const;`);
  lines.push("");
}

// Write output
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, lines.join("\n"));

console.log(`Generated ${outputPath}`);
console.log(`  Themes: ${Object.keys(themes).join(", ")}`);
console.log(`  Tokens per theme: ${keys.length}`);

// ---------------------------------------------------------------------------
// 5. Generate NativeWind CSS file (if configured)
// ---------------------------------------------------------------------------

if (config.nativewind) {
  const { cssOutput } = config.nativewind;

  if (cssOutput) {
    const cssOutPath = resolve(appRoot, cssOutput);

    // Build the CSS variables block
    const varLines = [];
    varLines.push("/* AUTO-GENERATED theme variables — do not edit above this line */");
    varLines.push("");
    varLines.push(":root {");
    const lightTheme = themes.light;
    for (const [key, value] of Object.entries(lightTheme)) {
      varLines.push(`  --${camelToKebab(key)}: ${value};`);
    }
    varLines.push("}");
    varLines.push("");
    varLines.push("@media (prefers-color-scheme: dark) {");
    varLines.push("  :root {");
    const darkTheme = themes.dark;
    for (const [key, value] of Object.entries(darkTheme)) {
      varLines.push(`    --${camelToKebab(key)}: ${value};`);
    }
    varLines.push("  }");
    varLines.push("}");
    varLines.push("");
    const varsBlock = varLines.join("\n");

    // Read the global.css and replace/append the generated section
    const globalCss = readFileSync(cssOutPath, "utf-8");
    const marker = "/* AUTO-GENERATED theme variables";
    const markerIndex = globalCss.indexOf(marker);
    let newGlobalCss;
    if (markerIndex !== -1) {
      // Replace everything from marker to end of file
      newGlobalCss = globalCss.slice(0, markerIndex) + varsBlock;
    } else {
      // Append to end
      newGlobalCss = globalCss.trimEnd() + "\n\n" + varsBlock;
    }

    writeFileSync(cssOutPath, newGlobalCss);
    console.log(`Updated ${cssOutPath} (NativeWind CSS variables)`);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function camelToKebab(str) {
  return str.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}

function findForegroundKey(baseKey, allKeys) {
  const fgKey = baseKey + "Foreground";
  return allKeys.includes(fgKey) ? fgKey : null;
}
