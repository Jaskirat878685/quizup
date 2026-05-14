"use client";

import { useGame } from "@/context/GameContext";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function JoinPage() {
  const { joinRoom } = useGame();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleJoin = () => {
    const upperCode = code.toUpperCase().trim();
    if (upperCode.length !== 6) {
      setError("Please enter a 6-character room code");
      return;
    }
    const success = joinRoom(upperCode);
    if (success) {
      router.push(`/room/${upperCode}`);
    } else {
      setError("Room not found or game already started");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">Join a Room</h1>
          <p className="text-gray-400 mt-2">Enter the 6-character room code</p>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase().slice(0, 6));
              setError("");
            }}
            placeholder="Enter room code"
            className="w-full bg-gray-800 text-white text-center text-3xl font-mono tracking-[0.5em] px-6 py-4 rounded-2xl border border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder:tracking-normal placeholder:text-lg"
            maxLength={6}
            autoFocus
          />

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            onClick={handleJoin}
            disabled={code.length !== 6}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200"
          >
            Join Game
          </button>

          <Link
            href="/"
            className="block text-center text-gray-400 hover:text-white transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
