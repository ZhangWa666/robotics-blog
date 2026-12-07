import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transform2D, inverseTransform2D, forward2R, inverse2R, backproject, project, kalman1D, distance, rmse } from './math.mjs';

const original = [1, 0], theta = Math.PI / 2, translation = [2, 3];
const world = transform2D(original, theta, translation);
const restored = inverseTransform2D(world, theta, translation);
const wrong = transform2D(world, -theta, translation.map(x => -x));
const target = [1, 1];
const arms = [1, -1].map(elbow => {
  const angles = inverse2R(target, [1, 1], elbow);
  return { elbow, angles, endpoint: forward2R(angles), error: distance(forward2R(angles), target) };
});
const camera = { fx: 500, fy: 500, cx: 320, cy: 240 };
const point = backproject(420, 290, 2, camera);
// Fixed synthetic sequence, not a real sensor dataset. No randomness.
const truth = Array.from({ length: 100 }, (_, i) => i < 50 ? 2 : 3);
const measurements = truth.map((x, i) => x + 0.45 * Math.sin(i * 2.4) + 0.15 * Math.cos(i * 0.7));
const estimates = kalman1D(measurements).map(s => s.x);
const smooth = kalman1D(measurements, { q: 0.0001 }).map(s => s.x);
const result = {
  schemaVersion: 1,
  input: 'Deterministic synthetic sequence: 100 samples; truth=2 for i<50, otherwise 3; z=truth+0.45*sin(2.4*i)+0.15*cos(0.7*i)',
  transform: { original, world, restored, roundtripError: distance(original, restored), wrongInverseError: distance(original, wrong) },
  arm: { target, solutions: arms },
  perception: { camera, pixel: [420, 290], depthMetres: 2, point, reprojected: project(point, camera), pixelError: distance(project(point, camera), [420, 290]) },
  filter: { samples: 100, q: 0.01, r: 0.25, measurementRMSE: rmse(measurements, truth), estimateRMSE: rmse(estimates, truth), lowQ_RMSE: rmse(smooth, truth), stepIndex: 50 }
};
const out = fileURLToPath(new URL('../../static/downloads/', import.meta.url));
mkdirSync(out, { recursive: true });
writeFileSync(out + '/results.json', JSON.stringify(result, null, 2) + '\n');
const polyline = values => values.map((v, i) => `${60 + i * 7},${290 - v * 65}`).join(' ');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 360" role="img" aria-label="Synthetic position signal: truth, measurements and Kalman estimates"><rect width="820" height="360" fill="#fff"/><g font-family="sans-serif" font-size="15" fill="#263545"><text x="60" y="28">1D Kalman filter / synthetic data / position (m)</text><path d="M60 50V300H775" stroke="#9ba8b4" fill="none"/><text x="60" y="330">0</text><text x="729" y="330">sample 99</text><text x="28" y="160">2</text><text x="28" y="95">3</text><polyline points="${polyline(measurements)}" stroke="#bbc3cb" stroke-width="1.5" fill="none"/><polyline points="${polyline(truth)}" stroke="#263545" stroke-width="2" fill="none"/><polyline points="${polyline(estimates)}" stroke="#087f8c" stroke-width="2.5" fill="none"/><text x="60" y="352">Gray: measurements / Dark: truth / Teal: estimate</text></g></svg>`;
writeFileSync(out + '/kalman.svg', svg);
console.log(JSON.stringify(result, null, 2));
