import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  analyzeAttempts,
  annotateBreakthroughs,
  computeBestsBySource,
  extractRecordMedals,
  formatCentis,
  getEventTiers,
} from "../src/lib/records.mjs";

const data = JSON.parse(fs.readFileSync(new URL("../public/results.json", import.meta.url), "utf8"));

test("formats centiseconds cleanly", () => {
  assert.equal(formatCentis(-1), "DNF");
  assert.equal(formatCentis(-2), "DNS");
  assert.equal(formatCentis(0), "—");
  assert.equal(formatCentis(6797), "1:07.97");
  assert.equal(formatCentis(650), "6.50s");
});

test("keeps personal bests strictly separated by source for XiaZ", () => {
  assert.ok(Array.isArray(data.records));
  const { records } = annotateBreakthroughs(data.records);
  const groups = computeBestsBySource(records);
  for (const g of groups) {
    for (const item of g.bests) {
      if (item.singleRecord) assert.equal(item.singleRecord.source, g.source);
      if (item.averageRecord) assert.equal(item.averageRecord.source, g.source);
    }
  }
  assert.ok(getEventTiers("333").length >= 5);
});

test("never awards open medals on non-final rounds", () => {
  assert.equal(extractRecordMedals({ round: "初赛", position: 1, best: 700 }).length, 0);
  assert.equal(extractRecordMedals({ round: "复赛", position: 1, best: 700 }).length, 0);
});

test("analyzes Ao5 dropped solves including DNF", () => {
  const info = analyzeAttempts({ attempts: [-1, 336, 326, 345, 267], average: 336 });
  assert.equal(info.format, "Ao5");
  assert.equal(info.fastestIndex, 4);
  assert.equal(info.slowestIndex, 0);
});
