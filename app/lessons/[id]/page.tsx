"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Editor from "@monaco-editor/react"; // Подключаем редактор кода

export default function Lesson({ params }: { params: { id: string } }) {
  const [code, setCode] = useState("<h1>Привет, мир!</h1>");
  const [result, setResult] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleCheck = async () => {
    setIsSaving(true);
    
    // Проверяем, есть ли нужный тег и текст
    if (code.includes("<h1>") && code.includes("Привет, мир!")) {
      const pointsEarned = 5; 
      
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
          setResult(`Ошибка БД: ${error.message}`);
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
      {/* Навигация */}
      <nav className="bg-white border-b border-slate-200 p-4 shrink-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            Telepat<span className="text-indigo-600">Soft</span>
          </Link>
          <Link href="/courses" className="text-sm font-semibold text-slate-600 hover:text-indigo-600">
            ← К списку курсов
          </Link>
        </div>
      </nav>

      {/* Рабочая зона */}
      <div className="flex-1 max-w-7xl mx-auto w-full p-4 grid md:grid-cols-2 gap-4">
        
        {/* Левая колонка (Задание и Редактор) */}
        <div className="flex flex-col gap-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm shrink-0">
            <h2 className="text-xl font-bold mb-2">Задание (Урок {params.id})</h2>
            <p className="text-slate-600">Создайте заголовок первого уровня (тег <code>&lt;h1&gt;</code>) с текстом «Привет, мир!».</p>
          </div>
          
          {/* Контейнер для Monaco Editor */}
          <div className="bg-slate-900 rounded-xl overflow-hidden flex-1 flex flex-col shadow-lg border border-slate-700 min-h-[350px]">
            <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 font-mono flex justify-between shrink-0">
              <span>index.html</span>
            </div>
            <div className="flex-1 relative">
              <Editor
                height="100%"
                defaultLanguage="html"
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 15,
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  automaticLayout: true,
                }}
              />
            </div>
          </div>
          
          {/* Кнопка и результат */}
          <div className="shrink-0 space-y-3">
            <button 
              onClick={handleCheck} 
              disabled={isSaving}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 disabled:opacity-50"
            >
              {isSaving ? "Сохранение..." : "Проверить код"}
            </button>
            
            {result && (
              <div className={`p-4 rounded-lg font-bold text-center ${result.includes("Успех") ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-700 border border-red-200"}`}>
                {result}
              </div>
            )}
          </div>
        </div>

        {/* Правая колонка (Живой просмотр) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col shadow-sm min-h-[400px]">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 shrink-0">
            Результат (Preview)
          </div>
          <iframe
            title="preview"
            className="w-full flex-1 border-0 bg-slate-50 rounded-lg shadow-inner"
            srcDoc={`<style>body { font-family: system-ui, sans-serif; padding: 20px; }</style>${code}`}
          />
        </div>
        
      </div>
    </div>
  );
}
