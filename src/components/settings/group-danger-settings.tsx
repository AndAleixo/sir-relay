"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { UserGroup } from "@/domain/types";
import type { GroupFormState } from "@/app/actions/groups";
import { deleteGroupForm, leaveGroupForm } from "@/app/actions/groups";
import { Banner } from "@/components/ui/banner";
import { Button, buttonCompact } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

const emptyFormState: GroupFormState = { error: null };

const errorKeys = {
  forbidden: "forbidden",
  not_member: "notMember",
  action_failed: "actionFailed",
  invalid_password: "invalidPassword",
} as const;

function formErrorMessage(
  error: string | null | undefined,
  t: ReturnType<typeof useTranslations>,
) {
  if (!error || !(error in errorKeys)) return null;
  return t(`groups.${errorKeys[error as keyof typeof errorKeys]}`);
}

/** One password confirms either leave or delete group (SLearn DangerZone pattern). */
export function GroupDangerSettings({
  locale,
  group,
  isOwner,
  showLeaveSuccessionHint,
}: {
  locale: string;
  group: UserGroup;
  isOwner?: boolean;
  showLeaveSuccessionHint?: boolean;
}) {
  const t = useTranslations();
  const [leaveState, leaveAction, leavePending] = useActionState(
    leaveGroupForm.bind(null, locale),
    emptyFormState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteGroupForm.bind(null, locale),
    emptyFormState,
  );
  const pending = leavePending || deletePending;
  const errorMessage =
    formErrorMessage(deleteState?.error, t) ??
    formErrorMessage(leaveState?.error, t);

  return (
    <div className="space-y-3">
      {showLeaveSuccessionHint ? (
        <Banner variant="warning">{t("settings.leaveSuccessionHint")}</Banner>
      ) : null}

      <form className="space-y-3">
        <input type="hidden" name="groupId" value={group.id} />

        <div className="space-y-1">
          <p className="text-sm text-[var(--text-primary)]">{t("groups.leave")}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {t("settings.leaveHint", { group: group.name })}
          </p>
        </div>

        {isOwner ? (
          <div className="space-y-1">
            <p className="text-sm text-[var(--text-primary)]">{t("groups.delete")}</p>
            <p className="text-xs text-[var(--text-muted)]">
              {t("settings.deleteHint", { group: group.name })}
            </p>
          </div>
        ) : null}

        <div>
          <Label htmlFor="groupDangerPassword">{t("settings.passwordToConfirm")}</Label>
          <PasswordInput
            id="groupDangerPassword"
            name="password"
            required
            autoComplete="current-password"
          />
        </div>

        {errorMessage ? <Banner variant="severity">{errorMessage}</Banner> : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button
            type="submit"
            formAction={leaveAction}
            disabled={pending}
            variant="secondary"
            className={buttonCompact}
            onClick={(event) => {
              if (!window.confirm(t("groups.leaveConfirm", { group: group.name }))) {
                event.preventDefault();
              }
            }}
          >
            {t("groups.leave")}
          </Button>
          {isOwner ? (
            <Button
              type="submit"
              formAction={deleteAction}
              disabled={pending}
              variant="severity"
              className={buttonCompact}
              onClick={(event) => {
                if (!window.confirm(t("groups.deleteConfirm", { group: group.name }))) {
                  event.preventDefault();
                }
              }}
            >
              {t("groups.delete")}
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
