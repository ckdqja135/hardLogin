export type GameMode = 'easy' | 'normal' | 'hard';

export type InputResult = {
  type: 'success' | 'distorted' | 'failed';
  char?: string; // 입력된 문자 (실패 시에는 undefined)
};

export type GamePhase = 'id' | 'password'; // Hard 모드용
