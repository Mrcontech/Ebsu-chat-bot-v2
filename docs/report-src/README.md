# Report source

`docs/project-report.docx` is generated from the Markdown chapters in `content/`. The builder numbers chapters, sections, tables, figures and equations, writes the cross-references ("Table 3.4", "Section 4.5.6"), and fills in the table of contents and the lists of tables and figures.

**Edit in one place only.** Either edit the Markdown and rebuild, or edit the .docx in Word. A rebuild replaces the .docx, so changes made in Word are lost. If you only need to fill the yellow [TO FILL] parts, do it in Word and stop rebuilding.

## Building

```
cd docs/report-src
npm install          # first time only: installs docx and jszip
npm run build        # writes docs/project-report.docx
npm run pdf          # optional: writes docs/project-report.pdf (needs LibreOffice)
```

Options: `node build.cjs --out other.docx` writes somewhere else; `--no-toc-cache` skips LibreOffice.

LibreOffice is optional. If `python3` can import LibreOffice's `uno` module (on Linux, install `libreoffice` and `python3-uno`), the build opens the document in LibreOffice to work out the page numbers and saves the contents and the two lists already filled in. Without it the build still succeeds, and the lists appear when Word asks to update fields and you click **Yes** (or References > Update Table).

## Files

| File | What it holds |
|---|---|
| `content/00-abstract.md` | The abstract: one paragraph, set in single line spacing |
| `content/01-introduction.md` to `06-summary.md` | Chapters One to Six |
| `content/07-references.md` | The reference list (APA 7, alphabetical) |
| `content/08-appendices.md` | Appendices A to F |
| `front.cjs` | Title page and preliminary pages (Declaration to List of Figures), with their [TO FILL] parts |
| `equations.cjs` | The equations, as Word equations |
| `build.cjs` | The builder |
| `topdf.py` | LibreOffice helper: page numbers for the lists, and PDF export |

Files in `content/` are read in name order. Diagrams come from `docs/diagrams/` (their `.dot` sources are in `docs/diagrams/src/`, drawn with Graphviz) and screenshots from `docs/screenshots/`.

## Writing the chapters

| Write | To get |
|---|---|
| `# CHAPTER FOUR \| SYSTEM DESIGN AND IMPLEMENTATION {#ch:design}` | A new chapter on a new page, titled on two lines, listed in the contents as "CHAPTER FOUR: SYSTEM DESIGN AND IMPLEMENTATION" |
| `## Database Design {#sec:database}` | Numbered section (4.8) |
| `### Data Dictionary {#sec:data-dictionary}` | Numbered subsection (4.8.4) |
| `#### Part A: Tasks` | Unnumbered minor heading, not in the contents |
| `# APPENDIX B \| KNOWLEDGE BASE SOURCES {#app:sources}` | Appendix; its sections are numbered B.1, B.2 |
| `**bold**`, `*italic*`, `` `code` `` | Bold, italic, code font |
| `1.` or `-` at the start of a line | Numbered or bulleted list (blank lines between items are fine) |
| `[TO FILL: ...]` | Yellow highlight |
| `<!-- note -->` on its own line | A note that does not appear in the report |

**Tables.** A caption line, then a pipe table:

```
Table: Data dictionary for categories {#tab:dd-categories widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto-increment | PK | No | Identifier of the category |
```

`widths` (relative column widths), `size` (font size in points, default 10) and `align` (`l`, `c` or `r` for each column, for example `align=l,c,r`) are optional. Without `widths`, each column gets at least the width of its longest word and the rest is shared by content. `<br>` breaks a line inside a cell. Tables of up to eight rows are kept on one page; the header row repeats on every page.

**Figures.** `![Entity relationship diagram](docs/diagrams/erd.png){#fig:erd}`. The path is from the repository root. `width=80` sets the width as a percentage of the text width; `maxh` is the largest height in inches (default 8.3).

**Equations.** `{{eq cosine #eq:cosine}}` inserts the equation named `cosine` from `equations.cjs`, numbered by chapter, for example (4.3).

**Code.** `{{code src/lib/nlp/fuzzy.ts lines=42-46}}` inserts those lines of the file, so the code in the report is always the code in the repository. Leave out `lines=` for the whole file.

**Blocks.** A fenced block (three backticks before and after) is printed in the code font, as in the pseudocode of Section 4.5.4. Put reference entries between `::: references` and `:::`. `::: center` and `::: note` centre or indent the paragraphs inside them. `{{pagebreak}}` starts a new page.

**Cross-references.** `@fig:erd`, `@tab:dd-categories`, `@sec:database`, `@ch:design`, `@eq:cosine` and `@app:sources` become "Figure 4.18", "Table 4.13", "Section 4.8", "Chapter Four", "Equation 4.3" and "Appendix B". A reference to an id that does not exist stops the build with an error, so a renamed id cannot leave a wrong number behind.
