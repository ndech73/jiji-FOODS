import { passwordRules } from '../validation';

export function PasswordChecklist({ password }: { password: string }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontSize: '0.78rem' }}>
      {passwordRules.map((rule) => {
        const passed = rule.test(password);
        return (
          <li key={rule.label} style={{ color: passed ? '#2f7a4f' : 'var(--muted)' }}>
            {passed ? '✓' : '○'} {rule.label}
          </li>
        );
      })}
    </ul>
  );
}