# CHAPTER ONE | INTRODUCTION {#ch:intro}

## Background of the Study {#sec:background}

Universities answer the same questions every admission season and every semester. How much is the Post-UTME form? What is the cut-off mark for my course? How do I check my admission status, pay my acceptance fee, create my portal account or apply for my transcript? At Ebonyi State University, Abakaliki (EBSU), the answers to many of these questions are published, but they are spread across the main website (ebsu.edu.ng) and several portals and subdomains, among them portal.ebsu.edu.ng, iportal.ebsu.edu.ng, spgs.ebsu.edu.ng and services.ebsu.edu.ng. A student who needs one fact must know which page to open, read through notices written for many audiences, and judge whether the notice is still current.

Conversational agents, commonly called chatbots, offer a different way to reach the same information. A chatbot lets a person type a question in ordinary language and returns a direct answer (Adamopoulou & Moussiades, 2020). In education, chatbots have been used to answer administrative questions, support learning and reduce the load on staff (Okonkwo & Ade-Ibijola, 2021; Kuhail et al., 2023). In Nigeria, Adesina (2021) built iNOUN, a chatbot that answers academic enquiries for students of the National Open University of Nigeria, and reported good usability results.

Many chatbots depend on cloud services or on large language models. These need a constant internet connection, may cost money to run, and can produce fluent answers that are wrong and cannot be traced to a source. For a university information service an answer is only useful if it is correct and can be checked. A retrieval-based chatbot meets this need: it does not invent text, it selects an answer that a person has written and verified, and it can show where that answer came from (Abu Shawar & Atwell, 2007; Manning et al., 2008).

Students also write the way they speak. Nigerian students mix English with Nigerian Pidgin (“wetin be the putme fee?”), use short forms (“sch fees”, “PUTME”, “DE”) and make spelling errors. Switching between English and Pidgin is common in Nigerian online writing (Ndubuisi-Obi et al., 2019), and tools built for standard English misread Pidgin words (Oyewusi et al., 2020). A chatbot for EBSU students must therefore normalise this kind of language before it tries to match a question.

This project designs and implements such a system: a web-based chatbot that answers student enquiries about EBSU from a knowledge base built only from official university sources, understands Pidgin, abbreviations and misspellings, and refers students to the responsible office when it does not know the answer.
## Statement of the Problem {#sec:problem}

Getting a simple answer from EBSU's public information takes more effort than it should. The following problems were observed while the knowledge base for this project was being compiled from the university's official web pages:

1. **Information is scattered.** Admission, payment, portal, transcript and postgraduate information sit on at least seven different EBSU websites and subdomains. A student has to know where to look.

2. **Some information is out of date or inconsistent.** When this study was carried out, the homepage still announced that the 2026/2027 Post-UTME screening “has commenced” after the application window had closed; the acceptance fee table on the admission procedures page belongs to the 2022/2023 session and the same page mentions a different amount; and the academic calendar page showed the 2023/2024 session.

3. **Search depends on exact wording.** A page search does not connect “how much be putme form” with “Post-UTME fee”, or “admision” with “admission”.

4. **Unanswered questions leave no trace.** When a student cannot find an answer online, the university has no record of what was asked, so the same gap remains for the next student.

5. **Offices answer the same questions repeatedly**, in person or by phone, which takes staff time away from other work. [TO FILL: support this point with your interview or questionnaire results, for example how many students said they had to visit an office for routine information.]

These problems call for a single, always available point of contact that understands how students actually ask questions, answers only from verified sources, and records what it cannot answer so the gaps can be closed.
## Aim and Objectives of the Study {#sec:objectives}

The aim of this study is to design and implement a web-based, AI-powered chatbot that answers student enquiries about Ebonyi State University, Abakaliki, accurately and in natural language. The specific objectives are:

1. To collect frequently needed information about EBSU (admission, Post-UTME, fees, registration, faculties, results, transcripts, postgraduate studies and contacts) from official university sources and organise it as a question-and-answer knowledge base in MySQL.

2. To build a text normalisation module that handles Nigerian Pidgin, common abbreviations and spelling errors.

3. To implement a matching engine based on TF-IDF cosine similarity and fuzzy string matching, with a confidence threshold and a fallback that refers students to the responsible office.

4. To develop a web interface for students and an administration panel for maintaining the knowledge base and reviewing unanswered questions.

5. To evaluate the accuracy of the system on a labelled set of test questions and to gather feedback from users.
## Significance of the Study {#sec:significance}

The study is significant to the following groups:

- **Students** get answers at any time of day without travelling to an office. They can type in their own words, and every answer links to the official page it came from.

- **The university administration and staff** receive fewer repeated enquiries, gain a record of what students ask and what the published information lacks, and have one place to update common answers.

- **The Department of Computer Science and future researchers** gain a documented, reproducible example of retrieval-based natural language processing adapted to Nigerian student language, together with a labelled test set.

- **Other Nigerian institutions** can reuse the design with their own knowledge base, because the matching engine does not depend on a paid cloud service.
## Scope of the Study {#sec:scope}

