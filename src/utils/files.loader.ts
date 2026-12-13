import { glob } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Returns file:// URLs (required by `import()` for absolute paths on Windows). */
export async function loadFiles(directory: string): Promise<string[]> {
  const cwd = join(process.cwd(), 'src', directory);
  const files: string[] = [];
  for await (const file of glob('**/*.{ts,js}', { cwd })) {
    if (!file.endsWith('.d.ts'))
      files.push(pathToFileURL(join(cwd, file)).href);
  }
  return files;
}
