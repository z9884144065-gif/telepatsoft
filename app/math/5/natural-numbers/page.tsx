
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { supabase } from "../../../../../lib/supabase";
import ThemeToggle from "../../../../../components/ThemeToggle";

import {
  findItemTopic,
} from "../../../../../lib/math5NaturalNumbers";

import type {
  Step,
  TheoryStep,
  ChoiceStep,
  PaintStep,
  FillStep,
} from "../../../../../lib/mathTrainerData";

type Feedback = {
  correct: boolean;
  message: string;
};

function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(",", ".");
}

function VisualAid({ visual }: { visual?: string }) {
  if (!visual) return null;

  if (visual.startsWith("http://") || visual.startsWith("https://")) {
    return (
      <div className="my-6 flex justify-center">
        <img
          src={visual}
          alt="Иллюстрация к уроку"
          className="max-h-64 max-w-full rounded-2xl object-contain"
        />
      </div>
    );
  }

  if (visual === "circle2") {
    return (
      <div className="my-6 flex justify-center">
        <div className="relative h-36 w-36 rounded-full overflow-hidden border-4 border-cyan-300">
          <div className="grid h-full grid-cols-2">
            <div className="bg-cyan-400/80 border-r-2 border-slate-950" />
            <div className="bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  if (visual === "circleQuarter") {
    return (
      <div className="my-6 flex justify-center">
        <div
          className="h-36 w-36 rounded-full border-4 border-cyan-300"
          style={{
            background:
              "conic-gradient(#22d3ee 0deg 90deg, #334155 90deg 360deg)",
          }}
        />
      </div>
    );
  }

  if (visual === "fraction") {
    return (
      <div className="my-6 flex justify-center">
        <div className="rounded-2xl border border-cyan-400/30 bg-slate-900/70 p-6 text-center">
          <div className="text-5xl font-extrabold text-cyan-300">
            3
          </div>
          <div className="my-2 h-1 w-16 bg-cyan-300" />
          <div className="text-5xl font-extrabold text-white">
            4
          </div>
          <div className="mt-3 text-sm text-slate-400">
            Числитель и знаменатель
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-5 rounded-xl border border-cyan-400/20 bg-slate-900/60 p-4 text-center text-cyan-200">
      {visual}
    </div>
  );
}

function TheoryContent({
  step,
}: {
  step: TheoryStep;
}) {
  return (
    <div>
      <div className="mb-4 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
        Теория
      </div>

      <h2 className="mb-5 text-2xl font-extrabold text-white md:text-3xl">
        {step.title}
      </h2>

      <div className="whitespace-pre-line text-base leading-8 text-slate-300 md:text-lg">
        {step.text}
      </div>

      <VisualAid visual={step.visual} />
    </div>
  );
}

function ChoiceContent({
  step,
  selected,
  onSelect,
  disabled,
}: {
  step: ChoiceStep;
  selected: number | null;
  onSelect: (value: number) => void;
  disabled: boolean;
}) {
  return (
    <div>
      <div className="mb-4 inline-flex rounded-full border border-purple-400/30 bg-purple-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-purple-300">
        Выбери ответ
      </div>

      <h2 className="mb-6 text-xl font-bold leading-relaxed text-white md:text-2xl">
        {step.question}
      </h2>

      <VisualAid visual={step.visual} />

      <div className="space-y-3">
        {step.options.map((option, index) => {
          const active = selected === index;

          return (
            <button
              key={`${step.id}-${index}`}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(index)}
              className={`w-full rounded-xl border p-4 text-left transition ${
                active
                  ? "border-cyan-300 bg-cyan-400/15 text-cyan-200"
                  : "border-slate-700 bg-slate-900/60 text-slate-200 hover:border-cyan-400/60"
              } ${
                disabled ? "cursor-not-allowed opacity-70" : ""
              }`}
            >
              <span className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-sm font-bold text-cyan-300">
                {String.fromCharCode(65 + index)}
              </span>

              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PaintContent({
  step,
  selected,
  onToggle,
  disabled,
}: {
  step: PaintStep;
  selected: number[];
  onToggle: (index: number) => void;
  disabled: boolean;
}) {
  return (
    <div>
      <div className="mb-4 inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
        Интерактивное задание
      </div>

      <h2 className="mb-6 text-xl font-bold leading-relaxed text-white md:text-2xl">
        {step.question}
      </h2>

      <div className="mb-5 text-sm text-slate-400">
        Выбрано: {selected.length} из {step.segments}
        {" · "}
        Нужно закрасить: {step.need}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from(
          { length: step.segments },
          (_, index) => {
            const active = selected.includes(index);

            return (
              <button
                key={`${step.id}-${index}`}
                type="button"
                disabled={disabled}
                onClick={() => onToggle(index)}
                aria-label={`Доля ${index + 1}`}
                className={`aspect-square rounded-xl border-2 transition ${
                  active
                    ? "border-cyan-300 bg-cyan-400 shadow-lg shadow-cyan-400/20"
                    : "border-slate-600 bg-slate-800 hover:border-cyan-400"
                }`}
              >
                <span
                  className={`text-xl font-bold ${
                    active ? "text-slate-950" : "text-slate-400"
                  }`}
                >
                  {index + 1}
                </span>
              </button>
            );
          }
        )}
      </div>

      <div className="mt-5 text-sm text-slate-400">
        Нажимай на части, чтобы закрасить их.
      </div>
    </div>
  );
}

function FillContent({
  step,
  values,
  onChange,
  disabled,
}: {
  step: FillStep;
  values: string[];
  onChange: (index: number, value: string) => void;
  disabled: boolean;
}) {
  return (
    <div>
      <div className="mb-4 inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
        Введи ответ
      </div>

      <h2 className="mb-6 text-xl font-bold leading-relaxed text-white md:text-2xl">
        {step.question}
      </h2>

      <div className="space-y-4">
        {step.fields.map((field, index) => (
          <div key={`${step.id}-${index}`}>
            <label className="mb-2 block text-sm text-slate-300">
              {field.label}
            </label>

            <input
              type="text"
              value={values[index] || ""}
              disabled={disabled}
              onChange={(event) =>
                onChange(index, event.target.value)
              }
              placeholder="Введи ответ..."
              className="w-full rounded-xl border border-slate-600 bg-slate-950/80 p-4 text-lg text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function LessonPlayer() {
  const searchParams = useSearchParams();

  const chapter = searchParams.get("chapter") || "";
  const item = searchParams.get("item") || "";

  const topic = findItemTopic(chapter, item);

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, number>
  >({});
  const [painted, setPainted] = useState<
    Record<string, number[]>
  >({});
  const [answers, setAnswers] = useState<
    Record<string, string[]>
  >({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  if (!topic) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
        <div className="glass-panel p-8">
          <div className="mb-4 text-5xl">🔎</div>

          <h1 className="mb-3 text-2xl font-extrabold text-white">
            Урок не найден
          </h1>

          <p className="mb-6 text-slate-400">
            Проверь ссылку или вернись к списку уроков.
          </p>

          <Link
            href="/math/5/natural-numbers"
            className="cyber-btn inline-block rounded-xl px-6 py-3 font-bold"
          >
            К списку уроков
          </Link>
        </div>
      </main>
    );
  }

  const steps = topic.steps;
  const currentStep: Step | undefined = steps[stepIndex];

  const interactiveCount = steps.filter(
    (step) => step.type !== "theory"
  ).length;

  const score =
    interactiveCount === 0
      ? 100
      : Math.round((correctCount / interactiveCount) * 100);

  const goNext = async () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex((current) => current + 1);
      setFeedback(null);
      setChecked(false);
      return;
    }

    await finishLesson();
  };

  const finishLesson = async () => {
    if (finished || saving) return;

    setSaving(true);
    setFinished(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        setSaveMessage(
          "Не удалось проверить авторизацию. Результат показан, но прогресс не сохранён."
        );
        return;
      }

      if (!user) {
        setSaveMessage(
          "Войди в аккаунт, чтобы сохранять результаты уроков."
        );
        return;
      }

      const { error } = await supabase
        .from("user_progress")
        .upsert(
          {
            user_id: user.id,
            lesson_id: topic.id,
            completed: true,
            score,
          },
          {
            onConflict: "user_id, lesson_id",
          }
        );

      if (error) {
        setSaveMessage(
          "Урок пройден, но не удалось сохранить результат: " +
            error.message
        );
      } else {
        setSaveMessage("Результат успешно сохранён!");
      }
    } catch {
      setSaveMessage(
        "Не удалось сохранить результат. Проверь соединение и попробуй позже."
      );
    } finally {
      setSaving(false);
    }
  };

  const checkAnswer = () => {
    if (!currentStep || checked) return;

    let correct = false;
    let hint = "";

    if (currentStep.type === "choice") {
      const selected = selectedOptions[currentStep.id];

      if (selected === undefined) {
        setFeedback({
          correct: false,
          message: "Сначала выбери один из вариантов.",
        });
        return;
      }

      correct = selected === currentStep.correct;
      hint = currentStep.hint;
    }

    if (currentStep.type === "paint") {
      const selected = painted[currentStep.id] || [];

      correct = selected.length === currentStep.need;
      hint = currentStep.hint;
    }

    if (currentStep.type === "fill") {
      const values = answers[currentStep.id] || [];

      correct = currentStep.fields.every(
        (field, index) =>
          normalizeAnswer(values[index] || "") ===
          normalizeAnswer(field.answer)
      );

      hint = currentStep.hint;
    }

    setChecked(true);

    if (correct) {
      setCorrectCount((count) => count + 1);

      setFeedback({
        correct: true,
        message: "Правильно! Отличная работа.",
      });
    } else {
      setFeedback({
        correct: false,
        message: "Пока неверно. " + hint,
      });
    }
  };

  const retry = () => {
    setChecked(false);
    setFeedback(null);
  };

  const selectOption = (index: number) => {
    if (!currentStep || checked) return;

    setSelectedOptions((previous) => ({
      ...previous,
      [currentStep.id]: index,
    }));
  };

  const togglePaint = (index: number) => {
    if (!currentStep || checked) return;

    setPainted((previous) => {
      const current = previous[currentStep.id] || [];

      const next = current.includes(index)
        ? current.filter((value) => value !== index)
        : [...current, index];

      return {
        ...previous,
        [currentStep.id]: next,
      };
    });
  };

  const changeField = (index: number, value: string) => {
    if (!currentStep || checked) return;

    setAnswers((previous) => {
      const current = [
        ...(previous[currentStep.id] || []),
      ];

      current[index] = value;

      return {
        ...previous,
        [currentStep.id]: current,
      };
    });
  };

  if (finished) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="glass-panel p-8 text-center md:p-12">
          <div className="mb-5 text-6xl">🏆</div>

          <div className="mb-3 text-sm font-bold uppercase tracking-widest text-cyan-300">
            Результат урока
          </div>

          <h1 className="mb-4 text-3xl font-extrabold text-white">
            Урок завершён!
          </h1>

          <div className="mx-auto mb-6 flex h-36 w-36 items-center justify-center rounded-full border-4 border-cyan-400 bg-cyan-400/10">
            <div>
              <div className="text-4xl font-extrabold text-cyan-300">
                {score}%
              </div>
              <div className="text-xs text-slate-400">
                результат
              </div>
            </div>
          </div>

          <p className="mb-3 text-slate-300">
            Правильных ответов:{" "}
            <strong className="text-white">
              {correctCount} из {interactiveCount}
            </strong>
          </p>

          <p className="mb-7 text-lg font-bold text-white">
            {topic.title}
          </p>

          {saving && (
            <p className="mb-5 text-sm text-cyan-300">
              Сохраняем результат...
            </p>
          )}

          {saveMessage && (
            <p className="mb-6 text-sm text-slate-300">
              {saveMessage}
            </p>
          )}

          <Link
            href="/math/5/natural-numbers"
            className="cyber-btn inline-block rounded-xl px-7 py-3 font-bold"
          >
            Вернуться к урокам
          </Link>
        </div>
      </main>
    );
  }

  if (!currentStep) {
    return null;
  }

  const progress =
    ((stepIndex + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen text-slate-100">
      <nav className="glass-panel m-3 flex flex-wrap items-center justify-between gap-4 p-4">
        <Link
          href="/math/5/natural-numbers"
          className="text-2xl font-extrabold tracking-tight"
        >
          <span className="neon-text">IQ</span>Academ
        </Link>

        <div className="flex items-center gap-5 text-sm text-slate-300">
          <Link href="/learn" className="hover:text-cyan-300">
            Учиться
          </Link>

          <Link
            href="/dashboard"
            className="hover:text-cyan-300"
          >
            Кабинет
          </Link>

          <ThemeToggle />
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-6 md:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/math/5/natural-numbers"
            className="text-sm text-cyan-300 hover:underline"
          >
            ← К списку уроков
          </Link>

          <div className="text-sm text-slate-400">
            Этап {stepIndex + 1} из {steps.length}
          </div>
        </div>

        <div className="glass-panel mb-6 p-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-xs uppercase tracking-widest text-slate-400">
              {topic.description}
            </span>

            <span className="text-sm font-bold text-cyan-300">
              {Math.round(progress)}%
            </span>
          </div>

          <h1 className="mb-4 text-2xl font-extrabold text-white md:text-3xl">
            {topic.title}
          </h1>

          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <section className="glass-panel min-h-[380px] p-5 md:p-9">
          {currentStep.type === "theory" && (
            <TheoryContent step={currentStep} />
          )}

          {currentStep.type === "choice" && (
            <ChoiceContent
              step={currentStep}
              selected={
                selectedOptions[currentStep.id] ?? null
              }
              onSelect={selectOption}
              disabled={checked && !!feedback?.correct}
            />
          )}

          {currentStep.type === "paint" && (
            <PaintContent
              step={currentStep}
              selected={painted[currentStep.id] || []}
              onToggle={togglePaint}
              disabled={checked && !!feedback?.correct}
            />
          )}

          {currentStep.type === "fill" && (
            <FillContent
              step={currentStep}
              values={answers[currentStep.id] || []}
              onChange={changeField}
              disabled={checked && !!feedback?.correct}
            />
          )}

          {feedback && (
            <div
              className={`mt-7 rounded-xl border p-4 ${
                feedback.correct
                  ? "border-green-400/30 bg-green-400/10 text-green-300"
                  : "border-amber-400/30 bg-amber-400/10 text-amber-200"
              }`}
            >
              <div className="font-bold">
                {feedback.correct ? "✓ Верно" : "Попробуй ещё"}
              </div>

              <p className="mt-1 text-sm leading-6">
                {feedback.message}
              </p>
            </div>
          )}

          <div className="mt-9 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              {currentStep.type === "theory"
                ? "Изучи материал и переходи дальше"
                : "Выполни задание и проверь ответ"}
            </div>

            {currentStep.type === "theory" ? (
              <button
                type="button"
                onClick={goNext}
                className="cyber-btn rounded-xl px-7 py-3 font-bold"
              >
                {stepIndex === steps.length - 1
                  ? "Завершить урок"
                  : "Далее →"}
              </button>
            ) : !checked ? (
              <button
                type="button"
                onClick={checkAnswer}
                className="cyber-btn rounded-xl px-7 py-3 font-bold"
              >
                Проверить ответ
              </button>
            ) : feedback?.correct ? (
              <button
                type="button"
                onClick={goNext}
                className="cyber-btn rounded-xl px-7 py-3 font-bold"
              >
                {stepIndex === steps.length - 1
                  ? "Завершить урок"
                  : "Следующий этап →"}
              </button>
            ) : (
              <button
                type="button"
                onClick={retry}
                className="rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-7 py-3 font-bold text-cyan-300 hover:bg-cyan-400/20"
              >
                Попробовать ещё раз
              </button>
            )}
          </div>
        </section>

        <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
          <span>
            Правильных ответов: {correctCount}
          </span>

          <span>
            IQ Academy · Математика
          </span>
        </div>
      </main>
    </div>
  );
}

export default function NaturalNumbersPlayerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen p-10 text-center text-cyan-300">
          Загружаем урок...
        </div>
      }
    >
      <LessonPlayer />
    </Suspense>
  );
}