The study covers undergraduate and postgraduate enquiries that can be answered from EBSU's public information: admission and Post-UTME screening, cut-off marks, acceptance and payment procedures, the student portal, faculties and departments, results, transcripts and certificate verification, postgraduate admission, the library and office contacts. Questions may be typed in English, Nigerian Pidgin or common short forms. The system is text-based and web-based, runs on a single computer with MySQL, and does not generate new text: every answer is written in advance and linked to its source. Questions in Igbo, voice input and personal records such as a student's own result are outside the scope of this work.
## Limitations of the Study {#sec:limitations}

- **Access to official information.** During compilation the official website could only be read through a search engine restricted to ebsu.edu.ng, so some facts were taken from search extracts of the pages rather than the full page text. These facts are listed for verification.

- **Missing information.** Several topics students ask about, such as current school fee amounts, hostels, course registration steps, examination rules and the academic calendar, were not published on the website and are not yet in the knowledge base. For these the chatbot refers students to the relevant office.

- **Currency.** The knowledge base reflects the 2025/2026 and 2026/2027 sessions and must be updated each session.

- **Method.** Retrieval-based matching cannot answer a question for which no answer has been stored, and the system does not remember earlier messages in a conversation.

- **Evaluation size.** The accuracy test used 30 held-out questions prepared by the developer. A larger evaluation with questions collected from students is recommended.

- [TO FILL: add any time or financial constraints you faced.]
## Organisation of the Work {#sec:organisation}

The report is arranged in six chapters. Chapter One introduces the study: its background, the problem, the aim and objectives, and the significance, scope and limitations of the work. Chapter Two reviews the literature. Its conceptual framework explains the ideas on which the system is built (chatbots, natural language processing, information retrieval, text normalisation, Nigerian Pidgin, similarity measures and confidence thresholds); its theoretical framework presents the Technology Acceptance Model and the vector space model; and its empirical review examines earlier studies and systems in order to identify the gap that this work fills. Chapter Three analyses the system and states the methodology: the development method, how data were collected, an analysis of the existing system and of the proposed system with diagrams of their parts and how they relate, their advantages and disadvantages, and the requirements of the new system. Chapter Four presents the design and implementation of the system: its architecture and modules, the matching algorithm, the input, output and database design, the security design, the tools used and the finished screens. Chapter Five reports the testing of the system and the results of its evaluation, and discusses them. Chapter Six summarises the work, lists what was achieved against each objective, draws conclusions and makes recommendations.

## Definition of Terms {#sec:terms}

- **Artificial intelligence (AI):** the study and design of computer systems that perform tasks normally associated with human intelligence, such as understanding language.

- **Chatbot:** a computer program that converses with users in natural language, usually by text.

- **Natural language processing (NLP):** the branch of AI concerned with processing and understanding human language.

- **Knowledge base:** the stored collection of questions and answers the chatbot can draw on.

- **Retrieval-based chatbot:** a chatbot that selects a stored answer instead of generating new text.

- **Normalisation:** converting text into a standard form, for example lower case without punctuation, with short forms expanded.

- **Tokenisation:** splitting text into individual words (tokens).

- **Stopword:** a very common word that carries little meaning for matching, such as “the”, “is” or the Pidgin “abeg”.

- **Stemming:** reducing a word to its root, so that “registering” and “registered” are treated alike.

- **TF-IDF:** term frequency multiplied by inverse document frequency; a weight that is high for words that occur in a question but are rare across the knowledge base.

- **Cosine similarity:** a measure of how closely two weighted word vectors point in the same direction, from 0 (nothing in common) to 1 (identical).

- **Edit distance:** the smallest number of single-letter insertions, deletions, substitutions or swaps that turn one word into another (Levenshtein, 1966).

- **Character trigram:** a sequence of three consecutive characters, used to compare strings in a way that tolerates spelling errors.

- **Confidence threshold:** the minimum similarity score at which the chatbot gives an answer.

- **Fallback:** the reply the chatbot gives when no stored question is similar enough; it names the office to contact.

- **Nigerian Pidgin:** an English-based creole widely spoken across Nigeria.

- **Code-switching:** mixing two languages, such as English and Pidgin, in one sentence or conversation.

- **Next.js:** a framework built on React for creating web applications in JavaScript or TypeScript.

- **MySQL / MariaDB:** relational database management systems; XAMPP ships MariaDB, which is compatible with MySQL.

The abbreviations used in this report are listed in @tab:abbreviations.

Table: Abbreviations used in this report {#tab:abbreviations}
| Abbreviation | Meaning |
|---|---|
| AI | Artificial Intelligence |
| AIML | Artificial Intelligence Markup Language |
| API | Application Programming Interface |
| CAPS | Central Admissions Processing System (JAMB) |
| DE | Direct Entry |
| DFD | Data Flow Diagram |
| EBSU | Ebonyi State University, Abakaliki |
| ERD | Entity Relationship Diagram |
| FAQ | Frequently Asked Questions |
| IDF | Inverse Document Frequency |
| IR | Information Retrieval |
| JAMB | Joint Admissions and Matriculation Board |
| NLP | Natural Language Processing |
| PG / SPGS | Postgraduate / School of Postgraduate Studies |
| SQL | Structured Query Language |
| SUS | System Usability Scale |
| TAM | Technology Acceptance Model |
| TF-IDF | Term Frequency x Inverse Document Frequency |
| UI | User Interface |
| UML | Unified Modelling Language |
| UTME | Unified Tertiary Matriculation Examination |