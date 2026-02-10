import { describe, it, expect } from 'vitest';
import { resolveInput, validateLogin, shouldDeleteChar } from './gameLogic';

describe('resolveInput', () => {
  describe('Easy 모드', () => {
    it('0~0.1 범위에서 성공 판정', () => {
      const result = resolveInput('easy', 'A', 0.05);
      expect(result.type).toBe('success');
      expect(result.char).toBe('A');
    });

    it('0.1~0.7 범위에서 왜곡 판정', () => {
      const result = resolveInput('easy', 'A', 0.4);
      expect(result.type).toBe('distorted');
      expect(result.char).toBeDefined();
      expect(result.char).not.toBe('A');
      expect(/^[A-Z0-9]$/.test(result.char!)).toBe(true);
    });

    it('0.7~1.0 범위에서 실패 판정', () => {
      const result = resolveInput('easy', 'A', 0.85);
      expect(result.type).toBe('failed');
      expect(result.char).toBeUndefined();
    });
  });

  describe('Normal 모드', () => {
    it('0~0.01 범위에서 성공 판정', () => {
      const result = resolveInput('normal', 'B', 0.005);
      expect(result.type).toBe('success');
      expect(result.char).toBe('B');
    });

    it('0.01~0.41 범위에서 왜곡 판정', () => {
      const result = resolveInput('normal', 'B', 0.2);
      expect(result.type).toBe('distorted');
      expect(result.char).toBeDefined();
      expect(result.char).not.toBe('B');
    });

    it('0.41~1.0 범위에서 실패 판정', () => {
      const result = resolveInput('normal', 'B', 0.7);
      expect(result.type).toBe('failed');
      expect(result.char).toBeUndefined();
    });
  });

  describe('Hard 모드', () => {
    it('0~0.01 범위에서 성공 판정', () => {
      const result = resolveInput('hard', 'C', 0.005);
      expect(result.type).toBe('success');
      expect(result.char).toBe('C');
    });

    it('0.01~0.41 범위에서 왜곡 판정', () => {
      const result = resolveInput('hard', 'C', 0.2);
      expect(result.type).toBe('distorted');
      expect(result.char).toBeDefined();
      expect(result.char).not.toBe('C');
    });

    it('0.41~1.0 범위에서 실패 판정', () => {
      const result = resolveInput('hard', 'C', 0.7);
      expect(result.type).toBe('failed');
      expect(result.char).toBeUndefined();
    });
  });

  describe('입력 문자 처리', () => {
    it('소문자 입력도 대문자로 변환', () => {
      const result = resolveInput('easy', 'a', 0.05);
      expect(result.char).toBe('A');
    });

    it('숫자 입력 정상 처리', () => {
      const result = resolveInput('easy', '7', 0.05);
      expect(result.char).toBe('7');
    });
  });

  describe('왜곡 문자 생성', () => {
    it('왜곡된 문자는 원본과 달라야 함', () => {
      const results = Array.from({ length: 20 }, () =>
        resolveInput('easy', 'A', 0.4)
      );

      results.forEach(result => {
        expect(result.type).toBe('distorted');
        expect(result.char).not.toBe('A');
        expect(/^[A-Z0-9]$/.test(result.char!)).toBe(true);
      });
    });
  });
});

describe('shouldDeleteChar', () => {
  it('0~0.3 범위에서 true 반환 (삭제)', () => {
    expect(shouldDeleteChar(0.1)).toBe(true);
    expect(shouldDeleteChar(0.29)).toBe(true);
  });

  it('0.3~1.0 범위에서 false 반환 (삭제 안함)', () => {
    expect(shouldDeleteChar(0.3)).toBe(false);
    expect(shouldDeleteChar(0.5)).toBe(false);
    expect(shouldDeleteChar(0.99)).toBe(false);
  });

  it('경계값 테스트', () => {
    expect(shouldDeleteChar(0)).toBe(true);
    expect(shouldDeleteChar(0.299)).toBe(true);
    expect(shouldDeleteChar(0.301)).toBe(false);
  });
});

describe('validateLogin', () => {
  const CORRECT_ID = 'HARDUSER';
  const CORRECT_PW = 'A7K9M2Q4';

  describe('Easy 모드', () => {
    it('비밀번호만 맞으면 성공', () => {
      expect(validateLogin('easy', '', CORRECT_PW)).toBe(true);
      expect(validateLogin('easy', 'WRONGID', CORRECT_PW)).toBe(true);
    });

    it('비밀번호가 틀리면 실패', () => {
      expect(validateLogin('easy', '', 'WRONGPW1')).toBe(false);
    });
  });

  describe('Normal 모드', () => {
    it('비밀번호만 맞으면 성공', () => {
      expect(validateLogin('normal', '', CORRECT_PW)).toBe(true);
      expect(validateLogin('normal', 'WRONGID', CORRECT_PW)).toBe(true);
    });

    it('비밀번호가 틀리면 실패', () => {
      expect(validateLogin('normal', '', 'WRONGPW1')).toBe(false);
    });
  });

  describe('Hard 모드', () => {
    it('ID와 비밀번호 모두 맞으면 성공', () => {
      expect(validateLogin('hard', CORRECT_ID, CORRECT_PW)).toBe(true);
    });

    it('ID만 틀리면 실패', () => {
      expect(validateLogin('hard', 'WRONGID', CORRECT_PW)).toBe(false);
    });

    it('비밀번호만 틀리면 실패', () => {
      expect(validateLogin('hard', CORRECT_ID, 'WRONGPW1')).toBe(false);
    });

    it('둘 다 틀리면 실패', () => {
      expect(validateLogin('hard', 'WRONGID', 'WRONGPW1')).toBe(false);
    });
  });
});
