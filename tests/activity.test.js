import test from "node:test";
import assert from "node:assert/strict";
import { calendarWeeks, localDateKey, recordActivity } from "../src/lib/activity.js";

test("активность учитывает предметы и не дублирует одну попытку", () => {
  let activity = recordActivity(null, "session-1:task-1", "math", "2026-12-09");
  activity = recordActivity(activity, "session-1:task-1", "math", "2026-12-10");
  activity = recordActivity(activity, "session-1:task-2", "russian", "2026-12-09");
  activity = recordActivity(activity, "session-2:task-1", "math", "2026-12-09");
  assert.deepEqual(activity.days, { "2026-12-09": { math: 2, russian: 1 } });
});

test("календарь содержит недели с понедельника и не включает будущую активность", () => {
  const date = new Date(2026, 11, 9, 23, 30);
  const weeks = calendarWeeks(date, 2);
  assert.equal(localDateKey(date), "2026-12-09");
  assert.equal(weeks[0][0].key, "2026-11-30");
  assert.equal(weeks[1][2].key, "2026-12-09");
  assert.equal(weeks[1][2].future, false);
  assert.equal(weeks[1][3].future, true);
});
