import type { Locale as DbLocale } from "@prisma/client";
import { formatTaskHeading } from "@/lib/project";
import { prisma } from "@/lib/prisma";
import { taskNotify } from "@/lib/telegram/copy";
import { sendTelegramMessage } from "@/lib/telegram/send";
import { telegramConfigured } from "@/lib/telegram/config";
import { toLocale } from "@/services/api/mappers";

function appOrigin(): string {
  return process.env.APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
}

function taskWebUrl(dbLocale: DbLocale, taskId: string): string {
  return `${appOrigin()}/${toLocale(dbLocale)}/tasks/${taskId}`;
}

/**
 * Notify the assignee only when they are a teammate with a linked Telegram chat.
 * Operators do not receive task assignment relay DMs.
 */
export async function notifyTeammateTask(taskId: string): Promise<boolean> {
  if (!telegramConfigured()) return false;
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      assignee: { select: { telegramChatId: true, locale: true } },
      group: { select: { name: true } },
      project: { select: { acronym: true } },
    },
  });
  if (!task || task.status === "done") return false;

  const membership = await prisma.groupMembership.findUnique({
    where: {
      groupId_userId: { groupId: task.groupId, userId: task.assigneeId },
    },
    select: { role: true },
  });
  if (!membership || membership.role !== "teammate") return false;
  if (!task.assignee.telegramChatId) return false;

  const locale = task.assignee.locale as DbLocale;
  const text = taskNotify(locale, {
    title: formatTaskHeading(task.title, task.project?.acronym ?? null),
    description: task.description,
    dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : null,
    difficulty: task.difficulty,
    groupName: task.group.name,
    taskUrl: taskWebUrl(locale, task.id),
  });
  try {
    await sendTelegramMessage(task.assignee.telegramChatId, text);
    return true;
  } catch {
    return false;
  }
}

