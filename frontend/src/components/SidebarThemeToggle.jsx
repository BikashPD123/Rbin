import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SidebarThemeToggle = () => {
  const { theme, setTheme, toggleTheme } = useApp();
  const isDark = theme === 'dark';

  const handleSelect = (nextTheme) => {
    if (setTheme) {
      setTheme(nextTheme);
    } else if (theme !== nextTheme) {
      toggleTheme();
    }
  };

  return (
    <div
      className="rounded-xl p-1 border bg-[#1E2638] border-slate-700"
      role="group"
      aria-label="Theme Mode"
    >
      <div className="grid grid-cols-2 gap-1 text-[11px] font-bold">
        <button
          type="button"
          onClick={() => handleSelect('light')}
          aria-pressed={!isDark}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition cursor-pointer ${
            !isDark
              ? 'bg-[#006B49] text-white ring-1 ring-[#009B68]'
              : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
          }`}
        >
          <Sun className="w-3.5 h-3.5 shrink-0" />
          <span>Light Mode</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelect('dark')}
          aria-pressed={isDark}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition cursor-pointer ${
            isDark
              ? 'bg-[#006B49] text-white ring-1 ring-[#009B68]'
              : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" />
          <span>Dark Mode</span>
        </button>
      </div>
    </div>
  );
};
