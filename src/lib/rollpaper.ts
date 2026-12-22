/** 롤페이퍼 금지어 — 서버 API 와 관리 화면이 함께 쓰는 값 */
export const BANNED_WORD_MAX_LENGTH = 50;

export type BannedWord = {
  id: string;
  word: string;
  created_at: string;
};

/** 입력값을 다듬는다. 앞뒤 공백을 지우고, 비었거나 너무 길면 오류 메시지를 돌려준다. */
export function validateBannedWord(input: unknown): { word: string; error: null } | { word: null; error: string } {
  const word = typeof input === "string" ? input.trim() : "";
  if (!word) return { word: null, error: "금지어를 입력해 주세요." };
  if (word.length > BANNED_WORD_MAX_LENGTH) {
    return { word: null, error: `금지어는 ${BANNED_WORD_MAX_LENGTH}자 이내로 입력해 주세요.` };
  }
  return { word, error: null };
}

/* ───────────── 응원 메시지 ───────────── */

export type RollpaperMessage = {
  id: string;
  name: string;
  message: string;
  created_at: string;
};

/** 금지어 판정: 통과(pass) / 주의(caution) / 경고(danger) */
export type Verdict = "pass" | "caution" | "danger";

export const VERDICTS: Verdict[] = ["pass", "caution", "danger"];

export const VERDICT_LABEL: Record<Verdict, string> = {
  pass: "통과",
  caution: "주의",
  danger: "경고",
};

export type MessageWithVerdict = RollpaperMessage & {
  verdict: Verdict;
  /** 걸린 금지어 (통과면 빈 배열) */
  matched: string[];
};

export type VerdictCounts = Record<Verdict, number> & { total: number };

/** 관리 화면이 한 번에 가져오는 최대 메시지 수 */
export const MESSAGE_FETCH_LIMIT = 2000;

/** 한 번에 지울 수 있는 최대 메시지 수 */
export const MESSAGE_DELETE_LIMIT = 2000;

/**
 * 변형 표현을 잡기 위해 글자를 단순하게 만든다.
 * 한글·영문 소문자만 남기고 공백, 숫자, 특수문자, 이모지는 모두 지운다. (예: "시 1 발" → "시발")
 */
export function normalizeForMatch(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/[^a-z\u1100-\u11ff\u3131-\u318e가-힣]/g, "");
}

export type PreparedBannedWord = { word: string; lower: string; normalized: string };

export function prepareBannedWords(words: string[]): PreparedBannedWord[] {
  return words
    .map((word) => ({ word, lower: word.toLowerCase(), normalized: normalizeForMatch(word) }))
    .filter((item) => item.lower.length > 0);
}

/**
 * 작성자 이름과 내용을 각각 검사해 가장 높은 단계로 판정한다.
 * - 경고: 원문에 금지어가 그대로 들어 있음 (대소문자 무시)
 * - 주의: 원문에는 없지만, 공백·숫자·특수문자를 정리하면 금지어가 들어 있음
 * - 통과: 해당 없음
 */
export function judgeTexts(texts: string[], words: PreparedBannedWord[]): { verdict: Verdict; matched: string[] } {
  const raw: string[] = [];
  const loose: string[] = [];

  for (const text of texts) {
    const lower = text.toLowerCase();
    const normalized = normalizeForMatch(text);

    for (const item of words) {
      if (lower.includes(item.lower)) {
        if (raw.indexOf(item.word) === -1) raw.push(item.word);
      } else if (item.normalized && normalized.includes(item.normalized)) {
        if (loose.indexOf(item.word) === -1) loose.push(item.word);
      }
    }
  }

  if (raw.length > 0) return { verdict: "danger", matched: raw };
  if (loose.length > 0) return { verdict: "caution", matched: loose };
  return { verdict: "pass", matched: [] };
}

/** "YYYY-MM-DD" 형식이고 실제로 있는 날짜인지 확인한다. */
export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
