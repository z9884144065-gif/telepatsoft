"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type TheoryStep = {
  id: string;
  type: "theory";
  title: string;
  text: string;
  visual?: "circle2" | "fraction";
};

type ChoiceStep = {
  id: string;
  type: "choice";
  question: string;
  options: string[];
  correct: number;
  hint: string;
  visual?: "circleQuarter";
};

type PaintStep = {
  id: string;
  type: "paint";
  question: string;
  segments: number;
  need: number;
  hint: string;
};

type FillStep = {
  id: string;
  type: "fill";
  question: string;
  fields: { label: string; answer: string }[];
  hint: string;
};

type Step = TheoryStep | ChoiceStep | PaintStep | FillStep;

const steps: Step[] = [
  {
    id: "t-dolya",
    type: "theory",
    title: "Доля — равная часть целого",
    text: "Посмотри на круг. Диаметр делит его на две равные доли. Каждая из них — половина целого.",
    visual: "circle2",
  },
  {
    id: "q-diameter",
    type: "choice",
    question: "На сколько долей диаметр делит круг?",
    options: ["4", "3", "2", "5"],
    correct: 2,
    hint: "Диаметр проходит через центр и делит круг на две равные половины.",
  },
  {
    id: "t-fraction",
    type: "theory",
    title: "Числитель и знаменатель",
    text: "В дроби 3/4 верхнее число — числитель. Он показывает, сколько частей взяли. Нижнее число — знаменатель. Он показывает, на сколько равных частей разделили целое.",
    visual: "fraction",
  },
  {
    id: "q-denominator",
    type: "choice",
    question: "Что показывает знаменатель дроби 1/7?",
    options: [
      "Взяли 7 частей из 7",
      "Целое разделили на 7 равных частей",
      "Взяли 7 целых",
    ],
    correct: 1,
    hint: "Знаменатель показывает, на сколько равных долей делят целое: здесь на 7 долей.",
  },
  {
    id: "p-four",
    type: "paint",
    question: "Целое разделили на 4 равные доли. Закрасьте одну долю.",
    segments: 4,
    need: 1,
    hint: "Нужно закрасить 1 долю из 4 — это 1/4.",
  },
  {
    id: "p-eight",
    type: "paint",
    question: "Закрасьте 3/8 полоски.",
    segments: 8,
    need: 3,
    hint: "Числитель 3 — значит, нужно закрасить 3 доли из 8.",
  },
  {
    id: "f-fill",
    type: "fill",
    question: "Заполните пропуски.",
    fields: [
      { label: "половина — это", answer: "1/2" },
      { label: "треть — это", answer: "1/3" },
      { label: "четверть — это", answer: "1/4" },
    ],
    hint: "Половина — 1/2, треть — 1/3, четверть — 1/4. Вводи дробь через слэш, например 1/2.",
  },
  {
    id: "q-circle",
    type: "choice",
    question: "Какая часть круга закрашена?",
    options: ["1/2", "1/3", "1/4", "2/4"],
    correct: 2,
    hint: "Круг разделили на 4 равные части, закрашена одна — это 1/4.",
    visual: "circleQuarter",
  },
  {
    id: "p-six",
    type: "paint",
    question: "Полоску разделили на 6 равных долей. Закрасьте 6/6 полоски.",
    segments: 6,
    need: 6,
    hint: "6/6 — это все шесть долей, целое.",
  },
  {
    id: "t-equal",
    type: "theory",
    title: "Когда дробь равна единице",
    text: "Если числитель и знаменатель равны, дробь равна 1. Например, 4/4 = 1, 8/8 = 1.",
  },
  {
    id: "q-five-fifths",
    type: "choice",
    question: "Чему равно 5/5?",
    options: ["0", "1", "5", "1/5"],
    correct: 1,
    hint: "Когда числитель равен знаменателю, дробь равна 1.",
  },
];

