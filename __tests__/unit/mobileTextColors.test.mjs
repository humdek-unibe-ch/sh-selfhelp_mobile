/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
/**
 * The text adapter's colours must be HeroUI Native theme colours, so they
 * follow light and dark mode. A colour class HeroUI does not define (it once
 * used `text-muted-foreground`) falls back to black and is invisible in dark
 * mode.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (relative) => readFileSync(fileURLToPath(new URL(relative, import.meta.url)), 'utf-8');

test('every text colour of MobileText is a colour of the HeroUI Native theme', () => {
    const theme = read('../../node_modules/heroui-native/lib/module/styles/theme.css');
    const heroColors = new Set([...theme.matchAll(/--color-([a-z0-9-]+):/g)].map((m) => m[1]));
    const source = read('../../components/ui/adapters/oss/MobileText.tsx');
    const block = source.slice(source.indexOf('EMPHASIS_CLASS'), source.indexOf('};', source.indexOf('EMPHASIS_CLASS')));
    const colors = [...block.matchAll(/\btext-([a-z][a-z0-9-]*)/g)]
        .map((m) => m[1])
        .filter((name) => !['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'].includes(name));

    assert.ok(colors.length > 0, 'the emphasis map has colour classes');
    for (const color of colors) {
        assert.ok(heroColors.has(color), `text-${color} is not a HeroUI Native theme colour`);
    }
});
