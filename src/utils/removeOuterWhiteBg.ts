/**
 * Menghapus background putih polos menggunakan flood-fill dari pinggir luar
 * (dan titik seed opsional seperti lubang dalam loop lanyard), sehingga warna putih
 * di dalam pita, rak, maupun kartu KTM tetap 100% utuh dan tidak berubah.
 */
export function removeOuterWhiteBackground(
  img: HTMLImageElement,
  extraSeedPoints: Array<[number, number]> = []
): string {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Jika pojok sudah transparan dan tidak ada seed tambahan, gunakan gambar asli
  if (data[3] < 20 && extraSeedPoints.length === 0) return img.src;

  const visited = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let sp = 0;

  const isNearWhite = (idx: number) => {
    const p = idx * 4;
    return data[p] > 236 && data[p + 1] > 236 && data[p + 2] > 236 && data[p + 3] > 0;
  };

  const pushIfWhite = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (!visited[idx] && isNearWhite(idx)) {
      visited[idx] = 1;
      stack[sp++] = idx;
    }
  };

  // Seed dari seluruh tepi luar gambar
  for (let x = 0; x < w; x++) {
    pushIfWhite(x, 0);
    pushIfWhite(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfWhite(0, y);
    pushIfWhite(w - 1, y);
  }

  // Seed tambahan (misalnya area background putih di dalam loop tali lanyard)
  for (const [nx, ny] of extraSeedPoints) {
    pushIfWhite(Math.round(nx * (w - 1)), Math.round(ny * (h - 1)));
  }

  while (sp > 0) {
    const idx = stack[--sp];
    data[idx * 4 + 3] = 0;

    const x = idx % w;
    const y = (idx - x) / w;

    if (x > 0) pushIfWhite(x - 1, y);
    if (x < w - 1) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y < h - 1) pushIfWhite(x, y + 1);
  }

  // Haluskan 1px tepi anti-alias agar tidak ada halo putih di dinding berwarna
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      const p = idx * 4;
      const brightness = (data[p] + data[p + 1] + data[p + 2]) / 3;
      if (brightness > 195) {
        if (
          visited[idx - 1] ||
          visited[idx + 1] ||
          visited[idx - w] ||
          visited[idx + w]
        ) {
          data[p + 3] = Math.round(((255 - brightness) / 60) * 255);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL("image/png");
}
