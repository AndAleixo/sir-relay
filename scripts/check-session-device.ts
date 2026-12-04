/**
 * UA labels for Conta sessions.
 * Run: npx tsx scripts/check-session-device.ts
 */
import assert from "node:assert/strict";
import { sessionDeviceLabel } from "../src/lib/session-device";

assert.equal(
  sessionDeviceLabel(
    "Mozilla/5.0 (Macintosh; Intel Mac OS X) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
  ),
  "Chrome · Desktop",
);
console.log("session-device: ok");
