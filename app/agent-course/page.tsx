"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Editor from "@monaco-editor/react";

type Lesson = {
  id: number;
  module: number;
  title: string;
  subtitle: string;
  explanation: string;
  task: string;
  placeholder: string;
  starter: string;
  kind: "text" | "code";
  check: (value: string) => boolean;
  hint: string;
};

type ProjectData = {
  idea: string;
  role: string;
  goal: string;
  audience: string;
  style: string;
  knowledge: string;
  actions: string;
  tools: string;
  memory: string;
  limits: string;
  prompt: string;
  config: string;
  serverCode: string;
  widgetCode: string;
  testNotes: string;
  platform: string;
};

const STORAGE_KEY = "iqacademy-agent-course-v1";
const PROJECT_KEY = "iqacademy-agent-project-v1";

const emptyProject: ProjectData = {
  idea: "",
  role: "",
  goal: "",
  audience: "",
  style: "",
  knowledge: "",
  actions: "",
  tools: "",
  memory: "",
  limits: "",
  prompt: "",
  config: "",
  serverCode: "",
  widgetCode: "",
  testNotes: "",
  platform: "website",
};

const lessons: Lesson[] = [
  {
    id: 1, module: 1, title: "Знакомство с ИИ-агентами", subtitle: "Понимаем, что будем создавать",
    explanation: "ИИ-агент — это не только текстовый промпт. Это система, в которой есть инструкция, модель ИИ, знания, инструменты, программная оболочка и правила безопасности. В этом курсе ты создашь проект, который можно будет адаптировать для сайта или мессенджера.",
    task: "Опиши простыми словами, какого помощника ты хочешь создать и какую проблему он будет решать.",
    placeholder: "Например: хочу создать секретаря для сайта, который отвечает посетителям, рассказывает об услугах и помогает записаться.",
    starter: "", kind: "text", check: v => v.trim().length >= 20,
    hint: "Опиши идею хотя бы двумя-тремя предложениями. Пока не нужно писать код."
  },
  {
    id: 2, module: 1, title: "Выбираем задачу и аудиторию", subtitle: "Для кого работает агент",
    explanation: "Хороший агент создаётся под конкретную задачу и конкретных пользователей. Чем яснее аудитория и её потребности, тем полезнее будут ответы агента.",
    task: "Укажи, кому помогает агент и в каких ситуациях к нему будут обращаться.",
    placeholder: "Например: посетители сайта, которые впервые знакомятся с услугами, хотят узнать цены, свободное время или оформить заявку.",
    starter: "", kind: "text", check: v => v.trim().length >= 20,
    hint: "Напиши, кто будет пользоваться агентом и с какими вопросами."
  },
  {
    id: 3, module: 1, title: "Определяем роль агента", subtitle: "Кем является твой агент",
    explanation: "Роль отвечает на вопрос: кто твой агент? Здесь не нужно перечислять все его задачи. Достаточно коротко определить его специализацию.",
    task: "Напиши одну ясную фразу о роли агента. Не добавляй кавычки.",
    placeholder: "Ты — виртуальный секретарь и консультант сайта.",
    starter: "", kind: "text", check: v => /^ты\s*[-–—]\s*\S+/i.test(v.trim().replace(/^[\s«»„“”"'`]+/, "")),
    hint: "Начни с фразы «Ты — ...». Например: Ты — агент-секретарь."
  },
  {
    id: 4, module: 1, title: "Формулируем цель и аудиторию", subtitle: "Что должен получить пользователь",
    explanation: "Цель — это результат работы агента, а не стиль его речи. Отдельно укажи, кому он помогает. Не смешивай цель с форматом ответа.",
    task: "Заполни два отдельных поля: цель агента и его аудитория.",
    placeholder: "Цель: помогать посетителям сайта узнавать об услугах, ценах и условиях, отвечать на вопросы и помогать оформлять заявки.\nАудитория: новые и постоянные клиенты сайта.",
    starter: "Цель: \nАудитория: ", kind: "text",
    check: v => /цель\s*:\s*\S.{7,}/i.test(v) && /аудитория\s*:\s*\S.{4,}/i.test(v),
    hint: "Нужны два содержательных блока: «Цель:» и «Аудитория:»."
  },
  {
    id: 5, module: 1, title: "Настраиваем характер и формат ответов", subtitle: "Как агент разговаривает",
    explanation: "Формат ответа определяет манеру общения: кратко или подробно, официально или дружелюбно, с примерами или без них. Это не цель агента.",
    task: "Опиши стиль общения и правила оформления ответов.",
    placeholder: "Стиль: вежливый, доброжелательный и спокойный.\nФормат ответа: коротко и понятно, без сложных слов. Если вопрос неясен — сначала задать уточняющий вопрос.",
    starter: "Стиль: \nФормат ответа: ", kind: "text",
    check: v => /стиль\s*:\s*\S.{4,}/i.test(v) && /формат ответа\s*:\s*\S.{7,}/i.test(v),
    hint: "Заполни отдельно стиль общения и формат ответа."
  },
  {
    id: 6, module: 1, title: "Создаём базу знаний", subtitle: "На что агент может опираться",
    explanation: "База знаний — это проверенная информация, которой агент может пользоваться: описание услуг, цены, инструкции, адреса, правила, ответы на частые вопросы. Не нужно просить агента выдумывать отсутствующие сведения.",
    task: "Перечисли, какие знания понадобятся агенту и откуда он их будет получать.",
    placeholder: "База знаний: описание услуг, актуальные цены, условия работы, адрес и контакты, ответы на частые вопросы. Источник: материалы и каталог на сайте.",
    starter: "База знаний: \nИсточники: ", kind: "text",
    check: v => /база знаний\s*:\s*\S.{8,}/i.test(v) && /источник[и]?\s*:\s*\S.{3,}/i.test(v),
    hint: "Укажи и сами сведения, и источник, откуда они берутся."
  },
  {
    id: 7, module: 1, title: "Определяем действия и инструменты", subtitle: "Что агент делает и чем пользуется",
    explanation: "Действия — это последовательность работы агента. Инструменты — подключённые средства, которые помогают выполнять действия. Например, календарь позволяет проверить свободное время, а форма заявки — передать запрос.",
    task: "Опиши минимум три действия и перечисли инструменты. Не просто называй их — объясни, для чего каждый нужен.",
    placeholder: "Действия:\n1. Определяет вопрос посетителя.\n2. Находит сведения об услугах и ценах.\n3. Проверяет свободное время и предлагает варианты.\n4. Передаёт заявку оператору.\n\nИнструменты:\nБаза знаний сайта — поиск проверенной информации.\nКалендарь — проверка расписания.\nФорма заявок — передача обращения.",
    starter: "Действия:\n1. \n2. \n3. \n\nИнструменты:\n", kind: "text",
    check: v => {
      const actions = (v.match(/(?:^|\n)\s*(?:\d+[.)]|шаг\s*\d+)/gi) || []).length;
      const tools = v.match(/инструмент[ыа]?\s*:\s*([\s\S]+)/i)?.[1]?.trim() || "";
      return actions >= 3 && tools.length >= 15;
    },
    hint: "Добавь не менее трёх действий с нумерацией и отдельный блок «Инструменты» с пояснениями."
  },
  {
    id: 8, module: 1, title: "Память и безопасность", subtitle: "Что запоминать и чего не делать",
    explanation: "Память может сохранять контекст разговора или данные, которые пользователь разрешил сохранить. Ограничения защищают клиента: агент не должен выдумывать цены, подтверждать запись без проверки или проводить оплату без согласия.",
    task: "Заполни блоки памяти и ограничений.",
    placeholder: "Память: учитывать контекст текущего разговора и не спрашивать повторно уже сообщённые сведения.\nОграничения: не выдумывать цены и расписание; не подтверждать запись без проверки; не выполнять оплату без подтверждения клиента; при сложном вопросе передавать обращение оператору.",
    starter: "Память: \n\nОграничения: ", kind: "text",
    check: v => /память\s*:\s*\S.{7,}/i.test(v) && /ограничения\s*:\s*\S.{7,}/i.test(v),
    hint: "Нужны осмысленные блоки «Память» и «Ограничения»."
  },
  {
    id: 9, module: 2, title: "Собираем системный промпт", subtitle: "Объединяем все решения",
    explanation: "Теперь соберём отдельные ответы в одну системную инструкцию. Промпт задаёт роль, цель, стиль, знания, действия, память и ограничения. Сам по себе промпт ещё не подключает календарь, оплату или сайт — для этого понадобится код и интеграции.",
    task: "Проверь собранный промпт и дополни его, если чего-то не хватает. В поле ниже уже появится черновик из предыдущих уроков.",
    placeholder: "Полный системный промпт агента...",
    starter: "", kind: "text", check: v => v.trim().length >= 180 && /роль/i.test(v) && /цель/i.test(v) && /огранич/i.test(v),
    hint: "Промпт должен содержать роль, цель, стиль общения, знания, действия и ограничения."
  },
  {
    id: 10, module: 2, title: "Создаём структуру проекта", subtitle: "Файлы и настройки агента",
    explanation: "Программный проект удобно разделять на файлы: конфигурация агента, серверный обработчик запросов, интерфейс чата и стили. Так код легче проверять и расширять.",
    task: "Посмотри на пример структуры и дополни её под своего агента. Это учебная схема проекта.",
    placeholder: "Напиши, какие файлы нужны твоему проекту и за что отвечает каждый.",
    starter: "agent-project/\n  config/agent.json       — настройки и инструкция агента\n  app/api/chat/route.ts   — серверный запрос к модели ИИ\n  components/ChatWidget.tsx — окно чата\n  components/chat.css    — оформление виджета\n  README.md              — инструкция по запуску\n",
    kind: "code", check: v => /agent\.json/.test(v) && /route\.ts/.test(v) && /ChatWidget/.test(v),
    hint: "В структуре должны быть конфигурация, серверный обработчик и интерфейс чата."
  },
  {
    id: 11, module: 2, title: "Пишем серверную часть", subtitle: "Безопасное подключение к ИИ",
    explanation: "Запрос к модели ИИ должен проходить через сервер. Секретный API-ключ нельзя помещать в HTML или JavaScript, который отправляется посетителю сайта. На сервере проверяются запросы и формируется ответ модели.",
    task: "Изучи учебный шаблон серверного обработчика. В следующем этапе мы подключим его к реальному провайдеру ИИ и переменным окружения.",
    placeholder: "Код серверного обработчика...",
    starter: `// app/api/chat/route.ts
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message : "";

    if (!message.trim()) {
      return NextResponse.json(
        { error: "Сообщение пустое" },
        { status: 400 }
      );
    }

    // Здесь сервер безопасно обращается к выбранной модели ИИ.
    // Секретный ключ хранится только в серверной переменной окружения.
    return NextResponse.json({
      message: "Сервер получил запрос. Подключение модели будет настроено отдельно."
    });
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос" },
      { status: 400 }
    );
  }
}`,
    kind: "code", check: v => /export\s+async\s+function\s+POST/.test(v) && /NextResponse\.json/.test(v) && /process\.env|переменн|сервер/i.test(v),
    hint: "В коде должна быть POST-функция, серверный ответ и понимание, что секреты хранятся на сервере."
  },
  {
    id: 12, module: 2, title: "Создаём интерфейс чата", subtitle: "Окно общения с агентом",
    explanation: "Виджет состоит из окна сообщений, поля ввода и кнопки отправки. На этом этапе создаём интерфейс. Подключение к серверу и реальному агенту проверим отдельно.",
    task: "Создай компонент чата на React. В шаблоне есть поле ввода, кнопка и отправка сообщения на серверный маршрут.",
    placeholder: "Код React-компонента...",
    starter: `"use client";

import { useState } from "react";

export default function ChatWidget() {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");

  async function sendMessage() {
    if (!message.trim()) return;

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await response.json();
    setAnswer(data.message || data.error || "Нет ответа");
    setMessage("");
  }

  return (
    <section className="agent-chat">
      <div className="agent-chat__answer">{answer}</div>
      <input
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Напишите сообщение..."
      />
      <button onClick={sendMessage}>Отправить</button>
    </section>
  );
}`,
    kind: "code", check: v => /useState/.test(v) && /fetch\(["']\/api\/chat/.test(v) && /<input/.test(v) && /<button/.test(v),
    hint: "Нужны состояние React, запрос к /api/chat, поле ввода и кнопка."
  },
  {
    id: 13, module: 3, title: "Тестируем агента", subtitle: "Проверяем реальные сценарии",
    explanation: "Тестирование помогает найти слабые места до публикации. Проверь обычный вопрос, неизвестный вопрос, запрос цены, просьбу о записи и попытку получить действие без подтверждения.",
    task: "Опиши не менее трёх тестовых ситуаций и ожидаемое поведение агента.",
    placeholder: "1. Клиент спрашивает цену — агент ищет её в базе знаний и не выдумывает.\n2. Клиент просит записать — агент проверяет календарь.\n3. Информации нет — агент честно сообщает об этом и предлагает связаться с оператором.",
    starter: "", kind: "text", check: v => (v.match(/(?:^|\n)\s*\d+[.)]/g) || []).length >= 3 && v.trim().length >= 80,
    hint: "Добавь три разных сценария и укажи ожидаемое поведение."
  },
  {
    id: 14, module: 3, title: "Исправляем ошибки и улучшаем агента", subtitle: "Учимся отлаживать",
    explanation: "Если агент отвечает неправильно, сначала выясни причину: не хватает знаний, неясная инструкция, отсутствует инструмент или ошибка в коде. Исправляй конкретную причину и повторяй тест.",
    task: "Опиши одну возможную ошибку агента, её причину и способ исправления.",
    placeholder: "Ошибка: агент называет старую цену.\nПричина: в базе знаний устаревшие сведения.\nИсправление: обновить источник цен и добавить правило проверять актуальность перед ответом.",
    starter: "Ошибка: \nПричина: \nИсправление: ", kind: "text",
    check: v => /ошибка\s*:\s*\S.{4,}/i.test(v) && /причина\s*:\s*\S.{4,}/i.test(v) && /исправление\s*:\s*\S.{4,}/i.test(v),
    hint: "Заполни три блока: ошибка, причина и исправление."
  },
  {
    id: 15, module: 4, title: "Создаём веб-виджет", subtitle: "Готовим чат для сайта",
    explanation: "Веб-виджет — это интерфейс, который посетитель видит на сайте. Для реального запуска ему нужен серверный адрес твоего агента. Встраиваемый код не должен содержать секретные ключи. Сейчас подготовим безопасный учебный шаблон.",
    task: "Подготовь код подключения виджета к сайту. Замени адрес API на адрес своего опубликованного серверного проекта после его развёртывания.",
    placeholder: "Код вставки на сайт...",
    starter: `<!-- Вставка виджета IQAcadem Agent -->
<div id="my-agent-widget"></div>
<script>
  (function () {
    const root = document.getElementById("my-agent-widget");
    if (!root) return;

    const frame = document.createElement("iframe");
    frame.src = "https://YOUR-AGENT-DOMAIN.example/widget";
    frame.title = "Чат-помощник";
    frame.style.width = "360px";
    frame.style.height = "560px";
    frame.style.maxWidth = "100%";
    frame.style.border = "0";
    frame.style.borderRadius = "16px";
    root.appendChild(frame);
  })();
</script>`,
    kind: "code", check: v => /my-agent-widget/.test(v) && /iframe/.test(v) && /YOUR-AGENT-DOMAIN/.test(v),
    hint: "Шаблон должен создать контейнер и iframe. Адрес домена заменяется после публикации."
  },
  {
    id: 16, module: 4, title: "Выбираем платформу и формируем проект", subtitle: "Готовим агента к подключению",
    explanation: "Один агент может работать на нескольких платформах. Для сайта нужен виджет, для Telegram и MAX — отдельные адаптеры и подключение к соответствующим официальным API. Для каждого варианта создаётся своя инструкция запуска. Само подключение требует серверной настройки и проверки доступности API.",
    task: "Выбери платформу и опиши, где будет работать твой агент и что нужно подготовить для запуска.",
    placeholder: "Например: сначала сайт — опубликовать сервер, заменить адрес в коде виджета и вставить код на страницу. Позже Telegram — создать бота, настроить токен в серверных переменных и подключить webhook.",
    starter: "Платформа: website\nПлан запуска:\n", kind: "text",
    check: v => /платформа\s*:\s*\S+/i.test(v) && /план запуска\s*:\s*\S.{20,}/i.test(v),
    hint: "Укажи платформу и конкретный план запуска. Не вставляй секретные токены в это поле."
  }
];

const moduleNames: Record<number, string> = {
  1: "Обучение · Проектируем агента",
  2: "Конструктор · Собираем проект и код",
  3: "Тестовая среда · Проверяем и улучшаем",
  4: "Запуск · Подключаем платформы"
};

function makePrompt(p: ProjectData) {
  return [
    "СИСТЕМНАЯ ИНСТРУКЦИЯ ИИ-АГЕНТА",
    "",
    "РОЛЬ",
    p.role,
    "",
    "ЦЕЛЬ",
    p.goal,
    "",
    "АУДИТОРИЯ",
    p.audience,
    "",
    "СТИЛЬ И ФОРМАТ ОТВЕТА",
    p.style,
    "",
    "ЗНАНИЯ И ИСТОЧНИКИ",
    p.knowledge,
    "",
    "ДЕЙСТВИЯ И СЦЕНАРИИ",
    p.actions,
    "",
    "ИНСТРУМЕНТЫ",
    p.tools,
    "",
    "ПАМЯТЬ",
    p.memory,
    "",
    "ОГРАНИЧЕНИЯ И БЕЗОПАСНОСТЬ",
    p.limits
  ].join("\n").trim();
}

export default function AgentCoursePage() {
  const [activeId, setActiveId] = useState(1);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [completed, setCompleted] = useState<number[]>([]);
  const [project, setProject] = useState<ProjectData>(emptyProject);
  const [notice, setNotice] = useState("");
  const [mounted, setMounted] = useState(false);

  const active = lessons.find(item => item.id === activeId) || lessons[0];
  const answer = answers[activeId] ?? active.starter;
  const progress = Math.round((completed.length / lessons.length) * 100);
  const moduleLessons = lessons.filter(item => item.module === active.module);
  const moduleCompleted = moduleLessons.filter(item => completed.includes(item.id)).length;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setActiveId(parsed.activeId || 1);
        setAnswers(parsed.answers || {});
        setCompleted(parsed.completed || []);
      }
      const savedProject = localStorage.getItem(PROJECT_KEY);
      if (savedProject) setProject({ ...emptyProject, ...JSON.parse(savedProject) });
    } catch (error) {
      console.error("Не удалось загрузить учебный проект", error);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ activeId, answers, completed }));
    localStorage.setItem(PROJECT_KEY, JSON.stringify(project));
  }, [mounted, activeId, answers, completed, project]);

  const generatedPrompt = useMemo(() => makePrompt(project), [project]);

  function updateAnswer(value: string) {
    setAnswers(previous => ({ ...previous, [activeId]: value }));
    setNotice("");
  }

  function syncProjectFromAnswers(nextAnswers: Record<number, string>) {
    const get = (id: number) => nextAnswers[id] || "";
    const role = get(3).trim();
    const goalBlock = get(4);
    const styleBlock = get(5);
    const knowledgeBlock = get(6);
    const actionsBlock = get(7);
    const memoryBlock = get(8);
    const extract = (text: string, label: string) =>
      text.match(new RegExp(`${label}\\s*:\\s*([\\s\\S]*?)(?=\\n[A-Za-zА-Яа-яЁё ]+\\s*:|$)`, "i"))?.[1]?.trim() || "";
    setProject(previous => ({
      ...previous,
      idea: get(1),
      audience: extract(goalBlock, "Аудитория"),
      goal: extract(goalBlock, "Цель"),
      role,
      style: extract(styleBlock, "Стиль") + "\n" + extract(styleBlock, "Формат ответа"),
      knowledge: extract(knowledgeBlock, "База знаний") + "\n" + extract(knowledgeBlock, "Источники"),
      actions: extract(actionsBlock, "Действия"),
      tools: extract(actionsBlock, "Инструменты"),
      memory: extract(memoryBlock, "Память"),
      limits: extract(memoryBlock, "Ограничения")
    }));
  }

  function checkLesson() {
    const valueToCheck = activeId === 9 && !answer.trim() ? generatedPrompt : answer;
    if (!active.check(valueToCheck)) {
      setNotice(`Пока не получилось проверить задание. ${active.hint}`);
      return;
    }
    const nextAnswers = { ...answers, [activeId]: valueToCheck };
    setAnswers(nextAnswers);
    syncProjectFromAnswers(nextAnswers);
    setCompleted(previous => previous.includes(activeId) ? previous : [...previous, activeId]);
    setNotice("Отлично! Задание принято. Прогресс сохранён в этом браузере.");
  }

  function goTo(id: number) {
    if (id > 1 && !completed.includes(id - 1)) {
      setNotice("Сначала выполни предыдущий урок — так проект будет собираться последовательно.");
      return;
    }
    setActiveId(id);
    setNotice("");
  }

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Скопировано в буфер обмена.");
    } catch {
      setNotice("Не удалось скопировать автоматически. Выдели текст и скопируй вручную.");
    }
  }

  const isPromptLesson = active.id === 9;
  const promptValue = isPromptLesson ? (answer || generatedPrompt) : answer;

  return (
    <main className="min-h-screen bg-[#070b18] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-cyan-400/15 bg-[#070b18]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4">
          <div>
            <Link href="/courses" className="text-sm text-cyan-300 hover:text-cyan-200">← Все курсы</Link>
            <h1 className="mt-1 text-xl font-black tracking-wide">IQAcadem <span className="text-cyan-300">/ AI Agent Studio</span></h1>
          </div>
          <div className="min-w-[150px] text-right">
            <div className="text-xs text-slate-400">Прогресс курса</div>
            <div className="text-sm font-bold text-cyan-200">{completed.length} / {lessons.length} · {progress}%</div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-4 p-4 xl:grid-cols-[270px_minmax(0,1fr)_300px]">
        <aside className="h-fit rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 xl:sticky xl:top-24">
          <div className="mb-4">
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">Твой маршрут</div>
            <div className="mt-1 text-lg font-bold">Создание ИИ-агента</div>
          </div>
          {[1, 2, 3, 4].map(module => (
            <div key={module} className="mb-4">
              <div className="mb-2 text-xs font-bold text-slate-400">{moduleNames[module]}</div>
              <div className="space-y-1">
                {lessons.filter(item => item.module === module).map(item => {
                  const done = completed.includes(item.id);
                  const locked = item.id > 1 && !completed.includes(item.id - 1);
                  return (
                    <button key={item.id} onClick={() => goTo(item.id)} disabled={locked}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${activeId === item.id ? "border border-cyan-400/50 bg-cyan-400/10 text-cyan-100" : done ? "text-emerald-300 hover:bg-emerald-400/5" : "text-slate-400 hover:bg-slate-800"} disabled:cursor-not-allowed disabled:opacity-40`}>
                      <span className="w-5">{done ? "✓" : locked ? "🔒" : String(item.id).padStart(2, "0")}</span>
                      <span className="flex-1">{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        <section className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-indigo-950/70 via-slate-900 to-cyan-950/40 p-5">
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">{moduleNames[active.module]} · Урок {active.id} из {lessons.length}</div>
            <h2 className="mt-2 text-2xl font-black">{active.title}</h2>
            <p className="mt-1 text-sm text-cyan-100/70">{active.subtitle}</p>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-300">{active.explanation}</p>
          </div>

          {active.id === 9 ? (
            <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-cyan-200">Системный промпт агента</h3>
                  <p className="text-xs text-slate-400">Собран из предыдущих уроков. Его можно отредактировать.</p>
                </div>
                <button onClick={() => copyText(promptValue)} className="rounded-lg border border-cyan-400/40 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-400/10">Скопировать</button>
              </div>
              <textarea value={answer || generatedPrompt} onChange={event => updateAnswer(event.target.value)} rows={18} className="w-full rounded-xl border border-slate-700 bg-[#050914] p-4 font-mono text-sm leading-6 text-slate-200 outline-none focus:border-cyan-400" />
              <p className="mt-2 text-xs text-slate-500">Промпт — инструкция для модели. Инструменты и реальные действия подключаются программным кодом на следующих этапах.</p>
            </div>
          ) : active.kind === "code" ? (
            <div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#080d19]">
              <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/80 px-4 py-3">
                <span className="text-xs font-bold text-slate-300">Редактор проекта · {active.id === 10 ? "structure.txt" : active.id === 11 ? "route.ts" : active.id === 12 ? "ChatWidget.tsx" : active.id === 15 ? "embed.html" : "project.txt"}</span>
                <span className="text-xs text-cyan-300">Практика</span>
              </div>
              <Editor height="430px" language={active.id === 11 || active.id === 12 ? "typescript" : active.id === 15 ? "html" : "plaintext"} theme="vs-dark" value={answer} onChange={value => updateAnswer(value || "")}
                options={{ minimap: { enabled: false }, fontSize: 13, wordWrap: "on", automaticLayout: true, scrollBeyondLastLine: false, padding: { top: 14 } }} />
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
              <label className="mb-3 block text-sm font-bold text-cyan-200">Твоё задание</label>
              <p className="mb-3 text-sm leading-6 text-slate-300">{active.task}</p>
              <textarea value={answer} onChange={event => updateAnswer(event.target.value)} rows={active.id === 7 || active.id === 8 ? 12 : 7} placeholder={active.placeholder}
                className="w-full rounded-xl border border-slate-700 bg-[#050914] p-4 text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-400" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900/70 p-4">
            <button onClick={checkLesson} className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-cyan-950/30 hover:brightness-110">Проверить и сохранить этап</button>
            {activeId > 1 && <button onClick={() => goTo(activeId - 1)} className="rounded-xl border border-slate-600 px-4 py-3 text-sm text-slate-300 hover:border-cyan-400">← Назад</button>}
            {activeId < lessons.length && completed.includes(activeId) && <button onClick={() => goTo(activeId + 1)} className="rounded-xl border border-cyan-400/40 px-4 py-3 text-sm font-bold text-cyan-200 hover:bg-cyan-400/10">Следующий урок →</button>}
            {notice && <p className="w-full text-sm text-cyan-200">{notice}</p>}
          </div>

          {active.id === 16 && completed.includes(16) && (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-5">
              <h3 className="text-xl font-black text-emerald-200">Основной маршрут завершён!</h3>
              <p className="mt-2 text-sm text-slate-300">Твой учебный проект собран. Следующий этап разработки IQAcadem — подключение реального тестового запуска, сохранения проектов в личном кабинете и генерации пакетов интеграции.</p>
              <button onClick={() => copyText(generatedPrompt)} className="mt-4 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950">Скопировать собранный промпт</button>
            </div>
          )}
        </section>

        <aside className="h-fit space-y-4 xl:sticky xl:top-24">
          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-4">
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">Синтакс · подсказка</div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-400/10 text-2xl">🤖</div>
              <div><div className="font-bold">Твой ИИ-наставник</div><div className="text-xs text-emerald-300">Помогает на каждом этапе</div></div>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-300">{active.hint}</p>
            <p className="mt-3 rounded-lg bg-slate-800/80 p-3 text-xs leading-5 text-slate-400">Подсказка: пиши своими словами. Проверка оценивает наличие необходимых частей задания, а не совпадение с примером дословно.</p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-cyan-200">Карточка проекта</h3>
              <span className="text-xs text-slate-500">{moduleCompleted}/{moduleLessons.length} этапов модуля</span>
            </div>
            <div className="space-y-3 text-xs">
              {[
                ["Роль", project.role],
                ["Цель", project.goal],
                ["Формат", project.style],
                ["Знания", project.knowledge],
                ["Действия", project.actions],
                ["Инструменты", project.tools],
                ["Память", project.memory],
                ["Ограничения", project.limits]
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="mb-1 font-bold text-slate-300">{label}</div>
                  <div className="line-clamp-2 text-slate-500">{value || "Будет заполнено по мере прохождения"}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
            <div className="text-xs font-bold uppercase tracking-widest text-amber-200">Важно о запуске</div>
            <p className="mt-2 text-xs leading-5 text-slate-400">Учебные шаблоны кода не являются опубликованным сервисом. Для реального агента потребуются сервер, ключ модели в защищённых переменных окружения, проверка доступа и подключение выбранной платформы.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
