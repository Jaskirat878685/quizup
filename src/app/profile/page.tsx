"use client";

import { useGame } from "@/context/GameContext";
import { getSkillTierName, getSkillTier } from "@/lib/game-engine";
import Link from "next/link";
import { useState } from "react";

export default function ProfilePage() {
  const { currentUser, setDisplayName, leaderboard } = useGame();
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser?.display_name || "");

  const userStats = leaderboard.find((e) => e.user_id === currentUser?.id);
  const totalScore = userStats?.total_score || 0;
  const gamesPlayed = userStats?.games_played || 0;
  const tier = getSkillTier(totalScore);
  const rank = leaderboard.findIndex((e) => e.user_id === currentUser?.id) + 1;

  const handleSave = () => {
    if (nameInput.trim()) {
      setDisplayName(nameInput.trim());
      setEditing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 pt-8">
      <div className="max-w-md w-full space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white">Profile</h1>
          <Link
            href="/"
            className="text-gray-400 hover:text-white transition-colors text-sm"
          >
            Back
          </Link>
        </div>

        {/* Avatar & Name */}
        <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 border border-gray-700 text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl font-bold mx-auto mb-4">
            {currentUser?.display_name?.[0]?.toUpperCase() || "?"}
          </div>

          {editing ? (
            <div className="flex gap-2 max-w-xs mx-auto">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                className="bg-gray-700 text-white px-4 py-2 rounded-xl flex-1 focus:outline-none focus:ring-2 focus:ring-purple-500 text-center"
                autoFocus
                maxLength={20}
              />
              <button
                onClick={handleSave}
                className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-2xl font-bold text-white">
                {currentUser?.display_name}
              </h2>
              <button
                onClick={() => {
                  setNameInput(currentUser?.display_name || "");
                  setEditing(true);
                }}
                className="text-gray-400 hover:text-white text-sm"
              >
                Edit
              </button>
            </div>
          )}

          <p className="text-purple-400 font-medium mt-1">
            {getSkillTierName(tier)} Player
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700 text-center">
            <p className="text-3xl font-bold text-white">{totalScore.toLocaleString()}</p>
            <p className="text-gray-400 text-sm">Total Score</p>
          </div>
          <div className="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700 text-center">
            <p className="text-3xl font-bold text-white">{gamesPlayed}</p>
            <p className="text-gray-400 text-sm">Games Played</p>
          </div>
          <div className="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700 text-center">
            <p className="text-3xl font-bold text-white">
              {rank > 0 ? `#${rank}` : "—"}
            </p>
            <p className="text-gray-400 text-sm">Global Rank</p>
          </div>
          <div className="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700 text-center">
            <p className="text-3xl font-bold text-white">
              {gamesPlayed > 0 ? Math.round(totalScore / gamesPlayed).toLocaleString() : "—"}
            </p>
            <p className="text-gray-400 text-sm">Avg Score</p>
          </div>
        </div>

        {/* Tier Progress */}
        <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-4 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-3">Skill Tier</h3>
          <div className="space-y-2">
            {[
              { tier: 1, name: "Beginner", min: 0, max: 9999 },
              { tier: 2, name: "Intermediate", min: 10000, max: 49999 },
              { tier: 3, name: "Advanced", min: 50000, max: 99999 },
              { tier: 4, name: "Expert", min: 100000, max: Infinity },
            ].map((t) => {
              const isCurrent = tier === t.tier;
              const progress =
                isCurrent && t.max !== Infinity
                  ? ((totalScore - t.min) / (t.max - t.min + 1)) * 100
                  : isCurrent
                  ? 100
                  : totalScore >= t.min
                  ? 100
                  : 0;

              return (
                <div key={t.tier}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span
                      className={
                        isCurrent ? "text-purple-400 font-bold" : "text-gray-400"
                      }
                    >
                      {t.name}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {t.max === Infinity
                        ? `${t.min.toLocaleString()}+`
                        : `${t.min.toLocaleString()} - ${t.max.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        isCurrent
                          ? "bg-gradient-to-r from-purple-500 to-pink-500"
                          : progress >= 100
                          ? "bg-green-500"
                          : "bg-gray-600"
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
