import { collect, serve } from './service.mjs';

export default {
  fetch(request, env, ctx) {
    if (request.method === 'DELETE' || request.method === 'POST') ctx.waitUntil(collect(env));
    return serve(request, env, input => {
      const url = new URL(input.url);
      url.host = '127.0.0.1:8788';
      return fetch(new Request(url, input));
    });
  },
};
