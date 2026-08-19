import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ChevronRight, RotateCcw, MapPin, Plus, LogOut, User as UserIcon, Phone, Mail, Home as HomeIcon, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { getUserOrders } from '@/services/orderService';
import { formatCurrency, formatShortDate } from '@/utils/format';
import { EmptyState, ErrorState } from '@/components/EmptyState';
import type { Address, Order, OrderStatus } from '@/types';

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

export function MyAccountPage() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([loadOrders(), loadAddresses()]).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? '');
  }, [profile]);

  const loadOrders = async () => {
    if (!user) return;
    const { orders: o, error: e } = await getUserOrders(user.id);
    if (e) setError(e);
    else setOrders(o);
  };

  const loadAddresses = async () => {
    if (!user) return;
    const { data } = await supabase.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false });
    setAddresses((data ?? []) as Address[]);
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    await supabase.from('profiles').update({ full_name: fullName, phone, updated_at: new Date().toISOString() }).eq('id', user.id);
    await refreshProfile();
    setEditing(false);
    setSaving(false);
  };

  const handleSetDefault = async (addrId: string) => {
    if (!user) return;
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id);
    await supabase.from('addresses').update({ is_default: true }).eq('id', addrId);
    loadAddresses();
  };

  const handleDeleteAddress = async (addrId: string) => {
    await supabase.from('addresses').delete().eq('id', addrId);
    loadAddresses();
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        <EmptyState
          icon={<UserIcon size={32} />}
          title="Você não está logado"
          description="Faça login para acessar sua conta e pedidos."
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

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <h1 className="font-display font-extrabold text-2xl text-dark-900">Minha conta</h1>

      {error && <ErrorState message={error} />}

      {/* Profile card */}
      <div className="card p-5">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-14 w-14 rounded-full bg-primary-600 flex items-center justify-center text-white font-display font-bold text-xl">
            {(profile?.full_name?.[0] ?? user.email?.[0] ?? '?').toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="font-display font-bold text-lg text-dark-900">
              {profile?.full_name ?? 'Sem nome'}
            </h2>
            <p className="text-sm text-dark-200">{user.email}</p>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="btn-ghost text-sm"
          >
            {editing ? 'Cancelar' : 'Editar'}
          </button>
        </div>

        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-semibold text-dark-700 mb-1">Nome completo</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-dark-700 mb-1">Telefone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
              />
            </div>
            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="btn-primary text-sm"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        ) : (
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-dark-700">
              <Mail size={16} className="text-dark-200" />
              {user.email}
            </div>
            {profile?.phone && (
              <div className="flex items-center gap-2 text-dark-700">
                <Phone size={16} className="text-dark-200" />
                {profile.phone}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Addresses */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg text-dark-900">Endereços</h2>
          <Link to="/checkout" className="text-sm text-primary-600 font-semibold hover:underline">
            Adicionar
          </Link>
        </div>
        {addresses.length === 0 ? (
          <p className="text-sm text-dark-200">Nenhum endereço cadastrado.</p>
        ) : (
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div key={addr.id} className="flex items-start gap-3 p-3 rounded-xl bg-dark-50">
                <MapPin size={18} className="text-primary-600 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-dark-900 text-sm">{addr.label}</span>
                    {addr.is_default && (
                      <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">Padrão</span>
                    )}
                  </div>
                  <p className="text-sm text-dark-700">
                    {addr.street}, {addr.number}
                    {addr.complement && `, ${addr.complement}`}
                  </p>
                  <p className="text-xs text-dark-200">{addr.neighborhood}, {addr.city}/{addr.state}</p>
                  <div className="flex gap-3 mt-1.5">
                    {!addr.is_default && (
                      <button
                        onClick={() => handleSetDefault(addr.id)}
                        className="text-xs text-primary-600 font-semibold hover:underline"
                      >
                        Definir como padrão
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-xs text-error-600 font-semibold hover:underline"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent orders */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg text-dark-900">Pedidos recentes</h2>
          <Link to="/meus-pedidos" className="text-sm text-primary-600 font-semibold hover:underline flex items-center gap-1">
            Ver todos <ChevronRight size={16} />
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-dark-200">Nenhum pedido ainda.</p>
        ) : (
          <div className="space-y-2">
            {orders.slice(0, 3).map((o) => (
              <Link
                key={o.id}
                to={`/pedido/${o.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-dark-50 transition-colors"
              >
                <div>
                  <span className="font-semibold text-dark-900 text-sm">#{o.order_number}</span>
                  <span className="text-sm text-dark-200 ml-2">{formatShortDate(o.created_at)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[o.status]}`}>
                    {STATUS_LABELS[o.status]}
                  </span>
                  <span className="font-semibold text-dark-900 text-sm">{formatCurrency(o.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={signOut}
        className="w-full flex items-center justify-center gap-2 text-error-600 font-semibold py-3 hover:bg-error-50 rounded-xl transition-colors"
      >
        <LogOut size={18} />
        Sair da conta
      </button>
    </div>
  );
}
