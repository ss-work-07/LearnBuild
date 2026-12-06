// Tiny IndexedDB key-value store for the learner's own recordings (before/after playback).
// Recordings never leave the phone except as a one-time transcription request.
const open = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open('chuka', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('clips');
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
export async function putClip(key: string, blob: Blob) {
  try { const db = await open(); db.transaction('clips', 'readwrite').objectStore('clips').put(blob, key); } catch { /* storage unavailable */ }
}
export async function getClip(key: string): Promise<Blob | null> {
  try {
    const db = await open();
    return await new Promise(res => { const r = db.transaction('clips').objectStore('clips').get(key); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); });
  } catch { return null; }
}
export async function clearClips() { try { const db = await open(); db.transaction('clips', 'readwrite').objectStore('clips').clear(); } catch { /* ignore */ } }
