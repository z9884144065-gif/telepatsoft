
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { supabase } from "../../../../../lib/supabase";
import ThemeToggle from "../../../../../components/ThemeToggle";
import {
  chapters,
  findItemTopic,
  type ModuleItem,
} from "../../../../../lib/math5NaturalNumbers";
import type { Step } from "../../../../../lib/mathTrainerData";

type StepFeedback = {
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

export default function MathLessonPlayer() {
  const router = useRouter();

  const [chapterSlug, setChapterSlug] = useState("");
  const [itemSlug, setItemSlug] = useState("");
  const [paramsReady, setParamsReady] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [selectedSegments, setSelectedSegments] = useState<number[]>([]);
  const [fillAnswers, setFillAnswers] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<StepFeedback | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const [skipped, setSkipped] = useState(false);

  // Получаем параметры текущего урока из адресной строки.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    setChapterSlug(params.get("chapter") || "");
    setItemSlug(params.get("item") || "");
    setParamsReady(true);
  }, []);

  const topic = useMemo(() => {
    if (!chapterSlug || !itemSlug) return null;
    return findItemTopic(chapterSlug, itemSlug);
  }, [chapterSlug, itemSlug]);

  const currentItem: ModuleItem | undefined = useMemo(() => {
    const chapter = chapters.find((item) => item.slug === chapterSlug);
    if (!chapter) return undefined;

    return (
      chapter.lessons.find((item) => item.slug === itemSlug) ||
      chapter.tests.find((item) => item.slug === itemSlug)
    );
  }, [chapterSlug, itemSlug]);

  const steps: Step[] = topic?.steps ?? [];

  const currentStep = steps[stepIndex];

  const allLessons = useMemo(
    () =>
      chapters.flatMap((chapter) =>
        chapter.lessons.map((lesson) => ({
          chapterSlug: chapter.slug,
          item: lesson,
        }))
      ),
    []
  );

  const allTests = useMemo(
    () =>
      chapters.flatMap((chapter) =>
        chapter.tests.map((test) => ({
          chapterSlug: chapter.slug,
          item: test,
        }))
      ),
    []
  );

  const currentSequence = currentItem?.kind === "test" ? allTests : allLessons;

  const currentPosition = currentSequence.findIndex(
    (entry) =>
      entry.chapterSlug === chapterSlug &&
      entry.item.id === currentItem?.id
  );

  const previousEntry =
    currentPosition > 0 ? currentSequence[currentPosition - 1] : null;

  const nextEntry =
    currentPosition >= 0
      ? currentSequence[currentPosition + 1] ?? null
      : null;

  const nextUrl = nextEntry
    ? `/math/5/natural-numbers/player?chapter=${encodeURIComponent(
        nextEntry.chapterSlug
      )}&item=${encodeURIComponent(nextEntry.item.slug)}`
    : "/math/5/natural-numbers";

  const previousUrl = previousEntry
    ? `/math/5/natural-numbers/player?chapter=${encodeURIComponent(
        previousEntry.chapterSlug
      )}&item=${encodeURIComponent(previousEntry.item.slug)}`
    : "/math/5/natural-numbers";

  const storageKey = `m5nn-progress-${userId || "guest"}-${currentItem?.id || "unknown"}`;

  const resetStepAnswer = useCallback(() => {
    setSelectedChoice(null);
    setSelectedSegments([]);
    setFillAnswers([]);
    setFeedback(null);
  }, []);

  // Загружаем пользователя, завершение и сохранённый шаг.
  useEffect(() => {
    if (!paramsReady || !currentItem || !topic) return;

    let cancelled = false;

    async function loadLesson() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        const currentUserId = user?.id ?? null;

        if (cancelled) return;

        setUserId(currentUserId);

        const key = `m5nn-progress-${currentUserId || "guest"}-${currentItem!.id}`;

        let savedStep = 0;
        let locallyCompleted = false;

        try {
          const saved = localStorage.getItem(key);

          if (saved) {
            const parsed = JSON.parse(saved);

            if (typeof parsed.step === "number") {
              savedStep = parsed.step;
            }

            locallyCompleted = parsed.completed === true;
          }
        } catch {
          savedStep = 0;
        }

        let cloudCompleted = false;

        if (currentUserId) {
          const { data, error: progressError } = await supabase
            .from("user_progress")
            .select("lesson_id")
            .eq("user_id", currentUserId)
            .eq("lesson_id", currentItem!.id)
            .limit(1);

          if (progressError) throw progressError;

          cloudCompleted = (data?.length ?? 0) > 0;
        }

        if (cancelled) return;

        setCompleted(locallyCompleted || cloudCompleted);
        setStepIndex(
          Math.min(Math.max(savedStep, 0), Math.max(topic!.steps.length - 1, 0))
        );
      } catch (err) {
        console.error("Ошибка загрузки урока:", err);

        if (!cancelled) {
          setError(
            "Не удалось загрузить прогресс. Проверь подключение к интернету."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLesson();

    return () => {
      cancelled = true;
    };
  }, [paramsReady, currentItem, topic]);

  // Сохраняем номер текущего шага в браузере.
  useEffect(() => {
    if (!paramsReady || !currentItem || loading || completed) return;

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          step: stepIndex,
          completed: false,
        })
      );
    } catch (err) {
      console.error("Не удалось сохранить позицию урока:", err);
    }
  }, [
    paramsReady,
    currentItem,
    loading,
    completed,
    storageKey,
    stepIndex,
  ]);

  const goToStep = (index: number) => {
    setStepIndex(index);
    resetStepAnswer();
  };

  const saveCompletion = async () => {
    if (!currentItem || saving) return;

    setSaving(true);
    setError("");

    try {
      if (userId) {
        const { error: saveError } = await supabase
          .from("user_progress")
          .upsert(
            {
              user_id: userId,
              lesson_id: currentItem.id,
              completed: true,
              score: correctCount,
            },
            {
              onConflict: "user_id, lesson_id",
            }
          );

        if (saveError) throw saveError;
      }

      localStorage.setItem(
        storageKey,
        JSON.stringify({
          step: steps.length - 1,
          completed: true,
        })
      );

      setCompleted(true);
    } catch (err) {
      console.error("Ошибка сохранения результата:", err);
      setError(
        "Не удалось сохранить результат в аккаунт. Попробуй завершить урок ещё раз."
      );
    } finally {
      setSaving(false);
    }
  };

  const continueLesson = async () => {
    if (stepIndex < steps.length - 1) {
      goToStep(stepIndex + 1);
      return;
    }

    await saveCompletion();
  };

  // Проверка текущего задания.
  const checkAnswer = () => {
    if (!currentStep) return;

    let isCorrect = false;
    let message = "";

    if (currentStep.type === "choice") {
      if (selectedChoice === null) {
        setFeedback({
          correct: false,
          message: "Сначала выбери один из вариантов ответа.",
        });
        return;
      }

      isCorrect = selectedChoice === currentStep.correct;
      message = isCorrect
        ? "Правильно! Отличная работа."
        : `Пока неверно. Подсказка: ${currentStep.hint}`;
    }

    if (currentStep.type === "paint") {
      isCorrect = selectedSegments.length === currentStep.need;

      message = isCorrect
        ? "Верно! Количество закрашенных долей правильное."
        : `Нужно выбрать ${currentStep.need} долей. ${currentStep.hint}`;
    }

    if (currentStep.type === "fill") {
      const fields = currentStep.fields;

      if (fillAnswers.length !== fields.length) {
        setFeedback({
          correct: false,
          message: "Заполни все поля ответа.",
        });
        return;
      }

      isCorrect = fields.every(
        (field, index) =>
          normalizeAnswer(fillAnswers[index] || "") ===
          normalizeAnswer(field.answer)
      );

      message = isCorrect
        ? "Правильно! Ответ принят."
        : `Ответ пока неверный. Подсказка: ${currentStep.hint}`;
    }

    setFeedback({
      correct: isCorrect,
      message,
    });

    if (isCorrect) {
      setCorrectCount((count) => count + 1);
    }
  };

  // Пропуск всего урока. Он не засчитывается как завершённый.
  const skipLesson = () => {
    if (!currentItem) return;

    try {
      localStorage.setItem(
        `m5nn-skipped-${userId || "guest"}-${currentItem.id}`,
        "true"
      );
    } catch (err) {
      console.error(err);
    }

    setSkipped(true);
  };

  const goNextAfterSkip = () => {
    router.push(nextUrl);
  };

  if (!paramsReady || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-slate-100">
        <div className="glass-panel p-8 text-center">
          <div className="text-3xl mb-3">📘</div>
          <div className="font-bold">Загружаем урок...</div>
          <div className="text-sm text-slate-400 mt-2">
            Восстанавливаем твой прогресс
          </div>
        </div>
      </main>
    );
  }

  if (!topic || !currentItem) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 text-slate-100">
        <div className="glass-panel p-8 max-w-lg text-center">
          <div className="text-3xl mb-3">🔎</div>
          <h1 className="text-xl font-bold mb-3">Урок не найден</h1>
          <p className="text-slate-400 mb-5">
            Проверь адрес страницы или вернись к списку уроков.
          </p>
          <Link
            href="/math/5/natural-numbers"
            className="cyber-btn inline-block px-5 py-3 rounded-xl"
          >
            К списку уроков
          </Link>
        </div>
      </main>
    );
  }

  const isTheory = currentStep?.type === "theory";
  const isInteractive =
    currentStep?.type === "choice" ||
    currentStep?.type === "paint" ||
    currentStep?.type === "fill";

  return (
    <div className="min-h-screen text-slate-100">
      <nav className="glass-panel m-3 p-4 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          <span className="neon-text">IQ</span>Academ
        </Link>

        <div className="flex items-center gap-4 text-sm text-slate-300">
          <Link href="/dashboard" className="hover:text-cyan-300">
            Кабинет
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <Link
            href="/math/5/natural-numbers"
            className="text-sm text-cyan-300 hover:underline"
          >
            ← Все уроки
          </Link>

          <span className="text-xs text-slate-400">
            {currentItem.kind === "test" ? "Тренажёр" : "Урок"} · 5 класс
          </span>
        </div>

        <div className="glass-panel p-5 md:p-7 mb-5">
          <div className="text-xs text-cyan-300 uppercase tracking-widest mb-2">
            {topic.description}
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold mb-5">
            {topic.title}
          </h1>

          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>
              Шаг {Math.min(stepIndex + 1, steps.length)} из {steps.length}
            </span>
            <span>
              {steps.length
                ? Math.round(((stepIndex + 1) / steps.length) * 100)
                : 0}
              %
            </span>
          </div>

          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-cyan-400 transition-all"
              style={{
                width: `${
                  steps.length
                    ? ((stepIndex + 1) / steps.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-4 mb-5 rounded-xl border border-red-400/30 bg-red-500/10 text-red-300 text-sm"
          >
            {error}
          </div>
        )}

        {completed ? (
          <div className="glass-panel p-8 text-center">
            <div className="text-5xl mb-4">🏆</div>

            <h2 className="text-2xl font-extrabold mb-3">
              Урок завершён!
            </h2>

            <p className="text-slate-300 mb-2">
              Результат сохранён.
            </p>

            <p className="text-sm text-slate-400 mb-7">
              Правильных ответов: {correctCount}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => router.push(nextUrl)}
                className="cyber-btn px-6 py-3 rounded-xl font-bold"
              >
                {nextEntry
                  ? currentItem.kind === "test"
                    ? "Следующий тест →"
                    : "Следующий урок →"
                  : "Завершить модуль"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setCompleted(false);
                  setStepIndex(0);
                  setCorrectCount(0);
                  resetStepAnswer();
                }}
                className="px-5 py-3 rounded-xl border border-cyan-400/30 text-cyan-300 hover:bg-cyan-400/10"
              >
                Повторить урок
              </button>
            </div>
          </div>
        ) : skipped ? (
          <div className="glass-panel p-8 text-center">
            <div className="text-4xl mb-4">⏭️</div>
            <h2 className="text-2xl font-extrabold mb-3">
              Урок пропущен
            </h2>
            <p className="text-slate-400 mb-6">
              Урок не засчитан как пройденный. Ты можешь вернуться к нему
              позже из списка.
            </p>
            <button
              type="button"
              onClick={goNextAfterSkip}
              className="cyber-btn px-6 py-3 rounded-xl font-bold"
            >
              Перейти дальше →
            </button>
          </div>
        ) : currentStep ? (
          <div className="glass-panel p-6 md:p-8">
            {currentStep.type === "theory" && (
              <>
                <div className="text-xs text-cyan-300 uppercase tracking-widest mb-3">
                  📘 Теория
                </div>

                <h2 className="text-xl md:text-2xl font-bold mb-5">
                  {currentStep.title}
                </h2>

                <div className="text-base leading-8 text-slate-200 whitespace-pre-line">
                  {currentStep.text}
                </div>

                {currentStep.visual && (
                  <div className="mt-6 p-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5">
                    <div className="text-xs text-cyan-300 mb-2">
                      Наглядная модель
                    </div>
                    <div className="text-lg font-bold">
                      {currentStep.visual === "circle2"
                        ? "◐ Две равные половины круга"
                        : currentStep.visual === "fraction"
                          ? "3/4 — три части из четырёх"
                          : currentStep.visual === "circleQuarter"
                            ? "◔ Одна четверть круга"
                            : currentStep.visual}
                    </div>
                  </div>
                )}
              </>
            )}

            {currentStep.type === "choice" && (
              <>
                <div className="text-xs text-cyan-300 uppercase tracking-widest mb-3">
                  🧠 Проверь себя
                </div>

                <h2 className="text-xl md:text-2xl font-bold mb-6">
                  {currentStep.question}
                </h2>

                {currentStep.visual && (
                  <div className="mb-5 p-4 rounded-xl bg-slate-900/60 border border-cyan-400/20 text-center text-lg">
                    {currentStep.visual}
                  </div>
                )}

                <div className="space-y-3">
                  {currentStep.options.map((option, index) => (
                    <button
                      key={`${currentStep.id}-${index}`}
                      type="button"
                      disabled={feedback?.correct}
                      onClick={() => {
                        setSelectedChoice(index);
                        setFeedback(null);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition ${
                        selectedChoice === index
                          ? "border-cyan-400 bg-cyan-400/10 text-cyan-200"
                          : "border-slate-700 bg-slate-900/40 hover:border-cyan-400/50"
                      }`}
                    >
                      <span className="font-bold mr-3 text-cyan-300">
                        {String.fromCharCode(65 + index)}.
                      </span>
                      {option}
                    </button>
                  ))}
                </div>
              </>
            )}

            {currentStep.type === "paint" && (
              <>
                <div className="text-xs text-cyan-300 uppercase tracking-widest mb-3">
                  🎨 Интерактивное задание
                </div>

                <h2 className="text-xl md:text-2xl font-bold mb-6">
                  {currentStep.question}
                </h2>

                <div
                  className="grid gap-2 mb-6"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(
                      currentStep.segments,
                      8
                    )}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from(
                    { length: currentStep.segments },
                    (_, index) => (
                      <button
                        key={index}
                        type="button"
                        disabled={feedback?.correct}
                        onClick={() => {
                          setSelectedSegments((previous) =>
                            previous.includes(index)
                              ? previous.filter((item) => item !== index)
                              : [...previous, index]
                          );
                          setFeedback(null);
                        }}
                        aria-label={`Доля ${index + 1}`}
                        className={`aspect-square rounded-lg border-2 transition ${
                          selectedSegments.includes(index)
                            ? "bg-cyan-400 border-cyan-200"
                            : "bg-slate-800 border-slate-600 hover:border-cyan-400"
                        }`}
                      />
                    )
                  )}
                </div>

                <div className="text-sm text-slate-400 mb-4">
                  Выбрано: {selectedSegments.length} из{" "}
                  {currentStep.need} необходимых долей.
                </div>
              </>
            )}

            {currentStep.type === "fill" && (
              <>
                <div className="text-xs text-cyan-300 uppercase tracking-widest mb-3">
                  ✍️ Введи ответ
                </div>

                <h2 className="text-xl md:text-2xl font-bold mb-6">
                  {currentStep.question}
                </h2>

                <div className="space-y-4">
                  {currentStep.fields.map((field, index) => (
                    <div key={`${currentStep.id}-${index}`}>
                      <label className="block text-sm text-slate-300 mb-2">
                        {field.label}
                      </label>

                      <input
                        value={fillAnswers[index] || ""}
                        disabled={feedback?.correct}
                        onChange={(event) => {
                          setFillAnswers((previous) => {
                            const next = [...previous];
                            next[index] = event.target.value;
                            return next;
                          });
                          setFeedback(null);
                        }}
                        className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700 focus:border-cyan-400 outline-none text-white"
                        placeholder="Твой ответ..."
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {feedback && (
              <div
                className={`mt-6 p-4 rounded-xl border text-sm ${
                  feedback.correct
                    ? "border-green-400/30 bg-green-500/10 text-green-300"
                    : "border-amber-400/30 bg-amber-500/10 text-amber-200"
                }`}
                role="status"
              >
                {feedback.message}
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-3 mt-8">
              <button
                type="button"
                onClick={() => {
                  if (stepIndex > 0) {
                    goToStep(stepIndex - 1);
                  } else {
                    router.push("/math/5/natural-numbers");
                  }
                }}
                className="px-5 py-3 rounded-xl border border-slate-600 text-slate-300 hover:border-cyan-400"
              >
                ← Назад
              </button>

              {isTheory ? (
                <button
                  type="button"
                  onClick={continueLesson}
                  disabled={saving}
                  className="cyber-btn px-6 py-3 rounded-xl font-bold disabled:opacity-50"
                >
                  {stepIndex === steps.length - 1
                    ? saving
                      ? "Сохраняем..."
                      : "Завершить урок ✓"
                    : "Следующий шаг →"}
                </button>
              ) : (
                <>
                  {!feedback?.correct && (
                    <button
                      type="button"
                      onClick={checkAnswer}
                      className="cyber-btn px-6 py-3 rounded-xl font-bold"
                    >
                      Проверить ответ
                    </button>
                  )}

                  {feedback?.correct && (
                    <button
                      type="button"
                      onClick={continueLesson}
                      disabled={saving}
                      className="cyber-btn px-6 py-3 rounded-xl font-bold disabled:opacity-50"
                    >
                      {stepIndex === steps.length - 1
                        ? saving
                          ? "Сохраняем..."
                          : "Завершить урок ✓"
                        : "Продолжить →"}
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-700/70 flex flex-wrap justify-between gap-3">
              <button
                type="button"
                onClick={skipLesson}
                className="text-sm text-slate-400 hover:text-amber-300"
              >
                Пропустить урок
              </button>

              <span className="text-xs text-slate-500">
                Прогресс шага сохраняется в этом браузере
              </span>
            </div>
          </div>
        ) : (
          <div className="glass-panel p-8 text-center">
            <h2 className="text-xl font-bold mb-4">
              В этом материале пока нет заданий
            </h2>
            <Link
              href="/math/5/natural-numbers"
              className="text-cyan-300 hover:underline"
            >
              Вернуться к списку
            </Link>
          </div>
        )}

        <div className="flex justify-between items-center gap-3 mt-6">
          {previousEntry ? (
            <button
              type="button"
              onClick={() => router.push(previousUrl)}
              className="text-sm text-slate-400 hover:text-cyan-300"
            >
              ← Предыдущий материал
            </button>
          ) : (
            <span />
          )}

          <Link
            href="/math/5/natural-numbers"
            className="text-sm text-cyan-300 hover:underline"
          >
            К списку уроков
          </Link>
        </div>
      </main>
    </div>
  );
}

