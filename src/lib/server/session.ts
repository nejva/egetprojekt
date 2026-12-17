import { createHash } from "node:crypto";
import EventEmitter from "node:events";

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export const eventEmitter = new EventEmitter();