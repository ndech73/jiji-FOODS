// Remembers that the welcome page was already shown during this visit.
// Closing the app or the tab clears it, so it shows again when the person comes back.
const KEY = 'jiji.introSeen';

export function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === '1';
  } catch {
    // If the browser blocks storage we cannot remember, so we skip the welcome page
    return true;
  }
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(KEY, '1');
  } catch {
    // Nothing to do, the welcome page is simply skipped next time
  }
}
