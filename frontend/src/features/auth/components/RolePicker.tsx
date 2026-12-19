import { publicRoles } from '../../../types/auth';
import type { UserRole } from '../../../types/auth';

const labels: Record<UserRole, string> = {
  CUSTOMER: 'Customer',
  VENDOR: 'Vendor',
  RIDER: 'Rider',
  ADMIN: 'Jiji team',
};

type Props = {
  legend: string;
  value: UserRole;
  onChange: (role: UserRole) => void;
  // Normal sign-in and sign-up only offer the three public roles
  roles?: readonly UserRole[];
};

export function RolePicker({ legend, value, onChange, roles = publicRoles }: Props) {
  return (
    <fieldset className="auth-roles">
      <legend>{legend}</legend>
      {roles.map((role) => (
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