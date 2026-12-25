import React, { useState } from 'react';
import { CheckCircle2, Clock, Ticket } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CouponBoxView: React.FC = () => {
  const { state } = useApp();
  const [filter, setFilter] = useState<'all' | 'pending' | 'fulfilled'>('all');

  const coupons = state.coupons.filter((c) => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const pendingCount = state.coupons.filter((c) => c.status === 'pending').length;

  return (
    <section aria-label="내 쿠폰함" className="space-y-4">
      <div className="soft-card-tinted rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900 flex items-center gap-2">
            <Ticket className="w-6 h-6 text-lavender-500" />
            <span>내 쿠폰함</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            교환한 쿠폰을 부모님께 보여드리면 확인 후 [지급 완료] 처리해 주세요!
          </p>
        </div>

        <div className="flex items-center rounded-full bg-white p-1 border border-cream-200">
          {(
            [
              { id: 'all', label: `전체 (${state.coupons.length})` },
              { id: 'pending', label: `사용 대기 (${pendingCount})` },
              { id: 'fulfilled', label: '지급 완료' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-all ${
                filter === tab.id ? 'bg-lavender-500 text-white' : 'text-ink-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {coupons.length === 0 ? (
        <div className="soft-card rounded-3xl p-10 text-center space-y-2">
          <div className="text-4xl">🎟️</div>
          <h2 className="text-base font-extrabold text-ink-900">
            보유 중인 쿠폰이 아직 없어요
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            코인을 모아서 보상 상점에서 마음에 드는 상품권을 교환해 보세요!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {coupons.map((coupon) => {
            const isPending = coupon.status === 'pending';
            const redeemedDate = new Date(coupon.redeemedAt).toLocaleDateString('ko-KR', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <article
                key={coupon.id}
                className={`rounded-3xl p-5 border-2 transition-all ${
                  isPending
                    ? 'bg-white border-berry-200 shadow-sm'
                    : 'bg-cream-50/90 border-cream-200 opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${
                        isPending ? 'bg-berry-50' : 'bg-cream-200/70 grayscale-[35%]'
                      }`}
                    >
                      {coupon.itemIcon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            isPending
                              ? 'bg-berry-100 text-berry-600'
                              : 'bg-mint-100 text-mint-600'
                          }`}
                        >
                          {isPending ? (
                            <>
                              <Clock className="w-3 h-3" /> 사용 대기
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> 지급 완료
                            </>
                          )}
                        </span>
                        <span className="font-en text-xs font-bold text-ink-500">
                          {coupon.cost}코인
                        </span>
                      </div>
                      <h2 className="text-base font-extrabold text-ink-900 mt-1 truncate">
                        {coupon.itemName}
                      </h2>
                      <p className="text-[11px] text-ink-500 mt-0.5">
                        교환 일시: {redeemedDate}
                        {coupon.fulfilledAt &&
                          ` · 지급 완료: ${new Date(coupon.fulfilledAt).toLocaleDateString('ko-KR')}`}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
