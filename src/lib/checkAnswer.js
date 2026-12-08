import { evaluateMath } from "./MathEvaluator";

export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFC")
    .toLocaleLowerCase("ru-RU")
    .trim()
    .replace(/\s+/gu, " ");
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
      task.answer,
      ...(task.acceptedAnswers || []),
    ];

    const actual = normalizeText(answer);

    return result(
      acceptedAnswers.some(
        (expected) => normalizeText(expected) === actual,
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

    try {
      actual = evaluateMath(answer);
    } catch (error) {
      return {
        status: "invalid",
        message: error.message,
      };
    }

    let expected;

    try {
      expected = evaluateMath(task.answer);
    } catch {
      return {
        status: "invalid",
        message: "Ошибка эталонного ответа. Сообщи об ошибке задания.",
      };
    }

    return result(Math.abs(actual - expected) < 1e-6);
  }

  return {
    status: "invalid",
    message: "Для этого формата пока не настроена проверка",
  };
}
