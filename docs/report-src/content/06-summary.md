# CHAPTER SIX | SUMMARY, CONCLUSION AND RECOMMENDATIONS {#ch:summary}

## Summary {#sec:summary}

This project set out to give students of Ebonyi State University, Abakaliki, a quick and reliable way to get answers to routine enquiries. Information about admission, Post-UTME screening, fees, the student portal, results, transcripts and postgraduate study is published, but it is spread over several university websites, some of it is out of date, and students often ask in Nigerian Pidgin, in short forms or with spelling errors that a website search does not handle.

The literature on chatbots, information retrieval and Nigerian Pidgin was reviewed, and a retrieval-based design was chosen because it can only give answers that a person has written and checked, each linked to its source. The system was developed incrementally. A knowledge base of 85 answers was compiled from 42 official EBSU web pages, together with 377 alternative phrasings and 307 language rules for Pidgin, abbreviations, misspellings and synonyms. The matching engine cleans each message, corrects typing errors with edit distance, applies the language rules, removes stopwords, reduces words to their roots with the Porter stemmer, and scores the message against every stored phrasing with TF-IDF cosine similarity and character-trigram similarity. Two thresholds decide whether the bot answers, suggests the closest questions or refers the student to the responsible office, and every question it cannot answer is saved for the administrator.

The system was implemented as a Next.js web application in TypeScript with a MySQL database, and it starts with one command on a computer running XAMPP, without an internet connection. On 30 held-out test questions it handled 29 correctly (96.7 per cent), with a precision of 100 per cent, a recall of 96.0 per cent and a median response time of a few milliseconds.
## Summary of Achievements {#sec:achievements}

Each objective stated in @sec:objectives is listed below, in the same words and order, with what was achieved.

1. **To collect frequently needed information about EBSU (admission, Post-UTME, fees, registration, faculties, results, transcripts, postgraduate studies and contacts) from official university sources and organise it as a question-and-answer knowledge base in MySQL.** Achieved. A knowledge base of 85 answers was compiled from 42 official EBSU web pages and stored in the MySQL database designed in @sec:database, each answer with the link to the page it came from and the office responsible. Information that the university does not publish, such as the current school fees, hostel allocation and the course registration steps, was not invented; it is listed in @app:sources for the responsible offices to supply.

2. **To build a text normalisation module that handles Nigerian Pidgin, common abbreviations and spelling errors.** Achieved. The module cleans each message, corrects typing errors with an edit-distance check and applies 307 language rules for Pidgin, abbreviations, misspellings and synonyms (@sec:algorithm). Every Pidgin question, every question with short forms and every question with typing errors in the test set was handled correctly (@tab:results-by-style).

3. **To implement a matching engine based on TF-IDF cosine similarity and fuzzy string matching, with a confidence threshold and a fallback that refers students to the responsible office.** Achieved. The engine combines TF-IDF cosine similarity on word roots with character-trigram similarity (@sec:formulas). Two thresholds decide between an answer, suggestions and a fallback that names the office to contact (@sec:decision). On the test set it gave no wrong answers and did not answer any out-of-scope question (@tab:measures).

4. **To develop a web interface for students and an administration panel for maintaining the knowledge base and reviewing unanswered questions.** Achieved. Students can ask questions in their own words, choose suggested questions, see the source of each answer, view how a message was matched and rate answers. Administrators can sign in, maintain the questions, answers and offices, answer or link unanswered questions, view the chat logs and measure accuracy on the test bench (@sec:input-design, @sec:output-design and @sec:finished).

5. **To evaluate the accuracy of the system on a labelled set of test questions and to gather feedback from users.** Partly achieved. The accuracy evaluation was completed: the system handled 29 of the 30 held-out test questions correctly (96.7 per cent), with a precision of 100 per cent and a recall of 96.0 per cent (@sec:evaluation). [TO FILL: the user feedback evaluation, once the forms in @app:feedback-form have been collected and scored, after which this objective can be reported as achieved.]

## Conclusion {#sec:conclusion}

This study set out to give the students of Ebonyi State University, Abakaliki, a reliable first point of contact for routine enquiries (@sec:problem). It concludes that a transparent, retrieval-based chatbot that understands how Nigerian students write can serve that purpose. By answering only from a knowledge base compiled from official pages, showing the source of every answer and declining when it is not sure, the system gave no wrong answers in testing, while its rules for Pidgin, short forms and spelling errors allowed it to understand questions that a website search would miss.

The usefulness of such a system depends less on the matching method than on the knowledge base: it can only be as complete and current as the information the university gives it. Because it records every question it cannot answer, the system also shows the university exactly which information students need and cannot find.

## Recommendations {#sec:recommendations}

The following recommendations are made to the university:

- **Adopt the system as a first point of contact** for student enquiries, starting with a pilot during the next admission exercise, and link it from the university website and the student portal.

- **Give each office responsibility for its own answers.** The Admission Unit, Registry, Bursary, Student Affairs and the ICT and Research Centre should each review their entries at the start of every session, when fees, dates and procedures change.

- **Publish the missing information.** Current school fee amounts, hostel allocation, course registration steps, examination regulations, the current academic calendar and contact details for the Bursary, Student Affairs and the health centre should be published on the website so that they can be added to the knowledge base.

- **Review the Unanswered page every week.** It is a direct list of what students need and cannot find.

- **Host the system on a university server** so that it is available to all students, with regular database backups.

To future researchers, it is recommended that the test set be extended with questions collected from real chat logs and that the language rules be checked and extended with students from different parts of the country.
## Contribution to Knowledge {#sec:contribution}

- A rule table of 307 entries that maps Nigerian Pidgin expressions, campus abbreviations and common misspellings to standard words, for use with student enquiries.

- A transparent, self-hosted retrieval pipeline that needs no paid cloud service and no internet connection, explains every match, and refers students to the responsible office when it is not confident.

- A knowledge base of EBSU enquiries in which every answer is tied to an official source, together with a documented list of the information the university does not yet publish.

- A labelled set of 60 EBSU enquiry questions in five styles, split into development and test sets, and measured results for the approach on that set.
## Suggestions for Further Work {#sec:further-work}

- **Igbo language support**, since many EBSU students speak Igbo, using a rule table first and, later, a translation model that runs locally.

- **Meaning-based matching** with sentence embeddings computed on the server, to match questions that share no words with the stored phrasings.

- **Conversation memory**, so that a follow-up such as “and for Law?” is understood in the context of the previous question.

- **Personal information through the portal**, such as a student's own registration status, behind the portal's login.

- **Other channels**, such as WhatsApp or Telegram, and voice input.

- **A language-rules editor** in the administration area; at present the rules are edited in phpMyAdmin.