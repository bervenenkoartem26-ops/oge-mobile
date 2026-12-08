import { describe, expect, it } from "vitest";
import { checkAnswer } from "./checkAnswer";
import { TASKS } from "../tasks";

describe("Текстовые ответы", () => {
  const task = {
    responseType: "short",
    inputType: "text",
    answer: "артистический дар",
    maxScore: 1,
  };

  it("игнорирует регистр и лишние пробелы", () => {
    expect(
      checkAnswer(task, "  АРТИСТИЧЕСКИЙ   дар  ").status,
    ).toBe("correct");
  });

  it("не принимает другое слово", () => {
    expect(
      checkAnswer(task, "артистичный дар").status,
    ).toBe("incorrect");
  });
});

describe("Соответствие", () => {
  const task = {
    responseType: "short",
    inputType: "matching",
    answerLabels: ["А", "Б", "В"],
    answer: "345",
    maxScore: 1,
  };

  it("принимает ответ в порядке А, Б, В", () => {
    expect(checkAnswer(task, "345").status).toBe("correct");
  });

  it("не переставляет цифры", () => {
    expect(checkAnswer(task, "543").status).toBe("incorrect");
  });

  it("требует заполнить все три позиции", () => {
    expect(checkAnswer(task, "34").status).toBe("invalid");
  });
});

describe("Цифры 1–9", () => {
  it("поддерживает цифры старше 5", () => {
    const task = {
      responseType: "short",
      inputType: "digits",
      answer: "789",
      maxScore: 1,
    };

    expect(checkAnswer(task, "789").status).toBe("correct");
  });
});

describe("Целостность банка", () => {
  it("не содержит повторяющихся идентификаторов", () => {
    expect(new Set(TASKS.map((task) => task.id)).size)
      .toBe(TASKS.length);
  });

  it.each(TASKS)("$id принимает собственный эталон", (task) => {
    expect(checkAnswer(task, task.answer).status)
      .toBe("correct");
  });

  it.each(TASKS)("$id содержит правила и решение", (task) => {
    expect(task.prompt.trim().length).toBeGreaterThan(30);
    expect(task.rules.length).toBeGreaterThan(0);
    expect(task.solutionSteps.length).toBeGreaterThan(0);

    for (const item of task.rules) {
      expect(item.title).toBeTruthy();
      expect(item.content).toBeTruthy();
    }
  });
});
