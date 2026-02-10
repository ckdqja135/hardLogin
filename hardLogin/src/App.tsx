import { useState, useCallback, useEffect, useRef } from 'react';
import { GameMode, GamePhase, InputResult } from './types';
import { resolveInput, validateLogin, isCorrectChar, shouldDeleteChar, CORRECT_PW } from './gameLogic';
import { SlotMachine } from './components/SlotMachine';
import { Modal } from './components/Modal';
import { SuccessScreen } from './components/SuccessScreen';
import './App.css';

const SLOT_COUNT = 8;

function App() {
  // 개발자 도구 및 우클릭 방지
  useEffect(() => {
    // F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U 방지
    const preventDevTools = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        (e.ctrlKey && e.key === 'U')
      ) {
        e.preventDefault();
        return false;
      }
    };

    // 우클릭 방지
    const preventContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    document.addEventListener('keydown', preventDevTools);
    document.addEventListener('contextmenu', preventContextMenu);

    return () => {
      document.removeEventListener('keydown', preventDevTools);
      document.removeEventListener('contextmenu', preventContextMenu);
    };
  }, []);
  const [mode, setMode] = useState<GameMode>('easy');
  const [phase, setPhase] = useState<GamePhase>('password'); // Hard 모드에서만 'id' 단계 사용
  const [idSlots, setIdSlots] = useState<string[]>(Array(SLOT_COUNT).fill(''));
  const [pwSlots, setPwSlots] = useState<string[]>(Array(SLOT_COUNT).fill(''));
  const [animatingIndex, setAnimatingIndex] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<InputResult | null>(null);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elapsedTime, setElapsedTime] = useState<number>(0);

  // 연속 입력 감지용
  const consecutiveCount = useRef(0);
  const lastKey = useRef<string>('');

  // 현재 입력 중인 슬롯 배열
  const currentSlots = phase === 'id' ? idSlots : pwSlots;
  const setCurrentSlots = phase === 'id' ? setIdSlots : setPwSlots;

  // 다음 입력 가능한 인덱스
  const nextIndex = currentSlots.findIndex(slot => slot === '');

  /**
   * 키보드 입력 처리
   */
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (isSuccess || showModal) return; // 모달 떠 있을 때 입력 막기

    const key = e.key.toUpperCase();

    // 연속 입력 감지 (같은 키를 계속 누르는 경우)
    if (!/^[A-Z0-9]$/.test(key)) {
      // 문자/숫자가 아니면 카운터 초기화
      consecutiveCount.current = 0;
      lastKey.current = '';
    } else {
      if (key === lastKey.current) {
        consecutiveCount.current++;

        // 5번째 연속 입력 시 경고!
        if (consecutiveCount.current >= 5) {
          e.preventDefault();
          // 모든 입력 초기화
          setIdSlots(Array(SLOT_COUNT).fill(''));
          setPwSlots(Array(SLOT_COUNT).fill(''));
          setMessage('');
          setShowModal(true);
          consecutiveCount.current = 0;
          lastKey.current = '';
          return;
        }
      } else {
        consecutiveCount.current = 1;
        lastKey.current = key;
      }
    }

    // 백스페이스 처리
    if (e.key === 'Backspace') {
      e.preventDefault();
      const lastFilledIndex = currentSlots.map((s, i) => s ? i : -1).filter(i => i !== -1).pop();
      if (lastFilledIndex !== undefined) {
        const newSlots = [...currentSlots];
        newSlots[lastFilledIndex] = '';
        setCurrentSlots(newSlots);
        setMessage('');
      }
      return;
    }

    // 영문자 또는 숫자만 입력 가능
    if (!/^[A-Z0-9]$/.test(key)) return;

    // 슬롯이 다 찬 경우
    if (nextIndex === -1) {
      setMessage('모든 칸이 채워졌습니다. 로그인 버튼을 누르세요.');
      return;
    }

    e.preventDefault();

    // Hard 모드 전용: 30% 확률로 입력된 문자 하나 삭제 😈
    if (mode === 'hard' && shouldDeleteChar()) {
      const filledIndices = currentSlots
        .map((s, i) => s ? i : -1)
        .filter(i => i !== -1);

      if (filledIndices.length > 0) {
        const randomIndex = filledIndices[Math.floor(Math.random() * filledIndices.length)];
        const newSlots = [...currentSlots];
        const deletedChar = newSlots[randomIndex];
        newSlots[randomIndex] = '';
        setCurrentSlots(newSlots);
        setMessage(`😈 악마가 "${deletedChar}"를 지웠습니다!`);
        return; // 입력 처리 중단
      }
    }

    // 확률 판정
    const result = resolveInput(mode, key);
    setLastResult(result);
    setAnimatingIndex(nextIndex);

    // 애니메이션 후 결과 반영
    setTimeout(() => {
      const newSlots = [...currentSlots];
      let shouldAdvance = false;

      if (result.type !== 'failed' && result.char) {
        // Easy/Normal 모드: 성공 타입이고 정답일 때만 진행 (왜곡된 값이 우연히 맞아도 안됨)
        if (mode === 'easy' || mode === 'normal') {
          if (result.type === 'success' && isCorrectChar(phase, nextIndex, result.char)) {
            newSlots[nextIndex] = result.char;
            shouldAdvance = true;
            setMessage(`✓ 정답! "${result.char}" 입력됨`);
          } else if (result.type === 'distorted') {
            setMessage(`'${result.char}'으로 입력됨`);
          } else {
            setMessage(`✗ 다시 시도하세요!`);
          }
        } else {
          // Hard 모드: 어떤 타입이든 결과 문자가 정답이면 진행
          if (isCorrectChar(phase, nextIndex, result.char)) {
            newSlots[nextIndex] = result.char;
            shouldAdvance = true;
            setMessage(`✓ 정답! "${result.char}" 입력됨`);
          } else {
            setMessage(`✗ "${result.char}"는 틀렸습니다. 다시 시도하세요!`);
          }
        }
      } else {
        setMessage('✗ 입력 실패! 다시 시도하세요!');
      }

      if (shouldAdvance) {
        setCurrentSlots(newSlots);
      }
      setAnimatingIndex(null);
    }, 600);
  }, [mode, phase, currentSlots, nextIndex, isSuccess, showModal, setCurrentSlots]);

  /**
   * 키를 떼면 연속 카운터 초기화
   */
  const handleKeyUp = useCallback(() => {
    consecutiveCount.current = 0;
    lastKey.current = '';
  }, []);

  /**
   * 로그인 시도
   */
  const handleLogin = () => {
    const id = idSlots.join('');
    const pw = pwSlots.join('');

    // Hard 모드에서 ID 입력 단계인 경우
    if (mode === 'hard' && phase === 'id') {
      if (id.length < SLOT_COUNT) {
        setMessage('ID 8자를 모두 입력해주세요!');
        return;
      }
      // PW 입력 단계로 전환
      setPhase('password');
      setMessage('이제 비밀번호를 입력하세요!');
      return;
    }

    // 비밀번호 입력 완료 체크
    if (pw.length < SLOT_COUNT) {
      setMessage('비밀번호 8자를 모두 입력해주세요!');
      return;
    }

    // 로그인 검증
    if (validateLogin(mode, id, pw)) {
      const endTime = Date.now();
      const elapsed = (endTime - startTime) / 1000; // 초 단위
      setElapsedTime(elapsed);
      setIsSuccess(true);
      setMessage('🎉 로그인 성공! 축하합니다!');
    } else {
      setMessage('❌ 로그인 실패! 다시 시도하세요.');
      // 실패 시 초기화
      setTimeout(() => {
        resetGame();
      }, 2000);
    }
  };

  /**
   * 게임 초기화
   */
  const resetGame = () => {
    setIdSlots(Array(SLOT_COUNT).fill(''));
    setPwSlots(Array(SLOT_COUNT).fill(''));
    setPhase(mode === 'hard' ? 'id' : 'password');
    setMessage('');
    setIsSuccess(false);
    setLastResult(null);
    setAnimatingIndex(null);
    setStartTime(Date.now()); // 시작 시간 재설정
    setElapsedTime(0);
  };

  /**
   * 모드 변경
   */
  const handleModeChange = (newMode: GameMode) => {
    setMode(newMode);
    resetGame();
    setPhase(newMode === 'hard' ? 'id' : 'password');
  };

  return (
    <div className="app" onKeyDown={handleKeyPress} onKeyUp={handleKeyUp} tabIndex={0}>
      <SuccessScreen
        isVisible={isSuccess}
        elapsedTime={elapsedTime}
        mode={mode}
        onRestart={resetGame}
      />
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="🚨 치팅 감지! 🚨"
        message="키를 꾹 누르는 꼼수는 통하지 않습니다! 정직하게 한 번씩 입력하세요! 😤"
      />
      <div className="container">
        <h1 className="title">🎰 Hard Login</h1>
        <p className="subtitle">로그인하기 어려운 UX 체험</p>

        {/* 모드 선택 */}
        <div className="mode-selector">
          <button
            className={`mode-btn ${mode === 'easy' ? 'active' : ''}`}
            onClick={() => handleModeChange('easy')}
          >
            Easy
          </button>
          <button
            className={`mode-btn ${mode === 'normal' ? 'active' : ''}`}
            onClick={() => handleModeChange('normal')}
          >
            Normal
          </button>
          <button
            className={`mode-btn ${mode === 'hard' ? 'active' : ''}`}
            onClick={() => handleModeChange('hard')}
          >
            Hard
          </button>
        </div>

        {/* Hard 모드 ID 입력 */}
        {mode === 'hard' && (
          <div className="input-section">
            <h2 className="input-label">
              {phase === 'id' ? '🎯 ID 입력 (8자)' : '✓ ID 완료'}
            </h2>
            <div className="slots-container">
              {idSlots.map((char, index) => (
                <SlotMachine
                  key={`id-${index}`}
                  value={char}
                  isAnimating={phase === 'id' && animatingIndex === index}
                  animationType={lastResult?.type || 'success'}
                />
              ))}
            </div>
          </div>
        )}

        {/* 비밀번호 입력 */}
        <div className="input-section">
          <h2 className="input-label">
            {mode === 'hard' && phase === 'id' ? '⏳ 비밀번호 대기 중' : '🔐 비밀번호 입력 (8자)'}
          </h2>
          <div className={`slots-container ${mode === 'hard' && phase === 'id' ? 'disabled' : ''}`}>
            {pwSlots.map((char, index) => (
              <SlotMachine
                key={`pw-${index}`}
                value={char}
                isAnimating={phase === 'password' && animatingIndex === index}
                animationType={lastResult?.type || 'success'}
                excludeChars={CORRECT_PW}
              />
            ))}
          </div>
        </div>

        {/* 피드백 메시지 */}
        {message && (
          <div className={`message ${isSuccess ? 'success' : ''}`}>
            {message}
          </div>
        )}

        {/* 버튼 */}
        <div className="button-group">
          <button className="login-btn" onClick={handleLogin} disabled={isSuccess}>
            로그인
          </button>
          <button className="reset-btn" onClick={resetGame}>
            초기화
          </button>
        </div>

        {/* 힌트 - 모드별로 다르게 표시 */}
        {!isSuccess && (
          <div className="hint">
            {mode === 'easy' && (
              <>
                💡 Easy 모드: 비밀번호는 <strong>A7K9M2Q4</strong>
                <br />
                운이 좋으면 빠르게 입력할 수 있어요!
              </>
            )}
            {mode === 'normal' && (
              <>
                💡 Normal 모드: 비밀번호는 <strong>A7K9M2Q4</strong>
                <br />
                확률이 낮지만... 힌트가 있으니 괜찮겠죠?
              </>
            )}
            {mode === 'hard' && (
              <>
                💡 Hard 모드: ID는 <strong>HARDUSER</strong>
                <br />
                비밀번호는... 직접 맞춰보세요 😈
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
