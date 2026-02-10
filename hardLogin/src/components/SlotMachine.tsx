import { useState, useEffect } from 'react';
import './SlotMachine.css';

interface SlotMachineProps {
  value: string;
  isAnimating: boolean;
  animationType: 'success' | 'distorted' | 'failed';
  excludeChars?: string; // 제외할 문자들 (정답 숨기기용)
}

/**
 * 슬롯머신 스타일 문자 입력 칸
 */
export function SlotMachine({ value, isAnimating, animationType, excludeChars }: SlotMachineProps) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (isAnimating) {
      // 애니메이션 시작 시 랜덤 문자 표시
      let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

      // 제외할 문자가 있으면 필터링
      if (excludeChars) {
        chars = chars.split('').filter(c => !excludeChars.includes(c)).join('');
      }

      let count = 0;
      const interval = setInterval(() => {
        setDisplayValue(chars[Math.floor(Math.random() * chars.length)]);
        count++;
        if (count > 10) {
          clearInterval(interval);
          setDisplayValue(value);
        }
      }, 50);
      return () => clearInterval(interval);
    } else {
      setDisplayValue(value);
    }
  }, [value, isAnimating, excludeChars]);

  return (
    <div
      className={`slot ${isAnimating ? `animating-${animationType}` : ''}`}
    >
      <div className="slot-inner">
        {displayValue || '·'}
      </div>
    </div>
  );
}
