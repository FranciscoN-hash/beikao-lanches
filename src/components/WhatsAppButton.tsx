import { MessageCircle } from 'lucide-react';
import { useStoreSettings } from '@/hooks/useStoreSettings';

export function WhatsAppButton() {
  const { settings } = useStoreSettings();
  const whatsapp = settings?.whatsapp ?? '5515997335779';
  const message = encodeURIComponent('Olá! Vim pelo delivery do Beikão Lanches.');

  return (
    <a
      href={`https://wa.me/${whatsapp}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#25D366] text-white rounded-full pl-3.5 pr-4 py-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 active:scale-95"
      aria-label="Falar com o Beikão no WhatsApp"
    >
      <MessageCircle size={24} className="fill-white" strokeWidth={0} />
      <span className="text-sm font-semibold hidden sm:block max-w-0 sm:max-w-none overflow-hidden whitespace-nowrap">
        Falar com o Beikão
      </span>
    </a>
  );
}
