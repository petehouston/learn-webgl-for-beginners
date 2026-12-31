// A smooth curve through all points that never swings past them (Fritsch and Carlson)
export function sampleCurve(points, count = 256) {
  const n = points.length;
  const slope = [];
  for (let i = 0; i < n - 1; i += 1) {
    slope.push((points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]));
  }
  const tangent = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    if (slope[i - 1] * slope[i] <= 0) return 0;          // a hill or a valley: flat
    return (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i]);
  });

  return Float32Array.from({ length: count }, (_, k) => {
    const x = k / (count - 1);
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[n - 1][0]) return points[n - 1][1];
    const i = points.findIndex((point, j) => j < n - 1 && x < points[j + 1][0]);
    const width = points[i + 1][0] - points[i][0];
    const t = (x - points[i][0]) / width;
    const [t2, t3] = [t * t, t * t * t];
    const y = (2 * t3 - 3 * t2 + 1) * points[i][1] + (t3 - 2 * t2 + t) * width * tangent[i]
      + (3 * t2 - 2 * t3) * points[i + 1][1] + (t3 - t2) * width * tangent[i + 1];
    return Math.max(0, Math.min(1, y));
  });
}
