import { Link } from 'react-router-dom';
import { Plus, Flame, Tag as TagIcon } from 'lucide-react';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
  onClick: (product: Product) => void;
}

export function ProductCard({ product, onAdd, onClick }: ProductCardProps) {
  const discount = product.old_price
    ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
    : 0;

  return (
    <article
      className="card overflow-hidden group cursor-pointer flex flex-col transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
      onClick={() => onClick(product)}
    >
      <div className="relative h-40 sm:h-44 overflow-hidden bg-dark-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <Flame size={40} className="text-dark-200" />
          </div>
        )}
        {product.is_promotion && discount > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-primary-600 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
            <TagIcon size={12} />
            -{discount}%
          </div>
        )}
        {!product.is_available && (
          <div className="absolute inset-0 bg-dark-900/60 flex items-center justify-center">
            <span className="text-white font-bold text-sm bg-dark-900/80 px-3 py-1.5 rounded-lg">INDISPONÍVEL</span>
          </div>
        )}
        {product.is_featured && (
          <div className="absolute top-2.5 right-2.5 bg-accent-400 text-dark-900 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
            <Flame size={12} />
            Destaque
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-display font-bold text-base text-dark-900 leading-tight line-clamp-1">{product.name}</h3>
        <p className="text-sm text-dark-700 mt-1.5 line-clamp-2 leading-snug flex-1">{product.description}</p>

        <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-dark-50">
          <div className="flex flex-col">
            {product.old_price && (
              <span className="text-xs text-dark-200 line-through">{formatCurrency(product.old_price)}</span>
            )}
            <span className="font-display font-bold text-lg text-primary-600">{formatCurrency(product.price)}</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (product.is_available) onAdd(product);
            }}
            disabled={!product.is_available}
            className="inline-flex items-center gap-1.5 bg-primary-600 text-white text-sm font-semibold rounded-xl px-3.5 py-2.5 transition-all duration-200 hover:bg-primary-700 active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            aria-label={`Adicionar ${product.name}`}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        </div>
      </div>
    </article>
  );
}
