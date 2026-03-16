// Native iOS Gesture Handler Bridge
// This module bridges native iOS gesture handling to React Native

import { NativeModules, NativeEventEmitter, Platform, findNodeHandle } from 'react-native';

const { RNGestureHandler } = NativeModules;

interface GestureEvent {
  translationY: number;
  velocityY: number;
}

class NativeGestureHandler {
  private eventEmitter: NativeEventEmitter | null = null;
  private listeners: Map<string, any> = new Map();
  private isAvailable: boolean = false;

  constructor() {
    if (Platform.OS === 'ios') {
      try {
        if (RNGestureHandler) {
          this.eventEmitter = new NativeEventEmitter(RNGestureHandler);
          this.isAvailable = true;
          console.log('NativeGestureHandler: Module initialized successfully');
        } else {
          console.warn('NativeGestureHandler: Module not found');
          this.isAvailable = false;
        }
      } catch (error) {
        console.error('NativeGestureHandler: Error initializing:', error);
        this.isAvailable = false;
      }
    } else {
      this.isAvailable = false;
    }
  }

  /**
   * Check if native module is available
   */
  get available(): boolean {
    return this.isAvailable && Platform.OS === 'ios';
  }

  /**
   * Enable native pan gesture on a view
   */
  async enableNativePanGesture(viewRef: any): Promise<boolean> {
    if (!this.available) {
      return false;
    }

    if (!viewRef) {
      console.warn('Native gesture: View ref is null');
      return false;
    }

    try {
      const reactTag = findNodeHandle(viewRef);
      if (reactTag && RNGestureHandler) {
        console.log('Native gesture: Enabling for reactTag:', reactTag);
        await RNGestureHandler.enableNativePanGesture(reactTag);
        return true;
      } else {
        console.warn('Native gesture: Could not find node handle for view ref or module not available');
        return false;
      }
    } catch (error) {
      console.error('Failed to enable native pan gesture:', error);
      this.isAvailable = false; // Mark as unavailable if it fails
      return false;
    }
  }

  /**
   * Animate view with native spring animation
   */
  async animateSpring(
    viewRef: any,
    toValue: number,
    config: { tension?: number; friction?: number } = {}
  ): Promise<void> {
    if (!this.available || !viewRef || !RNGestureHandler) {
      return;
    }

    const { tension = 50, friction = 8 } = config;

    try {
      const reactTag = findNodeHandle(viewRef);
      if (reactTag) {
        await RNGestureHandler.animateSpring(reactTag, toValue, tension, friction);
      }
    } catch (error) {
      console.error('Failed to animate spring:', error);
      this.isAvailable = false; // Mark as unavailable if it fails
    }
  }

  /**
   * Set transform instantly (no animation)
   */
  async setTransform(viewRef: any, translateY: number): Promise<void> {
    if (!this.available || !viewRef || !RNGestureHandler) {
      return;
    }

    try {
      const reactTag = findNodeHandle(viewRef);
      if (reactTag) {
        await RNGestureHandler.setTransform(reactTag, translateY);
      }
    } catch (error) {
      console.error('Failed to set transform:', error);
      this.isAvailable = false; // Mark as unavailable if it fails
    }
  }

  /**
   * Listen to gesture events
   */
  addListener(
    event: 'onGestureStart' | 'onGestureMove' | 'onGestureEnd',
    callback: (event: GestureEvent) => void
  ): () => void {
    if (!this.available || !this.eventEmitter) {
      return () => {};
    }

    try {
      const listener = this.eventEmitter.addListener(event, callback);
      const key = `${event}_${Date.now()}_${Math.random()}`;
      this.listeners.set(key, listener);

      return () => {
        try {
          listener.remove();
          this.listeners.delete(key);
        } catch (error) {
          console.error('Error removing listener:', error);
        }
      };
    } catch (error) {
      console.error('Error adding listener:', error);
      return () => {};
    }
  }

  /**
   * Remove all listeners
   */
  removeAllListeners(): void {
    this.listeners.forEach((listener) => listener.remove());
    this.listeners.clear();
  }
}

export default new NativeGestureHandler();

