import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const sourceRoot = join(repoRoot, 'src');
const sourceExtensions = new Set(['.js', '.jsx', '.ts', '.tsx']);
const textAttributes = new Set([
  'alt',
  'aria-description',
  'aria-label',
  'description',
  'emptyState',
  'helperText',
  'label',
  'placeholder',
  'title',
  'tooltip',
]);
const textProperties = new Set([
  'alt',
  'ariaLabel',
  'bodyText',
  'buttonText',
  'cancelText',
  'confirmText',
  'content',
  'description',
  'emptyState',
  'emptyStateBody',
  'emptyStateTitle',
  'headerText',
  'heading',
  'helperText',
  'instruction',
  'label',
  'message',
  'noDataBody',
  'noDataDescription',
  'noDataTitle',
  'noResultsText',
  'placeholder',
  'submitText',
  'subtitle',
  'summary',
  'title',
  'tooltip',
]);

const walk = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return walk(path);
    if (!entry.isFile() || !sourceExtensions.has(extname(path))) return [];
    if (
      /\.(test|spec|cy)\.[^.]+$/.test(path) ||
      path.includes('/__fixtures__/')
    ) {
      return [];
    }
    return [path];
  });

const hasVisibleWords = (value) => /\p{L}{2,}/u.test(value.trim());
const literalText = (node) => {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  if (ts.isJsxExpression(node) && node.expression) {
    return literalText(node.expression);
  }
  return undefined;
};

const candidates = [];
for (const path of walk(sourceRoot)) {
  const source = readFileSync(path, 'utf8');
  const sourceFile = ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true,
    extname(path) === '.tsx' || extname(path) === '.jsx'
      ? ts.ScriptKind.TSX
      : extname(path) === '.ts'
        ? ts.ScriptKind.TS
        : ts.ScriptKind.JSX,
  );

  const add = (node, kind, value) => {
    if (!hasVisibleWords(value)) return;
    const location = sourceFile.getLineAndCharacterOfPosition(
      node.getStart(sourceFile),
    );
    candidates.push({
      file: relative(repoRoot, path),
      kind,
      line: location.line + 1,
      value: value.trim().replace(/\s+/g, ' '),
    });
  };

  const visit = (node) => {
    if (ts.isJsxText(node)) {
      add(node, 'jsx-text', node.text);
    } else if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(sourceFile);
      const value = node.initializer && literalText(node.initializer);
      if (textAttributes.has(name) && value) add(node, `jsx-${name}`, value);
    } else if (ts.isPropertyAssignment(node)) {
      const name = node.name.getText(sourceFile).replace(/^['"]|['"]$/g, '');
      const value = literalText(node.initializer);
      if (textProperties.has(name) && value)
        add(node, `property-${name}`, value);
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
}

const byFile = new Map();
for (const candidate of candidates) {
  byFile.set(candidate.file, (byFile.get(candidate.file) ?? 0) + 1);
}

console.log(`Candidate raw UI strings: ${candidates.length}`);
console.log(`Source files with candidates: ${byFile.size}`);
console.log('Candidate files by feature directory:');
const byDirectory = new Map();
for (const [file, count] of byFile) {
  const directory = file.split('/').slice(0, 3).join('/');
  byDirectory.set(directory, (byDirectory.get(directory) ?? 0) + count);
}
for (const [directory, count] of [...byDirectory].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${directory}: ${count}`);
}
console.log('');
console.log('Review candidates with: npm run i18n:audit -- --details');
if (process.argv.includes('--details')) {
  for (const candidate of candidates) {
    console.log(
      `${candidate.file}:${candidate.line} [${candidate.kind}] ${candidate.value}`,
    );
  }
}
