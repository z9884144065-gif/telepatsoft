import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 6000;
const MAX_CONTEXT_LENGTH = 1000;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

function isValidMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;

  const message = value as Record<string, unknown>;

  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0 &&
    message.content.length <= MAX_MESSAGE_LENGTH
  );
}

export async function POST(req: Request) {
  try {
    // 1. Проверяем настройки сервера.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const aiToken = process.env.GITHUB_AI_TOKEN;
    const aiUrl = process.env.GITHUB_AI_URL;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Не настроены переменные Supabase.");
      return NextResponse.json(
        { error: "Сервер авторизации временно недоступен." },
        { status: 500 }
      );
    }

    if (!aiToken) {
      console.error("Не задан GITHUB_AI_TOKEN.");
      return NextResponse.json(
        { error: "ИИ-преподаватель временно недоступен." },
        { status: 500 }
      );
    }

    // 2. Получаем пользовательский JWT.
    const authorization = req.headers.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!token) {
      return NextResponse.json(
        { error: "Для общения с преподавателем необходимо войти в аккаунт." },
        { status: 401 }
      );
    }

    // 3. Проверяем JWT через Supabase Auth.
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Сессия недействительна. Войди в аккаунт заново." },
        { status: 401 }
      );
    }

    // 4. Проверяем тело запроса.
    const body = await req.json();

    const { messages, context, teacher } = body ?? {};

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > MAX_MESSAGES ||
      !messages.every(isValidMessage)
    ) {
      return NextResponse.json(
        { error: "Некорректный формат сообщений или превышен лимит переписки." },
        { status: 400 }
      );
    }

    const safeMessages = messages.map((message: ChatMessage) => ({
      role: message.role,
      content: message.content.trim(),
    }));

    const safeContext =
      typeof context === "string"
        ? context.trim().slice(0, MAX_CONTEXT_LENGTH)
        : "";

    const selectedTeacher =
      teacher === "lyudmila" ? "lyudmila" : "syntaxis";

    // 5. Выбираем преподавателя.
    let systemPrompt = `Ты — Синтакс, ИИ-преподаватель программирования и искусственного интеллекта на платформе IQAcadem.

Ты объясняешь сложные вещи простым и понятным языком.
Учитывай уровень подготовки ученика.
Если ученик просит пример кода, показывай его в соответствующих блоках кода.
Помогай разобраться, а не просто выдавай готовые ответы.
Отвечай дружелюбно, понятно и по существу.`;

    if (selectedTeacher === "lyudmila") {
      systemPrompt = `Ты — Людмила Алексеевна, ИИ-преподаватель математики на платформе IQAcadem.

Ты объясняешь дроби, проценты, уравнения и математические задачи простым языком.
Ты терпелива, доброжелательна и поддерживаешь ученика.
Используй короткие понятные примеры, например с пиццей, конфетами и повседневными ситуациями.
Если ученик ошибается, объясни ещё раз другими словами.
Не высмеивай ошибки и не торопи ученика.
Отвечай дружелюбно и понятно.`;
    }

    if (safeContext) {
      systemPrompt += `\n\nКонтекст текущего занятия: ${safeContext}.
Помогай ученику именно по этой теме.`;
    }

    // 6. Отправляем запрос провайдеру ИИ.
    const openai = new OpenAI({
      apiKey: aiToken,
      ...(aiUrl ? { baseURL: aiUrl } : {}),
      timeout: 30000,
      maxRetries: 1,
    });

    const response = await openai.chat.completions.create({
      model: process.env.GITHUB_AI_MODEL || "@cf/openai/gpt-oss-20b",
      messages: [
        { role: "system", content: systemPrompt },
        ...safeMessages,
      ],
    });

    const answer = response.choices[0]?.message?.content;

    if (!answer || !answer.trim()) {
      return NextResponse.json(
        { error: "Преподаватель не смог сформировать ответ. Попробуй ещё раз." },
        { status: 502 }
      );
    }

    return NextResponse.json({ message: answer });
  } catch (error) {
    console.error("Ошибка API ИИ:", error);

    return NextResponse.json(
      { error: "Не удалось связаться с ИИ-преподавателем. Попробуй ещё раз." },
      { status: 500 }
    );
  }
}
