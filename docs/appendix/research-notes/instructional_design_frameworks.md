# Instructional Design Frameworks (ADDIE, Bloom, Gagné, related models, SLA evidence) for Chuka

Context: Chuka is a mobile web app for Indian job seekers aged 18–30. A 3-minute spoken mock interview diagnoses grammar slips that interviewers notice ("I am having 2 years experience", "since 2 years", overuse of "had"). A 10–16 minute speaking unit then teaches each slip, and the app re-checks the learner's speech 7 days later.

Method note: about 18 search and fetch calls. Several primary PDFs could not be opened (Molenda 2003 returned 401, the Wiley page for Li 2010 returned 403, the Krathwohl 2002 PDF returned 404), so some details rest on search-result summaries of those works. Claims that come from my background knowledge and were not verified in this session are labelled **[unverified]** and also listed under Gaps.

---

## ADDIE: phases, history, criticisms, iterative alternatives, and deliverables

### Takeaway
ADDIE is better treated as an umbrella label for a family of systematic instructional-design (ISD) processes than as one authored model. It traces to the 1975 Interservice Procedures for Instructional Systems Development (IPISD), which Florida State University's Branson and colleagues built for the US military. The acronym itself came later. It has no empirical validation as a model. The usual criticism is that it is linear and slow, and iterative alternatives exist (SAM, LLAMA/agile), though those rest mostly on practitioner evidence. A product like Chuka should run ADDIE's phases as short loops.

