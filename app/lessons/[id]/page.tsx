"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";

const lessonsData: Record<string, any> = {
  "1": {
    title: "Твой первый заголовок",
    description: `В этом уроке мы научимся создавать заголовки. 
В HTML заголовок первого уровня создается с помощью тега <h1>. 
Он состоит из открывающего тега <h1>, самого текста и закрывающего тега </h1>. Обратите внимание на слэш / в закрывающем теге!

Ваша задача: напишите код, чтобы на странице появился заголовок с текстом «Привет, мир!».`,
    initialCode: "<!-- Напишите ваш код ниже -->\n",
    points: 0.5,
    check: (code: string) => code.includes("<h1>") && code.includes("Привет, мир!")
  },
  "2": {
    title: "Заголовок и параграф",
    description: `В прошлом уроке мы сделали главный заголовок. 
Для подзаголовка второго уровня используется тег <h2>.
Для обычного текста (параграфа) используется тег <p>.

⚠️ ВАЖНОЕ ПРАВИЛО: У каждого тега есть открывающий и закрывающий. Закрывающий тег ОБЯЗАТЕЛЬНО должен содержать слэш /.

Ваша задача:
1. Создайте заголовок <h2> с текстом «Новости».
2. Под ним создайте параграф <p> с текстом «Сегодня отличный день».`,
    initialCode: "<!-- Напишите ваш код ниже -->\n",
    points: 1.0,
    check: (code: string) => code.includes("<h2>Новости</h2>") && code.includes("<p>Сегодня отличный день</p>")
  }
};

export default function Lesson({ params }: { params: { id: string } }) {
  const lesson = lessonsData[params.id] || lessonsData["1"];
  const [code, setCode] = useState(lesson.initialCode);
  const [result, setResult] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [chatMessages, setChatMessages] = useState<{role: string, content: string}[]>([
    { role: "assistant", content: `Привет! Я Синтакс, твой ИИ-учитель. Если тебе что-то непонятно в этом уроке — спрашивай!` }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCode(lesson.initialCode);
    setResult("");
  }, [lesson]);

  // Загрузка истории чата
  useEffect(() => {
    const loadChat = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('chat_messages')
        .select('role, content')
        .eq('user_id', user.id)
        .eq('lesson_id', params.id)
        .order('created_at', { ascending: true });
      if (data && data.length > 0) {
        setChatMessages([
          { role: "assistant", content: `Привет! Я Синтакс, твой ИИ-учитель. Продолжаем урок ${params.id}.` },
          ...data
        ]);
      }
    };
    loadChat();
  }, [params.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  const handleCheck = async () => {
    setIsSaving(true);
    if (lesson.check(code.trim())) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('user_progress').upsert({
          user_id: user.id, lesson_id: params.id, completed: true, score: lesson.points
        }, { onConflict: 'user_id, lesson_id' });
        setResult(`Успех! Задание выполнено! ⭐⭐⭐ (+${lesson.points} IQ сохранено)`);
      } else {
        setResult(`Успех! ⭐⭐⭐ (+${lesson.points} IQ). Войдите, чтобы сохранить.`);
      }
    } else {
      setResult("Ошибка: Условия задания не выполнены.");
    }
    setIsSaving(false);
  };

  const saveMessage = async (role: string, content: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('chat_messages').insert({
      user_id: user.id,
      lesson_id: params.id,
      role,
      content
    });
  };

  const sendMessage = async () => {
    if (!userInput.trim()) return;
    const userText = userInput;
    const newMessages = [...chatMessages, { role: "user", content: userText }];
    setChatMessages(newMessages);
    setUserInput("");
    setIsTyping(true);
    await saveMessage("user", userText);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages.slice(1).map(m => ({ role: m.role, content: m.content })) })
      });
      const data = await res.json();
      const answer = data.message || `Ошибка API: ${data.error || 'неизвестно'}`;
      setChatMessages([...newMessages, { role: "assistant", content: answer }]);
      await saveMessage("assistant", answer);
    } catch (error: any) {
      setChatMessages([...newMessages, { role: "assistant", content: `Системная ошибка: ${error.message}` }]);
    }
    setIsTyping(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="glass-panel m-3 p-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-extrabold neon-text">IQAcadem</Link>
        <Link href="/courses" className="text-sm font-semibold text-slate-300 hover:text-cyan-300">← К курсам</Link>
      </nav>

      <div className="flex-1 max-w-[1600px] mx-auto w-full p-4 grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="glass-panel p-5">
            <h2 className="text-lg font-bold mb-2 neon-text">Урок {params.id}: {lesson.title}</h2>
            <p className="text-slate-300 whitespace-pre-line text-sm leading-relaxed">{lesson.description}</p>
            <div className="mt-3 inline-block bg-indigo-50 text-indigo-700 font-bold px-3 py-1 rounded-lg text-xs">+{lesson.points} IQ</div>
          </div>
          
          <div className="bg-slate-900 rounded-xl overflow-hidden flex-1 flex flex-col shadow-lg border border-slate-700 min-h-[300px]">
            <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 font-mono">index.html</div>
            <div className="flex-1 relative">
              <Editor height="100%" defaultLanguage="html" theme="vs-dark" value={code} onChange={(v) => setCode(v || "")}
                options={{ minimap: { enabled: false }, fontSize: 14, padding: { top: 16 }, wordWrap: "on", automaticLayout: true }}
              />
            </div>
          </div>
          
          <div className="shrink-0">
            <button onClick={handleCheck} disabled={isSaving} className="cyber-btn w-full py-3 rounded-lg font-bold disabled:opacity-50">
              Проверить код
            </button>
            {result && (
              <div className={`mt-3 p-3 rounded-lg font-bold text-center text-sm ${result.includes("Успех") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{result}</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 glass-panel p-4 flex flex-col min-h-[300px]">
          <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-2">Preview</div>
          <iframe title="preview" className="w-full flex-1 border-0 bg-slate-50 rounded-lg"
            srcDoc={`<style>body { font-family: system-ui; padding: 20px; }</style>${code}`}
          />
        </div>

        <div className="lg:col-span-4 glass-panel flex flex-col h-[calc(100vh-120px)] sticky top-4">
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">👨‍💻</div>
            <div>
              <h3 className="font-bold neon-text">Синтакс</h3>
              <p className="text-xs text-green-400 font-medium">● Онлайн</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.role === "user" ? "bg-indigo-600 text-white rounded-br-none" : "bg-slate-100 text-slate-800 rounded-bl-none"
                }`}>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm prose-invert max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : msg.content}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-slate-400 text-sm animate-pulse">Синтакс печатает...</div>}
            <div ref={chatEndRef} />
          </div>

          <div className="p-3 border-t border-slate-100">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={userInput} 
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Задай вопрос учителю..." 
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <button onClick={sendMessage} disabled={isTyping} className="cyber-btn px-4 py-2 rounded-lg font-bold disabled:opacity-50">
                ➤
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
