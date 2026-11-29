ALTER TABLE "tasks" DROP COLUMN IF EXISTS "telegram_message_id";
ALTER TABLE "tasks" DROP COLUMN IF EXISTS "telegram_chat_id";
ALTER TABLE "tasks" DROP COLUMN IF EXISTS "telegram_notified_at";
ALTER TABLE "tasks" DROP COLUMN IF EXISTS "telegram_notify_failed";

DROP TABLE IF EXISTS "telegram_activity";
DROP TYPE IF EXISTS "TelegramActivitySource";

