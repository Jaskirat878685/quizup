"use client";

import { useGame } from "@/context/GameContext";
import { useRouter, useParams } from "next/navigation";
import { useEffect } from "react";
import ThemeSelector from "@/components/ThemeSelector";
import PlayerList from "@/components/PlayerList";
import Timer from "@/components/Timer";
import QuestionCard from "@/components/QuestionCard";
import ScoreBar from "@/components/ScoreBar";
import { getFinalResults } from "@/lib/game-engine";
import { themes } from "@/data/questions";
import Link from "next/link";

export default function RoomPage() {
  const params = useParams();
  const code = params.code as string;
  const router = useRouter();
  const {
    currentUser,
    currentRoom,
    rooms,
    selectTheme,
    startCurrentGame,
    submitCurrentAnswer,
    leaveRoom,
    timeLeft,
    showingReveal,
    hasAnswered,
    currentAnswer,
  } = useGame();

  const room = rooms[code] || currentRoom;

  useEffect(() => {
    if (!room) {
      router.push("/");
    }
  }, [room, router]);

  if (!room || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Room not found</p>
          <Link href="/" className="text-purple-400 hover:text-purple-300 mt-2 inline-block">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const isHost = currentUser.id === room.host_id;
  const selectedTheme = themes.find((t) => t.id === room.theme_id);
  const canStart = room.players.length >= 2 && room.theme_id !== null;

  // WAITING state
  if (room.status === "waiting") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="max-w-lg w-full space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white">Game Lobby</h1>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="text-gray-400">Room Code:</span>
              <span className="text-3xl font-mono font-bold text-purple-400 tracking-wider bg-gray-800 px-4 py-1 rounded-xl">
                {room.code}
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-2">Share this code with friends to join</p>
          </div>

          <ThemeSelector
            selectedTheme={room.theme_id}
            onSelect={selectTheme}
            disabled={!isHost}
          />

          <PlayerList players={room.players} hostId={room.host_id} />

          {isHost ? (
            <div className="space-y-2">
              <button
                onClick={startCurrentGame}
                disabled={!canStart}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200"
              >
                {!room.theme_id
                  ? "Select a theme to start"
                  : room.players.length < 2
                  ? "Need at least 2 players"
                  : "Start Game"}
              </button>
            </div>
          ) : (
            <div className="text-center text-gray-400">
              Waiting for host to start the game...
            </div>
          )}

          <button
            onClick={() => {
              leaveRoom();
              router.push("/");
            }}
            className="w-full text-gray-500 hover:text-gray-300 text-sm py-2 transition-colors"
          >
            Leave Room
          </button>
        </div>
      </div>
    );
  }

  // ACTIVE state
  if (room.status === "active" && room.current_index < 10) {
    const currentQuestion = room.questions[room.current_index];
    if (!currentQuestion) return null;

    return (
      <div className="min-h-screen flex flex-col p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {selectedTheme && (
              <span className="text-2xl">{selectedTheme.icon}</span>
            )}
            <span className="text-sm text-gray-400">{selectedTheme?.name || "Mixed"}</span>
          </div>
          <Timer timeLeft={timeLeft} />
        </div>

        <ScoreBar
          players={room.players}
          scores={room.scores}
          currentUserId={currentUser.id}
        />

        <div className="flex-1 flex items-center justify-center">
          <QuestionCard
            question={currentQuestion}
            questionIndex={room.current_index}
            onAnswer={submitCurrentAnswer}
            hasAnswered={hasAnswered}
            currentAnswer={currentAnswer}
            showingReveal={showingReveal}
          />
        </div>

        {showingReveal && (
          <div className="text-center mt-4">
            <p className="text-gray-400 text-sm">
              {room.current_index < 9 ? "Next question coming..." : "Calculating results..."}
            </p>
          </div>
        )}
      </div>
    );
  }

  // COMPLETED state
  const results = getFinalResults(room);
  const winner = results[0];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-lg w-full space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2">Game Over!</h1>
          {winner && (
            <div className="animate-float">
              <p className="text-6xl mb-2">
                {winner.player.id === currentUser.id ? "🏆" : "🎮"}
              </p>
              <p className="text-xl text-purple-400 font-bold">
                {winner.player.id === currentUser.id
                  ? "You won!"
                  : `${winner.player.display_name} wins!`}
              </p>
            </div>
          )}
        </div>

        <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-4 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-3">Final Scores</h3>
          <div className="space-y-3">
            {results.map((result) => (
              <div
                key={result.player.id}
                className={`flex items-center gap-3 p-3 rounded-xl ${
                  result.rank === 1
                    ? "bg-yellow-600/20 border border-yellow-600/50"
                    : result.rank === 2
                    ? "bg-gray-500/20 border border-gray-500/50"
                    : result.rank === 3
                    ? "bg-orange-600/20 border border-orange-600/50"
                    : "bg-gray-800/50"
                }`}
              >
                <span className="text-2xl font-bold text-gray-400 w-8">
                  {result.rank === 1 ? "🥇" : result.rank === 2 ? "🥈" : result.rank === 3 ? "🥉" : `#${result.rank}`}
                </span>
                <div className="flex-1">
                  <span className="text-white font-medium">
                    {result.player.display_name}
                    {result.player.is_bot && (
                      <span className="ml-1 text-xs bg-gray-600 px-1 rounded">BOT</span>
                    )}
                  </span>
                </div>
                <span className="text-purple-400 font-bold font-mono">
                  {result.score.toLocaleString()} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              leaveRoom();
              router.push("/");
            }}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200"
          >
            Home
          </button>
          <Link
            href="/leaderboard"
            className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-xl text-center transition-all duration-200"
          >
            Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}
