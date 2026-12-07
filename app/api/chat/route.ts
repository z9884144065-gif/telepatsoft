import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Эта строка говорит Next.js, что роут должен работать только динамически (в момент запроса)
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    // 1. Создаем клиента ВНУТРИ функции, чтобы ключ читался во время запроса
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const { messages } = await req.json();
    const systemPrompt = `Ты — Синтакс, ИИ-преподаватель программирования на платформе TelepatSoft. 
    Ты объясняешь сложные вещи простым языком. 
    Если ученик просит показать пример, ты пишешь код в блоках \`\`\`html. 
    Отвечай дружелюбно, кратко и по делу.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return NextResponse.json({ message: response.choices[0].message.content });
  } catch (error: any) {
    console.error("Ошибка OpenAI:", error);
    return NextResponse.json({ error: error.message || 'Ошибка при обращении к ИИ' }, { status: 500 });
  }
}
