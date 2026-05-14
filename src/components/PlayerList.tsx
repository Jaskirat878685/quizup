"use client";

import { Player } from "@/lib/game-engine";

interface PlayerListProps {
  players: Player[];
  hostId: string;
}

export default function PlayerList({ players, hostId }: PlayerListProps) {
  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-white mb-3">
        Players ({players.length})
      </h3>
      <div className="space-y-2">
        {players.map((player) => (
          <div
            key={player.id}
            className="flex items-center gap-3 bg-gray-800/50 rounded-xl p-3 border border-gray-700"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
              {player.display_name[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">{player.display_name}</span>
                {player.id === hostId && (
                  <span className="text-xs bg-yellow-600 text-white px-2 py-0.5 rounded-full">
                    Host
                  </span>
                )}
                {player.is_bot && (
                  <span className="text-xs bg-gray-600 text-white px-2 py-0.5 rounded-full">
                    Bot
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
