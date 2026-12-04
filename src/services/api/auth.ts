import { headers } from "next/headers";
import type { Locale, Session, User } from "@/domain/types";
import { defaultLocale } from "@/i18n/config";
import type {
  AuthService,
  AuthSessionInfo,
  SignupResult,
} from "@/services/contracts";
import { writeAudit, writeAuditFromSession } from "@/lib/audit";
import { CURRENT_LEGAL_VERSION } from "@/lib/legal";
import { sendMail } from "@/lib/mail/mail";
import {
  consumeEmailToken,
  issueEmailToken,
} from "@/lib/mail/email-tokens";
import { resetPasswordMail, verifyEmailMail } from "@/lib/mail/templates";
import { hashPassword, verifyPassword } from "@/lib/password";
import { assertPasswordForSet } from "@/lib/password-policy";
import { isLoginLocked, nextFailedLoginState } from "@/lib/login-lockout";
import { prisma } from "@/lib/prisma";
import { logJsonAsync } from "@/lib/safe-log";
import {
  readSessionPayload,
  writeSessionPayload,
  type SessionPayload,
} from "@/lib/session-cookie";
import { SESSION_TOUCH_MS } from "@/lib/session-device";
import { hashToken } from "@/lib/token-hash";
import { personalGroupName } from "@/lib/group-templates";
import { apiGroupService } from "@/services/api/groups";
import {
  hasMembershipAsync,
  pickDefaultGroupIdAsync,
  roleInGroupAsync,
} from "@/services/api/membership";
import { toTeammate, toUser, fromLocale, toLocale } from "@/services/api/mappers";

type HydrateOptions = {
  autoPickGroup?: boolean;
  /** Reuse an existing AuthSession id (group switch / refresh). */
  reuseSid?: string | null;
  /** Always insert a new AuthSession (login / signup). */
  fresh?: boolean;
};

async function loadDbUser(userId: string) {
  return prisma.user.findUnique({ where: { id: userId } });
}

async function requestUserAgent(): Promise<string> {
  const h = await headers();
  return (h.get("user-agent") ?? "").slice(0, 512);
}

function payloadFor(
  userId: string,
  activeGroupId: string | null,
  tokenVersion: number,
  sid: string,
): SessionPayload {
  return { userId, activeGroupId, tokenVersion, sid };
}

async function hydrateFromPayload(
  payload: SessionPayload,
  options: HydrateOptions = {},
): Promise<Session | null> {
  const row = await loadDbUser(payload.userId);
  if (!row || !row.active) return null;
  if (payload.tokenVersion !== row.tokenVersion) return null;

  const authSession = await prisma.authSession.findUnique({
    where: { id: payload.sid },
  });
  if (!authSession || authSession.userId !== payload.userId) return null;

  const age = Date.now() - authSession.lastSeenAt.getTime();
  if (age >= SESSION_TOUCH_MS) {
    void prisma.authSession
      .update({
        where: { id: payload.sid },
        data: { lastSeenAt: new Date() },
      })
      .catch(() => undefined);
  }

  const autoPick = options.autoPickGroup !== false;
  let activeGroupId = payload.activeGroupId;
  if (!activeGroupId && autoPick) {
    activeGroupId = await pickDefaultGroupIdAsync(row.id);
  }

  if (!activeGroupId) {
    return {
      user: toUser(row),
      activeGroupId: null,
      sessionId: payload.sid,
    };
  }

  const role = await roleInGroupAsync(row.id, activeGroupId);
  if (!role || !(await hasMembershipAsync(row.id, activeGroupId))) {
    return {
      user: toUser(row),
      activeGroupId: null,
      sessionId: payload.sid,
    };
  }

  const user = role === "teammate" ? toTeammate(row, role) : toUser(row, role);
  return { user, activeGroupId, sessionId: payload.sid };
}

async function resolveSid(
  userId: string,
  options: HydrateOptions,
): Promise<string> {
  if (!options.fresh && options.reuseSid) {
    const existing = await prisma.authSession.findUnique({
      where: { id: options.reuseSid },
    });
    if (existing && existing.userId === userId) return existing.id;
  }
  const created = await prisma.authSession.create({
    data: { userId, userAgent: await requestUserAgent() },
  });
  return created.id;
}

