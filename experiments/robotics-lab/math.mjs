// Teaching examples: metres and radians, column vectors, right-handed frames.
export function transform2D([x, y], theta, [tx, ty]) {
  return [Math.cos(theta) * x - Math.sin(theta) * y + tx,
    Math.sin(theta) * x + Math.cos(theta) * y + ty];
}
export function inverseTransform2D(point, theta, translation) {
  return transform2D([point[0] - translation[0], point[1] - translation[1]], -theta, [0, 0]);
}
export function forward2R([a, b], [l1, l2] = [1, 1]) {
  return [l1 * Math.cos(a) + l2 * Math.cos(a + b), l1 * Math.sin(a) + l2 * Math.sin(a + b)];
}
export function inverse2R([x, y], [l1, l2] = [1, 1], elbow = 1) {
  if (!(l1 > 0 && l2 > 0)) throw new RangeError('Link lengths must be positive');
  if (![1, -1].includes(elbow)) throw new RangeError('elbow must be 1 or -1');
  const c = (x * x + y * y - l1 * l1 - l2 * l2) / (2 * l1 * l2);
  if (c < -1 - 1e-12 || c > 1 + 1e-12) throw new RangeError('Target is unreachable');
  const b = elbow * Math.acos(Math.max(-1, Math.min(1, c)));
  const a = Math.atan2(y, x) - Math.atan2(l2 * Math.sin(b), l1 + l2 * Math.cos(b));
  return [a, b];
}
export function backproject(u, v, depth, { fx, fy, cx, cy }) {
  if (!(depth > 0 && fx > 0 && fy > 0)) throw new RangeError('Depth and focal lengths must be positive');
  return [(u - cx) * depth / fx, (v - cy) * depth / fy, depth];
}
export function project([x, y, z], { fx, fy, cx, cy }) {
  if (!(z > 0)) throw new RangeError('Point must lie in front of camera');
  return [fx * x / z + cx, fy * y / z + cy];
}
export function kalman1D(measurements, { x = 0, p = 1, q = 0.01, r = 0.25 } = {}) {
  if (!(p >= 0 && q >= 0 && r > 0)) throw new RangeError('Invalid variances');
  return measurements.map(z => {
    if (!Number.isFinite(z)) throw new RangeError('Measurement must be finite');
    p += q;
    const k = p / (p + r);
    x += k * (z - x);
    p = (1 - k) * p;
    return { x, p, k };
  });
}
export const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
export const rmse = (a, b) => Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0) / a.length);
