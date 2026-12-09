import test from "node:test";
import assert from "node:assert/strict";
import { checkAnswer } from "../src/lib/checkAnswer.js";

const task = (answer) => ({ inputType: "math", maxScore: 1, answer });
const status = (answer, input) => checkAnswer(task(answer), input).status;

test("целые, десятичные и равные дроби сравниваются точно", () => {
  for (const [expected, input] of [["1/2", "2/4"], ["1/2", "0,5"], ["2", "4/2"], ["10/7", "1 3/7"], ["-10/7", "-1 3/7"], ["10/7", "⟦m;1;3;7⟧"], ["-1/2", "-⟦f;;2;4⟧"]]) {
    assert.equal(status(expected, input), "correct", `${expected} = ${input}`);
  }
  assert.equal(status("1/3", "0.333333"), "incorrect");
  assert.equal(status("1/3", "0.333333+0"), "incorrect");
  assert.equal(status("1/3", "1/6+1/6"), "correct");
  assert.equal(status("9007199254740993", "9007199254740992"), "incorrect");
});

test("пустые ячейки и нулевой знаменатель не принимаются", () => {
  for (const input of ["⟦f;;;⟧", "⟦m;;3;7⟧", "⟦f;;1;0⟧", "1/0", "1 3/0"]) {
    assert.equal(status("1/2", input), "invalid", input);
  }
});

test("прежние выражения и дроби внутри выражений остаются доступны", () => {
  assert.equal(status("2√3", "2√3"), "correct");
  assert.equal(status("1", "⟦f;;1;2⟧+⟦f;;1;2⟧"), "correct");
});
