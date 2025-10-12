import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';

export function getYDoc(roomId) {
  const doc = new Y.Doc();
  const provider = new WebrtcProvider(`codeverse-${roomId}`, doc, {
    signaling: [
      'wss://signaling.yjs.dev',
      'wss://y-webrtc-signaling-eu.herokuapp.com',
    ],
    password: undefined,
  });
  const awareness = provider.awareness;
  return { doc, provider, awareness };
}
