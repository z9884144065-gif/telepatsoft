"use client";
import { useEffect, useRef, useState } from "react";

type Step = {
  time: number; // секунда видео, когда появляется запись
  svg: React.ReactNode;
};

const steps: Step[] = [
  {
    time: 4,
    svg: (
      <g>
        <circle cx="100" cy="100" r="70" fill="none" stroke="#00f0ff" strokeWidth="3" />
        <path d="M100 30 A70 70 0 0 1 100 170 Z" fill="rgba(0,240,255,0.25)" />
        <line x1="100" y1="30" x2="100" y2="170" stroke="#00f0ff" strokeWidth="3" />
        <text x="190" y="95" fill="#e6f7ff" fontSize="34" fontWeight="700">1/2</text>
        <text x="190" y="125" fill="#8fb3c7" fontSize="16">одна из двух частей</text>
      </g>
    ),
  },
  {
    time: 12,
    svg: (
      <g transform="translate(0,220)">
        <circle cx="100" cy="100" r="70" fill="none" stroke="#a855f7" strokeWidth="3" />
        <path d="M100 100 L100 30 A70 70 0 1 1 30 100 Z" fill="rgba(168,85,247,0.25)" />
        <line x1="100" y1="30" x2="100" y2="170" stroke="#a855f7" strokeWidth="3" />
        <line x1="30" y1="100" x2="170" y2="100" stroke="#a855f7" strokeWidth="3" />
        <text x="190" y="95" fill="#e6f7ff" fontSize="34" fontWeight="700">3/4</text>
        <text x="190" y="125" fill="#8fb3c7" fontSize="16">три из четырёх частей</text>
      </g>
    ),
  },
  {
    time: 22,
    svg: (
      <g transform="translate(0,440)">
        <text x="20" y="60" fill="#fbbf24" fontSize="42" fontWeight="800">1/2 &lt; 3/4</text>
        <text x="20" y="95" fill="#8fb3c7" fontSize="16">три четверти больше половины</text>
      </g>
    ),
  },
];

export default function MathBoard({ videoRef }: { videoRef: React.RefObject<HTMLVideoElement> }) {
  const [currentTime, setCurrentTime] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const tick = () => {
      setCurrentTime(video.currentTime);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [videoRef]);

  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 rounded-2xl border border-cyan-400/30 bg-slate-950/60 backdrop-blur-sm overflow-hidden">
        <svg viewBox="0 0 520 560" className="w-full h-full">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g filter="url(#glow)">
            {steps.map((step, i) => (
              <g
                key={i}
                style={{
                  opacity: currentTime >= step.time ? 1 : 0,
                  transition: "opacity 0.6s ease, transform 0.6s ease",
                  transform: currentTime >= step.time ? "translateY(0)" : "translateY(8px)",
                }}
              >
                {step.svg}
              </g>
            ))}
          </g>
        </svg>
        <div className="absolute top-3 left-4 text-xs uppercase tracking-widest text-cyan-300/70">
          Прозрачная доска
        </div>
      </div>
    </div>
  );
}
