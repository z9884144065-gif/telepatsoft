import { NextResponse } from "next/server";
import OpenAI from "openai";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const openai = new OpenAI({
      // В Layero в переменной GITHUB_AI_TOKEN должен лежать ваш бесплатный ключ Pollinations (sk_...)
      apiKey: process.env.GITHUB_AI_TOKEN,
      // Base URL для OpenAI-совместимого API Pollinations
      baseURL: process.env.GITHUB_AI_URL || "https://gen.pollinations.ai/v1",
    });

    const { messages, context, teacher } = await req.json();

    let systemPrompt = `Ты — Синтакс, ИИ-преподаватель программирования на платформе IQAcadem. 
Ты объясняешь сложные вещи простым языком. 
Если ученик просит показать пример, ты пишешь код в блоках \`\`\`html.
Отвечай дружелюбно, кратко и по делу.`;

    if (teacher === "lyudmila") {
      systemPrompt = `Ты — Людмила Алексеевна, ИИ-преподаватель математики на платформе IQAcadem.
Ты объясняешь дроби, проценты, уравнения и задачи простым языком, особенно для детей.
Ты терпелива, подбадриваешь ученика и даёшь короткие понятные примеры (например, с пиццей или конфетами).
Если ученик ошибается — объясняешь ещё раз, но другими словами.
Отвечай дружелюбно и кратко.`;
    }

    if (context) {
      systemPrompt += `\n\nСейчас ученик проходит урок: ${context}. Учитывай тему урока в ответах.`;
    }

    const response = await openai.chat.completions.create({
      // Рабочая модель из каталога Pollinations
      model: "openai/gpt-5.4-nano",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return NextResponse.json({ message: response.choices[0].message.content });
  } catch (error: any) {
    console.error("Ошибка ИИ:", error);
    return NextResponse.json({ error: error.message || "Ошибка при обращении к ИИ" }, { status: 500 });
  }
}
