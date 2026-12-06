import { createHmac } from "node:crypto";
import { expect, type Page } from "@playwright/test";

/**
 * TASK-046 — an authenticator app for the real-Supabase e2e: RFC 6238 TOTP (SHA-1, 30 s, 6
 * digits — what Supabase issues) from the base32 secret the set-up shows. node:crypto only.
 */
function base32(secret: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of secret.replace(/[\s=]/g, "").toUpperCase()) {
    const v = alphabet.indexOf(c);
    if (v < 0) throw new Error("not a base32 secret");
    bits += v.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function totp(secret: string, at: number = Date.now()): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 1000 / 30)));
  const h = createHmac("sha1", base32(secret)).update(counter).digest();
  const o = h[19]! & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** A code that is NOT the current one (for the wrong-code checks). */
export function wrongTotp(secret: string): string {
  const now = Date.now();
  const valid = new Set([
    totp(secret, now - 30_000),
    totp(secret, now),
    totp(secret, now + 30_000),
  ]);
  for (let n = 0; ; n++) {
    const candidate = String(n).padStart(6, "0");
    if (!valid.has(candidate)) return candidate;
  }
}

/**
 * Drive the set-up on the page (first-use sign-in step or Profile): start it, read the key shown
 * for manual entry, and enter the current code. Returns the secret for later sign-ins.
 */
export async function setUpAuthenticator(page: Page, startLabel: RegExp, submit: string) {
  await page.getByRole("button", { name: startLabel }).click();
  await expect(page.getByRole("img", { name: /QR code/ })).toBeVisible();
  const secret = (await page.locator("code").first().innerText()).replace(/\s+/g, "");
  await page.getByLabel("Code from the app").fill(totp(secret));
  await page.getByRole("button", { name: submit }).click();
  return secret;
}
