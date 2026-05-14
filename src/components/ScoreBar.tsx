"use client";

import { Player } from "@/lib/game-engine";

interface ScoreBarProps {
  players: Player[];
  scores: Record<string, number>;
  currentUserId: string;
}

export default function ScoreBar({ players, scores, currentUserId }: ScoreBarProps) {
  const sorted = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));

  return (
    <div className="w-full max-w-2xl mx-auto bg-gray-800/60 backdrop-blur rounded-xl p-3 mb-4">
      <div className="flex items-center justify-between gap-4 overflow-x-auto">
        {sorted.map((player, idx) => (
          <div
            key={player.id}
            className={`flex items-center gap-2 px-3 py-1 rounded-lg ${
              player.id === currentUserId
                ? "bg-purple-600/30 border border-purple-500"
                : "bg-gray-700/50"
            }`}
          >
            <span className="text-sm font-bold text-gray-400">#{idx + 1}</span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-white truncate max-w-[100px]">
                {player.display_name}
                {player.is_bot && (
                  <span className="ml-1 text-xs bg-gray-600 px-1 rounded">BOT</span>
                )}
              </span>
              <span className="text-xs text-purple-400 font-mono">
                {(scores[player.id] || 0).toLocaleString()} pts
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
