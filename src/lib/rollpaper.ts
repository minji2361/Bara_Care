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
