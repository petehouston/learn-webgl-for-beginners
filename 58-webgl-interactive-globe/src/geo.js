const RAD = Math.PI / 180;

export const EARTH = 6371;                                 // radius in kilometers

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]
];
export const length = (a) => Math.hypot(...a);
export const scale = (a, s) => a.map((value) => value * s);
export const normalize = (a) => scale(a, 1 / (length(a) || 1));

// From latitude and longitude to a point on a ball with radius 1
export const toPoint = (lat, lon) => [
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lon * RAD)
];

export const toPlace = ([x, y, z]) => [Math.asin(y) / RAD, Math.atan2(x, z) / RAD];

// The angle between two points, seen from the middle of the Earth
export const angleBetween = (a, b) => Math.atan2(length(cross(a, b)), dot(a, b));

// The point at t (0 to 1) of the shortest way from a to b on the ball
export function between(a, b, t) {
  const angle = angleBetween(a, b);
  if (angle < 1e-6) return a;
  const [p, q] = [Math.sin((1 - t) * angle), Math.sin(t * angle)];
  return normalize(a.map((value, i) => value * p + b[i] * q));
}

// Where does the sun stand straight above the ground at this moment?
export function sunPlace(date) {
  const days = date / 86400000 - 10957.5;                  // since January 1, 2000, noon
  const mean = (357.529 + 0.98560028 * days) * RAD;
  const long = (280.459 + 0.98564736 * days + 1.915 * Math.sin(mean)) * RAD;
  const tilt = 23.439 * RAD;
  const lat = Math.asin(Math.sin(tilt) * Math.sin(long)) / RAD;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(long), Math.cos(long)) / RAD;
  const turned = 280.46062 + 360.98564737 * days;          // how far the Earth has turned
  return [lat, ((ascension - turned) % 360 + 540) % 360 - 180];
}
