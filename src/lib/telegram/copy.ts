import type { DbLocale } from "@/i18n/config";
import type { TaskDifficulty } from "@/domain/types";

type Copy = Record<DbLocale, string>;

function pick(locale: DbLocale, copy: Copy): string {
  return copy[locale] ?? copy.en;
}

function truncateDescription(description: string): string {
  const trimmed = description.trim();
  if (trimmed.length <= 500) return trimmed;
  return `${trimmed.slice(0, 500)}…`;
}

export function welcomeLinked(name: string, locale: DbLocale, operator: boolean): string {
  if (operator) {
    return pick(locale, {
      en: `Welcome to SRelay, ${name}!\nYour Telegram is linked — you'll receive group notifications here.`,
      es: `Bienvenido a SRelay, ${name}.\nTelegram vinculado — recibirás notificaciones del grupo aquí.`,
      pt: `Bem-vindo ao SRelay, ${name}!\nTelegram vinculado — você receberá notificações do grupo por aqui.`,
    });
  }
  return pick(locale, {
    en: `Welcome to SRelay, ${name}!\nYou'll receive notifications about your own tasks here.`,
    es: `Bienvenido a SRelay, ${name}.\nRecibirás aquí notificaciones sobre tus propias tareas.`,
    pt: `Bem-vindo ao SRelay, ${name}!\nVocê receberá aqui notificações sobre suas próprias tarefas.`,
  });
}

export function alreadyLinked(name: string, locale: DbLocale): string {
  return pick(locale, {
    en: `Hi ${name} — this SRelay account is already linked to Telegram.`,
    es: `Hola ${name}: esta cuenta SRelay ya está vinculada a Telegram.`,
    pt: `Olá ${name} — esta conta SRelay já está vinculada ao Telegram.`,
  });
}

export function linkInvalid(locale: DbLocale): string {
  return pick(locale, {
    en: "This link code is invalid, expired, or already used. Open Profile in SRelay and tap New link code.",
    es: "Este código no es válido, expiró o ya se usó. Abre Cuenta en SRelay y pulsa Nuevo código.",
    pt: "Este código é inválido, expirou ou já foi usado. Abra Conta no SRelay e toque Novo código.",
  });
}

export function chatTaken(locale: DbLocale): string {
  return pick(locale, {
    en: "This Telegram chat is already linked to another SRelay account.",
    es: "Este chat de Telegram ya está vinculado a otra cuenta SRelay.",
    pt: "Este chat Telegram já está vinculado a outra conta SRelay.",
  });
}

export function startWithoutCode(locale: DbLocale): string {
  return pick(locale, {
    en: "Open the Telegram link from your SRelay Profile to connect this chat.",
    es: "Abre el enlace de Telegram desde tu Cuenta en SRelay para conectar este chat.",
    pt: "Abra o link do Telegram pela sua Conta no SRelay para vincular este chat.",
  });
}

export function taskNotify(
  locale: DbLocale,
  input: {
    title: string;
    description: string;
    dueDate: string | null;
    difficulty: TaskDifficulty | null;
    groupName: string;
    taskUrl: string;
  },
): string {
  const desc = truncateDescription(input.description);
  const groupLine = pick(locale, {
    en: `Group: ${input.groupName}`,
    es: `Grupo: ${input.groupName}`,
    pt: `Grupo: ${input.groupName}`,
  });
  const dueLine = input.dueDate
    ? pick(locale, {
        en: `Due: ${input.dueDate}`,
        es: `Vence: ${input.dueDate}`,
        pt: `Prazo: ${input.dueDate}`,
      })
    : null;
  const difficultyLine = input.difficulty
    ? pick(locale, {
        en: {
          easy: "Difficulty: Easy",
          medium: "Difficulty: Medium",
          hard: "Difficulty: Hard",
        }[input.difficulty],
        es: {
          easy: "Dificultad: Fácil",
          medium: "Dificultad: Media",
          hard: "Dificultad: Difícil",
        }[input.difficulty],
        pt: {
          easy: "Dificuldade: Fácil",
          medium: "Dificuldade: Média",
          hard: "Dificuldade: Difícil",
        }[input.difficulty],
      })
    : null;
  const openLine = pick(locale, {
    en: `Open: ${input.taskUrl}`,
    es: `Abrir: ${input.taskUrl}`,
    pt: `Abrir: ${input.taskUrl}`,
  });

  const parts = [input.title, groupLine];
  if (desc) parts.push(desc);
  if (dueLine) parts.push(dueLine);
  if (difficultyLine) parts.push(difficultyLine);
  parts.push(openLine);
  return parts.join("\n");
}

export function operatorAlertDone(
  locale: DbLocale,
  input: { taskTitle: string; assigneeName: string; at: string },
): string {
  return pick(locale, {
    en: `Done: ${input.taskTitle}\nBy: ${input.assigneeName}\n${input.at}`,
    es: `Hecho: ${input.taskTitle}\nPor: ${input.assigneeName}\n${input.at}`,
    pt: `Concluída: ${input.taskTitle}\nPor: ${input.assigneeName}\n${input.at}`,
  });
}

export function operatorAlertDue(
  locale: DbLocale,
  input: {
    taskTitle: string;
    assigneeName: string;
    dueDate: string;
    overdue: boolean;
  },
): string {
  const flag = input.overdue
    ? pick(locale, { en: "OVERDUE", es: "VENCIDA", pt: "ATRASADA" })
    : pick(locale, { en: "Due today", es: "Vence hoy", pt: "Vence hoje" });
  return pick(locale, {
    en: `${flag}: ${input.taskTitle}\nAssignee: ${input.assigneeName}\nDue: ${input.dueDate}`,
    es: `${flag}: ${input.taskTitle}\nAsignado: ${input.assigneeName}\nVence: ${input.dueDate}`,
    pt: `${flag}: ${input.taskTitle}\nResponsável: ${input.assigneeName}\nPrazo: ${input.dueDate}`,
  });
}

