"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import Link from "next/link";

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"student" | "teacher">("student");
  const [progress, setProgress] = useState<any[]>([]);
  const [totalIq, setTotalIq] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
      } else {
        setUser(session.user);
        
        // Запрашиваем прогресс ученика
        const { data: progressData } = await supabase
          .from('user_progress')
          .select('*')
          .order('updated_at', { ascending: false });

        if (progressData) {
          setProgress(progressData);
          const total = progressData.reduce((sum, item) => sum + item.score, 0);
          setTotalIq(total);
        }
        
        setLoading(false);
      }
    };
    checkUser();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-xl">Загрузка...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Навигация */}
      <nav className="bg-white border-b border-slate-200 p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            Telepat<span className="text-indigo-600">Soft</span>
          </Link>
          <button onClick={handleLogout} className="text-sm font-semibold text-red-500 hover:text-red-700">
            Выйти
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto p-8 mt-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
            Привет, {user?.user_metadata?.full_name || "Пользователь"}! 👋
          </h1>
          <p className="text-slate-500 mb-8">Выберите, чем хотите заняться сегодня.</p>

          {/* Переключатель ролей */}
          <div className="flex bg-slate-100 p-1 rounded-xl mb-8 w-full sm:w-fit">
            <button
              onClick={() => setActiveTab("student")}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-lg font-bold transition-all ${
                activeTab === "student" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Я ученик
            </button>
            <button
              onClick={() => setActiveTab("teacher")}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-lg font-bold transition-all ${
                activeTab === "teacher" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Я преподаватель
            </button>
          </div>

          {/* Вкладка УЧЕНИК */}
          {activeTab === "student" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-indigo-900">Мой прогресс</h2>
                  <div className="bg-indigo-600 text-white font-bold px-4 py-1 rounded-full shadow-md">
                    {totalIq} IQ
                  </div>
                </div>
                
                {progress.length === 0 ? (
                  <p className="text-indigo-700 mb-4">Вы пока не выполнили ни одного задания. Самое время начать!</p>
                ) : (
                  <div className="space-y-3 mb-6">
                    {progress.map((item) => (
                      <div key={item.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-indigo-100">
                        <span className="font-medium text-slate-700">Урок {item.lesson_id}: Пройден</span>
                        <span className="text-sm font-bold text-green-600">+{item.score} IQ</span>
                      </div>
                    ))}
                  </div>
                )}
                
                <Link href="/courses" className="inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition">
                  Перейти к курсам
                </Link>
              </div>
            </div>
          )}

          {/* Вкладка ПРЕПОДАВАТЕЛЬ */}
          {activeTab === "teacher" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-green-50 border border-green-100 rounded-xl p-6">
                  <h3 className="text-green-800 font-bold mb-1">Мой баланс</h3>
                  <p className="text-3xl font-extrabold text-green-600">0 ₽</p>
                  <p className="text-sm text-green-700 mt-2">Комиссия сервиса составляет 10%</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-center items-start">
                  <h3 className="text-slate-800 font-bold mb-2">Нужна помощь?</h3>
                  <p className="text-sm text-slate-600 mb-4">Мы поможем вам настроить профиль преподавателя и начать зарабатывать.</p>
                  <button className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-100 transition">
                    Стать преподавателем
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Мои ученики и занятия</h3>
                <div className="text-center py-8 text-slate-500">
                  <p className="mb-4">У вас пока нет запланированных занятий.</p>
                  <p className="text-sm">Здесь появятся ваши ученики, их вопросы и кнопка для видеосвязи.</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
