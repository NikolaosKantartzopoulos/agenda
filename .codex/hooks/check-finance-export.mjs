import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isAbsolute, relative, resolve } from 'node:path';

const finance = 'app-frontend/src/app/(protected)/finances';
const comparison = `${finance}/analytics/yearly-comparisons/`;
const exportTest = 'scripts/yearly-comparison-llm.test.cjs';
const apiTest = 'scripts/transactions-api.test.cjs';
const apiSource = `${finance}/_api/transactions-api.ts`;

const event = JSON.parse(readFileSync(0, 'utf8'));
if (event.hook_event_name !== 'PostToolUse' || event.tool_name !== 'apply_patch') {
    process.exit(0);
}

const root = realpathSync(execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trimEnd());
const cwd = realpathSync(event.cwd);
const patch = event.tool_input?.command ?? '';
const paths = [...patch.matchAll(/^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm)]
    .map(([, path]) => {
        const fromSession = isAbsolute(path) ? relative(event.cwd, path) : path;
        return relative(root, resolve(cwd, fromSession));
    });

const touchesApi = paths.includes(apiSource);
const tests = [];
if (touchesApi || paths.some(path => path.startsWith(comparison) || path === `app-frontend/${exportTest}`)) {
    tests.push(exportTest);
}
if (touchesApi || paths.includes(`app-frontend/${apiTest}`)) {
    tests.push(apiTest);
}
if (tests.length === 0) process.exit(0);

function warn(message) {
    process.stdout.write(JSON.stringify({ systemMessage: message }));
}

const frontend = resolve(root, 'app-frontend');
const rerun = `cd app-frontend && node --test ${tests.join(' ')}`;
try {
    createRequire(resolve(frontend, 'package.json')).resolve('typescript');
} catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    warn(`Finance export check skipped because TypeScript is unavailable. With dependencies installed, run: ${rerun}`);
    process.exit(0);
}

const result = spawnSync(process.execPath, ['--test', ...tests], {
    cwd: frontend,
    encoding: 'utf8',
    timeout: 20_000,
    maxBuffer: 128 * 1024,
});
if (result.status !== 0) {
    const outcome = result.error?.code ?? result.signal ?? `exit ${result.status}`;
    warn(`Finance export check failed (${outcome}). Rerun from the repository root: ${rerun}`);
}
