"use client";

/**
 * Tells the loading screen when the hero is ready (3D scene created, or no 3D to wait for).
 * A tiny shared store, so the two components don't need to know about each other.
 */
let ready = false;
const listeners = new Set<() => void>();

export function markSceneReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((listener) => listener());
}

export const sceneReady = {
  get: () => ready,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
