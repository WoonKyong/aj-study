/**
 * Korean particle (조사) helper so personalized student names always read naturally.
 * e.g., "아진" (has batchim) -> "아진이의", "아진아"
 *       "지수" (no batchim)  -> "지수의", "지수야"
 */

export function hasFinalConsonant(word: string): boolean {
  const trimmed = word.trim();
  if (!trimmed) return false;
  const lastCharCode = trimmed.charCodeAt(trimmed.length - 1);
  // Hangul syllables range: 0xAC00 ~ 0xD7A3
  if (lastCharCode < 0xac00 || lastCharCode > 0xd7a3) {
    return false;
  }
  return (lastCharCode - 0xac00) % 28 !== 0;
}

export function getAppTitle(studentName: string): string {
  const name = studentName.trim() || '아진';
  const possessive = hasFinalConsonant(name) ? `${name}이의` : `${name}의`;
  return `${possessive} 중학 영어 챌린지`;
}

export function getFriendlyCallName(studentName: string): string {
  const name = studentName.trim() || '아진';
  return hasFinalConsonant(name) ? `${name}아` : `${name}야`;
}

export function getTimeGreeting(studentName: string): { greeting: string; subMessage: string } {
  const hour = new Date().getHours();
  const callName = getFriendlyCallName(studentName);

  if (hour >= 5 && hour < 12) {
    return {
      greeting: `좋은 아침이야, ${callName}!`,
      subMessage: '상쾌하게 오늘의 영어 1스텝 도전해 볼까?',
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      greeting: `안녕, ${callName}!`,
      subMessage: '오늘도 차근차근 영어 실력을 쌓아보자!',
    };
  }
  return {
    greeting: `오늘 하루도 수고했어, ${callName}!`,
    subMessage: '잠깐 10분만 투자해서 코인을 모아볼까?',
  };
}
