import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Подключаем OpenAI с нашим секретным ключом из Vercel
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    // Получаем сообщения от ученика
    const { messages } = await req.json();

    // Настраиваем характер учителя
    const systemPrompt = `Ты — Синтакс, ИИ-преподаватель программирования на платформе TelepatSoft. 
    Ты объясняешь сложные вещи простым языком. 
    Если ученик просит показать пример, ты пишешь код в блоках \`\`\`html. 
    Если ученик просит картинку или видео, ты можешь использовать Markdown для вставки изображений (например, ![описание](https://source.unsplash.com/random/?coding)) или видео с YouTube (через iframe).
    Отвечай дружелюбно, кратко и по делу.`;

    // Отправляем запрос в ChatGPT (модель gpt-4o-mini - быстрая и дешевая)
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", 
      messages: [
        { role: "system", content: systemPrompt },
        ...messages
      ],
    });

    // Возвращаем ответ на сайт
    return NextResponse.json({ message: response.choices[0].message.content });
    
  } catch (error) {
    console.error("Ошибка OpenAI:", error);
    return NextResponse.json({ error: 'Ошибка при обращении к ИИ' }, { status: 500 });
  }
}
