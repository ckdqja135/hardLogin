import { GameMode, InputResult, GamePhase } from './types';

const VALID_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export const CORRECT_ID = 'HARDUSER';
export const CORRECT_PW = 'A7K9M2Q4';

/**
 * 모드별 확률 설정
 */
const MODE_PROBABILITIES = {
  easy: {
    success: 0.1,    // 10%
    distorted: 0.6,  // 60%
    failed: 0.3,     // 30%
  },
  normal: {
    success: 0.01,   // 1%
    distorted: 0.4,  // 40%
    failed: 0.59,    // 59%
  },
  hard: {
    success: 0.01,   // 1%
    distorted: 0.4,  // 40%
    failed: 0.59,    // 59%
  },
};

/**
 * 입력한 문자와 다른 랜덤 문자를 생성
 */
function getDistortedChar(originalChar: string): string {
  const availableChars = VALID_CHARS.split('').filter(c => c !== originalChar.toUpperCase());
  return availableChars[Math.floor(Math.random() * availableChars.length)];
}

/**
 * 확률에 따라 입력 결과를 판정하는 순수 함수
 * @param mode 게임 모드
 * @param typedChar 사용자가 입력한 문자
 * @param randomValue 0~1 사이의 난수 (테스트를 위해 주입 가능)
 * @returns InputResult 입력 결과
 */
export function resolveInput(
  mode: GameMode,
  typedChar: string,
  randomValue: number = Math.random()
): InputResult {
  const prob = MODE_PROBABILITIES[mode];
  const upperChar = typedChar.toUpperCase();

  if (randomValue < prob.success) {
    // 성공: 입력한 문자 그대로
    return { type: 'success', char: upperChar };
  } else if (randomValue < prob.success + prob.distorted) {
    // 왜곡: 다른 문자로 변환
    return { type: 'distorted', char: getDistortedChar(upperChar) };
  } else {
    // 실패: 아무것도 입력되지 않음
    return { type: 'failed' };
  }
}

/**
 * 특정 위치의 정답 문자를 반환
 */
export function getCorrectChar(phase: GamePhase, index: number): string {
  const correctStr = phase === 'id' ? CORRECT_ID : CORRECT_PW;
  return correctStr[index] || '';
}

/**
 * 입력된 문자가 해당 위치의 정답과 일치하는지 확인
 */
export function isCorrectChar(phase: GamePhase, index: number, char: string): boolean {
  return getCorrectChar(phase, index) === char.toUpperCase();
}

/**
 * Hard 모드 전용: 30% 확률로 입력된 문자 하나를 삭제
 */
export function shouldDeleteChar(randomValue: number = Math.random()): boolean {
  return randomValue < 0.3; // 30% 확률
}

/**
 * 로그인 검증
 */
export function validateLogin(mode: GameMode, id: string, password: string): boolean {
  if (mode === 'hard') {
    return id === CORRECT_ID && password === CORRECT_PW;
  } else {
    // easy, normal 모드는 비밀번호만 검증
    return password === CORRECT_PW;
  }
}
