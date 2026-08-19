import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Bike, Store, CreditCard, QrCode, Banknote, Check, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { createOrder } from '@/services/orderService';
import { processPayment, PAYMENT_LABELS } from '@/services/paymentService';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency } from '@/utils/format';
import { EmptyState } from '@/components/EmptyState';
import type { Address, DeliveryZone, FulfillmentType, PaymentMethod } from '@/types';

type Step = 'address' | 'delivery' | 'payment' | 'review';

const STEPS: { id: Step; label: string }[] = [
  { id: 'address', label: 'Endereço' },
  { id: 'delivery', label: 'Entrega' },
  { id: 'payment', label: 'Pagamento' },
  { id: 'review', label: 'Revisão' },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { items, subtotal, couponCode, couponDiscount, clearCart } = useCart();
  const { settings } = useStoreSettings();

  const [step, setStep] = useState<Step>('address');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [zones, setZones] = useState<DeliveryZone[]>([]);

  // New address form
  const [newAddr, setNewAddr] = useState({
    label: 'Casa',
    zip_code: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: 'Sorocaba',
    state: 'SP',
    reference: '',
  });
  const [showNewForm, setShowNewForm] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);

  const [fulfillment, setFulfillment] = useState<FulfillmentType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [needsChange, setNeedsChange] = useState(false);
  const [changeAmount, setChangeAmount] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/checkout');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user) {
      loadAddresses();
      loadZones();
    }
  }, [user]);

  const loadAddresses = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false });
    setAddresses((data ?? []) as Address[]);
    const defaultAddr = (data ?? []).find((a) => a.is_default);
    if (defaultAddr) setSelectedAddressId(defaultAddr.id);
    else if (data && data.length > 0) setShowNewForm(false);
    else setShowNewForm(true);
  };

  const loadZones = async () => {
    const { data } = await supabase.from('delivery_zones').select('*').eq('is_active', true);
    setZones((data ?? []) as DeliveryZone[]);
  };

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  const matchedZone = useMemo(() => {
    if (!selectedAddress) return null;
    return zones.find(
      (z) =>
        z.neighborhood.toLowerCase() === selectedAddress.neighborhood.toLowerCase() &&
        z.city.toLowerCase() === selectedAddress.city.toLowerCase(),
    );
  }, [selectedAddress, zones]);

  const deliveryFee = fulfillment === 'delivery' ? (matchedZone?.fee ?? 7) : 0;
  const estimatedTime =
    fulfillment === 'delivery'
      ? matchedZone
        ? `${matchedZone.estimated_time_min}–${matchedZone.estimated_time_max} min`
        : '35–50 min'
      : '20–30 min';

  const total = subtotal - couponDiscount + deliveryFee;

  const handleSaveAddress = async () => {
    if (!user) return;
    setAddrError(null);

    if (!newAddr.street.trim() || !newAddr.number.trim() || !newAddr.neighborhood.trim()) {
      setAddrError('Preencha rua, número e bairro');
      return;
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert({ ...newAddr, user_id: user.id })
      .select('*')
      .single();

    if (error) {
      setAddrError('Erro ao salvar endereço');
      return;
    }

    setAddresses((prev) => [...prev, data as Address]);
    setSelectedAddressId(data.id);
    setShowNewForm(false);
    setNewAddr({
      label: 'Casa',
      zip_code: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: 'Sorocaba',
      state: 'SP',
      reference: '',
    });
  };

  const canProceed = (): boolean => {
    if (step === 'address') {
      // Address is only mandatory when Delivery is selected. The next step
      // lets the customer choose Pickup, which does not need an address.
      return true;
    }
    if (step === 'delivery') return fulfillment === 'pickup' || !!selectedAddress;
    if (step === 'payment') {
      if (paymentMethod === 'cash' && needsChange) {
        const val = parseFloat(changeAmount.replace(',', '.'));
        return !isNaN(val) && val > total;
      }
      return true;
    }
    return true;
  };

  const handleNext = async () => {
    if (step === 'address' && showNewForm && !selectedAddressId) {
      const hasAnyAddressField = Object.values(newAddr).some((value) => String(value).trim() !== '');
      const hasCompleteAddress = !!newAddr.street.trim() && !!newAddr.number.trim() && !!newAddr.neighborhood.trim();

      if (hasAnyAddressField && !hasCompleteAddress) {
        setAddrError('Preencha rua, número e bairro ou deixe o endereço em branco para retirada.');
        return;
      }

      if (hasCompleteAddress) {
        await handleSaveAddress();
        return;
      }
    }

    if (step === 'address') setStep('delivery');
    else if (step === 'delivery') setStep('payment');
    else if (step === 'payment') setStep('review');
  };

  const handleBack = () => {
    if (step === 'delivery') setStep('address');
    else if (step === 'payment') setStep('delivery');
    else if (step === 'review') setStep('payment');
  };

  const handleSubmitOrder = async () => {
    if (!user) return;
    if (fulfillment === 'delivery' && !selectedAddress) {
      setSubmitError('Selecione um endereço para entrega');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);

    try {
      const addressSnapshot = selectedAddress
        ? {
            label: selectedAddress.label,
            street: selectedAddress.street,
            number: selectedAddress.number,
            complement: selectedAddress.complement,
            neighborhood: selectedAddress.neighborhood,
            city: selectedAddress.city,
            state: selectedAddress.state,
            reference: selectedAddress.reference,
            zip_code: selectedAddress.zip_code,
          }
        : null;

      const trocoFor = paymentMethod === 'cash' && needsChange
        ? parseFloat(changeAmount.replace(',', '.'))
        : null;

      const { order, error } = await createOrder({
        userId: user.id,
        items,
        fulfillmentType: fulfillment,
        paymentMethod,
        subtotal,
        deliveryFee,
        discount: couponDiscount,
        total,
        couponCode,
        addressId: selectedAddress?.id ?? null,
        addressSnapshot,
        estimatedTime,
        trocoFor,
        notes: notes || null,
      });

      if (error || !order) {
        setSubmitError(error ?? 'Erro ao criar pedido');
        setSubmitting(false);
        return;
      }

      await processPayment({
        orderId: order.id,
        orderNumber: order.order_number,
        amount: total,
        method: paymentMethod,
      });

      clearCart();
      navigate(`/pedido/${order.id}?confirmed=true`);
    } catch {
      setSubmitError('Erro inesperado ao finalizar pedido');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <EmptyState
          icon={<MapPin size={32} />}
          title="Carrinho vazio"
          description="Adicione produtos ao carrinho antes de finalizar o pedido."
          actionLabel="Ver cardápio"
          actionTo="/"
        />
      </div>
    );
  }

  const currentStepIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center gap-3 mb-6">
        {step !== 'address' && (
          <button onClick={handleBack} className="p-2 rounded-lg hover:bg-dark-100 text-dark-700">
            <ArrowLeft size={20} />
          </button>
        )}
        <h1 className="font-display font-extrabold text-2xl text-dark-900">Checkout</h1>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1.5 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  i < currentStepIndex
                    ? 'bg-success-500 text-white'
                    : i === currentStepIndex
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-100 text-dark-200'
                }`}
              >
                {i < currentStepIndex ? <Check size={16} strokeWidth={3} /> : i + 1}
              </div>
              <span
                className={`text-sm font-semibold hidden sm:block ${
                  i <= currentStepIndex ? 'text-dark-900' : 'text-dark-200'
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-2 rounded ${i < currentStepIndex ? 'bg-success-500' : 'bg-dark-100'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step: Address */}
      {step === 'address' && (
        <div className="space-y-4">
          {addresses.length > 0 && !showNewForm && (
            <>
              <h2 className="font-display font-bold text-lg text-dark-900">Selecione o endereço</h2>
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`w-full text-left card p-4 flex items-start gap-3 transition-all ${
                    selectedAddressId === addr.id ? 'ring-2 ring-primary-600' : 'hover:border-dark-200'
                  }`}
                >
                  <MapPin
                    size={20}
                    className={selectedAddressId === addr.id ? 'text-primary-600' : 'text-dark-200'}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-dark-900">{addr.label}</span>
                      {addr.is_default && (
                        <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full font-medium">
                          Padrão
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-dark-700 mt-0.5">
                      {addr.street}, {addr.number}
                      {addr.complement && `, ${addr.complement}`}
                    </p>
                    <p className="text-sm text-dark-200">
                      {addr.neighborhood}, {addr.city}/{addr.state}
                    </p>
                  </div>
                  {selectedAddressId === addr.id && (
                    <Check size={20} className="text-primary-600" strokeWidth={2.5} />
                  )}
                </button>
              ))}
              <button
                onClick={() => setShowNewForm(true)}
                className="w-full text-left card p-4 flex items-center gap-3 text-primary-600 font-semibold hover:border-primary-200 transition-all border-dashed border-2"
              >
                <MapPin size={20} />
                Adicionar novo endereço
              </button>
            </>
          )}

          {showNewForm && (
            <div className="card p-5 space-y-4">
              <h2 className="font-display font-bold text-lg text-dark-900">Novo endereço</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Apelido</label>
                  <input
                    type="text"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    placeholder="Casa, Trabalho..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-700 mb-1">CEP</label>
                  <input
                    type="text"
                    value={newAddr.zip_code}
                    onChange={(e) => setNewAddr({ ...newAddr, zip_code: e.target.value })}
                    placeholder="00000-000"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Número</label>
                  <input
                    type="text"
                    value={newAddr.number}
                    onChange={(e) => setNewAddr({ ...newAddr, number: e.target.value })}
                    placeholder="123"
                    className="input-field"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Rua *</label>
                  <input
                    type="text"
                    value={newAddr.street}
                    onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                    placeholder="Nome da rua"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Complemento</label>
                  <input
                    type="text"
                    value={newAddr.complement}
                    onChange={(e) => setNewAddr({ ...newAddr, complement: e.target.value })}
                    placeholder="Apto, bloco..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Bairro *</label>
                  <input
                    type="text"
                    value={newAddr.neighborhood}
                    onChange={(e) => setNewAddr({ ...newAddr, neighborhood: e.target.value })}
                    placeholder="Nome do bairro"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Cidade</label>
                  <input
                    type="text"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Estado</label>
                  <input
                    type="text"
                    value={newAddr.state}
                    onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                    maxLength={2}
                    className="input-field"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Referência</label>
                  <input
                    type="text"
                    value={newAddr.reference}
                    onChange={(e) => setNewAddr({ ...newAddr, reference: e.target.value })}
                    placeholder="Perto da praça, portão azul..."
                    className="input-field"
                  />
                </div>
              </div>
              {addrError && <p className="text-sm text-error-600 font-medium">{addrError}</p>}
              {addresses.length > 0 && (
                <button
                  onClick={() => setShowNewForm(false)}
                  className="text-sm text-dark-200 hover:text-dark-700 font-medium"
                >
                  Cancelar
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Step: Delivery */}
      {step === 'delivery' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-lg text-dark-900">Escolha a entrega</h2>

          <button
            onClick={() => setFulfillment('delivery')}
            disabled={!settings?.delivery_enabled}
            className={`w-full text-left card p-5 flex items-center gap-4 transition-all ${
              fulfillment === 'delivery' ? 'ring-2 ring-primary-600' : 'hover:border-dark-200'
            } disabled:opacity-50`}
          >
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
              fulfillment === 'delivery' ? 'bg-primary-600' : 'bg-dark-100'
            }`}>
              <Bike size={24} className={fulfillment === 'delivery' ? 'text-white' : 'text-dark-200'} />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-bold text-dark-900">Delivery</h3>
              <p className="text-sm text-dark-700">Tempo estimado: {estimatedTime}</p>
              {selectedAddress && (
                <p className="text-xs text-dark-200 mt-0.5">{selectedAddress.neighborhood}</p>
              )}
            </div>
            <div className="text-right">
              {matchedZone ? (
                <span className="font-display font-bold text-primary-600">{formatCurrency(matchedZone.fee)}</span>
              ) : (
                <span className="text-sm text-dark-200">Taxa calculada</span>
              )}
            </div>
          </button>

          <button
            onClick={() => setFulfillment('pickup')}
            disabled={!settings?.pickup_enabled}
            className={`w-full text-left card p-5 flex items-center gap-4 transition-all ${
              fulfillment === 'pickup' ? 'ring-2 ring-primary-600' : 'hover:border-dark-200'
            } disabled:opacity-50`}
          >
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
              fulfillment === 'pickup' ? 'bg-primary-600' : 'bg-dark-100'
            }`}>
              <Store size={24} className={fulfillment === 'pickup' ? 'text-white' : 'text-dark-200'} />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-bold text-dark-900">Retirar no local</h3>
              <p className="text-sm text-dark-700">Tempo estimado: 20–30 min</p>
              <p className="text-xs text-dark-200 mt-0.5">{settings?.address}</p>
            </div>
            <span className="font-display font-bold text-success-600">Grátis</span>
          </button>

          {fulfillment === 'delivery' && selectedAddress && !matchedZone && (
            <div className="bg-warning-50 border border-warning-100 rounded-xl px-4 py-3 text-sm text-warning-600">
              Seu bairro não está em nossa lista de zonas. A taxa padrão de {formatCurrency(7)} será aplicada.
            </div>
          )}
        </div>
      )}

      {/* Step: Payment */}
      {step === 'payment' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-lg text-dark-900">Forma de pagamento</h2>

          {([
            { method: 'pix' as PaymentMethod, icon: QrCode, label: 'PIX' },
            { method: 'credit' as PaymentMethod, icon: CreditCard, label: 'Cartão de Crédito' },
            { method: 'debit' as PaymentMethod, icon: CreditCard, label: 'Cartão de Débito' },
            { method: 'cash' as PaymentMethod, icon: Banknote, label: 'Dinheiro' },
          ]).map(({ method, icon: Icon, label }) => (
            <button
              key={method}
              onClick={() => setPaymentMethod(method)}
              className={`w-full text-left card p-4 flex items-center gap-3 transition-all ${
                paymentMethod === method ? 'ring-2 ring-primary-600' : 'hover:border-dark-200'
              }`}
            >
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                paymentMethod === method ? 'bg-primary-600' : 'bg-dark-100'
              }`}>
                <Icon size={20} className={paymentMethod === method ? 'text-white' : 'text-dark-200'} />
              </div>
              <span className="font-semibold text-dark-900 flex-1">{label}</span>
              {paymentMethod === method && <Check size={20} className="text-primary-600" strokeWidth={2.5} />}
            </button>
          ))}

          {paymentMethod === 'cash' && (
            <div className="card p-4 space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={needsChange}
                  onChange={(e) => setNeedsChange(e.target.checked)}
                  className="h-5 w-5 rounded border-dark-200 text-primary-600 focus:ring-primary-600"
                />
                <span className="font-medium text-dark-900">Precisa de troco?</span>
              </label>
              {needsChange && (
                <div>
                  <label className="block text-sm font-semibold text-dark-700 mb-1">Troco para quanto?</label>
                  <input
                    type="text"
                    value={changeAmount}
                    onChange={(e) => setChangeAmount(e.target.value)}
                    placeholder="Ex.: 100,00"
                    className="input-field"
                  />
                  <p className="text-xs text-dark-200 mt-1">Total do pedido: {formatCurrency(total)}</p>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-dark-700 mb-1.5">Observações (opcional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: entregar na portaria"
              rows={2}
              className="input-field resize-none"
              maxLength={200}
            />
          </div>
        </div>
      )}

      {/* Step: Review */}
      {step === 'review' && (
        <div className="space-y-5">
          <h2 className="font-display font-bold text-lg text-dark-900">Revise seu pedido</h2>

          {/* Items */}
          <div className="card p-4 space-y-3">
            <h3 className="font-semibold text-dark-900 text-sm">Itens</h3>
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <div className="flex-1">
                  <span className="font-medium text-dark-900">{item.quantity}x {item.name}</span>
                  {item.addons.length > 0 && (
                    <span className="block text-xs text-dark-200 ml-4">
                      {item.addons.map((a) => `+${a.quantity}x ${a.name}`).join(', ')}
                    </span>
                  )}
                </div>
                <span className="font-semibold text-dark-900">{formatCurrency(item.unit_price * item.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Address */}
          {selectedAddress && fulfillment === 'delivery' && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={16} className="text-primary-600" />
                <h3 className="font-semibold text-dark-900 text-sm">Entrega</h3>
              </div>
              <p className="text-sm text-dark-700">
                {selectedAddress.street}, {selectedAddress.number}
                {selectedAddress.complement && `, ${selectedAddress.complement}`}
              </p>
              <p className="text-sm text-dark-200">
                {selectedAddress.neighborhood}, {selectedAddress.city}/{selectedAddress.state}
              </p>
            </div>
          )}

          {/* Summary */}
          <div className="card p-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-700">Subtotal</span>
              <span className="font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-success-600">
                <span>Desconto {couponCode ? `(${couponCode})` : ''}</span>
                <span className="font-semibold">-{formatCurrency(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-dark-700">Entrega</span>
              <span className="font-semibold">{deliveryFee === 0 ? 'Grátis' : formatCurrency(deliveryFee)}</span>
            </div>
            <div className="border-t border-dark-100 pt-2.5 flex justify-between items-center">
              <span className="font-display font-bold text-dark-900 text-lg">Total</span>
              <span className="font-display font-extrabold text-xl text-primary-600">{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between text-dark-200 text-xs pt-1">
              <span>Pagamento</span>
              <span>{PAYMENT_LABELS[paymentMethod]}</span>
            </div>
            <div className="flex justify-between text-dark-200 text-xs">
              <span>Tempo estimado</span>
              <span>{estimatedTime}</span>
            </div>
          </div>

          {submitError && (
            <div className="bg-error-50 border border-error-100 rounded-xl px-4 py-3 text-sm text-error-600 font-medium">
              {submitError}
            </div>
          )}
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex gap-3 mt-6">
        {step !== 'address' && (
          <button onClick={handleBack} className="btn-secondary flex items-center gap-2">
            <ArrowLeft size={18} />
            Voltar
          </button>
        )}
        {step !== 'review' ? (
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            Continuar
            <ArrowRight size={18} />
          </button>
        ) : (
          <button
            onClick={handleSubmitOrder}
            disabled={submitting}
            className="btn-primary flex-1 flex items-center justify-center gap-2 text-base"
          >
            {submitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Finalizando...
              </>
            ) : (
              <>
                <Check size={20} strokeWidth={3} />
                Finalizar pedido
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
