import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("Normalize panel case without assigning shared artwork", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.equal(r.inventory[0].fileCount, 2);
  assert.match(r.inventory[0].status, /shared coverage/);
  assert.match(r.inventory[1].status, /Missing artwork/);
  assert.equal(r.inventory.at(-1).status, "Matched");
  assert.equal(r.firstMentions[1].outOfOrder, true);
});

test("Reassigning the second file clears duplicate delivery", () => {
  const input = structuredClone(example);
  input.artwork[1].panel = "B";
  const r = analyze(input);
  assert.equal(r.inventory[1].files, "quay-dusk.tif");
  assert.equal(r.inventory[0].fileCount, 1);
  assert.equal(r.inventory[1].captionCount, 0);
});

test("New chapters reset first mention order", () => {
  const input = structuredClone(example);
  input.callouts.push({ chapter: "South", figure: 1, panel: "", location: "p. 12" });
  assert.equal(analyze(input).firstMentions.at(-1).outOfOrder, false);
});

test("Reject noninteger figure identifiers", () => {
  const input = structuredClone(example);
  input.captions[0].figure = 1.5;
  assert.throws(() => analyze(input), /figure/);
});

test("Whole captions are visible to panel reviewers without satisfying panel requirements", () => {
  const x = structuredClone(example);
  x.callouts.unshift({ chapter: "North", figure: 2, panel: "", location: "p. 5" });
  const result = analyze(x);
  assert.ok(result.firstMentions.every((m) => !m.outOfOrder));
  const panels = result.inventory.filter((r) => r.panel);
  assert.equal(panels.length, 2);
  assert.ok(panels.every((p) => p.wholeFigureCaptions === "Views of the quay" && p.captionCount === 0));
});

test("Number changes reach repeated mentions, each panel and its shared caption", () => {
  const { numbering, edits } = analyze(example);
  assert.deepEqual(
    numbering.map((r) => [r.figure, r.proposed, r.callouts, r.captions, r.artwork]),
    [
      [3, 2, 2, 1, 2],
      [2, 3, 2, 1, 1],
    ],
  );
  assert.equal(edits.length, 9);
  assert.equal(edits.filter((x) => x.panel === "A" && x.table === "artwork").length, 2);
  assert.ok(edits.filter((x) => x.panel === "A").every((x) => x.status.includes("Duplicate artwork")));
});
test("An earlier mention removes all trial edits without resolving missing artwork", () => {
  const x = structuredClone(example);
  x.callouts.unshift({ ...x.callouts[2], location: "p.5" });
  const r = analyze(x);
  assert.equal(r.edits.length, 0);
  assert.ok(r.inventory.some((x) => x.status.includes("Missing artwork")));
});
test("Number permutations are simultaneous, sparse, numeric and chapter-specific", () => {
  const input = {
    callouts: [20, 2, 10].map((figure) => ({ figure, chapter: "Q|R", panel: "", location: "L" })),
    artwork: [],
    captions: [{ chapter: "Q|R", figure: 3, panel: "", text: "Reserve" }],
  };
  input.callouts.push({ ...input.callouts[0], chapter: "R" });
  const r = analyze(input);
  assert.deepEqual(
    r.numbering.map((x) => x.proposed),
    [2, 10, 20, 20, 3],
  );
  assert.equal(r.numbering.at(-1).action, "Reserve uncited number");
  assert.equal(r.edits.length, 3);
});

test("A simultaneous relabel clears the order warning while retaining original panel warning rows", () => {
  const x = structuredClone(example);
  x.artwork.push({ chapter: "North", figure: 4, panel: "", file: "reserved.tif" });
  const before = structuredClone(x);
  const r = analyze(x);
  assert.deepEqual(x, before);
  assert.ok(r.renumberedReview.some((p) => p.wasOutOfOrder && !p.nowOutOfOrder));
  const moved = r.renumberedReview.find((p) => p.panel === "A");
  assert.deepEqual(
    [moved.inventoryRow, moved.originalFigure, moved.proposedFigure, moved.checkExternalCitations],
    [1, 3, 2, true],
  );
  assert.match(moved.reviewedStatus, /Duplicate artwork/);
  assert.equal(moved.originalStatus, r.inventory[0].status);
  const reserved = r.renumberedReview.at(-1);
  assert.deepEqual(
    [reserved.proposedFigure, reserved.nowOutOfOrder, reserved.checkExternalCitations],
    [4, "", false],
  );
});
import { calculate } from "./workspace.mjs";
test("Reject excessive exported text before serialization", () => {
  const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
    longText = "a".repeat(20000);
  const x = {
    captions: array(2, (j) => ({ chapter: "A", figure: 1, panel: "", text: longText })),
    callouts: array(13500, (j) => ({ chapter: "A", figure: 1, panel: "P" + j, location: "Pg" })),
    artwork: [],
  };
  assert.throws(() => calculate(x), /too large|split|excessive|limit/i);
});
