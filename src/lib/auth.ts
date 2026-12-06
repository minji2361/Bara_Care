import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

import {
  SESSION_COOKIE,
  buildSessionPayload,
  getSessionSecret,
  parseSessionPayload,
  splitSessionToken,
  type SessionRole,
} from "@/lib/session-token";

export { SESSION_COOKIE };
export type { SessionRole };

export function createSessionToken(role: SessionRole = "coach"): string {
  const payload = buildSessionPayload(role);
  const sig = createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function parseSessionToken(
  token: string | undefined,
): { issuedAt: number; role: SessionRole } | null {
  if (!token) return null;

  const split = splitSessionToken(token);
  if (!split) return null;

  const expected = createHmac("sha256", getSessionSecret()).update(split.payload).digest("hex");

  try {
    const sigBuf = Buffer.from(split.sig, "hex");
    const expectedBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
  } catch {
    return null;
  }

  return parseSessionPayload(split.payload);
}

export function verifySessionToken(token: string | undefined): boolean {
  return parseSessionToken(token) !== null;
}

export function getSessionRoleFromToken(token: string | undefined): SessionRole | null {
  return parseSessionToken(token)?.role ?? null;
}

/** 로그인 계정 — 단일 계정 (ADMIN_ID / ADMIN_PASSWORD) */
export function validateAdminCredentials(id: string, password: string): boolean {
  const adminId = process.env.ADMIN_ID?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (!adminId || !adminPassword) return false;

  const idMatches = id.trim().toLowerCase() === adminId.toLowerCase();
  const expected = Buffer.from(adminPassword);
  const actual = Buffer.from(password);
  const passwordMatches = actual.length === expected.length && timingSafeEqual(actual, expected);

  return idMatches && passwordMatches;
}

export async function isAuthenticated(): Promise<boolean> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function getSessionRole(): Promise<SessionRole | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return getSessionRoleFromToken(token);
}
