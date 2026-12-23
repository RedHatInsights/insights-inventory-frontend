import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const tempDirectory = mkdtempSync(join(tmpdir(), 'inventory-i18n-'));
const extractedPath = join(tempDirectory, 'en.json');
const cliPath = join(repoRoot, 'node_modules/@formatjs/cli/bin/formatjs');
const catalogPath = join(repoRoot, 'src/i18n/messages/en.json');

try {
  const extraction = spawnSync(
    process.execPath,
    [
      cliPath,
      'extract',
      'src/**/*.{js,jsx,ts,tsx}',
      '--ignore',
      'src/**/*.test.*',
      'src/**/*.cy.*',
      'src/**/__fixtures__/**',
      '--out-file',
      extractedPath,
    ],
    { cwd: repoRoot, encoding: 'utf8' },
  );

  if (extraction.status !== 0) {
    process.stderr.write(extraction.stderr || extraction.stdout);
    process.exitCode = extraction.status ?? 1;
  } else {
    const extracted = JSON.parse(readFileSync(extractedPath, 'utf8'));
    const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
    const extractedIds = Object.keys(extracted).sort();
    const catalogIds = Object.keys(catalog).sort();
    const missing = extractedIds.filter((id) => !(id in catalog));
    const stale = catalogIds.filter((id) => !(id in extracted));
    const changed = extractedIds.filter(
      (id) =>
        id in catalog &&
        extracted[id].defaultMessage !== catalog[id].defaultMessage,
    );

    if (missing.length || stale.length || changed.length) {
      console.error(
        'English i18n catalog is out of sync with source messages.',
      );
      if (missing.length)
        console.error(`Missing catalog IDs: ${missing.join(', ')}`);
      if (stale.length)
        console.error(`Unused catalog IDs: ${stale.join(', ')}`);
      if (changed.length)
        console.error(`Changed source messages: ${changed.join(', ')}`);
      console.error(
        'Run `npm run i18n:extract` and review the catalog changes.',
      );
      process.exitCode = 1;
    }
  }
} finally {
  rmSync(tempDirectory, { recursive: true, force: true });
}
