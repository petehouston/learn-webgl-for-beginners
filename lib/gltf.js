import { createMesh } from './mesh.js';
import { Node } from './node.js';
import { createTexture } from './texture.js';

const TYPES = {
  5120: Int8Array, 5121: Uint8Array, 5122: Int16Array,
  5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array
};
const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

export async function loadModel(gl, url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const file = await response.arrayBuffer();
  const head = new DataView(file);
  if (head.getUint32(0, true) !== 0x46546c67) throw new Error(`${url} is not a .glb file`);

  // Two pieces: the JSON and the binary data
  const length = head.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, length)));
  const data = 20 + length + 8;
  for (const name of json.extensionsRequired ?? []) {
    if (name !== 'EXT_texture_webp') throw new Error(`${url} needs ${name}`);
  }

  // The numbers of an accessor as an array
  function read(index) {
    const { bufferView, byteOffset = 0, componentType, type, count } = json.accessors[index];
    const view = json.bufferViews[bufferView];
    const Type = TYPES[componentType];
    const size = SIZES[type];
    const start = data + (view.byteOffset ?? 0) + byteOffset;
    const packed = size * Type.BYTES_PER_ELEMENT;
    const step = view.byteStride ?? packed;
    if (step === packed) return new Type(file, start, count * size);
    const result = new Type(count * size);                       // values with gaps
    for (let i = 0; i < count; i += 1) {
      result.set(new Type(file, start + i * step, size), i * size);
    }
    return result;
  }

  const textures = await Promise.all((json.textures ?? []).map(async (texture) => {
    const source = texture.extensions?.EXT_texture_webp?.source ?? texture.source;
    const { bufferView, mimeType } = json.images[source];
    const { byteOffset = 0, byteLength } = json.bufferViews[bufferView];
    const bytes = new Uint8Array(file, data + byteOffset, byteLength);
    const blob = new Blob([bytes], { type: mimeType });
    const picture = await createImageBitmap(blob, { colorSpaceConversion: 'none' });
    return createTexture(gl, picture, { flip: false, repeat: true });
  }));

  const materials = (json.materials ?? [{}]).map((material) => {
    const pbr = material.pbrMetallicRoughness ?? {};
    return {
      name: material.name,
      tint: (pbr.baseColorFactor ?? [1, 1, 1]).slice(0, 3),
      metalness: pbr.metallicFactor ?? 1,
      roughness: pbr.roughnessFactor ?? 1,
      glow: material.emissiveFactor ?? [0, 0, 0],
      picture: textures[pbr.baseColorTexture?.index]
    };
  });

  const meshes = (json.meshes ?? []).map(({ primitives }) => primitives.map((primitive) => {
    const list = (name) => name in primitive.attributes && read(primitive.attributes[name]);
    return {
      material: materials[primitive.material ?? 0],
      joints: list('JOINTS_0'),
      weights: list('WEIGHTS_0'),
      mesh: createMesh(gl, {
        position: list('POSITION'),
        normal: list('NORMAL'),
        uv: list('TEXCOORD_0'),
        indices: primitive.indices === undefined ? null : read(primitive.indices)
      })
    };
  }));

  const nodes = json.nodes.map((node) => new Node({
    name: node.name,
    position: node.translation ?? [0, 0, 0],
    rotation: node.rotation ?? [0, 0, 0, 1],
    scale: node.scale ?? [1, 1, 1],
    parts: meshes[node.mesh] ?? [],
    skin: node.skin
  }));
  json.nodes.forEach((node, i) => {
    for (const child of node.children ?? []) nodes[i].add(nodes[child]);
  });
  const root = new Node({ name: url, parts: [] });
  for (const index of json.scenes[json.scene ?? 0].nodes) root.add(nodes[index]);

  const find = (name) => nodes.find((node) => node.name === name);
  return { root, nodes, json, read, find };
}

// Draws all parts of a model with one material
export function drawModel(material, root) {
  root.each((node) => {
    for (const { mesh, material: look } of node.parts ?? []) {
      material.draw(mesh, node.world, look);
    }
  });
}
