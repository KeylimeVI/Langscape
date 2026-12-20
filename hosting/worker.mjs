import { DurableObject } from 'cloudflare:workers';
import { collect, serve } from './service.mjs';

export class QuartzBuilder extends DurableObject {
  busy = false;

  async fetch(request) {
    if (this.busy) return Response.json({error:'A build is in progress. Retry shortly.'}, {status:503});
    this.busy = true;
    try {
      const container = this.ctx.container;
      if (!container.running) {
        container.start({image:container.images.runner, instance:'standard-1', enableInternet:false});
      }
      await container.setInactivityTimeout(180_000);
      const port = container.getTcpPort(8080);
      // A cold start can take several seconds. Only retry the health check, never the upload.
      const deadline = Date.now() + 30_000;
      while (Date.now() < deadline) {
        const check = await port.fetch('http://runner/health', {signal:AbortSignal.timeout(1000)}).catch(() => null);
        await check?.body?.cancel();
        if (check?.ok) return await port.fetch(request);
        await scheduler.wait(250);
      }
      return Response.json({error:'Builder is not ready. Retry shortly.'}, {status:503});
    } finally {
      this.busy = false;
    }
  }
}

export default {
  fetch(request, env) {
    // A single, bounded build slot for the invite-only alpha. No credentials sent to the renderer.
    return serve(request, env, input => env.BUILDER.getByName('alpha').fetch(input));
  },
  scheduled(_event, env, ctx) { ctx.waitUntil(collect(env)); },
};
