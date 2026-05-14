"use client";

interface TimerProps {
  timeLeft: number;
  total?: number;
}

export default function Timer({ timeLeft, total = 10 }: TimerProps) {
  const percentage = (timeLeft / total) * 100;
  const isLow = timeLeft <= 3;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3"
          />
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke={isLow ? "#ef4444" : "#8b5cf6"}
            strokeWidth="3"
            strokeDasharray={`${percentage}, 100`}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <span
          className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${
            isLow ? "text-red-500 animate-pulse" : "text-white"
          }`}
        >
          {timeLeft}
        </span>
      </div>
    </div>
  );
}
