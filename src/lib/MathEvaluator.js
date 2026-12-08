const MAX_LENGTH = 160;
const MAX_DEPTH = 40;

export class MathParseError extends Error {
  constructor(message = "Проверь запись ответа") {
    super(message);
    this.name = "MathParseError";
  }
}

export function evaluateMath(expression) {
  if (typeof expression === "number") {
    if (!Number.isFinite(expression)) {
      throw new MathParseError("Ответ должен быть конечным числом");
    }

    return expression;
  }

  if (typeof expression !== "string") {
    throw new MathParseError();
  }

  if (expression.length > MAX_LENGTH) {
    throw new MathParseError("Слишком длинное выражение");
  }

  const source = expression
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/");

  if (!source) {
    throw new MathParseError("Введи ответ");
  }

  const tokens = [];
  let position = 0;

  while (position < source.length) {
    const rest = source.slice(position);
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)/);

    if (number) {
      tokens.push({
        type: "number",
        value: Number(number[0]),
      });

      position += number[0].length;
      continue;
    }

    const char = source[position];

    if ("+-*/()√".includes(char)) {
      tokens.push({ type: char });
      position += 1;
      continue;
    }

    throw new MathParseError("В записи есть неподдерживаемый символ");
  }

  tokens.push({ type: "end" });

  let cursor = 0;
  let depth = 0;

  const peek = () => tokens[cursor].type;

  function consume(type) {
    if (peek() !== type) {
      throw new MathParseError("Проверь скобки и знаки");
    }

    return tokens[cursor++];
  }

  function finite(value) {
    if (!Number.isFinite(value)) {
      throw new MathParseError("Получилось недопустимое значение");
    }

    return value;
  }

  function nested(callback) {
    depth += 1;

    if (depth > MAX_DEPTH) {
      throw new MathParseError("Слишком сложное выражение");
    }

    try {
      return callback();
    } finally {
      depth -= 1;
    }
  }

  function parseExpression() {
    let value = parseProduct();

    while (peek() === "+" || peek() === "-") {
      const operator = tokens[cursor++].type;
      const right = parseProduct();

      value = finite(
        operator === "+" ? value + right : value - right,
      );
    }

    return value;
  }

  function startsImplicitProduct() {
    // Например: 2√3, 2(3+4), (2)(3).
    return ["number", "(", "√"].includes(peek());
  }

  function parseProduct() {
    let value = parseUnary();

    while (
      peek() === "*" ||
      peek() === "/" ||
      startsImplicitProduct()
    ) {
      let operator = "*";

      if (peek() === "*" || peek() === "/") {
        operator = tokens[cursor++].type;
      }

      const right = parseUnary();

      if (operator === "/" && right === 0) {
        throw new MathParseError("На ноль делить нельзя");
      }

      value = finite(
        operator === "/" ? value / right : value * right,
      );
    }

    return value;
  }

  function parseUnary() {
    return nested(() => {
      if (peek() === "+") {
        consume("+");
        return parseUnary();
      }

      if (peek() === "-") {
        consume("-");
        return finite(-parseUnary());
      }

      if (peek() === "√") {
        consume("√");

        const value = parseUnary();

        if (value < 0) {
          throw new MathParseError(
            "Под корнем должно быть неотрицательное число",
          );
        }

        return finite(Math.sqrt(value));
      }

      return parsePrimary();
    });
  }

  function parsePrimary() {
    if (peek() === "number") {
      return finite(consume("number").value);
    }

    if (peek() === "(") {
      consume("(");

      const value = parseExpression();

      consume(")");
      return value;
    }

    throw new MathParseError("Выражение не закончено");
  }

  const result = parseExpression();

  consume("end");

  return finite(result);
}

export function mathAnswersEqual(actual, expected, epsilon = 1e-6) {
  try {
    const a = evaluateMath(actual);
    const b = evaluateMath(expected);

    return Math.abs(a - b) < epsilon;
  } catch {
    return false;
  }
}
