
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { supabase } from "../../../../lib/supabase";
import ThemeToggle from "../../../../components/ThemeToggle";

import {
  allItems,
  cardSets,
  chapters,
  moduleInfo,
  type CardSet,
  type ModuleItem,
} from "../../../../lib/math5NaturalNumbers";

type Tab = "lessons" | "tests" | "cards";

function ItemRow({
  item,
  chapterSlug,
  done,
  highlight,
}: {
  item: ModuleItem;
  chapterSlug: string;
  done: boolean;
  highlight: boolean;
}) {
  const href = `/math/5/natural-numbers/player?chapter=${encodeURIComponent(
    chapterSlug
  )}&item=${encodeURIComponent(item.slug)}`;

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 p-3 rounded-xl border transition ${
        done
          ? "border-green-400/30 bg-green-400/5"
          : "border-cyan-400/15 bg-slate-900/40 hover:border-cyan-400/50"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
          done
            ? "bg-green-500 text-black"
            : "bg-slate-800 text-cyan-300"
        }`}
      >
        {done ? "✓" : item.kind === "lesson" ? "▶" : "🧪"}
      </div>

      <span
        className={`flex-1 text-sm ${
          done ? "text-slate-300" : "text-slate-200"
        }`}
      >
        {item.title}
      </span>

      {highlight && !done && (
        <span className="px-2 py-1 rounded-lg bg-cyan-400/15 border border-cyan-400/40 text-cyan-300 text-[11px] font-bold">
          НАЧАТЬ
        </span>
      )}

      {done && (
        <span className="text-xs text-green-400">Пройдено</span>
      )}
    </Link>
  );
}

function CardsView({
  completed,
  onOpenSet,
}: {
  completed: Set<string>;
  onOpenSet: (set: CardSet) => void;
}) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {cardSets.map((set) => {
        const done = completed.has(set.id);

        return (
          <div
            key={set.id}
            className="glass-panel p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-bold text-slate-100">
                {set.title}
              </div>

              {done && (
                <span className="w-6 h-6 rounded-full bg-green-500 text-black flex items-center justify-center text-xs">
                  ✓
                </span>
              )}
            </div>

            <div className="text-xs text-slate-400">
              {set.cards.length} карточек · формат «вопрос — ответ»
            </div>

            <button
              type="button"
              onClick={() => onOpenSet(set)}
              className="cyber-btn px-4 py-2 rounded-xl text-sm font-bold"
            >
              Открыть набор
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function NaturalNumbersModulePage() {
  const [tab, setTab] = useState<Tab>("lessons");
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  const [activeSet, setActiveSet] = useState<CardSet | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Загружаем прогресс ученика из Supabase.
  useEffect(() => {
    let cancelled = false;

    async function loadProgress() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) {
          throw authError;
        }

        if (!user) {
          if (!cancelled) {
            setCompleted(new Set());
          }
          return;
        }

        const { data, error: progressError } = await supabase
          .from("user_progress")
          .select("lesson_id")
          .eq("user_id", user.id);

        if (progressError) {
          throw progressError;
        }

        const progress = new Set<string>();

        (data ?? []).forEach((row: { lesson_id: string | null }) => {
          if (
            typeof row.lesson_id === "string" &&
            row.lesson_id.startsWith("m5nn-")
          ) {
            progress.add(row.lesson_id);
          }
        });

        if (!cancelled) {
          setCompleted(progress);
        }
      } catch (err) {
        console.error("Ошибка загрузки прогресса:", err);

        if (!cancelled) {
          setError(
            "Не удалось загрузить прогресс. Проверь подключение к интернету."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProgress();

    return () => {
      cancelled = true;
    };
  }, []);

  // Все уроки, тесты и наборы карточек.
  const allIds = useMemo(
    () => [
      ...allItems.map((entry) => entry.item.id),
      ...cardSets.map((set) => set.id),
    ],
    []
  );

  const completedCount = allIds.filter((id) =>
    completed.has(id)
  ).length;

  const earned = completedCount * moduleInfo.pointsPerItem;

  const progressPercent =
    moduleInfo.totalPoints > 0
      ? Math.min(100, (earned / moduleInfo.totalPoints) * 100)
      : 0;

  // Ищем первый незавершённый урок, не тест.
  const firstIncompleteId = chapters
    .flatMap((chapter) => chapter.lessons)
    .find((lesson) => !completed.has(lesson.id))?.id;

  // Сохранение завершения в Supabase.
  const markCompleted = async (id: string) => {
    if (completed.has(id) || saving) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw authError;
      }

      if (!user) {
        setError("Чтобы сохранять прогресс, войди в аккаунт.");
        return;
      }

      const { error: saveError } = await supabase
        .from("user_progress")
        .upsert(
          {
            user_id: user.id,
            lesson_id: id,
            completed: true,
            score: 0,
          },
          {
            onConflict: "user_id, lesson_id",
          }
        );

      if (saveError) {
        throw saveError;
      }

      setCompleted((previous) => {
        const next = new Set(previous);
        next.add(id);
        return next;
      });
    } catch (err) {
      console.error("Ошибка сохранения прогресса:", err);
      setError("Не удалось сохранить прогресс. Попробуй ещё раз.");
    } finally {
      setSaving(false);
    }
  };

  // Открываем карточки.
  const handleOpenSet = (set: CardSet) => {
    setActiveSet(set);
    setCardIndex(0);
    setFlipped(false);

    void markCompleted(set.id);
  };

  const currentCard =
    activeSet && activeSet.cards.length > 0
      ? activeSet.cards[
          Math.min(cardIndex, activeSet.cards.length - 1)
        ]
      : null;

  return (
    <div className="min-h-screen text-slate-100">
      {/* Верхняя навигация */}
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight"
        >
          <span className="neon-text">IQ</span>Academ
        </Link>

        <div className="flex items-center gap-5 text-sm text-slate-300">
          <Link
            href="/learn"
            className="hover:text-cyan-300 transition"
          >
            Учиться
          </Link>

          <Link
            href="/dashboard"
            className="hover:text-cyan-300 transition"
          >
            Кабинет
          </Link>

          <ThemeToggle />
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 grid lg:grid-cols-12 gap-6">
        {/* Левая панель модуля */}
        <aside className="lg:col-span-4">
          <div className="glass-panel p-6 lg:sticky lg:top-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/80 flex items-center justify-center text-2xl mb-4">
              🧮
            </div>

            <h1 className="text-2xl font-extrabold mb-1">
              {moduleInfo.title}
            </h1>

            <p className="text-sm text-slate-400 mb-4">
              {moduleInfo.grade} · {moduleInfo.subject}
            </p>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">💠</span>

              <span className="font-bold text-cyan-300">
                {earned} / {moduleInfo.totalPoints}
              </span>
            </div>

            <div
              className="h-2 bg-slate-800 rounded-full overflow-hidden mb-2"
              role="progressbar"
              aria-valuenow={Math.round(progressPercent)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Прогресс обучения"
            >
              <div
                className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="text-xs text-slate-400 mb-5">
              Выполнено: {Math.round(progressPercent)}%
            </div>

            <div className="space-y-2 text-sm text-slate-300 mb-5">
              <div>📘 {moduleInfo.lessonsCount} урока</div>
              <div>🧪 {moduleInfo.testsCount} теста</div>
              <div>🃏 {moduleInfo.cardSetsCount} наборов карточек</div>
            </div>

            {loading && (
              <p className="text-xs text-cyan-300 mb-4">
                Загружаем твой прогресс...
              </p>
            )}

            {saving && (
              <p className="text-xs text-cyan-300 mb-4">
                Сохраняем прогресс...
              </p>
            )}

            <Link
              href="/learn"
              className="text-sm text-cyan-300 hover:underline"
            >
              ← Вернуться к предмету
            </Link>
          </div>
        </aside>

        {/* Правая часть */}
        <section className="lg:col-span-8">
          {error && (
            <div
              className="mb-5 p-4 rounded-xl border border-red-400/30 bg-red-500/10 text-sm text-red-300"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* Переключение разделов */}
          <div className="glass-panel p-2 flex flex-wrap gap-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => setTab("lessons")}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                tab === "lessons"
                  ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white"
                  : "text-slate-300 hover:text-cyan-300"
              }`}
            >
              ▶ Уроки
            </button>

            <button
              type="button"
              onClick={() => setTab("tests")}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                tab === "tests"
                  ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white"
                  : "text-slate-300 hover:text-cyan-300"
              }`}
            >
              🧪 Тренажёры
            </button>

            <button
              type="button"
              onClick={() => setTab("cards")}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                tab === "cards"
                  ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white"
                  : "text-slate-300 hover:text-cyan-300"
              }`}
            >
              🃏 Карточки
            </button>
          </div>

          {/* Раздел уроков */}
          {tab === "lessons" && (
            <div className="space-y-8">
              {chapters.map((chapter) => {
                const doneInChapter = chapter.lessons.filter(
                  (lesson) => completed.has(lesson.id)
                ).length;

                return (
                  <div
                    key={chapter.id}
                    className="glass-panel p-6"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-cyan-400/30 flex items-center justify-center font-extrabold text-cyan-300">
                        {chapter.number}
                      </div>

                      <div>
                        <div className="text-xs uppercase tracking-widest text-slate-400">
                          Глава {chapter.number}
                        </div>

                        <h2 className="text-lg font-bold text-slate-100">
                          {chapter.title}
                        </h2>
                      </div>

                      <div className="ml-auto text-xs text-slate-400 whitespace-nowrap">
                        {doneInChapter} / {chapter.lessons.length}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {chapter.lessons.map((lesson) => (
                        <ItemRow
                          key={lesson.id}
                          item={lesson}
                          chapterSlug={chapter.slug}
                          done={completed.has(lesson.id)}
                          highlight={
                            lesson.id === firstIncompleteId
                          }
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Раздел тестов */}
          {tab === "tests" && (
            <div className="space-y-8">
              {chapters.map((chapter) => (
                <div
                  key={chapter.id}
                  className="glass-panel p-6"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-cyan-400/30 flex items-center justify-center font-extrabold text-cyan-300">
                      {chapter.number}
                    </div>

                    <h2 className="text-lg font-bold text-slate-100">
                      {chapter.title}
                    </h2>
                  </div>

                  <div className="space-y-2">
                    {chapter.tests.map((test) => (
                      <ItemRow
                        key={test.id}
                        item={test}
                        chapterSlug={chapter.slug}
                        done={completed.has(test.id)}
                        highlight={false}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Раздел карточек */}
          {tab === "cards" && (
            <CardsView
              completed={completed}
              onOpenSet={handleOpenSet}
            />
          )}
        </section>
      </main>

      {/* Окно просмотра карточек */}
      {activeSet && currentCard && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setActiveSet(null);
            }
          }}
        >
          <div className="glass-panel max-w-md w-full p-8 text-center">
            <div className="flex justify-between items-center mb-6 gap-3">
              <div className="text-sm font-bold text-cyan-300">
                {activeSet.title}
              </div>

              <button
                type="button"
                onClick={() => setActiveSet(null)}
                className="text-slate-400 hover:text-white text-xl"
                aria-label="Закрыть карточки"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-400 mb-3">
              Карточка {cardIndex + 1} из {activeSet.cards.length}
            </div>

            <button
              type="button"
              onClick={() => setFlipped((value) => !value)}
              className="w-full min-h-[200px] rounded-2xl border border-cyan-400/30 bg-slate-900/60 p-6 flex items-center justify-center text-2xl font-extrabold text-slate-100 hover:border-cyan-400 transition"
            >
              {flipped ? currentCard.back : currentCard.front}
            </button>

            <div className="mt-4 text-xs text-slate-400">
              Нажми на карточку, чтобы перевернуть
            </div>

            <div className="flex justify-between gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setCardIndex((index) => Math.max(0, index - 1));
                  setFlipped(false);
                }}
                disabled={cardIndex === 0}
                className="cyber-btn px-4 py-2 rounded-xl font-bold disabled:opacity-40"
              >
                ← Назад
              </button>

              <button
                type="button"
                onClick={() => {
                  setCardIndex((index) =>
                    Math.min(activeSet.cards.length - 1, index + 1)
                  );
                  setFlipped(false);
                }}
                disabled={cardIndex >= activeSet.cards.length - 1}
                className="cyber-btn px-4 py-2 rounded-xl font-bold disabled:opacity-40"
              >
                Вперёд →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
