let ready = null;

function loadTranscoder() {
  ready ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/basis/basis_transcoder.js';
    script.onerror = () => reject(new Error('The transcoder is missing'));
    script.onload = () => window.BASIS({ locateFile: (name) => `/basis/${name}` })
      .then((basis) => {
        basis.initializeBasis();
        resolve(basis);
      });
    document.head.append(script);
  });
  return ready;
}

// Which format does this device like? The numbers belong to the transcoder
function chooseFormat(gl) {
  const astc = gl.getExtension('WEBGL_compressed_texture_astc');
  if (astc) return { name: 'ASTC', id: 10, format: astc.COMPRESSED_RGBA_ASTC_4x4_KHR };
  const bc7 = gl.getExtension('EXT_texture_compression_bptc');
  if (bc7) return { name: 'BC7', id: 6, format: bc7.COMPRESSED_RGBA_BPTC_UNORM_EXT };
  const etc = gl.getExtension('WEBGL_compressed_texture_etc');
  if (etc) return { name: 'ETC2', id: 1, format: etc.COMPRESSED_RGBA8_ETC2_EAC };
  return { name: 'RGBA', id: 13, format: null };
}

export async function loadCompressed(gl, url) {
  const [basis, response] = await Promise.all([loadTranscoder(), fetch(url)]);
  const file = new basis.KTX2File(new Uint8Array(await response.arrayBuffer()));
  if (!file.isValid() || !file.startTranscoding()) throw new Error(`${url} cannot be read`);

  const { name, id, format } = chooseFormat(gl);
  const texture = gl.createTexture();
  let bytes = 0;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const levels = file.getLevels();
  for (let level = 0; level < levels; level += 1) {
    const { origWidth: width, origHeight: height } = file.getImageLevelInfo(level, 0, 0);
    const data = new Uint8Array(file.getImageTranscodedSizeInBytes(level, 0, 0, id));
    file.transcodeImage(data, level, 0, 0, id, 0, -1, -1);
    if (format) {
      gl.compressedTexImage2D(gl.TEXTURE_2D, level, format, width, height, 0, data);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, level, gl.RGBA8, width, height, 0,
        gl.RGBA, gl.UNSIGNED_BYTE, data);
    }
    bytes += data.length;
  }
  file.close();
  file.delete();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, levels - 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return { texture, name, bytes };
}
