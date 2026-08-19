import { useEffect, useState } from 'react';
import { Plus, Phone, Bike } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Courier, CommissionType } from '@/types';

export function AdminCouriersPage() {
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plate, setPlate] = useState('');
  const [commissionType, setCommissionType] = useState<CommissionType>('per_delivery');
  const [commissionValue, setCommissionValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from('couriers').select('*').order('created_at', { ascending: false });
    setCouriers((data as Courier[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const value = Number(commissionValue.replace(',', '.'));
    if (!name.trim() || !phone.trim() || !value) {
      setError('Preencha nome, telefone e valor da comissão.');
      return;
    }

    setSaving(true);
    const { error: insertError } = await supabase.from('couriers').insert({
      full_name: name.trim(),
      phone: phone.trim(),
      vehicle_plate: plate.trim() || null,
      commission_type: commissionType,
      commission_value: value,
    });
    setSaving(false);

    if (insertError) {
      setError('Erro ao cadastrar motoboy.');
      return;
    }

    setName('');
    setPhone('');
    setPlate('');
    setCommissionValue('');
    setCommissionType('per_delivery');
    setShowForm(false);
    load();
  };

  const toggleActive = async (courier: Courier) => {
    await supabase.from('couriers').update({ is_active: !courier.is_active }).eq('id', courier.id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-dark-900">Motoboys</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1.5 bg-dark-900 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-dark-800"
        >
          <Plus className="w-3.5 h-3.5" />
          Novo motoboy
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-dark-100 p-4 mb-6 space-y-3">
          {error && <div className="text-xs text-error-600">{error}</div>}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome completo"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Telefone / WhatsApp"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <input
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="Placa da moto (opcional)"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCommissionType('per_delivery')}
              className={`flex-1 text-xs font-medium py-2 rounded-lg border ${
                commissionType === 'per_delivery' ? 'bg-dark-900 text-white border-dark-900' : 'border-dark-200 text-dark-700'
              }`}
            >
              Por entrega (R$)
            </button>
            <button
              type="button"
              onClick={() => setCommissionType('percentage')}
              className={`flex-1 text-xs font-medium py-2 rounded-lg border ${
                commissionType === 'percentage' ? 'bg-dark-900 text-white border-dark-900' : 'border-dark-200 text-dark-700'
              }`}
            >
              % do pedido
            </button>
          </div>
          <input
            value={commissionValue}
            onChange={(e) => setCommissionValue(e.target.value)}
            placeholder={commissionType === 'per_delivery' ? 'Valor por entrega (ex: 7,00)' : 'Percentual (ex: 10)'}
            inputMode="decimal"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-dark-900 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Cadastrar motoboy'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-sm text-dark-700">Carregando...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {couriers.length === 0 && <div className="text-sm text-dark-700">Nenhum motoboy cadastrado ainda.</div>}
          {couriers.map((c) => (
            <div key={c.id} className="bg-white rounded-xl border border-dark-100 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-dark-900 text-white flex items-center justify-center">
                    <Bike className="w-4 h-4" />
                  </div>
                  <span className="font-medium text-dark-900 text-sm">{c.full_name}</span>
                </div>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    c.is_active ? 'bg-success-100 text-success-700' : 'bg-dark-100 text-dark-700'
                  }`}
                >
                  {c.is_active ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              <div className="text-xs text-dark-700 flex items-center gap-1.5 mb-1">
                <Phone className="w-3 h-3" /> {c.phone}
              </div>
              {c.vehicle_plate && <div className="text-xs text-dark-700 mb-1">Placa: {c.vehicle_plate}</div>}
              <div className="text-xs text-dark-700 mb-3">
                Comissão:{' '}
                {c.commission_type === 'per_delivery'
                  ? `R$ ${Number(c.commission_value).toFixed(2)} por entrega`
                  : `${Number(c.commission_value)}% do pedido`}
              </div>
              <button
                onClick={() => toggleActive(c)}
                className="text-xs font-medium text-primary-600 hover:underline"
              >
                {c.is_active ? 'Desativar' : 'Reativar'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
