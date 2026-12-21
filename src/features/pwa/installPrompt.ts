import { useSyncExternalStore } from 'react';

// Chrome and Edge send this event when the app can be installed.
// We keep it so the install button can use it later.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallState {
  // True when the browser lets us show its install box
  canInstall: boolean;
  // True on iPhone and iPad, where the person must use Share > Add to Home Screen
  showIosSteps: boolean;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

// True when the app is already installed and opened from the home screen
function isRunningAsApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const iPhoneOrIpod = /iphone|ipad|ipod/i.test(navigator.userAgent);
  // Newer iPads say they are Macs, but a Mac has no touch screen
  const modernIpad = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return iPhoneOrIpod || modernIpad;
}

let installed = isRunningAsApp();

function buildState(): InstallState {
  return {
    canInstall: deferredPrompt !== null && !installed,
    showIosSteps: isIosDevice() && !installed,
  };
}

// useSyncExternalStore needs the same object back until something changes
let state = buildState();

function update() {
  state = buildState();
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    // Stop the browser's own small bar, we show our own button instead
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    update();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installed = true;
    update();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export async function installApp(): Promise<void> {
  if (!deferredPrompt) return;
  const promptEvent = deferredPrompt;
  // The browser only lets each prompt be used once
  deferredPrompt = null;
  update();
  await promptEvent.prompt();
  await promptEvent.userChoice;
}
