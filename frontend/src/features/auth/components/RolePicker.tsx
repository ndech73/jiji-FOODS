import { userRoles } from '../../../types/auth';
import type { UserRole } from '../../../types/auth';

const labels: Record<UserRole, string> = {
  CUSTOMER: 'Customer',
  VENDOR: 'Vendor',
  RIDER: 'Rider',
};

type Props = {
  legend: string;
  value: UserRole;
  onChange: (role: UserRole) => void;
};

export function RolePicker({ legend, value, onChange }: Props) {
  return (
    <fieldset className="auth-roles">
      <legend>{legend}</legend>
      {userRoles.map((role) => (
        <label key={role}>
          <input
            type="radio"
            name="role"
            value={role}
            checked={value === role}
            onChange={() => onChange(role)}
          />
          <span>{labels[role]}</span>
        </label>
      ))}
    </fieldset>
  );
}