async function persistSession(
  userId: string,
  activeGroupId: string | null,
  tokenVersion: number,
  options: HydrateOptions = {},
): Promise<Session> {
  const sid = await resolveSid(userId, options);
  const payload = payloadFor(userId, activeGroupId, tokenVersion, sid);
  const session = await hydrateFromPayload(payload, options);
  if (!session) throw new Error("Invalid session");
  await writeSessionPayload(payload);
  return session;
}

async function recordLoginFailure(userId: string, failedLoginCount: number) {
  const next = nextFailedLoginState(failedLoginCount);
  await prisma.user.update({
    where: { id: userId },
    data: {
      failedLoginCount: next.failedLoginCount,
      lockedUntil: next.lockedUntil,
    },
  });
}

async function clearLoginFailures(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { failedLoginCount: 0, lockedUntil: null },
  });
}

/** P2-MON-02 — ops visibility; not shown in group activity. */
function auditLoginFailed(input: {
  reason: "unknown_or_inactive" | "locked" | "bad_password" | "empty";
  email: string;
  userId?: string;
}) {
  void writeAudit({
    action: "login_failed",
    actorType: "system",
    actorId: input.userId ?? null,
    metadata: {
      reason: input.reason,
      email: input.email,
    },
  });
}

export class ApiAuthService implements AuthService {
  async getSession(): Promise<Session | null> {
    const payload = await readSessionPayload();
    if (!payload) return null;
    const session = await hydrateFromPayload(payload, { autoPickGroup: false });
    if (!session) {
      // Stale cookie (tokenVersion / inactive) — drop it after callers saw hadCookie.
      await writeSessionPayload(null);
    }
    return session;
  }

  async login(email: string, password: string): Promise<Session> {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      if (normalized) {
        auditLoginFailed({ reason: "empty", email: normalized });
      }
      throw new Error("Invalid credentials");
    }

    const row = await prisma.user.findFirst({
      where: { email: normalized, active: true },
    });
    if (!row) {
      await logJsonAsync("warn", "login_failed", {
        reason: "unknown_or_inactive",
        email: normalized,
      });
      auditLoginFailed({ reason: "unknown_or_inactive", email: normalized });
      throw new Error("Invalid credentials");
    }

    if (isLoginLocked(row.lockedUntil)) {
      await logJsonAsync("warn", "login_failed", {
        reason: "locked",
        userId: row.id,
        email: normalized,
      });
      auditLoginFailed({
        reason: "locked",
        email: normalized,
        userId: row.id,
      });
      throw new Error("Invalid credentials");
    }

    if (!(await verifyPassword(password, row.passwordHash))) {
      await recordLoginFailure(row.id, row.failedLoginCount);
      await logJsonAsync("warn", "login_failed", {
        reason: "bad_password",
        userId: row.id,
        email: normalized,
      });
      auditLoginFailed({
        reason: "bad_password",
        email: normalized,
        userId: row.id,
      });
      throw new Error("Invalid credentials");
    }

    if (!row.emailVerifiedAt) {
      throw new Error("Email unverified");
    }

    await clearLoginFailures(row.id);
    await logJsonAsync("info", "login_ok", { userId: row.id });

