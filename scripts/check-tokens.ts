import * as fs from 'fs';
import * as path from 'path';

const tokensCssPath = path.resolve(__dirname, '../apps/client/src/styles/tokens.css');
const srcDir = path.resolve(__dirname, '../apps/client/src');

if (!fs.existsSync(tokensCssPath)) {
  console.error(`Tokens file not found at ${tokensCssPath}`);
  process.exit(1);
}

const tokensCss = fs.readFileSync(tokensCssPath, 'utf8');

const validColors = new Set<string>();
const validShadows = new Set<string>();
const validFonts = new Set<string>();
const validTexts = new Set<string>(); 

const lines = tokensCss.split('\n');
for (const line of lines) {
  const colorMatch = line.match(/--color-([a-z0-9-]+):/);
  if (colorMatch) validColors.add(colorMatch[1]);

  const shadowMatch = line.match(/--shadow-([a-z0-9-]+):/);
  if (shadowMatch) validShadows.add(shadowMatch[1]);

  const textFamilyMatch = line.match(/--text-([a-z0-9-]+)-family:/);
  if (textFamilyMatch) {
    validFonts.add(textFamilyMatch[1]);
    validTexts.add(textFamilyMatch[1]);
  }
}

const ignoreLists = {
  bg: new Set(['auto', 'cover', 'contain', 'center', 'top', 'bottom', 'left', 'right', 'repeat', 'no-repeat', 'fixed', 'local', 'scroll', 'clip', 'origin', 'transparent', 'none']),
  text: new Set(['center', 'left', 'right', 'justify', 'start', 'end', 'wrap', 'nowrap', 'truncate', 'ellipsis', 'clip', 'transparent']),
  border: new Set(['solid', 'dashed', 'dotted', 'double', 'hidden', 'none', '0', '2', '4', '8', 't', 'r', 'b', 'l', 'x', 'y', 'transparent']),
  ring: new Set(['inset', '0', '1', '2', '4', '8']),
  shadow: new Set(['inner', 'none']),
  font: new Set(['sans', 'serif', 'mono', 'bold', 'semibold', 'normal', 'light', 'italic', 'medium', 'extrabold', 'black'])
};

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []) {
  const files = fs.readdirSync(dirPath);
  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
        arrayOfFiles.push(fullPath);
      }
    }
  }
  return arrayOfFiles;
}

const files = getAllFiles(srcDir);
let hasErrors = false;

/**
 * Raw colour literals — the blind spot that let `rgba(16,185,129,.5)`
 * (emerald-500, not in the palette) ship past every other check.
 *
 * The class scanner below validates token *names*; a raw CSS colour has no
 * name to validate, so it sailed through. The hex grep only ever matched
 * `#RRGGBB`, so `rgba()` was invisible to it too.
 *
 * For alpha, use `color-mix(in srgb, var(--color-x) 50%, transparent)`
 * or a `/opacity` modifier. Never a literal.
 */
// NB: no `\b` before rgb/hsl. Tailwind arbitrary values use `_` for spaces
// (`shadow-[0_0_8px_rgba(...)]`), and `_` is a word character — so a word
// boundary silently fails on exactly the form these bugs ship in.
const RAW_COLOR = /(?:rgba?|hsla?)\s*\(|#[0-9a-fA-F]{3,8}\b/g;
// `#000`/`#fff` inside a mask gradient are structural, not colour choices —
// mask-composite needs opaque stops to trace the border. Same for `transparent`.
const RAW_COLOR_ALLOWED = /\[mask[^\]]*\]|linear-gradient\(transparent/;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  content.split('\n').forEach((line, i) => {
    if (RAW_COLOR_ALLOWED.test(line)) return;
    const hits = line.match(RAW_COLOR);
    if (hits) {
      console.error(
        `Raw colour literal in ${path.relative(process.cwd(), file)}:${i + 1}: ${hits.join(', ')}\n` +
        `  → use a token. For alpha: color-mix(in srgb, var(--color-x) 50%, transparent)`
      );
      hasErrors = true;
    }
  });
}

const classRegex = /(?:^|[\s"'`])(?:hover:|focus:|active:|disabled:|sm:|md:|lg:|xl:)*(bg|text|border|ring|shadow|font)-([a-z0-9-]+(?:-[a-z0-9-]+)*)(?=[\s"'`]|$)/g;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const classBlocks: string[] = [];
  const classNameRegex = /className\s*=\s*(?:["'`](.*?)["'`]|\{([\s\S]*?)\})/g;
  let cnMatch;
  while ((cnMatch = classNameRegex.exec(content)) !== null) {
    if (cnMatch[1]) classBlocks.push(cnMatch[1]);
    if (cnMatch[2]) classBlocks.push(cnMatch[2]);
  }
  
  const fnRegex = /\b(?:cn|cva)\s*\(([\s\S]*?)\)/g;
  let fnMatch;
  while ((fnMatch = fnRegex.exec(content)) !== null) {
    classBlocks.push(fnMatch[1]);
  }
  
  const combinedContent = classBlocks.join(' ');

  let match;
  while ((match = classRegex.exec(combinedContent)) !== null) {
    const prefix = match[1] as keyof typeof ignoreLists;
    const name = match[2];

    if (ignoreLists[prefix].has(name)) continue;

    if (prefix === 'border' && /^(t|b|l|r|x|y)(-[0-9]+)?$/.test(name)) continue;
    if (prefix === 'ring' && /^offset(-[a-z0-9-]+)?$/.test(name)) continue;

    if (prefix === 'bg' && /^gradient-to-(t|b|l|r|tr|tl|br|bl)$/.test(name)) continue;

    let isValid = false;
    if (prefix === 'bg' || prefix === 'border' || prefix === 'ring') {
      isValid = validColors.has(name);
    } else if (prefix === 'text') {
      isValid = validColors.has(name) || validTexts.has(name);
    } else if (prefix === 'shadow') {
      isValid = validShadows.has(name) || validColors.has(name);
    } else if (prefix === 'font') {
      isValid = validFonts.has(name);
    }
    
    if (!isValid) {
      console.error(`Invalid token usage in ${path.relative(process.cwd(), file)}: ${prefix}-${name}`);
      hasErrors = true;
    }
  }
}

if (hasErrors) {
  process.exit(1);
} else {
  console.log('All tokens valid.');
}
