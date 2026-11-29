import { Bot } from "grammy";
import { prisma } from "@/lib/prisma";
import { telegramBotToken, telegramConfigured } from "@/lib/telegram/config";
import {
  alreadyLinked,
  chatTaken,
  linkInvalid,
  startWithoutCode,
  welcomeLinked,
} from "@/lib/telegram/copy";
import { linkTelegramChat } from "@/lib/telegram/link";
import { sanitizeTelegramLinkCode } from "@/lib/telegram/sanitize";

export { telegramConfigured };

let botInstance: Bot | null = null;

export function getTelegramBot(): Bot {
  const token = telegramBotToken();
  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not set");
  }
  if (!botInstance) {
    botInstance = createBot(token);
  }
  return botInstance;
}

function createBot(token: string): Bot {
  const bot = new Bot(token);

  bot.command("start", async (ctx) => {
    const chatId = String(ctx.chat.id);
    const code = sanitizeTelegramLinkCode(ctx.match ?? "");

    if (!code) {
      const linked = await prisma.user.findFirst({
        where: { telegramChatId: chatId },
        select: { name: true, locale: true },
      });
      if (linked) {
        await ctx.reply(alreadyLinked(linked.name, linked.locale));
        return;
      }
      await ctx.reply(startWithoutCode("en"));
      return;
    }

    const result = await linkTelegramChat(code, chatId);
    if (!result.ok) {
      await ctx.reply(result.reason === "chat_taken" ? chatTaken("en") : linkInvalid("en"));
      return;
    }

    const message = result.alreadyLinked
      ? alreadyLinked(result.name, result.locale)
      : welcomeLinked(result.name, result.locale, result.operator);
    await ctx.reply(message);
  });

  return bot;
}