    const activeGroupId = await pickDefaultGroupIdAsync(row.id);
    const session = await persistSession(row.id, activeGroupId, row.tokenVersion, {
      autoPickGroup: true,
      fresh: true,
    });
    void writeAuditFromSession(session, "login");
    return session;
  }

  async signup(
    name: string,
    email: string,
    password: string,
    locale: Locale = defaultLocale,
  ): Promise<SignupResult> {
    if (!name.trim() || !email.trim()) {
      throw new Error("Invalid signup");
    }
    assertPasswordForSet(password);

    const normalized = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalized } });
    const passwordHash = await hashPassword(password);
    const trimmedName = name.trim();

    if (existing) {
      // P1-AUTH-13: activate invited placeholder; active emails stay “taken”.
      if (existing.accountStatus !== "invited" || !existing.active) {
        throw new Error("Email taken");
      }

      await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: existing.id },
          data: {
            name: trimmedName,
            passwordHash,
            accountStatus: "active",
            mustChangePassword: false,
            emailVerifiedAt: new Date(),
            locale: fromLocale(locale),
            termsVersion: CURRENT_LEGAL_VERSION,
            termsAcceptedAt: new Date(),
          },
        });
        await tx.teammateInviteToken.updateMany({
          where: { userId: existing.id, usedAt: null },
          data: { usedAt: new Date() },
        });
      });

      // P1-AUTH-14: pick active group (single / last) → role home via resolveEntryPath.
      const activeGroupId = await pickDefaultGroupIdAsync(existing.id);
      if (activeGroupId) {
        await prisma.user.update({
          where: { id: existing.id },
          data: { lastActiveGroupId: activeGroupId },
        });
      }
      const row = await loadDbUser(existing.id);
      if (!row) throw new Error("Invalid signup");
      const session = await persistSession(
        existing.id,
        activeGroupId,
        row.tokenVersion,
        { autoPickGroup: true, fresh: true },
      );
      void writeAuditFromSession(session, "login");
      return { kind: "session", session };
    }

    const id = `user-${Date.now().toString(36)}`;
    await prisma.user.create({
      data: {
        id,
        name: trimmedName,
        email: normalized,
        passwordHash,
        locale: fromLocale(locale),
        accountStatus: "active",
        emailVerifiedAt: null,
        termsVersion: CURRENT_LEGAL_VERSION,
        termsAcceptedAt: new Date(),
      },
    });

    const verifyToken = await issueEmailToken(id, "email_verify");
    const mail = verifyEmailMail(locale, verifyToken);
    await sendMail({ to: normalized, subject: mail.subject, text: mail.text });
    return { kind: "pending_verification" };
  }

  async logout(): Promise<void> {
    const payload = await readSessionPayload();
    if (payload) {
      void writeAudit({
        groupId: payload.activeGroupId,
        action: "logout",
        actorType: "system",
        actorId: payload.userId,
      });
      await prisma.authSession.deleteMany({ where: { id: payload.sid } });
    }
    await writeSessionPayload(null);
  }

  async logoutEverywhere(): Promise<void> {
    const payload = await readSessionPayload();
    if (payload) {
      void writeAudit({
        groupId: payload.activeGroupId,
        action: "logout",
        actorType: "system",
        actorId: payload.userId,
      });
      await prisma.$transaction([
        prisma.authSession.deleteMany({ where: { userId: payload.userId } }),
        prisma.user.update({
          where: { id: payload.userId },
          data: { tokenVersion: { increment: 1 } },
        }),
      ]);
    }
    await writeSessionPayload(null);
  }

  async listSessions(): Promise<AuthSessionInfo[]> {
    const payload = await readSessionPayload();
    if (!payload) return [];
    const rows = await prisma.authSession.findMany({
      where: { userId: payload.userId },
      orderBy: { lastSeenAt: "desc" },
    });
    return rows.map((row) => ({
      id: row.id,
      userAgent: row.userAgent,
      createdAt: row.createdAt.toISOString(),
      lastSeenAt: row.lastSeenAt.toISOString(),
      current: row.id === payload.sid,
    }));
  }

  async revokeSession(sessionId: string): Promise<"ok" | "logged_out"> {
    const payload = await readSessionPayload();
    if (!payload) return "logged_out";
    await prisma.authSession.deleteMany({
      where: { id: sessionId, userId: payload.userId },
    });
    if (sessionId === payload.sid) {
      await writeSessionPayload(null);
      return "logged_out";
    }
    return "ok";
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<User> {
    const row = await loadDbUser(userId);
    if (!row || !row.active) throw new Error("User not found");

    const firstLogin = row.mustChangePassword;
    if (!firstLogin && !currentPassword) throw new Error("Invalid password");
    assertPasswordForSet(newPassword);

    if (!firstLogin && !(await verifyPassword(currentPassword, row.passwordHash))) {
      throw new Error("Invalid password");
    }

    const payload = await readSessionPayload();
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: await hashPassword(newPassword),
        mustChangePassword: false,
        tokenVersion: { increment: 1 },
      },
    });
    await prisma.authSession.deleteMany({ where: { userId } });

    if (payload?.userId === userId) {
      await persistSession(userId, payload.activeGroupId, updated.tokenVersion, {
        autoPickGroup: false,
        fresh: true,
      });
    }

    const role = payload?.activeGroupId
      ? await roleInGroupAsync(userId, payload.activeGroupId)
      : null;

    void writeAudit({
      groupId: payload?.activeGroupId ?? null,
      action: "password_change",
      actorType: role === "teammate" ? "teammate" : "operator",
      actorId: userId,
    });

    return role === "teammate"
      ? toTeammate(updated, role)
      : toUser(updated, role ?? "operator");
  }

  async joinWithToken(
    token: string,
    password: string,
    locale: Locale = defaultLocale,
    name?: string,
  ): Promise<Session> {
    assertPasswordForSet(password);
    const trimmedName = name?.trim() ?? "";
    if (trimmedName.length < 2) throw new Error("Invalid name");

    const tokenHash = hashToken(token);
    const passwordHash = await hashPassword(password);
    const invite = await prisma.$transaction(async (tx) => {
      const candidate = await tx.teammateInviteToken.findFirst({
        where: { tokenHash },
      });
      if (!candidate) throw new Error("Invalid token");

      const claimed = await tx.teammateInviteToken.updateMany({
        where: {
          id: candidate.id,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { usedAt: new Date() },
      });
      if (claimed.count !== 1) throw new Error("Invalid token");

      const user = await tx.user.findUnique({
        where: { id: candidate.userId },
        select: { active: true, accountStatus: true },
      });
      if (!user?.active || user.accountStatus !== "invited") {
        throw new Error("Invalid token");
      }

      await tx.user.update({
        where: { id: candidate.userId },
        data: {
          name: trimmedName,
          passwordHash,
          accountStatus: "active",
          mustChangePassword: false,
          emailVerifiedAt: new Date(),
          locale: fromLocale(locale),
        },
      });
      return candidate;
    });

    const row = await loadDbUser(invite.userId);
    if (!row) throw new Error("Invalid token");

    return persistSession(invite.userId, invite.groupId, row.tokenVersion, {
      autoPickGroup: false,
      fresh: true,
    });
  }

  async setActiveGroup(userId: string, groupId: string | null): Promise<Session> {
    const row = await loadDbUser(userId);
    if (!row) throw new Error("User not found");

    if (groupId && !(await hasMembershipAsync(userId, groupId))) {
      throw new Error("Invalid group");
    }

    if (groupId) {
      await prisma.user.update({
        where: { id: userId },
        data: { lastActiveGroupId: groupId },
      });
    }

    const payload = await readSessionPayload();
    return persistSession(userId, groupId, row.tokenVersion, {
      autoPickGroup: false,
      reuseSid: payload?.userId === userId ? payload.sid : null,
    });
  }

  async refreshSessionUser(user: User): Promise<void> {
    const payload = await readSessionPayload();
    if (!payload || payload.userId !== user.id) return;
    const row = await loadDbUser(user.id);
    if (!row) return;
    await writeSessionPayload(
      payloadFor(user.id, payload.activeGroupId, row.tokenVersion, payload.sid),
    );
  }

  async isInviteTokenValid(token: string): Promise<boolean> {
    const tokenHash = hashToken(token);
    const invite = await prisma.teammateInviteToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
    return Boolean(invite);
  }

  async acceptLegalTerms(userId: string): Promise<Session> {
    const row = await loadDbUser(userId);
    if (!row || !row.active) throw new Error("User not found");

    await prisma.user.update({
      where: { id: userId },
      data: {
        termsVersion: CURRENT_LEGAL_VERSION,
        termsAcceptedAt: new Date(),
      },
    });

    const payload = await readSessionPayload();
    const activeGroupId =
      payload?.userId === userId ? payload.activeGroupId : null;
    return persistSession(userId, activeGroupId, row.tokenVersion, {
      autoPickGroup: false,
      reuseSid: payload?.userId === userId ? payload.sid : null,
    });
  }

  async requestPasswordReset(
    email: string,
    locale: Locale = defaultLocale,
  ): Promise<void> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return;
    const row = await prisma.user.findFirst({
      where: {
        email: normalized,
        active: true,
        accountStatus: "active",
        passwordHash: { not: null },
      },
    });
    if (!row?.emailVerifiedAt) return;
    const token = await issueEmailToken(row.id, "password_reset");
    const mail = resetPasswordMail(locale, token);
    await sendMail({ to: normalized, subject: mail.subject, text: mail.text });
  }

  async resetPasswordWithToken(token: string, password: string): Promise<void> {
    assertPasswordForSet(password);
    const consumed = await consumeEmailToken(token, "password_reset");
    if (!consumed) throw new Error("Invalid token");
    const passwordHash = await hashPassword(password);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: consumed.userId },
        data: {
          passwordHash,
          mustChangePassword: false,
          tokenVersion: { increment: 1 },
          failedLoginCount: 0,
          lockedUntil: null,
        },
      }),
      prisma.authSession.deleteMany({ where: { userId: consumed.userId } }),
    ]);
  }

  async verifyEmailWithToken(
    token: string,
    localeOverride?: Locale,
  ): Promise<Session> {
    const consumed = await consumeEmailToken(token, "email_verify");
    if (!consumed) throw new Error("Invalid token");
    const row = await prisma.user.update({
      where: { id: consumed.userId },
      data: { emailVerifiedAt: new Date() },
    });
    const membershipCount = await prisma.groupMembership.count({
      where: { userId: row.id },
    });
    let activeGroupId = await pickDefaultGroupIdAsync(row.id);
    if (membershipCount === 0) {
      const locale = localeOverride ?? toLocale(row.locale);
      const group = await apiGroupService.create(row.id, personalGroupName(locale), {
        templateId: "personal",
        locale,
      });
      activeGroupId = group.id;
    }
    const session = await persistSession(row.id, activeGroupId, row.tokenVersion, {
      autoPickGroup: true,
      fresh: true,
    });
    void writeAuditFromSession(session, "login");
    return session;
  }

  async resendVerificationEmail(
    email: string,
    locale: Locale = defaultLocale,
  ): Promise<void> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return;
    const row = await prisma.user.findFirst({
      where: {
        email: normalized,
        active: true,
        accountStatus: "active",
        emailVerifiedAt: null,
      },
    });
    if (!row) return;
    const verifyToken = await issueEmailToken(row.id, "email_verify");
    const mail = verifyEmailMail(locale, verifyToken);
    await sendMail({ to: normalized, subject: mail.subject, text: mail.text });
  }

  async assertPassword(userId: string, password: string): Promise<void> {
    const row = await loadDbUser(userId);
    if (!row?.active || !row.passwordHash) throw new Error("Invalid password");
    if (!(await verifyPassword(password, row.passwordHash))) {
      throw new Error("Invalid password");
    }
  }

  async deleteAccount(userId: string, password: string): Promise<void> {
    await this.assertPassword(userId, password);

    const memberships = await prisma.groupMembership.findMany({
      where: { userId },
      select: { groupId: true },
    });
    for (const { groupId } of memberships) {
      await apiGroupService.leaveGroup(userId, groupId);
    }

    const leftover = await prisma.task.findMany({
      where: { createdById: userId },
      select: { id: true, groupId: true },
    });
    for (const task of leftover) {
      const group = await prisma.group.findUnique({
        where: { id: task.groupId },
        select: { ownerUserId: true },
      });
      if (!group || group.ownerUserId === userId) {
        await prisma.task.delete({ where: { id: task.id } });
      } else {
        await prisma.task.update({
          where: { id: task.id },
          data: { createdById: group.ownerUserId },
        });
      }
    }

    const owned = await prisma.group.count({ where: { ownerUserId: userId } });
    if (owned > 0) throw new Error("action_failed");

    await writeAudit({
      groupId: null,
      action: "account_delete",
      actorType: "system",
      actorId: userId,
    });

    await writeSessionPayload(null);
    await prisma.user.delete({ where: { id: userId } });
  }
}

export const apiAuthService = new ApiAuthService();
