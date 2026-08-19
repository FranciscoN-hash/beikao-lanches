import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flame, Tag, ShoppingBag, UtensilsCrossed, Search as SearchIcon, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Category, Product, ProductAddon } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { ProductDetailModal } from '@/components/ProductDetailModal';
import { MenuSkeleton } from '@/components/Skeletons';
import { EmptyState, ErrorState } from '@/components/EmptyState';
import { Toast } from '@/components/Toast';
import { useCart } from '@/contexts/CartContext';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency, getNextOpeningTime } from '@/utils/format';

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const { addItem } = useCart();
  const { settings, isOpen } = useStoreSettings();
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const categoryBarRef = useRef<HTMLDivElement | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ data: catData, error: catError }, { data: prodData, error: prodError }] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
        supabase
          .from('products')
          .select('*, category:categories(*), product_addons(*, addon:addons(*))')
          .order('sort_order'),
      ]);

      if (catError) throw catError;
      if (prodError) throw prodError;

      setCategories((catData ?? []) as Category[]);
      setProducts((prodData ?? []) as Product[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar cardápio');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearchQuery(q);
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false) ||
        (p.category?.name.toLowerCase().includes(q) ?? false),
    );
  }, [products, searchQuery]);

  const productsByCategory = useMemo(() => {
    const map: Record<string, Product[]> = {};
    for (const cat of categories) {
      map[cat.slug] = filteredProducts.filter((p) => p.category?.slug === cat.slug);
    }
    return map;
  }, [categories, filteredProducts]);

  const promotions = useMemo(() => filteredProducts.filter((p) => p.is_promotion), [filteredProducts]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const scrollToCategory = (slug: string) => {
    setActiveCategory(slug);
    if (slug === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = sectionRefs.current[slug];
    if (el) {
      const headerOffset = 140;
      const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const handleQuickAdd = (product: Product) => {
    if (product.product_addons && product.product_addons.length > 0) {
      setSelectedProduct(product);
      return;
    }
    addItem({
      product,
      quantity: 1,
      selectedAddons: [],
      removedIngredients: [],
      notes: '',
    });
    setToastMessage(`${product.name} adicionado ao carrinho`);
    setShowToast(true);
  };

  const handleModalAdd = (
    product: Product,
    quantity: number,
    addons: { addon: ProductAddon; quantity: number }[],
    removed: string[],
    notes: string,
  ) => {
    addItem({ product, quantity, selectedAddons: addons, removedIngredients: removed, notes });
    setToastMessage(`${product.name} adicionado ao carrinho`);
    setShowToast(true);
  };

  // Track active category on scroll
  useEffect(() => {
    if (searchQuery.trim()) return;
    const onScroll = () => {
      const scrollY = window.scrollY + 160;
      for (const cat of categories) {
        const el = sectionRefs.current[cat.slug];
        if (!el) continue;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (scrollY >= top && scrollY < bottom) {
          setActiveCategory(cat.slug);
          // Scroll the chip into view in the bar
          const chip = categoryBarRef.current?.querySelector(`[data-cat="${cat.slug}"]`);
          chip?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
          return;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [categories, searchQuery]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <MenuSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <ErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div>
      <Toast message={toastMessage} show={showToast} onHide={() => setShowToast(false)} />

      {/* Hero Banner */}
      {!searchQuery.trim() && (
        <section className="relative overflow-hidden bg-gradient-to-br from-dark-900 via-dark-800 to-primary-950">
          <div className="absolute inset-0 opacity-20">
            <img
              src="https://images.pexels.com/photos/6088519/pexels-photo-6088519.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt=""
              className="h-full w-full object-cover"
              aria-hidden="true"
            />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="max-w-xl">
              {settings && !isOpen && (
                <div className="inline-flex items-center gap-2 bg-error-500/20 text-error-100 rounded-full px-3.5 py-1.5 text-sm font-semibold mb-4">
                  <span className="h-2 w-2 rounded-full bg-error-400" />
                  Loja fechada — Voltamos às {getNextOpeningTime(settings)}
                </div>
              )}
              {settings && isOpen && (
                <div className="inline-flex items-center gap-2 bg-success-500/20 text-success-100 rounded-full px-3.5 py-1.5 text-sm font-semibold mb-4">
                  <span className="h-2 w-2 rounded-full bg-success-400 animate-pulse" />
                  Aberto agora — Entrega 35–50 min
                </div>
              )}
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-tight">
                Bateu a fome?<br />
                <span className="text-primary-400">Pede um Beikão!</span>
              </h1>
              <p className="text-dark-100 mt-4 text-base sm:text-lg max-w-md">
                {settings?.tagline ?? 'O melhor hambúrguer artesanal de Sorocaba'}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-6">
                <button
                  onClick={() => scrollToCategory(categories[0]?.slug ?? 'all')}
                  className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl px-6 py-3.5 transition-all active:scale-95 shadow-lg text-base"
                >
                  <Flame size={20} />
                  Pedir agora
                </button>
                <a
                  href="#promocoes"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl px-5 py-3.5 transition-all backdrop-blur border border-white/20"
                >
                  <Tag size={18} />
                  Ver ofertas
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Promotions section */}
      {!searchQuery.trim() && promotions.length > 0 && (
        <section id="promocoes" className="bg-dark-900 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 mb-5">
              <Flame className="text-primary-500" size={24} />
              <h2 className="font-display font-extrabold text-2xl text-white">Ofertas do Beikão</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
              {promotions.map((p) => {
                const discount = p.old_price
                  ? Math.round(((p.old_price - p.price) / p.old_price) * 100)
                  : 0;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProduct(p)}
                    className="shrink-0 w-64 sm:w-72 card cursor-pointer overflow-hidden group hover:shadow-lg transition-all"
                  >
                    <div className="relative h-36 overflow-hidden">
                      {p.image_url && (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute top-2 left-2 bg-primary-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        -{discount}%
                      </div>
                    </div>
                    <div className="p-3.5">
                      <h3 className="font-display font-bold text-sm text-dark-900 line-clamp-1">{p.name}</h3>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-xs text-dark-200 line-through">{formatCurrency(p.old_price ?? 0)}</span>
                        <span className="font-display font-bold text-lg text-primary-600">{formatCurrency(p.price)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Category navigation bar */}
      <div
        ref={categoryBarRef}
        className="sticky top-[64px] md:top-16 z-30 bg-white/95 backdrop-blur border-b border-dark-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-3">
            <button
              onClick={() => scrollToCategory('all')}
              data-cat="all"
              className={`chip shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-primary-600 text-white'
                  : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
              }`}
            >
              <UtensilsCrossed size={16} />
              Todos
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => scrollToCategory(cat.slug)}
                data-cat={cat.slug}
                className={`chip shrink-0 ${
                  activeCategory === cat.slug
                    ? 'bg-primary-600 text-white'
                    : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu / Search results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Search status */}
        {searchQuery.trim() && (
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-dark-700">
              <SearchIcon size={20} />
              <span className="font-semibold">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'resultado' : 'resultados'} para "{searchQuery}"
              </span>
            </div>
            <button
              onClick={() => handleSearch('')}
              className="inline-flex items-center gap-1.5 text-sm text-primary-600 font-semibold hover:underline"
            >
              <X size={16} /> Limpar busca
            </button>
          </div>
        )}

        {searchQuery.trim() && filteredProducts.length === 0 && (
          <EmptyState
            icon={<SearchIcon size={32} />}
            title="Nenhum produto encontrado"
            description={`Não encontramos nada para "${searchQuery}". Tente outro termo.`}
            actionLabel="Ver cardápio completo"
            actionTo="/"
          />
        )}

        {/* Search results: flat grid */}
        {searchQuery.trim() && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAdd={handleQuickAdd}
                onClick={setSelectedProduct}
              />
            ))}
          </div>
        )}

        {/* Normal menu: sections by category */}
        {!searchQuery.trim() &&
          categories.map((cat) => {
            const catProducts = productsByCategory[cat.slug] ?? [];
            if (catProducts.length === 0) return null;
            return (
              <section
                key={cat.id}
                ref={(el: HTMLElement | null) => {
                  sectionRefs.current[cat.slug] = el as HTMLDivElement | null;
                }}
                className="mb-10 scroll-mt-32"
              >
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="font-display font-extrabold text-2xl text-dark-900">{cat.name}</h2>
                  {cat.description && (
                    <span className="text-sm text-dark-200 hidden sm:block">— {cat.description}</span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {catProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onAdd={handleQuickAdd}
                      onClick={setSelectedProduct}
                    />
                  ))}
                </div>
              </section>
            );
          })}

        {!searchQuery.trim() && products.length === 0 && (
          <EmptyState
            icon={<ShoppingBag size={32} />}
            title="Cardápio vazio"
            description="Nenhum produto disponível no momento. Volte mais tarde!"
          />
        )}
      </div>

      {/* Product detail modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleModalAdd}
      />
    </div>
  );
}
