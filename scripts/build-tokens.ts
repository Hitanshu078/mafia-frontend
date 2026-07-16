import fs from 'fs';
import path from 'path';
import yaml from 'yaml';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const designPath = path.resolve(__dirname, '../Designs/mafia_midnight_comic_noir/DESIGN.md');
const content = fs.readFileSync(designPath, 'utf-8');
const yamlMatch = content.match(/^---\n([\s\S]*?)\n---/);

if (!yamlMatch) {
  console.error('No YAML frontmatter found');
  process.exit(1);
}

const parsed = yaml.parse(yamlMatch[1]);

// 1. Generate CSS
let css = `:root {\n`;

let twColors: Record<string, string> = {};
for (const [key, value] of Object.entries(parsed.colors)) {
  css += `  --color-${key}: ${value};\n`;
  twColors[key] = `var(--color-${key})`;
}

let twSpacing: Record<string, string> = {};
for (const [key, value] of Object.entries(parsed.spacing)) {
  css += `  --space-${key}: ${value};\n`;
  twSpacing[key] = `var(--space-${key})`;
}

let twRounded: Record<string, string> = {};
for (const [key, value] of Object.entries(parsed.rounded)) {
  const cssKey = key === 'DEFAULT' ? 'default' : key;
  css += `  --radius-${cssKey}: ${value};\n`;
  twRounded[key] = `var(--radius-${cssKey})`;
}

let twShadows: Record<string, string> = {};
for (const [key, value] of Object.entries(parsed.shadows)) {
  css += `  --shadow-${key}: ${value};\n`;
  twShadows[key] = `var(--shadow-${key})`;
}

let twMotion: Record<string, string> = {};
let motionTsContent = `// Auto-generated. Do not edit.\n`;
for (const [key, value] of Object.entries(parsed.motion)) {
  css += `  --motion-${key}: ${value};\n`;
  twMotion[key] = `var(--motion-${key})`;
  
  const ms = parseInt((value as string).replace('ms', ''), 10);
  const camelKey = key.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
  motionTsContent += `export const motion${camelKey.charAt(0).toUpperCase() + camelKey.slice(1)} = ${ms};\n`;
}

let twTypography: Record<string, any> = {};
let twFontFamily: Record<string, string> = {};
for (const [key, styles] of Object.entries(parsed.typography)) {
  const fontFam = (styles as any).fontFamily;
  const size = (styles as any).fontSize;
  const weight = (styles as any).fontWeight;
  const lineH = (styles as any).lineHeight;
  const letterS = (styles as any).letterSpacing;

  css += `  --text-${key}-family: "${fontFam}";\n`;
  css += `  --text-${key}-size: ${size};\n`;
  css += `  --text-${key}-weight: ${weight};\n`;
  css += `  --text-${key}-line-height: ${lineH};\n`;
  css += `  --text-${key}-letter-spacing: ${letterS};\n`;

  twTypography[key] = [
    `var(--text-${key}-size)`,
    {
      lineHeight: `var(--text-${key}-line-height)`,
      letterSpacing: `var(--text-${key}-letter-spacing)`,
      fontWeight: `var(--text-${key}-weight)`,
    }
  ];
  twFontFamily[key] = `var(--text-${key}-family)`;
}

css += `}\n`;

const cssOutputPath = path.resolve(__dirname, '../apps/client/src/styles/tokens.css');
fs.mkdirSync(path.dirname(cssOutputPath), { recursive: true });
fs.writeFileSync(cssOutputPath, css);

const motionTsPath = path.resolve(__dirname, '../apps/client/src/styles/motion.ts');
fs.writeFileSync(motionTsPath, motionTsContent);

// 2. Generate Tailwind Config
function toJsObjectString(obj: any, indent = '      '): string {
  if (typeof obj !== 'object' || obj === null) {
    if (typeof obj === 'string') return `'${obj}'`;
    return String(obj);
  }
  if (Array.isArray(obj)) {
    return `[\n${indent}  ` + obj.map(o => toJsObjectString(o, indent + '  ')).join(`,\n${indent}  `) + `\n${indent}]`;
  }
  let str = `{\n`;
  for (const [k, v] of Object.entries(obj)) {
    str += `${indent}  '${k}': ${toJsObjectString(v, indent + '  ')},\n`;
  }
  str += `${indent}}`;
  return str;
}

const twConfigPath = path.resolve(__dirname, '../apps/client/tailwind.config.ts');
const twConfigContent = `import type { Config } from 'tailwindcss';

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: ${toJsObjectString(twColors)},
      spacing: ${toJsObjectString(twSpacing)},
      borderRadius: ${toJsObjectString(twRounded)},
      boxShadow: ${toJsObjectString(twShadows)},
      transitionDuration: ${toJsObjectString(twMotion)},
      fontSize: ${toJsObjectString(twTypography)},
      fontFamily: ${toJsObjectString(twFontFamily)}
    },
  },
  plugins: [],
} satisfies Config;
`;
fs.writeFileSync(twConfigPath, twConfigContent);

console.log(`Generated ${Object.keys(parsed.colors).length} colors, ${Object.keys(parsed.spacing).length} spacing, ${Object.keys(parsed.rounded).length} radii, ${Object.keys(parsed.shadows).length} shadows, ${Object.keys(parsed.motion).length} motion, ${Object.keys(parsed.typography).length} typography tokens.`);
