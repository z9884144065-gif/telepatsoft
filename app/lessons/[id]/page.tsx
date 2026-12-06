"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Editor from "@monaco-editor/react";

// Здесь мы храним базу наших уроков (в будущем перенесем в базу данных)
const lessonsData: Record<string, any> = {
  "1": {
    title: "Твой первый заголовок",
    description: "Создайте заголовок первого уровня (тег <h1>) с текстом «Привет, мир!».",
    initialCode: "<h1>Привет, мир!</h1>",
    points: 0.5,
    check: (code: string) => code.includes("<h1>") && code.includes("Привет, мир!")
  },
  "2": {
    title: "Заголовок и параграф",
    description: "Создайте заголовок <h2> с текстом «Новости» и параграф <p> с текстом «Сегодня отличный день».",
    initialCode: "<!-- Напиши код ниже -->\n",
    points: 1.0,
    check: (code: string) => code.includes("<h2>Новости</h2>") && code.includes("<p>Сегодня отличный день</p>")
  },
  "3": {
    title: "Добавляем кнопку",
    description: "Создайте кнопку <button> с текстом «Нажми меня» и задайте ей красный цвет через атрибут style (например: <button style=\"color: red;\">).",
    initialCode: "<!-- Напиши код ниже -->\n",
    points: 1.5,
    check: (code: string) => code.includes("<button") && code.includes("Нажми меня") && code.includes("color: red")
  }
};

export default function Lesson({ params }: { params: { id: string } }) {
  const lesson = lessonsData[params.id] || lessonsData["1"]; // Берем урок по ID
  const [code, setCode] = useState(lesson.initialCode);
  const [result, setResult] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Обновляем код при смене урока
  useEffect(() => {
    setCode(lesson.initialCode);
    setResult("");
  }, [lesson]);

  const handleCheck = async () => {
    setIsSaving(true);
    
    if (lesson.check(code)) {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { error } = await supabase.from('user_progress').upsert({
          user_id: user.id,
          lesson_id: params.id,
          completed: true,
          score: lesson.points
        }, { onConflict: 'user_id, lesson_id' });

        if (error) {
          setResult(`Ошибка БД: ${error.message}`);
        } else {
          setResult(`Успех! Задание выполнено! ⭐⭐⭐ (+${lesson.points} IQ сохранено)`);
        }
      } else {
        setResult(`Успех! ⭐⭐⭐ (+${lesson.points} IQ). Войдите, чтобы сохранить прогресс.`);
      }
    } else {
      setResult("Ошибка: Условия задания не выполнены. Проверьте код.");
    }
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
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

      <div className="flex-1 max-w-7xl mx-auto w-full p-4 grid md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm shrink-0">
            <h2 className="text-xl font-bold mb-2">Урок {params.id}: {lesson.title}</h2>
            <p className="text-slate-600">{lesson.description}</p>
            <div className="mt-3 text-sm font-bold text-indigo-600">Награда: {lesson.points} IQ</div>
          </div>
          
          <div className="bg-slate-900 rounded-xl overflow-hidden flex-1 flex flex-col shadow-lg border border-slate-700 min-h-[300px]">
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
                options={{ minimap: { enabled: false }, fontSize: 15, padding: { top: 16 }, wordWrap: "on", automaticLayout: true }}
              />
            </div>
          </div>
          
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

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col shadow-sm min-h-[400px]">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 shrink-0">Результат (Preview)</div>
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
