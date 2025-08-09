import { bus } from '@/lib/events';

export const GET = async () => {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const push = (data: any) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      const unsub = bus.subscribe(push);
      const ping = setInterval(() => controller.enqueue(encoder.encode(':keepalive\n\n')), 25000);
      push({ type: 'hello' });
      controller.enqueue(encoder.encode('retry: 3000\n\n'));
      controller.enqueue(encoder.encode(':connected\n\n'));
      return () => { clearInterval(ping); unsub(); };
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
};
