"use client";

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import {
  GameRoom,
  Player,
  createRoom,
  addPlayerToRoom,
  addBotToRoom,
  startGame,
  submitAnswer,
  nextQuestion,
  simulateBotAnswer,
  generateId,
  getFinalResults,
} from "@/lib/game-engine";

interface LeaderboardEntry {
  user_id: string;
  display_name: string;
  total_score: number;
  games_played: number;
}

interface GameContextType {
  currentUser: Player | null;
  currentRoom: GameRoom | null;
  leaderboard: LeaderboardEntry[];
  setDisplayName: (name: string) => void;
  createNewRoom: () => string;
  joinRoom: (code: string) => boolean;
  selectTheme: (themeId: string) => void;
  startCurrentGame: () => void;
  submitCurrentAnswer: (answer: string) => void;
  advanceToNextQuestion: () => void;
  quickMatch: (themeId?: string) => string;
  leaveRoom: () => void;
  timeLeft: number;
  showingReveal: boolean;
  hasAnswered: boolean;
  currentAnswer: string | null;
  rooms: Record<string, GameRoom>;
}

const GameContext = createContext<GameContextType | null>(null);

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within a GameProvider");
  return context;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<Player | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = localStorage.getItem("quizup_user");
    if (saved) return JSON.parse(saved);
    const id = generateId();
    const user: Player = {
      id,
      display_name: `Player_${id.substring(0, 4)}`,
      is_bot: false,
      skill_tier: 1,
      score: 0,
    };
    localStorage.setItem("quizup_user", JSON.stringify(user));
    return user;
  });

  const [rooms, setRooms] = useState<Record<string, GameRoom>>({});
  const [currentRoomCode, setCurrentRoomCode] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem("quizup_leaderboard");
    return saved ? JSON.parse(saved) : [];
  });
  const [timeLeft, setTimeLeft] = useState(10);
  const [showingReveal, setShowingReveal] = useState(false);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const revealTimerRef = useRef<NodeJS.Timeout | null>(null);
  const botTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentRoom = currentRoomCode ? rooms[currentRoomCode] || null : null;

  useEffect(() => {
    if (leaderboard.length > 0) {
      localStorage.setItem("quizup_leaderboard", JSON.stringify(leaderboard));
    }
  }, [leaderboard]);

  const updateRoom = useCallback((code: string, updater: (room: GameRoom) => GameRoom) => {
    setRooms((prev) => {
      const room = prev[code];
      if (!room) return prev;
      return { ...prev, [code]: updater(room) };
    });
  }, []);

  const clearTimers = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    if (botTimerRef.current) clearTimeout(botTimerRef.current);
  }, []);

  const startQuestionTimer = useCallback(
    (roomCode: string) => {
      clearTimers();
      setTimeLeft(10);
      setShowingReveal(false);
      setHasAnswered(false);
      setCurrentAnswer(null);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setShowingReveal(true);
            revealTimerRef.current = setTimeout(() => {
              setRooms((prevRooms) => {
                const room = prevRooms[roomCode];
                if (!room) return prevRooms;
                const updated = nextQuestion(room);
                if (updated.status === "completed") {
                  persistScores(updated);
                } else {
                  setTimeout(() => startQuestionTimer(roomCode), 100);
                }
                return { ...prevRooms, [roomCode]: updated };
              });
            }, 2000);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      setRooms((prevRooms) => {
        const room = prevRooms[roomCode];
        if (!room) return prevRooms;
        const bots = room.players.filter((p) => p.is_bot);
        bots.forEach((bot) => {
          const { answer, delay } = simulateBotAnswer(room, bot.id);
          botTimerRef.current = setTimeout(() => {
            setRooms((r) => {
              const currentRoom = r[roomCode];
              if (!currentRoom || currentRoom.status !== "active") return r;
              return { ...r, [roomCode]: submitAnswer(currentRoom, bot.id, answer, currentRoom.current_index) };
            });
          }, delay);
        });
        return prevRooms;
      });
    },
    [clearTimers]
  );

  const persistScores = useCallback(
    (room: GameRoom) => {
      const results = getFinalResults(room);
      setLeaderboard((prev) => {
        const updated = [...prev];
        results.forEach(({ player, score }) => {
          if (player.is_bot) return;
          const existing = updated.find((e) => e.user_id === player.id);
          if (existing) {
            existing.total_score += score;
            existing.games_played += 1;
          } else {
            updated.push({
              user_id: player.id,
              display_name: player.display_name,
              total_score: score,
              games_played: 1,
            });
          }
        });
        updated.sort((a, b) => b.total_score - a.total_score);
        return updated;
      });
    },
    []
  );

  const setDisplayName = useCallback((name: string) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, display_name: name };
      localStorage.setItem("quizup_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const createNewRoom = useCallback((): string => {
    if (!currentUser) return "";
    const room = createRoom(currentUser.id, currentUser.display_name);
    setRooms((prev) => ({ ...prev, [room.code]: room }));
    setCurrentRoomCode(room.code);
    return room.code;
  }, [currentUser]);

  const joinRoom = useCallback(
    (code: string): boolean => {
      if (!currentUser) return false;
      const room = rooms[code];
      if (!room || room.status !== "waiting") return false;
      const updated = addPlayerToRoom(room, currentUser.id, currentUser.display_name);
      setRooms((prev) => ({ ...prev, [code]: updated }));
      setCurrentRoomCode(code);
      return true;
    },
    [currentUser, rooms]
  );

  const selectTheme = useCallback(
    (themeId: string) => {
      if (!currentRoomCode) return;
      updateRoom(currentRoomCode, (room) => ({ ...room, theme_id: themeId }));
    },
    [currentRoomCode, updateRoom]
  );

  const startCurrentGame = useCallback(() => {
    if (!currentRoomCode) return;
    updateRoom(currentRoomCode, (room) => {
      const started = startGame(room);
      setTimeout(() => startQuestionTimer(currentRoomCode), 100);
      return started;
    });
  }, [currentRoomCode, updateRoom, startQuestionTimer]);

  const submitCurrentAnswer = useCallback(
    (answer: string) => {
      if (!currentRoomCode || !currentUser || hasAnswered) return;
      setHasAnswered(true);
      setCurrentAnswer(answer);
      updateRoom(currentRoomCode, (room) =>
        submitAnswer(room, currentUser.id, answer, room.current_index)
      );
    },
    [currentRoomCode, currentUser, hasAnswered, updateRoom]
  );

  const advanceToNextQuestion = useCallback(() => {
    if (!currentRoomCode) return;
    setShowingReveal(false);
    updateRoom(currentRoomCode, (room) => {
      const updated = nextQuestion(room);
      if (updated.status !== "completed") {
        setTimeout(() => startQuestionTimer(currentRoomCode), 100);
      }
      return updated;
    });
  }, [currentRoomCode, updateRoom, startQuestionTimer]);

  const quickMatch = useCallback(
    (themeId?: string): string => {
      if (!currentUser) return "";
      const room = createRoom(currentUser.id, currentUser.display_name);
      room.theme_id = themeId || null;
      const withBot = addBotToRoom(room, currentUser.skill_tier);
      setRooms((prev) => ({ ...prev, [withBot.code]: withBot }));
      setCurrentRoomCode(withBot.code);
      return withBot.code;
    },
    [currentUser]
  );

  const leaveRoom = useCallback(() => {
    clearTimers();
    setCurrentRoomCode(null);
    setShowingReveal(false);
    setHasAnswered(false);
    setCurrentAnswer(null);
    setTimeLeft(10);
  }, [clearTimers]);

  return (
    <GameContext.Provider
      value={{
        currentUser,
        currentRoom,
        leaderboard,
        setDisplayName,
        createNewRoom,
        joinRoom,
        selectTheme,
        startCurrentGame,
        submitCurrentAnswer,
        advanceToNextQuestion,
        quickMatch,
        leaveRoom,
        timeLeft,
        showingReveal,
        hasAnswered,
        currentAnswer,
        rooms,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
