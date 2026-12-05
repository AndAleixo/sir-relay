import { Label } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

type PasswordFormFieldsProps = {
  labels: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    passwordHint: string;
  };
  requireCurrent?: boolean;
};

export function PasswordFormFields({
  labels,
  requireCurrent = true,
}: PasswordFormFieldsProps) {
  return (
    <>
      {requireCurrent ? (
        <div>
          <Label htmlFor="currentPassword">{labels.currentPassword}</Label>
          <PasswordInput
            id="currentPassword"
            name="currentPassword"
            required
            autoComplete="current-password"
          />
        </div>
      ) : null}
      <div>
        <Label htmlFor="newPassword" className="mb-0">
          {labels.newPassword}
        </Label>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">{labels.passwordHint}</p>
        <PasswordInput
          id="newPassword"
          name="newPassword"
          className="mt-1.5"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>
      <div>
        <Label htmlFor="confirmPassword">{labels.confirmPassword}</Label>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          required
          minLength={8}
          autoComplete="off"
        />
      </div>
    </>
  );
}
