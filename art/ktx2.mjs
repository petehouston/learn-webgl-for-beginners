import { readFile, writeFile } from 'node:fs/promises';
import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp';

const imageDecoder = async (file) => {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width, height: info.height };
};
for (const path of process.argv.slice(2)) {
  const result = await encodeToKTX2(await readFile(path), {
    isUASTC: false, generateMipmap: true, qualityLevel: 200, imageDecoder
  });
  await writeFile(path.replace(/\.\w+$/, '.ktx2'), result);
  console.log(path, Math.round(result.length / 1024), 'KB');
}
