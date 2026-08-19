import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ChevronRight, RotateCcw, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getUserOrders } from '@/services/orderService';
import { formatCurrency, formatShortDate } from '@/utils/format';
import { EmptyState, ErrorState } from '@/components/EmptyState';
import type { Order, OrderStatus } from '@/types';

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Recebido',
  preparing: 'Em preparação',
  ready: 'Pronto',
  delivering: 'A caminho',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-primary-50 text-primary-700',
  preparing: 'bg-accent-100 text-accent-700',
  ready: 'bg-warning-100 text-warning-600',
  delivering: 'bg-secondary-100 text-secondary-700',
  delivered: 'bg-success-100 text-success-700',
  cancelled: 'bg-error-100 text-error-700',
};

export function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    getUserOrders(user.id).then(({ orders: o, error: e }) => {
      if (e) setError(e);
      else setOrders(o);
      setLoading(false);
    });
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        <EmptyState
          icon={<ClipboardList size={32} />}
          title="Faça login para ver seus pedidos"
          actionLabel="Entrar"
          actionTo="/login"
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-center min-h-[40vh]">
        <Loader2 size={28} className="animate-spin text-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        <ErrorState message={error} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
      <h1 className="font-display font-extrabold text-2xl text-dark-900 mb-6">Meus pedidos</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={36} />}
          title="Nenhum pedido ainda"
          description="Quando você fizer seu primeiro pedido, ele aparecerá aqui."
          actionLabel="Ver cardápio"
          actionTo="/"
        />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="card p-4 flex items-center justify-between hover:shadow-md transition-shadow">
              <Link to={`/pedido/${o.id}`} className="flex-1 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-dark-50 flex items-center justify-center font-display font-bold text-dark-700">
                  #{o.order_number}
                </div>
                <div>
                  <p className="font-semibold text-dark-900">{formatShortDate(o.created_at)}</p>
                  <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium mt-1 ${STATUS_COLORS[o.status]}`}>
                    {STATUS_LABELS[o.status]}
                  </span>
                </div>
              </Link>
              <div className="flex items-center gap-3">
                <span className="font-display font-bold text-dark-900">{formatCurrency(o.total)}</span>
                <Link
                  to={`/pedido/${o.id}`}
                  className="text-dark-200 hover:text-primary-600 transition-colors"
                  aria-label="Ver pedido"
                >
                  <ChevronRight size={20} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