### Cited Findings
- The IPISD was produced by Branson and colleagues in 1975 under the Army Training and Doctrine Command. Its top level had five headings: **Analyze, Design, Develop, Implement, and Control** ("Control" rather than "Evaluate"). — [Wikipedia: ADDIE (summarizing Molenda 2003)](https://en.wikipedia.com/wiki/ADDIE); [Molenda 2003 PDF](https://wikicap.ulb.be/images/5/5f/Molenda_2003.pdf)
- Molenda ("In Search of the Elusive ADDIE Model," *Performance Improvement* 42(5), 2003, DOI 10.1002/pfi.4930420508) found that the IPISD came first and the "ADDIE" acronym appeared later. He found no original, fully elaborated "ADDIE model" with a single author. He traces its concepts to an earlier handbook by Briggs (1970). — [Wikipedia: ADDIE](https://en.wikipedia.com/wiki/ADDIE); [ATD community post on Molenda](https://www.td.org/user/content/alexandersalas/addie-is-not-an-instructional-design-model-now-what-06-18-18-07-41)
- Practitioners interpret Molenda as showing that ADDIE is "an umbrella term that refers to a family of models that share a common underlying structure." This is a secondary reading, not a direct quote from Molenda. — [ATD community content](https://www.td.org/user/content/alexandersalas/this-may-not-be-the-addie-you-know-05-01-19-11-16)
- **SAM (Successive Approximation Model, Michael Allen)** is a recursive rather than linear process meant to "elicit feedback and build working models earlier." It is most commonly described in three phases: Preparation, Iterative Design, and Iterative Development. Sources disagree on the details (2-phase and 3-phase versions exist). — [Kennesaw State DLI: SAM](https://dli.kennesaw.edu/resources/idmodels/sam.php); [ATD: SAM](https://www.td.org/insights/sam)
- Allen's rationale for SAM is that "no project is going to be perfect" and "your best ideas are going to come late in the process." — [TD Magazine: Michael W. Allen](https://td.org/content/td-magazine/michael-w-allen)
- The "Savvy Start" is a SAM brainstorming and prototyping kickoff with stakeholders. It is named in only one of the sources I retrieved. — [Valamis: SAM model](https://valamis.com/hub/sam-model)
- One source says ADDIE remains dominant in academic instructional design while SAM has been adopted in corporate design. — [Kennesaw State DLI](https://dli.kennesaw.edu/resources/idmodels/sam.php)
- **LLAMA (Lot Like Agile Management Approach)** was developed by Megan Torrance at TorranceLearning (book: *Agile for Instructional Designers*, ATD Press). It adapts agile to learning projects. Torrance warns that plain agile story-mapping tends to produce "very information-driven courses." — [ATD: Tips for using Agile and LLAMA](https://www.td.org/insights/tips-for-using-agile-and-llama); [ATD book page](https://www.td.org/books/agile-for-instructional-designers)
- Practitioner comparisons say ADDIE suits projects that need precision, documentation, and consistency, such as compliance training and large corporate programs. — [ATD: Methodology wars ADDIE vs SAM vs Agile](https://www.td.org/insights/methodology-wars-addie-vs-sam-vs-agile)
- I found no peer-reviewed comparison of outcomes under SAM, LLAMA, and ADDIE. The available evidence is vendor or practitioner material. — (search result assessment; see [ATD](https://www.td.org/insights/methodology-wars-addie-vs-sam-vs-agile))

### Inferences
- **Suggested phase deliverables for Chuka (my synthesis, not taken from any source):**
  - *Analyze:* a learner profile (Indian job seekers aged 18–30, first-language backgrounds, device and bandwidth limits, speaking anxiety). An error inventory ranked by frequency and by how much interviewers penalize each slip (from mock-interview transcripts). Performance-gap statements (e.g., "uses present continuous with stative 'have'"). Constraints (3-minute diagnostic, 10–16 minute unit, 7-day re-check).
  - *Design:* measurable objectives per slip (see the Bloom section). An assessment blueprint: the diagnostic prompt set, the 7-day re-check prompts, and ASR/LLM scoring rules. A unit template sequenced on Gagné's or Merrill's events. A feedback policy (prompt vs. recast). A spacing schedule. Wireframes and a storyboard.
  - *Develop:* the unit content (contrastive examples, model answers, drills, interview-style free production prompts). Scoring models and rubrics. Audio. A pilot build. QA against the objectives.
  - *Implement:* rollout, onboarding, notifications for the day-7 re-check, and instrumentation (events per Gagné step).
  - *Evaluate:* formative checks (usability, item analysis, false-positive rate of error detection) and summative checks (error rate at day 7 vs. baseline; Kirkpatrick levels 1–4).
- Given the 7-day feedback loop, SAM- or LLAMA-style iteration (build a minimal unit for one slip, test with learners, revise) fits better than a waterfall ADDIE pass. ADDIE's phases still work as a checklist of deliverables.

### Gaps
- I could not open the Molenda 2003 full text (HTTP 401), so his exact wording on the "linear/waterfall" caricature is unverified. The brief's framing "Florida State Univ. 1975 for US Army" matches the IPISD history. The Center for Educational Technology at FSU is commonly named as the developer and the model was used across the services ("Interservice") **[FSU attribution not directly verified in a retrieved source this session]**.
- I found no empirical studies showing that ADDIE, or any process model, causally improves learning outcomes. Process models are prescriptive heuristics.

---

## Bloom's taxonomy: original (1956) vs. revised (2001), objectives, criticisms, language mapping, and affective/psychomotor domains

### Takeaway
The 1956 taxonomy had six noun categories arranged as a cumulative hierarchy. The 2001 Anderson and Krathwohl revision renamed them as verbs (remember, understand, apply, analyze, evaluate, create), moved "create" to the top, and added a separate knowledge dimension (factual, conceptual, procedural, metacognitive), giving a 2-D "taxonomy table." The revision also relaxed the claim of a strict hierarchy. Empirical support for a cumulative hierarchy is weak, and verb lists are inconsistent across institutions. Bloom is still useful for writing measurable objectives. For a speaking product the main targets are "apply" (procedural knowledge produced under time pressure) plus metacognitive self-monitoring. The affective domain is relevant to speaking anxiety.

### Cited Findings
- The revision was published by Anderson, Krathwohl et al. in 2001, "developed in much the same manner 45 years later" than the 1956 original. Krathwohl's overview article is "A revision of Bloom's taxonomy: An overview," *Theory Into Practice* 41(4), 212–218 (2002), DOI 10.1207/s15430421tip4104_2. — [EdTech Hub record](https://docs.edtechhub.org/lib/NANNVKS6); [BU Anderson–Krathwohl handout](https://www.bu.edu/provost/files/2013/10/Anderson-Krathwohl-Revision-to-Blooms-Taxonomy-of-Educational-Objectives.pdf)
- In 2001 "a group of cognitive psychologists, curriculum theorists, instructional researchers, and testing specialists" renamed the categories from nouns to verbs. — [GVSU Anderson & Krathwohl handout](https://www.gvsu.edu/cms4/asset/EF4BB85F-CE60-13B2-48C316794B210EBA/anderson_and_krathwohl_blooms_revised_taxonomy_1_1.docx); [UF CITT Bloom's](https://citt.it.ufl.edu/resources/the-learning-process/designing-the-learning-experience/blooms-taxonomy/)
- The revised knowledge dimension begins with Factual Knowledge, "the basic elements that students must know to be acquainted with a discipline or solve problems in it," followed by conceptual, procedural, and metacognitive knowledge. — [BU handout](https://www.bu.edu/provost/files/2013/10/Anderson-Krathwohl-Revision-to-Blooms-Taxonomy-of-Educational-Objectives.pdf)
- The original cognitive categories were built as "levels of a cumulative hierarchy." "Empirical evidence showed psychometric inconsistencies in the cumulative hierarchical structure of the original taxonomy, which promoted a revision." The same paper says the cumulative model "did not have a strong basis in evidence." — [CBE—Life Sciences Education 2022 (PMC9727608)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9727608/)
- A study of 30 US educational websites found "very little agreement" about which action verbs belong to which Bloom level. — [Frontiers in Education 2020, brief research report](https://www.frontiersin.org/articles/10.3389/feduc.2020.00107/full)
- Critics argue that Bloom "is not aligned to current evidence about how people learn" (e.g., it implies that knowledge is a lower-order foundation that can be skipped). Defenders reply that many criticisms misrepresent the work and that the 2001 revision already addressed some of Bloom's own concerns. — [Education Week opinion 2018](https://www.edweek.org/teaching-learning/opinion-heres-whats-wrong-with-blooms-taxonomy-a-deeper-learning-perspective/2018/03); [Tes: why every teacher should read the revised taxonomy](https://www.tes.com/magazine/article/why-every-teacher-should-read-revised-blooms-taxonomy)

**Background facts [unverified in this session, standard in the literature]:**
- The 1956 *Taxonomy of Educational Objectives, Handbook I: Cognitive Domain* was edited by Benjamin Bloom with Max Engelhart, Edward Furst, Walker Hill, and David Krathwohl. Its six categories: Knowledge, Comprehension, Application, Analysis, Synthesis, Evaluation. **[unverified]**
- In the 2001 revision, Knowledge became Remember, Comprehension became Understand, Synthesis was renamed Create and moved above Evaluate, and the six process categories were subdivided into 19 specific cognitive processes (e.g., recognizing and recalling under Remember; executing and implementing under Apply). The revision states that the categories may overlap and are not a strict cumulative hierarchy. **[unverified]**
- Metacognitive knowledge = strategic knowledge, knowledge about cognitive tasks, and self-knowledge. **[unverified]**
- Affective domain: Krathwohl, Bloom & Masia (1964), with the levels receiving, responding, valuing, organization, and characterization by a value. Psychomotor domain: never completed by the Bloom group. Common versions are Simpson (1972), Dave (1970), and Harrow (1972). **[unverified]**
- Measurable objectives are usually written in Mager's (1962) "condition – performance – criterion" format, or as ABCD (Audience, Behavior, Condition, Degree), using observable verbs and avoiding "know" or "understand." **[unverified]**

### Inferences
- **Mapping to Chuka (my synthesis):**
  - *Remember / factual:* state that "since" takes a point in time and "for" takes a duration.
  - *Understand / conceptual:* explain why "have" (possession or experience) isn't used in the continuous form, or classify sentences as correct or incorrect.
  - *Apply / procedural (the core target):* in a spoken answer to "Tell me about your experience," produce "I have two years of experience" / "I have been working at X for two years," with zero target errors in a 60-second response, 7 days after the lesson. Spoken fluency under time pressure is closer to automatized procedural skill (psychomotor or "skill" learning) than to higher-order cognition. "Create" in Bloom's sense is not the main goal.
  - *Analyze / evaluate:* spot the slip in a recording of another candidate, then self-review one's own transcript (metacognitive knowledge supports self-monitoring and self-repair).
  - *Affective domain (receiving → valuing):* willingness to speak, and lower anxiety, measured by self-report or by attempts and retries.
- Example measurable objective for Chuka: "Given an interview question about work experience (condition), the learner will say a duration statement using 'for' + duration with present perfect or a simple 'have' (behavior) without using 'since + duration' or 'am having' in at least 4 of 5 responses at the day-7 re-check (criterion)."
- Because the hierarchy isn't strict, Chuka doesn't need to march learners through "remember" before "apply." Speaking practice can start quickly, with brief rule explanations (focus on form) inserted as needed.

### Gaps
- I could not retrieve Krathwohl (2002) or the 2001 book directly (PDF 404). The list of 19 subprocesses and the metacognitive definitions are from memory **[unverified]**.
- I found no study that specifically validates Bloom levels for L2 speaking.

---

## Gagné's nine events of instruction, internal processes, five learning outcomes, and conditions of learning

### Takeaway
Gagné (*The Conditions of Learning*, first edition 1965) argued that different learning outcomes need different internal and external conditions. The nine events are external instructional steps meant to support internal information-processing stages. The five outcome types are verbal information, intellectual skills, cognitive strategies, motor skills, and attitudes. The nine events map closely onto a 10–16 minute Chuka unit. The model is a prescriptive framework derived from information-processing theory. Direct experimental validation of the full nine-event sequence is limited.

### Cited Findings
- The nine events, as adapted from Gagné, Briggs & Wager (1992), *Principles of Instructional Design* (4th ed.): (1) gain attention, (2) inform learners of objectives, (3) stimulate recall of prior learning, (4) present the content, (5) provide learning guidance, (6) elicit performance (practice), (7) provide feedback, (8) assess performance, (9) enhance retention and transfer. NIU dates the events to 1965 and says they "address the mental conditions for learning." It gives examples such as scaffolding, mnemonics, and examples/non-examples for event 5, and confirmatory, evaluative, remedial, or descriptive feedback for event 7. — [NIU CITL: Gagné's Nine Events](https://www.niu.edu/citl/resources/guides/instructional-guide/gagnes-nine-events-of-instruction.shtml)
- Gagné's five major categories of learning: verbal information, intellectual skills, cognitive strategies, motor skills, and attitudes. The focus of his theory is on intellectual skills. — [Wikipedia: Conditions of Learning](https://www.wikipedia.org/wiki/Conditions_of_Learning); [Simply Psychology: Gagné](https://www.simplypsychology.org/conditions-of-learning-gagne.html)
- Each event corresponds to a cognitive process: gaining attention maps to *reception*, informing objectives to *expectancy*, and stimulating recall to *retrieval* (of prior knowledge into working memory). — [EduTech Wiki: Nine events](https://edutechwiki.unige.ch/en/Nine_events_of_instruction); [Wikipedia: Conditions of Learning](https://www.wikipedia.org/wiki/Conditions_of_Learning)
- Background on Gagné's systematic design work. — [BYU Open: Robert Gagné and systematic design](https://open.byu.edu/id/robert_gagn_and_systematic_design)

**Full event-to-process mapping as commonly given [unverified this session]:** 1 attention → reception; 2 objectives → expectancy; 3 recall → retrieval to working memory; 4 content → selective perception; 5 guidance → semantic encoding; 6 performance → responding (retrieval); 7 feedback → reinforcement; 8 assessment → retrieval as a cue; 9 retention/transfer → generalization. Intellectual skills have their own internal hierarchy: discriminations → concepts → rules → higher-order rules (problem solving). Gagné's learning hierarchies mean that prerequisite skills must be taught first. **[unverified]**

### Inferences
- **A Chuka unit on the nine events (my synthesis, about 12 minutes):**
  1. *Attention:* replay the learner's own clip saying "I am having 2 years experience," with an HR-style reaction.
  2. *Objective:* "By the end, you'll say your experience the way interviewers expect, and we'll check again in 7 days."
  3. *Recall:* elicit what they already know (have vs. having; for vs. since).
  4. *Content:* contrastive minimal pairs and 2–3 model answers.
  5. *Guidance:* a rule card ("since + point in time; for + length"), a mnemonic, and non-examples.
  6. *Performance:* controlled → semi-controlled → free interview answers, all spoken.
  7. *Feedback:* immediate, preferably prompts (see the SLA section).
  8. *Assessment:* an end-of-unit spoken check.
  9. *Retention/transfer:* the 7-day re-check, varied interview questions, and a push to use the form in new contexts.
- Gagné's outcome types imply that Chuka's slips involve several outcomes at once. The rule is verbal information. Applying it is an intellectual skill (a rule). Self-monitoring is a cognitive strategy. Articulatory fluency is close to a motor skill. Confidence and willingness to speak are attitudes. Each needs different conditions: rehearsal and automatization for motor and rule skills, models and success experiences for attitudes.

### Gaps
- The full event-to-process list beyond the first three was not confirmed in a retrieved source.
- I found no RCT or meta-analysis that tests the nine-event sequence as a whole against alternatives. Its support is theoretical (information-processing models) and comes from wide practitioner adoption.

---

## Related models: Merrill, Kirkpatrick/Phillips, backward design, constructive alignment, ARCS, CEFR

### Takeaway
Merrill's First Principles (2002) synthesize earlier design theories into task-centered, activation, demonstration, application, and integration principles, which fit "practice the real interview answer." Kirkpatrick's four levels (reaction, learning, behavior, results), plus Phillips's ROI level, give an evaluation ladder, but the levels are not causally linked (Holton 1996; Alliger & Janak 1989). Keller's ARCS supplies motivational design. The CEFR Companion Volume (2020) supplies calibrated grammatical-accuracy descriptors. Backward design and constructive alignment both say to define the outcome and the evidence first, then align activities. I could not source those two this session (see Gaps).

### Cited Findings
- **Merrill (2002)**, "First Principles of Instruction," *Educational Technology Research and Development* 50(3), 43–59. Merrill reviewed instructional design theories to find the prescriptive principles they share. Learning is promoted when learners engage in solving real-world problems, when existing knowledge is activated, when new knowledge is demonstrated, when it is applied by the learner, and when it is integrated into the learner's world. The principles are "design oriented or prescriptive rather than learning oriented or descriptive" and can be used "in any delivery system." — [Springer: Merrill 2002](https://link.springer.com/doi/10.1007/BF02505024); [Wikipedia: First Principles of Instruction](https://www.wikipedia.org/wiki/First_Principles_of_Instruction)
- Merrill later called the task-centered principle central. He distinguishes task-centered learning from problem-based learning. A 2013 book elaborates implementation. — [EduTech Wiki: First principles](https://edutechwiki.unige.ch/en/First_principles_of_instruction); [BYU Open: Using the First Principles](https://open.byu.edu/lidtfoundations/using_the_first_principles_of_instruction)
- **Kirkpatrick vs. Phillips:** In 1996 Jack Phillips argued that Kirkpatrick's model did not quantify return. He added Level 5 (ROI) and renamed Level 3 "application" and Level 4 "business impact." Kirkpatrick disagreed and placed ROI within Level 4. Kaufman argued that a fifth level should instead cover societal or external-client impact. — [UBC MET wiki: Approaches to corporate training assessment](https://wiki.ubc.ca/MET:Approaches_to_Corporate_Training_Assessment); [ROI Institute comparison](https://roiinstitute.net/wp-content/uploads/2017/10/Comparison-of-Kirkpatrick-and-Phillips-1.pdf)
- **Criticism:** Holton (1996, "The flawed four-level evaluation model," *HRDQ*) argued that the four levels form a taxonomy, not a model, because there is no causal relationship between levels. Alliger & Janak (1989) rejected the assumptions that each level is caused by the one below it. — [UBC MET wiki](https://wiki.ubc.ca/MET:Approaches_to_Corporate_Training_Assessment); [ATD: Who's afraid of Kirkpatrick's four levels](https://td.org/content/newsletter/whos-afraid-of-kirkpatricks-four-levels)
- **Keller's ARCS:** ARCS stands for Attention, Relevance, Confidence, Satisfaction. It is a method for improving the motivational appeal of instruction, first introduced around 1979 and developed in Keller (1987), and grounded in expectancy-value theory. It has become a "central reference" in motivation research. — [Keller 1987, Development and Use of the ARCS Model (TU Delft copy)](https://ocw.tudelft.nl/wp-content/uploads/Development-and-Use-of-the-ARCS-Model-of-Instructional-Design.pdf); [EBSCO: Keller's ARCS](https://www.ebsco.com/research-starters/social-sciences-and-humanities/kellers-arcs-model)
- **CEFR Companion Volume (Council of Europe, 2020)** contains the complete updated set of illustrative descriptors and replaces the 2001 set. It includes a Grammatical Accuracy scale. Its rationale: accuracy drops during complex tasks, inaccuracy *increases* around B1 as learners become more independent and creative, and accuracy does not grow linearly. The scale tracks control of a specific repertoire (A1–B1), prominence of mistakes (B1–B2), and degree of control (B2–C2). — [CoE CEFR Companion Volume 2020](https://rm.coe.int/common-european-framework-of-reference-for-languages-learning-teaching/16809ea0d4) (search result linked as [rm.coe.int/16809ea0d4](https://rm.coe.int/16809ea0d4))
- Secondary adaptations of CEFR descriptors (verify verbatim against the CoE PDF): B2 learners show "a relatively high degree of grammatical control," do not make errors that cause misunderstanding, and can correct most of their own mistakes. B1 learners keep going comprehensibly, but pausing for grammatical and lexical planning and repair is evident in longer free production. — [Durham CEFR summary](https://www.dur.ac.uk/media/durham-university/research-/research-centres/centre-for-foreign-language-study/downloads/CEFR.pdf); [CoE 2018 Companion Volume](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2018/1680787989)

### Inferences
- **Kirkpatrick for Chuka:**
  - L1: post-unit rating and perceived relevance.
  - L2: end-of-unit spoken accuracy on the target slip.
  - L3: day-7 re-check accuracy in *free* interview speech. This is Chuka's built-in transfer measure, but it's still within the app; true L3 would be use in real interviews.
  - L4: interview callbacks or offers (self-reported).
  - L5/ROI: cost per learner relative to placement value. The relevance is mostly B2B, e.g., placement agencies and colleges.
  - Holton's critique warns against assuming high L1 satisfaction predicts L3 transfer. Measure each level.
- **ARCS for Chuka:**
  - A: hear your own slip.
  - R: framed explicitly as "interviewers notice this."
  - C: small achievable drills, with a visible before/after.
  - S: a day-7 "fixed" badge and a shareable improvement.
- **CEFR for Chuka:** the "prominence of mistakes (B1–B2)" band matches Chuka's goal of removing *noticeable* errors. Units can target B1→B2 grammatical-accuracy descriptors. A B1 learner's error rate may rise as they speak more freely, which is a measurement caveat for the 7-day re-check.
- **Backward design / constructive alignment for Chuka:** state the outcome ("say X correctly in an interview answer"), define the evidence first (day-7 free-speech re-check), then design the activities (spoken production, not multiple-choice quizzes). Assessing only recognition would be misaligned.

### Gaps
- **Backward design (Wiggins & McTighe, *Understanding by Design*, ASCD, 1998; 2nd ed. 2005):** three stages, (1) identify desired results, (2) determine acceptable evidence, (3) plan learning experiences and instruction. **[unverified this session; no source retrieved]**
- **Constructive alignment (John Biggs, 1996, *Higher Education* 32; *Teaching for Quality Learning at University*, with Tang):** intended learning outcomes, teaching/learning activities, and assessment tasks are aligned. Learners "construct" meaning through relevant activities. **[unverified this session; no source retrieved]**
- Merrill's own 2002 paper presents the principles as derived from a review of theories, not from new experiments. Later empirical tests exist (e.g., Frick et al. survey-based studies) but I did not retrieve them. **[unverified]**
- I did not confirm whether Alliger et al. (1997, meta-analysis) found low correlations among levels (commonly reported as weak correlations between reaction and learning or behavior). **[unverified]**

---

## SLA evidence for spoken grammar: focus on form, corrective feedback, the output hypothesis, spacing and retrieval

### Takeaway
Oral corrective feedback works overall (Li 2010: a medium effect maintained over time). Prompts, which push learners to self-repair (elicitation, metalinguistic clues, clarification requests, repetition), outperform recasts in classroom studies (Lyster & Saito 2010), and recasts rarely produce learner repair (Lyster & Ranta 1997). Swain's output hypothesis supports making learners *speak* the form, not just hear it. Spaced practice has a medium-to-large benefit in L2 learning, and longer gaps win on delayed tests (Kim & Webb 2022). That supports a 7-day re-check, which also works as retrieval practice.

### Cited Findings
- **Lyster & Ranta (1997)**, *Studies in Second Language Acquisition* 19, 37–66. They coded 18.3 hours of four French-immersion classrooms (grades 4–5) and found six feedback types: explicit correction, recasts, clarification requests, metalinguistic feedback, elicitation, and repetition. Recasts were by far the most common type, at about 55% of feedback moves. The others were elicitation about 14%, clarification requests 11%, metalinguistic feedback 8%, explicit correction 7%, and repetition 5%. Recasts were the least likely to lead to student-generated repair. Elicitation and the other types that push the learner to correct themselves were more successful. Uptake was coded as "with repair" vs. "needs repair." — [McGill eScholarship (Lyster papers)](https://escholarship.mcgill.ca/downloads/0p096b851); [CARLA ACIE bridge article](https://archive.carla.umn.edu/immersion/acie/vol1/Bridge1.3.pdf); [Cambridge: Lyster, Saito & Sato, Oral corrective feedback in SL classrooms](https://www.cambridge.org/core/journals/language-teaching/article/abs/oral-corrective-feedback-in-second-language-classrooms/B33FC71C12A1317DCA0CE704B7B0BC00)
  - Correction to the brief: the journal volume is often given as 19 (1997). One search summary said "SSLA, 20" **[conflict noted; 19(1) is the standard citation, unverified]**. The "prompts" grouping was named later by Lyster (2004) **[unverified]**.
- **Li (2010)**, "The effectiveness of corrective feedback in SLA: A meta-analysis," *Language Learning* 60(2), 309–365. It found a medium overall effect for corrective feedback, and the effect was maintained over time. Implicit feedback was better maintained than explicit feedback at delayed tests. Lab studies showed larger effects than classroom studies. It covered both lab and classroom studies. — [Search summary of Li 2010; Cambridge/McGill listings](https://escholarship.mcgill.ca/downloads/6w924g64b)
  - Commonly reported figures: 33 primary studies and an overall effect of about d = 0.61 **[unverified; Wiley page returned 403]**.
- **Lyster & Saito (2010)**, "Oral feedback in classroom SLA: A meta-analysis," *SSLA* 32, 265–302. It covered 15 classroom studies (N = 827). Effects were larger for prompts than recasts, and largest on measures that elicit free constructed responses. One report says recasts had medium effects and prompts had large ones. — [Cambridge: Lyster & Saito 2010](https://resolve.cambridge.org/core/journals/studies-in-second-language-acquisition/article/oral-feedback-in-classroom-sla/4999EE1C8379B2BF026B148EAF373CA1)
- **Swain's output hypothesis** (proposed in 1985, from French-immersion students whose speech stayed grammatically inaccurate despite years of comprehensible input). It has three functions:
  - (1) *Noticing/triggering:* learners notice gaps between what they want to say and what they can say.
  - (2) *Hypothesis testing:* an utterance tests a hypothesis, and feedback allows reprocessing.
  - (3) *Metalinguistic/reflective:* conscious reflection on the language system while solving output problems.
  The empirical record on the noticing function is mixed ("many of the studies did not show a noticing"). — [Wikipedia: Comprehensible output](https://en.wikipedia.org/wiki/Comprehensible_output); [Cambridge SSLA: Testing the output hypothesis (Izumi & Bigelow)](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/testing-the-output-hypothesis/8437C53035A5FD15BD985463E5428B36); [Wikipedia: Merrill Swain](https://en.wikipedia.org/wiki/Merrill_Swain)
- **Kim & Webb (2022)**, "The effects of spaced practice on second language learning: A meta-analysis," *Language Learning* 72(1), 269–319, DOI 10.1111/lang.12479. It covered 48 experiments, 98 effect sizes, and 3,411 participants. Spacing had a medium-to-large benefit overall. Short and long gaps were similar on immediate posttests, but longer spacing was superior on delayed posttests. Equal and expanding schedules did not differ significantly. Effects were moderated by learning target, number of sessions, and retention interval. — [British Library record](https://eld.bl.uk/catalog/100152978253_0x000001); [Bohrium abstract](https://www.bohrium.com/en/paper-details/the-effects-of-spaced-practice-on-second-language-learning-a-meta-analysis/813033326355939328-6763)
- A 2026 paper in *SSLLT* cites Kim & Webb as the main quantitative review showing spaced learning generally beats massed learning in L2. A 2022 *SSLLT* commentary calls for more research, especially on grammar rather than vocabulary. — [AMU Press SSLLT](https://pressto.amu.edu.pl/index.php/ssllt/article/download/49487/44378/139556); [UB repository](https://diposit.ub.edu/server/api/core/bitstreams/911f8da8-9666-4917-9411-c9ae6754cd7b/content)

**Background [unverified this session]:** *Focus on form* (Long, 1991) means briefly drawing learners' attention to linguistic form *within* meaning-focused communication, in contrast to *focus on forms* (a decontextualized grammar syllabus). Norris & Ortega (2000), a meta-analysis in *Language Learning*, found that explicit L2 instruction was generally more effective than implicit instruction and that effects were durable. Most L2 spacing studies target vocabulary. Grammar-spacing evidence is thinner and mixed (e.g., Rogers 2017; Suzuki & DeKeyser 2017 on spacing in morphosyntax).

### Inferences
- **Design implications for Chuka:**
  - (a) Default to *prompts* in spoken drills. Ask "Two years ___ experience? Try again." or show a metalinguistic hint ("'have' for experience isn't used with -ing") and make the learner re-say the sentence. Use recasts as a fallback after 2 failed attempts. This follows Lyster & Ranta and Lyster & Saito.
  - (b) Measure on *free constructed responses* (interview answers), because that is where prompt effects were largest and where the real interview need lies.
  - (c) The 7-day re-check is consistent with Kim & Webb's finding that longer gaps help delayed retention. It also works as retrieval practice, not only measurement. Add at least one interim spaced retrieval (e.g., day 2–3), because the number of sessions moderated the effect.
  - (d) Use Swain's output functions: force the learner to *produce* the target in an interview context so they notice the gap.
  - (e) Watch for an automation gap. Learners may know the rule (declarative knowledge) and still slip under interview pressure, so the units need timed, communicative repetitions.
- Lab effects exceed classroom effects (Li 2010). A one-to-one app is closer to lab conditions, which might favor feedback efficacy, but app effects are not established by these meta-analyses.
- The CEFR note that error rates rise around B1 suggests the 7-day re-check should control for task difficulty (comparable prompts) to avoid false "regression."

### Gaps
- Exact effect sizes for Li (2010) were not retrieved, and Li did not break out recasts vs. prompts in the summaries I found.
- I found no meta-analysis specifically on *ASR- or app-delivered* oral corrective feedback for grammar in this session. Studies on computer-mediated feedback exist, but I did not retrieve them.
- Spacing evidence for *morphosyntax in speaking*, as opposed to vocabulary, is thinner. I did not retrieve grammar-specific spacing studies.
- I found no source on the specific Indian English features ("since 2 years," "am having") as interlanguage or regional-variety features. Whether these count as "errors" or as Indian English norms is a sociolinguistic framing issue that the product should handle sensitively.
