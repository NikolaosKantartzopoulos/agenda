const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { createRequire } = require('node:module');

/** Small cached loader for testing the actual TS helpers without a bundler. */
function createTsLoader() {
    const cache = new Map();
    return function loadTs(filename) {
        if (cache.has(filename)) return cache.get(filename).exports;
        const source = fs.readFileSync(filename, 'utf8');
        const { outputText } = ts.transpileModule(source, {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
            fileName: filename,
        });
        const mod = { exports: {} };
        cache.set(filename, mod);
        const nativeRequire = createRequire(filename);
        const localRequire = name => {
            const base = name.startsWith('@/') ? path.resolve(__dirname, '../src', name.slice(2))
                : name.startsWith('.') ? path.resolve(path.dirname(filename), name) : null;
            if (base) {
                for (const suffix of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
                    if (fs.existsSync(base + suffix)) return loadTs(base + suffix);
                }
            }
            return nativeRequire(name);
        };
        new Function('require', 'module', 'exports', outputText)(localRequire, mod, mod.exports);
        return mod.exports;
    };
}
module.exports = { createTsLoader };
