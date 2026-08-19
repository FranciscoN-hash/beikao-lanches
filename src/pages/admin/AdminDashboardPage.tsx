import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, DollarSign, TrendingUp, AlertTriangle, Bike } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatCurrency } from '@/utils/format';
import type { Order, StockItem } from '@/types';

interface Kpis {
  ordersToday: number;
  revenueToday: number;
  avgTicket: number;
  preparing: number;
}

export function AdminDashboardPage() {
  const [kpis, setKpis] = useState<Kpis>({ ordersToday: 0, revenueToday: 0, avgTicket: 0, preparing: 0 });
  const [lowStock, setLowStock] = useState<StockItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [{ data: todayOrders }, { data: preparing }, { data: recent }, { data: stock }] = await Promise.all([
      supabase.from('orders').select('*').gte('created_at', startOfDay.toISOString()),
      supabase.from('orders').select('id').eq('status', 'preparing'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(6),
      supabase.from('stock_items').select('*').eq('is_active', true),
    ]);

    const orders = (todayOrders as Order[]) || [];
    const paidOrders = orders.filter((o) => o.payment_status === 'paid');
    const revenue = paidOrders.reduce((sum, o) => sum + Number(o.total), 0);

    setKpis({
      ordersToday: orders.length,
      revenueToday: revenue,
      avgTicket: paidOrders.length ? revenue / paidOrders.length : 0,
      preparing: preparing?.length || 0,
    });

    setRecentOrders((recent as Order[]) || []);
    setLowStock(((stock as StockItem[]) || []).filter((s) => Number(s.current_quantity) <= Number(s.min_quantity)));
    setLoading(false);
  };

  useEffect(() => {
    load();

    const channel = supabase
      .channel('admin-dashboard-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return <div className="text-dark-700 text-sm">Carregando dashboard...</div>;
  }

  const cards = [
    { label: 'Pedidos hoje', value: kpis.ordersToday, icon: ShoppingBag, color: 'text-primary-600' },
    { label: 'Faturamento hoje', value: formatCurrency(kpis.revenueToday), icon: DollarSign, color: 'text-success-600' },
    { label: 'Ticket médio', value: formatCurrency(kpis.avgTicket), icon: TrendingUp, color: 'text-secondary-600' },
    { label: 'Em preparo agora', value: kpis.preparing, icon: Bike, color: 'text-accent-600' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-dark-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-dark-100 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wide text-dark-700">{c.label}</span>
              <c.icon className={`w-4 h-4 ${c.color}`} />
            </div>
            <div className="text-2xl font-bold text-dark-900">{c.value}</div>
          </div>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div className="bg-warning-50 border border-warning-500/30 rounded-xl p-4 mb-8">
          <div className="flex items-center gap-2 mb-2 text-warning-600 font-semibold text-sm">
            <AlertTriangle className="w-4 h-4" />
            {lowStock.length} insumo(s) com estoque baixo
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((item) => (
              <span key={item.id} className="text-xs bg-white border border-warning-500/30 rounded-full px-3 py-1 text-dark-900">
                {item.name}: {item.current_quantity} {item.unit}
              </span>
            ))}
          </div>
          <Link to="/admin/estoque" className="text-xs text-primary-600 font-medium hover:underline mt-2 inline-block">
            Ver estoque →
          </Link>
        </div>
      )}

      <div className="bg-white rounded-xl border border-dark-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-dark-100 flex items-center justify-between">
          <h2 className="font-semibold text-dark-900 text-sm">Últimos pedidos</h2>
          <Link to="/admin/pedidos" className="text-xs text-primary-600 font-medium hover:underline">
            Ver todos →
          </Link>
        </div>
        <div className="divide-y divide-dark-100">
          {recentOrders.length === 0 && (
            <div className="p-4 text-sm text-dark-700">Nenhum pedido ainda.</div>
          )}
          {recentOrders.map((o) => (
            <div key={o.id} className="px-4 py-3 flex items-center justify-between text-sm">
              <span className="font-medium text-dark-900">#{o.order_number}</span>
              <span className="text-dark-700">{o.status}</span>
              <span className="font-semibold text-dark-900">{formatCurrency(Number(o.total))}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
