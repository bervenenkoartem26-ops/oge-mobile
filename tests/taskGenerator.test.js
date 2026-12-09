import test from "node:test";
import assert from "node:assert/strict";
import { generateTask, permuteMatching, permuteOptions } from "../src/lib/taskGenerator.js";
import { checkAnswer } from "../src/lib/checkAnswer.js";
import { TASKS } from "../src/tasks.js";

function memory() {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test("созданные вычислительные задания имеют корректные ответы и не повторяются подряд", () => {
  const storage = memory();
  for (const number of [6, 9, 10, 12, 14]) {
    let last = "";
    for (let i = 0; i < 500; i++) {
      const task = generateTask("math", number, { storage });
      assert.notEqual(task.prompt, last);
      assert.equal(checkAnswer(task, task.answer).status, "correct");
      assert.doesNotMatch(`${task.prompt} ${task.answer} ${task.solutionSteps.join(" ")}`, /NaN|undefined|\/0\b/);
      assert.ok(task.rules.length && task.solutionSteps.length);
      last = task.prompt;
    }
  }
});

test("перестановка соответствий сохраняет связь каждой позиции с ответом", () => {
  for (const task of TASKS) {
    const variation = permuteMatching(task, { random: () => 0.5 });
    if (!variation) continue;
    const before = [...task.prompt.matchAll(/^(\d)\)[ \t]+([^\r\n]+)$/gm)];
    const after = [...variation.task.prompt.matchAll(/^(\d)\)[ \t]+([^\r\n]+)$/gm)];
    for (let i = 0; i < task.answer.length; i++) {
      assert.equal(before[Number(task.answer[i]) - 1][2], after[Number(variation.task.answer[i]) - 1][2], task.id);
    }
    assert.equal(checkAnswer(variation.task, variation.task.answer).status, "correct", task.id);
  }
});

test("генераторы информатики и русского языка создают корректные варианты", () => {
  const storage = memory();
  for (const [subject, numbers] of [["informatics", [1, 2, 4, 5, 6, 8]], ["russian", [12]], ["society", [20]]]) {
    for (const number of numbers) {
      let previous = "";
      for (let i = 0; i < 300; i++) {
        const task = generateTask(subject, number, { storage });
        assert.notEqual(task.prompt, previous, `${subject}:${number}`);
        assert.equal(checkAnswer(task, Array.isArray(task.answer) ? task.answer[0] : task.answer).status, "correct");
        assert.doesNotMatch(`${task.prompt} ${task.answer} ${task.solutionSteps.join(" ")}`, /NaN|undefined|\/0\b/);
        previous = task.prompt;
      }
    }
  }
});

test("перестановка меняет номера ответов, сохраняя исходные верные варианты", () => {
  for (const task of TASKS) {
    for (const random of [() => 0, () => 0.5, () => 0.99]) {
      const variation = permuteOptions(task, { random });
      if (!variation) continue;
      const original = [...task.prompt.matchAll(/^(\d)\)[ \t]+([^\r\n]+)$/gm)];
      const reordered = [...variation.task.prompt.matchAll(/^(\d)\)[ \t]+([^\r\n]+)$/gm)];
      const expected = [...task.answer].map((n) => original[Number(n) - 1][2]).sort();
      const actual = [...variation.task.answer].map((n) => reordered[Number(n) - 1][2]).sort();
      assert.deepEqual(actual, expected, task.id);
      assert.equal(checkAnswer(variation.task, variation.task.answer).status, "correct", task.id);
    }
  }
});

test("для всех существующих номеров выбирается задание; при нескольких прототипах нет повтора подряд", () => {
  const storage = memory();
  const groups = [...new Set(TASKS.map((task) => `${task.subjectId}:${task.kim.number}`))];
  for (const group of groups) {
    const [subject, number] = group.split(":");
    const count = TASKS.filter((task) => task.subjectId === subject && String(task.kim.number) === number).length;
    let previous = null;
    for (let i = 0; i < 12; i++) {
      const task = generateTask(subject, number, { storage });
      assert.ok(task && task.prompt && task.answer != null, group);
      assert.doesNotMatch(`${task.prompt} ${task.answer} ${task.solutionSteps.join(" ")}`, /NaN|undefined|\/0\b/, group);
      if (task.responseType === "short") {
        const answer = Array.isArray(task.answer) ? task.answer[0] : task.answer;
        assert.equal(checkAnswer(task, String(answer)).status, "correct", group);
      }
      if (count > 1) assert.notEqual(task.prompt, previous, group);
      previous = task.prompt;
    }
  }
});
