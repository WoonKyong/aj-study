import React from 'react';
import { BookOpenCheck, Gift, Map, Ticket } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ActiveTab } from '../../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const { state } = useApp();

  const unresolvedWrongCount = Object.values(state.wrongNotes).filter((n) => !n.resolved).length;
  const pendingCouponCount = state.coupons.filter((c) => c.status === 'pending').length;

  const items: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'home',
      label: '학습 맵',
      icon: <Map className="w-5 h-5" />,
    },
    {
      id: 'wrong-notes',
      label: '오답 노트',
      icon: <BookOpenCheck className="w-5 h-5" />,
      badge: unresolvedWrongCount,
    },
    {
      id: 'shop',
      label: '보상 상점',
      icon: <Gift className="w-5 h-5" />,
    },
    {
      id: 'coupons',
      label: '내 쿠폰함',
      icon: <Ticket className="w-5 h-5" />,
      badge: pendingCouponCount,
    },
  ];

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-cream-200 pb-safe"
    >
      <div className="max-w-2xl mx-auto px-2 pt-1.5 flex items-center justify-around">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`tap-btn relative flex flex-col items-center justify-center min-w-[68px] py-1.5 px-3 rounded-2xl cursor-pointer transition-colors ${
                isActive
                  ? 'text-berry-600 bg-berry-50/90'
                  : 'text-ink-500 hover:text-ink-900'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-berry-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold mt-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
