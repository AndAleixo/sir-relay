import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/app-shell";
import { AccountProfile } from "@/components/profile/account-profile";
import { telegramBotUrl } from "@/lib/app-url";
import { requireSession } from "@/lib/require-session";
import { siblingProductHome } from "@/lib/sibling-product";
import { getServices } from "@/services";

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    passwordError?: string;
    nameError?: string;
    deleteError?: string;
  }>;
}) {
  const { locale } = await params;
  const { passwordError, nameError, deleteError } = await searchParams;
  const t = await getTranslations();
  const session = await requireSession(locale);
  const { teammates, users, auth } = getServices();
  const { user } = session;
  const sessions = await auth.listSessions();
  const teammate =
    user.role === "teammate" ? await teammates.getTeammate(user.id, { session }) : null;

  const telegramStatus = teammate?.telegramStatus ?? user.telegramStatus ?? "pending";
  const telegramToken =
    telegramStatus === "pending"
      ? await users.getTelegramLinkToken(user.id, { session })
      : null;
  const telegramUrl = telegramToken ? telegramBotUrl(telegramToken) : "";

  const passwordErrorMessage =
    passwordError === "invalid"
      ? t("auth.currentPasswordInvalid")
      : passwordError === "short" || passwordError === "weak"
        ? t(passwordError === "weak" ? "auth.passwordTooWeak" : "auth.passwordTooShort")
        : passwordError === "mismatch"
          ? t("auth.passwordMismatch")
          : null;

  const showTelegram = Boolean(teammate || user.role === "operator");

  return (
    <>
      <PageHeader
        title={t("common.account")}
        subtitle={t("profile.accountScopeHint")}
      />
      <AccountProfile
        locale={locale}
        user={user}
        telegramStatus={telegramStatus}
        telegramUrl={telegramUrl}
        showTelegram={showTelegram}
        siblingUrl={siblingProductHome(locale)}
        sessions={sessions}
        nameError={nameError}
        passwordErrorMessage={passwordErrorMessage}
        deleteError={deleteError}
      />
    </>
  );
}
