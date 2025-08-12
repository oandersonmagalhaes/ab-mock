import { EventEmitter } from 'events';

export type RTEvent =
  | { type: 'mock.created'; id: string }
  | { type: 'mock.updated'; id: string }
  | { type: 'mock.deleted'; id: string };

class RTBus extends EventEmitter {
  publish(e: RTEvent) {
    this.emit('evt', e);
  }
  subscribe(cb: (e: RTEvent) => void) {
    this.on('evt', cb);
    return () => this.off('evt', cb);
  }
}

export const bus = new RTBus();
