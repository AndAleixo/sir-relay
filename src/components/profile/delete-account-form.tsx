"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  deleteAccountForm,
  type DeleteAccountState,
} from "@/app/actions/auth";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

const empty: DeleteAccountState = { error: null };

export function DeleteAccountForm({ locale }: { locale: string }) {
  const t = useTranslations();
  const [state, action, pending] = useActionState(
    deleteAccountForm.bind(null, locale),
    empty,
  );

  return (
    <form
      action={action}
      className="space-y-3"
      onSubmit={(event) => {
        if (!window.confirm(t("profile.deleteAccountConfirm"))) {
          event.preventDefault();
        }
      }}
    >
      <div>
        <Label htmlFor="deletePassword">{t("settings.passwordToConfirm")}</Label>
        <PasswordInput
          id="deletePassword"
          name="password"
          required
          autoComplete="current-password"
        />
      </div>
      {state.error === "invalid" ? (
        <Banner variant="severity">{t("auth.currentPasswordInvalid")}</Banner>
      ) : null}
      {state.error === "failed" ? (
        <Banner variant="severity">{t("profile.deleteAccountFailed")}</Banner>
      ) : null}
      <Button
        type="submit"
        variant="severity"
        disabled={pending}
        className="w-full sm:w-auto"
      >
        {t("profile.deleteAccount")}
      </Button>
    </form>
  );
}
