"use client";

import { themes } from "@/data/questions";

interface ThemeSelectorProps {
  selectedTheme: string | null;
  onSelect: (themeId: string) => void;
  disabled?: boolean;
}

export default function ThemeSelector({ selectedTheme, onSelect, disabled }: ThemeSelectorProps) {
  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-white mb-3">Select a Theme</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {themes.map((theme) => (
          <button
            key={theme.id}
            onClick={() => !disabled && onSelect(theme.id)}
            disabled={disabled}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
              selectedTheme === theme.id
                ? "border-purple-500 bg-purple-600/20 shadow-lg shadow-purple-500/20"
                : "border-gray-700 bg-gray-800/50 hover:border-gray-500"
            } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            <span className="text-3xl">{theme.icon}</span>
            <span className="text-sm font-medium text-white">{theme.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
