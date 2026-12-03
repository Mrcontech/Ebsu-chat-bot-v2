# Decision log

Decisions taken while building the EBSU Enquiry Bot, why they were taken, and how to change them. Only irreversible or ambiguous choices would have been put to you; everything below was decided during the build.

## Sources and facts

| # | Decision | Why | To change it |
|---|---|---|---|
| 1 | Built the knowledge base from the official EBSU website only (ebsu.edu.ng and the subdomains portal, iportal, spgs, services, mail and orphanproject). | You gave no sources and chose "scrape ebsu.edu.ng and list what you couldn't find". Your rule: every fact from the official site, never invented. | Add facts from office documents in **Admin > Knowledge base**, with the document as the source. |
| 2 | Read the pages through a search engine restricted to ebsu.edu.ng (9 and 10 October 2026). | The site could not be opened directly from the build machine (the network blocked it). Facts seen only in a search summary are marked "check" in `knowledge-gaps.md`. | Open each "check" page yourself before the defense. |
| 3 | Stopped at 42 pages and 85 answers (the brief asked for at least 50). | The session's search budget ran out. Missing topics are listed instead of guessed. | Ask in a follow-up message to search for more, or add answers from the offices. |
| 4 | Where the site had no figure (school fee amounts, hostels and others), the bot says so and names the office. | Your non-negotiable: never invent a fact. A "not published yet" answer is more useful than a guess. | Replace those answers when an office supplies the facts. |

## How the AI works

| # | Decision | Why | To change it |
|---|---|---|---|
| 5 | Retrieval-based NLP: cleaning, Damerau-Levenshtein typo correction, a rule table for Pidgin and short forms, stopwords, Porter stemming, TF-IDF cosine plus character-trigram similarity. | Matches the brief (keyword plus fuzzy, TF-IDF), runs offline, needs no training data, and every decision can be shown to the panel step by step. | `src/lib/nlp/matcher.ts`. |
| 6 | Score = 0.8 × cosine + 0.2 × trigram; answer at 0.50, suggest from 0.32. | Chosen on the 30 development questions (all thresholds from 0.30 to 0.60 were safe; 0.50 sits in the middle). | **Admin > Settings** (thresholds); `COSINE_WEIGHT` in the matcher. |
| 7 | A message is only answered outright if it shares at least one word the student actually typed (not a typo guess) with the matched question; guessed words count 0.75. | Without it "sports facilities" was confidently answered as "faculties". | `CORRECTION_WEIGHT` and the `confirmed` check in the matcher. |
| 8 | Greetings and thanks are stored as hidden "small talk" entries that never crowd out a real answer. | "Good morning, where is the library?" must get the library answer. | Category `chat-basics` in the knowledge base. |
| 9 | Unanswered questions are grouped by their sorted word roots, so repeats are counted together. | The admin sees one line per question with a count, not a pile of duplicates. | `normKey` in `src/lib/chat.ts`. |
| 10 | Fallback office is chosen from topic words; if that office has no published contact, the Registrar's general contact is shown too. | Several offices (Bursary, Student Affairs, health centre) have no published email or phone. | Add contacts in **Admin > Offices**; keywords in `src/lib/routing.ts`. |
| 11 | 60 test questions written by the developer, split into a development set (tuning) and a held-out test set (reporting only). The one test miss was left unfixed. | Fixing it after seeing the test set would make the reported 96.7% unreliable. | Add real student questions from the chat logs as a new test set. |
| 12 | Scores are shown rounded down on every screen (0.319 shows as 0.31). | A rounded-up 0.32 would look as if it reached the suggestion threshold it missed. | `src/lib/format.ts`. |

## Stack and running

| # | Decision | Why | To change it |
|---|---|---|---|
| 13 | Next.js 16 with TypeScript for pages, API and matcher; MySQL through `mysql2`; schema works on XAMPP's MariaDB 10.4 and on MySQL 8. | Your stack. One language means the tested matcher is the code that answers students. | — |
| 14 | `npm start` does everything: installs packages the first time, creates the database and data if missing, builds when the code changed, starts and opens the browser. | "Runs with one command after XAMPP is started." Only the first install needs internet. | `scripts/start.mjs`. |
| 15 | XAMPP defaults (root, no password, 127.0.0.1:3306) work with no setup; `.env` overrides them. | Most lab computers use the defaults. | Copy `.env.example` to `.env`. |
| 16 | Default admin login `admin` / `ebsu-admin-2026`, documented in the README. | A predictable password keeps the demo simple. Change it in **Admin > Settings** before any real use. | `ADMIN_DEFAULT_PASSWORD` in `.env` before the first start. |
| 17 | Login lockout (5 wrong passwords, 5 minutes) is kept in memory. | Enough for one server; no extra table. It resets when the server restarts. | `src/app/admin/actions.ts`. |
| 18 | Nothing is loaded from the internet at run time: the font and icons are bundled. | "The demo works with the network off." Checked by the end-to-end test (no outside requests). | — |

## Design

