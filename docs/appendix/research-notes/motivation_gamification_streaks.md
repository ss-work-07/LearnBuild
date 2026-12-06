# Motivation Science, Gamification & Streaks in Learning Products (Duolingo case study)

Research date: 2026-12-07. Evidence-quality labels used throughout:
- **[PEER]**: peer-reviewed independent research
- **[CO-PEER]**: peer-reviewed but authored or funded by the company
- **[CO]**: company-reported (blog, shareholder letter, press release), not independently audited except where it comes from SEC filings
- **[2ND]**: secondary or aggregator source; treat with caution

---

## 1. Self-Determination Theory and the overjustification / undermining effect

### Takeaway
SDT predicts that rewards perceived as *controlling* (tangible, expected, tied to doing the task) undermine intrinsic motivation, while *informational* feedback (verbal praise, competence signals) can enhance it. The 1999 meta-analysis supports this, though the size and practical importance of the effect are contested (Cameron & Pierce). For learning apps, this means streak, XP and league mechanics that make people feel controlled are a risk to intrinsic interest. Competence feedback and real autonomy are the safer levers.

### Cited Findings
- **[PEER]** Deci, Koestner & Ryan (1999), *Psychological Bulletin*, meta-analysis of 128 experiments. Engagement-contingent, completion-contingent and performance-contingent rewards significantly undermined free-choice intrinsic motivation (d = −0.40, −0.36, −0.28 respectively), as did all rewards, all tangible rewards and all expected rewards. Tangible rewards were more harmful for children than for college students. — [PubMed abstract](https://pubmed.ncbi.nlm.nih.gov/10589297/); [full text PDF](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf)
- **[PEER]** The same paper reports that verbal rewards (positive feedback) *enhanced* intrinsic motivation and that unexpected tangible rewards did not undermine it. The commonly cited figures are d ≈ +0.33 for verbal rewards and d ≈ −0.34 for all tangible rewards. I did not confirm these exact numbers in this session; check them against the abstract or PDF linked above.
- **[PEER, contested]** Cameron & Pierce (1994) concluded the undermining effect was "minimal and largely inconsequential for educational policy." Deci, Koestner & Ryan (2001, *Review of Educational Research*) replied that the earlier analysis "used some inappropriate procedures and made numerous errors." Cameron, Banko & Pierce later concluded that negative effects are limited to *high-interest tasks* when rewards are *tangible, expected, and loosely tied to performance*. Eisenberger, Pierce & Cameron (1999) published a comment in *Psych Bulletin*: "negative, neutral and positive." — [Deci et al. 2001 RER](https://selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf); [Cameron et al.](https://link.springer.com/doi/10.1007/BF03392017); [SAGE RER](https://journals.sagepub.com/doi/10.3102/00346543071001001)
- **[PEER]** In a classroom study, Hanus & Fox (2015, *Computers & Education*) gave one course badges, a leaderboard and coins and compared it with a non-gamified course over 16 weeks (N ≈ 71, measured at 4 time points). Gamified students became *less* intrinsically motivated, satisfied and empowered over time. They also scored lower on the final exam, and that effect was mediated by the drop in intrinsic motivation. The authors suggest rewards undermined interest in a task that was already interesting. The sample is small, and later studies are mixed: a 2018 experiment found no effect of badges or leaderboards on performance. — [dblp record](https://dblp.org/rec/journals/ce/HanusF15); [PMC review citing mixed findings](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916940)
- **[PEER]** Hadi Mogavi et al. (2022, ACM Learning@Scale) analysed years of Duolingo forum posts and interviewed 15 users. They document "gamification misuse": users become fixated on XP, leagues and streaks and are distracted from learning, which "wastes users' precious time and negatively impacts their learning performance." — [arXiv 2203.16175](https://arxiv.org/abs/2203.16175)

### Inferences
- **Mapping to SDT.** Duolingo-style mechanics line up with SDT needs as follows:
  - *Competence*: progress bars, XP and leveling.
  - *Relatedness*: Friend Streaks, leagues, Duo as a character.
  - *Autonomy*: weakest of the three. Streaks and guilt-trip notifications are arguably *controlling*, which is the condition under which undermining is most likely.
- **Most at risk.** The Cameron/Pierce boundary conditions (high-interest task, expected and loosely performance-tied rewards) describe exactly the learners who are *already* intrinsically interested in a language. They may be most vulnerable to "streak for streak's sake."
- **Design implication.** Rewards should be informational (tell the learner they are getting better) rather than controlling (tell them they must come back). Rewards should also be tied to real performance, not just showing up.

### Gaps
- I found no SDT-grounded RCT that isolates Duolingo's own mechanics, such as a streak versus no-streak comparison measuring intrinsic motivation afterwards.
- I did not verify the d-values for verbal rewards and all-tangible rewards directly from the PDF this session.

---

## 2. Gamification meta-analyses: learning versus engagement

### Takeaway
Gamification produces small-to-moderate positive average effects in education. The largest effect is on cognitive (learning) outcomes, and only that one held up in the high-rigor subset; motivational and behavioral effects are smaller and less stable. Effects depend heavily on context and design, with social, collaborative and narrative elements acting as moderators. Early reviews were "mostly positive, but context-dependent."

### Cited Findings
- **[PEER]** Sailer & Homner (2020), *Educational Psychology Review* 32:77–112, random-effects meta-analysis:

  | Outcome | Hedges' g | k (studies) | N |
  |---|---|---|---|
  | Cognitive | 0.49 | 19 | 1,686 |
  | Motivational | 0.36 | 16 | 2,246 |
  | Behavioral | 0.25 | 9 | 951 |

  Only the cognitive effect stayed stable in the high-rigor subsample. For behavioral outcomes, *game fiction* and *social interaction* were significant moderators. Competition *combined with collaboration* looked beneficial for motivational outcomes. — [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w); [open PDF](https://opus.bibliothek.uni-augsburg.de/opus4/files/109056/109056.pdf)
- **[PEER]** Hamari, Koivisto & Sarsa (2014, HICSS) reviewed peer-reviewed empirical gamification studies. Most reported positive effects for *some* motivational affordances, but results depended heavily on context and on the users. A secondary summary says 24 studies were included; I did not verify that count in the original. — [Aalto portal](https://research.aalto.fi/en/publications/does-gamification-work-a-literature-review-of-empirical-studies-o/); [Drimify summary [2ND]](https://drimify.com/en/resources/gamification-hamari-koivisto-sarsa-review/)
- **[PEER]** Counter-evidence: Hanus & Fox (2015), above. A natural experiment on GitHub also offers "cautionary evidence": when GitHub removed its streak counter, developer behavior changed. — [arXiv 2006.02371](https://arxiv.org/pdf/2006.02371)

### Inferences
- **Engagement is the weaker effect.** Meta-analytic support for gamification raising *behavioral engagement* (g = 0.25, unstable) is weaker than for learning gains (g = 0.49), even though commercial apps use gamification mainly for engagement. The academic studies are mostly short classroom interventions, not long-term consumer apps.
- **Social plus collaborative beats pure competition.** This supports features like Friend Streaks and Friends Quests over pure leaderboard competition.

### Gaps
- I did not retrieve post-2020 meta-analyses (e.g., 2023 *ETR&D* paper s11423-023-10337-7 on intrinsic motivation), so I cannot quote their effect sizes.
- Long-horizon (6+ months) gamification effects on learning in consumer apps are largely unstudied independently.

---

## 3. Streaks: psychology, broken streaks, streak freezes, and Duolingo's experiments

### Takeaway
Independent lab research shows that streaks motivate continued behavior and that *broken* streaks demotivate disproportionately; letting people repair a streak softens the blow. Duolingo's own A/B tests (company-reported) show that streak-protecting and streak-celebrating features give retention lifts, usually small (+0.4% to +3%) and occasionally large (Streak Wager +14% D7). The streak is widely described internally as Duolingo's most important retention feature. The broader growth story relied on leagues, notifications and a retention-focused growth model as well.

### Cited Findings — independent research
- **[PEER]** Silverman & Barasch (2023), "On or Off Track: How (Broken) Streaks Affect Consumer Decisions," *Journal of Consumer Research*. Broken streaks reduce subsequent engagement because people feel they have failed the goal. The effect was **diminished when participants could repair the streak**, which supports the logic of a streak freeze or repair. The studies used short streaks in lab or fitness-app settings, so generalization to long streaks is uncertain. The authors suggest not drawing attention to broken streaks and defining streaks more flexibly (e.g., weekly). — [Psychology Today summary](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation); [UDaily](https://udel.edu/udaily/2024/march/power-of-streaks-motivation-jackie-silverman); [INSEAD Knowledge](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive)
- **[PEER]** Separate work by Marissa Sharif (Wharton) and colleagues on "the motivating power of streaks" finds streaks increase productivity and persistence. — [Wharton faculty page](https://faculty.wharton.upenn.edu/?p=49133); [Wharton podcast](https://knowledge.wharton.upenn.edu/podcast/ripple-effect/easy-as-1-2-3-the-motivating-power-of-streaks-marissa-sharif/)
- **[2ND citing PEER]** Per The Decision Lab, streak research shows users may value *extending the streak* over the underlying activity ("streak creep"). — [The Decision Lab](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)
- **"What-the-hell effect."** This term comes from dieting research (Polivy & Herman, counter-regulation). I found **no source this session that tests it specifically for app streaks**. The broken-streak demotivation finding above is the closest evidence.

### Cited Findings — Duolingo company-reported experiments and metrics [CO]

**Streak count**
- In January 2022, over **6 million** people were on a 7+ day streak. Learners who reach a 7-day streak are **3.6x more likely to complete their course**. This is correlational and subject to selection bias. — [Duolingo blog, Mansur, 2022-01-31](https://blog.duolingo.com/how-duolingo-streak-builds-habit)

**Streak Freeze**
- Allowing learners to equip **two Streak Freezes** instead of one raised daily active learners by **+0.38%**. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- A "Streak Freeze reduced churn 21% for at-risk users" figure circulates in a portfolio case study, but I could not trace it to a primary source. **Do not cite it.** — [portfolio [2ND]](https://jiwonvyoo.github.io/portfolio/case/duolingo/duo.html)

**Streak animation**
- A new streak-extension animation raised day-7 retention of brand-new learners by **+1.7%**. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)

**Decoupling the streak from the daily goal**
- Separating the daily goal from the streak raised **Day-14 retention by +3.3% (relative)** and daily active learners by **+1%**. — [Duolingo blog, "Improving the streak"](https://blog.duolingo.com/improving-the-streak)

**Streak Wager**
- Users bet gems on keeping their streak. This produced statistically significant D1, D7 and D14 retention gains, with **D7 up +14%**. — [making.duolingo.com](https://making.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals)

**Friend Streak**
- Learners with at least one Friend Streak are **22% more likely to complete their daily lesson**. This is likely correlational. — [Duolingo blog](https://blog.duolingo.com/friend-streak/); [product lessons post](https://blog.duolingo.com/product-lessons-friend-streak/)
- Q4/FY2024 shareholder letter: "over **10 million** users now maintain streaks of one year or longer" and "**one-third of DAUs** have a Friend Streak." An earlier letter said one in five DAUs had a 365+ day streak. — [Duolingo IR static file](https://investors.duolingo.com/static-files/99006c40-d8cf-41ca-b5b1-c5cb1fa5ba88) (as reported via search; exact letter attribution was not re-verified this session)

**Mazal's growth retrospective** (former CPO Jorge Mazal, guest post, Feb 2023)
- DAU grew **4.5x over 4 years** after growth had slowed to single digits year over year by mid-2018.
- The growth model was built on **CURR (current user retention rate)**, the share of users active today who were also active on at least one of the prior 6 days.
  - In simulation, CURR had **5x** the impact on DAU of the next-best metric.
  - CURR rose **21%** over four years, cutting daily churn of the best users by **>40%**.
- **Leaderboards/leagues** raised overall learning time **+17%** and **tripled** the number of highly engaged learners (≥1 hour/day, 5 days/week).
- The share of DAU with a 7+ day streak rose almost **3x, to more than half of DAU**.
- A gamification "moves counter" test was **neutral**, and the referral program added only **+3%** new users.
- **Notifications policy:** protect the channel; do not increase volume without strong justification and CEO approval.
- Source: [Lenny's Newsletter, Mazal 2023](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)

**Notification bandit** (**[CO-PEER]** Yancey & Settles, KDD 2020)
- The "Recovering Difference Softmax" bandit, which accounts for template novelty and recovery and for conditional eligibility, optimized millions of daily practice reminders. It produced **+0.5% total DAU** and **+2% new-user retention** over a strong baseline.
- Offline, treating template × UI-language as arms beat one-template-per-arm (+1.8% vs +1.2% reward lift). Always reusing the last template *hurt* reward by 0.5%, which is evidence of novelty decay.
- Duolingo released 200M notification examples (35 days) for replication.
- Source: [Duolingo Research PDF](https://research.duolingo.com/papers/yancey.kdd20.pdf); [Duolingo blog on Duo AI](https://blog.duolingo.com/hi-its-duo-the-ai-behind-the-meme/)

### Cited Findings — Duolingo headline metrics (SEC-filed shareholder letters [CO, audited financials])

**Q3 2026** (quarter ended 2026-09-30, letter dated 2026-11-03)

| Metric | Q3 2025 | Q3 2026 | YoY |
|---|---|---|---|
| DAU | 50.5M | 64.9M | +29% |
| MAU | 135.3M | 153.1M | +13% |
| DAU/MAU (my calculation, not company-reported) | 37.3% | 42.4% | — |
| Paid subscribers | 11.5M | 13.1M | +14% |
| Revenue | $271.7M | $309.0M | +14% |
| Total bookings | $281.9M | $316.1M | +12% |

- The company ran "hundreds of experiments … like notifications and streaks" aimed at retention and DAU, with no per-experiment figures.
- Duo appeared in game partnerships (Brawl Stars, Eggy Party) that brought "millions of new and returning users."
- The share of exercises answerable by speaking "has doubled" since the start of the year. AI Video Call is rolling out to all Super subscribers by year-end 2026.
- Duolingo Max is being sunset, and the company is "gradually leaning more into monetization." FY2026 revenue guidance is $1,221M (+18%).
- Source: [Q3 2026 shareholder letter (SEC 8-K)](https://www.sec.gov/Archives/edgar/data/0001562088/000162828026069474/q3fy26duolingo9-30x26share.htm)
- DAU growth by quarter in 2026: Q1 21%, Q2 23%, Q3 29% (analyst summary). An approximately $11M bonus accrual is tied to DAU targets. — [Earnings Whispers [2ND]](https://www.earningswhispers.com/article/DUOL/r1296)
- Chess DAU of 10 million appears only in a Japanese call summary [2ND]; I could not verify it in the letter. — [Business Insider Japan](https://www.businessinsider.jp/article/2611-earnings-duolingo-inc-q3-2026-earnings-call-summary/)

### Inferences
- Most individual streak tweaks give small effects (well under 2%). Duolingo's advantage comes from compounding **hundreds** of such wins, and that requires very large-scale A/B testing infrastructure. A smaller product cannot detect +0.4% effects.
- The two biggest reported effects are:
  - **Streak Wager (+14% D7)**: commitment device plus loss aversion.
  - **Leagues (+17% learning time)**: social competition.
- Streak Freeze and "repair" mechanics are supported both by Duolingo's data and by Silverman & Barasch's finding that repairability blunts broken-streak demotivation.
- A rising DAU/MAU (37% → 42%) is consistent with habit-formation mechanics working at scale. It is a company-wide outcome, though, and cannot be attributed to streaks specifically.
- Correlational statements ("7-day streak users 3.6x more likely to complete") are likely confounded by self-selection of motivated users, as Mazal himself acknowledges.

### Gaps
- I found no independent peer-reviewed study of Duolingo streak or freeze effects.
- I found no Duolingo-published data on what happens to users *after* a long streak breaks (churn rate post-break).
- I did not retrieve a 2025 or 2026 streak count from the letters; the latest verified figure is the >10M year-long streaks from the FY2024 letter.

---

## 4. Does Duolingo usage translate to learning?

### Takeaway
Evidence exists but is mostly company-funded or company-authored. It suggests completers of early units reach roughly novice-high to intermediate-low reading and listening, comparable to 4 semesters of university study on those skills. Independent studies are small. Critics point to huge variance, selection of completers, thin input, and weaker speaking and writing outcomes.

### Cited Findings
- **[CO-funded]** Vesselinov & Grego (2012) studied English speakers with some prior Spanish. About **34 hours** of Duolingo (95% CI 26–49 h) covered the equivalent of a first college semester of Spanish. Duolingo funded the study; the authors say data collection was independent. — [TechCrunch 2013](https://techcrunch.com/2013/01/17/study-learning-spanish-with-duolingo-can-be-more-effective-than-college-classes-or-rosetta-stone/amp); [report via Scribd](https://www.scribd.com/doc/295554832/DuolingoReport-Final)
- **[Critique]** A critique attributed to Krashen notes the following from the same data. The attribution is by document title only. — [Scribd](https://www.scribd.com/doc/311656246/krashen-does-duolingo-trump-pdf)
  - Mean time on app was 22 h, and 25% of participants used it ≤8 h.
  - Mean gain was 8.1 points/hour, but the **median was 3.9** with SD 12.1. The headline overstates the typical learner.
- **[CO-PEER]** Jiang, Rollinson, Plonsky, Gustafson & Pajak (2021), *Foreign Language Annals* 54(4):974–1002. Adult learners who completed beginner Spanish or French reached **Intermediate Low reading** and **Novice High listening**, comparable to university students at the end of the **4th semester**. Plonsky is an external academic; the other authors are Duolingo staff. — [NAU experts page](https://experts.nau.edu/en/publications/evaluating-the-reading-and-listening-outcomes-of-beginning-level-/)
- **[CO]** A Duolingo report (DRR-21-03, Nov 2021) found the first 7 units comparable to 5 university semesters in reading and listening (n = 208 Spanish, 132 French). A related report (DRR-21-02) found that over half of completers of 5 units met curriculum expectations in *speaking*. — [Duolingo whitepaper PDF](https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_language_read_listen_2021.pdf)
- **[PEER, independent]** Loewen et al. (2019), *ReCALL*: 9 learners of Turkish over a semester improved on L2 measures. Time on Duolingo correlated moderately with gains. The authors note concerns about persistence, motivation and efficacy in prior work. — [Cambridge ReCALL](https://www.cambridge.org/core/journals/recall/article/abs/mobileassisted-language-learning-a-duolingo-case-study/A4D7C8F71782A37D258C19F357DDBCBE)
- **[PEER]** Duolingo English courses: separate studies on reading and listening proficiency (CALICO) exist. — [CALICO](https://journal.equinoxpub.com/Calico/article/view/26704)
- **[PEER]** Hadi Mogavi et al. (2022): gamification misuse hurts learning for some users (see §1). — [arXiv](https://arxiv.org/abs/2203.16175)

### Inferences
- All efficacy findings are *conditional on completing units*. Given that most app users churn, effect-per-installer is far lower than effect-per-completer. Engagement mechanics and learning efficacy are therefore inseparable: learning claims only apply to those who are retained.
- Speaking is the least-evidenced skill. That fits Duolingo's 2026 push (speaking exercises doubled, Video Call) and the opportunity for speaking-first products.

### Gaps
- I found no large independent RCT comparing Duolingo with a control on standardized proficiency.
- I found no independent evidence on long-term retention of learned material.

---

## 5. Other retention levers: goal gradient, endowed progress, fresh start, temptation bundling, social accountability

### Takeaway
Several well-replicated behavioral-science effects translate naturally into learning-product design:
- **Goal gradient**: effort accelerates near a goal.
- **Endowed progress**: artificial head-starts increase completion.
- **Fresh start**: temporal landmarks prompt new attempts.
- **Temptation bundling**: works but with small marginal effects at scale.

Social accountability features have supportive but mostly company-reported data in this domain.

### Cited Findings
- **[PEER]** Kivetz, Urminsky & Zheng (2006), *Journal of Marketing Research*: café reward-program members bought coffee *more frequently* as they approached the free drink (goal-gradient). I could not confirm effect sizes this session. — [Psychology of Games summary [2ND]](https://www.psychologyofgames.com/2010/11/endowed-progress-effect-and-game-quests/)
- **[PEER]** Nunes & Drèze (2006), *Journal of Consumer Research*, car-wash loyalty-card field experiment (~300 customers).
  - An 8-stamp card with no pre-stamps had **19%** completion; a 10-stamp card with 2 pre-stamps (same 8 purchases needed) had **34%**.
  - Inter-visit time shortened as customers approached the reward.
  - The figures come via secondary summary; verify against the paper. — [Nunes paper PDF](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf); [Coglode [2ND]](https://www.coglode.com/nuggets/endowed-progress-effect)
- **[PEER]** Dai, Milkman & Riis (2014), *Management Science* 60(10):2563–82, "The Fresh Start Effect."
  - Google searches for "diet," university gym visits, and stickK goal commitments all rise after temporal landmarks: start of a week, month, year or semester, and after birthdays (except the 21st). — [paper PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf)
  - Note: a commonly quoted "33% more gym visits at start of week" figure was **not verified this session**.
- **[PEER]** Milkman, Minson & Volpp (2014), *Management Science*, "Holding the Hunger Games Hostage at the Gym" (n = 226, 9 weeks). Audiobooks accessible only at the gym increased attendance versus control. **61%** of participants later chose to *pay* for gym-only access to their audiobooks, which shows demand for commitment devices. — [PubMed](https://pubmed.ncbi.nlm.nih.gov/25843979/); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4381662/)
- **[PEER]** Kirgios et al. (2020), *OBHDP*, larger follow-up. Giving audiobooks plus encouraging temptation bundling raised the likelihood of a weekly workout by **10–14%** and weekly workouts by **10–12%**, persisting up to 17 weeks. The *marginal* benefit of the bundling instruction itself was small, because a free audiobook alone did much of the work. — [RePEc](https://econpapers.repec.org/RePEc:eee:jobhdp:v:161:y:2020:i:s:p:20-35)
- **[CO]** Social accountability at Duolingo:
  - Friend Streak users are 22% more likely to complete their daily lesson. — [Duolingo blog](https://blog.duolingo.com/friend-streak/)
  - Leagues gave +17% learning time. — [Lenny's/Mazal](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- **[PEER]** Sailer & Homner (2020): social interaction and game fiction moderate behavioral effects; competition plus collaboration helps motivation. — [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w)

### Inferences
Product translations:
- **Endowed progress**: pre-fill progress after onboarding (e.g., "you've already completed 2 of 10").
- **Goal gradient**: show proximity to the next milestone and break long goals into short visible segments.
- **Fresh start**: run re-engagement campaigns on Mondays, month starts, new year and birthdays, and frame lapsed users' return as a "new start" rather than a broken streak. This also aligns with Silverman & Barasch.
- **Temptation bundling**: pair practice with enjoyable content (e.g., stories, Duolingo's Adventures, music). The incremental effect of explicitly prompting it is likely small.
- **Cohorts and accountability partners** are supported mainly by Friend Streak and leagues data and by the general gamification moderator finding. Independent learning-app evidence on cohorts was not found.

### Gaps
- I did not find independent studies on cohort-based learning-app retention.
- Exact effect sizes for goal-gradient and fresh-start (gym) were not confirmed this session.

---

## 6. Speaking-practice products (ELSA, Praktika, Speak, Stimuler, SpeakX, Cambly)

### Takeaway
Public data is almost entirely funding and revenue claims. Retention data is essentially absent. The one disclosed retention number is SpeakX's ~35% month-3 retention, which is company-stated.

### Cited Findings
- **[CO via press] SpeakX (India)**
  - Raised **$16M pre-Series B** (WestBridge-led, with Elevation and Goodwater), Oct 2025.
  - Reports **~35% month-3 retention**, one-day CAC payback, and 3.7x LTV/CAC within 6 months.
  - Growth is mainly via Meta/Google performance marketing; 70% of learners are Hindi-speaking. — [Outlook Business](https://www.outlookbusiness.com/corporate/speakxai-raises-16-mn-from-westbridge-capital-eyes-regional-language-expansion-amid-profitable-growth); [YourStory](https://yourstory.com/2025/10/gen-ai-english-speaking-speakx-funding-westbridge-elevation)
- **[CO via press] Stimuler**
  - Raised **$3.75M pre-Series A** (Lightspeed, SWC Global), May 2025.
  - Claims >4M downloads and >45,000 paid users; strongest in LATAM and Southeast Asia (Indonesia). — [Entrepreneur India](https://india.entrepreneur.com/news-and-trends/stimuler-raises-usd-375-mn-funding-to-scale-voice-first/490839)
- **[CO/2ND] Speak**
  - $78M Series C at a **$1B valuation** (Accel, Dec 2024).
  - Revenue claims conflict: about $50M ARR per one article versus a $100M run-rate (Nov 2025) per others. — [AI Magazine](https://aimagazine.com/news/speak-language-app-valued-at-us-1bn-on-spoken-ai-model); [Lounge ARR tracker [2ND]](https://ai.lounge.ai/arr/speak)
- **[CO/2ND] Praktika**
  - Founder-reported **$55M ARR** (Nov 2026), with AI gross margins >90%.
  - The "profitable since July" claim comes from an aggregator only. — [ARR Club [2ND]](https://www.arr.club/praktika)
- **[2ND] ELSA Speak**
  - Funding is reported inconsistently ($60M total versus a $15M Series B).
  - Third-party app-store revenue estimates only. — [Tracxn](https://tracxn.com/d/companies/elsa-speak/__oUqt06y8Fr5r2uVOAaIrTCxiqTQTMJGQoEAHCu57JWE); [AppGazers](https://appgazers.com/reports/apps/android-us.nobarriers.elsa)
- **[CO] Duolingo** is moving into the same space. The Q3 2026 letter says AI Video Call is going to all Super subscribers and speaking-answerable exercises have doubled in 2026. — [SEC 8-K](https://www.sec.gov/Archives/edgar/data/0001562088/000162828026069474/q3fy26duolingo9-30x26share.htm)

### Inferences
- **Monetization versus habit.** Speaking-first apps appear to monetize earlier and more aggressively (paid acquisition, subscriptions) than Duolingo's free, habit-first model. Their public metrics emphasize ARR and payback rather than DAU/MAU or streaks, which suggests weaker daily-habit loops.
- **Benchmark.** SpeakX's 35% M3 (company-stated) is a plausible benchmark for paid speaking-app retention, but it has no independent verification.

### Gaps
- I found no public retention, DAU/MAU or streak data for ELSA, Praktika, Speak, Stimuler or Cambly.
- I found no Cambly funding or engagement data this session.
- I found no independent efficacy studies of AI speaking tutors located in this search pass.
