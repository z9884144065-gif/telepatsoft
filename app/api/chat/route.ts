import { NextResponse } from "next/server";
import OpenAI from "openai";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const openai = new OpenAI({
      apiKey: process.env.GITHUB_AI_TOKEN,
      baseURL: process.env.GITHUB_AI_URL,
    });

    const { messages, context } = await req.json();

    const systemPrompt = `Ты — Синтакс, ИИ-преподаватель на платформе IQAcadem. 
Ты объясняешь сложные вещи простым языком. 
Если ученик просит показать пример, ты пишешь пример в блоках кода.
Отвечай дружелюбно, кратко и по делу.${context ? `\n\nСейчас ученик проходит урок: ${context}. Учитывай тему урока в ответах.` : ""}`;

    const response = await openai.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return NextResponse.json({ message: response.choices[0].message.content });
  } catch (error: any) {
    console.error("Ошибка ИИ:", error);
    return NextResponse.json({ error: error.message || "Ошибка при обращении к ИИ" }, { status: 500 });
  }
}
