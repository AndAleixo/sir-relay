import assert from "node:assert/strict";
import { taskNotify } from "../src/lib/telegram/copy";

const text = taskNotify("en", {
  title: "Task",
  description: "Short description",
  dueDate: null,
  difficulty: null,
  groupName: "Ops",
  taskUrl: "https://example.com/en-gb/tasks/t1",
});

assert.equal(text.includes("Reply to THIS message"), false);

console.log("telegram notify checks ok");
