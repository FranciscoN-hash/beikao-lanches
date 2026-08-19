import { useEffect, useState } from 'react';
import { Plus, AlertTriangle, ArrowDownCircle, ArrowUpCircle, ChefHat, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { StockItem, StockUnit, StockMovementType, ProductRecipeItem, Product } from '@/types';

const UNITS: StockUnit[] = ['un', 'kg', 'g', 'l', 'ml'];

export function AdminStockPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showItemForm, setShowItemForm] = useState(false);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState<StockUnit>('un');
  const [minQuantity, setMinQuantity] = useState('');
  const [costPerUnit, setCostPerUnit] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [movementItemId, setMovementItemId] = useState<string | null>(null);
  const [movementType, setMovementType] = useState<StockMovementType>('in');
  const [movementQty, setMovementQty] = useState('');
  const [movementReason, setMovementReason] = useState('');

  // Ficha técnica (receita)
  const [products, setProducts] = useState<Product[]>([]);
  const [recipeItems, setRecipeItems] = useState<ProductRecipeItem[]>([]);
  const [recipeProductId, setRecipeProductId] = useState('');
  const [recipeStockItemId, setRecipeStockItemId] = useState('');
  const [recipeQty, setRecipeQty] = useState('');
  const [recipeSaving, setRecipeSaving] = useState(false);
  const [recipeError, setRecipeError] = useState<string | null>(null);

  const loadRecipes = async () => {
    const [{ data: productsData }, { data: recipeData }] = await Promise.all([
      supabase.from('products').select('*').eq('is_available', true).order('name'),
      supabase.from('product_recipe_items').select('*, stock_item:stock_items(*)'),
    ]);
    setProducts((productsData as Product[]) || []);
    setRecipeItems((recipeData as ProductRecipeItem[]) || []);
  };

  useEffect(() => {
    loadRecipes();
  }, []);

  const handleAddRecipeItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecipeError(null);

    const qty = Number(recipeQty.replace(',', '.'));
    if (!recipeProductId || !recipeStockItemId || !qty || qty <= 0) {
      setRecipeError('Selecione produto, insumo e uma quantidade válida.');
      return;
    }

    setRecipeSaving(true);
    const { error: insertError } = await supabase.from('product_recipe_items').upsert(
      { product_id: recipeProductId, stock_item_id: recipeStockItemId, quantity_per_unit: qty },
      { onConflict: 'product_id,stock_item_id' }
    );
    setRecipeSaving(false);

    if (insertError) {
      setRecipeError('Erro ao salvar item da ficha técnica.');
      return;
    }

    setRecipeStockItemId('');
    setRecipeQty('');
    loadRecipes();
  };

  const removeRecipeItem = async (id: string) => {
    await supabase.from('product_recipe_items').delete().eq('id', id);
    loadRecipes();
  };

  const recipeItemsForProduct = recipeItems.filter((r) => r.product_id === recipeProductId);

  const load = async () => {
    const { data } = await supabase.from('stock_items').select('*').order('name');
    setItems((data as StockItem[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Informe o nome do insumo.');
      return;
    }

    setSaving(true);
    const { error: insertError } = await supabase.from('stock_items').insert({
      name: name.trim(),
      unit,
      min_quantity: Number(minQuantity.replace(',', '.')) || 0,
      cost_per_unit: Number(costPerUnit.replace(',', '.')) || 0,
    });
    setSaving(false);

    if (insertError) {
      setError('Erro ao cadastrar insumo.');
      return;
    }

    setName('');
    setUnit('un');
    setMinQuantity('');
    setCostPerUnit('');
    setShowItemForm(false);
    load();
  };

  const handleMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movementItemId) return;

    const qty = Number(movementQty.replace(',', '.'));
    if (!qty || qty <= 0) return;

    await supabase.from('stock_movements').insert({
      stock_item_id: movementItemId,
      type: movementType,
      quantity: qty,
      reason: movementReason.trim() || null,
      created_by: user?.id ?? null,
    });

    setMovementItemId(null);
    setMovementQty('');
    setMovementReason('');
    setMovementType('in');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-dark-900">Estoque</h1>
        <button
          onClick={() => setShowItemForm((v) => !v)}
          className="flex items-center gap-1.5 bg-dark-900 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-dark-800"
        >
          <Plus className="w-3.5 h-3.5" />
          Novo insumo
        </button>
      </div>

      {showItemForm && (
        <form onSubmit={handleCreateItem} className="bg-white rounded-xl border border-dark-100 p-4 mb-6 space-y-3">
          {error && <div className="text-xs text-error-600">{error}</div>}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do insumo (ex: Pão de brioche)"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as StockUnit)}
              className="border border-dark-200 rounded-lg px-3 py-2 text-sm"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <input
              value={minQuantity}
              onChange={(e) => setMinQuantity(e.target.value)}
              placeholder="Estoque mínimo"
              inputMode="decimal"
              className="flex-1 border border-dark-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <input
            value={costPerUnit}
            onChange={(e) => setCostPerUnit(e.target.value)}
            placeholder="Custo por unidade (opcional)"
            inputMode="decimal"
            className="w-full border border-dark-200 rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-dark-900 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Cadastrar insumo'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-sm text-dark-700">Carregando...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.length === 0 && <div className="text-sm text-dark-700">Nenhum insumo cadastrado ainda.</div>}
          {items.map((item) => {
            const low = Number(item.current_quantity) <= Number(item.min_quantity);
            return (
              <div key={item.id} className="bg-white rounded-xl border border-dark-100 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-dark-900 text-sm">{item.name}</span>
                  {low && <AlertTriangle className="w-4 h-4 text-warning-600" />}
                </div>
                <div className={`text-lg font-bold mb-1 ${low ? 'text-warning-600' : 'text-dark-900'}`}>
                  {Number(item.current_quantity)} {item.unit}
                </div>
                <div className="text-xs text-dark-700 mb-3">Mínimo: {Number(item.min_quantity)} {item.unit}</div>

                {movementItemId === item.id ? (
                  <form onSubmit={handleMovement} className="space-y-2">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMovementType('in')}
                        className={`flex-1 text-xs py-1.5 rounded-md border flex items-center justify-center gap-1 ${
                          movementType === 'in' ? 'bg-success-600 text-white border-success-600' : 'border-dark-200 text-dark-700'
                        }`}
                      >
                        <ArrowUpCircle className="w-3 h-3" /> Entrada
                      </button>
                      <button
                        type="button"
                        onClick={() => setMovementType('out')}
                        className={`flex-1 text-xs py-1.5 rounded-md border flex items-center justify-center gap-1 ${
                          movementType === 'out' ? 'bg-error-600 text-white border-error-600' : 'border-dark-200 text-dark-700'
                        }`}
                      >
                        <ArrowDownCircle className="w-3 h-3" /> Saída
                      </button>
                    </div>
                    <input
                      value={movementQty}
                      onChange={(e) => setMovementQty(e.target.value)}
                      placeholder={`Quantidade (${item.unit})`}
                      inputMode="decimal"
                      className="w-full border border-dark-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <input
                      value={movementReason}
                      onChange={(e) => setMovementReason(e.target.value)}
                      placeholder="Motivo (opcional)"
                      className="w-full border border-dark-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex gap-1.5">
                      <button type="submit" className="flex-1 bg-dark-900 text-white text-xs font-medium py-1.5 rounded-md">
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setMovementItemId(null)}
                        className="flex-1 border border-dark-200 text-dark-700 text-xs font-medium py-1.5 rounded-md"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setMovementItemId(item.id)}
                    className="text-xs font-medium text-primary-600 hover:underline"
                  >
                    Registrar movimentação
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-white rounded-xl border border-dark-100 p-4 mt-8">
        <div className="flex items-center gap-2 mb-1">
          <ChefHat className="w-4 h-4 text-dark-900" />
          <h2 className="font-semibold text-dark-900 text-sm">Fichas técnicas dos produtos</h2>
        </div>
        <p className="text-xs text-dark-700 mb-4">
          Configure quanto de cada insumo um produto consome. Quando o pedido entrar em "Em preparo", o
          estoque é baixado automaticamente.
        </p>

        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <select
            value={recipeProductId}
            onChange={(e) => setRecipeProductId(e.target.value)}
            className="flex-1 border border-dark-200 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Selecione um produto...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {recipeProductId && (
          <>
            <div className="space-y-2 mb-3">
              {recipeItemsForProduct.length === 0 && (
                <div className="text-xs text-dark-700">Nenhum insumo vinculado a este produto ainda.</div>
              )}
              {recipeItemsForProduct.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-xs bg-dark-50 rounded-lg px-3 py-2">
                  <span className="text-dark-900">
                    {r.stock_item?.name} — {Number(r.quantity_per_unit)} {r.stock_item?.unit} por unidade vendida
                  </span>
                  <button onClick={() => removeRecipeItem(r.id)} className="text-error-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddRecipeItem} className="flex flex-col sm:flex-row gap-2">
              {recipeError && <div className="text-xs text-error-600 sm:hidden">{recipeError}</div>}
              <select
                value={recipeStockItemId}
                onChange={(e) => setRecipeStockItemId(e.target.value)}
                className="flex-1 border border-dark-200 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Insumo...</option>
                {items.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.unit})
                  </option>
                ))}
              </select>
              <input
                value={recipeQty}
                onChange={(e) => setRecipeQty(e.target.value)}
                placeholder="Qtd. por unidade"
                inputMode="decimal"
                className="w-full sm:w-40 border border-dark-200 rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={recipeSaving}
                className="bg-dark-900 text-white text-xs font-medium px-4 py-2 rounded-lg disabled:opacity-50 whitespace-nowrap"
              >
                {recipeSaving ? 'Salvando...' : 'Adicionar'}
              </button>
            </form>
            {recipeError && <div className="text-xs text-error-600 mt-2 hidden sm:block">{recipeError}</div>}
          </>
        )}
      </div>
    </div>
  );
}
