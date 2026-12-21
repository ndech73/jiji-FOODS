import { useState } from 'react';
import { Download } from 'lucide-react';
import { installApp, useInstallState } from './installPrompt';
import './install-button.css';

// A small round icon that installs the app.
// It hides itself when the app is already installed or cannot be installed.
export function InstallAppButton() {
  const { canInstall, showIosSteps } = useInstallState();
  const [tipOpen, setTipOpen] = useState(false);

  if (!canInstall && !showIosSteps) return null;

  return (
    <span className="install-app">
      <button
        className="install-button"
        type="button"
        aria-label="Install the Jiji Foods app"
        title="Install app"
        onClick={() => {
          if (canInstall) {
            void installApp();
          } else {
            setTipOpen((open) => !open);
          }
        }}
      >
        <Download size={18} aria-hidden="true" />
      </button>
      {tipOpen && (
        <span className="install-app__tip" role="status">
          Tap the Share button, then choose “Add to Home Screen”.
        </span>
      )}
    </span>
  );
}
