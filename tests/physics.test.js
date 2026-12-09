import test from "node:test";
import assert from "node:assert/strict";
import { PHYSICS_SECTIONS, physicsTemplates } from "../src/lib/physics.js";
import { generateTask } from "../src/lib/taskGenerator.js";
import { checkAnswer } from "../src/lib/checkAnswer.js";
import { recordActivity } from "../src/lib/activity.js";

test("все шаблоны физики дают числовые ответы, единицы и корректные данные", () => {
  for (const [section, templates] of Object.entries(physicsTemplates)) {
    assert.ok(templates.length >= 3 && templates.length <= 5);
    for (const create of templates) for (let i = 0; i < 250; i++) {
      const variant = create(Math.random);
      assert.ok(variant.unit && variant.rules.length && variant.solutionSteps.length);
      assert.ok(Number.isFinite(Number(variant.answer)), `${section}: ${variant.prompt}`);
      assert.doesNotMatch(JSON.stringify(variant), /NaN|undefined|Infinity/);
      assert.equal(checkAnswer({ ...variant, inputType: "math", maxScore: 1 }, variant.answer).status, "correct");
      if (variant.diagram?.type === "graph") assert.equal(Number(variant.answer), variant.diagram.speedQuestion ? variant.diagram.v : variant.diagram.v / variant.diagram.t);
      if (variant.diagram?.type === "forces") assert.equal(Number(variant.answer), variant.diagram.f - variant.diagram.friction);
      if (variant.diagram?.type === "lever") assert.equal(Number(variant.answer) * variant.diagram.l2, variant.diagram.f * variant.diagram.l1);
      if (variant.diagram?.mode === "series") assert.equal(Number(variant.answer), variant.diagram.values.reduce((a,b) => a+b, 0));
      if (variant.diagram?.mode === "parallel") assert.equal(Number(variant.answer), variant.diagram.values[0] / variant.diagram.values.length);
    }
  }
});

test("разделы чередуют типы и активность записывается за физику", () => {
  const map = new Map();
  const storage = { getItem: key => map.get(key), setItem: (key, value) => map.set(key, value) };
  for (let n = 1; n <= PHYSICS_SECTIONS.length; n++) {
    let lastIndex;
    for (let i = 0; i < 20; i++) {
      const task = generateTask("physics", n, { storage });
      const current = JSON.parse(map.get(`oge:v1:variant:physics:${n}`)).index;
      assert.notEqual(current, lastIndex);
      assert.equal(task.unit.length > 0, true);
      lastIndex = current;
    }
  }
  const activity = recordActivity(null, "test", "physics", "2026-12-09");
  assert.equal(activity.days["2026-12-09"].physics, 1);
});
