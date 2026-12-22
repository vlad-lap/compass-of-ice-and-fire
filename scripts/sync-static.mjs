import { cpSync, rmSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { getConsolePrefix } from './console-utils.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const PUBLIC = join(ROOT, 'public');

const STATIC_DIRS = ['geodata', 'data', 'languages'];
const EXCLUDED_PATHS = [join(ROOT, 'data', 'raw')];

for (const dir of STATIC_DIRS) {
    const target = join(PUBLIC, dir);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(ROOT, dir), target, {
        recursive: true,
        filter: source => !EXCLUDED_PATHS.includes(source),
    });
    console.log(`${getConsolePrefix('static', dir)} copied to public/${dir}`);
}
