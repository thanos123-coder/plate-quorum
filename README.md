# Plate Quorum

Reconcile figure callouts, captions and delivered artwork across chapters to produce an actionable list of mismatches before typesetting.

As a production editor, you receive callouts for figures 3A and 3B, one combined caption for figure 3 and two files both labeled 3A. Ask the author to confirm panels and supply the missing artwork before changing any numbers.

## Preview a chapter renumbering

A chapter preview now traces simultaneous number changes across all three inventories while reserving uncited numbers. In North, exchanging figures 3 and 2 would affect four callouts, two captions and three artwork rows. Both 3A files still need review.

A second inventory check applies the proposed numbers to a copy and pairs each result with its original warning row.

![Plate Quorum offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `numbering` in Results. Review proposed numbers in first-mention order. Use edits to locate each affected inventory row. Apply a swap as a single coordinated change after resolving any open panel questions.

Compare wasOutOfOrder and nowOutOfOrder in renumberedReview. Use inventoryRow for panel questions and checkExternalCitations to find changed figure labels.

The preview preserves the current pool of cited numbers. It cannot verify captions, file contents or citations outside the inventory. This checks the supplied inventory only. Citations in surrounding prose and external publications still require a manual search.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**An earlier figure mention surfaces** — A callout for figure 2 on page 5 now precedes figure 3 on page 7. The numbering warning clears and later mentions of figure 2 stay grouped.

Choose **Compare examples** to load the second case and inspect `firstMentions`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Read any whole-figure caption alongside the panel rows. Confirm with the editor which panels it covers before requesting additional captions.

## Input reference

- **`callouts`** · List mentions in manuscript order with chapter, positive integer figure, optional panel suffix and location.
  
  Headers — `chapter`, `figure`, `panel`, `location`
- **`captions`** · Use the same chapter, figure and panel convention and add caption text. Blank panel denotes the entire figure.
  
  Headers — `chapter`, `figure`, `panel`, `text`
- **`artwork`** · Use the same three keys and add the delivered file name in file. Keep duplicates visible in both inventories.
  
  Headers — `chapter`, `figure`, `panel`, `file`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `inventory` · 4 sample rows
- `firstMentions` · 2 sample rows
- `numbering` · 2 sample rows
- `edits` · 9 sample rows
- `renumberedReview` · 4 sample rows

First row of `numbering` from the included example

```json
{
  "chapter": "North",
  "figure": 3,
  "proposed": 2,
  "firstLocation": "p. 7",
  "callouts": 2,
  "captions": 1,
  "artwork": 2,
  "action": "Review renumbering"
}
```

The designer checks inventory for the affected files and captions. The firstMentions table points the editor to numbering reversals. Change a disputed panel key and rerun before renaming any assets.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv numbering
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace callouts=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `plate-quorum --demo`. Remove it with `npm uninstall --global plate-quorum`.

## Method and limits

Normalize panel case and group by chapter, figure and panel. Count all three inventories independently, allowing repeated mentions. Mark missing and duplicate deliveries. If a whole figure and panel keys coexist, flag possible shared coverage without assuming equivalence. Track first mentions of each figure against the largest previous number in that chapter.

One illustration may legitimately cover several panels. File names provide no evidence about image quality or caption accuracy.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
