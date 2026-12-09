import { Fragment } from "react";

// Не преобразуем фрагменты дат, URL и чисел с несколькими косыми чертами.
const FRACTION = /(?<![\p{L}\p{N}_/])(?:(\d+)[ \t]+)?(\d+)\/(\d+)(?![\p{L}\p{N}_/])/gu;

export function Fraction({ whole, numerator, denominator }) {
  const spoken = `${whole ? `${whole} и ` : ""}${numerator || "пустой числитель"} дробь ${denominator || "пустой знаменатель"}`;
  return (
    <span className="math-number" aria-label={spoken}>
      <span aria-hidden="true" className="math-number-inner">
        {whole && <span className="math-whole">{whole}</span>}
        <span className="math-fraction">
          <span className="math-numerator">{numerator || "□"}</span>
          <span>{denominator || "□"}</span>
        </span>
      </span>
    </span>
  );
}

export default function MathText({ children }) {
  const text = String(children ?? "");
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(FRACTION)) {
    parts.push(<Fragment key={`text-${match.index}`}>{text.slice(last, match.index)}</Fragment>);
    parts.push(<Fraction key={`fraction-${match.index}`} whole={match[1]} numerator={match[2]} denominator={match[3]} />);
    last = match.index + match[0].length;
  }
  parts.push(<Fragment key="end">{text.slice(last)}</Fragment>);
  return parts;
}
