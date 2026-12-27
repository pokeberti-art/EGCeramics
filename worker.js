// Avvio del sito su Cloudflare: le pagine sono file statici, qui passano solo le impostazioni.
import { onRequestGet, onRequestPost } from './functions/api/impostazioni.js';
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/impostazioni') {
      if (request.method === 'GET') return onRequestGet({ request, env });
      if (request.method === 'POST') return onRequestPost({ request, env });
      return new Response('Metodo non permesso', { status: 405 });
    }
    return env.ASSETS.fetch(request);
  }
};
