// app/api/rt/stream/route.ts
import { bus } from '@/lib/events';

export const GET = async (req: Request) => {
  const encoder = new TextEncoder();
  let closed = false;
  let unsub: (() => void) | null = null;
  let ping: ReturnType<typeof setInterval> | null = null;

  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (ping) clearInterval(ping);
    if (unsub) unsub();
  };

  const stream = new ReadableStream({
    start(controller) {
      const push = (data: any) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          cleanup();
        }
      };

      unsub = bus.subscribe(push);
      ping = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(':keepalive\n\n'));
        } catch {
          cleanup();
        }
      }, 25_000);

      push({ type: 'hello' });
      try {
        controller.enqueue(encoder.encode('retry: 3000\n\n'));
        controller.enqueue(encoder.encode(':connected\n\n'));
      } catch {
        /* ignore */
      }
    },
    cancel() {
      cleanup();
    },
  });

  req.signal.addEventListener('abort', cleanup);

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
};
