"use client";
import { useState } from "react";

const artMap: Record<string, { src: string; alt: string }> = {
  programming: { src: "/courses/programming.jpg", alt: "Программирование" },
  "ai-agents": { src: "/courses/ai-agents.jpg", alt: "ИИ-агенты с нуля" },
  math: { src: "/courses/math.jpg", alt: "Математика" },
  physics: { src: "/courses/physics.jpg", alt: "Физика" },
};

export default function CourseArt({ id }: { id: string }) {
  const [failed, setFailed] = useState(false);
  const art = artMap[id];

  if (!art || failed) return <FallbackArt id={id} />;

  return (
    <img
      src={art.src}
      alt={art.alt}
      className="w-full h-44 object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function FallbackArt({ id }: { id: string }) {
  return (
    <div className="w-full h-44 flex items-center justify-center bg-slate-900 text-4xl">
      {id === "programming" && "👨‍💻"}
      {id === "ai-agents" && "🤖"}
      {id === "math" && "📐"}
      {id === "physics" && "🍎"}
    </div>
  );
}
