# Plate Quorum

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Reconcile figure callouts, captions and delivered artwork across chapters to produce an actionable list of mismatches before typesetting.**

## Who would open it

As a production editor, you receive callouts for figures 3A and 3B, one combined caption for figure 3 and two files both labeled 3A. Ask the author to confirm panels and supply the missing artwork before changing any numbers.

## Preview a chapter renumbering

When a late callout reveals that two figure numbers may be reversed, the editor needs to estimate the full correction before requesting it. Plate Quorum flags first appearances out of order and lists discrepancies by panel. It does not show the changes across repeated citations, captions and files if numbers are exchanged.

A chapter preview now traces simultaneous number changes across all three inventories while reserving uncited numbers.

Select `numbering` in **Results**. Review proposed numbers in first-mention order. Use edits to locate each affected inventory row. Apply a swap as a single coordinated change after resolving any open panel questions.

**Worked example** — In North, exchanging figures 3 and 2 would affect four callouts, two captions and three artwork rows. Both 3A files still need review.

## Research and comparison

* [PLOS ONE submission guidelines](https://journals.plos.org/plosone/s/submission-guidelines) — PLOS asks for figures in increasing order on first citation and matching labels across captions and uploaded files. A number change can affect several separate items.

* [NLM JATS cross-reference type](https://jats.nlm.nih.gov/publishing/tag-library/1.2d1/attribute/ref-type.html) — JATS distinguishes a figure reference from references to other objects. A production review needs to preserve which object each mention addresses as its visible number changes.

JATS encodes relationships in tagged content. With three separate manuscript inventories, an editor can first check a proposed permutation of the numbers and the specific rows it would touch.

## Design and verification for version 0.2

Add a chapter-level renumbering preview that preserves the set of cited numbers and orders them by first mention. Supply a per-row handoff for changed callouts, captions and artwork with old and proposed figure numbers, panel, source table and location or file reference.

Within each chapter sort the distinct cited numbers numerically and pair them with figures in first-appearance order. Apply this mapping simultaneously in a read-only pass over all inventories. Repeated mentions and all panels follow the parent figure. Keep uncited numbers reserved and carry unresolved inventory warnings into the review.

**Check this case** — In North the preview swaps 3 and 2, moving both panel callouts and both mentions of the breakwater along with the matching captions and files. The duplicate 3A files remain a question. Moving the first figure 2 mention ahead of 3 eliminates the changes. Another chapter stays independent.

This is a hypothetical relabeling. File contents, external citations and whether a shared caption actually covers both panels remain unchecked.

**Implementation limits** — The preview preserves the current pool of cited numbers. It cannot verify captions, file contents or citations outside the inventory.

## Follow-up review

A second inventory check applies the proposed numbers to a copy and pairs each result with its original warning row.

Compare wasOutOfOrder and nowOutOfOrder in renumberedReview. Use inventoryRow for panel questions and checkExternalCitations to find changed figure labels.

**Regression case** — Swapping figures 3 and 2 clears the order issue while inventory row 1 still reports duplicate artwork for panel A. Uncited figure 4 stays reserved.

This checks the supplied inventory only. Citations in surrounding prose and external publications still require a manual search.

## Alternate example · An earlier figure mention surfaces

A callout for figure 2 on page 5 now precedes figure 3 on page 7. The numbering warning clears and later mentions of figure 2 stay grouped.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `firstMentions` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Read any whole-figure caption alongside the panel rows. Confirm with the editor which panels it covers before requesting additional captions.

## Why build a separate tool

Compare three independent inventories, including ambiguous panel suffixes and first mentions out of order, before renumbering.

Try that task with [lierdakil/pandoc-crossref](https://github.com/lierdakil/pandoc-crossref) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`figure references stars:>=1000`](https://github.com/search?type=repositories&q=figure+references+stars%3A%3E%3D1000) returned 1 of up to 12 leads. [`figure references in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=figure+references+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`callouts`** — List mentions in manuscript order with chapter, positive integer figure, optional panel suffix and location.

* **`captions`** — Use the same chapter, figure and panel convention and add caption text. Blank panel denotes the entire figure.

* **`artwork`** — Use the same three keys and add the delivered file name in file. Keep duplicates visible in both inventories.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Normalize panel case and group by chapter, figure and panel. Count all three inventories independently, allowing repeated mentions. Mark missing and duplicate deliveries. If a whole figure and panel keys coexist, flag possible shared coverage without assuming equivalence. Track first mentions of each figure against the largest previous number in that chapter.

## What to do with the result

The designer checks inventory for the affected files and captions. The firstMentions table points the editor to numbering reversals. Change a disputed panel key and rerun before renaming any assets.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`callouts`** — `chapter` (string), `figure` (number), `panel` (string), `location` (string)

* **`captions`** — `chapter` (string), `figure` (number), `panel` (string), `text` (string)

* **`artwork`** — `chapter` (string), `figure` (number), `panel` (string), `file` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`inventory`** · 4 → 4 rows. `chapter`, `figure`, `panel`, `mentions`, `captionCount`, `wholeFigureCaptionCount`, `wholeFigureCaptions`, `fileCount`, `locations`, `captions`, `files`, `status`.

* **`firstMentions`** · 2 → 2 rows. `chapter`, `figure`, `location`, `priorMaximum`, `outOfOrder`.

* **`numbering`** · 2 → 2 rows. `chapter`, `figure`, `proposed`, `firstLocation`, `callouts`, `captions`, `artwork`, `action`.

* **`edits`** · 9 → 0 rows. `chapter`, `table`, `row`, `figure`, `proposed`, `panel`, `reference`, `status`.

* **`renumberedReview`** · 4 → 4 rows. `inventoryRow`, `chapter`, `originalFigure`, `proposedFigure`, `panel`, `originalStatus`, `reviewedStatus`, `firstMentionRow`, `wasOutOfOrder`, `nowOutOfOrder`, `checkExternalCitations`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

One illustration may legitimately cover several panels. File names provide no evidence about image quality or caption accuracy.

## Acceptance cases

Multiple callouts with one matching caption and file pass. Two delivered copies remain flagged. A first mention of 4 followed by 2 is out of order within the chapter.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Normalize panel case without assigning shared artwork
* Reassigning the second file clears duplicate delivery
* New chapters reset first mention order
* Reject noninteger figure identifiers
* Whole captions are visible to panel reviewers without satisfying panel requirements
* Number changes reach repeated mentions, each panel and its shared caption
* An earlier mention removes all trial edits without resolving missing artwork
* Number permutations are simultaneous, sparse, numeric and chapter-specific
* A simultaneous relabel clears the order warning while retaining original panel warning rows
* Reject excessive exported text before serialization

## Pilot before broader release

Compare against a completed illustrated manuscript. Count confirmed missing assets, ambiguous panel groupings and author queries saved.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
