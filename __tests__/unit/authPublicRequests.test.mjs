/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
/**
 * P3: register / forgot-password / complete-validation go through authService
 * wrappers (rule 1.4c). Assert URL and body shape stay as the auth styles sent.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { ENDPOINTS } from '@selfhelp/shared';

const here = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFileSync(join(here, '../..', path), 'utf8');

test('registerAccount posts page_id + email (+ optional code) to /auth/register', () => {
    const source = read('services/authService.ts');
    const fn = source.slice(source.indexOf('export async function registerAccount'));
    assert.match(fn, /ENDPOINTS\.AUTH\.LOGIN\.replace\('\/login', '\/register'\)/);
    assert.match(fn, /page_id:\s*payload\.pageId/);
    assert.match(fn, /email:\s*payload\.email/);
    assert.match(fn, /\.\.\.\(payload\.code \? \{ code: payload\.code \} : \{\}\)/);
    assert.match(fn, /buildMobileClientHeaders\s*\(/);
    assert.equal(
        ENDPOINTS.AUTH.LOGIN.replace('/login', '/register'),
        '/cms-api/v1/auth/register',
    );
    assert.doesNotMatch(read('components/styles/auth/Register.tsx'), /\baxios\b/);
    assert.match(read('components/styles/auth/Register.tsx'), /registerAccount\(/);
});

test('requestPasswordReset posts email to FORGOT_PASSWORD', () => {
    const source = read('services/authService.ts');
    const fn = source.slice(source.indexOf('export async function requestPasswordReset'));
    assert.match(fn, /ENDPOINTS\.AUTH\.FORGOT_PASSWORD/);
    assert.match(fn, /axios\.post\(`\$\{baseURL\}\$\{ENDPOINTS\.AUTH\.FORGOT_PASSWORD\}`, payload/);
    assert.match(fn, /buildMobileClientHeaders\s*\(/);
    assert.equal(ENDPOINTS.AUTH.FORGOT_PASSWORD, '/cms-api/v1/auth/forgot-password');
    assert.doesNotMatch(read('components/styles/auth/ResetPassword.tsx'), /\baxios\b/);
    assert.match(read('components/styles/auth/ResetPassword.tsx'), /requestPasswordReset\(/);
});

test('completeValidation posts password to USER.COMPLETE_VALIDATION', () => {
    const source = read('services/authService.ts');
    const fn = source.slice(source.indexOf('export async function completeValidation'));
    assert.match(fn, /ENDPOINTS\.USER\.COMPLETE_VALIDATION\(payload\.userId, payload\.token\)/);
    assert.match(fn, /\{\s*password:\s*payload\.password\s*\}/);
    assert.match(fn, /buildMobileClientHeaders\s*\(/);
    assert.equal(
        ENDPOINTS.USER.COMPLETE_VALIDATION(9, 'tok'),
        '/cms-api/v1/validate/9/tok/complete',
    );
    assert.doesNotMatch(read('components/styles/auth/Validate.tsx'), /\baxios\b/);
    assert.match(read('components/styles/auth/Validate.tsx'), /completeValidation\(/);
});
