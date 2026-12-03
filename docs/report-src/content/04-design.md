# CHAPTER FOUR | SYSTEM DESIGN AND IMPLEMENTATION {#ch:design}

## Objectives of the Design {#sec:design-objectives}

The design turns the requirements of @sec:requirements into a working system. It was guided by the following objectives:

1. **Answer correctly or not at all.** A wrong fee or deadline given with confidence is worse than no answer, so the design prefers a suggestion or a fallback to an uncertain answer.

2. **Understand how students write**, including Nigerian Pidgin, campus abbreviations and spelling errors.

3. **Keep every answer traceable** to the official page it came from.

4. **Let non-programmers maintain the system** through simple forms, with every change taking effect at once.

5. **Run on one ordinary computer without an internet connection**, using only free software.

6. **Be transparent and testable**, so that every decision of the system can be explained and measured.

7. **Protect the administration area and the privacy of students.**

## System Architecture {#sec:architecture}

The system follows a three-tier architecture, shown in @fig:architecture. The **presentation tier** is the set of pages that run in the web browser: the student chat, the “How it works” page, the contacts page and the administration pages. The **application tier** is a Next.js server written in TypeScript. It exposes three API routes for the chat (/api/chat for messages, /api/explain for the live matcher on the “How it works” page and /api/feedback for ratings), server actions for the administration forms, the authentication module and the NLP matching engine. The matching engine keeps an index of all stored phrasings in memory and rebuilds it whenever a question, phrasing or language rule changes. The **data tier** is a MySQL (MariaDB) database called ebsu_chatbot. Because all three tiers run on the same computer, the system needs no internet connection; students on the same campus network can reach it through the computer's address.

