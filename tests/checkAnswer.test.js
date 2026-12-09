import test from "node:test";
import assert from "node:assert/strict";
import { checkAnswer } from "../src/lib/checkAnswer.js";
import { TASKS } from "../src/tasks.js";

const textTask = { inputType: "text", maxScore: 1, answer: ["артистический дар", "дар артистический"] };
const correct = (task, value) => checkAnswer(task, value).status === "correct";

test("текст: регистр, пробелы, ё, кавычки и точка", () => {
  assert.ok(correct(textTask, "  АРТИСТИЧЕСКИЙ   ДАР.  "));
  assert.ok(correct({ ...textTask, answer: "берёза" }, "береза»"));
  assert.ok(correct(textTask, "дар артистический"));
});

test("текст: одна опечатка в длинном слове, короткие слова строго", () => {
  assert.ok(correct(textTask, "артистичесий дар"));
  assert.ok(correct(textTask, "артистичсекий дар"));
  assert.equal(correct(textTask, "артистический пар"), false);
  assert.equal(correct(textTask, "конституция дар"), false);
  assert.equal(correct(textTask, "артистический"), false);
});

test("новые задания: корректные ответы принимаются", () => {
  const ids = ["authored:math:mixed-sevenths", "authored:math:eighths-add", "authored:society:choice-production", "authored:society:judgments-market", "authored:society:liability-five", "authored:society:survey-library", "authored:society:term-socialization"];
  for (const id of ids) {
    const task = TASKS.find((item) => item.id === id);
    assert.ok(task, id);
    assert.ok(correct(task, Array.isArray(task.answer) ? task.answer[0] : task.answer), id);
    assert.ok(task.rules.length && task.solutionSteps.length, id);
  }
});
