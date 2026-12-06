"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function Lesson({ params }: { params: { id: string } }) {
  const [code, setCode] = useState("<h1>Привет, мир!</h1>");
  const [result, setResult] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleCheck = async () => {
    setIsSaving(true);
    // Проверяем, есть ли нужный тег и текст
    if (code.includes("<h1>") && code.includes("Привет, мир!")) {
      const pointsEarned = 5; // Даем 5 IQ
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Сохраняем прогресс в Supabase
        const { error } = await supabase.from('user_progress').upsert({
          user_id: user.id,
          lesson_id: params.id,
          completed: true,
          score: pointsEarned
        }, { onConflict: 'user_id, lesson_id' });

        if (error) {
          console.error(error);
          setResult("Успех! Но не удалось сохранить результат в базу.");
        } else {
          setResult(`Успех! Задание выполнено! ⭐⭐⭐ (+${pointsEarned} IQ сохранено в ваш профиль)`);
        }
      } else {
        setResult(`Успех! ⭐⭐⭐ (+${pointsEarned} IQ). Войдите в аккаунт, чтобы сохранить прогресс.`);
      }
    } else {
      setResult("Ошибка: Убедитесь, что используете тег <h1> и текст «Привет, мир!».");
    }
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="bg-white border-b border-slate-200 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            Telepat<span className="text-indigo-600">Soft</span>
          </Link>
          <Link href="/courses" className="text-sm font-semibold text-slate-600 hover:text-indigo-600">
            ← К списку курсов
          </Link>
        </div>
      </nav>

      <div className="flex-1 max-w-7xl mx-auto w-full p-4 grid md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold mb-2">Задание (Урок {params.id})</h2>
            {/* Здесь мы используем безопасные кавычки-елочки */}
            <p className="text-slate-600">Создайте заголовок первого уровня (тег <code>&lt;h1&gt;</code>) с текстом «Привет, мир!».</p>
          </div>
          
          <div className="bg-slate-900 rounded-xl overflow-hidden flex-1 flex flex-col shadow-lg">
            <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 font-mono flex justify-between">
              <span>index.html</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-full min-h-[300px] bg-slate-900 text-green-400 p-4 font-mono text-sm outline-none resize-none"
              spellCheck="false"
            />
          </div>
          
          <button 
            onClick={handleCheck} 
            disabled={isSaving}
            className="bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 disabled:opacity-50"
          >
            {isSaving ? "Сохранение..." : "Проверить код"}
          </button>
          
          {result && (
            <div className={`p-4 rounded-lg font-bold text-center ${result.includes("Успех") ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-700 border border-red-200"}`}>
              {result}
            </div>
          )}
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col shadow-sm">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Результат (Preview)</div>
          <iframe
            title="preview"
            className="w-full flex-1 min-h-[400px] border-0 bg-slate-50 rounded-lg"
            srcDoc={code}
          />
        </div>
      </div>
    </div>
  );
}
