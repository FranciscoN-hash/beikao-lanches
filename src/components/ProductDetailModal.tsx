import { useEffect, useMemo, useState } from 'react';
import { X, Minus, Plus, Check, ShoppingBag, Flame } from 'lucide-react';
import type { Product, ProductAddon } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, addons: { addon: ProductAddon; quantity: number }[], removed: string[], notes: string) => void;
}

const REMOVABLE_INGREDIENTS = ['Cebola', 'Tomate', 'Molho', 'Alface', 'Picles', 'Batata Palha'];

export function ProductDetailModal({ product, onClose, onAddToCart }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>({});
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedAddons({});
      setRemovedIngredients([]);
      setNotes('');
      setAdded(false);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [product]);

  const addons = product?.product_addons ?? [];

  const totalPrice = useMemo(() => {
    if (!product) return 0;
    let total = product.price;
    for (const pa of addons) {
      const qty = selectedAddons[pa.addon_id] ?? 0;
      if (qty > 0) {
        total += (pa.addon?.price ?? 0) * qty;
      }
    }
    return total * quantity;
  }, [product, quantity, selectedAddons, addons]);

  if (!product) return null;

  const handleAddonToggle = (addonId: string) => {
    setSelectedAddons((prev) => {
      const current = prev[addonId] ?? 0;
      return { ...prev, [addonId]: current > 0 ? 0 : 1 };
    });
  };

  const handleAddonQuantity = (addonId: string, max: number, delta: number) => {
    setSelectedAddons((prev) => {
      const current = prev[addonId] ?? 0;
      const next = Math.min(max, Math.max(0, current + delta));
      return { ...prev, [addonId]: next };
    });
  };

  const handleRemoveToggle = (ingredient: string) => {
    setRemovedIngredients((prev) =>
      prev.includes(ingredient) ? prev.filter((i) => i !== ingredient) : [...prev, ingredient],
    );
  };

  const handleAdd = () => {
    const addonList = addons
      .filter((pa) => (selectedAddons[pa.addon_id] ?? 0) > 0)
      .map((pa) => ({ addon: pa, quantity: selectedAddons[pa.addon_id] }));
    onAddToCart(product, quantity, addonList, removedIngredients, notes);
    setAdded(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const discount = product.old_price
    ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
      <div className="absolute inset-0 bg-dark-900/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[92vh] sm:max-h-[88vh] overflow-y-auto animate-slide-up shadow-2xl">
        {/* Hero image */}
        <div className="relative h-52 sm:h-60 overflow-hidden rounded-t-3xl bg-dark-100">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <Flame size={48} className="text-dark-200" />
            </div>
          )}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-dark-900 hover:bg-white transition-colors shadow-sm"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
          {product.is_promotion && discount > 0 && (
            <div className="absolute top-3 left-3 bg-primary-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm">
              -{discount}% OFF
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Product info */}
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display font-extrabold text-2xl text-dark-900 leading-tight">{product.name}</h2>
              <div className="text-right shrink-0">
                {product.old_price && (
                  <span className="block text-sm text-dark-200 line-through">{formatCurrency(product.old_price)}</span>
                )}
                <span className="font-display font-bold text-xl text-primary-600">{formatCurrency(product.price)}</span>
              </div>
            </div>
            {product.long_description && (
              <p className="text-dark-700 mt-2 leading-relaxed text-sm">{product.long_description}</p>
            )}
            {product.prep_time && (
              <p className="text-xs text-dark-200 mt-2 flex items-center gap-1.5">
                <Flame size={14} /> Tempo de preparo: ~{product.prep_time} min
              </p>
            )}
          </div>

          {/* Addons */}
          {addons.length > 0 && (
            <div>
              <h3 className="font-display font-bold text-base text-dark-900 mb-3">Adicionais</h3>
              <div className="space-y-2">
                {addons.map((pa) => {
                  const qty = selectedAddons[pa.addon_id] ?? 0;
                  const price = pa.addon?.price ?? 0;
                  return (
                    <div
                      key={pa.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-dark-100 hover:border-primary-200 transition-colors"
                    >
                      <label className="flex items-center gap-3 flex-1 cursor-pointer">
                        <button
                          type="button"
                          onClick={() => handleAddonToggle(pa.addon_id)}
                          className={`h-5 w-5 rounded-md border-2 flex items-center justify-center transition-all ${
                            qty > 0 ? 'bg-primary-600 border-primary-600' : 'border-dark-200'
                          }`}
                        >
                          {qty > 0 && <Check size={14} className="text-white" strokeWidth={3} />}
                        </button>
                        <span className="text-sm font-medium text-dark-900">{pa.addon?.name}</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-primary-600">+ {formatCurrency(price)}</span>
                        {qty > 0 && (
                          <div className="flex items-center gap-1.5 bg-dark-50 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => handleAddonQuantity(pa.addon_id, pa.max_quantity, -1)}
                              className="h-6 w-6 rounded-md bg-white flex items-center justify-center text-dark-700 hover:bg-dark-100"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="text-sm font-semibold w-4 text-center">{qty}</span>
                            <button
                              type="button"
                              onClick={() => handleAddonQuantity(pa.addon_id, pa.max_quantity, 1)}
                              className="h-6 w-6 rounded-md bg-white flex items-center justify-center text-dark-700 hover:bg-dark-100"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Remove ingredients */}
          <div>
            <h3 className="font-display font-bold text-base text-dark-900 mb-3">Retirar ingredientes</h3>
            <div className="flex flex-wrap gap-2">
              {REMOVABLE_INGREDIENTS.map((ingredient) => {
                const isRemoved = removedIngredients.includes(ingredient);
                return (
                  <button
                    key={ingredient}
                    type="button"
                    onClick={() => handleRemoveToggle(ingredient)}
                    className={`chip border-2 ${
                      isRemoved
                        ? 'bg-error-50 border-error-200 text-error-700'
                        : 'bg-white border-dark-200 text-dark-700 hover:border-dark-300'
                    }`}
                  >
                    {isRemoved && <X size={14} />}
                    Sem {ingredient}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <h3 className="font-display font-bold text-base text-dark-900 mb-3">Observação</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: cortar o lanche ao meio"
              rows={2}
              className="input-field resize-none"
              maxLength={200}
            />
          </div>
        </div>

        {/* Sticky bottom bar */}
        <div className="sticky bottom-0 bg-white border-t border-dark-100 p-4 flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-dark-50 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="h-9 w-9 rounded-lg bg-white flex items-center justify-center text-dark-700 hover:bg-dark-100 transition-colors"
              disabled={quantity <= 1}
            >
              <Minus size={18} />
            </button>
            <span className="font-display font-bold text-lg w-8 text-center">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className="h-9 w-9 rounded-lg bg-white flex items-center justify-center text-dark-700 hover:bg-dark-100 transition-colors"
            >
              <Plus size={18} />
            </button>
          </div>

          <button
            onClick={handleAdd}
            disabled={!product.is_available || added}
            className="btn-primary flex-1 flex items-center justify-center gap-2 text-base"
          >
            {added ? (
              <>
                <Check size={20} strokeWidth={3} />
                Adicionado!
              </>
            ) : (
              <>
                <ShoppingBag size={18} />
                <span>Adicionar</span>
                <span className="font-display font-bold">{formatCurrency(totalPrice)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