![Architecture of the EBSU Enquiry Bot](docs/diagrams/architecture.png){#fig:architecture}
## Program Module Design {#sec:modules}

The program is divided into five modules, each made up of smaller sub-modules. @fig:modules shows the hierarchy, and @tab:modules lists the sub-modules of each module with the source files that implement them. The student interface (1.0) and the administration panel (4.0) are what the users see; the chat service (2.0) and the NLP matching engine (3.0) do the work of answering; the data access module (5.0) connects everything to the database.

![Hierarchy chart of the program modules](docs/diagrams/modules.png){#fig:modules maxh=7.6}

Table: Program modules and the files that implement them {#tab:modules widths=18,44,38 size=9.5}
| Module | Sub-modules | Main source files |
|---|---|---|
| 1.0 Student interface | 1.1 Chat page; 1.2 Suggested questions; 1.3 Match details panel; 1.4 Answer rating; 1.5 How it works page (with a live matcher); 1.6 Contacts page | `src/app/page.tsx`, `src/components/chat-workspace.tsx`, `src/components/match-details.tsx`, `src/app/how-it-works/`, `src/app/contacts/` |
| 2.0 Chat service | 2.1 Reply composer; 2.2 Office routing; 2.3 Chat logging; 2.4 Unanswered capture; 2.5 Feedback handler | `src/lib/chat.ts`, `src/lib/routing.ts`, `src/app/api/chat/`, `src/app/api/explain/`, `src/app/api/feedback/` |
| 3.0 NLP matching engine | 3.1 Text cleaning; 3.2 Typo correction; 3.3 Language rules; 3.4 Stopword removal; 3.5 Porter stemming; 3.6 TF-IDF and trigram scoring; 3.7 Decision rule | `src/lib/nlp/text.ts`, `src/lib/nlp/fuzzy.ts`, `src/lib/nlp/matcher.ts` |
| 4.0 Administration panel | 4.1 Login and sessions; 4.2 Dashboard; 4.3 Knowledge base editor; 4.4 Unanswered questions; 4.5 Chat logs; 4.6 Test bench; 4.7 Offices; 4.8 Settings | `src/app/admin/`, `src/lib/auth.ts`, `src/lib/admin-data.ts`, `src/lib/evaluate.ts`, `src/components/admin/` |
| 5.0 Data access | 5.1 Database connection; 5.2 Knowledge base loader; 5.3 Index cache; 5.4 Setup and seed scripts | `src/lib/db.ts`, `src/lib/kb.ts`, `scripts/start.mjs`, `scripts/db-setup.mjs`, `database/` |

## Process Design {#sec:process}

### Level 1 Data Flow Diagram

The level 1 data flow diagram (@fig:dfd1) opens up the single process of the context diagram (@fig:context-dfd) into six processes: receiving and cleaning the message (1.0), matching it against the knowledge base (2.0), composing the reply (3.0), logging the message and recording unanswered questions (4.0), authenticating the administrator (5.0) and managing the knowledge base and offices (6.0). The data stores are the knowledge base (D1), the language rules (D2), the chat logs (D3), the unanswered questions (D4), the administrator accounts and sessions (D5) and the offices and settings (D6).

![Level 1 data flow diagram](docs/diagrams/dfd1.png){#fig:dfd1}

### Program Flowchart

@fig:flowchart shows the steps the system follows for every message, from cleaning the text to choosing between an answer, suggestions and the fallback. Each step is described in @sec:algorithm.

![Flowchart of the matching process](docs/diagrams/flowchart.png){#fig:flowchart}

## Algorithm Design {#sec:algorithm}

### Processing Steps

Every message passes through seven steps. The same cleaning, rules, stopword removal and stemming are applied to the stored questions when the index is built, so that both sides are compared in the same form.

1. **Clean.** Convert to lower case, remove accents (for example Igbo tone marks) and replace punctuation with spaces. “Wetin be the PUTME fee??” becomes “wetin be the putme fee”.

2. **Correct typing errors.** Each word that is not in the vocabulary of the knowledge base is compared with the known words using the Damerau-Levenshtein edit distance. Words of up to three letters are never corrected, words of four to seven letters may differ by one edit, and longer words by two. The correction must keep the first letter (or swap the first two), which prevents corrections such as “sports” to “scores”. A corrected word is marked as a guess.

3. **Apply language rules.** Pidgin expressions, abbreviations, misspellings and synonyms are replaced by their standard form, trying the longest phrase first, so that “how much e be” is matched before “how much”.

4. **Remove stopwords.** Very common English and Pidgin words (“the”, “is”, “abeg”, “dey”) and words found in almost every enquiry (“EBSU”, “university”) are removed, as are session years such as “2026”.

5. **Stem.** Each remaining word is reduced to its root with the Porter (1980) stemmer.

6. **Score.** The message is compared with every stored phrasing using TF-IDF cosine similarity on the roots and character-trigram similarity on the words. The best phrasing of each answer represents that answer.

7. **Decide.** The best score is compared with the two thresholds to choose an answer, suggestions or the fallback.
### Scoring Formulas {#sec:formulas}

Let N be the number of stored phrasings, df(t) the number of phrasings that contain the root t, and tf(t, d) the number of times t occurs in phrasing d. The inverse document frequency of each root is smoothed so that it is never zero:

{{eq idf #eq:idf}}

A root that no stored phrasing contains, such as a word only the student used, receives the largest possible value, ln(1 + N) + 1. Each root in a phrasing or in the message is weighted by its frequency and its inverse document frequency:

{{eq weight #eq:weight}}

A root that came from a typo guess has its weight multiplied by 0.75, because the guess may be wrong. The similarity of the message vector q and a stored phrasing d is the cosine of the angle between them:

{{eq cosine #eq:cosine}}

where the length of a vector is

{{eq norm #eq:norm}}

The character-trigram similarity is the Dice coefficient of the trigrams of the two texts, where G(x) is the collection of three-letter sequences in x and n(X) is the number of trigrams in X:

{{eq dice #eq:dice}}

The final score of a phrasing combines the two measures:

{{eq score #eq:score}}

The cosine carries most of the weight because it measures whether the message and the stored question share the informative words. The trigram score adds tolerance for spelling and spacing differences that the typo corrector does not fix. The best-scoring phrasing of each answer represents that answer.

### Decision Rule {#sec:decision}

Two thresholds, stored in the settings table and adjustable by the administrator, divide the scores into three bands:

- **score ≥ 0.50: answer.** The stored answer is shown with its source and office, provided the message shares at least one root that the student actually typed with the best phrasing. If the only shared roots came from typo guesses, the system offers suggestions instead of answering.

- **0.32 ≤ score < 0.50: suggest.** The system replies “Did you mean one of these?” with up to three closest questions, and the message is saved for the administrator.

- **score < 0.32: fallback.** The system says it does not have the answer yet, names the office to contact and saves the message.

The values 0.50 and 0.32 were chosen on the development set (@sec:test-questions) and then fixed before the test set was used. Greetings and other small talk (“hello”, “thank you”) are stored as ordinary entries in a hidden category; they win only when they are a near-exact match or when nothing else qualifies, so that “good morning, where is the library?” is answered as a library question. When the system falls back, it chooses the office from the topic words in the message: for example “hostel” points to Student Affairs, “transcript” to the Records Unit, “portal” to the ICT and Research Centre and “postgraduate” to the School of Postgraduate Studies. If the chosen office has no published email or telephone number, the general contact of the Office of the Registrar is shown as well.
### Pseudocode

```
ALGORITHM MatchMessage(message, index, answerT = 0.50, suggestT = 0.32)
  words <- split(clean(message))
  FOR EACH word w IN words
    IF w is not known AND not a stopword AND has no digit THEN
      c <- nearest known word with the same first letter
           and editDistance(w, c) <= allowedEdits(length(w))
      IF c exists THEN replace w with c and mark it as a guess
  words <- applyLanguageRules(words)          // longest phrase first
  words <- remove stopwords and session years
  IF words is empty THEN RETURN 'Please type a few more words'
  roots <- PorterStem(words)
  q <- unit-length TF-IDF vector of roots (guessed roots x 0.75)
  FOR EACH stored phrasing d
    score(d) <- 0.8 x cosine(q, d) + 0.2 x dice(trigrams(words), trigrams(d))
  best <- answer whose best phrasing has the highest score
  IF score(best) >= answerT AND best shares a typed (not guessed) root THEN
    RETURN answer(best) with its source link and office
  ELSE IF score(best) >= suggestT THEN
    SAVE message as unanswered
    RETURN 'Did you mean...?' with up to three closest questions
  ELSE
    SAVE message as unanswered
    RETURN fallback with routeToOffice(words)
```

### Examples of Language Rules

Step 3 replaces the words and phrases students use with standard forms. @tab:language-rules gives examples of each kind of rule. A larger sample is in @app:rules, and the full set of 307 rules is kept in the language_rules table of the database.

Table: Examples of language rules {#tab:language-rules}
| Kind | Student types | Standard form |
|---|---|---|
| Pidgin | wetin be | what |
| Pidgin | how much e be / how much | cost |
| Pidgin | don comot / drop | release |
| Pidgin | wen | date |
| Abbreviation | putme | postutme |
| Abbreviation | sch fees / schfees | schoolfee |
| Abbreviation | pg | postgraduate |
| Abbreviation | o level / waec / neco | olevel |
| Abbreviation | vc | vicechancellor |
| Spelling | admision | admission |
| Spelling | trancript | transcript |
| Spelling | hostle | hostel |
| Synonym | fee | cost |
| Synonym | when | date |
### Worked Example {#sec:worked-example}

To show how the scores are computed, consider a knowledge base of only four questions and the Pidgin message “wetin be the putme fee”. After the processing steps, the stored questions reduce to the roots shown in @tab:worked-roots. With N = 4, a root that occurs in one question has idf = ln(5/2) + 1 = 1.9163, and a root that occurs in two questions has idf = ln(5/3) + 1 = 1.5108.

Table: Roots of the four stored questions {#tab:worked-roots}
| Doc | Stored question | Roots after processing |
|---|---|---|
| D1 | How much is the EBSU Post-UTME form? | cost (1.5108), postutm (1.5108), form (1.9163) |
| D2 | How much is the EBSU acceptance fee? | cost (1.5108), accept (1.9163) |
| D3 | When does the EBSU Post-UTME application open and close? | date, appli, open, close (1.9163 each), postutm (1.5108) |
| D4 | What is the cut-off mark for Computer Science? | cutoff, comput, scienc (1.9163 each) |

The message is processed as follows: “wetin be” becomes “what” (a stopword), “the” is a stopword, “putme” becomes “postutme” and “fee” becomes “cost”. The roots of the message are therefore postutm and cost, each with weight 1.5108, which gives the unit vector q = (0.7071, 0.7071). For D1 the vector length is √(1.5108² + 1.5108² + 1.9163²) = 2.8701, so its normalised weights for cost and postutm are 1.5108 / 2.8701 = 0.5264, and

```
cos(q, D1) = 0.7071 x 0.5264 + 0.7071 x 0.5264 = 0.744
score(q, D1) = 0.8 x 0.744 + 0.2 x 0.727 = 0.741
```

@tab:worked-scores gives the result for all four questions, computed by the system's own matching code (npm run example). D1 scores 0.741, which is above the answer threshold of 0.50, and the student typed both shared words, so the system answers with D1. D2 shares only “cost” and scores 0.404, which would have produced a suggestion if it had been the best match.

Table: Scores for the message “wetin be the putme fee” {#tab:worked-scores}
| Doc | Cosine | Trigram | Score | Band |
|---|---|---|---|---|
| D1 | 0.744 | 0.727 | 0.741 | Answer (≥ 0.50) |
| D2 | 0.438 | 0.267 | 0.404 | Suggest (0.32 to 0.49) |
| D3 | 0.259 | 0.356 | 0.279 | Below 0.32 |
| D4 | 0.000 | 0.053 | 0.011 | Below 0.32 |
## Input Design {#sec:input-design}

The inputs of the system are captured through five on-screen forms: the chat box used by students, and the login, question-and-answer, office and settings forms used by the administrator. The design follows four rules. First, a student needs no account and types only the question. Second, every form checks its input twice, in the browser for convenience and again on the server, where the check cannot be bypassed. Third, errors are reported in plain language next to the form, and the values already typed are kept. Fourth, all input reaches the database only as query parameters, never as part of the SQL text (@sec:security). @tab:input-chat to @tab:input-settings specify each input and @fig:input-chat to @fig:input-settings show the forms.

### Chat Input

Table: Input specification of the chat page {#tab:input-chat widths=17,21,19,10,33}
| Field | Control | Format and length | Required | Validation and behaviour |
|---|---|---|---|---|
| Question | Multi-line text box, “Type your question” | Free text in any wording, 1 to 500 characters | Yes | Enter sends and Shift+Enter starts a new line; an empty message is not sent; the server refuses messages longer than 500 characters |
| Suggested question | Button in the list of suggested questions | One of the featured questions | No | Sends the question as if it had been typed |
| Rating | Two buttons: helpful and not helpful | +1 or −1 | No | Saved only for a message sent from the same browser, so ratings cannot be added for other people's messages |

![The chat page: the question box and the suggested questions](docs/screenshots/01-chat-welcome.png){#fig:input-chat}

### Administrator Login Form

Table: Input specification of the login form {#tab:input-login widths=15,19,19,10,37}
| Field | Control | Format and length | Required | Validation and behaviour |
|---|---|---|---|---|
| Username | Text box | Up to 50 characters | Yes | Converted to lower case before it is checked |
| Password | Password box (characters hidden) | Any characters | Yes | Compared with the stored bcrypt hash; the same message, “That username and password do not match.”, is shown for a wrong username and a wrong password; five failures lock the username for five minutes |

![Administrator login form](docs/screenshots/10-admin-login.png){#fig:input-login}

### Question and Answer Form

The question and answer form is the most important input of the system, because it is how the knowledge base is kept current. The help text under each field tells the administrator what to enter.

Table: Input specification of the question and answer form {#tab:input-qa widths=19,17,22,10,32 size=9.5}
| Field | Control | Format and length | Required | Validation and behaviour |
|---|---|---|---|---|
| Main question | Text box | 5 to 500 characters | Yes | Written the way a student would ask it |
| Other ways students ask this | Multi-line text box | One phrasing per line; at most 40 lines of up to 500 characters each | No | Blank lines and repeated lines are removed; short forms, Pidgin and misspellings are encouraged |
| Answer | Multi-line text box | Plain text of at least 5 characters; a blank line between paragraphs, “-” for bullets, “1.” for steps, `**`double stars`**` for bold | Yes | Shown to students as written |
| Topic | Drop-down list | One of the categories | Yes | Must be chosen |
| Office to contact | Drop-down list | One of the offices | No | Shown with the answer |
| Official source | Web address box | Must start with http:// or https:// | No | Rejected if it is not a full web address |
| Source note | Text box | Up to 255 characters, for example the title or date of a notice | No | — |
| Live | Check box | On or off | — | Only live answers are used by the bot |
| Show in suggested questions | Check box | On or off | — | Featured questions are listed on the chat page |

![The question and answer form](docs/screenshots/13-admin-edit-question.png){#fig:input-qa}

### Office Form

Table: Input specification of the office form {#tab:input-office widths=17,17,25,10,31}
| Field | Control | Format and length | Required | Validation and behaviour |
|---|---|---|---|---|
| Office name | Text box | At least 3 characters, up to 150 | Yes | — |
| Handles | Text box | Up to 255 characters, for example “Transcripts and academic records” | No | Shown on the contacts page and in fallbacks |
| Email | Text box | One or more addresses separated by commas | No | — |
| Phone | Text box | One or more numbers | No | — |
| Location | Text box | Up to 255 characters | No | — |
| Website | Web address box | Must start with http:// or https:// | No | Rejected if it is not a full web address |

![Offices form in the administration area](docs/screenshots/17-admin-offices.png){#fig:input-office}

### Settings Forms

Table: Input specification of the settings forms {#tab:input-settings widths=19,17,22,10,32}
| Field | Control | Format and length | Required | Validation and behaviour |
|---|---|---|---|---|
| Answer threshold | Number box | 0.01 to 1.00 in steps of 0.01 | Yes | Scores at or above it receive a direct answer |
| Suggestion threshold | Number box | 0.01 to 1.00 in steps of 0.01 | Yes | Must be lower than the answer threshold |
| Current password | Password box | Any characters | Yes | Must match the stored hash |
| New password | Password box | At least 8 characters | Yes | — |
| Repeat new password | Password box | Same as the new password | Yes | The two new passwords must match |

![Settings: thresholds and password](docs/screenshots/18-admin-settings.png){#fig:input-settings}

## Output Design {#sec:output-design}

All outputs are shown on screen; the system prints no reports. Student outputs are designed to be short and to carry their evidence: the answer, the official source it came from and the office responsible. Administrator outputs are designed to show what students need and how well the system is performing. @tab:outputs specifies each output, and @fig:output-answer to @fig:output-testbench show them.

Table: Output specification {#tab:outputs widths=17,25,40,18 size=9.5}
| Output | When it is produced | Content | Where it appears |
|---|---|---|---|
| Answer | Best score at or above the answer threshold, with at least one word the student typed in common | Topic, the stored answer, a link to its official source, the office with its contacts, rating buttons and the match score | Chat page |
| Suggestions | Best score between the two thresholds, or only typo guesses in common | “I am not fully sure what you mean. Did you mean one of these?” with up to three questions as buttons, and the office to contact | Chat page |
| Fallback | Best score below the suggestion threshold | “I don't have that answer yet. I have saved your question so the knowledge base can be updated. For now, please contact the office below.” with the office card, and the Registrar's general contact when the office has no published email or telephone | Chat page |
| Request for more words | No meaningful words left after processing | “Please type your question in a few more words. For example: How do I check my admission status?” | Chat page |
| Small talk | A greeting, thanks or similar message | A short friendly reply stored in the knowledge base | Chat page |
| Match details | The student opens “How I matched this” | Cleaned text, typo fixes, language rules applied, keywords, roots, and the five closest questions with their TF-IDF, trigram and final scores | Panel under the reply |
| Dashboard | The administrator signs in | Answers in the knowledge base, questions asked, share answered directly, questions waiting, ratings, accuracy on the test questions and the most asked topics | Administration panel |
| Unanswered questions | The administrator opens Unanswered | Each question with how often it was asked, the office named and the closest stored question with its score, and buttons to answer, link or dismiss it | Administration panel |
| Chat logs | The administrator opens Chat logs | Each message with its time, outcome, score and rating | Administration panel |
| Test bench report | The administrator opens Test bench | Each test question with the expected and actual result and its score, and the overall accuracy | Administration panel |

### Student Outputs

@fig:output-answer shows two answers. The first question is in Pidgin with a short form (“wetin be the putme fee”), the second has two spelling errors (“how do i chek my admision status”). Each answer shows its topic, the answer text, the official page it came from, rating buttons and the match score.

![Answers to a Pidgin question and a misspelt question, each with its official source](docs/screenshots/02-chat-answers.png){#fig:output-answer}

@fig:output-suggestions shows the suggestion reply. The message “transcrpt” only matches after a typo correction, so instead of answering outright the bot asks which of three transcript questions the student meant, and names the Records Unit in case none of them fits.

![“Did you mean” suggestions for a misspelt one-word message](docs/screenshots/05-chat-suggestions.png){#fig:output-suggestions}

@fig:output-fallback shows the fallback. The question about hostel accommodation is not covered by any official page that was found, so the bot says it does not have the answer, saves the question and names the Office of Student Affairs. Because no contact details for that office were published, it also shows the general contact of the Office of the Registrar.

![Fallback reply with the office to contact](docs/screenshots/04-chat-fallback.png){#fig:output-fallback}

Selecting “How I matched this” opens the panel in @fig:output-details. It shows every step of @sec:algorithm for the student's own message: the cleaned text, typo fixes, the language rules applied, the keywords kept, their roots and the five closest stored questions with their TF-IDF, trigram and final scores. This panel is how the system explains its decisions to a student or an examiner.

![The “How I matched this” panel](docs/screenshots/03-match-details.png){#fig:output-details}

### Administrator Outputs

The dashboard (@fig:output-dashboard) summarises use of the chatbot: the number of answers, questions asked, the share answered directly, questions waiting for an answer, ratings, the accuracy on the test questions recalculated live, and the most asked topics.

![Administration dashboard](docs/screenshots/11-admin-dashboard.png){#fig:output-dashboard}

The unanswered questions page (@fig:output-unanswered) is the feedback loop. Each question shows how many times it was asked, the office the student was referred to and the closest stored question with its score. The administrator can write a new answer, which opens the question and answer form with the question already filled in, or add the question as another phrasing of an existing answer with one click, after which the bot answers it directly.

![Unanswered questions waiting for an answer](docs/screenshots/14-admin-unanswered.png){#fig:output-unanswered}

The chat logs page (@fig:output-logs) lists every message with its time, outcome, score and rating, so the administrator can see how the system is being used.

![Chat logs with outcome, score and rating](docs/screenshots/15-admin-chat-logs.png){#fig:output-logs}

The test bench (@fig:output-testbench) runs all 30 held-out test questions through the live matcher whenever it is opened, so the effect of any change to the knowledge base or the thresholds can be seen at once.

![Test bench report](docs/screenshots/16-admin-test-bench.png){#fig:output-testbench}

## Database Design {#sec:database}

### Entity Relationship Diagram

The database, ebsu_chatbot, has eleven tables. Their relationships are shown in the entity relationship diagram in @fig:erd. At its centre is qa_pairs, the knowledge base: each question belongs to one category, may name one office, and may have many alternative phrasings. Chat logs, unanswered questions and test questions refer back to the answers they concern.

![Entity relationship diagram](docs/diagrams/erd.png){#fig:erd}

### Tables and Relationships

@tab:db-tables lists the tables and @tab:db-relationships the relationships between them. Every relationship is one-to-many and is enforced by a foreign key, so the database itself prevents, for example, a phrasing that belongs to no question. The language_rules and settings tables stand alone.

Table: Tables of the database {#tab:db-tables widths=24,46,30 size=9.5}
| Table | Purpose | Keys |
|---|---|---|
| categories | Topics that group the questions (Admission, Fees, Results, ...) | PK id; slug unique |
| offices | University offices with what they handle and their contacts | PK id; slug unique |
| qa_pairs | The knowledge base: one question and its answer, source and status | PK id; ref_key unique; FK category_id, office_id |
| qa_variants | Other ways of asking the same question | PK id; FK qa_id |
| language_rules | Pidgin, abbreviation, spelling and synonym rules | PK id; phrase unique |
| chat_logs | Every message, the outcome, score and rating | PK id; FK matched_qa_id |
| unanswered_questions | Questions the bot could not answer, grouped and counted | PK id; norm_key unique; FK best_qa_id, resolved_qa_id, office_id |
| admins | Administrator accounts with hashed passwords | PK id; username unique |
| admin_sessions | Signed-in administrator sessions | PK token_hash; FK admin_id |
| settings | Answer and suggestion thresholds | PK name |
| test_questions | Labelled questions for the test bench | PK id; FK expected_qa_id |

Table: Relationships between the tables {#tab:db-relationships widths=17,22,19,24,18 size=9.5}
| Parent table | Child table | Foreign key | Meaning | When the parent is deleted |
|---|---|---|---|---|
| categories | qa_pairs | category_id | One category groups many questions | Not allowed while questions use it |
| offices | qa_pairs | office_id | One office is named in many answers (optional) | Set to empty |
| qa_pairs | qa_variants | qa_id | One question has many alternative phrasings | Phrasings are deleted too |
| qa_pairs | chat_logs | matched_qa_id | One answer appears in many log entries (optional) | Set to empty |
| qa_pairs | unanswered_questions | best_qa_id, resolved_qa_id | One answer is the closest match to, or resolves, many unanswered questions (optional) | Set to empty |
| offices | unanswered_questions | office_id | One office is named for many unanswered questions (optional) | Set to empty |
| qa_pairs | test_questions | expected_qa_id | One answer is expected for many test questions (optional) | Set to empty |
| admins | admin_sessions | admin_id | One administrator has many sessions | Sessions are deleted too |

### Normalisation {#sec:normalisation}

The design is in third normal form. If the knowledge base were kept as one flat table, each row would repeat the topic name, the office's name, email and telephone number, and several columns of alternative phrasings (phrasing1, phrasing2, and so on). Changing an office's telephone number would then mean editing every answer that names the office, and a question with more phrasings than there are columns could not be stored. The tables were therefore normalised in three steps:

1. **First normal form.** Repeating groups were removed: alternative phrasings are kept in their own table, qa_variants, one phrasing per row, so a question can have any number of them.

2. **Second normal form.** Every non-key column depends on the whole key of its table. All tables except admin_sessions and settings have a single-column surrogate key (id), and those two have single-column natural keys, so no column can depend on part of a key.

3. **Third normal form.** No non-key column depends on another non-key column. Topic and office details are stored once, in categories and offices, and referred to by foreign keys rather than repeated with every question.

Two columns are deliberately kept for speed rather than derived each time: unanswered_questions.times_asked, which counts repeats of a question, and qa_pairs.updated_at, which lets the server notice changes and rebuild its index.

### Data Dictionary {#sec:data-dictionary}

@tab:dd-categories to @tab:dd-test-questions describe every column of every table. In the Key column, PK marks the primary key, FK a foreign key and UQ a column whose values must be unique.

Table: Data dictionary for categories {#tab:dd-categories widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the category |
| slug | VARCHAR(50) | UQ | No | Short name used in the seed data, e.g. post-utme |
| name | VARCHAR(100) |  | No | Name shown to students, e.g. Post-UTME and cut-off |
| description | VARCHAR(255) |  | Yes | What the category covers |
| icon | VARCHAR(40) |  | Yes | Name of the icon shown with the category |
| sort_order | INT |  | No | Position in lists (default 0) |

Table: Data dictionary for offices {#tab:dd-offices widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the office |
| slug | VARCHAR(50) | UQ | No | Short name used by office routing, e.g. records |
| name | VARCHAR(150) |  | No | Name of the office, e.g. Records Unit (transcripts) |
| handles | VARCHAR(255) |  | Yes | What the office deals with |
| email | VARCHAR(150) |  | Yes | Published email addresses |
| phone | VARCHAR(150) |  | Yes | Published telephone numbers |
| location | VARCHAR(255) |  | Yes | Where the office is |
| website | VARCHAR(255) |  | Yes | Official web page of the office |
| source_url | VARCHAR(500) |  | Yes | Official page the contact details came from |
| updated_at | DATETIME |  | No | When the record was last changed |

Table: Data dictionary for qa_pairs {#tab:dd-qa-pairs widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the question and answer |
| ref_key | VARCHAR(60) | UQ | Yes | Stable name used by the seed data, e.g. putme-fee |
| category_id | INT | FK | No | The category (topic) of the question |
| office_id | INT | FK | Yes | The office shown with the answer |
| question | VARCHAR(500) |  | No | The main wording of the question |
| answer | TEXT |  | No | The answer shown to the student |
| source_url | VARCHAR(500) |  | Yes | Official page the answer came from |
| source_note | VARCHAR(255) |  | Yes | Notice title or date of the source |
| is_active | TINYINT(1) |  | No | 1 = used by the bot, 0 = hidden |
| is_featured | TINYINT(1) |  | No | 1 = shown as a suggested question |
| created_at, updated_at | DATETIME |  | No | When the entry was added and last changed |

Table: Data dictionary for qa_variants {#tab:dd-qa-variants widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the phrasing |
| qa_id | INT | FK | No | The question this phrasing belongs to; deleted with it |
| phrasing | VARCHAR(500) |  | No | Another way students ask the question |

Table: Data dictionary for language_rules {#tab:dd-language-rules widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the rule |
| phrase | VARCHAR(100) | UQ | No | What a student may type, e.g. wetin be |
| canonical | VARCHAR(100) |  | No | Standard form it is replaced by, e.g. what; empty means the phrase is ignored |
| kind | ENUM |  | No | pidgin, abbreviation, spelling or synonym |

Table: Data dictionary for chat_logs {#tab:dd-chat-logs widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | BIGINT, auto increment | PK | No | Identifier of the message |
| session_id | VARCHAR(64) |  | Yes | Random browser identifier; no name or matric number is stored |
| message | VARCHAR(1000) |  | No | What the student typed |
| normalized | VARCHAR(1000) |  | Yes | The words left after processing |
| outcome | ENUM |  | No | answered, suggested, fallback, smalltalk or empty |
| matched_qa_id | INT | FK | Yes | The answer given, or the first suggestion |
| score | DECIMAL(5,3) |  | Yes | Best similarity score |
| feedback | TINYINT |  | Yes | 1 = helpful, −1 = not helpful |
| created_at | DATETIME |  | No | Time of the message (indexed) |

Table: Data dictionary for unanswered_questions {#tab:dd-unanswered widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the question |
| question | VARCHAR(1000) |  | No | Latest wording of the question |
| norm_key | CHAR(64) | UQ | No | SHA-256 of the sorted roots, so repeats of the same question are counted together |
| times_asked | INT |  | No | How many times it has been asked |
| best_score | DECIMAL(5,3) |  | Yes | Score of the closest existing answer |
| best_qa_id | INT | FK | Yes | The closest existing answer |
| office_id | INT | FK | Yes | Office the student was referred to |
| status | ENUM |  | No | pending, resolved or dismissed |
| resolved_qa_id | INT | FK | Yes | Answer that now covers the question |
| first_asked_at, last_asked_at | DATETIME |  | No | When it was first and last asked |

Table: Data dictionary for admins {#tab:dd-admins widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the administrator |
| username | VARCHAR(50) | UQ | No | Login name |
| full_name | VARCHAR(100) |  | Yes | Name shown in the administration area |
| password_hash | VARCHAR(100) |  | No | bcrypt hash of the password; the password itself is never stored |
| created_at | DATETIME |  | No | When the account was created |
| last_login_at | DATETIME |  | Yes | Time of the last successful login |

Table: Data dictionary for admin_sessions {#tab:dd-admin-sessions widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| token_hash | CHAR(64) | PK | No | SHA-256 of the session token held in the administrator's cookie |
| admin_id | INT | FK | No | The administrator who signed in; deleted with the account |
| expires_at | DATETIME |  | No | When the session ends (eight hours after login) |
| created_at | DATETIME |  | No | When the session started |

Table: Data dictionary for settings {#tab:dd-settings widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| name | VARCHAR(50) | PK | No | Name of the setting: answer_threshold or suggest_threshold |
| value | VARCHAR(255) |  | No | Its value, 0.50 and 0.32 at installation |

Table: Data dictionary for test_questions {#tab:dd-test-questions widths=18,22,8,8,44 size=9.5}
| Field | Data type | Key | Null | Description |
|---|---|---|---|---|
| id | INT, auto increment | PK | No | Identifier of the test question |
| question | VARCHAR(500) |  | No | The question as a student might type it |
| expected_outcome | ENUM |  | No | answer or fallback |
| expected_qa_id | INT | FK | Yes | The answer the bot should give |
| style | VARCHAR(40) |  | Yes | formal, pidgin, short forms, typos or out of scope |
| set_name | ENUM |  | No | dev (used for tuning) or test (held out) |

## Security Design {#sec:security}

- **Passwords** are stored only as bcrypt hashes. A wrong username and a wrong password take the same time to reject, so usernames cannot be discovered by timing.

- **Sessions** use a random 32-byte token in an HTTP-only cookie that expires after eight hours. Only a SHA-256 hash of the token is stored in the database, so a copy of the database cannot be used to sign in.

- **Lockout:** five wrong passwords lock the username for five minutes.

- **Access control:** every administration page and every administration action checks the session on the server before doing anything.

- **SQL injection** is prevented by passing all user input to MySQL as query parameters, never as part of the SQL text.

- **Cross-site scripting** is prevented because the interface displays stored text as text, never as HTML.

- **Privacy:** the chat asks for no name, registration number or other personal data, and a rating can only be given from the browser that asked the question. [TO FILL: if required, relate this to the Nigeria Data Protection Act 2023.]
## System Implementation {#sec:implementation}

### Choice of Programming Language and Tools {#sec:tools}

The whole system is written in TypeScript and runs on Node.js. One language is used for the student pages, the administration pages, the server and the matching engine, so the matching code that is tested is exactly the code that answers students. PHP would have required a separate JavaScript program for the interactive chat, and Python would have added a second language and runtime to install on the demonstration computer. @tab:tools lists the tools and the reason for each.

Table: Tools used and the reason for each {#tab:tools}
| Tool (version) | Used for | Reason |
|---|---|---|
| TypeScript 5.9 | All program code | Static types catch errors before the program runs |
| Next.js 16.3 with React 19.2 | Pages, API routes, server actions | One project for the interface and the server; pages are rendered on the server |
| Node.js 20.9 or newer | Running the server | Free, runs on Windows, macOS and Linux |
| MySQL / MariaDB (XAMPP) | Knowledge base, logs, accounts | Free, relational, already common in Nigerian computer laboratories; phpMyAdmin for inspection |
| mysql2 3.24 | Database driver | Connection pool and parameterised queries |
| stemmer 2.0 | Porter stemming | A small, offline implementation of the Porter (1980) algorithm |
| bcryptjs 3.0 | Password hashing | Pure JavaScript, so it installs on Windows without a compiler |
| Tailwind CSS 4.3 | Page styling | Consistent layout; compiled at build time, so no internet is needed |
| Phosphor Icons 2.1, Outfit font | Icons and typeface | One icon set and one font, both stored with the project (MIT and Open Font licences) |
| node:test with tsx | Unit tests | Built into Node.js; no extra test framework |
| Graphviz | Diagrams in this report | Diagrams are generated from text files kept with the code |
### Hardware and Software Requirements {#sec:hardware}

Table: Hardware and software requirements {#tab:requirements}
| Item | Requirement |
|---|---|
| Processor and memory | A 64-bit computer with at least 4 GB of RAM (8 GB is more comfortable while the app is being built) |
| Disk space | About 1 GB free for the installed packages (about 460 MB) and the built app (about 240 MB) |
| Operating system | Windows 10 or 11, macOS or Linux |
| Software | Node.js 20.9 or newer; XAMPP with MySQL/MariaDB (MariaDB 10.4 or newer, or MySQL 8) |
| Browser | A current version of Chrome, Edge, Firefox or Safari, on a computer or phone |
| Network | Internet only for the first installation of packages; none afterwards. Phones on the same Wi-Fi network can open the app through the computer's address. |
| Computer used for the tests | Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, 16 GB RAM, Node.js v22.22.0; MariaDB 10.11; Chromium browser |
### Project Structure

@tab:project-structure lists the main folders and files of the project and what each contains.

Table: Main folders and files {#tab:project-structure}
| Path | Contents |
|---|---|
| src/lib/nlp/text.ts | Text cleaning, tokenising and the stopword list |
| src/lib/nlp/fuzzy.ts | Edit distance, typo allowance and character-trigram similarity |
| src/lib/nlp/matcher.ts | Language rules, typo correction, TF-IDF index, scoring and the decision rule |
| src/lib/chat.ts | Handles one message: match, compose the reply, log it, save unanswered questions |
| src/lib/routing.ts | Chooses the office to suggest when there is no answer |
| src/lib/kb.ts | Loads the knowledge base from MySQL and rebuilds the index when it changes |
| src/lib/auth.ts | Administrator login, sessions and access control |
| src/app/ | Pages (chat, how it works, contacts, administration) and API routes |
| database/schema.sql, database/seed/ | Tables and the starting data, with a source link for every answer |
| scripts/ | One-command start, database set-up, evaluation, benchmark and the worked example |
| tests/matcher.test.ts | Unit tests of the matching engine |
## Implementation of the Modules {#sec:module-implementation}

### Database and One-Command Start

The command npm start runs four steps: it installs the Node.js packages the first time, creates the ebsu_chatbot database with its tables and starting data if they do not exist, builds the web app if the code has changed since the last build, and starts the server on port 3000. The set-up script loads the 85 answers and 6 small-talk replies with their 414 extra phrasings, 307 language rules, 11 categories, 10 offices and 60 test questions from the seed files, and creates the first administrator account. For computers where the script cannot create a database, npm run db:export writes a single SQL file that can be imported in phpMyAdmin.
### Text Cleaning

The first stage brings every message to one plain form. The function below, from `src/lib/nlp/text.ts`, is applied to the stored questions when the index is built and to every message a student sends.

{{code src/lib/nlp/text.ts lines=10-20}}

### Typo Correction and Trigram Similarity

The number of typing errors tolerated depends on the length of the word (`src/lib/nlp/fuzzy.ts`). Short words are never corrected because they are too easily confused with each other (“fee” and “see”).

{{code src/lib/nlp/fuzzy.ts lines=42-46}}

### Matching Engine

The matcher (`src/lib/nlp/matcher.ts`) compares the weighted query vector with every stored phrasing and keeps the best phrasing for each answer:

{{code src/lib/nlp/matcher.ts lines=293-312}}

It then applies the decision rule of @sec:decision. The check on typed words stops a message whose only words in common with a stored question are typo guesses from receiving a confident answer. The full file is in @app:code.

{{code src/lib/nlp/matcher.ts lines=328-338}}

### Chat Service and Unanswered Questions

The chat service (`src/lib/chat.ts`) runs the matcher, composes the reply and writes the message to chat_logs. When the reply is a suggestion or a fallback, the question is saved in unanswered_questions. Repeats of the same question are grouped by a key made from its sorted word roots, so “hostel fees?” and “fees for hostel” are counted as one question asked twice.

{{code src/lib/chat.ts lines=135-145}}

### Access Control

Every administration page and every administration action begins by calling requireAdmin (`src/lib/auth.ts`), which looks up the hash of the session token in admin_sessions and sends anyone without a valid session to the login page.

{{code src/lib/auth.ts lines=40-57}}

## The Finished System {#sec:finished}

The screens used for input and output were shown in @sec:input-design and @sec:output-design. This section shows the remaining screens. The “How it works” page (@fig:how-it-works and @fig:playground) explains the method in plain language for students and examiners: the processing steps, the three score bands and a live matcher where any question can be typed to see its scores without it being logged. The contacts page (@fig:contacts) lists the university offices with what they handle and their published contacts. The knowledge base list (@fig:kb-list) shows every answer with its topic, office, number of phrasings and source, and can be searched and filtered.

![The “How it works” page](docs/screenshots/06-how-it-works.png){#fig:how-it-works}

![The live matcher on the “How it works” page](docs/screenshots/07-how-it-works-playground.png){#fig:playground}

![Offices and contacts page](docs/screenshots/09-contacts.png){#fig:contacts}

![Knowledge base list in the administration area](docs/screenshots/12-admin-knowledge-base.png){#fig:kb-list}

Most students will use a phone. On a narrow screen the chat fills the page and the suggested questions open from a button (@fig:phone).

![The chat on a phone: welcome, an answer and the suggested questions](docs/screenshots/22-mobile-three-views.png){#fig:phone}

## System Documentation and Changeover {#sec:changeover}

The installation and user guide is in @app:guide and in the README file of the project. For introduction at EBSU a **pilot changeover** is recommended: the system is first offered to one group, for example new students during an admission exercise, while the existing channels continue. The administrator reviews the Unanswered page daily during the pilot and adds missing answers, after which the system can be linked from the university website and the student portal. Because the existing channels are not replaced, the risk of the changeover is low.