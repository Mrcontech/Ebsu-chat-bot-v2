# CHAPTER THREE | SYSTEM ANALYSIS AND METHODOLOGY {#ch:analysis}

## Research Methodology {#sec:methodology}

The system was developed with the **incremental prototyping** model, and it was analysed and designed with the object-oriented analysis and design method (OOADM), using diagrams from the Unified Modelling Language (UML) together with data flow diagrams. In incremental development a system is built as a series of versions, each adding working functionality that can be tested and shown to users before the next version is started (Sommerville, 2016; Pressman & Maxim, 2020). This model suited the project for three reasons. First, the exact questions students ask were not known at the start, so the knowledge base and the language rules had to grow as the matcher was tested. Second, the matching engine needed repeated tuning against a set of test questions, which is easier when each increment is small. Third, every increment produced something that could be demonstrated, which reduced the risk of reaching the end of the project with an unfinished system.

@tab:increments lists the increments in the order they were built.

Table: Development increments {#tab:increments}
| Increment | What was built | How it was checked |
|---|---|---|
| 1. Knowledge base | Facts collected from official EBSU pages; database schema; seed data with a source link for every answer | Every answer traced back to its source page; the database imported into MariaDB |
| 2. Matching engine | Text cleaning, typo correction, language rules, stopwords, stemming, TF-IDF cosine and trigram scoring, thresholds | 22 automated unit tests; 30 development questions |
| 3. Student interface | Chat page with suggested questions, answers with sources, “Did you mean” suggestions, fallback with office contact, match details | Browser tests on desktop and phone screen sizes |
| 4. Administration | Login, knowledge base editor, unanswered questions, chat logs, test bench, offices and settings | End-to-end browser tests of each admin task |
| 5. Evaluation | Accuracy test on 30 held-out questions; threshold sweep; response-time measurement | Results in @ch:testing |
## Methods of Data Collection {#sec:data-collection}

Data for the study came from four sources: the university's own published documents, the way students write their questions, interviews and a questionnaire, and a set of test questions written to measure the finished system.

### Official University Documents {#sec:official-documents}

The main source of data was the university's own published information. Facts about admission, Post-UTME screening, cut-off marks, fees and payments, the student portal, faculties and departments, results, transcripts, certificate verification, postgraduate study, the library and office contacts were collected from **42 official EBSU web pages** on seven sites: ebsu.edu.ng and the subdomains portal.ebsu.edu.ng, iportal.ebsu.edu.ng, spgs.ebsu.edu.ng, services.ebsu.edu.ng, mail.ebsu.edu.ng and orphanproject.ebsu.edu.ng. The compilation was carried out on 9 and 10 October 2026. Because the official website could not be opened directly from the development computer, the pages were read through a search engine restricted to the ebsu.edu.ng domain. A rule was applied throughout: a fact entered the knowledge base only if it appeared on an official EBSU page, and the address of that page is stored with the answer and shown to the student. Facts that were not published, such as current school fee amounts, hostel allocation and course registration steps, were not guessed; they are listed in @app:sources for the responsible offices to supply.
### Student Language {#sec:student-language}

To understand questions written the way students write, a table of **307 language rules** was compiled: 61 Nigerian Pidgin expressions (for example “wetin be” for “what is” and “how much e be” for “how much”), 137 abbreviations and campus short forms (“putme”, “sch fees”, “pg”, “o level”), 36 common misspellings (“admision”, “trancript”) and 73 synonyms that map different words for the same idea to one form (“fee” and “how much” both become “cost”). [TO FILL: if you collected real questions from students, for example through a WhatsApp poll or a short questionnaire, describe how many you collected and how they were used to extend the rules.]
### Interviews and Questionnaire {#sec:interviews}

[TO FILL: describe any interviews you held with staff of the Admissions Office, the Registry (Exams and Records), the Bursary, Student Affairs or the ICT and Research Centre, and any questionnaire given to students about how they get information today. Give the number of people, the dates and the main findings. If none were held, delete this subsection and renumber.]
### Test Questions {#sec:test-questions}

Sixty questions were written to measure how well the matcher works. They cover the five styles in which students ask questions: formal English, Nigerian Pidgin, short forms, questions with typing errors, and questions that are outside the scope of the knowledge base. The questions were divided into two sets of 30. The **development set** was used while the matcher and the thresholds were being tuned. The **test set** was kept aside and used only for the final measurement reported in @ch:testing, so that the reported accuracy is not inflated by tuning.
## Analysis of the Existing System {#sec:existing}

### Description of the Existing System

EBSU has no single service that answers student enquiries. A student who needs information has to find it on the university's websites or ask a member of staff. During data collection, admission and Post-UTME notices were found on the main website (ebsu.edu.ng); admission applications, the student portal and transcript applications on iportal.ebsu.edu.ng; results on portal.ebsu.edu.ng; postgraduate admission requirements on spgs.ebsu.edu.ng; online clearance on services.ebsu.edu.ng; and fee instalment and supplementary payment notices on an older site, mail.ebsu.edu.ng. Each of these sites was built for its own purpose, and none of them answers a question: they publish notices and provide services, and the student must find the right notice and interpret it.

When the student cannot find or understand the information, the alternative is to visit or telephone the responsible office during office hours, or to ask other students, whose answers may be wrong or out of date. In either case nothing records what was asked, so the university does not learn which information is missing or hard to find. [TO FILL: add what your interviews or questionnaire showed, for example the offices students visit most often and how long they wait.]

### Components of the Existing System and their Relationships

The existing system is not one computer program but a set of separate channels that the student has to combine. @fig:existing-structure shows its parts and how they relate, and @tab:existing-components describes each part.

![Components of the existing system and how they relate](docs/diagrams/existing-structure.png){#fig:existing-structure}

Table: Components of the existing system {#tab:existing-components widths=20,42,38}
| Component | Description | Relationship with other components |
|---|---|---|
| Students and applicants | Prospective, current and former students who need information about admission, fees, the portal, results, transcripts and postgraduate study | Start every enquiry; use all the other components, one after another, until they find an answer |
| Web search engine | A general search tool used to find EBSU pages | Points the student to pages on the main website and the portals, but cannot tell a current notice from an old one |
| Main website (ebsu.edu.ng) | News and notices, admission procedures, faculties and departments, and contact details | Links to the portals; carries notices published by the offices |
| Portals and subdomains | iportal (admission application, student portal, transcripts), portal (results), services (online clearance), spgs (postgraduate admission) and mail, an older site with fee notices | Each runs separately; information about one task may be spread over more than one site |
| University offices | Admission Unit, Registry and Records Unit, Bursary Unit, Office of Student Affairs, ICT and Research Centre, School of Postgraduate Studies | Answer students who visit, telephone or email during office hours; publish notices on the website; keep no shared record of the questions they answer |
| Other students | Friends, classmates and senior students | An informal channel; their answers are not checked and may be out of date |

### Flow of Information in the Existing System

@fig:existing-flow traces a typical enquiry. The student searches the web or opens the main website and must guess which of the sites holds the answer. If a notice is found and understood, the student must still judge whether it applies to the current session. If the notice cannot be found, cannot be understood or may be out of date, the student visits or telephones the office, where a member of staff answers the same question that other students have already asked, or the student asks other students instead. At no point is the question recorded.

![How a student obtains information in the existing system](docs/diagrams/existing.png){#fig:existing-flow}

### Input, Process and Output of the Existing System

@tab:existing-ipo summarises the existing system in terms of its inputs, processing, outputs and storage.

Table: Input, process and output of the existing system {#tab:existing-ipo widths=18,82}
| Element | Existing system |
|---|---|
| Input | The student's question, typed as search words into a search engine or a site, or asked in person, by telephone or by email at an office |
| Process | The student searches and browses several sites, reads notices written for many audiences and judges whether they are current; when this fails, a member of staff answers the question by hand |
| Output | A notice or portal page that the student must interpret, or a spoken or written answer from staff; sometimes no answer at all |
| Storage | Notices on the websites; no record of the questions students ask or of the answers they receive |
| Feedback | None: the university cannot see which information students look for and do not find |

### Advantages of the Existing System {#sec:existing-advantages}

The existing arrangement has real strengths, and the proposed system is designed to keep them rather than replace them:

1. **Authoritative information.** Notices are published by the offices responsible for them, so a notice on the official website carries the authority of the university.

2. **Human judgement.** A member of staff can deal with unusual, sensitive or personal cases, such as a problem with a student's own record, which a public information service cannot.

3. **Online services already exist.** Admission applications, the student portal, results, transcript applications and clearance are already available online on the university's portals.

4. **No additional cost.** The arrangement uses the existing websites and staff and needs no new software or equipment.

### Disadvantages of the Existing System {#sec:existing-disadvantages}

1. **Scattered information.** Answers are spread over at least seven websites and subdomains. A student has to know where to look before the answer can be found.

2. **Outdated or conflicting notices.** Some pages describe earlier sessions. For example, the academic calendar page showed the 2023/2024 session, and the acceptance fee table on the admission procedures page was for 2022/2023 while the same page mentioned a different amount.

3. **Search depends on exact wording.** Website search and browsing do not connect a question written in Nigerian Pidgin, in short forms or with spelling errors (“how much be putme form”, “admision”) to the notice that answers it.

4. **Limited availability.** Offices can only be reached during working hours, and a student who is not on campus must telephone or travel.

5. **Repeated work for staff.** The same routine questions are answered again and again, in person and by telephone, which takes staff time away from other work.

6. **No feedback loop.** Questions that the published information does not answer are not recorded, so the gaps in the information are never seen and never closed.

7. **Unchecked answers from peers.** Students who turn to other students may receive answers that are wrong or belong to an earlier session.

## Analysis of the Proposed System {#sec:proposed}

### Description of the Proposed System

The proposed system, the EBSU Enquiry Bot, is a web-based chatbot that answers student enquiries from a single knowledge base built from official EBSU sources. The student opens one page, sees suggested questions, and types a question in their own words. The system cleans the message, corrects typing errors, translates Pidgin and short forms, and compares the result with every stored phrasing of every question. If the best match is good enough, it replies with the stored answer, a link to the official page the answer came from, and the office responsible. If the match is uncertain, it offers the closest questions. If nothing matches, it says honestly that it does not have the answer yet, names the office to contact, and saves the question. Administrators log in to maintain the knowledge base and turn saved questions into new answers. The system does not replace the university's websites, portals or offices: it sits in front of them as a first point of contact and directs students to them.

### Components of the Proposed System and their Relationships

@fig:proposed-structure is a high-level model of the proposed system. The left column shows the student's side, the middle column the stored data and the right column the administrator's side. @tab:proposed-components describes each component and its relationships. The same components appear in more technical form in the architecture and module design of @ch:design (@sec:architecture and @sec:modules).

![High-level model of the proposed system](docs/diagrams/proposed-structure.png){#fig:proposed-structure}

Table: Components of the proposed system {#tab:proposed-components widths=20,42,38}
| Component | Role | Relationship with other components |
|---|---|---|
| Student | Asks questions in English, Nigerian Pidgin or short forms | Uses the chat interface only; needs no account |
| Chat interface | Web page with a text box, suggested questions, answer cards with source links, the “How I matched this” panel and rating buttons | Sends each message to the enquiry processor and shows the reply |
| Enquiry processor | Cleans the message, corrects typing errors, applies the language rules, removes stopwords, reduces words to their roots, scores the message against every stored phrasing and decides between answering, suggesting and falling back | Reads the language rules and the knowledge base; passes its result to the reply composer |
| Reply composer | Builds the reply: the stored answer with its source and office, up to three suggested questions, or a fallback | Records every message in the chat logs, saves questions it could not answer and asks office routing for the right office |
| Office routing | Chooses the office to name in a fallback from the topic words in the message, for example “transcript” to the Records Unit | Reads the office details stored with the knowledge base |
| Knowledge base | Questions, answers, alternative phrasings, topics, offices and the official source of every answer | Searched by the enquiry processor; maintained through the administration panel |
| Language rules | Pidgin expressions, abbreviations, misspellings and synonyms with their standard forms | Applied by the enquiry processor to messages and to stored phrasings |
| Chat logs and ratings | Every message with its outcome, score and the student's rating | Written by the reply composer; read by the dashboard and the chat log page |
| Unanswered questions | Questions the system could not answer, grouped and counted | Written by the reply composer; reviewed by the administrator, who turns them into new answers or phrasings |
| Administrator | Compiles answers from official EBSU pages and maintains the system | Signs in through access control and works in the administration panel |
| Administration panel | Dashboard, knowledge base editor, unanswered questions, chat logs, test bench, offices and settings | Reads and updates the data stores; every page is protected by access control |
| Access control | Login with hashed passwords, sessions that expire, lockout after repeated failures | Checks every administration page and action |

### Use Case Model {#sec:use-cases}

The system has two actors (@fig:usecase). The **student** asks questions in their own words, views answers with their sources, picks suggested questions, opens the match details, rates answers and views office contacts. The **administrator** logs in and out, maintains questions and answers, reviews unanswered questions and links them to existing answers, views the dashboard and chat logs, runs the test bench and updates offices, thresholds and the password. Every administrator use case requires the administrator to be logged in. @tab:usecases describes each use case.

![Use case diagram of the proposed system](docs/diagrams/usecase.png){#fig:usecase}

Table: Use case descriptions {#tab:usecases widths=26,14,60}
| Use case | Actor | Description |
|---|---|---|
| Ask a question in own words | Student | Types a question of up to 500 characters; includes viewing the answer with its source |
| View answer with source | Student | Reads the stored answer, follows the link to the official page and sees the office responsible |
| Pick a suggested question | Student | Selects one of the questions listed by topic instead of typing |
| See how the answer was matched | Student | Opens the “How I matched this” panel with each processing step and the scores of the closest questions |
| Rate an answer | Student | Marks an answer as helpful or not helpful |
| View offices and contacts | Student | Opens the list of university offices with what they handle and their published contacts |
| Log in / log out | Administrator | Signs in with a username and password; the session ends after eight hours or on logout |
| Add, edit, delete questions and answers | Administrator | Maintains an entry: main question, other phrasings, answer, topic, office, source and visibility |
| Review unanswered questions | Administrator | Sees questions the bot could not answer, with how often each was asked and the closest stored question |
| Link a question as another phrasing | Administrator | Adds an unanswered question to an existing answer with one click (extends the review use case) |
| View chat logs and dashboard | Administrator | Sees usage figures, outcomes, scores and ratings |
| Run the test bench | Administrator | Runs the held-out test questions through the live matcher and sees the accuracy |
| Update offices, thresholds, password | Administrator | Corrects office contacts, changes the two matching thresholds and changes the password |

### Context Diagram {#sec:context}

The context diagram (@fig:context-dfd) shows the proposed system as a single process and the data that crosses its boundary. Students send question text and ratings and receive answers with their sources, suggestions or an office contact. Administrators send login details, new or edited answers, thresholds and office details, and receive the dashboard, the list of unanswered questions, chat logs and test results. The processes inside the system are shown in the level 1 data flow diagram in @ch:design (@fig:dfd1).

![Context diagram (level 0 data flow diagram) of the proposed system](docs/diagrams/dfd0.png){#fig:context-dfd}

### Input, Process and Output of the Proposed System

@tab:proposed-ipo summarises the proposed system in the same terms as the existing system in @tab:existing-ipo, so that the two can be compared directly.

Table: Input, process and output of the proposed system {#tab:proposed-ipo widths=18,82}
| Element | Proposed system |
|---|---|
| Input | The student's question typed in their own words (or a suggested question selected), and an optional rating; for the administrator, login details, answers, phrasings, office details and thresholds |
| Process | Cleaning, typo correction, language rules, stopword removal, stemming, TF-IDF and trigram scoring against every stored phrasing, and a decision with two thresholds; office routing for fallbacks |
| Output | One focused answer with its official source and office, up to three suggested questions, or an honest fallback that names the office to contact; for the administrator, the dashboard, unanswered questions, chat logs and test results |
| Storage | MySQL database: knowledge base, language rules, offices, chat logs, unanswered questions, administrator accounts, settings and test questions |
| Feedback | Unanswered questions are grouped and counted for the administrator, who turns them into new answers or phrasings |

### Advantages of the Proposed System {#sec:proposed-advantages}

1. **One point of contact** for information that is otherwise spread across several sites, available at any time of day.

2. **Natural language input.** Students can ask in their own words, including Nigerian Pidgin, abbreviations and misspellings.

3. **Traceable answers.** Every answer shows the official page it came from, so a student can check it, and every answer can be traced to its source by the administrator.

4. **Honest fallback.** The system does not guess. When it is not confident it says so, offers the closest questions or names the office to contact.

5. **A feedback loop.** Unanswered questions are grouped and counted for the administrator, so the knowledge base improves with use, and the university learns what students need.

6. **Transparency.** The “How I matched this” panel shows how each answer was chosen, which makes the system easy to explain, test and trust.

7. **Measurable performance.** Messages, outcomes and ratings are logged, and the test bench recalculates the accuracy whenever the knowledge base changes.

8. **No running cost and no internet requirement.** The system runs on one computer with free software and calls no paid cloud service.

9. **Less repeated work for staff**, because routine questions are answered by the system and staff are contacted only when they are needed.

### Disadvantages of the Proposed System {#sec:proposed-disadvantages}

1. **Limited to what is stored.** A retrieval-based system can only give answers that have been written in advance. A question outside the knowledge base receives a fallback, not an answer.

2. **Needs regular updating.** Fees, dates and procedures change every session. If the administrator does not update the knowledge base, the answers become out of date.

3. **No personal information.** The system answers general questions only. It cannot tell a student their own result or registration status.

4. **No memory of the conversation.** Each message is matched on its own, so a follow-up such as “and for Law?” is not understood in the light of the previous question.

5. **Word-based matching.** A question that shares no words with any stored phrasing, even after the language rules are applied, may fall back although an answer exists. More phrasings and rules reduce this over time.

6. **Language coverage.** The rules cover English, Nigerian Pidgin and common short forms; Igbo and voice input are not supported.

7. **Single computer.** When the computer that runs the system or its database is switched off, the service is unavailable. Hosting on a university server is needed for campus-wide use.

### Comparison of the Existing and Proposed Systems {#sec:comparison}

@tab:comparison compares the existing and the proposed systems point by point, drawing together the analysis of this chapter.

Table: Comparison of the existing and proposed systems {#tab:comparison widths=20,40,40}
| Aspect | Existing system | Proposed system |
|---|---|---|
| Where to ask | Several websites and offices | One chat page |
| Availability | Websites at any time; offices during working hours only | At any time, on a phone or computer |
| How to ask | Exact search words, or in person | Own words, including Pidgin, short forms and misspellings |
| What the student receives | A notice or page to interpret | One focused answer with its official source and office |
| When there is no answer | The search fails silently, or the student must visit an office | Honest fallback naming the office to contact; the question is saved |
| Currency of information | Old and new notices side by side | One answer per question, updated by the administrator |
| Record of enquiries | None | Every message, outcome and rating is logged |
| Learning from gaps | None | Unanswered questions are grouped and counted for the administrator |
| Workload of staff | Same questions answered repeatedly | Routine questions answered automatically |
| Personal or unusual cases | Handled by staff | Referred to staff |
| Cost | Existing websites and staff | Free software on one computer; staff time to keep answers current |

## Requirements Specification {#sec:requirements}

### Functional Requirements {#sec:functional}

Table: Functional requirements {#tab:functional}
| ID | Requirement |
|---|---|
| FR1 | A student can type a question of up to 500 characters in English, Nigerian Pidgin or common short forms. |
| FR2 | The chat page shows suggested questions that a student can select instead of typing. |
| FR3 | When the best match scores at or above the answer threshold, the system shows the stored answer, a link to its official source and the responsible office. |
| FR4 | When the best match scores between the suggestion threshold and the answer threshold, the system offers up to three closest questions. |
| FR5 | When no stored question is close enough, the system says that it does not have the answer, names the office to contact with its email or phone number, and saves the question. |
| FR6 | A student can open a panel that shows how the message was processed and scored. |
| FR7 | A student can rate an answer as helpful or not helpful. |
| FR8 | A student can view a page that lists the university offices and their contacts. |
| FR9 | An administrator must log in with a username and password before any administration page or action can be used. |
| FR10 | An administrator can add, edit, deactivate and delete question-and-answer pairs, each with alternative phrasings, a category, an office and a source. |
| FR11 | An administrator can see unanswered questions grouped and counted, answer one by writing a new entry, link it to an existing answer as another phrasing, or dismiss it. |
| FR12 | An administrator can view a dashboard of usage, the chat logs and the accuracy of the system on the test questions. |
| FR13 | An administrator can update office contacts, the matching thresholds and their own password. |
### Non-Functional Requirements {#sec:nonfunctional}

Table: Non-functional requirements {#tab:nonfunctional}
| ID | Quality | Requirement |
|---|---|---|
| NFR1 | Performance | A reply is returned in under one second on an ordinary laptop. |
| NFR2 | Offline operation | After installation, the system works without an internet connection. It calls no external service and loads no fonts or scripts from the internet. |
| NFR3 | Accuracy | At least 90 per cent of held-out test questions are handled correctly, and a wrong answer is never preferred to a fallback. |
| NFR4 | Usability | Plain language; works on phone and desktop screens; usable with the keyboard; text contrast of at least 4.5:1. |
| NFR5 | Security | Passwords stored only as hashes; sessions expire; repeated failed logins are locked out; database queries are parameterised. |
| NFR6 | Maintainability | Administrators update answers without programming, and the matcher picks up every change automatically. |
| NFR7 | Traceability | Every answer records the official source it came from. |
| NFR8 | Portability | Runs on Windows, macOS or Linux with Node.js and XAMPP, and starts with one command. |
## Feasibility of the Proposed System {#sec:feasibility}

**Technical feasibility.** The system uses well-established, freely available technologies: Node.js, Next.js and TypeScript for the program, and MySQL (MariaDB in XAMPP) for the database. It runs on an ordinary 64-bit computer with 4 GB of memory (@tab:requirements) and needs no special hardware, no graphics processor and no internet connection after installation. The matching methods are standard and well documented in the literature reviewed in @ch:literature. The system is therefore technically feasible.

**Economic feasibility.** All the software used is free and open source, and the system calls no paid service, so there is no licence fee and no running cost beyond the computer it runs on and the time of the person who keeps the answers up to date. Against this, staff answer fewer routine enquiries. The system is therefore economically feasible.

**Operational feasibility.** Students already use web pages on their phones, and the chat needs no account and no training: the student types a question as they would ask a person. Administrators maintain the answers through forms in plain language and need no programming. Because the existing channels are kept, the system can be introduced in stages (@sec:changeover). The system is therefore operationally feasible.
