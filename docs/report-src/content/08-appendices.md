# APPENDIX A | INSTALLATION AND USER GUIDE {#app:guide}

## What is needed

1. XAMPP (any recent version). Open the XAMPP Control Panel and click Start next to MySQL. Apache is not needed.

2. Node.js 20.9 or newer (the LTS version from nodejs.org).

## Starting the system

Open a terminal (Command Prompt on Windows) in the project folder and run:

```
npm start
```

The first time, this installs the packages (internet is needed for this step only), creates the ebsu_chatbot database with its starting data, builds the app and opens http://localhost:3000 in the browser. Later runs start in a few seconds and work with the network switched off. Press Ctrl+C to stop the server. If MySQL uses a password or a different port, copy .env.example to .env and edit the values.

Table: Pages of the system {#tab:pages}
| Page | Address |
|---|---|
| Student chat | http://localhost:3000 |
| How it works | http://localhost:3000/how-it-works |
| Offices and contacts | http://localhost:3000/contacts |
| Administration | http://localhost:3000/admin (username admin, password ebsu-admin-2026; change it under Settings after the first login) |

Table: Useful commands {#tab:commands}
| Command | What it does |
|---|---|
| npm start | Set up the database if needed, build and start on port 3000 |
| npm run db:reset | Delete the database and reload the starting data (removes logs and edits) |
| npm run db:export | Write database/ebsu_chatbot.sql for importing in phpMyAdmin |
| npm test | Run the unit tests of the matching engine |
| npm run evaluate | Measure accuracy on the 30 held-out questions; writes docs/results/ |
| npm run benchmark | Measure response time (with the app running) |
| npm run example | Print the worked example of @sec:worked-example |

## Using the chatbot (students)

1. Type a question in the box at the bottom of the chat and press Enter, or select a suggested question on the right.

2. Read the answer and, if you need to, open the official source link under it.

3. If the bot asks “Did you mean one of these?”, select the question that matches yours.

4. If the bot does not have the answer, contact the office it names. Your question has been saved so the answer can be added.

5. Use the thumbs up or down buttons to say whether the answer helped.

## Maintaining the knowledge base (administrators)

1. Log in at /admin.

2. Open Unanswered to see what students asked that the bot could not answer. Either select Write an answer (the question is copied into the editor) or choose an existing answer and select Add as a phrasing.

3. Open Knowledge base to add, edit, hide or delete answers. Always fill in the source with the official page or document the answer came from.

4. Open Test bench after large changes to check that accuracy has not dropped.

5. Open Offices to add or correct office contact details, and Settings to change the thresholds or the password.

## Problems and solutions

Table: Troubleshooting {#tab:troubleshooting}
| Problem | Solution |
|---|---|
| “Cannot reach MySQL at 127.0.0.1:3306” | Start MySQL in the XAMPP Control Panel. |
| “MySQL refused the user root” | Root has a password: put it in .env as DB_PASSWORD=... |
| Port 3000 is already in use | Set PORT=3001 in .env, or close the other program. |
| The first npm start fails while installing packages | Connect to the internet for the first installation only. |
| The page says the knowledge base is not reachable | MySQL has stopped. Start it again in XAMPP and refresh the page. |
| The database cannot be created by the script | In phpMyAdmin create a database called ebsu_chatbot (collation utf8mb4_unicode_ci), import database/ebsu_chatbot.sql, then run npm start. |
# APPENDIX B | KNOWLEDGE BASE SOURCES AND MISSING INFORMATION {#app:sources}

Every answer in the knowledge base was taken from one of the 42 official EBSU pages below, read on 9 and 10 October 2026. The number shows how many of the 85 answers came from each page.

Table: Official sources of the knowledge base {#tab:sources}
| # | Official page | Answers |
|---|---|---|
| 1 | ebsu.edu.ng/ | 1 |
| 2 | ebsu.edu.ng/2025-2026-application-form-for-supplementary-admission-is-out/ | 1 |
| 3 | ebsu.edu.ng/2025-2026-post-utme-application-screening/ | 3 |
| 4 | ebsu.edu.ng/2026-2027-post-utme-application-screening/ | 12 |
| 5 | ebsu.edu.ng/28th-matriculation-ceremony/ | 3 |
| 6 | ebsu.edu.ng/about-ebsu/ | 3 |
| 7 | ebsu.edu.ng/admission-procedures/ | 5 |
| 8 | ebsu.edu.ng/contact-us/ | 2 |
| 9 | ebsu.edu.ng/courses/applied-sciences/ | 1 |
| 10 | ebsu.edu.ng/department-of-applied-microbiology/ | 1 |
| 11 | ebsu.edu.ng/department-of-biochemistry/ | 1 |
| 12 | ebsu.edu.ng/department-of-computer-science/ | 1 |
| 13 | ebsu.edu.ng/deputy-vice-chancellor-academics/ | 1 |
| 14 | ebsu.edu.ng/directorates/ | 1 |
| 15 | ebsu.edu.ng/document-verification/ | 1 |
| 16 | ebsu.edu.ng/ebsu-post-utme-approved-cut-off-mark-for-2026-2027-admission-exercise/ | 11 |
| 17 | ebsu.edu.ng/electronic-digital-library/ | 1 |
| 18 | ebsu.edu.ng/faculties/ | 5 |
| 19 | ebsu.edu.ng/first_batch_of_merit_list_2026/ | 1 |
| 20 | ebsu.edu.ng/health-and-safety/ | 1 |
| 21 | ebsu.edu.ng/ict-and-research-center/ | 1 |
| 22 | ebsu.edu.ng/jupeb/ | 1 |
| 23 | ebsu.edu.ng/physical-library/ | 2 |
| 24 | ebsu.edu.ng/postgraduate-admissions-for-2026-2027-academic-session/ | 2 |
| 25 | ebsu.edu.ng/registrar/ | 1 |
| 26 | iportal.ebsu.edu.ng/app/admissions/start_application | 1 |
| 27 | iportal.ebsu.edu.ng/app/admissions/support | 2 |
| 28 | iportal.ebsu.edu.ng/portal/ | 2 |
| 29 | iportal.ebsu.edu.ng/transcript/ | 2 |
| 30 | iportal.ebsu.edu.ng/transcript/site/about_transcripts | 2 |
| 31 | iportal.ebsu.edu.ng/transcript/site/start_application | 1 |
| 32 | mail.ebsu.edu.ng/feepayment.php | 1 |
| 33 | mail.ebsu.edu.ng/international-office.php | 1 |
| 34 | mail.ebsu.edu.ng/supp_payment.php | 1 |
| 35 | orphanproject.ebsu.edu.ng/ | 1 |
| 36 | portal.ebsu.edu.ng/index.html | 1 |
| 37 | services.ebsu.edu.ng/ | 1 |
| 38 | services.ebsu.edu.ng/clearance | 1 |
| 39 | spgs.ebsu.edu.ng/ | 1 |
| 40 | spgs.ebsu.edu.ng/admissionreq.php | 2 |
| 41 | spgs.ebsu.edu.ng/deanspgs.php | 1 |
| 42 | spgs.ebsu.edu.ng/studentidcard.php | 1 |

The following information was not published on the official website when the knowledge base was compiled. The chatbot refers students to the office named until the information is added.

Table: Information to be supplied by the university {#tab:missing-information}
| Topic | What is missing | Office to ask |
|---|---|---|
| School fees | Current tuition and school fee amounts by faculty and level. The site has a "Schedule of Fees" link but no amounts were retrievable. The entry "How much is EBSU school fees?" says so and should be updated. | Bursary Unit |
| Acceptance fee | An amount newer than the 2022/2023 table (N50,050 / N30,050). | Bursary Unit |
| Hostels | Availability, how to apply, fees, rules. Only a menu link "International Students Hostel" exists. | Student Affairs |
| Course registration | Steps, deadlines, late registration, who to see. | Registry / Faculty Officers |
| Exams | Undergraduate exam regulations, malpractice rules, grading scale and degree classes, exam timetable. | Registry (Exams and Records) |
| Academic calendar | 2025/2026 or 2026/2027 dates (resumption, exams, holidays). The calendar page shows 2023/2024. | Academic Planning |
| ID card | Undergraduate ID card procedure and fee (only the PG process is published). | Student Affairs / ICT |
| Transcript and verification fees | Amounts (the processes are covered). | Records Unit, ICT Director |
| Convocation | Dates, graduand lists. | Registry |
| UTME subjects | Subject combinations for Medicine, Law, Nursing, Mass Communication, Accountancy, engineering and most arts courses (only some science departments publish them). | Admissions Office |
| Cut-off marks | Separate 2026/2027 figures for Pharmacy, Mechanical Engineering, Agricultural Engineering, Radiography, Public Health (none were published). | Admissions Office |
| Office contacts | Email or phone for the Bursary, Student Affairs and the health centre. Until added, the bot shows the Registrar's general contact. | Each office |
| Officers | Names of the Chancellor, Pro-Chancellor, Bursar and Dean of Student Affairs. | Registry |
| Campuses | Which faculties sit on which campus (Main, CAS, Ishieke). | Registry |
| Student life | SUG, clubs, sports, Wi-Fi and student email, NYSC mobilisation, undergraduate scholarships. | Student Affairs / ICT |

The following answers are in the knowledge base but should be confirmed with the office concerned before the system is used publicly.

Table: Answers to verify {#tab:answers-to-verify}
| Answer | Why it should be checked | Source |
|---|---|---|
| Acceptance fee | The same page also mentions "N30,000" in one step, and the table is for 2022/2023. The answer tells students to confirm with the Bursary. | ebsu.edu.ng/admission-procedures |
| Campus security and health numbers | The Health and Safety page lists 08037550845 and 08064087963, which are the same as the ICT support lines, so they may be placeholders. | ebsu.edu.ng/health-and-safety |
| Deputy Vice-Chancellor (Administration) | The main site says Prof. Michael Ajanwachukwu (about March 2025); an older copy of the site says Prof. Happiness Oselebe. | ebsu.edu.ng/ebsu-dvc-admin |
| Registrar | Ugochinyere Mba Uka on the Registrar page (about July 2025). A 2023 memo was signed by Jeremiah Nwamgbo. | ebsu.edu.ng/registrar |
| School fees in two instalments | Announced in August 2023 for 2023/2024; no later confirmation was found. | mail.ebsu.edu.ng/feepayment.php |
| PG email | The 2026/2027 notice uses spgs@ebsu.edu.ng; the SPGS site uses spgsebsu@ebsu.edu.ng. Both are shown. | spgs.ebsu.edu.ng |
| Founding year | The services site shows 1999; the history page says the law (No. 7 of 1999) was signed on 14 January 2000. The answer gives both facts. | ebsu.edu.ng/about-ebsu |
| Computer Science requirements, Direct Entry starting level | Read from a search summary of the department page rather than page text. | ebsu.edu.ng/department-of-computer-science |
| Checking results ("Sessional Result" link) | Read from a search summary of the portal page. | portal.ebsu.edu.ng |
| Post-UTME dates, merit list, supplementary | These are 2026/2027 or 2025/2026 notices. When a new session's notice appears, update the answers. | ebsu.edu.ng |
# APPENDIX C | SAMPLE OF THE LANGUAGE RULES {#app:rules}

The full table has 307 rules (61 pidgin, 137 abbreviation, 36 spelling, 73 synonym) and is in database/seed/language-rules.json and the language_rules table. An empty standard form means the phrase is ignored.

Table: Sample of the language rules {#tab:rules-sample}
| Student types | Standard form | Kind |
|---|---|---|
| wetin | what | pidgin |
| watin | what | pidgin |
| wetin be | what | pidgin |
| watin be | what | pidgin |
| how far | hello | pidgin |
| how una dey | hello | pidgin |
| how you dey | hello | pidgin |
| how u dey | hello | pidgin |
| kedu | hello | pidgin |
| nno | hello | pidgin |
| good day | hello | pidgin |
| abeg | please | pidgin |
| biko | please | pidgin |
| how much | cost | pidgin |
| how much be | cost | pidgin |
| na how much | cost | pidgin |
| how much e be | cost | pidgin |
| how much e cost | cost | pidgin |
| wen | date | pidgin |
| which time | date | pidgin |
| sch fees | schoolfee | abbreviation |
| sch fee | schoolfee | abbreviation |
| skul fees | schoolfee | abbreviation |
| skul fee | schoolfee | abbreviation |
| skool fees | schoolfee | abbreviation |
| school fees | schoolfee | abbreviation |
| school fee | schoolfee | abbreviation |
| tuition | schoolfee | abbreviation |
| tuition fee | schoolfee | abbreviation |
| tuition fees | schoolfee | abbreviation |
| schfees | schoolfee | abbreviation |
| schoolfees | schoolfee | abbreviation |
| sch | school | abbreviation |
| skul | school | abbreviation |
| skool | school | abbreviation |
| post utme | postutme | abbreviation |
| putme | postutme | abbreviation |
| pume | postutme | abbreviation |
| post ume | postutme | abbreviation |
| postume | postutme | abbreviation |
| admision | admission | spelling |
| admisson | admission | spelling |
| addmission | admission | spelling |
| admissions | admission | spelling |
| admitted | admission | spelling |
| admit | admission | spelling |
| admited | admission | spelling |
| hostels | hostel | spelling |
| hostle | hostel | spelling |
| accommodation | hostel | spelling |
| accomodation | hostel | spelling |
| acommodation | hostel | spelling |
| fee | cost | synonym |
| fees | cost | synonym |
| charge | cost | synonym |
| charges | cost | synonym |
| price | cost | synonym |
| amount | cost | synonym |
| levy | cost | synonym |
| how much is | cost | synonym |
| payment | pay | synonym |
| payments | pay | synonym |
| paying | pay | synonym |
| paid | pay | synonym |
# APPENDIX D | SELECTED SOURCE CODE {#app:code}

The complete source code is in the project folder. The two files below form the core of the matching engine: matcher.ts holds the language rules, typo correction, the TF-IDF index, the scoring and the decision rule (@sec:algorithm), and fuzzy.ts holds the edit distance, the typo allowance and the character-trigram similarity.

## src/lib/nlp/matcher.ts

{{code src/lib/nlp/matcher.ts}}

## src/lib/nlp/fuzzy.ts

{{code src/lib/nlp/fuzzy.ts}}

# APPENDIX E | STUDENT FEEDBACK FORM {#app:feedback-form}

The form below is also provided as a separate one-page document (docs/student-feedback-form.docx) for printing. Items 1 to 10 are the System Usability Scale (Brooke, 1996); items 11 to 14 measure perceived usefulness and ease of use from the Technology Acceptance Model (Davis, 1989).

#### Part A: Tasks

1. Ask how much the Post-UTME form costs, in your own words.

2. Ask a question about your own department or faculty.

3. Ask something you really want to know about EBSU, in English or Pidgin.

#### Part B: Rate each statement (1 = strongly disagree, 5 = strongly agree)

Table: Statements rated by each student {#tab:feedback-items widths=6,64,6,6,6,6,6 size=10 align=c,l,c,c,c,c,c}
| # | Statement | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 1 | I think that I would like to use this chatbot frequently. |  |  |  |  |  |
| 2 | I found the chatbot unnecessarily complex. |  |  |  |  |  |
| 3 | I thought the chatbot was easy to use. |  |  |  |  |  |
| 4 | I think that I would need the support of a technical person to be able to use this chatbot. |  |  |  |  |  |
| 5 | I found the various functions in this chatbot were well integrated. |  |  |  |  |  |
| 6 | I thought there was too much inconsistency in this chatbot. |  |  |  |  |  |
| 7 | I would imagine that most people would learn to use this chatbot very quickly. |  |  |  |  |  |
| 8 | I found the chatbot very cumbersome to use. |  |  |  |  |  |
| 9 | I felt very confident using the chatbot. |  |  |  |  |  |
| 10 | I needed to learn a lot of things before I could get going with this chatbot. |  |  |  |  |  |
| 11 | Using the chatbot would help me get information about EBSU more quickly. |  |  |  |  |  |
| 12 | The answers the chatbot gave me were useful. |  |  |  |  |  |
| 13 | It was easy to ask the chatbot a question in my own words. |  |  |  |  |  |
| 14 | The chatbot understood me even when I used Pidgin, short forms or made spelling mistakes. |  |  |  |  |  |

#### Part C: Your comments

1. What did you ask that the chatbot could not answer?

2. What would you change or add?

# APPENDIX F | DEVELOPMENT SET RESULTS {#app:dev-results}

These 30 questions were used to tune the matcher and choose the thresholds (@sec:threshold). They are separate from the 30 test questions in @tab:test-results.

Table: Results on the development set {#tab:dev-results}
| # | Question | Style | Bot result | Score | Outcome |
|---|---|---|---|---|---|
| 1 | how much be the screening form | pidgin | How much is the EBSU Post-UTME form? | 1.00 | correct answer |
| 2 | cut off for medicine 2026/2027 | short forms | What is the cut-off mark for Medicine and Surgery? | 0.97 | correct answer |
| 3 | law jamb cut off | short forms | What is the cut-off mark for Law? | 0.82 | correct answer |
| 4 | what is ebsu cutoff | short forms | What is the EBSU cut-off mark? | 1.00 | correct answer |
| 5 | how i fit print my admission letter | pidgin | How do I accept my admission and print my admission letter? | 1.00 | correct answer |
| 6 | documents needed for documentation | formal | What documents do I need for documentation at the Admission Unit? | 0.81 | correct answer |
| 7 | check result on portal | short forms | How do I check my EBSU result? | 0.83 | correct answer |
| 8 | my transcript fit go my papa house? | pidgin | Where can my transcript be sent? | 0.60 | correct answer |
| 9 | requirements for phd admission | formal | What are the requirements for a PhD at EBSU? | 0.86 | correct answer |
| 10 | pg school email address | short forms | How do I contact the EBSU School of Postgraduate Studies? | 1.00 | correct answer |
| 11 | ebsu contact number | short forms | What are EBSU's contact email and phone number? | 0.70 | correct answer |
| 12 | how many faculties are in ebsu | formal | What faculties does EBSU have? | 1.00 | correct answer |
| 13 | where is the e library | formal | Does EBSU have an e-library? | 1.00 | correct answer |
| 14 | what is the vision of ebsu | formal | What is the vision and mission of EBSU? | 1.00 | correct answer |
| 15 | who is ebsu registrar | formal | Who is the Registrar of EBSU? | 1.00 | correct answer |
| 16 | do they have jupeb | short forms | Does EBSU run a JUPEB programme? | 0.77 | correct answer |
| 17 | can i study part time while working | formal | Does EBSU have a part-time programme for workers? | 0.76 | correct answer |
| 18 | post utme closing date | short forms | When does the EBSU Post-UTME application open and close? | 1.00 | correct answer |
| 19 | can i apply if i am still waiting for my waec result | formal | Who can apply for the EBSU Post-UTME? | 0.90 | correct answer |
| 20 | o level credits needed for science | short forms | How many O'level credits do I need for admission into a science course? | 0.82 | correct answer |
| 21 | what subjects for computer science jamb | short forms | What are the admission requirements for Computer Science? | 0.98 | correct answer |
| 22 | engineering cut off marks | short forms | What is the cut-off mark for Engineering courses? | 1.00 | correct answer |
| 23 | accountancy cut off | short forms | What is the cut-off mark for Accountancy and Management Sciences courses? | 0.97 | correct answer |
| 24 | how to verify certificate | short forms | How do I verify an EBSU certificate or result? | 0.87 | correct answer |
| 25 | hi there | small talk | Hello | 1.00 | correct answer |
| 26 | thanks so much | small talk | Thank you | 1.00 | correct answer |
| 27 | what is the weather today | out of scope | (fallback) | 0.03 | correct fallback |
| 28 | how much is a plate of rice in the cafeteria | out of scope | (fallback) | 0.24 | correct fallback |
| 29 | are there sports facilities | out of scope | (suggestions) | 0.44 | correct fallback |
| 30 | hostel | out of scope | (fallback) | 0.03 | correct fallback |