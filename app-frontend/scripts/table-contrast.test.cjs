const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const { createTheme, decomposeColor } = require('@mui/material/styles');
const load = require('./load-typescript.cjs').createTsLoader();
const source = name => load(path.resolve(__dirname, '../src', name));
const healthRoot = 'app/(protected)/health/';
const health = source(`${healthRoot}_utils/healthColors.ts`);
const comparative = source(`${healthRoot}_utils/healthListColors.ts`);
const hr = source(`${healthRoot}_utils/hrZoneBpm.ts`);
const { HR_ZONE_COLORS } = source(`${healthRoot}_utils/hrZoneColors.ts`);
const { DAY_LOG_PRESETS } = source(`${healthRoot}_utils/healthLogPresets.ts`);
const { readableTextColor, contrastTextColor } = source('lib/ui/contrast.ts');

// Independently check WCAG luminance without MUI's rounding.
function rgb(color) {
    const mix = /^color-mix\(in srgb, (.+) ([\d.]+)%, (.+)\)$/.exec(color);
    if (mix) {
        const a = rgb(mix[1]), b = rgb(mix[3]), weight = Number(mix[2]) / 100;
        return a.map((v, i) => v * weight + b[i] * (1 - weight));
    }
    if (color === 'white') return [255, 255, 255];
    const { type, values: v } = decomposeColor(color);
    if (type.startsWith('rgb')) return v.slice(0, 3);
    assert.ok(type.startsWith('hsl'), color);
    const h = v[0] / 60, s = v[1] / 100, l = v[2] / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h % 2 - 1)), m = l - c / 2;
    const channels = h < 1 ? [c, x, 0] : h < 2 ? [x, c, 0] : h < 3 ? [0, c, x]
        : h < 4 ? [0, x, c] : h < 5 ? [x, 0, c] : [c, 0, x];
    return channels.map(n => (n + m) * 255);
}
function luminance(c) {
    return c.map(n => n / 255).map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
        .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
}
function readable(fg, bg, label) {
    const a = luminance(rgb(fg)), b = luminance(rgb(bg));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(ratio >= 4.5, `${label}: ${fg} on ${bg} = ${ratio.toFixed(2)}:1`);
}
function resolveColor(value, theme) {
    const color = typeof value === 'function' ? value(theme) : value;
    if (color === 'background.paper') return theme.palette.background.paper;
    if (color === 'text.secondary') {
        const v = decomposeColor(theme.palette.text.secondary).values;
        return `rgb(${rgb(theme.palette.background.paper).map((n, i) => n * (1 - v[3]) + v[i] * v[3]).join(',')})`;
    }
    return color;
}
function checkHealth(style, theme, label) {
    if (style.bgcolor === 'transparent') return;
    const sx = health.cellSx(style);
    readable(resolveColor(sx.color, theme), resolveColor(sx.bgcolor, theme), `${theme.palette.mode} ${label}`);
}
for (const mode of ['light', 'dark']) {
    const theme = createTheme({ palette: { mode } });
    test(`${mode}: semantic health cells, macro tiers and heart-rate zones`, () => {
        for (const [name, style] of Object.entries(health.HEALTH_CELL)) checkHealth(style, theme, name);
        checkHealth(health.macroTierBandStyle(), theme, 'macro band');
        for (let bpm = 40; bpm <= 230; bpm++) checkHealth(hr.hrZoneBpmCellStyle(bpm), theme, `BPM ${bpm}`);
        for (const bg of HR_ZONE_COLORS) checkHealth({ bgcolor: bg, color: '#fff' }, theme, 'zone share');
    });
    test(`${mode}: food contribution segments use distinct fills with readable labels`, () => {
        const fills = new Set();
        for (let index = 0; index < 24; index++) {
            const { bgcolor, color } = health.foodContributionSegmentColors(index, mode);
            assert.ok(!fills.has(bgcolor));
            fills.add(bgcolor);
            readable(color, bgcolor, `${mode} food segment ${index}`);
        }
    });
    test(`${mode}: health, cycling and running comparative gradients and route fills`, () => {
        for (let i = 0; i <= 1000; i++) {
            checkHealth(comparative.comparativeCellStyle(i + 1, 1, 1001), theme, `rank ${i}`);
            checkHealth(comparative.hrBpmCellStyle(i + 1, 1, 1001), theme, `BPM gradient ${i}`);
            checkHealth(comparative.zonePercentCellStyle(i, { min: 0, max: 1000 }), theme, `zone ${i}`);
        }
        for (const kind of ['cycling', 'running']) {
            const routes = source(`${healthRoot}${kind}/_utils/routeColors.ts`);
            for (let i = 0; i < 100; i++) checkHealth(routes.routeDescriptionCellStyle('route', new Map([['route', i]])), theme, `${kind} route ${i}`);
        }
    });
    test(`${mode}: custom report labels and treasury totals across the full hue range`, () => {
        const backgrounds = mode === 'dark' ? ['#121212', '#1e1e1e', '#393939'] : ['#fff', '#eee', '#f5f5f5'];
        for (let hue = 0; hue < 360; hue++) for (const bg of backgrounds) {
            for (const lightness of [5, 25, 45, 65, 85, 95]) {
                const color = `hsl(${hue}, 60%, ${lightness}%)`;
                readable(readableTextColor(color, bg), bg, `custom hue ${hue}`);
            }
        }
    });
}
test('treasury owner labels on arbitrary user fills', () => {
    for (let r = 0; r <= 255; r += 17) for (let g = 0; g <= 255; g += 17) for (let b = 0; b <= 255; b += 17) {
        const bg = `rgb(${r},${g},${b})`;
        readable(contrastTextColor(bg), bg, 'owner label');
    }
});
test('legacy treasury totals across the red-to-green gradient', () => {
    for (let hue = 0; hue <= 120; hue++) {
        const bg = `hsl(${hue}, 65%, 45%)`;
        readable(contrastTextColor(bg), bg, `treasury hue ${hue}`);
    }
});
test('route history date links on ordinary, striped and hovered rows', () => {
    for (const mode of ['light', 'dark']) {
        const theme = createTheme({ palette: { mode } });
        const fg = mode === 'dark' ? theme.palette.primary.main : theme.palette.primary.dark;
        const backgrounds = mode === 'dark' ? ['#121212', '#1c2124', '#26343c'] : ['#fff', '#f8fcff', '#e8f1fb'];
        for (const bg of backgrounds) readable(fg, bg, `${mode} route date`);
    }
});

test('dark health warnings and day presets stay readable on their surfaces', () => {
    const theme = createTheme({ palette: { mode: 'dark' } });
    for (const background of ['#121212', '#282828', '#383838']) {
        readable(health.healthErrorTextColor(theme), background, 'health warning');
    }

    for (const { id, buttonSx } of DAY_LOG_PRESETS) {
        const foreground = buttonSx.color === 'text.primary' ? theme.palette.text.primary : buttonSx.color;
        const background = resolveColor(buttonSx.bgcolor, theme);
        readable(foreground, background, `${id} preset`);
        const hover = buttonSx['&:hover'].bgcolor;
        if (hover.startsWith('#')) readable(foreground, hover, `${id} preset hover`);
    }
});
