import React, { useState } from 'react';
import { Check, CheckCircle2, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ShopItem } from '../../types';

const ICON_PRESETS = ['🎀', '✏️', '🛍️', '🍦', '🎮', '🍗', '✨', '📚', '🎬', '🧋', '🎁', '🍰'];

export const ShopCouponManager: React.FC = () => {
  const { parentState: state, fulfillCoupon, addShopItem, updateShopItem, deleteShopItem } = useApp();

  // New / Edit item form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('100');
  const [icon, setIcon] = useState('🎁');
  const [category, setCategory] = useState<ShopItem['category']>('stationery');
  const [formOpen, setFormOpen] = useState(false);

  const pendingCoupons = state.coupons.filter((c) => c.status === 'pending');
  const fulfilledCoupons = state.coupons.filter((c) => c.status === 'fulfilled');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setCost('100');
    setIcon('🎁');
    setCategory('stationery');
    setFormOpen(false);
  };

  const handleOpenAdd = () => {
    resetForm();
    setFormOpen(true);
  };

  const handleOpenEdit = (item: ShopItem) => {
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description);
    setCost(String(item.cost));
    setIcon(item.icon);
    setCategory(item.category);
    setFormOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    const numericCost = Math.max(10, parseInt(cost, 10) || 100);
    if (!name.trim()) return;

    if (editingId) {
      updateShopItem({
        id: editingId,
        name: name.trim(),
        description: description.trim() || '부모님이 준비한 특별한 보상이에요!',
        cost: numericCost,
        icon,
        category,
      });
    } else {
      addShopItem({
        name: name.trim(),
        description: description.trim() || '부모님이 준비한 특별한 보상이에요!',
        cost: numericCost,
        icon,
        category,
      });
    }
    resetForm();
  };

  return (
    <div className="space-y-5">
      {/* Coupon Fulfillment Section */}
      <div className="soft-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-ink-900">
            사용 대기 쿠폰 ({pendingCoupons.length})
          </h2>
          <span className="text-xs text-ink-500">선물 지급 후 완료 처리해 주세요</span>
        </div>

        {pendingCoupons.length === 0 ? (
          <p className="text-xs text-ink-500 py-2">현재 지급 대기 중인 쿠폰이 없어요.</p>
        ) : (
          <div className="space-y-2.5">
            {pendingCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="rounded-2xl bg-berry-50/60 border border-berry-200 px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl">{coupon.itemIcon}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-ink-900 truncate">
                      {coupon.itemName}
                    </p>
                    <p className="text-[11px] text-ink-500">
                      {coupon.cost}코인 ·{' '}
                      {new Date(coupon.redeemedAt).toLocaleDateString('ko-KR')} 신청
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fulfillCoupon(coupon.id)}
                  className="tap-btn shrink-0 px-3.5 py-2 rounded-xl bg-mint-500 hover:bg-mint-600 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  지급 완료
                </button>
              </div>
            ))}
          </div>
        )}

        {fulfilledCoupons.length > 0 && (
          <div className="pt-2 border-t border-cream-200">
            <p className="text-xs font-bold text-ink-500 mb-2">
              지급 완료 내역 ({fulfilledCoupons.length})
            </p>
            <div className="space-y-1.5">
              {fulfilledCoupons.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="text-xs text-ink-500 flex items-center justify-between bg-cream-50 px-3 py-2 rounded-xl"
                >
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-mint-500" />
                    {c.itemIcon} {c.itemName}
                  </span>
                  <span>
                    {c.fulfilledAt ? new Date(c.fulfilledAt).toLocaleDateString('ko-KR') : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Shop Item CRUD Section */}
      <div className="soft-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink-900">
            보상 상점 상품 관리 ({state.shopItems.length})
          </h2>
          {!formOpen && (
            <button
              type="button"
              id="parent-add-shop-item-btn"
              onClick={handleOpenAdd}
              className="tap-btn inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-lavender-500 text-white text-xs font-extrabold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              상품 추가
            </button>
          )}
        </div>

        {/* Add / Edit Form */}
        {formOpen && (
          <form
            onSubmit={handleSaveItem}
            className="rounded-2xl bg-lavender-50/70 border border-lavender-200 p-4 space-y-3 animate-pop"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-lavender-600">
                {editingId ? '상품 수정' : '새 상품 추가'}
              </span>
              <button
                type="button"
                onClick={resetForm}
                className="text-ink-500 hover:text-ink-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-700 mb-1">아이콘 선택</label>
              <div className="flex flex-wrap gap-1.5">
                {ICON_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setIcon(preset)}
                    className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center cursor-pointer border ${
                      icon === preset
                        ? 'bg-white border-lavender-500 shadow-xs'
                        : 'bg-white/60 border-cream-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-ink-700 mb-1">상품 이름</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 아트박스 상품권 1만 원권"
                  className="w-full h-11 px-3 rounded-xl bg-white border border-cream-200 text-sm font-bold focus:outline-none focus:border-lavender-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-700 mb-1">필요 코인</label>
                <input
                  type="number"
                  min={10}
                  step={10}
                  required
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="font-en w-full h-11 px-3 rounded-xl bg-white border border-cream-200 text-sm font-extrabold focus:outline-none focus:border-lavender-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-700 mb-1">설명</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="예: 원하는 학용품이나 캐릭터 소품 고르기!"
                className="w-full h-11 px-3 rounded-xl bg-white border border-cream-200 text-sm focus:outline-none focus:border-lavender-500"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="h-10 px-4 rounded-xl bg-white text-xs font-bold text-ink-500 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="tap-btn h-10 px-5 rounded-xl bg-lavender-500 text-white text-xs font-extrabold cursor-pointer"
              >
                {editingId ? '수정 저장' : '추가하기'}
              </button>
            </div>
          </form>
        )}

        {/* Item List */}
        <div className="space-y-2">
          {state.shopItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-cream-50 border border-cream-200 px-3.5 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl">{item.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-ink-900 truncate">{item.name}</p>
                  <p className="font-en text-xs font-bold text-butter-500">
                    {item.cost.toLocaleString()}코인
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label={`${item.name} 수정`}
                  onClick={() => handleOpenEdit(item)}
                  className="w-9 h-9 rounded-xl bg-white border border-cream-200 text-ink-500 hover:text-lavender-600 flex items-center justify-center cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`${item.name} 삭제`}
                  onClick={() => deleteShopItem(item.id)}
                  className="w-9 h-9 rounded-xl bg-white border border-cream-200 text-ink-500 hover:text-red-500 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
