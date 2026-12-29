import React, { useState } from 'react';
import { ArrowLeft, BarChart3, Settings, ShieldCheck, ShoppingBag, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ParentSettings } from './ParentSettings';
import { ProgressReport } from './ProgressReport';
import { ShopCouponManager } from './ShopCouponManager';

interface ParentModeViewProps {
  onExit: () => void;
}

type ParentTab = 'report' | 'shop' | 'settings';

export const ParentModeView: React.FC<ParentModeViewProps> = ({ onExit }) => {
  const {
    parentState,
    isParentAdmin,
    managedProfiles,
    selectedStudentProfileId,
    selectStudentProfile,
  } = useApp();
  const [activeTab, setActiveTab] = useState<ParentTab>('report');

  const pendingCouponsCount = parentState.coupons.filter((c) => c.status === 'pending').length;

  // Only show student profiles that either have study activity or are the currently selected one
  const activeStudentProfiles = managedProfiles.filter(
    (p) =>
      Object.keys(p.state.completedSteps).length > 0 ||
      p.state.totalCoinsEarned > 0 ||
      p.profileId === selectedStudentProfileId
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-ink-900 to-lavender-600 text-white p-5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold truncate">부모님 관리 모드</h1>
              <p className="text-xs text-white/80 truncate">
                {parentState.settings.studentName} 학생의 실시간 학습 현황·상점·쿠폰 관리
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="tap-btn shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            나가기
          </button>
        </div>

        {/* Connected Student Profile Switcher for Parent Admin */}
        {isParentAdmin && activeStudentProfiles.length > 0 && (
          <div className="pt-2.5 border-t border-white/15 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white/80">
              <Users className="w-3.5 h-3.5" />
              연결된 학생 프로필:
            </span>
            {activeStudentProfiles.map((profile) => {
              const isSelected =
                profile.profileId === (selectedStudentProfileId ?? activeStudentProfiles[0]?.profileId);
              const stepsCount = Object.keys(profile.state.completedSteps).length;
              return (
                <button
                  key={profile.profileId}
                  type="button"
                  onClick={() => selectStudentProfile(profile.profileId)}
                  className={`tap-btn px-3 py-1 rounded-full text-xs font-extrabold cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white text-lavender-600 shadow-xs'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {profile.state.settings.studentName} ({stepsCount}스텝 · {profile.state.coins}코인)
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Section Tabs */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          id="parent-tab-report"
          onClick={() => setActiveTab('report')}
          className={`tap-btn h-12 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'report'
              ? 'bg-lavender-500 text-white shadow-sm'
              : 'bg-white border border-cream-200 text-ink-700'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>학습 현황</span>
        </button>

        <button
          type="button"
          id="parent-tab-shop"
          onClick={() => setActiveTab('shop')}
          className={`tap-btn relative h-12 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'shop'
              ? 'bg-lavender-500 text-white shadow-sm'
              : 'bg-white border border-cream-200 text-ink-700'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>상점·쿠폰</span>
          {pendingCouponsCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-berry-500 text-white text-[10px] font-black">
              {pendingCouponsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          id="parent-tab-settings"
          onClick={() => setActiveTab('settings')}
          className={`tap-btn h-12 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'settings'
              ? 'bg-lavender-500 text-white shadow-sm'
              : 'bg-white border border-cream-200 text-ink-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>설정·백업</span>
        </button>
      </div>

      {activeTab === 'report' && <ProgressReport />}
      {activeTab === 'shop' && <ShopCouponManager />}
      {activeTab === 'settings' && <ParentSettings />}
    </div>
  );
};
