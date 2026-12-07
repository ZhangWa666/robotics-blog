import test from 'node:test';
import assert from 'node:assert/strict';
import { transform2D, inverseTransform2D, forward2R, inverse2R, backproject, project, kalman1D, distance } from '../experiments/robotics-lab/math.mjs';
test('coordinate convention and inverse hold across multiple angles', () => {
  assert.ok(distance(transform2D([1, 0], Math.PI / 2, [2, 3]), [2, 4]) < 1e-12);
  for (const angle of [-Math.PI, -0.5, 0, 0.7, Math.PI / 2]) {
    const point = [-1.2, 4.1], translation = [2.3, -0.8];
    assert.ok(distance(inverseTransform2D(transform2D(point, angle, translation), angle, translation), point) < 1e-12);
  }
});
test('both elbow branches reach multiple targets', () => {
  for (const target of [[1, 1], [-0.5, 1], [0.1, -1.8], [2, 0]]) {
    for (const elbow of [1, -1]) assert.ok(distance(forward2R(inverse2R(target, [1, 1], elbow)), target) < 1e-12);
  }
  assert.throws(() => inverse2R([3, 0]), /unreachable/);
  assert.throws(() => inverse2R([0.1, 0], [2, 1]), /unreachable/);
  assert.throws(() => inverse2R([1, 1], [0, 1]), /positive/);
});
test('pinhole projection preserves pixels and rejects invalid depths', () => {
  const camera = { fx: 500, fy: 480, cx: 320, cy: 240 };
  assert.deepEqual(backproject(320, 240, 2, camera), [0, 0, 2]);
  for (const pixel of [[0, 0], [420, 290], [639, 479]]) {
    assert.ok(distance(project(backproject(...pixel, 2, camera), camera), pixel) < 1e-12);
  }
  assert.throws(() => backproject(0, 0, 0, camera), /positive/);
  assert.throws(() => project([0, 0, -1], camera), /front/);
});
test('scalar filter has known first update and converges on constant measurements', () => {
  const states = kalman1D(Array(100).fill(2), { q: 0, r: 1 });
  assert.equal(states[0].x, 1);
  assert.equal(states[0].p, 0.5);
  assert.ok(Math.abs(states.at(-1).x - 200 / 101) < 1e-12);
  assert.ok(states.every(s => s.p >= 0 && s.k >= 0 && s.k <= 1));
  assert.throws(() => kalman1D([1], { r: 0 }), /variances/);
  assert.throws(() => kalman1D([NaN]), /finite/);
});
