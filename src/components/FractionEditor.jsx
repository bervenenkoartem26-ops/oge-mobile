import MathText from "./MathText";
import { TEMPLATE_PATTERN } from "../lib/fractions";

const names = { whole: "Целая часть", numerator: "Числитель", denominator: "Знаменатель" };

export default function FractionEditor({ value, active, onSelect, disabled }) {
  const parts = [];
  let last = 0;
  for (const match of value.matchAll(TEMPLATE_PATTERN)) {
    if (match.index > last) parts.push(<MathText key={`text-${last}`}>{value.slice(last, match.index)}</MathText>);
    const [, kind, whole, numerator, denominator] = match;
    const cell = (name, contents) => (
      <button type="button" disabled={disabled} aria-label={`${names[name]}: ${contents || "пусто"}`} aria-pressed={active?.start === match.index && active.slot === name} onClick={() => onSelect({ start: match.index, slot: name })} className={`fraction-cell ${active?.start === match.index && active.slot === name ? "fraction-cell-active" : ""}`}>{contents || "□"}</button>
    );
    parts.push(
      <span key={`fraction-${match.index}`} className="inline-flex items-center gap-1 align-middle" role="group" aria-label={kind === "m" ? "Смешанная дробь" : "Обыкновенная дробь"}>
        {kind === "m" && cell("whole", whole)}
        <span className="inline-flex flex-col items-stretch">
          <span className="border-b-2 border-current pb-0.5">{cell("numerator", numerator)}</span>
          <span className="pt-0.5">{cell("denominator", denominator)}</span>
        </span>
      </span>,
    );
    last = match.index + match[0].length;
  }
  if (last < value.length) parts.push(<MathText key={`text-${last}`}>{value.slice(last)}</MathText>);
  return <div className="flex max-w-full flex-wrap items-center justify-center gap-1 text-2xl font-medium tabular-nums">{parts.length ? parts : <span className="text-base font-normal text-muted">Введи ответ на панели ниже</span>}</div>;
}
