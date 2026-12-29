import React, { useEffect, useState } from 'react';
import { Cloud, ExternalLink, LogIn, X } from 'lucide-react';
import { PinModal } from './components/common/PinModal';
import { DashboardSummary } from './components/home/DashboardSummary';
import { WeekRoadmap } from './components/home/WeekRoadmap';
import { BottomNav } from './components/layout/BottomNav';
import { Header } from './components/layout/Header';
import { ParentModeView } from './components/parent/ParentModeView';
import { CouponBoxView } from './components/shop/CouponBoxView';
import { ShopView } from './components/shop/ShopView';
import { StepStudyView } from './components/study/StepStudyView';
import { WeeklyTestView } from './components/test/WeeklyTestView';
import { WrongNotesView } from './components/wrongnotes/WrongNotesView';
import { AppProvider, useApp } from './context/AppContext';
import { getWeeks } from './data/curriculum';
import { getStandaloneBrowserUrl } from './services/firebase';
import type { ActiveTab, ActiveView } from './types';
import { getAppTitle } from './utils/korean';

const MainShell: React.FC = () => {
  const {
    state,
    parentState,
    isParentAdmin,
    managedProfiles,
    user,
    isLoaded,
    authNotice,
    needsExternalBrowser,
    signIn,
    dismissAuthNotice,
  } = useApp();
  const weeks = getWeeks();

  const [selectedWeekId, setSelectedWeekId] = useState<string>(weeks[0]?.id ?? 'week-1');
  const [view, setView] = useState<ActiveView>({ type: 'tab', tab: 'home' });
  const [pinModalOpen, setPinModalOpen] = useState(false);

  const currentWeek = weeks.find((w) => w.id === selectedWeekId) ?? weeks[0];

  useEffect(() => {
    document.title = getAppTitle(state.settings.studentName);
  }, [state.settings.studentName]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  if (!isLoaded) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-berry-100 animate-pulse" />
          <p className="text-sm font-bold text-ink-500">학습 데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  const showBottomNav = view.type === 'tab';
  const activeTab: ActiveTab = view.type === 'tab' ? view.tab : 'home';
  const standaloneUrl = getStandaloneBrowserUrl();
  const linkedStudentSteps = Object.keys(parentState.completedSteps).length;

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        onOpenParentMode={() => {
          if (view.type === 'parent-mode') return;
          if (isParentAdmin) {
            setView({ type: 'parent-mode' });
          } else {
            setPinModalOpen(true);
          }
        }}
        onGoHome={() => setView({ type: 'tab', tab: 'home' })}
      />

      <main
        className={`flex-1 w-full max-w-2xl mx-auto px-4 pt-4 ${
          showBottomNav ? 'pb-28' : 'pb-12'
        }`}
      >
        {/* Parent Admin Quick Access Banner when signed in with Parent Google Account */}
        {isParentAdmin && managedProfiles.length > 0 && view.type === 'tab' && view.tab === 'home' && (
          <div className="mb-4 rounded-2xl bg-gradient-to-r from-ink-900 to-lavender-600 text-white px-4 py-3.5 flex flex-wrap items-center justify-between gap-2.5 shadow-md">
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold text-berry-200 block">
                부모님 계정 연결 완료
              </span>
              <p className="text-xs sm:text-sm font-bold mt-0.5">
                {parentState.settings.studentName} 학생 학습 현황 ({linkedStudentSteps}스텝 완료 ·{' '}
                {parentState.coins.toLocaleString()}코인)
              </p>
            </div>
            <button
              type="button"
              id="parent-quick-open-btn"
              onClick={() => setView({ type: 'parent-mode' })}
              className="tap-btn px-3.5 py-2 rounded-xl bg-white text-lavender-600 text-xs font-extrabold shrink-0 cursor-pointer shadow-xs"
            >
              학습 현황 바로 보기 →
            </button>
          </div>
        )}

        {/* Non-blocking Google Sign-In sync banner when signed out */}
        {!user && view.type === 'tab' && view.tab === 'home' && (
          <div className="mb-4 rounded-2xl bg-lavender-50/90 border border-lavender-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Cloud className="w-4 h-4 text-lavender-600 shrink-0" />
              <p className="text-xs font-bold text-ink-700 leading-snug">
                Google 로그인하면 스마트폰·태블릿·PC 어디서나 학습 기록과 코인이 자동 저장돼요.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void signIn()}
                className="tap-btn px-3.5 py-1.5 rounded-xl bg-lavender-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in with Google</span>
              </button>
              {needsExternalBrowser && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-white border border-lavender-200 text-lavender-600 text-xs font-extrabold inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Browser to Sign In</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Auth Notice / Popup Fallback Banner */}
        {authNotice && (
          <div
            role="alert"
            className="mb-4 rounded-2xl bg-butter-50 border border-butter-400/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 animate-pop"
          >
            <p className="text-xs font-bold text-ink-700 flex-1">{authNotice}</p>
            <div className="flex items-center gap-2">
              {needsExternalBrowser && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-berry-500 text-white text-xs font-extrabold inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Browser to Sign In</span>
                </a>
              )}
              <button
                type="button"
                onClick={dismissAuthNotice}
                aria-label="알림 닫기"
                className="p-1 text-ink-500 hover:text-ink-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {view.type === 'tab' && view.tab === 'home' && currentWeek && (
          <div className="space-y-6">
            <DashboardSummary currentWeek={currentWeek} />
            <WeekRoadmap
              weeks={weeks}
              selectedWeekId={selectedWeekId}
              onSelectWeek={setSelectedWeekId}
              onStartStep={(weekId, stepId) =>
                setView({ type: 'step-study', weekId, stepId })
              }
              onStartWeeklyTest={(weekId) =>
                setView({ type: 'weekly-test', weekId })
              }
            />
          </div>
        )}

        {view.type === 'tab' && view.tab === 'wrong-notes' && <WrongNotesView />}

        {view.type === 'tab' && view.tab === 'shop' && (
          <ShopView onGoToCoupons={() => setView({ type: 'tab', tab: 'coupons' })} />
        )}

        {view.type === 'tab' && view.tab === 'coupons' && <CouponBoxView />}

        {view.type === 'step-study' && (
          <StepStudyView
            weekId={view.weekId}
            stepId={view.stepId}
            onExit={() => setView({ type: 'tab', tab: 'home' })}
          />
        )}

        {view.type === 'weekly-test' && (
          <WeeklyTestView
            weekId={view.weekId}
            onExit={() => setView({ type: 'tab', tab: 'home' })}
          />
        )}

        {view.type === 'parent-mode' && (
          <ParentModeView onExit={() => setView({ type: 'tab', tab: 'home' })} />
        )}
      </main>

      {showBottomNav && (
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => setView({ type: 'tab', tab })}
        />
      )}

      <PinModal
        isOpen={pinModalOpen}
        expectedPin={state.settings.parentPin}
        onClose={() => setPinModalOpen(false)}
        onSuccess={() => {
          setPinModalOpen(false);
          setView({ type: 'parent-mode' });
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
