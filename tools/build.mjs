import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
const read = (name) => fs.readFile(path.join(root, name), 'utf8');

// Assemble plain HTML section components without a runtime framework.
export async function page() {
  const layout = await read('src/layout.html');
  let result = layout;
  for (const match of layout.matchAll(/<!-- component:([\w-]+) -->/g)) {
    const component = await read(`src/components/${match[1]}.html`);
    result = result.replace(match[0], () => component);
  }
  return result;
}

const mime = { '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf' };
async function dataUrl(filename) {
  const bytes = await fs.readFile(filename);
  return `data:${mime[path.extname(filename)]};base64,${bytes.toString('base64')}`;
}

async function stylesheet(filename) {
  let css = await fs.readFile(filename, 'utf8');
  for (const match of [...css.matchAll(/@import url\('([^']+)'\);/g)]) {
    css = css.replace(match[0], () => '');
    // index.css contains imports only; preserve their declaration order.
    css += await stylesheet(path.resolve(path.dirname(filename), match[1]));
  }
  for (const match of [...css.matchAll(/url\(["']?(\.\.\/\.\.\/assets\/[^"')]+)["']?\)/g)]) {
    const url = await dataUrl(path.resolve(path.dirname(filename), match[1]));
    css = css.replace(match[0], () => `url("${url}")`);
  }
  return css;
}

// Tiny export adapter for this project's named ES imports/exports.
// Browser development uses native modules; only the sharing file needs inlining.
async function bundle(entry) {
  const modules = new Map();
  async function visit(filename) {
    if (modules.has(filename)) return;
    modules.set(filename, '');
    let source = await read(filename);
    for (const match of [...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*'([^']+)';/g)]) {
      const dependency = path.posix.normalize(
        path.posix.join(path.posix.dirname(filename), match[2]),
      );
      await visit(dependency);
      source = source.replace(
        match[0],
        () => `const {${match[1]}} = modules[${JSON.stringify(dependency)}];`,
      );
    }
    const names = [...source.matchAll(/export\s+(?:async\s+)?(?:function|const|let)\s+([$\w]+)/g)].map(
      (m) => m[1],
    );
    source = source.replace(/\bexport\s+/g, '');
    modules.delete(filename);
    modules.set(
      filename,
      `modules[${JSON.stringify(filename)}] = (() => {\n${source}\nreturn { ${names.join(', ')} };\n})();`,
    );
  }
  await visit(entry);
  return `(() => {\nconst modules = {};\n${[...modules.values()].join('\n')}\n})();`;
}

export async function build() {
  const html = await page();
  await fs.writeFile(
    path.join(root, 'index.html'),
    '<!-- Generated from src/layout.html and src/components. -->\n' + html,
  );
  let standalone = html.replace(/<link rel="stylesheet" href="src\/styles\/index.css"\s*\/?>/, '');
  const css = await stylesheet(path.join(root, 'src/styles/index.css'));
  standalone = standalone.replace('</head>', () => `<style>\n${css}\n</style>\n</head>`);
  const javascript = await bundle('src/app.js');
  new Function(javascript);
  standalone = standalone.replace(
    '<script type="module" src="src/app.js"></script>',
    () => `<script>\n${javascript}\n</script>`,
  );
  for (const match of [...standalone.matchAll(/src="(assets\/[^"<>]+)"/g)]) {
    const url = await dataUrl(path.join(root, match[1]));
    standalone = standalone.replace(match[0], () => `src="${url}"`);
  }
  await fs.writeFile(path.join(root, 'wedding-invitation.html'), standalone);
  console.log('Built index.html and the standalone wedding-invitation.html.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await build();
