import { evaluateMath } from "./MathEvaluator.js";
import { expandTemplates, parseRational } from "./fractions.js";

export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFC")
    .toLocaleLowerCase("ru-RU")
    .replace(/ё/gu, "е")
    .trim()
    .replace(/[."'«»„“”]+$/gu, "")
    .trim()
    .replace(/\s+/gu, " ");
}

// Не более одной вставки, удаления, замены или перестановки соседних букв.
function oneTypo(actual, expected) {
  if (actual === expected) return true;
  if (Array.from(expected).length <= 4 || !/^\p{L}+$/u.test(actual) || !/^\p{L}+$/u.test(expected)) return false;
  const a = Array.from(actual), b = Array.from(expected);
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    const differences = a.map((letter, i) => letter === b[i] ? -1 : i).filter((i) => i >= 0);
    return differences.length === 1 || (differences.length === 2 && differences[1] === differences[0] + 1 && a[differences[0]] === b[differences[1]] && a[differences[1]] === b[differences[0]]);
  }
  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;
  let i = 0;
  while (i < shorter.length && longer[i] === shorter[i]) i++;
  return shorter.slice(i).every((letter, index) => letter === longer[i + index + 1]);
}

function matchesText(actual, expected) {
  const actualWords = normalizeText(actual).split(" ");
  const expectedWords = normalizeText(expected).split(" ");
  return actualWords.length === expectedWords.length && actualWords.every((word, index) => oneTypo(word, expectedWords[index]));
}

export function checkAnswer(task, rawAnswer) {
  const answer = String(rawAnswer ?? "").trim();

  if (!answer) {
    return {
      status: "invalid",
      message: "Сначала введи ответ",
    };
  }

  if (task.responseType === "extended") {
    return {
      status: "needs-review",
      score: null,
      maxScore: task.maxScore,
    };
  }

  function result(correct) {
    return {
      status: correct ? "correct" : "incorrect",
      score: correct ? task.maxScore : 0,
      maxScore: task.maxScore,
    };
  }

  if (task.inputType === "text") {
    const acceptedAnswers = [
      ...(Array.isArray(task.answer) ? task.answer : [task.answer]),
      ...(task.acceptedAnswers || []),
    ];

    const actual = normalizeText(answer);

    return result(
      acceptedAnswers.some(
        (expected) => matchesText(actual, expected),
      ),
    );
  }

  if (task.inputType === "digits") {
    if (!/^[1-9]+$/.test(answer)) {
      return {
        status: "invalid",
        message: "Используй цифры от 1 до 9",
      };
    }

    // Для этих заданий инструкция требует возрастающего порядка.
    // Не сортируем автоматически и не скрываем ошибку ученика.
    return result(answer === String(task.answer));
  }

  if (task.inputType === "matching") {
    const length = task.answerLabels?.length || 3;

    if (!new RegExp(`^[1-9]{${length}}$`).test(answer)) {
      return {
        status: "invalid",
        message: `Введи ${length} цифры в порядке ${
          task.answerLabels?.join(", ") || "А, Б, В"
        }`,
      };
    }

    // Повторение цифр допускается:
    // в некоторых заданиях один вариант используется несколько раз.
    return result(answer === String(task.answer));
  }

  if (task.inputType === "math") {
    let actual;
    let actualRational;

    try {
      actualRational = parseRational(answer);
      actual = actualRational ? null : evaluateMath(expandTemplates(answer));
    } catch (error) {
      return {
        status: "invalid",
        message: error.message,
      };
    }

    let expected;
    let expectedRational;

    try {
      expectedRational = parseRational(task.answer);
      expected = expectedRational ? null : evaluateMath(expandTemplates(task.answer));
    } catch {
      return {
        status: "invalid",
        message: "Ошибка эталонного ответа. Сообщи об ошибке задания.",
      };
    }

    if (actualRational && expectedRational) {
      return result(actualRational.numerator * expectedRational.denominator === expectedRational.numerator * actualRational.denominator);
    }
    if (actualRational) actual = Number(actualRational.numerator) / Number(actualRational.denominator);
    if (expectedRational) expected = Number(expectedRational.numerator) / Number(expectedRational.denominator);
    return result(Math.abs(actual - expected) < 1e-6);
  }

  return {
    status: "invalid",
    message: "Для этого формата пока не настроена проверка",
  };
}
