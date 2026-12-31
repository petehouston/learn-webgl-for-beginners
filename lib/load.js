// Loads several files at once. onProgress gets a number from 0 to 1
export async function loadFiles(urls, onProgress = () => {}) {
  const loaded = new Map(urls.map((url) => [url, 0]));
  const total = new Map(urls.map((url) => [url, 0]));
  const sum = (map) => [...map.values()].reduce((a, b) => a + b, 0);

  const files = await Promise.all(urls.map(async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url} could not be loaded (${response.status})`);
    total.set(url, Number(response.headers.get('content-length')) || 500_000);
    const parts = [];
    for (const reader = response.body.getReader(); ;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      loaded.set(url, Math.min(total.get(url), loaded.get(url) + value.length));
      if ([...total.values()].every(Boolean)) onProgress(sum(loaded) / sum(total));
    }
    loaded.set(url, total.get(url));
    return [url, URL.createObjectURL(new Blob(parts))];
  }));
  onProgress(1);
  return new Map(files);                 // the address of each file in memory
}
