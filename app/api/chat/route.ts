import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const openai = new OpenAI({
      apiKey: process.env.GITHUB_AI_TOKEN,
      // Используем актуальный адрес GitHub Models
      baseURL: process.env.GITHUB_AI_URL || "https://models.github.ai/inference",
    });

    const { messages } = await req.json();
    
    const systemPrompt = `Ты — Синтакс, ИИ-преподаватель программирования на платформе TelepatSoft. 
    Ты объясняешь сложные вещи простым языком. 
    Если ученик просит показать пример, ты пишешь код в блоках \`\`\`html. 
    Отвечай дружелюбно, кратко и по делу.`;

    const response = await openai.chat.completions.create({
      // Для GitHub Models используется префикс openai/
      model: "openai/gpt-4o-mini", 
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    // Проверка на наличие ответа
    if (!response || !response.choices || response.choices.length === 0) {
      console.error("Пустой ответ от сервера. Полный ответ:", JSON.stringify(response));
      return NextResponse.json({ error: "Сервер вернул пустой ответ. Попробуйте переформулировать вопрос." }, { status: 500 });
    }

    return NextResponse.json({ message: response.choices[0].message.content });
  } catch (error: any) {
    console.error("Ошибка ИИ:", error);
    return NextResponse.json({ error: error.message || 'Ошибка при обращении к ИИ' }, { status: 500 });
  }
}
