const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const fs = require('node:fs');
const ts = require('typescript');
const { createTsLoader } = require('./load-typescript.cjs');
const root = path.resolve(__dirname, '../src');
const load = createTsLoader();
const locale = load(path.join(root, 'i18n/locale.ts'));
const { translate } = load(path.join(root, 'i18n/translate.ts'));
const { greekUi, englishUi } = load(path.join(root, 'i18n/messages/ui.ts'));
const prefs = load(path.join(root, 'lib/prefs/keys.ts')).PREF_KEYS;

test('English is the default for absent, invalid, and unsupported saved values', () => {
    for (const value of [null, '', 'fr', 'el', 'EN', '"en"']) assert.equal(locale.parseDeviceLanguage(value), 'en');
    assert.equal(locale.parseDeviceLanguage('gr'), 'gr');
    assert.equal(locale.parseDeviceLanguage('en'), 'en');
    assert.equal(locale.getAppLocale(), 'en');
});

test('the app starts in English on the server and in the browser and honors saved Greek', () => {
    const loadFresh = createTsLoader();
    const freshLocale = loadFresh(path.join(root, 'i18n/locale.ts'));
    const { translate: freshTranslate } = loadFresh(path.join(root, 'i18n/translate.ts'));
    try {
        assert.equal(freshLocale.getAppLocale(), 'en');
        assert.equal(freshTranslate('Settings'), 'Settings');

        global.window = {};
        global.localStorage = { getItem: () => null };
        assert.equal(freshLocale.getAppLocale(), 'en');
        assert.equal(freshLocale.readDeviceLanguage(), 'en');

        global.localStorage = { getItem: () => 'gr' };
        freshLocale.applyDeviceLanguage(freshLocale.readDeviceLanguage());
        assert.equal(freshLocale.getAppLocale(), 'el');
        assert.equal(freshTranslate('Settings'), 'Ρυθμίσεις');
    } finally {
        delete global.window;
        delete global.localStorage;
    }
});

test('language saves as gr/en, emits same-tab changes, and survives a new runtime', () => {
    const saved = new Map();
    let changes = 0;
    global.window = { dispatchEvent(event) { assert.equal(event.type, locale.LANGUAGE_CHANGE_EVENT); changes++; } };
    global.localStorage = { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
    try {
        locale.saveDeviceLanguage('en');
        assert.equal(saved.get(prefs.uiLanguage), 'en');
        assert.equal(locale.getAppLocale(), 'en');
        assert.equal(translate('Settings'), 'Settings');
        const fresh = createTsLoader()(path.join(root, 'i18n/locale.ts'));
        fresh.applyDeviceLanguage(fresh.readDeviceLanguage());
        assert.equal(fresh.getAppLocale(), 'en');
        locale.saveDeviceLanguage('gr');
        assert.equal(saved.get(prefs.uiLanguage), 'gr');
        assert.equal(translate('Settings'), 'Ρυθμίσεις');
        assert.equal(changes, 2);
    } finally { delete global.window; delete global.localStorage; }
});

test('blocked localStorage does not stop selecting a language, while SSR stays English', () => {
    global.window = { dispatchEvent() {} };
    global.localStorage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
    try {
        assert.equal(locale.readDeviceLanguage(), 'en');
        locale.saveDeviceLanguage('gr');
        assert.equal(locale.getAppLocale(), 'el');
    } finally { delete global.window; delete global.localStorage; }
    assert.equal(locale.getAppLocale(), 'en');
});

test('messages interpolate complete phrases without changing supplied content', () => {
    assert.equal(translate('Delete {0}?', ['My English note'], 'el'), 'Διαγραφή My English note;');
    assert.equal(translate('Σημειώσεις', [], 'en'), 'Notes');
    assert.equal(translate('You don&apos;t have any folders yet.', [], 'en'), "You don't have any folders yet.");
    assert.equal(translate('{0} items', ['{1}'], 'en'), '{1} items');
    for (const [source, translated] of Object.entries(greekUi)) {
        assert.ok(translated.trim(), `Empty translation: ${source}`);
        for (const placeholder of translated.matchAll(/\{\d+\}/g)) {
            assert.ok(source.includes(placeholder[0]), `Unknown placeholder in ${source}`);
        }
        if (/[Α-Ωα-ω]/.test(source) && !source.startsWith('Δ vs')) assert.ok(englishUi[source], `Missing English: ${source}`);
    }
});

test('module-level option labels resolve in the current language and retain stable preset values', () => {
    const { TX_DATE_PRESETS_DESKTOP, applyTxDatePreset } = load(path.join(root, 'app/(protected)/finances/transactions/_utils/txDateRange.ts'));
    global.window = {};
    try {
        locale.applyDeviceLanguage('gr');
        assert.equal(TX_DATE_PRESETS_DESKTOP[0].label, 'Όλα');
        assert.equal(TX_DATE_PRESETS_DESKTOP[0].months, 0);
        locale.applyDeviceLanguage('en');
        assert.equal(TX_DATE_PRESETS_DESKTOP[0].label, 'All');
        assert.deepEqual(applyTxDatePreset(TX_DATE_PRESETS_DESKTOP[0], () => '2026-11-18'), { dateFrom: '', dateTo: '' });
    } finally { locale.applyDeviceLanguage('gr'); delete global.window; }
});

test('every static application translation call has a catalog entry', () => {
    function walk(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const filename = path.join(dir, entry.name);
            if (entry.isDirectory()) { walk(filename); continue; }
            if (!/\.tsx?$/.test(filename)) continue;
            const ast = ts.createSourceFile(filename, fs.readFileSync(filename, 'utf8'), ts.ScriptTarget.Latest, true);
            function visit(node) {
                if (ts.isCallExpression(node) && node.expression.getText(ast) === 'tr' && ts.isStringLiteral(node.arguments[0])) {
                    assert.ok(node.arguments[0].text in greekUi, `Missing Greek: ${node.arguments[0].text} in ${filename}`);
                }
                ts.forEachChild(node, visit);
            }
            visit(ast);
        }
    }
    walk(root);
});
