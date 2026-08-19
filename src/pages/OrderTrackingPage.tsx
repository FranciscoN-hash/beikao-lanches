import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Check, Clock, Package, Bike, Home, Receipt, ChefHat, PartyPopper, ArrowRight, Loader2, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getOrderWithDetails } from '@/services/orderService';
import { PAYMENT_LABELS, PAYMENT_STATUS_LABELS } from '@/services/paymentService';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Order, OrderItem, OrderStatusHistory, OrderStatus } from '@/types';
import { ErrorState } from '@/components/EmptyState';

const STATUS_STEPS: { status: OrderStatus; label: string; icon: typeof Check; description: string }[] = [
  { status: 'pending', label: 'Pedido recebido', icon: Receipt, description: 'Seu pedido foi recebido pelo Beikão.' },
  { status: 'preparing', label: 'Em preparação', icon: ChefHat, description: 'A cozinha está preparando seu pedido.' },
  { status: 'ready', label: 'Pedido pronto', icon: Package, description: 'Aguardando retirada ou entrega.' },
  { status: 'delivering', label: 'Saiu para entrega', icon: Bike, description: 'O pedido está a caminho.' },
  { status: 'delivered', label: 'Entregue', icon: Home, description: 'Pedido entregue com sucesso!' },
];

export function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const justConfirmed = searchParams.get('confirmed') === 'true';

  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [history, setHistory] = useState<OrderStatusHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      setLoading(true);
      const { order: o, items: it, history: h, error: e } = await getOrderWithDetails(id);
      if (e || !o) {
        setError(e ?? 'Pedido não encontrado');
        setLoading(false);
        return;
      }
      setOrder(o);
      setItems(it as OrderItem[]);
      setHistory(h);
      setLoading(false);
    };

    load();

    // Realtime subscription
    const channel = supabase
      .channel(`order-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` },
        (payload) => {
          setOrder(payload.new as Order);
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'order_status_history', filter: `order_id=eq.${id}` },
        (payload) => {
          setHistory((prev) => [...prev, payload.new as OrderStatusHistory]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-center min-h-[50vh]">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        <ErrorState message={error ?? 'Pedido não encontrado'} />
        <div className="text-center mt-4">
          <Link to="/meus-pedidos" className="text-primary-600 font-semibold hover:underline">
            Ver meus pedidos
          </Link>
        </div>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.status === order.status);
  const isCancelled = order.status === 'cancelled';
  const canCancel = order.status === 'pending' || order.status === 'preparing';

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', order.id);

    if (!updateError) {
      await supabase.from('order_status_history').insert({ order_id: order.id, status: 'cancelled' });
      setOrder({ ...order, status: 'cancelled' });
    }
    setCancelling(false);
    setShowConfirm(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
      {/* Confirmation banner */}
      {justConfirmed && (
        <div className="bg-gradient-to-br from-success-500 to-success-700 rounded-2xl p-6 text-white text-center mb-6 animate-bounce-in">
          <PartyPopper size={40} className="mx-auto mb-3" />
          <h1 className="font-display font-extrabold text-2xl">Pedido realizado!</h1>
          <p className="text-success-50 mt-1">Seu pedido foi recebido pelo Beikão Lanches.</p>
        </div>
      )}

      {/* Order header */}
      <div className="card p-5 mb-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display font-extrabold text-xl text-dark-900">Pedido #{order.order_number}</h1>
            <p className="text-sm text-dark-200 mt-0.5">{formatDate(order.created_at)}</p>
          </div>
          <span
            className={`px-3 py-1.5 rounded-full text-sm font-bold ${
              isCancelled
                ? 'bg-error-100 text-error-700'
                : 'bg-primary-50 text-primary-700'
            }`}
          >
            {isCancelled ? 'Cancelado' : STATUS_STEPS[currentStepIndex]?.label}
          </span>
        </div>
        {order.estimated_time && (
          <div className="flex items-center gap-2 mt-3 text-sm text-dark-700">
            <Clock size={16} />
            Tempo estimado: {order.estimated_time}
          </div>
        )}

        {canCancel && !showConfirm && (
          <button
            onClick={() => setShowConfirm(true)}
            className="mt-4 w-full flex items-center justify-center gap-2 text-sm font-semibold text-error-600 border border-error-200 rounded-xl py-2.5 hover:bg-error-50 transition-colors"
          >
            <XCircle size={16} />
            Cancelar pedido
          </button>
        )}

        {canCancel && showConfirm && (
          <div className="mt-4 bg-error-50 border border-error-200 rounded-xl p-4">
            <p className="text-sm text-dark-900 font-medium mb-1">Tem certeza que deseja cancelar?</p>
            <p className="text-xs text-dark-700 mb-3">
              Essa ação não pode ser desfeita. Se o pagamento já foi feito, entre em contato pelo botão "Falar com o
              Beikão" para tratar o reembolso.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="flex-1 bg-error-600 text-white text-sm font-semibold rounded-lg py-2 disabled:opacity-50"
              >
                {cancelling ? 'Cancelando...' : 'Sim, cancelar'}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                disabled={cancelling}
                className="flex-1 border border-dark-200 text-dark-700 text-sm font-semibold rounded-lg py-2"
              >
                Voltar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Timeline */}
      {!isCancelled && (
        <div className="card p-5 mb-5">
          <h2 className="font-display font-bold text-lg text-dark-900 mb-5">Status do pedido</h2>
          <div className="space-y-0">
            {STATUS_STEPS.map((s, i) => {
              const isComplete = i < currentStepIndex;
              const isCurrent = i === currentStepIndex;
              const isPending = i > currentStepIndex;
              const Icon = s.icon;
              const histEntry = history.find((h) => h.status === s.status);

              return (
                <div key={s.status} className="flex gap-4">
                  {/* Line + circle */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        isComplete
                          ? 'bg-success-500 text-white'
                          : isCurrent
                            ? 'bg-primary-600 text-white animate-pulse-slow'
                            : 'bg-dark-100 text-dark-200'
                      }`}
                    >
                      {isComplete ? <Check size={18} strokeWidth={3} /> : <Icon size={18} />}
                    </div>
                    {i < STATUS_STEPS.length - 1 && (
                      <div className={`w-0.5 h-12 ${isComplete ? 'bg-success-500' : 'bg-dark-100'}`} />
                    )}
                  </div>

                  {/* Content */}
                  <div className={`pt-1.5 ${i === STATUS_STEPS.length - 1 ? 'pb-0' : 'pb-3'}`}>
                    <h3
                      className={`font-semibold ${
                        isPending ? 'text-dark-200' : 'text-dark-900'
                      }`}
                    >
                      {s.label}
                    </h3>
                    <p className={`text-sm ${isPending ? 'text-dark-200' : 'text-dark-700'}`}>
                      {s.description}
                    </p>
                    {histEntry && (
                      <p className="text-xs text-dark-200 mt-1">{formatDate(histEntry.created_at)}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="card p-5 mb-5 text-center">
          <p className="text-dark-700">Este pedido foi cancelado.</p>
        </div>
      )}

      {/* Order items */}
      <div className="card p-5 mb-5">
        <h2 className="font-display font-bold text-lg text-dark-900 mb-3">Itens do pedido</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex gap-3 text-sm">
              <div className="h-14 w-14 rounded-lg overflow-hidden bg-dark-100 shrink-0">
                {item.product_image && (
                  <img src={item.product_image} alt={item.product_name} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex justify-between">
                  <span className="font-medium text-dark-900">{item.quantity}x {item.product_name}</span>
                  <span className="font-semibold text-dark-900">{formatCurrency(item.unit_price * item.quantity)}</span>
                </div>
                {item.order_item_addons && item.order_item_addons.length > 0 && (
                  <p className="text-xs text-dark-200 mt-0.5">
                    {item.order_item_addons.map((a) => `+${a.quantity}x ${a.addon_name}`).join(', ')}
                  </p>
                )}
                {item.removed_ingredients && item.removed_ingredients.length > 0 && (
                  <p className="text-xs text-error-600">Sem: {item.removed_ingredients.join(', ')}</p>
                )}
                {item.notes && <p className="text-xs text-dark-200 italic mt-0.5">"{item.notes}"</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-dark-100 mt-4 pt-3 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-dark-700">Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
          {order.discount > 0 && (
            <div className="flex justify-between text-success-600"><span>Desconto</span><span>-{formatCurrency(order.discount)}</span></div>
          )}
          <div className="flex justify-between"><span className="text-dark-700">Entrega</span><span>{order.delivery_fee === 0 ? 'Grátis' : formatCurrency(order.delivery_fee)}</span></div>
          <div className="flex justify-between font-display font-bold text-lg text-primary-600 pt-1">
            <span>Total</span><span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Payment + delivery info */}
      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        <div className="card p-4">
          <h3 className="font-semibold text-dark-900 text-sm mb-2">Pagamento</h3>
          <p className="text-sm text-dark-700">{PAYMENT_LABELS[order.payment_method]}</p>
          <p className="text-xs text-dark-200 mt-0.5">Status: {PAYMENT_STATUS_LABELS[order.payment_status]}</p>
          {order.troco_for && (
            <p className="text-xs text-dark-200 mt-0.5">Troco para: {formatCurrency(order.troco_for)}</p>
          )}
        </div>
        <div className="card p-4">
          <h3 className="font-semibold text-dark-900 text-sm mb-2">
            {order.fulfillment_type === 'delivery' ? 'Entrega' : 'Retirada'}
          </h3>
          {order.address_snapshot && order.fulfillment_type === 'delivery' ? (
            <p className="text-sm text-dark-700">
              {order.address_snapshot.street}, {order.address_snapshot.number}
              {order.address_snapshot.complement && `, ${order.address_snapshot.complement}`}
            </p>
          ) : (
            <p className="text-sm text-dark-700">Retirar no local</p>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Link to="/meus-pedidos" className="btn-secondary flex-1 text-center">
          Meus pedidos
        </Link>
        <Link to="/" className="btn-primary flex-1 flex items-center justify-center gap-2">
          Fazer novo pedido
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}