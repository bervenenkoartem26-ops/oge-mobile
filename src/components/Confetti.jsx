import { useEffect, useMemo, useState } from "react";

const COLORS = ["#30d158", "#0a84ff", "#ffd60a", "#ff453a", "#bf5af2"];

export default function Confetti({ count = 60 }) {
  const [visible, setVisible] = useState(true);

  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        color: COLORS[index % COLORS.length],
        dx: Math.round(Math.random() * 200 - 100),
        rot: Math.round(Math.random() * 720 - 360),
        dur: 1.8 + Math.random() * 1.4,
        delay: Math.random() * 0.3,
      })),
    [count],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 3800);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div aria-hidden="true">
      {pieces.map((piece) => (
        <i
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}vw`,
            background: piece.color,
            "--dx": `${piece.dx}px`,
            "--rot": `${piece.rot}deg`,
            "--dur": `${piece.dur}s`,
            "--delay": `${piece.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
