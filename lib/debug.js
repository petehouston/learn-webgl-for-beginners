// Wraps a context, so that every mistake throws an error at the right line
export function watchErrors(gl) {
  const names = new Map();
  for (const key in gl) {
    if (typeof gl[key] === 'number') names.set(gl[key], [...(names.get(gl[key]) ?? []), key]);
  }
  const show = (value) => {
    if (names.has(value) && value > 255) return names.get(value)[0];
    if (ArrayBuffer.isView(value)) return `${value.constructor.name}(${value.length})`;
    if (typeof value === 'string') return `'${value.slice(0, 20)}'`;
    if (value === null || typeof value !== 'object') return String(value);
    return value.constructor.name;
  };
  return new Proxy(gl, {
    get(target, name) {
      const value = target[name];
      if (typeof name === 'string' && /^[A-Z_\d]+$/.test(name) && value === undefined) {
        throw new Error(`gl.${name} does not exist`);
      }
      if (typeof value !== 'function') return value;
      return (...args) => {
        const result = value.apply(target, args);
        const error = target.getError();
        if (error && error !== target.CONTEXT_LOST_WEBGL) {
          const call = `gl.${name}(${args.map(show).join(', ')})`;
          throw new Error(`${names.get(error)?.[0] ?? error} in ${call}`);
        }
        return result;
      };
    },
    set(target, name, value) {
      target[name] = value;
      return true;
    }
  });
}
