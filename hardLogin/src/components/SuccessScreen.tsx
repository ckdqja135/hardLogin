import { useEffect, useState } from 'react';
import './SuccessScreen.css';

interface SuccessScreenProps {
  isVisible: boolean;
  elapsedTime: number; // 초 단위
  mode: string;
  onRestart: () => void;
}

export function SuccessScreen({ isVisible, elapsedTime, mode, onRestart }: SuccessScreenProps) {
  const [particles, setParticles] = useState<Array<{ id: number; left: number; delay: number; duration: number }>>([]);

  useEffect(() => {
    if (isVisible) {
      // 폭죽 파티클 생성
      const newParticles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1 + Math.random() * 2,
      }));
      setParticles(newParticles);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <div className="success-overlay">
      {/* 폭죽 파티클들 */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="confetti"
          style={{
            left: `${particle.left}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}

      {/* 성공 메시지 */}
      <div className="success-content">
        <div className="success-icon">🎉</div>
        <h1 className="success-title">축하합니다!</h1>
        <p className="success-subtitle">로그인 성공!</p>

        <div className="success-info">
          <div className="info-card">
            <div className="info-label">난이도</div>
            <div className="info-value mode-badge">{mode.toUpperCase()}</div>
          </div>
          <div className="info-card">
            <div className="info-label">걸린 시간</div>
            <div className="info-value time-value">{formatTime(elapsedTime)}</div>
          </div>
        </div>

        <div className="success-message">
          {elapsedTime < 30 ? (
            <p>🔥 와! 엄청 빠르네요! 운이 정말 좋으셨어요!</p>
          ) : elapsedTime < 60 ? (
            <p>👏 1분 안에 성공! 대단합니다!</p>
          ) : elapsedTime < 180 ? (
            <p>💪 끈기있게 도전하셨네요! 축하드립니다!</p>
          ) : (
            <p>🎊 드디어 성공! 정말 고생하셨습니다!</p>
          )}
        </div>

        <button className="restart-btn" onClick={onRestart}>
          다시 도전하기
        </button>
      </div>
    </div>
  );
}
