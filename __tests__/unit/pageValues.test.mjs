/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
/**
 * Every section of a page gets the page, the app language and the app's light
 * or dark mode. A plugin style gets them as the typed page of the plugin SDK
 * (`IPluginStylePage`), the same shape the web host passes.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { pageValues, pluginStylePage } from '../../components/renderer/pageValues.ts';

const page = { id: 498, keyword: 'qa-mobile-guest', route_params: { record_id: '3' } };

test('a section gets the page, the language and the light mode', () => {
    assert.deepEqual(pageValues(page, 'de-CH', false), {
        page_id: 498,
        page_keyword: 'qa-mobile-guest',
        language: 'de-CH',
        color_scheme: 'light',
        page_route_params: { record_id: '3' },
    });
});

test('a section in a dark app gets the dark mode', () => {
    assert.equal(pageValues(page, 'en-GB', true).color_scheme, 'dark');
});

test('without a language and route parameters it falls back to English and none', () => {
    const values = pageValues({ id: 1, keyword: 'home' }, null, false);
    assert.equal(values.language, 'en');
    assert.equal(values.page_route_params, null);
});

test('a plugin style gets the typed page: id, language, light/dark mode, preview and route', () => {
    assert.deepEqual(pluginStylePage(pageValues(page, 'de-CH', true), 2, true), {
        id: 498,
        languageId: 2,
        locale: 'de-CH',
        colorScheme: 'dark',
        preview: true,
        routeParams: { record_id: '3' },
    });
});

test('a plugin style on a page not known yet gets no id, no language code and the light mode', () => {
    assert.deepEqual(pluginStylePage({}, null, false), {
        id: null,
        languageId: null,
        locale: null,
        colorScheme: 'light',
        preview: false,
        routeParams: {},
    });
});