function CircleDiameter() {
  return (
    <svg viewBox="0 0 200 200" className="w-40 h-40 mx-auto my-4">
      <circle cx="100" cy="100" r="80" fill="#0a1430" stroke="#00f0ff" strokeWidth="4" />
      <path d="M30 140 A80 80 0 0 1 170 60" fill="none" stroke="rgba(34,211,238,0.25)" strokeWidth="40" />
      <line x1="30" y1="140" x2="170" y2="60" stroke="#e6f7ff" strokeWidth="3" />
      <text x="18" y="152" fill="#e6f7ff" fontSize="16">A</text>
      <text x="170" y="55" fill="#e6f7ff" fontSize="16">B</text>
    </svg>
  );
}

function FractionVisual() {
  return (
    <div className="flex items-center justify-center gap-6 my-4">
      <div className="text-center">
        <div className="text-4xl font-extrabold text-cyan-300">3</div>
        <div className="w-16 h-0.5 bg-cyan-300 mx-auto my-1" />
        <div className="text-4xl font-extrabold text-purple-300">4</div>
      </div>
      <div className="text-sm text-slate-300 space-y-1">
        <div>3 — числитель: сколько частей взяли</div>
        <div>4 — знаменатель: на сколько частей разделили</div>
      </div>
    </div>
  );
}

function CircleQuarter() {
  return (
    <svg viewBox="0 0 200 200" className="w-40 h-40 mx-auto my-4">
      <circle cx="100" cy="100" r="80" fill="#0a1430" stroke="#00f0ff" strokeWidth="4" />
      <path d="M100 100 L100 20 A80 80 0 0 1 180 100 Z" fill="rgba(168,85,247,0.5)" />
      <line x1="100" y1="20" x2="100" y2="180" stroke="#00f0ff" strokeWidth="2" />
      <line x1="20" y1="100" x2="180" y2="100" stroke="#00f0ff" strokeWidth="2" />
    </svg>
  );
}

function Feedback({
  isCorrect,
  correctText,
  hint,
  onNext,
}: {
  isCorrect: boolean;
  correctText?: string;
  hint?: string;
  onNext: () => void;
}) {
  return (
    <div
      className={`mt-4 p-4 rounded-xl border ${
        isCorrect ? "border-green-400/40 bg-green-400/10" : "border-red-400/40 bg-red-400/10"
      }`}
    >
      {isCorrect ? (
        <div className="flex items-center gap-2 text-green-300 font-bold">
          <span className="w-6 h-6 rounded-full bg-green-500 text-black flex items-center justify-center">✓</span>
          Верно!
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-2 text-red-300 font-bold">
            <span className="w-6 h-6 rounded-full bg-red-500 text-black flex items-center justify-center">✕</span>
            Неверно
          </div>
          {correctText && <div className="text-sm text-slate-300 mt-2">{correctText}</div>}
          {hint && <div className="text-sm text-slate-400 mt-1">{hint}</div>}
        </div>
      )}
      <button onClick={onNext} className="mt-4 cyber-btn px-6 py-2 rounded-xl font-bold">
        Дальше →
      </button>
    </div>
  );
}

function TheoryView({ step, onNext }: { step: TheoryStep; onNext: () => void }) {
  return (
    <div>
      <h2 className="text-2xl font-extrabold neon-text mb-3">{step.title}</h2>
      <p className="text-slate-300 mb-4 whitespace-pre-line">{step.text}</p>
      {step.visual === "circle2" && <CircleDiameter />}
      {step.visual === "fraction" && <FractionVisual />}
      <button onClick={onNext} className="mt-6 cyber-btn px-6 py-3 rounded-xl font-bold">
        Понятно, дальше →
      </button>
    </div>
  );
}

