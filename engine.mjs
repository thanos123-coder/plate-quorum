export const example = {
  callouts: [
    {
      chapter: "North",
      figure: 3,
      panel: "A",
      location: "p. 7",
    },
    {
      chapter: "North",
      figure: 3,
      panel: "b",
      location: "p. 8",
    },
    {
      chapter: "North",
      figure: 2,
      panel: "",
      location: "p. 9",
    },
    {
      chapter: "North",
      figure: 2,
      panel: "",
      location: "p. 11",
    },
  ],
  captions: [
    {
      chapter: "North",
      figure: 3,
      panel: "",
      text: "Views of the quay",
    },
    {
      chapter: "North",
      figure: 2,
      panel: "",
      text: "The breakwater",
    },
  ],
  artwork: [
    {
      chapter: "North",
      figure: 3,
      panel: "a",
      file: "quay-morning.tif",
    },
    {
      chapter: "North",
      figure: 3,
      panel: "A",
      file: "quay-dusk.tif",
    },
    {
      chapter: "North",
      figure: 2,
      panel: "",
      file: "stone.tif",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

function whole(value, label, min = 0, max = 1e12) {
  check(
    Number.isSafeInteger(value) && value >= min && value <= max,
    label + " must be a whole number between " + min + " and " + max,
  );
}

function indexed(...parts) {
  return JSON.stringify(parts);
}

function inspect(input) {
  const inventory = [],
    firstMentions = [],
    figures = new Map(),
    high = new Map(),
    seen = new Set();
  function register(row) {
    fields(row, "chapter");
    whole(row.figure, "figure", 1);
    const { chapter, figure } = row,
      panel = row.panel.trim().toUpperCase(),
      key = indexed(chapter, figure);
    if (!figures.has(key)) figures.set(key, new Map());
    const panels = figures.get(key);
    if (!panels.has(panel))
      panels.set(panel, { chapter, figure, panel, locations: [], captions: [], files: [] });
    return panels.get(panel);
  }
  for (const row of input.callouts) {
    fields(row, "location");
    register(row).locations.push(row.location);
    const { chapter, figure, location } = row,
      id = indexed(chapter, figure);
    if (seen.has(id)) continue;
    seen.add(id);
    const prior = high.get(chapter) ?? 0;
    firstMentions.push({ chapter, figure, location, priorMaximum: prior, outOfOrder: figure < prior });
    high.set(chapter, Math.max(figure, prior));
  }
  for (const row of input.captions) {
    fields(row, "text");
    register(row).captions.push(row.text);
  }
  for (const row of input.artwork) {
    fields(row, "file");
    register(row).files.push(row.file);
  }
  for (const panels of figures.values()) {
    const shared = panels.has("") && panels.size > 1;
    const wholeCaptions = panels.get("")?.captions ?? [];
    const wholeText = wholeCaptions.join(" | ");
    for (const { chapter, figure, panel, locations, captions, files } of panels.values()) {
      const findings = [];
      if (!locations.length) findings.push("Missing callout");
      if (!captions.length) findings.push("Missing caption");
      if (!files.length) findings.push("Missing artwork");
      if (captions.length > 1) findings.push("Duplicate caption");
      if (files.length > 1) findings.push("Duplicate artwork");
      if (shared) findings.push("Check shared coverage");
      inventory.push({
        chapter,
        figure,
        panel,
        mentions: locations.length,
        captionCount: captions.length,
        wholeFigureCaptionCount: panel ? wholeCaptions.length : 0,
        wholeFigureCaptions: panel ? wholeText : "",
        fileCount: files.length,
        locations: locations.join(" | "),
        captions: captions.join(" | "),
        files: files.join(" | "),
        status: findings.join(" | ") || "Matched",
      });
    }
  }
  return { inventory, firstMentions };
}
export function analyze(input) {
  const { inventory, firstMentions } = inspect(input);
  const { numbering, edits } = previewNumbers(input, firstMentions, inventory);
  const trial = {
    callouts: input.callouts.slice(),
    captions: input.captions.slice(),
    artwork: input.artwork.slice(),
  };
  for (const { table, row, proposed } of edits) {
    trial[table][row - 1] = { ...trial[table][row - 1], figure: proposed };
  }
  // The number permutation preserves first-occurrence order in each input
  // table. Match by the mapped panel key to retain the original review ID.
  const next = inspect(trial);
  const proposed = new Map(numbering.map((r) => [indexed(r.chapter, r.figure), r.proposed]));
  const panels = new Map(next.inventory.map((r) => [indexed(r.chapter, r.figure, r.panel), r]));
  const mentions = new Map(firstMentions.map((r, i) => [indexed(r.chapter, r.figure), i]));
  const renumberedReview = inventory.map((r, i) => {
    const key = indexed(r.chapter, r.figure),
      figure = proposed.get(key),
      mention = mentions.get(key);
    const after = panels.get(indexed(r.chapter, figure, r.panel));
    return {
      inventoryRow: i + 1,
      chapter: r.chapter,
      originalFigure: r.figure,
      proposedFigure: figure,
      panel: r.panel,
      originalStatus: r.status,
      reviewedStatus: after.status,
      firstMentionRow: mention === undefined ? "" : mention + 1,
      wasOutOfOrder: firstMentions[mention]?.outOfOrder ?? "",
      nowOutOfOrder: next.firstMentions[mention]?.outOfOrder ?? "",
      checkExternalCitations: figure !== r.figure,
    };
  });
  return { inventory, firstMentions, numbering, edits, renumberedReview };
}

function previewNumbers(input, firstMentions, inventory) {
  const chapters = new Map(),
    index = new Map(),
    warnings = new Map(),
    numbering = [],
    edits = [];
  function register(chapter, figure, location, proposed) {
    const row = {
      chapter,
      figure,
      proposed,
      firstLocation: location,
      callouts: 0,
      captions: 0,
      artwork: 0,
      action: !location
        ? "Reserve uncited number"
        : figure === proposed
          ? "Keep number"
          : "Review renumbering",
    };
    index.set(indexed(chapter, figure), row);
    return row;
  }
  for (const { chapter, figure } of firstMentions) {
    if (!chapters.has(chapter)) chapters.set(chapter, []);
    chapters.get(chapter).push(figure);
  }
  for (const list of chapters.values()) list.sort((a, b) => b - a);
  for (const { chapter, figure, location } of firstMentions)
    numbering.push(register(chapter, figure, location, chapters.get(chapter).pop()));
  for (const { chapter, figure, panel, status } of inventory) {
    if (!index.has(indexed(chapter, figure))) numbering.push(register(chapter, figure, "", figure));
    warnings.set(indexed(chapter, figure, panel), status);
  }
  // Resolve every original key before proposing any changes. Swaps cannot cascade.
  for (const table of ["callouts", "captions", "artwork"]) {
    for (const [i, row] of input[table].entries()) {
      const { chapter, figure } = row,
        panel = row.panel.trim().toUpperCase();
      const entry = index.get(indexed(chapter, figure));
      entry[table]++;
      if (entry.proposed !== figure)
        edits.push({
          chapter,
          table,
          row: i + 1,
          figure,
          proposed: entry.proposed,
          panel,
          reference: row.location ?? row.file ?? row.text,
          status: warnings.get(indexed(chapter, figure, panel)),
        });
    }
  }
  return { numbering, edits };
}
