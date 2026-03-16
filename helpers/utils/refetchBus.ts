
interface RefetchEvents {
  [key: string]: void;
}

class RefetchBus {
  private listeners: { [K in keyof RefetchEvents]: (() => void)[] } = {};

  trigger(event: string): void {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach(callback => callback());
  }

  subscribe(event: string, callback: () => void): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);

    // Return unsubscribe function
    return () => this.unsubscribe(event, callback);
  }

  private unsubscribe(event: string, callback: () => void): void {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }
}

export const refetchBus = new RefetchBus();