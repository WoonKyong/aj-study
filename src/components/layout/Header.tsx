import React from 'react';
import { Cloud, Coins, Lock, LogIn, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAppTitle } from '../../utils/korean';

interface HeaderProps {
  onOpenParentMode: () => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenParentMode, onGoHome }) => {
  const { state, user, syncStatus, signIn, signOut } = useApp();
  const appTitle = getAppTitle(state.settings.studentName);

  return (
    <header className="sticky top-0 z-30 bg-cream-50/90 backdrop-blur-md border-b border-cream-200/80">
      <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left cursor-pointer group min-w-0"
        >
          <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-br from-berry-400 to-lavender-500 shadow-sm shadow-berry-200 group-hover:scale-105 transition-transform shrink-0">
            <img
              src="/images/ajin-hero.jpg"
              alt="아진 캐릭터 아바타"
              className="w-full h-full rounded-full object-cover bg-white"
            />
          </div>
          <div className="min-w-0">
            <span className="block text-sm sm:text-lg font-extrabold tracking-tight text-ink-900 truncate">
              {appTitle}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-ink-500 min-w-0">
              {user ? (
                <>
                  <Cloud className="w-3 h-3 text-mint-500 shrink-0" />
                  <span className="truncate">{syncStatus === 'saving' ? '저장 중...' : '기록 자동 동기화 중'}</span>
                </>
              ) : (
                <span className="truncate">5주 완성 중1 영어</span>
              )}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="inline-flex items-center gap-1 rounded-full bg-butter-50 border border-butter-400/40 px-2.5 sm:px-3 py-1.5"
            title="보유 코인"
          >
            <Coins className="w-4 h-4 text-butter-500" />
            <span className="font-en text-xs sm:text-sm font-extrabold text-ink-900">
              {state.coins.toLocaleString()}
            </span>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => void signOut()}
              title={`${user.email ?? 'Google 계정'} 로그아웃`}
              aria-label="로그아웃"
              className="tap-btn h-10 px-2.5 rounded-2xl bg-white border border-cream-200 text-ink-500 hover:text-berry-600 hover:border-berry-200 flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
              <span className="hidden sm:inline text-xs font-bold">로그아웃</span>
            </button>
          ) : (
            <button
              type="button"
              id="google-signin-header-btn"
              onClick={() => void signIn()}
              className="tap-btn h-10 px-3 rounded-2xl bg-white border border-lavender-200 text-lavender-600 hover:bg-lavender-50 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>로그인</span>
            </button>
          )}

          <button
            type="button"
            id="parent-mode-btn"
            onClick={onOpenParentMode}
            aria-label="부모님 모드 열기"
            title="부모님 모드"
            className="tap-btn w-10 h-10 rounded-2xl bg-white border border-cream-200 text-ink-500 hover:text-lavender-600 hover:border-lavender-200 hover:bg-lavender-50 flex items-center justify-center cursor-pointer shadow-2xs"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
