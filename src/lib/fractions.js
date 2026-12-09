import { MathParseError } from "./MathEvaluator.js";

export const TEMPLATE_PATTERN = /⟦([fm]);(\d*);(\d*);(\d*)⟧/g;

export function expandTemplates(value) {
  const expanded = String(value).replace(TEMPLATE_PATTERN, (_, kind, whole, numerator, denominator) => {
    if ((kind === "m" && !whole) || !numerator || !denominator) {
      throw new MathParseError("Заполни все ячейки дроби");
    }
    if (BigInt(denominator) === 0n) throw new MathParseError("Знаменатель не может быть равен нулю");
    return kind === "m" ? `(${whole}+${numerator}/${denominator})` : `(${numerator}/${denominator})`;
  });
  if (/[⟦⟧]/u.test(expanded)) throw new MathParseError("Проверь запись дроби");
  return expanded;
}

// Простые рациональные ответы сравниваются точно, без округления Number.
export function parseRational(value) {
  let source = String(value).trim().replace(/[−–]/g, "-");
  if (source.length > 160) throw new MathParseError("Слишком длинное выражение");
  const template = source.match(/^([+-]?)⟦([fm]);(\d*);(\d*);(\d*)⟧$/u);
  if (template) {
    const [, sign, kind, whole, numerator, denominator] = template;
    if ((kind === "m" && !whole) || !numerator || !denominator) throw new MathParseError("Заполни все ячейки дроби");
    source = kind === "m" ? `${sign}${whole} ${numerator}/${denominator}` : `${sign}${numerator}/${denominator}`;
  }
  const mixed = source.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/u);
  if (mixed) {
    const denominator = BigInt(mixed[4]);
    if (!denominator) throw new MathParseError("Знаменатель не может быть равен нулю");
    const numerator = BigInt(mixed[2]) * denominator + BigInt(mixed[3]);
    return { numerator: mixed[1] === "-" ? -numerator : numerator, denominator };
  }
  const fraction = source.match(/^([+-]?\d+)\s*\/\s*(\d+)$/u);
  if (fraction) {
    const denominator = BigInt(fraction[2]);
    if (!denominator) throw new MathParseError("Знаменатель не может быть равен нулю");
    return { numerator: BigInt(fraction[1]), denominator };
  }
  const decimal = source.match(/^([+-]?)(?:(\d+)(?:[.,](\d*))?|[.,](\d+))$/u);
  if (!decimal) return parseRationalExpression(source);
  const digits = decimal[3] ?? decimal[4] ?? "";
  const denominator = 10n ** BigInt(digits.length);
  const magnitude = BigInt(decimal[2] || "0") * denominator + BigInt(digits || "0");
  return { numerator: decimal[1] === "-" ? -magnitude : magnitude, denominator };
}

function parseRationalExpression(value) {
  const source = expandTemplates(value).replace(/\s+/g, "").replace(/,/g, ".").replace(/[×·]/g, "*").replace(/÷/g, "/");
  if (/[^\d.+\-*/()]/u.test(source)) return null;
  const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/()]/g) || [];
  if (tokens.join("") !== source) return null;
  let cursor = 0;
  let depth = 0;
  const calculate = (a, b, operator) => {
    if (operator === "/" && b.numerator === 0n) throw new MathParseError("На ноль делить нельзя");
    if (operator === "+" || operator === "-") return { numerator: a.numerator * b.denominator + (operator === "+" ? 1n : -1n) * b.numerator * a.denominator, denominator: a.denominator * b.denominator };
    if (operator === "*") return { numerator: a.numerator * b.numerator, denominator: a.denominator * b.denominator };
    return { numerator: a.numerator * b.denominator, denominator: a.denominator * b.numerator };
  };
  function unary() {
    if (++depth > 40) throw new MathParseError("Слишком сложное выражение");
    try {
      const token = tokens[cursor++];
      if (token === "+") return unary();
      if (token === "-") { const number = unary(); return { ...number, numerator: -number.numerator }; }
      if (token === "(") {
        const number = expression();
        if (tokens[cursor++] !== ")") throw new MathParseError("Проверь скобки и знаки");
        return number;
      }
      if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/u.test(token)) throw new MathParseError("Выражение не закончено");
      const [integer, decimals = ""] = token.split(".");
      const denominator = 10n ** BigInt(decimals.length);
      return { numerator: BigInt(integer || "0") * denominator + BigInt(decimals || "0"), denominator };
    } finally { depth--; }
  }
  function product() {
    let number = unary();
    while (tokens[cursor] === "*" || tokens[cursor] === "/" || tokens[cursor] === "(" || /^\d|^\./.test(tokens[cursor] || "")) {
      const operator = tokens[cursor] === "*" || tokens[cursor] === "/" ? tokens[cursor++] : "*";
      number = calculate(number, unary(), operator);
    }
    return number;
  }
  function expression() {
    let number = product();
    while (tokens[cursor] === "+" || tokens[cursor] === "-") {
      const operator = tokens[cursor++];
      number = calculate(number, product(), operator);
    }
    return number;
  }
  const result = expression();
  if (cursor !== tokens.length) throw new MathParseError("Проверь скобки и знаки");
  return result;
}
