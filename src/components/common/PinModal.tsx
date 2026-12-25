import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';

interface PinModalProps {
  isOpen: boolean;
  expectedPin: string;
  onSuccess: () => void;
  onClose: () => void;
}

const PinModalContent: React.FC<Omit<PinModalProps, 'isOpen'>> = ({
  expectedPin,
  onSuccess,
  onClose,
}) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = useCallback(
    (d: string) => {
      setDigits((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + d;
        setError(false);

        if (next.length === 4) {
          if (next === expectedPin) {
            window.setTimeout(() => {
              onSuccess();
            }, 120);
          } else {
            setError(true);
            window.setTimeout(() => {
              setDigits('');
            }, 420);
          }
        }
        return next;
      });
    },
    [expectedPin, onSuccess]
  );

  const handleBackspace = useCallback(() => {
    setDigits((prev) => prev.slice(0, -1));
    setError(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (/^\d$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleBackspace, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div
        className={`w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-cream-200 animate-pop ${
          error ? 'animate-shake' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-lavender-100 text-lavender-600 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 id="pin-modal-title" className="text-lg font-extrabold text-ink-900">
                부모님 모드
              </h2>
              <p className="text-xs text-ink-500">4자리 PIN 번호를 입력해 주세요</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 rounded-full bg-cream-100 text-ink-500 hover:bg-cream-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PIN dots */}
        <div className="flex items-center justify-center gap-4 my-6">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-150 ${
                  error
                    ? 'bg-red-400 scale-110'
                    : filled
                      ? 'bg-lavender-500 scale-110'
                      : 'bg-cream-200'
                }`}
              />
            );
          })}
        </div>

        <p className="text-center text-xs h-5 mb-4 font-semibold">
          {error ? (
            <span className="text-red-500">PIN 번호가 맞지 않아요. 다시 입력해 주세요.</span>
          ) : (
            <span className="text-ink-300">초기 PIN 번호는 0000입니다</span>
          )}
        </p>

        {/* Numeric keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="tap-btn h-14 rounded-2xl bg-cream-50 hover:bg-lavender-50 border border-cream-200 text-xl font-extrabold text-ink-900 cursor-pointer"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setDigits('');
              setError(false);
            }}
            className="tap-btn h-14 rounded-2xl bg-cream-50 hover:bg-cream-100 text-xs font-bold text-ink-500 cursor-pointer"
          >
            초기화
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="tap-btn h-14 rounded-2xl bg-cream-50 hover:bg-lavender-50 border border-cream-200 text-xl font-extrabold text-ink-900 cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="지우기"
            className="tap-btn h-14 rounded-2xl bg-cream-50 hover:bg-cream-100 flex items-center justify-center text-ink-700 cursor-pointer"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  expectedPin,
  onSuccess,
  onClose,
}) => {
  if (!isOpen) return null;
  return (
    <PinModalContent
      expectedPin={expectedPin}
      onSuccess={onSuccess}
      onClose={onClose}
    />
  );
};
