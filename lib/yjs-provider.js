import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';

const roomCache = new Map();

export function getYDoc(roomId) {
  if (roomCache.has(roomId)) return roomCache.get(roomId);
  const doc = new Y.Doc();
  const provider = new WebrtcProvider(`codeverse-${roomId}`, doc, {
    signaling: [
      'wss://signaling.yjs.dev',
      'wss://y-webrtc-signaling-eu.herokuapp.com',
    ],
    password: undefined,
  });
  const awareness = provider.awareness;
  const bundle = { doc, provider, awareness };
  roomCache.set(roomId, bundle);
  return bundle;
}

export function getText(doc, key) {
  return doc.getText(key);
}
