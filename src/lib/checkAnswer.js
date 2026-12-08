import { evaluateMath } from "./MathEvaluator";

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

  if (task.inputType === "digits") {
    if (!/^[1-5]+$/.test(answer)) {
      return {
        status: "invalid",
        message: "Используй цифры от 1 до 5",
      };
    }

    // Не преобразуем в число и не сортируем:
    // последовательность ответа может иметь значение.
    const correct = answer === String(task.answer);

    return {
      status: correct ? "correct" : "incorrect",
      score: correct ? task.maxScore : 0,
      maxScore: task.maxScore,
    };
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
        message: "Не удалось проверить эталон. Сообщи об ошибке задания.",
      };
    }

    const correct = Math.abs(actual - expected) < 1e-6;

    return {
      status: correct ? "correct" : "incorrect",
      score: correct ? task.maxScore : 0,
      maxScore: task.maxScore,
    };
  }

  return {
    status: "invalid",
    message: "Для этого задания пока не настроена проверка",
  };
}
