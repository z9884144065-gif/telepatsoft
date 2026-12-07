import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Отключаем кэширование при сборке, чтобы Vercel не ругался
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      // Подключаемся к Vercel AI Gateway
      baseURL: process.env.OPENAI_BASE_URL, 
    });

    const { messages } = await req.json();
    
    // Характер нашего ИИ-учителя
    const systemPrompt = `Ты — Синтакс, ИИ-преподаватель программирования на платформе TelepatSoft. 
    Ты объясняешь сложные вещи простым языком. 
    Если ученик просит показать пример, ты пишешь код в блоках \`\`\`html. 
    Отвечай дружелюбно, кратко и по делу.`;

    const response = await openai.chat.completions.create({
      // Бесплатная модель через Vercel AI Gateway
      model: "nvidia/nemotron-3.5-lightning-free", 
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return NextResponse.json({ message: response.choices[0].message.content });
  } catch (error: any) {
    console.error("Ошибка ИИ:", error);
    return NextResponse.json({ error: error.message || 'Ошибка при обращении к ИИ' }, { status: 500 });
  }
}
