// Turns the text of an OBJ file into the lists for createMesh
export function readObj(text) {
  const lists = { v: [], vt: [], vn: [] };
  const shape = { position: [], normal: [], uv: [], indices: [] };
  const known = new Map();

  function corner(name) {
    if (!known.has(name)) {
      const [v, vt, vn] = name.split('/').map((n) => Number(n || 0));
      const pick = (list, i, empty) => list[i > 0 ? i - 1 : list.length + i] ?? empty;
      shape.position.push(...pick(lists.v, v));
      shape.uv.push(...pick(lists.vt, vt, [0, 0]).slice(0, 2));
      shape.normal.push(...pick(lists.vn, vn, [0, 1, 0]));
      known.set(name, known.size);
    }
    return known.get(name);
  }

  for (const line of text.split('\n')) {
    const [kind, ...rest] = line.trim().split(/\s+/);
    if (lists[kind]) lists[kind].push(rest.map(Number));
    if (kind === 'f') {
      const corners = rest.map(corner);
      for (let i = 2; i < corners.length; i += 1) {
        shape.indices.push(corners[0], corners[i - 1], corners[i]);
      }
    }
  }
  return shape;
}
