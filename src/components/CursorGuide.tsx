import { useEffect, useRef, useState } from "react";

export default function CursorGuide() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let lastX = 0, lastY = 0;
    const onMove = (e: PointerEvent) => {
      lastX = e.clientX; lastY = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setPos({ x: lastX, y: lastY });
        setActive(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setActive(false), 1500);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer.current);
    };
  }, []);

  if (!pos) return null;
  return (
    <div className={`cursor-guide ${active ? "cursor-guide--on" : ""}`} aria-hidden="true">
      <div className="cursor-guide__h" style={{ top: pos.y }} />
      <div className="cursor-guide__v" style={{ left: pos.x }} />
      <div className="cursor-guide__dot" style={{ left: pos.x, top: pos.y }} />
    </div>
  );
}
