import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface AuthFrameProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthFrame({ eyebrow, title, description, children }: AuthFrameProps) {
  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="brand brand--light" to="/" aria-label="Jiji Foods home">
          jiji<span>foods</span>
        </Link>
        <div className="auth-story__copy">
          <span className="eyebrow">Good food, closer</span>
          <h1>A little more flavour in your day.</h1>
          <p>Made for local kitchens, thoughtful delivery, and meals worth sharing.</p>
        </div>
        <span className="auth-story__foot">Jiji Foods · Local flavour, delivered</span>
      </section>
      <section className="auth-panel">
        <div className="auth-panel__inner">
          <Link className="auth-back" to="/">
            ← Back to home
          </Link>
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          <p className="auth-description">{description}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
