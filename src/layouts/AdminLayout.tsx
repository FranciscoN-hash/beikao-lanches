import { type ReactNode, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Wallet,
  Bike,
  Boxes,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ClipboardList },
  { to: '/admin/financeiro', label: 'Financeiro', icon: Wallet },
  { to: '/admin/motoboys', label: 'Motoboys', icon: Bike },
  { to: '/admin/estoque', label: 'Estoque', icon: Boxes },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-dark-50 flex">
      {/* Sidebar - desktop */}
      <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-dark-900 text-dark-100 min-h-screen">
        <div className="h-16 flex items-center gap-2 px-5 border-b border-dark-800">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center font-bold text-white text-sm">
            B
          </div>
          <div>
            <div className="text-sm font-semibold text-white leading-tight">Beikão ERP</div>
            <div className="text-[11px] text-dark-200">Painel administrativo</div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-dark-200 hover:bg-dark-800 hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-dark-800">
          <div className="px-3 py-2 text-xs text-dark-200 truncate">
            {profile?.full_name || 'Administrador'}
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-dark-200 hover:bg-dark-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Sidebar - mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-dark-900 text-dark-100 flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 border-b border-dark-800">
              <span className="text-sm font-semibold text-white">Beikão ERP</span>
              <button onClick={() => setMobileOpen(false)} className="text-dark-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive ? 'bg-primary-600 text-white' : 'text-dark-200 hover:bg-dark-800 hover:text-white'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="p-3 border-t border-dark-800">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-dark-200 hover:bg-dark-800 hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Conteúdo principal */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-dark-100 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
          <button onClick={() => setMobileOpen(true)} className="md:hidden text-dark-700">
            <Menu className="w-6 h-6" />
          </button>
          <span className="hidden md:block text-sm text-dark-700">Área restrita ao administrador</span>
          <NavLink to="/" className="text-xs text-primary-600 font-medium hover:underline">
            Ver loja
          </NavLink>
        </header>
        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
