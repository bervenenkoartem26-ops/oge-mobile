export default function PhysicsDiagram({ diagram }) {
  if (!diagram) return null;
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  return (
    <figure className="physics-diagram mt-5 rounded-2xl bg-element p-4">
      <svg role="img" aria-label={diagram.type === "graph" ? `График: за ${diagram.t} с скорость выросла от 0 до ${diagram.v} м/с` : diagram.type === "forces" ? `Силы: вправо ${diagram.f} Н, влево ${diagram.friction} Н` : diagram.type === "lever" ? `Рычаг: сила ${diagram.f} Н на плече ${diagram.l1} м, второе плечо ${diagram.l2} м` : "Схема электрической цепи"} viewBox="0 0 300 150" className="h-auto w-full" style={{ maxHeight: 190 }}>
        <g {...common}>
          {diagram.type === "graph" && <><path d="M42 16 V122 H280 M42 122 L250 28" /><path d="M250 28 V122 M42 28 H250" strokeDasharray="4 5" opacity=".45" /></>}
          {diagram.type === "forces" && <><rect x="115" y="52" width="70" height="55" rx="8" /><path d="M30 109 H270 M112 78 H48 M48 78 l10 -7 M48 78 l10 7 M188 78 H254 M254 78 l-10 -7 M254 78 l-10 7" /></>}
          {diagram.type === "lever" && <><path d="M25 64 H275 M150 64 L130 112 H170 Z M55 26 V64 M55 64 l-7 -10 M55 64 l7 -10 M250 26 V64 M250 64 l-7 -10 M250 64 l7 -10 M55 126 H150 M150 126 H250" /></>}
          {diagram.type === "circuit" && (diagram.mode === "parallel" ? <><path d="M35 75 H70 V35 H105 M165 35 H230 V115 H165 M105 115 H70 V75 M230 75 H270 M270 75 V135 H35 V75" /><rect x="105" y="25" width="60" height="20" rx="3" /><rect x="105" y="105" width="60" height="20" rx="3" />{diagram.values.length === 3 && <><path d="M70 75 H105 M165 75 H230" /><rect x="105" y="65" width="60" height="20" rx="3" /></>}</> : diagram.mode === "single" ? <><path d="M35 75 H115 M185 75 H270 V130 H35 V75" /><rect x="115" y="65" width="70" height="20" rx="3" /></> : <><path d="M35 75 H55 M245 75 H270 V130 H35 V75" /><rect x="55" y="65" width="50" height="20" rx="3" /><path d="M105 75 H115" /><rect x="115" y="65" width="50" height="20" rx="3" /><path d="M165 75 H175" /><rect x="175" y="65" width="70" height="20" rx="3" /></>)}
        </g>
        <g fill="currentColor" fontSize="12" fontFamily="system-ui, sans-serif">
          {diagram.type === "graph" && <><text x="6" y="20">v, м/с</text><text x="245" y="143">t, с</text><text x="12" y="32">{diagram.v}</text><text x="242" y="139">{diagram.t}</text><text x="32" y="138">0</text></>}
          {diagram.type === "forces" && <><text x="28" y="60">{diagram.friction} Н</text><text x="208" y="60">{diagram.f} Н</text></>}
          {diagram.type === "lever" && <><text x="24" y="18">{diagram.f} Н</text><text x="225" y="18">? Н</text><text x="85" y="143">{diagram.l1} м</text><text x="190" y="143">{diagram.l2} м</text></>}
          {diagram.type === "circuit" && <><text x="10" y="18">{diagram.voltage ? `U = ${diagram.voltage} В` : diagram.mode === "parallel" ? "Параллельное соединение" : "Последовательное соединение"}</text>{diagram.mode === "parallel" ? <><text x="111" y="20">{diagram.values[0]} Ом</text><text x="111" y="103">{diagram.values[1]} Ом</text>{diagram.values.length === 3 && <text x="111" y="62">{diagram.values[2]} Ом</text>}</> : diagram.values.map((v, i) => <text key={i} x={diagram.mode === "single" ? 119 : 58 + i * 60} y="58">{v} Ом</text>)}</>}
        </g>
      </svg>
    </figure>
  );
}
