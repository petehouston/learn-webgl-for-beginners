// '#ff9933' or '#f93' becomes [1, 0.6, 0.2]
export function hex(text) {
  let digits = text.replace('#', '');
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join('');
  const number = parseInt(digits, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255].map((v) => v / 255);
}
