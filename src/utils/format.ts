export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function formatShortDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function getDayName(day: number): string {
  const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  return days[day] || '';
}

export function isStoreOpen(settings: { opening_time: string; closing_time: string; open_days: number[]; is_open: boolean }): boolean {
  if (!settings.is_open) return false;
  const now = new Date();
  const day = now.getDay() === 0 ? 7 : now.getDay();
  if (!settings.open_days.includes(day)) return false;

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentMinutes = hours * 60 + minutes;

  const [openH, openM] = settings.opening_time.split(':').map(Number);
  const [closeH, closeM] = settings.closing_time.split(':').map(Number);
  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

export function getNextOpeningTime(settings: { opening_time: string; open_days: number[] }): string {
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const checkDate = new Date(now);
    checkDate.setDate(now.getDate() + i);
    const day = checkDate.getDay() === 0 ? 7 : checkDate.getDay();
    if (settings.open_days.includes(day)) {
      return `${settings.opening_time.slice(0, 5)}`;
    }
  }
  return settings.opening_time.slice(0, 5);
}

export function calculateItemUnitPrice(basePrice: number, addons: { price: number; quantity: number }[]): number {
  const addonsTotal = addons.reduce((sum, a) => sum + a.price * a.quantity, 0);
  return basePrice + addonsTotal;
}

export function generateCartItemId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
