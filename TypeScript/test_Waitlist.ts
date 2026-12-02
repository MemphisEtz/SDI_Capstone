import assert from "node:assert/strict";
import { processWaitlist } from "./processWaitlist.ts";

type Request = Parameters<typeof processWaitlist>[0][number];
const join = (id: string): Request => ({ action: "join", id });
const leave = (id: string): Request => ({ action: "leave", id });
const seat: Request = { action: "open" };

function check(label: string, requests: Request[], assignments: (string | null)[], waiting: string[]) {
  const actual = processWaitlist(requests);
  assert.deepEqual(actual, { assignments, waiting });
  console.log("PASS", label, JSON.stringify(actual));
}

console.log("Run from the repository root: node TypeScript/test_waitlist.ts (Node 24)");
console.log("\nCorrectness");
check("empty batch", [], [], []);
check("duplicate join and absent leave",
  [join("Maya"), join("Eli"), join("Maya"), leave("Sam"), seat], ["Maya"], ["Eli"]);
check("case-sensitive IDs", [join("A"), join("a"), seat], ["A"], ["a"]);
const longId = "A".repeat(20);
const repeated = Array.from({ length: 998 }, () => join(longId));
check("1,000 requests", [...repeated, seat, seat], [longId, null], []);
console.log("Maya kept her original position after joining twice. At the input limit, " +
  "998 joins by one student produced one assignment and one empty opening.");

console.log("\nEvaluation order");
const line = [join("Maya"), join("Eli"), join("Sam"), leave("Eli"), join("Eli")];
check("after Eli rejoins", line, [], ["Maya", "Sam", "Eli"]);
check("after two openings", [...line, seat, seat], ["Maya", "Sam"], ["Eli"]);
console.log("Leaving and rejoining moved Eli behind Sam, so Maya and Sam received the two seats.");

console.log("\nTypes");
const values = processWaitlist([seat, join("Maya"), seat]).assignments;
assert.equal(values.length, 2);
assert.equal(values[0], null);
assert.equal(typeof values[1], "string");
console.log("PASS empty assignment === null; filled assignment has type", typeof values[1]);
console.log("The declared assignment type is string | null. The runtime check observed both values allowed by that declaration.");

console.log("\nMemory");
const requests = [join("Maya"), seat, join("Eli")];
const original = structuredClone(requests);
const first = processWaitlist(requests);
const second = processWaitlist(requests);
first.assignments.length = 0;
first.waiting.length = 0;
assert.deepEqual(requests, original);
assert.deepEqual(second, { assignments: ["Maya"], waiting: ["Eli"] });
console.log("PASS input preserved; second result:", JSON.stringify(second));
console.log("Clearing both arrays in the first result left the second result and the original requests intact.");

console.log("\nVerifiability");
assert.throws(
  () => check("deliberately reversed expectation", [...line, seat, seat], ["Sam", "Maya"], ["Eli"]),
  { code: "ERR_ASSERTION" }
);
console.log("PASS checker caught reversed expectation [Sam, Maya]; observed order was [Maya, Sam].");
console.log("Reversing only the expected seat order triggered an assertion failure.");

console.log("\nConcurrency");
console.log("Concurrency is outside this problem because each call handles one course's requests " +
  "in the supplied order and creates its own waitlist.");

