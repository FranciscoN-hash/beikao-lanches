import { useEffect, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, Scale } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency, formatDate } from '@/utils/format';
import type { FinancialTransaction } from '@/types';

export function AdminFinancePage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from('financial_transactions')
      .select('*')
      .gte('created_at', startOfMonth.toISOString())
      .order('created_at', { ascending: false });

    setTransactions((data as FinancialTransaction[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();

    const channel = supabase
      .channel('admin-finance-transactions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'financial_transactions' }, () => load())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const balance = income - expense;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const value = Number(amount.replace(',', '.'));
    if (!category.trim() || !value || value <= 0) {
      setError('Preencha categoria e um valor válido.');
      return;
    }

    setSaving(true);
    const { error: insertError } = await supabase.from('financial_transactions').insert({
      type,
      category: category.trim(),
      description: description.trim() || null,
      amount: value,
      created_by: user?.id ?? null,
    });
    setSaving(false);

    if (insertError) {
      setError('Erro ao salvar lançamento.');
      return;
    }

    setCategory('');
    setDescription('');
    setAmount('');
    setType('expense');
    setShowForm(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-dark-900">Financeiro</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1.5 bg-dark-900 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-dark-800"
        >
          <Plus className="w-3.5 h-3.5" />
          Novo lançamento
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-dark-100 p-4">
          <div className="flex items-center justify-between text-dark-700 text-xs uppercase mb-2">
            Entradas (mês)
            <TrendingUp className="w-4 h-4 text-success-600" />
          </div>
          <div className="text-xl font-bold text-success-600">{formatCurrency(income)}</div>
        </div>
        <div className="bg-white rounded-xl border border-dark-100 p-4">
          <div className="flex items-center justify-between text-dark-700 text-xs uppercase mb-2">
            Saídas (mês)
            <TrendingDown className="w-4 h-4 text-error-600" />
          </div>
          <div className="text-xl font-bold text-error-600">{formatCurrency(expense)}</div>
        </div>
        <div className="bg-white rounded-xl border border-dark-100 p-4">
          <div className="flex items-center justify-between text-dark-700 text-xs uppercase mb-2">
            Saldo (mês)
            <Scale className="w-4 h-4 text-dark-900" />
          </div>
          <div className="text-xl font-bold text-dark-900">{formatCurrency(balance)}</div>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-dark-100 p-4 mb-6 space-y-3">
          {error && <div className="text-xs text-error-600">{error}</div>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex-1 text-xs font-medium py-2 rounded-lg border ${
                type === 'expense' ? 'bg-error-600 text-white border-error-600' : 'border-dark-200 text-dark-700'
              }`}
            >
              Saída
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex-1 text-xs font-medium py-2 rounded-lg border ${
                type === 'income' ? 'bg-success-600 text-white border-success-600' : 'border-dark-200 text-dark-700'
              }`}
            >
              Entrada
            </button>
          </div>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categoria (ex: insumos, aluguel, embalagens)"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição (opcional)"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Valor (ex: 150,00)"
            inputMode="decimal"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-dark-900 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Salvar lançamento'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-dark-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-dark-100">
          <h2 className="font-semibold text-dark-900 text-sm">Lançamentos do mês</h2>
        </div>
        {loading ? (
          <div className="p-4 text-sm text-dark-700">Carregando...</div>
        ) : (
          <div className="divide-y divide-dark-100">
            {transactions.length === 0 && <div className="p-4 text-sm text-dark-700">Nenhum lançamento neste mês.</div>}
            {transactions.map((t) => (
              <div key={t.id} className="px-4 py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-dark-900">{t.category}</div>
                  <div className="text-xs text-dark-700">
                    {t.description || (t.order_id ? 'Venda automática' : '—')} · {formatDate(t.created_at)}
                  </div>
                </div>
                <span className={`font-semibold ${t.type === 'income' ? 'text-success-600' : 'text-error-600'}`}>
                  {t.type === 'income' ? '+' : '-'} {formatCurrency(Number(t.amount))}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}