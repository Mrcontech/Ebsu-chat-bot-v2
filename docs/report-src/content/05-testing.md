# CHAPTER FIVE | SYSTEM TESTING, RESULTS AND DISCUSSION {#ch:testing}

## Test Plan {#sec:test-plan}

The system was tested at four levels, each answering a different question about it (@tab:test-plan). Unit testing checks that each part of the matching engine does what it was designed to do. System testing checks every function of the finished system, from the side of the student and of the administrator, against the requirements in @sec:requirements. The performance evaluation measures how accurately and how quickly the chatbot handles questions it has never seen. The user acceptance evaluation measures whether students find the chatbot useful and easy to use. All the tests were run on the computer described in @tab:requirements.

Table: Test plan {#tab:test-plan widths=15,24,29,15,17 size=9.5}
| Level | Purpose | Method and data | Requirements | Pass criterion |
|---|---|---|---|---|
| Unit testing | Check each part of the matching engine on its own | 22 automated tests, run with npm test | FR3 to FR5, NFR3 | All tests pass |
| System testing | Check every function as a student and as an administrator | 24 test cases in a browser, on a desktop and a phone screen | FR1 to FR13, NFR2, NFR4 to NFR6 | Every case gives the expected result |
| Accuracy evaluation | Measure how well the chatbot handles questions it has not seen | 30 held-out test questions, run with npm run evaluate | NFR3 | At least 90% handled correctly, with no wrong answers |
| Response time | Measure how quickly a reply is returned | 300 timed requests, run with npm run benchmark | NFR1 | Median reply in under one second |
| User acceptance | Measure usefulness and ease of use | Feedback form with the System Usability Scale and Technology Acceptance Model items (@app:feedback-form) | NFR4 | Mean SUS score above 68, the average on the grading scale of Lewis and Sauro (2018) |

## Unit Testing {#sec:unit-testing}

The matching engine was tested with 22 automated unit tests written with the test runner built into Node.js (npm test). @tab:unit-tests groups them. All 22 tests pass.

Table: Unit tests of the matching engine {#tab:unit-tests}
| Group | What is checked | Tests | Result |
|---|---|---|---|
| Text cleaning | Lower case, accents, punctuation and tokens | 2 | Pass |
| Fuzzy matching | Edit distance with swapped letters, typo allowance by word length, trigram similarity | 3 | Pass |
| Matching questions | Plain English, Pidgin (including time words and meaning words), abbreviations, typos, out-of-scope fallback, guessed-only words, small talk mixed with real questions, greetings, empty messages, session years | 13 | Pass |
| Language rules data | No rule maps onto another rule's phrase; no duplicate phrases | 2 | Pass |
| Fallback routing | Each topic is sent to the right office | 1 | Pass |
| Development set | Accuracy of at least 90% with no wrong answers | 1 | Pass |
| Total |  | 22 | All pass |
## System Testing {#sec:system-testing}

System tests exercised every function through the browser, as a student and as an administrator, on a desktop screen (1440 × 900) and a phone screen (390 × 844). They were run with an automated browser and can be repeated by hand in a few minutes. @tab:system-tests lists the test cases with the requirements each one checks (@tab:functional and @tab:nonfunctional). All of them passed on the final version.

Table: System test cases {#tab:system-tests widths=7,30,36,14,13 size=9.5}
| ID | Test | Expected result | Requirements | Result |
|---|---|---|---|---|
| ST1 | Open the chat page | At least ten suggested questions are listed | FR2 | Pass |
| ST2 | Ask “wetin be the putme fee” | Answer N2,000.00 with a link to the official notice | FR1, FR3 | Pass |
| ST3 | Ask “how do i chek my admision status” | Answer about the Check Admission Status page | FR1, FR3 | Pass |
| ST4 | Open “How I matched this” | Steps and the table of closest stored questions are shown | FR6 | Pass |
| ST5 | Ask about hostel accommodation fees | “I don't have that answer yet” with the office to contact | FR5 | Pass |
| ST6 | Type only “transcrpt” | “Did you mean” with transcript questions, no direct answer | FR4 | Pass |
| ST7 | Rate an answer | The rating is saved and acknowledged | FR7 | Pass |
| ST8 | Ask about a portal problem in Pidgin | Answer with the ICT support email | FR1, FR3 | Pass |
| ST9 | Use the live matcher on “How it works” | Steps and scores are shown; nothing is logged | FR6 | Pass |
| ST10 | Open the contacts page | Registrar's email and the other offices are listed | FR8 | Pass |
| ST11 | Open /admin without logging in | Redirected to the login page | FR9 | Pass |
| ST12 | Log in with a wrong password | “That username and password do not match.” | FR9, NFR5 | Pass |
| ST13 | Log in correctly | Dashboard is shown | FR9, FR12 | Pass |
| ST14 | Open the knowledge base | All 91 entries are listed (85 answers and 6 small-talk replies) | FR10 | Pass |
| ST15 | Open Unanswered after ST5 | The hostel question is listed with its office | FR11 | Pass |
| ST16 | Link an unanswered question as a phrasing, then ask it again | The bot now answers it directly | FR11, NFR6 | Pass |
| ST17 | Add a new answer, ask it, then delete it | Answered immediately; removed after deletion | FR10, NFR6 | Pass |
| ST18 | Open chat logs and the test bench | Messages are listed; the 30 test questions run | FR12 | Pass |
| ST19 | Phone screen | No sideways scrolling; suggestions open from a button | NFR4 | Pass |
| ST20 | Watch the browser's network activity | No request leaves the computer; no errors in the console | NFR2 | Pass |
| ST21 | Change an office's telephone number | The new number appears on the contacts page | FR13 | Pass |
| ST22 | Save a suggestion threshold higher than the answer threshold | Refused with an explanation; the thresholds are unchanged | FR13 | Pass |
| ST23 | Change the administrator password, sign out and sign in again | Only the new password is accepted | FR13, NFR5 | Pass |
| ST24 | Enter a wrong password five times, then the right one | The right password is then refused with “Too many attempts. Wait five minutes and try again.” | NFR5 | Pass |

## Performance Evaluation {#sec:evaluation}

### Evaluation Procedure {#sec:procedure}

The accuracy of the chatbot was measured on the 30 held-out test questions described in @sec:test-questions, which were not used while the system was tuned. Of these, 25 are in scope (16 formal English, 4 Pidgin, 3 short forms and 2 with typing errors) and 5 are deliberately out of scope. An in-scope question is counted as correct when the bot answers it with the expected entry. An out-of-scope question is counted as correct when the bot does not give an answer, that is, when it falls back or only offers suggestions; in both cases the question is saved and an office is named. The evaluation is repeated with npm run evaluate, which writes the results to docs/results/.
### Results {#sec:results}

@tab:test-results gives the result for every test question. The bot handled **29 of the 30 questions correctly (96.7%)**. It answered 24 of the 25 in-scope questions with the right entry, gave no wrong answer, and did not answer any of the 5 out-of-scope questions.

Table: Results on the 30 held-out test questions {#tab:test-results}
| # | Test question | Style | Bot result | Score | Outcome |
|---|---|---|---|---|---|
| 1 | What is the amount for the EBSU post UTME form this year? | formal | How much is the EBSU Post-UTME form? | 0.73 | ✓ correct answer |
| 2 | wetin be the cut off mark for nursing for ebsu | pidgin | What is the cut-off mark for Nursing Science? | 0.97 | ✓ correct answer |
| 3 | how do i chek my admision status | typos | How do I check my EBSU admission status? | 1.00 | ✓ correct answer |
| 4 | Which platform do I use to pay my fees? | formal | How do I pay EBSU fees? | 0.53 | ✓ correct answer |
| 5 | what is the jamb cutoff for comp science | short forms | What is the cut-off mark for Computer Science? | 0.61 | ✓ correct answer |
| 6 | I lost my portal password, how can I recover it | formal | I forgot my EBSU portal password. What do I do? | 0.51 | ✓ correct answer |
| 7 | abeg how i go take apply for transcript | pidgin | How do I apply for my EBSU transcript? | 1.00 | ✓ correct answer |
| 8 | Documents required for clearance at the admission unit | formal | What documents do I need for documentation at the Admission Unit? | 0.71 | ✓ correct answer |
| 9 | when is the last day to accept admission on caps | formal | How long do I have to accept my admission on JAMB CAPS? | 0.81 | ✓ correct answer |
| 10 | who is the current vice chancellor of ebonyi state university | formal | Who is the Vice-Chancellor of EBSU? | 1.00 | ✓ correct answer |
| 11 | how much is acceptance fee for nursing | formal | How much is the EBSU acceptance fee? | 0.75 | ✓ correct answer |
| 12 | can i pay sch fees in two parts | short forms | Can I pay my school fees in instalments? | 0.81 | ✓ correct answer |
| 13 | Where is the university located? | formal | Where is EBSU located? | 1.00 | ✓ correct answer |
| 14 | what time does the library open and close | formal | What are the EBSU library opening hours? | 0.59 | ✓ correct answer |
| 15 | What is the procedure to apply for an MSc programme? | formal | How do I apply for postgraduate studies at EBSU? | 0.90 | ✓ correct answer |
| 16 | list the departments under faculty of science | formal | What departments are in the Faculty of Science? | 0.83 | ✓ correct answer |
| 17 | Do candidates have to travel to the campus for the screening exercise? | formal | Is there a physical screening for the EBSU Post-UTME? | 0.58 | ✓ correct answer |
| 18 | how many days before transcript get delivered | pidgin | How long does it take to get an EBSU transcript? | 0.67 | ✓ correct answer |
| 19 | admission list for 2026 don drop? | pidgin | Has the EBSU merit admission list been released? | 1.00 | ✓ correct answer |
| 20 | trancript requirments | typos | What do I need to apply for a transcript? | 1.00 | ✓ correct answer |
| 21 | what is the pg application fee and deadline | short forms | When is the EBSU postgraduate admission form for 2026/2027? | 0.85 | ✓ correct answer |
| 22 | I have been offered admission, what are the next steps? | formal | How do I accept my admission and print my admission letter? | 0.50 | ✓ correct answer |
| 23 | how do i confirm that an ebsu certificate is genuine | formal | How do I verify an EBSU certificate or result? | 0.73 | ✓ correct answer |
| 24 | who do i call when the portal is not loading | formal | (suggestions) | 0.43 | ✗ suggested |
| 25 | When was EBSU founded and who was the first VC? | formal | When was EBSU established? | 0.71 | ✓ correct answer |
| 26 | How much is hostel accommodation per session? | out of scope | (fallback) | 0.31 | ✓ correct fallback |
| 27 | Is there a swimming pool on campus? | out of scope | (fallback) | 0.30 | ✓ correct fallback |
| 28 | Who won the last NUGA games? | out of scope | (fallback) | 0.03 | ✓ correct fallback |
| 29 | What is the exam timetable for first semester? | out of scope | (suggestions) | 0.33 | ✓ correct fallback |
| 30 | Can I bring a car to school as a fresher? | out of scope | (suggestions) | 0.36 | ✓ correct fallback |

**Total: 29 of 30 correct (96.7%).**

Table: Results by question style {#tab:results-by-style}
| Style | Questions | Correct | Accuracy |
|---|---|---|---|
| Formal | 16 | 15 | 93.8% |
| Pidgin | 4 | 4 | 100.0% |
| Short forms | 3 | 3 | 100.0% |
| Typos | 2 | 2 | 100.0% |
| Out of scope | 5 | 5 | 100.0% |
| All | 30 | 29 | 96.7% |
### Confusion Matrix and Performance Measures {#sec:measures}

Following Sokolova and Lapalme (2009), the decision to answer or not can be summarised in a confusion matrix (@tab:confusion). A true positive (TP) is an in-scope question answered with the right entry; a false positive (FP) is a wrong answer or an answer to an out-of-scope question; a false negative (FN) is an in-scope question that was not answered correctly; and a true negative (TN) is an out-of-scope question that was not answered.

Table: Confusion matrix for the test set {#tab:confusion widths=26,37,37}
|  | Bot answered correctly | Bot did not answer (or answered wrongly) |
|---|---|---|
| In scope (25) | True positive: 24 | False negative: 1 |
| Out of scope (5) | False positive: 0 | True negative: 5 |

The standard measures are computed from the four counts. Accuracy is the share of all questions handled correctly; precision is the share of the bot's answers that were right; recall is the share of in-scope questions that were answered correctly; and the F1 score combines precision and recall:

{{eq accuracy}}

{{eq precision}}

{{eq recall}}

{{eq f1}}

@tab:measures gives the value of each measure for the test set.

Table: Performance measures on the test set {#tab:measures widths=30,45,25}
| Measure | Calculation | Value |
|---|---|---|
| Accuracy | (24 + 5) / 30 | 96.7% |
| Precision | 24 / (24 + 0) | 100.0% |
| Recall | 24 / (24 + 1) | 96.0% |
| F1 score | 2 × 1.000 × 0.960 / (1.000 + 0.960) | 98.0% |
| Out-of-scope questions not answered | TN / (TN + FP) = 5 / (5 + 0) | 100.0% |

A precision of 100 per cent means that every answer the bot gave on the test set was the right one. For an information service this is the most important property: a wrong fee or deadline given with confidence is worse than no answer, because a fallback at least tells the student where to go.

### Choice of the Answer Threshold {#sec:threshold}

The answer threshold was chosen on the development set before the test set was used. @tab:threshold-sweep shows how the development set results change as the threshold is raised from 0.30 to 0.70. All thresholds up to 0.60 handle the 30 development questions correctly; above that, correct answers start to be lost. The value 0.50 was chosen near the middle of the safe range, so that small changes to the knowledge base do not push correct answers below the threshold or let wrong ones above it. The suggestion threshold of 0.32 sits above the highest score among the development questions that should fall back directly (0.24), so unrelated questions receive a plain fallback while partial matches still receive suggestions.

Table: Threshold sweep on the development set {#tab:threshold-sweep}
| Answer threshold | Correct | Accuracy | Wrong answers | Answers to out-of-scope questions | Missed or suggested |
|---|---|---|---|---|---|
| 0.30 | 30/30 | 100.0% | 0 | 0 | 0 |
| 0.35 | 30/30 | 100.0% | 0 | 0 | 0 |
| 0.40 | 30/30 | 100.0% | 0 | 0 | 0 |
| 0.45 | 30/30 | 100.0% | 0 | 0 | 0 |
| 0.50 | 30/30 | 100.0% | 0 | 0 | 0 |
| 0.55 | 30/30 | 100.0% | 0 | 0 | 0 |
| 0.60 | 30/30 | 100.0% | 0 | 0 | 0 |
| 0.65 | 29/30 | 96.7% | 0 | 0 | 1 |
| 0.70 | 29/30 | 96.7% | 0 | 0 | 1 |
### Response Time {#sec:response-time}

The response time was measured with npm run benchmark, which sends the 30 test questions ten times each (300 requests) to the running system on the computer described in @tab:requirements. Each time covers the whole request, including the check for knowledge-base changes in MySQL and the matching (@tab:response-time). The median of 3.6 ms is far below the one-second requirement (NFR1); the time a student notices is dominated by the browser drawing the reply, not by the matching.

Table: Response time {#tab:response-time}
| Measure | Time |
|---|---|
| Median | 3.6 ms |
| Mean | 3.8 ms |
| 95th percentile | 5.3 ms |
| Slowest | 7.2 ms |
### Error Analysis {#sec:error-analysis}

**Test question 24, “who do i call when the portal is not loading”** scored 0.43, below the answer threshold, so the bot offered suggestions instead of answering. The expected answer (“Who do I contact if I have a problem with the EBSU portal?”) was the first suggestion, so the student reaches it with one more click. The score was lowered by two words: “call” is mapped to “phone” as intended, but “when” is mapped to “date”, a synonym meant for questions such as “when is the screening”, and here it adds a root that the expected question does not contain; “loading” appears in no stored question. A rule that maps “when” to “date” only at the start of a question, or an extra phrasing such as “portal not loading”, would fix this case. The change was not made, because tuning the system on the test set would make the reported accuracy unreliable.

Two out-of-scope questions (“What is the exam timetable for first semester?” and “Can I bring a car to school as a fresher?”) received suggestions rather than a plain fallback, because they share ordinary words such as “semester”, “first” and “bring” with stored phrasings. No answer was given and an office was named, so they are counted as correct; under the stricter rule that only a plain fallback counts, 3 of the 5 out-of-scope questions would be correct and the overall accuracy would be 90.0%. The hostel question scored 0.31, just under the suggestion threshold of 0.32, which shows that the thresholds should be checked again whenever many new answers are added.
## Comparison with the University FAQ Page {#sec:faq-comparison}

A panel may ask how the chatbot differs from an FAQ page or a website search. @tab:faq-comparison compares them; the same comparison is shown in the system on the “How it works” page (@fig:faq-comparison).

Table: The chatbot compared with an FAQ page {#tab:faq-comparison}
| Aspect | EBSU Enquiry Bot | FAQ page or website search |
|---|---|---|
| Asking | The student types the question in their own words | The student must find the right heading and read through a list |
| Language | Understands typos, Pidgin and short forms (sch fees, PUTME, wetin be) | Only exact wording helps, and only with the browser's find tool |
| Answer | One focused answer with its official source link | Every question is shown; the student reads many to find one |
| No answer | Refers the student to the right office | Silent when the answer is not on the page |
| Learning | Saves unanswered questions so the administrator can add them | No record of what students looked for and did not find |
| Measurement | Logs questions, outcomes and ratings, so use and accuracy can be measured | No usage data |

![The comparison as shown on the “How it works” page](docs/screenshots/08-how-it-works-faq-comparison.png){#fig:faq-comparison}
## User Acceptance Evaluation {#sec:acceptance}

Usability and acceptance are to be measured with the one-page feedback form in @app:feedback-form. It asks each student to try three tasks and then to rate the ten items of the System Usability Scale (Brooke, 1996) and four items on perceived usefulness and ease of use from the Technology Acceptance Model (Davis, 1989). Each item is rated from 1 (strongly disagree) to 5 (strongly agree). The SUS score of a student is computed from the ratings x₁ to x₁₀ of the ten items as

{{eq sus}}

which gives a score from 0 to 100. The mean of the students' scores is reported and interpreted against published benchmarks: on the grading scale described by Lewis and Sauro (2018) a score of 68 lies at the centre of the average range, and the adjective ratings of Bangor et al. (2009) allow a score to be described in words, from “worst imaginable” to “best imaginable”. Adesina (2021) reported a SUS result for the iNOUN chatbot at the 77th percentile, which provides a Nigerian point of comparison.

Table: User feedback results {#tab:user-feedback widths=55,45}
| Measure | Result |
|---|---|
| Number of students | [TO FILL: for example 25] |
| Levels and faculties | [TO FILL] |
| Mean SUS score (0 to 100) | [TO FILL] |
| Share who agreed the answers were useful | [TO FILL] % |
| Share who agreed it was easy to ask in their own words | [TO FILL] % |
| Tasks completed without help (out of 3) | [TO FILL] |
| Most common suggestions | [TO FILL] |

[TO FILL: after collecting the forms, describe the results in two or three paragraphs. Report the mean SUS score and what it means, the questions students asked that the bot could not answer (these also appear on the Unanswered page), and any changes you made as a result.]

## Discussion of Results {#sec:discussion}

The results show that the system meets its main requirements. It answered 96.0% of the in-scope test questions correctly, including every Pidgin question, every question with short forms and every question with typing errors, and it gave no wrong answers. This supports the design choice of normalising student language with an explicit rule table before matching: without the rules, “wetin be the cut off mark for nursing” and “trancript requirments” share almost no words with the stored questions. The one miss was not a wrong answer but a cautious suggestion, which is the intended behaviour when the system is not sure.

The high precision comes from three safeguards working together: the answer threshold, the rule that a message must share at least one word the student actually typed with the matched question, and the extra weight given to words that the knowledge base does not know, which lowers the score of questions that are mostly about something else. The cost of this caution is that some questions which could have been answered are met with suggestions instead, and the knowledge base must keep growing through the Unanswered page. The response time of 3.6 ms (95th percentile 5.3 ms) shows that a retrieval approach needs no special hardware.

The evaluation has limits. The 60 questions were written by the developer rather than collected from students, and 30 test questions are enough to show that the approach works but not to estimate its accuracy precisely. A larger test set drawn from real chat logs, which the system records automatically, is recommended once students start using it.
Compared with the related systems reviewed in @sec:empirical (@tab:related-works), these results are at the upper end, although the figures were not all measured in the same way. NEU-chatbot identified intents with 97.1 per cent accuracy on held-out examples (Nguyen et al., 2021), and the rule-based enquiry chatbot of Olasunkanmi and Adesina (2025) reached 90 per cent in a functional evaluation, while several Nigerian studies reported users' ratings rather than measured accuracy (Ndunagu et al., 2025; Umar et al., 2025). The closest method, TF-IDF-weighted Dice similarity for admission questions, reached full recall but a precision of 76.92 per cent (Prasetya & Priyatno, 2022). The safeguards described above kept this system's precision at 100 per cent, at the cost of a slightly lower recall. Because the test sets differ, these comparisons indicate rather than prove relative performance.

@tab:requirement-results compares the results with the non-functional requirements set in @sec:nonfunctional.

Table: Results against the non-functional requirements {#tab:requirement-results widths=20,56,24 size=9.5}
| Requirement | Evidence from testing | Status |
|---|---|---|
| NFR1 Performance | Median reply 3.6 ms and slowest 7.2 ms (@tab:response-time) | Met |
| NFR2 Offline operation | No request left the computer during use (ST20) | Met |
| NFR3 Accuracy | 96.7% of the held-out questions handled correctly, with no wrong answers (@tab:measures) | Met |
| NFR4 Usability | Works on phone and desktop screens (ST19); students' ratings in @tab:user-feedback | Met for screen sizes; [TO FILL: user ratings] |
| NFR5 Security | Access control, failed logins, password change and lockout (ST11, ST12, ST23, ST24) | Met |
| NFR6 Maintainability | New answers and phrasings take effect at once, without programming (ST16, ST17) | Met |
| NFR7 Traceability | Each of the 85 answers stores the official page it came from (@app:sources) | Met |
| NFR8 Portability | Installed and started with npm start on Linux with MariaDB | Met on Linux; [TO FILL: confirm on the Windows computer used for the demonstration] |
