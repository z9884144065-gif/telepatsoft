import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const openai = new OpenAI({
      // ВОТ ЗДЕСЬ МЫ МЕНЯЕМ НАЗВАНИЯ ПЕРЕМЕННЫХ:
      apiKey: process.env.GITHUB_AI_TOKEN,
      baseURL: process.env.GITHUB_AI_URL, 
    });

    const { messages } = await req.json();
    
    const systemPrompt = `Ты — Синтакс, ИИ-преподаватель программирования на платформе TelepatSoft. 
    Ты объясняешь сложные вещи простым языком. 
    Если ученик просит показать пример, ты пишешь код в блоках \`\`\`html. 
    Отвечай дружелюбно, кратко и по делу.`;

    const response = await openai.chat.completions.create({
      // Для GitHub Models модель пишется без приставки openai/
      model: "gpt-4o-mini", 
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return NextResponse.json({ message: response.choices[0].message.content });
  } catch (error: any) {
    console.error("Ошибка ИИ:", error);
    return NextResponse.json({ error: error.message || 'Ошибка при обращении к ИИ' }, { status: 500 });
  }
}
