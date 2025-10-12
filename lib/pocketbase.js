import PocketBase from 'pocketbase';

const url = process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://localhost:8090';

// Client-side PocketBase singleton. On server, create new instance per request if needed.
let client;
if (typeof window !== 'undefined') {
  if (!globalThis.__pb) {
    globalThis.__pb = new PocketBase(url);
  }
  client = globalThis.__pb;
} else {
  client = new PocketBase(url);
}

export default client;
