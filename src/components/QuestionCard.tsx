"use client";

import { Question } from "@/data/questions";

interface QuestionCardProps {
  question: Question;
  questionIndex: number;
  onAnswer: (answer: string) => void;
  hasAnswered: boolean;
  currentAnswer: string | null;
  showingReveal: boolean;
}

const optionColors = [
  "bg-red-600 hover:bg-red-500",
  "bg-blue-600 hover:bg-blue-500",
  "bg-yellow-600 hover:bg-yellow-500",
  "bg-green-600 hover:bg-green-500",
];

export default function QuestionCard({
  question,
  questionIndex,
  onAnswer,
  hasAnswered,
  currentAnswer,
  showingReveal,
}: QuestionCardProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-2">
        <span className="text-sm text-gray-400 uppercase tracking-wider">
          Question {questionIndex + 1} of 10
        </span>
      </div>

      <div className="bg-gray-800/80 backdrop-blur rounded-2xl p-6 mb-6 border border-gray-700">
        <h2 className="text-xl md:text-2xl font-bold text-white text-center">
          {question.body}
        </h2>
        {question.type === "tf" && (
          <span className="block text-center mt-2 text-xs text-purple-400 uppercase tracking-wider">
            True or False
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.options.map((option, idx) => {
          let btnClass = optionColors[idx % optionColors.length];
          if (showingReveal) {
            if (option === question.correct_answer) {
              btnClass = "bg-emerald-500 ring-4 ring-emerald-300";
            } else if (option === currentAnswer && option !== question.correct_answer) {
              btnClass = "bg-red-800 opacity-75";
            } else {
              btnClass = "bg-gray-700 opacity-50";
            }
          } else if (hasAnswered) {
            if (option === currentAnswer) {
              btnClass = `${optionColors[idx % optionColors.length]} ring-4 ring-white`;
            } else {
              btnClass = "bg-gray-700 opacity-50";
            }
          }

          return (
            <button
              key={option}
              onClick={() => !hasAnswered && !showingReveal && onAnswer(option)}
              disabled={hasAnswered || showingReveal}
              className={`${btnClass} text-white font-semibold py-4 px-6 rounded-xl text-lg transition-all duration-200 transform ${
                !hasAnswered && !showingReveal ? "active:scale-95" : ""
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
