import { Question, getQuestionsForTheme, getRandomQuestions, botProfiles } from "@/data/questions";

export interface Player {
  id: string;
  display_name: string;
  avatar_url?: string;
  is_bot: boolean;
  skill_tier: number;
  score: number;
}

export interface GameRoom {
  id: string;
  code: string;
  host_id: string;
  theme_id: string | null;
  status: "waiting" | "active" | "completed";
  players: Player[];
  questions: Question[];
  current_index: number;
  scores: Record<string, number>;
  answers: Record<string, Record<string, { answer: string; time: number }>>;
  created_at: number;
  question_started_at: number;
}

const POINTS_PER_QUESTION = 1000;
const DECAY_RATE = 80;

export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function calculateScore(correct: boolean, responseTimeMs: number): number {
  if (!correct) return 0;
  const timeSeconds = responseTimeMs / 1000;
  const score = Math.max(0, Math.round(POINTS_PER_QUESTION - timeSeconds * DECAY_RATE));
  return score;
}

export function getSkillTier(totalScore: number): number {
  if (totalScore >= 100000) return 4;
  if (totalScore >= 50000) return 3;
  if (totalScore >= 10000) return 2;
  return 1;
}

export function getSkillTierName(tier: number): string {
  switch (tier) {
    case 1: return "Beginner";
    case 2: return "Intermediate";
    case 3: return "Advanced";
    case 4: return "Expert";
    default: return "Beginner";
  }
}

export function createRoom(hostId: string, hostName: string): GameRoom {
  return {
    id: generateId(),
    code: generateRoomCode(),
    host_id: hostId,
    theme_id: null,
    status: "waiting",
    players: [
      {
        id: hostId,
        display_name: hostName,
        is_bot: false,
        skill_tier: 1,
        score: 0,
      },
    ],
    questions: [],
    current_index: 0,
    scores: { [hostId]: 0 },
    answers: {},
    created_at: Date.now(),
    question_started_at: 0,
  };
}

export function addPlayerToRoom(room: GameRoom, playerId: string, playerName: string): GameRoom {
  if (room.players.find((p) => p.id === playerId)) return room;
  return {
    ...room,
    players: [
      ...room.players,
      {
        id: playerId,
        display_name: playerName,
        is_bot: false,
        skill_tier: 1,
        score: 0,
      },
    ],
    scores: { ...room.scores, [playerId]: 0 },
  };
}

export function addBotToRoom(room: GameRoom, playerTier: number): GameRoom {
  const bot = botProfiles.find((b) => b.skill_tier === playerTier) || botProfiles[0];
  const botPlayer: Player = {
    id: `bot-${generateId()}`,
    display_name: bot.name,
    is_bot: true,
    skill_tier: bot.skill_tier,
    score: 0,
  };
  return {
    ...room,
    players: [...room.players, botPlayer],
    scores: { ...room.scores, [botPlayer.id]: 0 },
  };
}

export function startGame(room: GameRoom): GameRoom {
  const gameQuestions = room.theme_id
    ? getQuestionsForTheme(room.theme_id, 10)
    : getRandomQuestions(10);

  return {
    ...room,
    status: "active",
    questions: gameQuestions,
    current_index: 0,
    question_started_at: Date.now(),
  };
}

export function submitAnswer(
  room: GameRoom,
  playerId: string,
  answer: string,
  questionIndex: number
): GameRoom {
  const question = room.questions[questionIndex];
  if (!question) return room;

  const responseTime = Date.now() - room.question_started_at;
  const correct = answer === question.correct_answer;
  const points = calculateScore(correct, responseTime);

  const newAnswers = { ...room.answers };
  if (!newAnswers[questionIndex]) newAnswers[questionIndex] = {};
  newAnswers[questionIndex][playerId] = { answer, time: responseTime };

  const newScores = { ...room.scores };
  newScores[playerId] = (newScores[playerId] || 0) + points;

  return {
    ...room,
    answers: newAnswers,
    scores: newScores,
  };
}

export function nextQuestion(room: GameRoom): GameRoom {
  const newIndex = room.current_index + 1;
  if (newIndex >= 10) {
    return { ...room, status: "completed", current_index: newIndex };
  }
  return {
    ...room,
    current_index: newIndex,
    question_started_at: Date.now(),
  };
}

export function simulateBotAnswer(room: GameRoom, botId: string): { answer: string; delay: number } {
  const bot = room.players.find((p) => p.id === botId);
  if (!bot) return { answer: "", delay: 5000 };

  const botProfile = botProfiles.find((b) => b.skill_tier === bot.skill_tier) || botProfiles[0];
  const question = room.questions[room.current_index];
  if (!question) return { answer: "", delay: 5000 };

  const isCorrect = Math.random() < botProfile.correct_rate;
  const delay = botProfile.min_response_ms + Math.random() * (botProfile.max_response_ms - botProfile.min_response_ms);

  if (isCorrect) {
    return { answer: question.correct_answer, delay };
  } else {
    const wrongOptions = question.options.filter((o) => o !== question.correct_answer);
    return { answer: wrongOptions[Math.floor(Math.random() * wrongOptions.length)], delay };
  }
}

export function getFinalResults(room: GameRoom): { player: Player; score: number; rank: number }[] {
  return room.players
    .map((p) => ({ player: p, score: room.scores[p.id] || 0, rank: 0 }))
    .sort((a, b) => b.score - a.score)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
