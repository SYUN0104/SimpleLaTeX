# Test review material (temporary)

Working material for an independent test and debugging pass. This directory lives on a temporary branch only: do not merge it into `main`, and delete the branch once the files have been copied.

Three reviewers worked separately, each from the README and the feature code only (no spec, no manual checklist, no existing tests). Each wrote a list of test items with a procedure at the level of single key presses and mouse clicks.

| Path | Contents |
|---|---|
| `shuffled-test-items.txt` | All 1,834 item statements, one per line, in random order (seed 354748755). Duplicates across reviewers are kept on purpose. |
| `shuffled-test-items.map.tsv` | For each line of the shuffled list: the reviewer (A, B, C), the original item ID and the statement. |
| `verifier/` | The same 1,834 items in the shuffled order, as `V-0001` to `V-1834`, 100 per file, with the procedure and pass/fail check but without the reviewers' own observations. `verifier/conventions.md` defines shorthand such as "Fresh start". |
| `authors/` | The reviewers' original files (636, 545 and 653 items), including what each observed when running the item in headless Chromium. |

## For an independent verifier

Give a verifier only `verifier/`. The files in `authors/` record whether each reviewer saw the item pass or fail, and the map file links each line back to them; both would bias a fresh check.

`V-NNNN` is line `NNNN` of `shuffled-test-items.txt`. Items marked `Manual-only: yes` (79 of them) need real Chrome on a desktop: Korean IME input, shortcuts the browser reserves, pasting into other applications, the system file chooser.

App URLs in `verifier/` are normalised to the default dev server, http://localhost:5173/. The files in `authors/` still name the ports the reviewers used (5181 to 5183).