| # | Decision | Why | To change it |
|---|---|---|---|
| 19 | Installed `design-taste-frontend` (Leonxlnx/taste-skill) and followed it for the student pages; the admin pages use the same tokens and components. | Your instruction. | `.agents/skills/design-taste-frontend`. |
| 20 | Light mode only, warm off-white base (#f4efe8), orange accent, layout after the reference screen (sidebar, chat, side panel). | You asked for the reference "in light mode, warm off-white base". | Colour tokens in `src/app/globals.css`. |
| 21 | Buttons use the deeper orange #c44a1f; the brighter #e8613c is decorative only. | White text on #e8613c fails contrast; on #c44a1f it passes (4.8:1). | Same file. |
| 22 | Outfit font (Open Font License) and Phosphor icons (MIT), one icon set throughout; one SVG illustration drawn in code. | Consistent style that works offline. | `src/app/layout.tsx`. |
| 23 | No images from ChatGPT, no EBSU crest, no campus photos. | This cloud session had no access to your browser or ChatGPT, and the crest should come from the university. Listed in `knowledge-gaps.md`. | Add a crest or photo to the report's title page and the first slide. |

## Documents

| # | Decision | Why | To change it |
|---|---|---|---|
| 24 | Report, Q&A sheet and feedback form are Word files and the deck is a PowerPoint file, all in `docs/`, rather than online documents. | They must open and present with the network off, be editable in your department's template, and be printed and bound. | A hosted copy can be made on request. |
| 25 | APA 7 references: 53 entries, every one checked against its publisher's page, an index or the paper itself (28 in the first draft, 25 added in the revision). Two undergraduate projects (UNIBEN 2025, GOUNI 2026) are cited in the empirical review as the closest Nigerian work. | Only verifiable sources, the same rule as for facts. Details that could not be confirmed are not quoted. | The Sakata et al. (2019) entry has no page numbers; add them if your supervisor wants pages for every paper. Some supervisors discourage citing undergraduate projects; they are easy to remove. |
| 25a | The preliminary pages follow your lecturer's sample (Sample Preliminary pages): title page, Declaration, Certification, Approval, Acknowledgement, Dedication, Abstract, Table of Content, List of Tables, List of Figures, in that order, with the sample's wording, bold centred Times New Roman 12 pt headings and double line spacing. | The department's required format. The List of Abbreviations is not in the sample, so it moved to Chapter One (Table 1.1). Double spacing is used for the body text too, to match the sample. The sample file is US Letter only because that is Word's default; the report stays on A4, the paper used in Nigeria. | In Word: Layout > Size for paper; Home > Line spacing (select all) for 1.5 spacing. |
| 26 | Everything only you can supply is marked **[TO FILL]** and highlighted in yellow: your name, registration number, supervisor, Head of Department, date, acknowledgement, dedication, interview or questionnaire findings (Sections 1.2, 3.2.2, 3.2.3 and 3.3.1), your time or money constraints (1.6), the data-protection law if your department wants it named (4.9), the user-feedback results (Table 5.11, Section 5.6, NFR4 in Table 5.12 and item 5 of Section 6.2) and a check of `npm start` on the Windows computer used for the defense (NFR8 in Table 5.12). | Personal details, interviews and real student results cannot be produced here. | Search the report for "TO FILL". |
| 27 | Results in the report come from `docs/results/` (written by `npm run evaluate` and `npm run benchmark`). | The report and the system cannot disagree. | Re-run the commands after changing the knowledge base. |
| 28 | Contents, list of tables and list of figures are Word fields, saved already filled in with page numbers. Chapter titles appear in the contents on one line ("CHAPTER ONE: INTRODUCTION") through hidden contents entries, while the chapter's first page keeps the title on two lines. | The list shows correctly even if you click **No** when Word asks to update fields; after editing, click **Yes** (or References > Update Table) to refresh the page numbers. | References > Update Table. |
| 29 | User feedback is measured with the 10 SUS items plus 4 Technology Acceptance Model items on one printed page. | Standard, quick to score, and the report already explains the scoring. | `docs/student-feedback-form.docx`. |
| 30 | Ten slides with speaker notes, Calibri, the app's palette; the architecture slide is drawn with shapes so it is readable on a projector. | Calibri ships with every PowerPoint; the dense diagram stays in the report (Figure 4.1). | `docs/defense-slides.pptx`. |

## Report revision (your ten review points)

| # | Decision | Why | To change it |
|---|---|---|---|
| 34 | Six chapters: One, Introduction; Two, Literature Review; Three, System Analysis and Methodology; Four, System Design and Implementation; Five, System Testing, Results and Discussion; Six, Summary, Conclusion and Recommendations. | Your points 3, 5, 7, 8 and 9 named these chapters. For point 10 I read about 90 completed B.Sc. Computer Science reports from the Afe Babalola University and Godfrey Okoye University repositories. Most (85 of 88) have five chapters and test the system inside the implementation chapter; because you asked for a Chapter Six, testing became Chapter Five and the last chapter uses the most common closing title. | If your department insists on five chapters, merge Chapter Five into Chapter Four in the Markdown sources (see `docs/report-src/README.md`). |
| 35 | Lessons from those reports, applied: each has a section here for the parts most of them include, such as analysis of the existing system (about half of them), input, output and database design (about a third to a half), use case diagrams, program flowcharts, hardware and software requirements, and documentation. | Your point 10. These are the parts examiners expect to find. | — |
| 36 | The abstract is one paragraph in single line spacing; the rest of the report stays double-spaced. | Your point 1. | `00-abstract.md`. |
| 37 | Chapter Two starts directly with 2.1 Conceptual Framework (no Introduction section), followed by 2.2 Theoretical Framework, 2.3 Empirical Review and 2.4 Summary and Research Gap. | Your points 3 and 4. | `02-literature.md`. |
| 38 | The literature review now has about 6,500 words: a conceptual framework diagram (Figure 2.1) and eleven concepts, with the formulas for TF-IDF, cosine and Dice similarity; four theories (Technology Acceptance Model, UTAUT, the Information Systems Success Model and the Vector Space Model, Table 2.1); and an empirical review of 17 studies from outside Africa, Nigeria and Africa, retrieval methods, Pidgin NLP and published reviews, summarised in Table 2.2. | Your point 4 ("too shallow"). Every result quoted was checked against the study's abstract or text; where a paper reports no numbers, the review says so. | — |
| 39 | Chapter Three analyses the existing system and the proposed system in the same way: a diagram of the parts and how they relate (Figures 3.1 and 3.3), a table of components and their relationships (Tables 3.2 and 3.4), the flow of information or the use case and context diagrams (Figures 3.2, 3.4 and 3.5), an input-process-output table (Tables 3.3 and 3.6), advantages and disadvantages of each, and a point-by-point comparison (Table 3.7). | Your point 6. | — |
| 40 | Chapter Four adds input design (a specification table and a screenshot for each of the five forms), output design (Table 4.10 with the student and administrator screens) and database design (the ER diagram, the list of tables, their relationships, normalisation to third normal form and a data dictionary for all eleven tables). | Your point 7. | — |
| 41 | Chapter Five brings all testing together in the order it was done: test plan, unit tests, system tests, accuracy with the confusion matrix and formulas, threshold, response time, error analysis, the FAQ comparison, user acceptance and a discussion against the related works and the non-functional requirements. | Your point 8 ("harmonize"). | — |
| 42 | Four system tests were added and run on the finished system: ST21 (change an office's telephone number), ST22 (an invalid pair of thresholds is refused), ST23 (change the administrator password) and ST24 (login lockout). All passed. | Before, the offices requirement (FR13) and the lockout part of NFR5 had no test. They were run with a one-off browser script; Table 5.3 gives the steps to repeat them by hand. | — |
| 43 | Chapter Six lists the five objectives word for word, each with "Achieved" or "Partly achieved" and the evidence for it. Objective 5 is "Partly achieved" until the student feedback is collected. | Your point 9: the achievements must match the stated objectives. | Change item 5 to "Achieved" once Table 5.11 is filled in. |
| 44 | The report is now built from Markdown chapters in `docs/report-src/content/` by a script (`npm run build` there), which numbers chapters, sections, tables, figures and equations, and fills in the contents. The equations are real Word equations. | Cross-references stay right when sections move, and a rebuild takes a minute. | Either edit the Markdown and rebuild, or edit the .docx in Word, not both: a rebuild replaces the .docx. Filling the [TO FILL] parts in Word is the simplest route. |
| 45 | Tables without set column widths size their columns to their content, and tables of up to eight rows are kept on one page. | Equal columns broke words such as "documentation" in the middle and left single rows at the foot of a page. | `widths=` and `size=` in the table's caption line. |

## Browser version

| # | Decision | Why | To change it |
|---|---|---|---|
| 31 | A one-page browser version reuses the app's own chat components and matching engine, with the seed knowledge base built in, published as a private claude.ai page. | You wanted to try the chat without installing XAMPP. Reusing the real components keeps it identical to the app. | `demo/browser/`; rebuild with `npm run build:browser-demo`. |
| 32 | It loads React 18 from cdnjs instead of bundling React 19. | Published pages may load libraries only from approved CDNs, and React 19 has no build there. The chat components use nothing React 19-only. | `demo/browser/build.mjs`. |
| 33 | Unanswered questions go to the page's shared store, keyed by their sorted word roots, with the latest wording and time but no count. | The store has no safe counters. The chat says "I have saved your question" only after the store confirms the write. | `demo/browser/saved.ts`. |

## Not done (deliberately out of scope)

- An admin page for the language rules (they are edited in phpMyAdmin; the matcher picks up changes automatically).
- Igbo, voice input, conversation memory, links to students' personal portal records.
- A load test and hosting on a university server.
- Real student testing (the form is ready; Table 5.11 in Chapter Five is waiting for it).
