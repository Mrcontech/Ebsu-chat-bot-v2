# CHAPTER TWO | LITERATURE REVIEW {#ch:literature}

## Conceptual Framework {#sec:conceptual}

The conceptual framework in @fig:conceptual-framework shows how the concepts reviewed in this section fit together in the study. A student's enquiry, written in English, Nigerian Pidgin or short forms, is first normalised: the text is cleaned, typing errors are corrected, Pidgin expressions and abbreviations are replaced by standard words, very common words are removed and the remaining words are reduced to their roots. The normalised enquiry is then compared with the stored phrasings of a knowledge base in a vector space model, with TF-IDF weights and a character-trigram score that tolerates spelling differences. A decision with confidence thresholds turns the similarity score into one of three outcomes: an answer with its official source, a short list of suggested questions, or a fallback that names the office responsible. The aim is timely, accurate and traceable answers, which are judged by accuracy, precision and recall and by students' acceptance of the system. Questions that cannot be answered are recorded, and the administrator adds the missing answers to the knowledge base, which closes the loop. The subsections below review each concept in turn.

![Conceptual framework of the study](docs/diagrams/conceptual-framework.png){#fig:conceptual-framework maxh=7.4}

### Student Enquiry Services {#sec:enquiry-services}

A student enquiry service is the set of channels through which students and applicants obtain information from their institution: notice boards, websites and portals, telephone lines, email, help desks and the counters of the offices themselves. Its purpose is to give each enquirer a correct and current answer at the time it is needed, and to refer to the right office any question that needs a person's attention. Most enquiries are routine. They concern the same facts, such as admission requirements, fees, deadlines and procedures, and they peak at predictable times such as the admission season and the start of each semester.

The literature shows both the cost of serving such enquiries by hand and the value of serving them well. Page and Gehlbach (2017) found that a virtual assistant which answered admitted students' questions and reminded them of the tasks they had to complete raised on-time enrolment at a large American university, with much less burden on staff than earlier staff-run interventions. In Nigeria, Ndunagu et al. (2025) surveyed students of the National Open University of Nigeria about the e-ticketing system the university used for student queries and found slow responses and inadequate resolutions to be the main problems. Meyer von Wolff et al. (2020) asked 166 students at a German university what they would expect from a chatbot that provides university information, and concluded that many students are willing to use one. An automated enquiry service therefore does not replace the university's offices. It takes the routine questions off their desks, answers at any hour, and passes on to people the questions that need them.

### Artificial Intelligence and Natural Language Processing {#sec:ai-nlp}

Turing (1950) reframed the question “can machines think?” as an imitation game in which a machine succeeds if a judge cannot tell its written replies from a person's. The test made conversation in natural language a central goal of artificial intelligence (AI). Natural language processing (NLP) is the part of AI that enables computers to read, interpret and respond to human language. Its tasks range from splitting text into words and identifying their roots to classifying the purpose of a sentence and translating between languages.

Closely related is information retrieval (IR), the task of finding, among a collection of stored documents, those that best satisfy a request expressed in words (Manning et al., 2008). A question-answering chatbot built on a knowledge base is an application of IR: each stored question is a document, and the student's message is the query. Seen this way, the main problems of such a chatbot are IR problems: representing texts so that they can be compared, measuring how similar two texts are, and deciding when the most similar text is similar enough to be trusted.

### Chatbots: Definition, History and Classification {#sec:chatbots}

A chatbot is a computer program that converses with people in natural language, usually through text. ELIZA (Weizenbaum, 1966) was the first widely known chatbot. It matched keywords in the user's sentence and reassembled parts of the sentence into a reply, imitating a psychotherapist. Its replies were convincing in short exchanges, but it had no knowledge of the world. ALICE, built on the Artificial Intelligence Markup Language (AIML), organised its knowledge into thousands of pattern and template categories and won the Loebner Prize several times (Wallace, 2009). Abu Shawar and Atwell (2007) argued that chatbots of this kind are useful beyond entertainment, in education, information retrieval and e-commerce. More recent systems combine machine learning with large training corpora and, most recently, large language models (Adamopoulou & Moussiades, 2020).

Adamopoulou and Moussiades (2020) classify chatbots by the knowledge domain they cover (open or closed), the service they provide, their goals, how they process input and how they produce responses. On the last criterion there are three broad families:

- **Rule-based chatbots** match the input against hand-written patterns and fill in a response template. ELIZA and chatbots written in AIML belong here.

- **Retrieval-based chatbots** compare the input with a repository of stored responses or question-answer pairs and return the most similar one, using a similarity measure.

- **Generative chatbots** compose new responses word by word with a language model. They are flexible but may produce confident statements that are false.

Across this history the trade-off between flexibility and control remains: the more freely a chatbot generates text, the harder it is to guarantee that what it says is true. For a closed-domain information service such as a university enquiry desk, the retrieval approach has clear advantages. Every possible answer is written and checked in advance, each answer can carry its source, and the behaviour of the system can be explained and tested. Its weakness is coverage, because it cannot answer a question for which no answer is stored. That weakness is managed by detecting low-confidence matches and referring the student to a person (@sec:thresholds).

### Knowledge Bases and FAQ Retrieval {#sec:faq-retrieval}

A knowledge base is an organised store of facts that a program can use. In an enquiry chatbot it is usually a set of question-answer pairs, each with the topic it belongs to and, ideally, the source of the answer. Abu Shawar and Atwell (2007) describe chatbots used in this way as a natural-language front end to information that would otherwise have to be searched or browsed.

In FAQ retrieval each stored question is treated as a document and the user's message as a query, and the system returns the answer attached to the most similar stored question. The main difficulty is that FAQ entries are short, so the words a user chooses often differ from the words of the stored question even when the meaning is the same. Kim and Seo (2006) call this lexical disagreement. Two remedies recur in the literature. The first is to store several phrasings for each answer, so that more of the ways people ask are covered. The second is to learn from the questions users actually ask: Kim and Seo (2006) grouped logs of past queries under the FAQ entries they belonged to and used them to enrich each entry. A chatbot that saves the questions it could not answer, so that an administrator can add them as new phrasings or new answers, applies the same idea without needing a large log at the start.

### Text Normalisation and Stemming {#sec:normalisation-concept}

Before texts can be compared they are normalised: case is folded, punctuation removed, the text split into tokens, and very common words (stopwords) removed (Manning et al., 2008). Stopwords such as “the”, “is” and “of” occur in almost every question and so say little about what a particular question is about. Removing them leaves the words that carry the meaning.

Stemming then reduces related word forms to a common root. The Porter (1980) algorithm removes English suffixes in a sequence of steps, so that “register”, “registered” and “registering” become “regist”. A root need not be a dictionary word; it only has to be the same for related forms. Lemmatisation, the alternative, maps each word to its dictionary form with the help of a vocabulary and its part of speech, which is more precise but needs more language resources (Manning et al., 2008). Stemming is simple, fast and needs no dictionary, and it increases the number of matches between differently worded questions.

### Nigerian Pidgin and Code-Switching {#sec:pidgin}

Nigerian students add a further layer of variation. Nigerian Pidgin, also called Naija, is an English-based pidgin-creole spoken across Nigeria, and Caron et al. (2019) treat it as a language with its own grammar, building a dependency treebank of spoken Naija. Muhammad et al. (2022) built a sentiment corpus of tweets in Hausa, Igbo, Nigerian Pidgin and Yorùbá, Nigeria's four most widely spoken languages, and found that a significant share of the tweets mixed languages. Ndubuisi-Obi et al. (2019) likewise found that switching between Nigerian Pidgin and English is common in online discussions and depends on topic and audience.

Pidgin is a low-resource language for NLP. Ogueji and Ahia (2019) describe what they present as the first natural language processing work on it, including a corpus of more than 56,000 sentences. Oyewusi et al. (2020) show that tools built for standard English misinterpret Pidgin because familiar English words change meaning, and they build a Pidgin lexicon to correct this. Lin et al. (2023) report that Pidgin is close enough to English for English models to be a good starting point, and that adding data on spelling variants improves results. Large neural models now exist for African languages including Pidgin (Ogueji et al., 2021), but they need large amounts of computation to train and run.

Two practical points follow for a student enquiry system. Students will write “wetin be the cut off mark” as readily as “what is the cut-off mark”, so the system must recognise Pidgin expressions. And because Pidgin shares most of its vocabulary with English, many expressions can be handled by replacing them with standard English words before matching, using an explicit table of rules that can be checked and extended by people who speak the language.

### The Vector Space Model and TF-IDF Weighting {#sec:vsm}

Salton et al. (1975) proposed representing each document as a vector of term weights, so that the similarity of two documents can be computed from the angle between their vectors. Each distinct term is one dimension. A document that uses a term has a non-zero value in that dimension, and two documents that use the same terms point in similar directions. The cosine of the angle between two document vectors A and B, whose n components are the weights of the terms, is

{{eq cosine-general #eq:cosine-general}}

where the components of A and B are multiplied term by term and summed, and the denominator multiplies the lengths of the two vectors. The cosine is 1 when the two vectors point in the same direction and 0 when they share no terms, so it can be read as a similarity score. Because it depends on direction rather than length, a short question and a long one that use the same words in the same proportions are judged similar.

How much each term counts is decided by its weight. Spärck Jones (1972) showed that a term which appears in many documents is a poor discriminator and introduced inverse document frequency (IDF) to give such terms less weight. In its classic form, with N documents of which df(t) contain the term t,

{{eq idf-classic}}

so a term found in every document has a weight of zero and a rare term a high weight. Combining the frequency of a term in a document (TF) with its IDF gives the TF-IDF weight, and Salton and Buckley (1988) compared many such weighting schemes, showing the value of length normalisation. Smoothed variants of the formula avoid dividing by zero for terms that a query contains but no stored document does; the variant used in this study is given in @sec:formulas. The model has a known limitation for short texts: two questions that mean the same thing but use different words have a low cosine. Mihalcea et al. (2006) reduced the error rate of paraphrase recognition by up to 13 per cent compared with the vector cosine by adding measures of word meaning drawn from dictionaries and corpora. Such resources are not available offline for Nigerian Pidgin, which is why this study tackles word mismatch with language rules, several stored phrasings for each answer and a character-level score.

### Approximate String Matching {#sec:string-matching}

Students often mistype words, so the system must recognise “admision” as “admission”. Levenshtein (1966) defined the edit distance between two strings as the minimum number of insertions, deletions and substitutions needed to change one into the other. The earlier technique of Damerau (1964) assumed that a misspelt word contains a single error of one of four kinds: a wrong, missing or extra letter, or the swap of two neighbouring letters. In a test on garbled text it correctly identified over 95 per cent of errors of these kinds. The variant of edit distance that counts a swap of neighbouring letters as one edit is known as the Damerau-Levenshtein distance, and it catches errors such as “hostle” for “hostel”.

Character n-grams offer a second, complementary measure. A character trigram is a sequence of three consecutive characters, so “fees” contains the trigrams “fee” and “ees”, together with trigrams that include the spaces around the word. Two spellings of a word share most of their trigrams even when they differ by a letter. Kondrak (2005) shows that similarity based on overlapping character sequences generalises edit distance and performs well on spelling variation, and Angell et al. (1983) used the number of trigrams shared by a misspelling and each dictionary word to choose corrections automatically. The overlap of two collections of trigrams is commonly measured with the coefficient that Dice (1945) proposed for the association between two species:

{{eq dice-general}}

where n(X) is the number of items in X and X ∩ Y the items the two have in common. The coefficient is 1 for identical collections and 0 for collections with nothing in common. Unlike a word-level cosine, a trigram score tolerates spelling and spacing differences that a typo corrector may miss.

### Confidence Thresholds and Fallback Handling {#sec:thresholds}

A retrieval system always returns a best match, even when nothing stored is relevant. A threshold on the similarity score separates confident answers from uncertain ones. Raising the threshold makes the answers given more likely to be correct (higher precision) but leaves more questions unanswered (lower recall). Measures such as accuracy, precision, recall and F1 describe this trade-off (Sokolova & Lapalme, 2009). Prasetya and Priyatno (2022) illustrate it: their admission chatbot, which matched questions with TF-IDF-weighted Dice similarity, achieved 100 per cent recall in testing but a precision of 76.92 per cent, so some of the answers it returned were not the right ones.

For a university information service a wrong answer is costlier than no answer, because a student who is given the wrong fee or deadline may act on it. A good fallback therefore tells the user honestly that no answer is available, offers the closest alternatives when there are some, points to human help, and records the question so that the knowledge base can be improved. Using two thresholds instead of one creates a middle band of partial matches, in which the system asks “Did you mean...?” instead of either answering or giving up.

### Evaluation of Chatbots {#sec:evaluation-concept}

A chatbot can be evaluated in two complementary ways. The first measures how well it does its task. For an enquiry chatbot this means presenting it with questions whose correct answers are known and counting how many it answers correctly, answers wrongly or declines. Sokolova and Lapalme (2009) review the measures used for such classification tasks, including accuracy, precision, recall and the F1 score. The test questions must be kept apart from those used while the system is built and tuned, otherwise the measured accuracy is inflated.

The second way measures how users experience the system. The System Usability Scale (SUS) is a ten-item questionnaire that gives a score from 0 to 100 (Brooke, 1996). Bangor et al. (2008) analysed SUS results from many usability studies over about ten years, and their work is widely cited for its ranges of acceptable and unacceptable scores. Bangor et al. (2009) added a seven-point adjective rating, from “worst imaginable” to “best imaginable”, and found that it correlated strongly with SUS scores (r = 0.822), so that a score can be described in words. On the curved grading scale described by Lewis and Sauro (2018), a SUS score of 68 lies at the centre of the average range. General scales may miss qualities that matter in conversation, and Borsci et al. (2022) therefore developed a usability scale specifically for chatbots, with fifteen items in five factors. Both kinds of evaluation are needed: a system can be accurate but hard to use, or pleasant to use but wrong.

### Web Technologies {#sec:web-technologies}

The system is a web application, so it can be used from any computer or phone with a browser and no software needs to be installed by students. Next.js is a framework built on React that renders pages on the server and lets the same project define server-side endpoints (API routes) and server actions. TypeScript adds static types to JavaScript, which catches many errors before the program runs. MySQL is a widely used relational database management system. The XAMPP package, common in Nigerian computer laboratories, includes MariaDB, a compatible fork of MySQL, together with the phpMyAdmin management tool.

## Theoretical Framework {#sec:theoretical}

The study draws on four theories, summarised in @tab:theories. Two explain whether students will accept and use the system, one defines what makes an information system successful, and one provides the mathematical basis of the matching engine.

### The Technology Acceptance Model

The Technology Acceptance Model (TAM) of Davis (1989) holds that people adopt a technology when they find it useful (perceived usefulness) and easy to use (perceived ease of use). Davis also found that perceived ease of use influences usage partly through perceived usefulness: a system that is easier to use is also seen as more useful. The design of this system targets both constructs. Answers are direct and carry their official source, which supports usefulness. Students can type in their own words, including Pidgin and short forms, and need no account, which supports ease of use. The feedback form in @app:feedback-form measures both constructs with four items.

### The Unified Theory of Acceptance and Use of Technology

Venkatesh et al. (2003) compared eight models of technology acceptance, including TAM, and combined them into the Unified Theory of Acceptance and Use of Technology (UTAUT). It has four determinants of use: performance expectancy, effort expectancy, social influence and facilitating conditions. In their data the eight earlier models explained between 17 and 53 per cent of the variance in intention to use, while UTAUT explained about 70 per cent. For this study, UTAUT adds two considerations to TAM. Facilitating conditions are addressed by running the system on an ordinary computer without an internet connection, reachable from students' phones on the campus network. Social influence suggests that the system will be used more if the university endorses it, for example by linking it from the website and the portal (@sec:recommendations).

### The Information Systems Success Model

DeLone and McLean (2003) updated their model of information systems success after reviewing ten years of studies that had applied it. The updated model has six dimensions: information quality, system quality, service quality, intention to use or use, user satisfaction, and net benefits. The model gives a structure for judging the chatbot as a whole. Information quality is the correctness and currency of the answers, which is why every answer is taken from an official page and stored with its source. System quality is the accuracy and speed of matching, measured in @ch:testing. Service quality is what happens when the system cannot help, which is the reason for the fallback that names the office to contact. Use and user satisfaction are recorded in the chat logs and ratings and measured with the feedback form, and the net benefit is time saved for students and for the university's offices.

### The Vector Space Model of Information Retrieval

The vector space model of Salton et al. (1975), reviewed in @sec:vsm, is the theory behind the matching engine. It treats each stored phrasing and each message as a vector of weighted terms and measures their similarity by the cosine of the angle between them. It explains why rare words count for more than common ones and why a message that contains words the knowledge base does not know receives a lower score. The model is transparent: every score can be traced back to the words that produced it, which allows the system to show students how their question was matched.

Table: Theories underpinning the study {#tab:theories widths=22,35,43 size=9.5}
| Theory | Main constructs | Application in this study |
|---|---|---|
| Technology Acceptance Model (Davis, 1989) | Perceived usefulness; perceived ease of use | Direct answers with official sources; questions in students' own words, Pidgin and short forms; items 11 to 14 of the feedback form |
| Unified Theory of Acceptance and Use of Technology (Venkatesh et al., 2003) | Performance expectancy; effort expectancy; social influence; facilitating conditions | Runs offline on an ordinary computer and on phones over the campus network; link from the university website and portal recommended |
| Information Systems Success Model (DeLone & McLean, 2003) | Information, system and service quality; use; user satisfaction; net benefits | Answers from official pages with sources; accuracy and response time measured; fallback to the responsible office; logs, ratings and feedback form |
| Vector space model (Salton et al., 1975) | Documents and queries as weighted term vectors; similarity as the cosine of the angle between them | TF-IDF matching engine with explainable scores (@sec:formulas) |

## Empirical Review {#sec:empirical}

This section reviews studies that built or evaluated systems similar to the one in this project. The studies are grouped by theme, and @tab:related-works summarises them at the end of the section.

### Chatbots for Student Enquiries Outside Africa

Ranoliya et al. (2017) designed a chatbot for university-related frequently asked questions in India. It used AIML for greetings and simple templates and Latent Semantic Analysis to match questions about the university's services. The design was described in detail, but no quantitative results were reported in the paper's abstract, so it is not known how often the chatbot answered correctly.

Page and Gehlbach (2017) studied “Pounce”, a text-message assistant built by AdmitHub for Georgia State University in the United States. In a randomised field experiment in the summer of 2016, admitted students received personalised reminders and could ask questions about the tasks they had to complete before enrolment. Students in the treatment group who had committed to the university were 3.3 percentage points more likely to enrol on time. The authors note that the effect matched that of earlier interventions run by staff, with much less burden on staff. The study measured enrolment rather than the accuracy of answers, and the assistant reached students by SMS rather than through a website.

Meyer von Wolff et al. (2020) surveyed 166 students from different disciplines and levels at a German university about what a chatbot for university information should do and which topics and questions it should handle. They concluded that chatbots suit the university context and that many students are willing to use them. The study records students' expectations but does not test a working chatbot.

Nguyen et al. (2021) built NEU-chatbot to answer questions about curricula, admission and tuition fees at the National Economics University in Hanoi, Vietnam. It used deep-learning models in the Rasa framework, trained on more than 50 intents with about 1,500 example utterances, and identified users' intents with 97.1 per cent accuracy on a held-out test set. The chatbot was deployed on the university's admissions Facebook page. The approach needs labelled training data for every intent and a trained neural model, and the reported accuracy is for intent classification on held-out examples rather than for live use.

### Chatbots for Student Enquiries in Nigeria and Africa

Adesina (2021) built iNOUN, a chatbot for academic enquiries at the National Open University of Nigeria, using Dialogflow, a cloud natural language service, together with a content management system. It was evaluated with think-aloud testing and the System Usability Scale, on which it scored at the 77th percentile. Because it relies on a cloud service, it needs an internet connection and is subject to the service's terms.

At the same university, Ndunagu et al. (2025) first surveyed students about the e-ticketing system used for student queries, receiving 579 responses from about 2,000 students contacted. Slow responses and inadequate resolutions were the main problems. They then built a chatbot that answers automatically, using Python, the ChatterBot framework, the Natural Language Toolkit and Flask. In testing, 370 of the 579 respondents (64 per cent) said that the chatbot was extremely helpful in resolving their issues. The evaluation reports how helpful students found the chatbot but not how often its answers were correct.

Olasunkanmi and Adesina (2025) noted that student enquiries in Nigerian polytechnics are still handled largely by hand, and proposed a rule-based chatbot with offline capability that combines NLP with predefined response rules. A functional evaluation at Osun State Polytechnic, Iree, showed an accuracy rate of 90 per cent. The authors acknowledge that the system is limited by its reliance on predefined rules, which cannot anticipate every way a question is asked.

Umar et al. (2025) built a chatbot to answer postgraduate students' questions at Tai Solarin University of Education. It was trained with a decision-tree algorithm on a database of likely questions and answers and built with HTML, CSS and React on a PHP and MySQL back end. From a questionnaire completed by 130 purposively selected students, the study reported 89 per cent for understanding of user intent and for the accuracy of query responses, and a mean response time under two seconds. The results come from one institution and a self-designed questionnaire rather than from a test set of questions with known answers.

Okonkwo et al. (2022) built COVID-Bot at the University of Johannesburg in South Africa to check students' COVID-19 vaccination status, following the design science research process and using the SnatchBot chatbot platform. In a survey of 106 students, 86.8 per cent agreed that the bot works well, 81.1 per cent that it gives accurate and consistent answers and 80.2 per cent that it is easy to use. Like the Nigerian studies above, it measured agreement with statements rather than the correctness of answers on a test set.

Adigun et al. (2023) surveyed 206 undergraduates on the use of chatbots for reference services in Nigerian university libraries, comparing ChatGPT with conventional reference help. Two recent undergraduate projects also built chatbots for Nigerian and African universities: Ojamiren (2025) designed an intelligent course adviser at the University of Benin using AI, machine learning and NLP techniques, evaluated with a survey and user acceptance testing, and Paul-Ojimadu (2026) developed a student support chatbot that combines intent recognition with a rule-based knowledge base in Next.js, evaluated with functional tests.

### Retrieval and Similarity Methods for Question Matching

Burke et al. (1997) built FAQ FINDER, an early system that answered natural-language questions by retrieving existing answers from files of frequently asked questions instead of generating new ones. It did not rely only on the overlap of words between question and document, but added semantic matching with the WordNet lexical database. Their evaluation showed that combining semantic and statistical techniques worked better than any single technique.

Kim and Seo (2006) addressed lexical disagreement in FAQ retrieval. Their system grouped logs of past user queries under the FAQ entries they matched, using a similarity measure based on a machine-readable dictionary, and used these groups to enrich each entry at retrieval time. It outperformed traditional information retrieval systems, but it requires a body of past queries that a new system does not yet have.

Mihalcea et al. (2006) combined two corpus-based and six knowledge-based measures of word similarity into a single measure of how similar two short texts are in meaning. On a paraphrase recognition task it reduced the error rate by up to 13 per cent compared with the traditional vector-based cosine similarity, which quantifies the weakness of word matching for short texts.

Sakata et al. (2019) retrieved answers from the FAQ website of Amagasaki City in Japan, a collection of 1,786 question-answer pairs, and from an English StackExchange dataset. They combined the similarity between the query and the stored questions, computed by a search engine based on Okapi BM25, with the relevance of each answer to the query, computed by a BERT model. The combination outperformed the baseline methods on several ranking measures. The study shows that matching the query against stored questions is a strong core for an institution's FAQ retrieval, while the neural part needs training data and heavy computation.

Prasetya and Priyatno (2022) built an admission chatbot for an Indonesian university whose admission committee had too few staff to answer applicants. It matched questions using the Dice coefficient weighted by TF-IDF, a method close to the one used in this project. In their tests it achieved 100 per cent recall but 76.92 per cent precision, so some of the answers it returned were not the right ones. The paper is short and its evaluation small, so the figures are indicative only.

Angell et al. (1983) corrected misspelt words automatically by comparing each misspelling with dictionary words and choosing those that shared the most character trigrams, using a similarity measure based on the number of shared trigrams. The method is the direct precedent for using trigram similarity to match misspelt input.

### Natural Language Processing for Nigerian Pidgin

Studies of Nigerian Pidgin show both its importance and its difficulty for NLP. Ogueji and Ahia (2019) translated West African Pidgin to English without parallel data, building a corpus of more than 56,000 sentences. Oyewusi et al. (2020) showed that sentiment tools built for English misread Pidgin because familiar words change meaning, and built a Pidgin lexicon to correct this. Ndubuisi-Obi et al. (2019) modelled the social factors behind switching between Pidgin and English in online comments. Caron et al. (2019) built a dependency treebank of spoken Naija and found that adding macrosyntactic markup by hand improved parsing. Muhammad et al. (2022) built NaijaSenti, a corpus of tweets in Hausa, Igbo, Nigerian Pidgin and Yorùbá annotated for sentiment, and found that models adapted to each language generally performed best. Ogueji et al. (2021) trained AfriBERTa, a language model for eleven African languages including Pidgin, on less than 1 GB of text, and it outperformed larger multilingual models on several languages. Lin et al. (2023) collected a parallel corpus of English and Pidgin and showed that models trained on English are a better starting point for Pidgin tasks than multilingual ones, and that data on spelling variants improves results.

These studies agree that Pidgin is widely written online, that it mixes with English, and that tools built for standard English handle it poorly. The neural approaches need large corpora and computing power, which a university enquiry system running on one ordinary computer does not have. None of them addresses question answering for student enquiries.

### Reviews of Chatbots in Education

Three reviews summarise the wider field. Okonkwo and Ade-Ibijola (2021) reviewed 53 articles on chatbots in education. They report benefits such as quick access to information, round-the-clock availability, support for teaching and help with administrative services, and challenges that include limited understanding of user input and the effort needed to maintain content. Kuhail et al. (2023) reviewed 36 educational chatbots and found that most were delivered through the web. Hwang and Chang (2023) concluded that research on educational chatbots was still at an early stage and that more empirical evaluation was needed, which supports measuring this system's accuracy and collecting user feedback rather than only describing its design.

### Summary of the Empirical Review

@tab:related-works summarises the systems and studies reviewed in this section that are most closely related to this project, with the technique each used, how it was evaluated, and how this project differs.

Table: Summary of related works {#tab:related-works widths=15,16,19,26,24 size=9}
| Author (year) | Setting | Technique | Evaluation and main finding | Relation to this study |
|---|---|---|---|---|
| Burke et al. (1997) | FAQ files | FAQ FINDER: word statistics with WordNet meanings | Combining semantic and statistical matching beat any single technique | Same retrieval idea; WordNet covers standard English only, so Pidgin is handled with rules |
| Kim and Seo (2006) | FAQ retrieval | Clusters of past queries enrich each FAQ entry | Outperformed traditional retrieval systems | Saved unanswered questions become new phrasings without a large log |
| Mihalcea et al. (2006) | Paraphrase recognition | Corpus- and dictionary-based meaning similarity | Error up to 13% lower than vector cosine | Word mismatch reduced offline with rules, phrasings and trigrams |
| Ranoliya et al. (2017) | University FAQs, India | AIML templates and Latent Semantic Analysis | Design described; no quantitative results reported in the abstract | Accuracy, precision and recall measured on held-out questions |
| Page and Gehlbach (2017) | Georgia State University, USA | SMS assistant with reminders and answers | Randomised experiment: on-time enrolment up 3.3 percentage points | Reactive web chatbot evaluated on answer accuracy |
| Sakata et al. (2019) | City FAQ site, Japan | BM25 question similarity with BERT answer relevance | Combination beat baselines on ranking measures | Question matching as the core; neural re-ranking left for further work |
| Meyer von Wolff et al. (2020) | University, Germany | Survey of 166 students | Students willing to use chatbots for university information | Working system tested with students' kinds of questions |
| Adesina (2021) | NOUN, Nigeria | Dialogflow cloud service with a content management system | Think-aloud testing; SUS at the 77th percentile | Self-hosted and offline; Pidgin rules; office referral |
| Nguyen et al. (2021) | National Economics University, Vietnam | Rasa deep learning, 50+ intents | 97.1% intent accuracy on a test set | No labelled intents or training needed; runs offline |
| Okonkwo et al. (2022) | University of Johannesburg, South Africa | SnatchBot platform; design science | Survey of 106: 81.1% agreed answers accurate | Accuracy measured on questions with known answers |
| Prasetya and Priyatno (2022) | University admissions, Indonesia | TF-IDF-weighted Dice similarity | Recall 100%; precision 76.92% | Thresholds and fallback put precision before recall |
| Adigun et al. (2023) | Nigerian university libraries | Survey of 206 undergraduates | Perceptions of ChatGPT for reference services | A working enquiry system rather than a perception study |
| Ndunagu et al. (2025) | NOUN, Nigeria | ChatterBot, NLTK and Flask | 64% of 579 respondents found it extremely helpful | Correctness of answers measured |
| Olasunkanmi and Adesina (2025) | Osun State Polytechnic, Nigeria | Rule-based NLP chatbot, offline | 90% accuracy in a functional evaluation | Similarity scoring and typo, Pidgin and abbreviation handling beyond fixed rules |
| Umar et al. (2025) | TASUED, Nigeria | Decision tree; React with PHP and MySQL | Questionnaire of 130: 89% intent understanding and response accuracy | Held-out test set; fallback with office referral |
| Ojamiren (2025) | University of Benin, Nigeria | AI, machine learning and NLP | Survey and user acceptance testing | University-wide enquiries rather than course advice |
| Paul-Ojimadu (2026) | African universities | Intent recognition with a rule-based knowledge base; Next.js | Functional testing | Retrieval evaluation; official source shown with every answer |

## Summary of the Literature and Research Gap {#sec:gap}

The literature establishes that students are willing to use chatbots for university information (Meyer von Wolff et al., 2020) and that an assistant which answers their questions can improve real outcomes while reducing the load on staff (Page & Gehlbach, 2017). The methods needed for a retrieval chatbot are well understood: the vector space model and TF-IDF weighting for comparing questions (Salton et al., 1975; Spärck Jones, 1972), edit distance and character trigrams for spelling errors (Damerau, 1964; Levenshtein, 1966; Angell et al., 1983), and accuracy, precision and recall for evaluation (Sokolova & Lapalme, 2009). The literature also shows that Nigerian Pidgin and switching between Pidgin and English are common in students' writing and that tools built for standard English handle them poorly (Muhammad et al., 2022; Oyewusi et al., 2020).

The review reveals the following gaps, which this project addresses for EBSU:

1. **Handling of how Nigerian students write.** None of the enquiry chatbots reviewed reports explicit handling of Nigerian Pidgin, campus abbreviations and misspellings. The Pidgin studies that do handle the language use large neural models that are not suited to an offline system on one computer.

2. **Measured accuracy.** Most of the Nigerian and African systems were evaluated through users' agreement with statements (Ndunagu et al., 2025; Okonkwo et al., 2022; Umar et al., 2025) or by functional testing, not by measuring the correctness of answers on questions kept apart from development. Where accuracy was measured with a similar method, precision was well below recall (Prasetya & Priyatno, 2022), which means wrong answers were given.

3. **Dependence on cloud services and training data.** Several systems depend on cloud natural language services (Adesina, 2021; Okonkwo et al., 2022) or on labelled training data and neural models (Nguyen et al., 2021). Neither suits a university that wants a system it can run and audit itself, without an internet connection.

4. **Traceable answers and honest fallback.** None of the systems reviewed reports combining three things: showing the official source of each answer, referring students to the responsible office when the system is unsure, and turning the questions it cannot answer into new entries in the knowledge base.

This project therefore designs and implements a retrieval-based chatbot for EBSU that normalises Pidgin, abbreviations and spelling errors with an explicit rule table, ties every answer to an official source, declines and refers the student to the right office when it is not confident, records unanswered questions for the administrator, runs without an internet connection, and is evaluated on held-out test questions as well as by its users.
