"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  logoutEverywhereAction,
  profileChangePasswordForm,
  profileUpdateNameForm,
  regenerateTelegramLinkAction,
  revokeSessionAction,
} from "@/app/actions/auth";
import { LogoutButton } from "@/components/auth/logout-button";
import { PasswordFormFields } from "@/components/auth/password-form-fields";
import { DeleteAccountForm } from "@/components/profile/delete-account-form";
import { ProfileAvatarEditor } from "@/components/profile/profile-avatar-editor";
import { RegenerateTelegramLinkButton } from "@/components/profile/regenerate-telegram-link-button";
import { CopyLinkButton } from "@/components/teammates/copy-link-button";
import { SettingsLocaleField } from "@/components/settings/settings-locale-field";
import { Banner } from "@/components/ui/banner";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { TelegramStatusIcon } from "@/components/ui/telegram-status-icon";
import type { TelegramLinkStatus, User } from "@/domain/types";
import type { AuthSessionInfo } from "@/lib/session-device";
import { sessionDeviceLabel } from "@/lib/session-device";
import { formatRelativeTime } from "@/lib/relative-time";

export type AccountProfileProps = {
  locale: string;
  user: User;
  telegramStatus: TelegramLinkStatus;
  telegramUrl: string;
  showTelegram: boolean;
  siblingUrl: string;
  sessions: AuthSessionInfo[];
  nameError?: string;
  passwordErrorMessage?: string | null;
  deleteError?: string;
};

