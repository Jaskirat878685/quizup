"use client";

import { useGame } from "@/context/GameContext";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const { currentUser, setDisplayName, createNewRoom, quickMatch } = useGame();
  const router = useRouter();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser?.display_name || "");

  const handleCreateRoom = () => {
    const code = createNewRoom();
    if (code) router.push(`/room/${code}`);
  };

  const handleQuickMatch = () => {
    const code = quickMatch();
    if (code) router.push(`/room/${code}`);
  };

  const handleSaveName = () => {
    if (nameInput.trim()) {
      setDisplayName(nameInput.trim());
      setEditingName(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 max-w-md w-full">
        {/* Logo */}
        <div className="text-center animate-float">
          <h1 className="text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            QuizUp
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Real-time Multiplayer Quiz</p>
        </div>

        {/* User Profile Card */}
        <div className="w-full bg-gray-800/50 backdrop-blur-sm rounded-2xl p-4 border border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl font-bold">
              {currentUser?.display_name?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="flex-1">
              {editingName ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                    className="bg-gray-700 text-white px-3 py-1 rounded-lg text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    autoFocus
                    maxLength={20}
                  />
                  <button
                    onClick={handleSaveName}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-lg text-sm"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">{currentUser?.display_name}</span>
                  <button
                    onClick={() => {
                      setNameInput(currentUser?.display_name || "");
                      setEditingName(true);
                    }}
                    className="text-gray-400 hover:text-white text-xs"
                  >
                    Edit
                  </button>
                </div>
              )}
              <span className="text-xs text-gray-500">Demo Mode</span>
            </div>
          </div>
        </div>

        {/* Main Actions */}
        <div className="w-full space-y-3">
          <button
            onClick={handleCreateRoom}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 shadow-lg shadow-purple-500/25 active:scale-[0.98]"
          >
            Create Room
          </button>

          <button
            onClick={() => router.push("/join")}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 shadow-lg shadow-blue-500/25 active:scale-[0.98]"
          >
            Join Room
          </button>

          <button
            onClick={handleQuickMatch}
            className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 shadow-lg shadow-pink-500/25 active:scale-[0.98]"
          >
            Quick Match
          </button>
        </div>

        {/* Secondary Actions */}
        <div className="w-full flex gap-3">
          <Link
            href="/leaderboard"
            className="flex-1 bg-gray-800/50 backdrop-blur border border-gray-700 hover:border-gray-500 text-white font-medium py-3 px-4 rounded-xl text-center transition-all duration-200"
          >
            Leaderboard
          </Link>
          <Link
            href="/profile"
            className="flex-1 bg-gray-800/50 backdrop-blur border border-gray-700 hover:border-gray-500 text-white font-medium py-3 px-4 rounded-xl text-center transition-all duration-200"
          >
            Profile
          </Link>
        </div>

        <p className="text-xs text-gray-600 text-center">
          Demo mode — all game state is stored locally in your browser.
          <br />
          Connect Supabase for real-time multiplayer.
        </p>
      </div>
    </div>
  );
}
