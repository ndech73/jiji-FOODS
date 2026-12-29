import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CountUp } from './CountUp';

interface StatCardProps {
  to: string;
  label: string;
  value: number | undefined; // undefined while loading
  icon: LucideIcon;
  prefix?: string;
  featured?: boolean; // the one card that should stand out
}

// A number card you can tap to open the page behind the number
export function StatCard({ to, label, value, icon: Icon, prefix, featured }: StatCardProps) {
  return (
    <Link to={to} className={featured ? 'stat-card stat-card--featured' : 'stat-card'}>
      <Icon size={22} aria-hidden="true" />
      <strong>{value === undefined ? '—' : <CountUp value={value} prefix={prefix} />}</strong>
      <span>{label}</span>
    </Link>
  );
}

// A short greeting with the person's initial
export function Greeting({ name, note }: { name: string; note: string }) {
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return (
    <header className="greeting">
      <span className="greeting__avatar" aria-hidden="true">
        {name.charAt(0).toUpperCase()}
      </span>
      <div>
        <h1>
          {hello}, {name.split(' ')[0]}
        </h1>
        <p>{note}</p>
      </div>
    </header>
  );
}