import React, { useState } from 'react';
import { CheckCircle2, Coins, Gift, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ShopItem } from '../../types';
import { fireSmallCelebration } from '../../utils/confetti';

interface ShopViewProps {
  onGoToCoupons: () => void;
}

export const ShopView: React.FC<ShopViewProps> = ({ onGoToCoupons }) => {
  const { state, redeemShopItem } = useApp();
  const [confirmItem, setConfirmItem] = useState<ShopItem | null>(null);
  const [redeemedItemName, setRedeemedItemName] = useState<string | null>(null);

  const handleConfirmRedeem = () => {
    if (!confirmItem) return;
    const res = redeemShopItem(confirmItem.id);
    if (res.ok) {
      fireSmallCelebration();
      setRedeemedItemName(confirmItem.name);
      setConfirmItem(null);
    }
  };

  return (
    <section aria-label="보상 상점" className="space-y-4">
      {/* Header Banner */}
      <div className="soft-card-tinted rounded-3xl p-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900 flex items-center gap-2">
            <Gift className="w-6 h-6 text-berry-500" />
            <span>보상 상점</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            열심히 공부해서 모은 코인으로 원하는 선물을 교환해요!
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-butter-100 px-4 py-2.5 text-right shrink-0 shadow-2xs">
          <span className="block text-[11px] font-bold text-ink-500">내 코인</span>
          <span className="font-en text-xl font-black text-butter-500 inline-flex items-center gap-1">
            <Coins className="w-5 h-5" />
            {state.coins.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Success Toast Banner */}
      {redeemedItemName && (
        <div className="rounded-3xl bg-mint-50 border border-mint-500/40 p-4 flex items-center justify-between gap-3 animate-pop">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-mint-600 shrink-0" />
            <p className="text-sm font-bold text-ink-900">
              <span className="text-mint-600">&lsquo;{redeemedItemName}&rsquo;</span> 쿠폰이 발급되었어요!
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCoupons}
            className="tap-btn px-3.5 py-1.5 rounded-xl bg-mint-500 text-white text-xs font-extrabold shrink-0 cursor-pointer"
          >
            쿠폰함 보기
          </button>
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {state.shopItems.map((item) => {
          const canAfford = state.coins >= item.cost;
          const remaining = Math.max(0, item.cost - state.coins);

          return (
            <article
              key={item.id}
              className="soft-card rounded-3xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-cream-100 border border-cream-200 flex items-center justify-center text-3xl shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-ink-900 leading-snug">
                    {item.name}
                  </h2>
                  <p className="text-xs text-ink-500 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-cream-200/80">
                <span className="font-en inline-flex items-center gap-1 text-base font-black text-butter-500">
                  <Coins className="w-4 h-4" />
                  {item.cost.toLocaleString()}코인
                </span>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => setConfirmItem(item)}
                  className={`tap-btn h-10 px-4 rounded-xl text-xs font-extrabold transition-all ${
                    canAfford
                      ? 'bg-berry-500 hover:bg-berry-600 text-white shadow-xs cursor-pointer'
                      : 'bg-cream-100 text-ink-300 cursor-not-allowed'
                  }`}
                >
                  {canAfford ? '교환하기' : `${remaining}코인 부족`}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {confirmItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center space-y-4 shadow-2xl border border-cream-200 animate-pop">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-berry-50 flex items-center justify-center text-4xl">
              {confirmItem.icon}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-ink-900">
                이 상품으로 교환할까요?
              </h2>
              <p className="text-sm font-bold text-berry-600 mt-1">{confirmItem.name}</p>
              <p className="text-xs text-ink-500 mt-2">
                <span className="font-bold text-butter-500">{confirmItem.cost}코인</span>이 사용되고
                &lsquo;내 쿠폰함&rsquo;에 저장돼요.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="tap-btn flex-1 h-12 rounded-2xl bg-cream-100 text-sm font-extrabold text-ink-700 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                id="confirm-redeem-btn"
                onClick={handleConfirmRedeem}
                className="tap-btn flex-1 h-12 rounded-2xl bg-gradient-to-r from-berry-500 to-lavender-500 text-white text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                교환 확정
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
