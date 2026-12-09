import test from "node:test";
import assert from "node:assert/strict";
import { generateTask } from "../src/lib/taskGenerator.js";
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
