import assert from 'node:assert/strict';
import { legLengths, exampleGeometry } from './inverse-kinematics.mjs';
const { base, platform } = exampleGeometry();
const actual = legLengths(base, platform);
const expected = Math.sqrt(0.6 ** 2 + 0.35 ** 2 - 2 * 0.6 * 0.35 * Math.cos(Math.PI / 6) + 0.65 ** 2);
assert.ok(actual.every(l => Math.abs(l - expected) < 1e-12));
console.log('Leg lengths / m:', actual);
console.log('Analytical value check passed.');