function ChoiceTask({
  step,
  onNext,
  onAnswer,
}: {
  step: ChoiceStep;
  onNext: () => void;
  onAnswer: (c: boolean) => void;
}) {
  const answeredRef = useRef(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handle = (idx: number) => {
    if (checked) return;
    setSelected(idx);
    const correct = idx === step.correct;
    setChecked(true);
    setIsCorrect(correct);
    if (!answeredRef.current) {
      answeredRef.current = true;
      onAnswer(correct);
    }
  };

  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-cyan-300/80 mb-2">Вопрос</div>
      <h2 className="text-xl md:text-2xl font-extrabold mb-4 text-slate-100">{step.question}</h2>
      {step.visual === "circleQuarter" && <CircleQuarter />}
      <div className="space-y-3 mt-4">
        {step.options.map((opt, i) => {
          let cls = "border-slate-700 bg-slate-900/40 hover:border-cyan-400/50";
          if (checked) {
            if (i === step.correct) cls = "border-green-400 bg-green-400/10";
            else if (i === selected) cls = "border-red-400 bg-red-400/10";
            else cls = "border-slate-800 bg-slate-900/20 opacity-60";
          }
          return (
            <button
              key={i}
              onClick={() => handle(i)}
              disabled={checked}
              className={`w-full text-left p-4 rounded-xl border transition ${cls}`}
            >
              <span className="font-bold text-cyan-300 mr-2">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          );
        })}
      </div>
      {checked && (
        <Feedback
          isCorrect={isCorrect}
          correctText={`Правильный ответ: ${step.options[step.correct]}`}
          hint={step.hint}
          onNext={onNext}
        />
      )}
    </div>
  );
}

