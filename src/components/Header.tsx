import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Clock, X } from 'lucide-react';
import { Logo, HeaderActions } from '@/components/Logo';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { getNextOpeningTime } from '@/utils/format';

export function Header({ onSearch }: { onSearch?: (query: string) => void }) {
  const { settings, loading, isOpen } = useStoreSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-white transition-shadow duration-200 ${
        scrolled ? 'shadow-md' : 'shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 h-16">
          <Logo />

          <form onSubmit={handleSearchSubmit} className="hidden md:block flex-1 max-w-md">
            <div className="relative">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-200" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="O que você está procurando?"
                className="w-full rounded-xl bg-dark-50 border border-transparent pl-11 pr-9 py-2.5 text-sm text-dark-900 placeholder:text-dark-200 focus:bg-white focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-200 hover:text-dark-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </form>

          <div className="flex items-center gap-3">
            {!loading && settings && (
              <div className="hidden lg:flex items-center gap-2 text-sm">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isOpen ? 'text-success-600' : 'text-error-600'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${isOpen ? 'bg-success-500 animate-pulse-slow' : 'bg-error-500'}`}
                  />
                  {isOpen ? 'ABERTO' : 'FECHADO'}
                </span>
                <span className="text-dark-200">|</span>
                <span className="text-dark-700 inline-flex items-center gap-1">
                  <Clock size={14} />
                  {isOpen
                    ? 'Entrega 35–50 min'
                    : `Voltamos às ${getNextOpeningTime(settings)}`}
                </span>
              </div>
            )}
            <HeaderActions />
          </div>
        </div>

        {/* Mobile search */}
        <form onSubmit={handleSearchSubmit} className="md:hidden pb-3">
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-200" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="O que você está procurando?"
              className="w-full rounded-xl bg-dark-50 border border-transparent pl-11 pr-9 py-2.5 text-sm placeholder:text-dark-200 focus:bg-white focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-200 hover:text-dark-700"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </form>
      </div>
    </header>
  );
}
