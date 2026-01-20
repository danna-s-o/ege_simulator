import React from 'react';
import { LayoutGrid, BarChart3, HelpCircle, User } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export const BottomNav = () => {
  const location = useLocation();

  const navItems = [
    { icon: LayoutGrid, label: 'Каталог', path: '/' },
    { icon: BarChart3, label: 'Статистика', path: '/stats' },
    { icon: HelpCircle, label: 'Тесты', path: '/tests' },
    { icon: User, label: 'Профиль', path: '/profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe pt-2 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 max-w-md mx-auto">
      <div className="flex justify-between items-center pb-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.label}
              to={item.path}
              className="flex flex-col items-center gap-1 min-w-[64px]"
            >
              <div className={cn(
                "p-1.5 rounded-xl transition-colors",
                isActive ? "text-blue-600 bg-blue-50" : "text-gray-400"
              )}>
                <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={cn(
                "text-xs font-medium",
                isActive ? "text-blue-600" : "text-gray-400"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

