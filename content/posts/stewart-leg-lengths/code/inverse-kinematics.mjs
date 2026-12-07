// Teaching geometry only. Units: metres. R maps platform coordinates to base.
export function legLengths(base, platform, { R = [[1,0,0],[0,1,0],[0,0,1]], t = [0,0,0.65] } = {}) {
  const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  if (![base, platform].every(a => Array.isArray(a) && a.length === 6 && a.every(vector)) || !vector(t) || !Array.isArray(R) || R.length !== 3 || !R.every(vector)) {
    throw new TypeError('Expected six finite 3D anchor pairs and a finite pose');
  }
  return platform.map((p, i) => {
    const s = R.map((row, j) => t[j] + row.reduce((sum, r, k) => sum + r * p[k], 0) - base[i][j]);
    return Math.hypot(...s);
  });
}
export function exampleGeometry() {
  const ring = (radius, degrees) => degrees.map(a => [radius * Math.cos(a * Math.PI / 180), radius * Math.sin(a * Math.PI / 180), 0]);
  return { base: ring(0.6, [15,105,135,225,255,345]), platform: ring(0.35, [45,75,165,195,285,315]) };
}
