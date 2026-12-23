"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Question = {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

const questions: Question[] = [
  {
    id: "q1",
    question: "Какая дробь обозначает половину целого?",
    options: ["1/4", "1/2", "2/3", "3/4"],
    correctIndex: 1,
    explanation: "Половина целого — это 1/2.",
  },
  {
    id: "q2",
    question: "Что показывает знаменатель дроби?",
    options: [
      "Сколько частей взяли",
      "На сколько равных частей разделили целое",
      "Сумму числителей",
      "Результат умножения",
    ],
    correctIndex: 1,
    explanation:
      "Знаменатель — нижнее число, показывает, на сколько равных частей разделили целое.",
  },
  {
    id: "q3",
    question: "Какая дробь больше: 3/4 или 1/2?",
    options: ["1/2", "3/4", "Они равны", "Нельзя сравнить"],
    correctIndex: 1,
    explanation: "3/4 = 0.75, 1/2 = 0.5, поэтому 3/4 больше.",
  },
  {
    id: "q4",
    question: "Чему равно 1/4 + 1/4?",
    options: ["1/2", "1/4", "2/8", "1/8"],
    correctIndex: 0,
    explanation:
      "Складываем числители: 1 + 1 = 2, знаменатель 4. Получаем 2/4 = 1/2.",
  },
  {
    id: "q5",
    question: "Чему равно 3/5 − 1/5?",
    options: ["1/5", "2/5", "4/5", "3/10"],
    correctIndex: 1,
    explanation: "Вычитаем числители: 3 − 1 = 2, знаменатель 5. Получаем 2/5.",
  },
];

export default function MathTrainer() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  const current = questions[currentIndex];

  const handleAnswer = async (index: number) => {
    if (answered) return;
    setSelected(index);
    setAnswered(true);

    const isCorrect = index === current.correctIndex;
    if (isCorrect) setScore((s) => s + 1);

    if (user) {
      await supabase.from("trainer_attempts").insert({
        user_id: user.id,
        subject: "math",
        question_id: current.id,
        is_correct: isCorrect,
        answer_index: index,
      });
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelected(null);
    setAnswered(false);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-panel max-w-lg w-full p-8 text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h1 className="text-2xl font-extrabold neon-text mb-2">
            Тренажёр пройден!
          </h1>
          <p className="text-slate-300 mb-6">
            Правильных ответов: <b>{score}</b> из {questions.length} ({percent}%)
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleRestart}
              className="cyber-btn px-6 py-3 rounded-xl font-bold"
            >
              Пройти снова
            </button>
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl font-bold border border-cyan-400/40 text-cyan-300"
            >
              В кабинет
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <nav className="glass-panel p-4 mb-6 flex justify-between items-center max-w-4xl mx-auto">
        <Link href="/" className="text-xl font-extrabold neon-text">
          IQAcadem
        </Link>
        <Link
          href="/dashboard"
          className="text-sm text-slate-300 hover:text-cyan-300"
        >
          ← В кабинет
        </Link>
      </nav>

      <main className="max-w-2xl mx-auto">
        <div className="glass-panel p-8">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>
              Вопрос {currentIndex + 1} из {questions.length}
            </span>
            <span>Баллы: {score}</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full mb-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all"
              style={{
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <h2 className="text-xl font-bold mb-6 text-slate-100">
            {current.question}
          </h2>

          <div className="space-y-3">
            {current.options.map((option, index) => {
              const isCorrect = index === current.correctIndex;
              const isSelected = index === selected;

              let cls =
                "border-slate-700 bg-slate-900/40 hover:border-cyan-400/50";
              if (answered) {
                if (isCorrect)
                  cls = "border-green-400 bg-green-400/10";
                else if (isSelected)
                  cls = "border-red-400 bg-red-400/10";
                else cls = "border-slate-800 bg-slate-900/20 opacity-60";
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={answered}
                  className={`w-full text-left p-4 rounded-xl border transition ${cls}`}
                >
                  <span className="font-bold text-cyan-300 mr-2">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  {option}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-6 p-4 rounded-xl border border-cyan-400/30 bg-slate-900/60">
              <div className="text-sm text-slate-300">
                <b className="text-cyan-300">Пояснение:</b>{" "}
                {current.explanation}
              </div>
              <button
                onClick={handleNext}
                className="mt-4 cyber-btn px-6 py-2 rounded-xl font-bold"
              >
                {currentIndex < questions.length - 1
                  ? "Следующий вопрос →"
                  : "Завершить"}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
