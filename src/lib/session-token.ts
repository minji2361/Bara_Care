// 세션 토큰의 "형식"만 다루는 순수 모듈 (Node crypto 등 런타임 종속 API 없음).
// middleware.ts(Edge 런타임)와 auth.ts(Node 런타임) 양쪽에서 공유해서,
// 서로 다른 HMAC 구현을 쓰더라도 토큰 형식이 어긋나지 않도록 한다.

export type SessionRole = "coach";

export const SESSION_COOKIE = "bara_session";
export const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;
export const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;

const DEV_FALLBACK_SECRET = "bara-care-dev-secret-change-in-production";

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret) return secret;
  // 운영 환경에서 공개된 기본값으로 서명하면 누구나 세션을 위조할 수 있으므로 막는다.
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET 환경 변수가 설정되지 않았습니다.");
  }
  return DEV_FALLBACK_SECRET;
}

export function buildSessionPayload(role: SessionRole): string {
  return `${Date.now()}:${role}`;
}

export function splitSessionToken(token: string): { payload: string; sig: string } | null {
  const dot = token.indexOf(".");
  if (dot === -1) return null;
  return { payload: token.slice(0, dot), sig: token.slice(dot + 1) };
}

export function parseSessionPayload(
  payload: string,
): { issuedAt: number; role: SessionRole } | null {
  const colon = payload.indexOf(":");
  if (colon === -1) return null;
  if (payload.slice(colon + 1) !== "coach") return null;

  const issuedAt = Number(payload.slice(0, colon));
  if (!Number.isFinite(issuedAt)) return null;
  if (Date.now() - issuedAt >= SESSION_MAX_AGE_MS) return null;

  return { issuedAt, role: "coach" };
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};
