"use client";

import { useGame } from "@/context/GameContext";
import { getSkillTierName, getSkillTier } from "@/lib/game-engine";
import Link from "next/link";

export default function LeaderboardPage() {
  const { leaderboard, currentUser } = useGame();

  return (
    <div className="min-h-screen flex flex-col items-center p-4 pt-8">
      <div className="max-w-lg w-full space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white">Leaderboard</h1>
          <Link
            href="/"
            className="text-gray-400 hover:text-white transition-colors text-sm"
          >
            Back
          </Link>
        </div>

        {leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-6xl mb-4">🏆</p>
            <p className="text-gray-400 text-lg">No scores yet</p>
            <p className="text-gray-600 text-sm mt-1">
              Play a game to appear on the leaderboard!
            </p>
            <Link
              href="/"
              className="inline-block mt-4 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-6 rounded-xl transition-all"
            >
              Play Now
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry, idx) => {
              const tier = getSkillTier(entry.total_score);
              const isCurrentUser = entry.user_id === currentUser?.id;

              return (
                <div
                  key={entry.user_id}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                    isCurrentUser
                      ? "bg-purple-600/20 border-purple-500"
                      : "bg-gray-800/50 border-gray-700"
                  }`}
                >
                  <span className="text-xl font-bold w-8 text-center">
                    {idx === 0
                      ? "🥇"
                      : idx === 1
                      ? "🥈"
                      : idx === 2
                      ? "🥉"
                      : `#${idx + 1}`}
                  </span>

                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                    {entry.display_name[0]?.toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium truncate">
                        {entry.display_name}
                      </span>
                      {isCurrentUser && (
                        <span className="text-xs bg-purple-600 px-2 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>{getSkillTierName(tier)}</span>
                      <span>-</span>
                      <span>{entry.games_played} games</span>
                    </div>
                  </div>

                  <span className="text-purple-400 font-bold font-mono text-lg">
                    {entry.total_score.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
