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
  const href = `/math/5/natural-numbers/player?chapter=${chapterSlug}&item=${item.slug}`;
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
          done ? "bg-green-500 text-black" : "bg-slate-800 text-cyan-300"
        }`}
      >
        {done ? "✓" : item.kind === "lesson" ? "▶" : "🧪"}
      </div>
      <span className={`flex-1 text-sm ${done ? "text-slate-300" : "text-slate-200"}`}>
        {item.title}
      </span>
      {highlight && !done && (
        <span className="px-2 py-1 rounded-lg bg-cyan-400/15 border border-cyan-400/40 text-cyan-300 text-[11px] font-bold">
          НАЧАТЬ
        </span>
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
          <div key={set.id} className="glass-panel p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-slate-100">{set.title}</div>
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

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("user_progress")
        .select("lesson_id")
        .eq("user_id", user.id);

      const set = new Set<string>();
      (data || []).forEach((row: any) => {
        if (typeof row.lesson_id === "string" && row.lesson_id.startsWith("m5nn-")) {
          set.add(row.lesson_id);
        }
      });
      setCompleted(set);
    };
    load();
  }, []);

  const allIds = useMemo(
    () => [...allItems.map((x) => x.item.id), ...cardSets.map((c) => c.id)],
    []
  );

  const completedCount = allIds.filter((id) => completed.has(id)).length;
  const earned = completedCount * moduleInfo.pointsPerItem;

  const firstIncompleteId = allItems.find((x) => !completed.has(x.item.id))?.item.id;

  const markCompleted = async (id: string) => {
    if (completed.has(id)) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("user_progress").upsert(
      { user_id: user.id, lesson_id: id, completed: true, score: 0 },
      { onConflict: "user_id, lesson_id" }
    );

    setCompleted((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleOpenSet = (set: CardSet) => {
    setActiveSet(set);
    setCardIndex(0);
    setFlipped(false);
    markCompleted(set.id);
  };

  const currentCard =
    activeSet && activeSet.cards.length > 0
      ? activeSet.cards[Math.min(cardIndex, activeSet.cards.length - 1)]
      : null;

  return (
    <div className="min-h-screen text-slate-100">
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          <span className="neon-text">IQ</span>Academ
        </Link>
        <div className="flex items-center gap-5 text-sm text-slate-300">
          <Link href="/learn" className="hover:text-cyan-300 transition">
            Учиться
          </Link>
          <Link href="/dashboard" className="hover:text-cyan-300 transition">
            Кабинет
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 grid lg:grid-cols-12 gap-6">
        {/* Левая карточка модуля */}
        <aside className="lg:col-span-4">
          <div className="glass-panel p-6 sticky top-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/80 flex items-center justify-center text-2xl mb-4">
              🧮
            </div>
            <h1 className="text-2xl font-extrabold mb-1">{moduleInfo.title}</h1>
            <p className="text-sm text-slate-400 mb-4">
              {moduleInfo.grade} · {moduleInfo.subject}
            </p>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">💠</span>
              <span className="font-bold text-cyan-300">
                {earned} / {moduleInfo.totalPoints}
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden mb-5">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500"
                style={{
                  width: `${(earned / moduleInfo.totalPoints) * 100}%`,
                }}
              />
            </div>

            <div className="space-y-2 text-sm text-slate-300 mb-5">
              <div>📘 {moduleInfo.lessonsCount} урока</div>
              <div>🧪 {moduleInfo.testsCount} теста</div>
              <div>🃏 {moduleInfo.cardSetsCount} наборов карточек</div>
            </div>

            <Link href="/learn" className="text-sm text-cyan-300 hover:underline">
              ← Вернуться к предмету
            </Link>
          </div>
        </aside>

        {/* Правая часть */}
        <section className="lg:col-span-8">
          <div className="glass-panel p-2 inline-flex rounded-2xl mb-6">
            <button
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

          {tab === "lessons" && (
            <div className="space-y-8">
              {chapters.map((chapter) => {
                const doneInChapter = chapter.lessons.filter((l) =>
                  completed.has(l.id)
                ).length;
                return (
                  <div key={chapter.id} className="glass-panel p-6">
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
                      <div className="ml-auto text-xs text-slate-400">
                        {doneInChapter} / {chapter.lessons.length}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {chapter.lessons.map((lesson, idx) => {
                        const isNext =
                          lesson.id === firstIncompleteId && idx === 0;
                        return (
                          <ItemRow
                            key={lesson.id}
                            item={lesson}
                            chapterSlug={chapter.slug}
                            done={completed.has(lesson.id)}
                            highlight={isNext}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "tests" && (
            <div className="space-y-8">
              {chapters.map((chapter) => (
                <div key={chapter.id} className="glass-panel p-6">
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

          {tab === "cards" && (
            <CardsView completed={completed} onOpenSet={handleOpenSet} />
          )}
        </section>
      </main>

      {/* Модалка просмотра карточек */}
      {activeSet && currentCard && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel max-w-md w-full p-8 text-center">
            <div className="flex justify-between items-center mb-6">
              <div className="text-sm font-bold text-cyan-300">
                {activeSet.title}
              </div>
              <button
                onClick={() => setActiveSet(null)}
                className="text-slate-400 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>

            <button
              onClick={() => setFlipped((v) => !v)}
              className="w-full min-h-[200px] rounded-2xl border border-cyan-400/30 bg-slate-900/60 p-6 flex items-center justify-center text-2xl font-extrabold text-slate-100 hover:border-cyan-400 transition"
            >
              {flipped ? currentCard.back : currentCard.front}
            </button>

            <div className="mt-4 text-xs text-slate-400">
              Нажми на карточку, чтобы перевернуть
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => {
                  setCardIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                disabled={cardIndex === 0}
                className="cyber-btn px-4 py-2 rounded-xl font-bold disabled:opacity-40"
              >
                ← Назад
              </button>
              <button
                onClick={() => {
                  setCardIndex((i) =>
                    Math.min(activeSet.cards.length - 1, i + 1)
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
