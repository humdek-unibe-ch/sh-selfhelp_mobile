/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
/**
 * Mobile preview release floors. Package SemVer may lag core; `supports.core`
 * is the authoritative pairing signal for the registry resolver.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import semver from 'semver';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const manifest = JSON.parse(readFileSync(join(root, 'release-manifest.json'), 'utf8'));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('supports.core requires >=0.2.0 (authoritative vs package version)', () => {
    assert.equal(manifest.kind, 'mobile-preview');
    assert.equal(manifest.supports.core, '>=0.2.0 <0.3.0');
});

const SHARED_PACKAGE = '@selfhelp/shared';
const EXACT_VERSION = /^\d+\.\d+\.\d+$/;

test('pins @selfhelp/shared to one exact published version', () => {
    const pinned = pkg.dependencies[SHARED_PACKAGE];
    assert.match(pinned, EXACT_VERSION, 'the pin must be an exact version, not a range or tag');
    assert.equal(
        pkg.overrides[SHARED_PACKAGE],
        '$@selfhelp/shared',
        'the override must follow the dependency pin (a literal version makes `npm install --no-save <packed artifact>` fail with EOVERRIDE)',
    );
    assert.equal(pinned, '1.35.0');
});

test('lockfile resolves the pinned @selfhelp/shared from the npm registry', () => {
    const pinned = pkg.dependencies[SHARED_PACKAGE];
    const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
    const installed = lock.packages[`node_modules/${SHARED_PACKAGE}`];
    assert.equal(lock.packages[''].dependencies[SHARED_PACKAGE], pinned);
    assert.equal(installed.version, pinned);
    // Until shared 1.35.0 is published (F151 release step), the lock may resolve
    // the local P1 tarball. After publish, `npm ci` refreshes integrity to the registry.
    const registry = `https://registry.npmjs.org/${SHARED_PACKAGE}/-/shared-${pinned}.tgz`;
    const localTarball = `file:../sh-selfhelp_shared/selfhelp-shared-${pinned}.tgz`;
    assert.ok(
        installed.resolved === registry || installed.resolved === localTarball,
        `resolved must be registry or local tarball, got ${installed.resolved}`
    );
});

test('mobile package 0.2.0 + supports.core accepts core 0.2.0 and rejects 0.1.45', () => {
    assert.equal(pkg.version, '0.2.0');
    const range = manifest.supports.core;
    assert.equal(semver.satisfies('0.2.0', range, { includePrerelease: true }), true);
    assert.equal(semver.satisfies('0.1.45', range, { includePrerelease: true }), false);
});

test('supports.core is a concrete semver range string', () => {
    assert.equal(typeof manifest.supports?.core, 'string');
    assert.ok(semver.validRange(manifest.supports.core));
    assert.match(manifest.supports.core, />=0\.2\.0/);
});
