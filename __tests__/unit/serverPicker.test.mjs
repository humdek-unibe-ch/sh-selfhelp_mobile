/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEFAULT_DEV_SERVERS } from '../../config/dev-servers.ts';
import {
    canonicalizeLoopbackHost,
    looksLikeWebFrontendUrl,
    normalizeServerUrlInput,
} from '../../services/serverSelectionService.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

test('configured dev servers are available without a remote catalog', () => {
    assert.ok(DEFAULT_DEV_SERVERS.length > 0);
    for (const entry of DEFAULT_DEV_SERVERS) {
        assert.equal(typeof entry.label, 'string');
        assert.equal(typeof entry.url, 'string');
        assert.ok(entry.label.length > 0);
        assert.ok(entry.url.length > 0);
    }
});

test('typed server URLs are normalized to backend base URLs', () => {
    assert.equal(
        normalizeServerUrlInput('127.0.0.1:8000/cms-api/v1/pages?x=1'),
        'https://127.0.0.1:8000',
    );
    assert.equal(
        normalizeServerUrlInput('http://localhost:8000/cms-api/v1/languages'),
        'http://localhost:8000',
    );
});

test('loopback hosts and web-frontend URLs are detected correctly', () => {
    assert.equal(canonicalizeLoopbackHost('http://127.0.0.1:8000', 'localhost'), 'http://localhost:8000');
    assert.equal(canonicalizeLoopbackHost('http://example.org:8000', 'localhost'), 'http://example.org:8000');
    assert.equal(looksLikeWebFrontendUrl('http://localhost:3000/t1'), true);
    assert.equal(looksLikeWebFrontendUrl('http://localhost:8000'), false);
});

test('server picker uses configured servers and custom URL entry only', () => {
    const picker = read('app/(dev)/server-picker.tsx');
    assert.match(picker, /DEFAULT_DEV_SERVERS/);
    assert.match(picker, /Use custom URL/);
    assert.doesNotMatch(picker, /fetchServerSelectionOptions/);
    assert.doesNotMatch(picker, /serverSelectionUrl/);
});
