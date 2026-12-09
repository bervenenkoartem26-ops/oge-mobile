import test from "node:test";
import assert from "node:assert/strict";
import { CONSTITUTION_TASKS, generateConstitutionTest } from "../src/lib/constitution.js";
import { checkAnswer } from "../src/lib/checkAnswer.js";
import { TASK_BY_ID } from "../src/tasks.js";

test("тест по Конституции формируется из разных заданий со ссылками на статьи", () => {
  for (let i = 0; i < 100; i++) {
    const tasks = generateConstitutionTest();
    assert.equal(tasks.length, 10);
    assert.equal(new Set(tasks.map((task) => task.id)).size, tasks.length);
    for (const task of tasks) {
      assert.equal(TASK_BY_ID[task.id], task);
      assert.equal(checkAnswer(task, task.answer).status, "correct");
      assert.ok(task.rules.every((rule) => rule.title.includes("стать") && rule.sourceUrl.startsWith("http://www.kremlin.ru/acts/constitution/item#")));
      assert.ok(task.solutionSteps.length);
    }
  }
});

test("банк содержит и анализ суждений, и соответствия", () => {
  assert.ok(CONSTITUTION_TASKS.some((task) => task.inputType === "matching"));
  assert.ok(CONSTITUTION_TASKS.some((task) => task.inputType === "digits"));
});