function PaintTask({
  step,
  onNext,
  onAnswer,
}: {
  step: PaintStep;
  onNext: () => void;
  onAnswer: (c: boolean) => void;
}) {
  const answeredRef = useRef(false);
  const [painted, setPainted] = useState<boolean[]>(Array(step.segments).fill(false));
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const toggle = (i: number) => {
    if (checked && isCorrect) return;
    setPainted((prev) => prev.map((v, j) => (j === i ? !v : v)));
    if (checked) setChecked(false);
  };

  const count = painted.filter(Boolean).length;

  const check = () => {
    const correct = count === step.need;
    setChecked(true);
    setIsCorrect(correct);
    if (!answeredRef.current) {
      answeredRef.current = true;
      onAnswer(correct);
    }
  };

  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-cyan-300/80 mb-2">Практика</div>
      <h2 className="text-xl md:text-2xl font-extrabold mb-4 text-slate-100">{step.question}</h2>
      <div className="flex gap-2 justify-center my-6 flex-wrap">
        {Array.from({ length: step.segments }).map((_, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className={`w-12 h-16 rounded-md border-2 transition ${
              painted[i] ? "bg-green-500 border-green-400" : "bg-slate-900/60 border-slate-600"
            }`}
            aria-label={`Доля ${i + 1}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={check} className="cyber-btn px-6 py-2 rounded-xl font-bold">
          Проверить
        </button>
        <button
          onClick={() => setShowHint((v) => !v)}
          className="text-sm text-cyan-300 hover:underline"
        >
          Подсказка
        </button>
      </div>
      {showHint && !checked && <div className="mt-3 text-sm text-slate-400">{step.hint}</div>}
      {checked && (
        <Feedback
          isCorrect={isCorrect}
          correctText={isCorrect ? undefined : `Нужно закрасить ${step.need} из ${step.segments} долей.`}
          hint={step.hint}
          onNext={onNext}
        />
      )}
    </div>
  );
}

function FillTask({
  step,
  onNext,
  onAnswer,
}: {
  step: FillStep;
  onNext: () => void;
  onAnswer: (c: boolean) => void;
}) {
  const answeredRef = useRef(false);
  const [values, setValues] = useState<string[]>(step.fields.map(() => ""));
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const normalize = (s: string) => s.trim().replace(/\s+/g, "").replace(",", ".");

  const check = () => {
    const correct = step.fields.every((f, i) => normalize(values[i]) === f.answer);
    setChecked(true);
    setIsCorrect(correct);
    if (!answeredRef.current) {
      answeredRef.current = true;
      onAnswer(correct);
    }
  };

  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-cyan-300/80 mb-2">Заполните пропуски</div>
      <h2 className="text-xl md:text-2xl font-extrabold mb-4 text-slate-100">{step.question}</h2>
      <div className="space-y-4 my-6">
        {step.fields.map((f, i) => (
          <div key={i} className="flex items-center gap-3">
            <label className="text-slate-200">{f.label}</label>
            <input
              value={values[i]}
              onChange={(e) => {
                const v = [...values];
                v[i] = e.target.value;
                setValues(v);
                if (checked) setChecked(false);
              }}
              placeholder="например, 1/2"
              className="w-28 bg-slate-900/70 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
            />
          </div>
        ))}
      </div>
      <button onClick={check} className="cyber-btn px-6 py-2 rounded-xl font-bold">
        Проверить
      </button>
      {checked && (
        <Feedback
          isCorrect={isCorrect}
          correctText={
            isCorrect
              ? undefined
              : `Правильные ответы: ${step.fields.map((f) => f.answer).join(", ")}`
          }
          hint={step.hint}
          onNext={onNext}
        />
      )}
    </div>
  );
}

function TaskView({
  step,
  onNext,
  onAnswer,
}: {
  step: ChoiceStep | PaintStep | FillStep;
  onNext: () => void;
  onAnswer: (c: boolean) => void;
}) {
  if (step.type === "choice") return <ChoiceTask step={step} onNext={onNext} onAnswer={onAnswer} />;
  if (step.type === "paint") return <PaintTask step={step} onNext={onNext} onAnswer={onAnswer} />;
  return <FillTask step={step} onNext={onNext} onAnswer={onAnswer} />;
}

export default function MathTrainer() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  const totalTasks = useMemo(() => steps.filter((s) => s.type !== "theory").length, []);
  const current = steps[index];

  const handleAnswer = async (correct: boolean) => {
    if (correct) setScore((s) => s + 1);
    if (user) {
      try {
        await supabase.from("trainer_attempts").insert({
          user_id: user.id,
          subject: "math",
          question_id: current.id,
          is_correct: correct,
        });
      } catch {}
    }
  };

  const handleNext = () => {
    if (index < steps.length - 1) setIndex((i) => i + 1);
    else setFinished(true);
  };

  const restart = () => {
    setIndex(0);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const percent = totalTasks > 0 ? Math.round((score / totalTasks) * 100) : 0;
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-panel max-w-lg w-full p-8 text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h1 className="text-2xl font-extrabold neon-text mb-2">Тренажёр пройден!</h1>
          <p className="text-slate-300 mb-6">
            Правильных ответов: <b>{score}</b> из {totalTasks} ({percent}%)
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={restart} className="cyber-btn px-6 py-3 rounded-xl font-bold">
              Пройти снова
            </button>
            <Link
              href="/learn"
              className="px-6 py-3 rounded-xl font-bold border border-cyan-400/40 text-cyan-300"
            >
              Все тренажёры
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let content;
  if (current.type === "theory") {
    content = <TheoryView key={current.id} step={current} onNext={handleNext} />;
  } else {
    content = (
      <TaskView key={current.id} step={current} onNext={handleNext} onAnswer={handleAnswer} />
    );
  }

  return (
    <div className="min-h-screen p-4">
      <nav className="glass-panel p-4 mb-6 flex justify-between items-center max-w-4xl mx-auto">
        <Link href="/" className="text-xl font-extrabold neon-text">
          IQAcadem
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/learn" className="text-slate-300 hover:text-cyan-300">
            ← Все тренажёры
          </Link>
          <Link href="/dashboard" className="text-slate-300 hover:text-cyan-300">
            Кабинет
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto">
        <div className="glass-panel p-6 md:p-8">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>
              Шаг {index + 1} из {steps.length}
            </span>
            <span>
              Правильно: {score} из {totalTasks}
            </span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full mb-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all"
              style={{ width: `${((index + 1) / steps.length) * 100}%` }}
            />
          </div>
          {content}
        </div>
      </main>
    </div>
  );
}