export function AccountProfile({
  locale,
  user,
  telegramStatus,
  telegramUrl,
  showTelegram,
  siblingUrl,
  sessions,
  nameError,
  passwordErrorMessage,
  deleteError,
}: AccountProfileProps) {
  const t = useTranslations();
  const aboutLink =
    "inline-flex min-h-11 items-center text-sm text-[var(--text-primary)] hover:underline";

  return (
    <div className="grid max-w-3xl gap-3 md:max-w-4xl md:grid-cols-2 md:gap-4">
      <Card className="min-w-0">
        <CardHeader>
          <h2 className="text-sm font-semibold">{t("profile.accountInfo")}</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <ProfileAvatarEditor
            userId={user.id}
            userName={user.name || user.email}
          />
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-[var(--text-muted)]">{t("auth.email")}</dt>
              <dd className="min-w-0 break-all font-medium text-[var(--text-primary)]">
                {user.email}
              </dd>
            </div>
          </dl>
          <form
            action={profileUpdateNameForm.bind(null, locale)}
            className="space-y-2 border-t border-[var(--border)] pt-3"
          >
              <div>
                <Label htmlFor="name" className="mb-0">
                  {t("profile.accountName")}
                </Label>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {t("profile.accountNameHint")}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <Input
                  id="name"
                  name="name"
                  className="min-w-0 flex-1"
                  defaultValue={user.name}
                  required
                  minLength={2}
                />
                <Button type="submit" className="w-full shrink-0 sm:w-auto">
                  {t("common.save")}
                </Button>
              </div>
              {nameError === "short" ? (
                <Banner variant="severity">{t("profile.nameTooShort")}</Banner>
              ) : null}
          </form>
          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {t("common.language")}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {t("profile.languageHint")}
              </p>
            </div>
            <SettingsLocaleField locale={locale} />
          </div>
        </CardBody>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <h2 className="text-sm font-semibold">{t("profile.passwordSection")}</h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {t("auth.changePasswordSubtitle")}
          </p>
        </CardHeader>
        <CardBody className="space-y-3">
          {passwordErrorMessage ? (
            <Banner variant="severity">{passwordErrorMessage}</Banner>
          ) : null}
          <form
            action={profileChangePasswordForm.bind(null, locale)}
            className="space-y-3"
          >
              <PasswordFormFields
                labels={{
                  currentPassword: t("auth.currentPassword"),
                  newPassword: t("auth.newPassword"),
                  confirmPassword: t("auth.confirmPassword"),
                  passwordHint: t("auth.passwordHint"),
                }}
              />
              <Button type="submit" className="w-full sm:w-auto">
                {t("auth.changePassword")}
              </Button>
          </form>
        </CardBody>
      </Card>

      <Card className="min-w-0 md:col-span-2">
        <CardHeader>
          <h2 className="text-sm font-semibold">{t("profile.linkKeySection")}</h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {t("profile.linkKeyProfileHint")}
          </p>
        </CardHeader>
        <CardBody>
          <ButtonLink href={`/${locale}/connect`} className="w-full sm:w-auto">
            {t("profile.linkKeyManageLink")}
          </ButtonLink>
        </CardBody>
      </Card>

      {showTelegram ? (
        <Card className="min-w-0 md:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold">{t("profile.telegramSection")}</h2>
              <TelegramStatusIcon
                status={telegramStatus === "linked" ? "linked" : "pending"}
                label={
                  telegramStatus === "linked"
                    ? t("teammate.linked")
                    : t("teammate.pending")
                }
              />
            </div>
          </CardHeader>
          <CardBody className="space-y-3">
            <p className="text-sm text-[var(--text-muted)]">
              {telegramStatus === "linked"
                ? user.role === "operator"
                  ? t("profile.telegramLinkedHintOperator")
                  : t("profile.telegramLinkedHintTeammate")
                : user.role === "operator"
                  ? t("profile.telegramOperatorPendingHint")
                  : t("profile.telegramTeammatePendingHint")}
            </p>
            {telegramStatus === "linked" ? (
              <form action={regenerateTelegramLinkAction.bind(null, locale)}>
                <Button type="submit" variant="secondary" className="w-full sm:w-auto">
                  {t("profile.unlinkTelegram")}
                </Button>
              </form>
            ) : null}
            {telegramStatus === "pending" && telegramUrl ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-start gap-2">
                  <code className="min-w-0 flex-1 basis-full break-all rounded-button bg-[var(--surface-bg)] p-2 text-xs sm:basis-0">
                    {telegramUrl}
                  </code>
                  <RegenerateTelegramLinkButton
                    locale={locale}
                    label={t("profile.regenerateTelegramLink")}
                  />
                  <CopyLinkButton
                    text={telegramUrl}
                    label={t("common.copy")}
                    copiedLabel={t("common.copied")}
                  />
                </div>
                <ButtonLink
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  {t("profile.openTelegramLink")}
                </ButtonLink>
              </div>
            ) : null}
          </CardBody>
        </Card>
      ) : null}

      <Card className="min-w-0 md:col-span-2">
        <CardHeader>
          <h2 className="text-sm font-semibold">{t("profile.dangerTitle")}</h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {t("profile.dangerLead")}
          </p>
        </CardHeader>
        <CardBody className="space-y-3">
          <p className="text-xs text-[var(--text-muted)]">
            {t("profile.deleteAccountHint")}
          </p>
          <DeleteAccountForm locale={locale} error={deleteError} />
        </CardBody>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <h2 className="text-sm font-semibold">{t("profile.aboutTitle")}</h2>
        </CardHeader>
        <CardBody>
          <ul className="space-y-1">
            <li>
              <Link href={`/${locale}/privacy`} className={aboutLink}>
                {t("legal.privacy")}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/terms`} className={aboutLink}>
                {t("legal.terms")}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/contact`} className={aboutLink}>
                {t("profile.aboutHelp")}
              </Link>
            </li>
            <li className="border-t border-[var(--border)] pt-2">
              <p className="mb-1 text-xs text-[var(--text-muted)]">
                {t("profile.aboutOtherProducts")}
              </p>
              <a href={siblingUrl} className={aboutLink} rel="noopener noreferrer">
                {t("profile.aboutSiblingLink")}
              </a>
            </li>
          </ul>
        </CardBody>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <h2 className="text-sm font-semibold">{t("profile.sessionsTitle")}</h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {t("profile.sessionsLead")}
          </p>
        </CardHeader>
        <CardBody className="space-y-3">
          {sessions.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              {t("profile.sessionsEmpty")}
            </p>
          ) : (
            <ul className="space-y-3">
              {sessions.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col gap-2 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {sessionDeviceLabel(row.userAgent)}
                      {row.current ? (
                        <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
                          {t("profile.sessionsThisDevice")}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {t("profile.sessionsLastActive", {
                        when: formatRelativeTime(row.lastSeenAt, locale),
                      })}
                    </p>
                  </div>
                  {row.current ? (
                    <LogoutButton
                      locale={locale}
                      label={t("common.logout")}
                      variant="secondary"
                      className="w-full sm:w-auto"
                    />
                  ) : (
                    <form action={revokeSessionAction.bind(null, locale)}>
                      <input type="hidden" name="sessionId" value={row.id} />
                      <Button type="submit" variant="secondary" className="w-full sm:w-auto">
                        {t("profile.sessionsRevoke")}
                      </Button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-[var(--border)] pt-3">
            <form action={logoutEverywhereAction.bind(null, locale)}>
              <Button type="submit" variant="secondary" className="w-full sm:w-auto">
                {t("profile.logoutEverywhere")}
              </Button>
            </form>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
