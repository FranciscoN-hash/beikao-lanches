import { useEffect, useState } from 'react';
import { Bike, Banknote, CreditCard } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Order, OrderStatus, Courier, OrderDelivery } from '@/types';

const STATUS_FLOW: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'preparing', label: 'Em preparo' },
  { value: 'ready', label: 'Pronto' },
  { value: 'delivering', label: 'Saiu p/ entrega' },
  { value: 'delivered', label: 'Entregue' },
  { value: 'cancelled', label: 'Cancelado' },
];

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'bg-dark-100 text-dark-900',
  preparing: 'bg-accent-100 text-accent-700',
  ready: 'bg-secondary-100 text-secondary-700',
  delivering: 'bg-primary-100 text-primary-700',
  delivered: 'bg-success-100 text-success-700',
  cancelled: 'bg-error-100 text-error-700',
};

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [deliveries, setDeliveries] = useState<Record<string, OrderDelivery>>({});

  const load = async () => {
    const [{ data: ordersData }, { data: couriersData }, { data: deliveriesData }] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('couriers').select('*').eq('is_active', true).order('full_name'),
      supabase.from('order_deliveries').select('*'),
    ]);
    setOrders((ordersData as Order[]) || []);
    setCouriers((couriersData as Courier[]) || []);
    const map: Record<string, OrderDelivery> = {};
    ((deliveriesData as OrderDelivery[]) || []).forEach((d) => {
      map[d.order_id] = d;
    });
    setDeliveries(map);
    setLoading(false);
  };

  const assignCourier = async (order: Order, courierId: string) => {
    if (!courierId) return;
    await supabase
      .from('order_deliveries')
      .upsert(
        { order_id: order.id, courier_id: courierId, status: 'assigned' },
        { onConflict: 'order_id' }
      );
    load();
  };

  const markDelivered = async (order: Order) => {
    const delivery = deliveries[order.id];
    if (!delivery) return;
    const courier = couriers.find((c) => c.id === delivery.courier_id);
    const commission = courier
      ? courier.commission_type === 'per_delivery'
        ? Number(courier.commission_value)
        : (Number(order.total) * Number(courier.commission_value)) / 100
      : null;

    await supabase
      .from('order_deliveries')
      .update({ status: 'delivered', delivered_at: new Date().toISOString(), commission_amount: commission })
      .eq('order_id', order.id);
    load();
  };

  const registerManualPayment = async (order: Order, method: 'cash' | 'credit' | 'debit') => {
    await supabase.from('orders').update({ payment_status: 'paid', payment_method: method }).eq('id', order.id);
    load();
  };

  useEffect(() => {
    load();

    const channel = supabase
      .channel('admin-orders-list')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (!error) {
      await supabase.from('order_status_history').insert({ order_id: orderId, status });
    }
    setUpdatingId(null);
  };

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <h1 className="text-2xl font-bold text-dark-900 mb-4">Pedidos</h1>

      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => setFilter('all')}
          className={`text-xs font-medium px-3 py-1.5 rounded-full border ${
            filter === 'all' ? 'bg-dark-900 text-white border-dark-900' : 'border-dark-200 text-dark-700'
          }`}
        >
          Todos
        </button>
        {STATUS_FLOW.map((s) => (
          <button
            key={s.value}
            onClick={() => setFilter(s.value)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border ${
              filter === s.value ? 'bg-dark-900 text-white border-dark-900' : 'border-dark-200 text-dark-700'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-sm text-dark-700">Carregando pedidos...</div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 && <div className="text-sm text-dark-700">Nenhum pedido encontrado.</div>}
          {filtered.map((order) => (
            <div key={order.id} className="bg-white border border-dark-100 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <span className="font-semibold text-dark-900">Pedido #{order.order_number}</span>
                  <span className="text-xs text-dark-700 ml-2">{formatDate(order.created_at)}</span>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLOR[order.status]}`}>
                  {STATUS_FLOW.find((s) => s.value === order.status)?.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="text-dark-700">
                  {order.fulfillment_type === 'delivery' ? 'Entrega' : 'Retirada'} ·{' '}
                  {order.payment_method.toUpperCase()} ·{' '}
                  <span className={order.payment_status === 'paid' ? 'text-success-600 font-medium' : 'text-warning-600'}>
                    {order.payment_status === 'paid' ? 'Pago' : 'Pendente'}
                  </span>
                </div>
                <div className="font-semibold text-dark-900">{formatCurrency(Number(order.total))}</div>
              </div>

              {order.payment_status !== 'paid' && order.status !== 'cancelled' && (
                <div className="mt-3 pt-3 border-t border-dark-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-dark-700">Registrar pagamento na entrega:</span>
                  <button
                    onClick={() => registerManualPayment(order, 'cash')}
                    className="text-xs font-medium px-2.5 py-1 rounded-md border border-dark-200 text-dark-700 hover:bg-dark-50 flex items-center gap-1"
                  >
                    <Banknote className="w-3.5 h-3.5" /> Dinheiro
                  </button>
                  <button
                    onClick={() => registerManualPayment(order, 'credit')}
                    className="text-xs font-medium px-2.5 py-1 rounded-md border border-dark-200 text-dark-700 hover:bg-dark-50 flex items-center gap-1"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Cartão
                  </button>
                </div>
              )}

              {order.fulfillment_type === 'delivery' && (
                <div className="mt-3 pt-3 border-t border-dark-100 flex flex-wrap items-center gap-2">
                  <Bike className="w-3.5 h-3.5 text-dark-700 shrink-0" />
                  {deliveries[order.id]?.courier_id ? (
                    <>
                      <span className="text-xs text-dark-900 font-medium">
                        {couriers.find((c) => c.id === deliveries[order.id].courier_id)?.full_name ||
                          'Motoboy atribuído'}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 font-medium">
                        {deliveries[order.id].status === 'delivered' ? 'Entregue' : 'Em rota'}
                      </span>
                      {deliveries[order.id].status !== 'delivered' && (
                        <button
                          onClick={() => markDelivered(order)}
                          className="text-xs font-medium text-success-600 hover:underline"
                        >
                          Marcar como entregue
                        </button>
                      )}
                    </>
                  ) : (
                    <select
                      defaultValue=""
                      onChange={(e) => assignCourier(order, e.target.value)}
                      className="text-xs border border-dark-200 rounded-md px-2 py-1"
                    >
                      <option value="" disabled>
                        Atribuir motoboy...
                      </option>
                      {couriers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.full_name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {STATUS_FLOW.map((s) => (
                  <button
                    key={s.value}
                    disabled={updatingId === order.id || order.status === s.value}
                    onClick={() => updateStatus(order.id, s.value)}
                    className={`text-xs px-2.5 py-1 rounded-md border transition-colors disabled:opacity-40 ${
                      order.status === s.value
                        ? 'border-dark-900 bg-dark-900 text-white'
                        : 'border-dark-200 text-dark-700 hover:bg-dark-50'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}