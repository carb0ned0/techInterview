// More for behavioural interviews and career: deeper notes, worked sample answers (weak vs strong), small runnable tools,
// more questions with follow-ups, and new lessons on leadership without authority, ambiguity, feedback, weaknesses,
// the hiring process end to end, and your first 90 days.

const GOODBAD = (weak, strong, why) => `<div class="cols2"><div><p><b>Weak answer</b></p><blockquote>${weak}</blockquote></div><div><p><b>Strong answer</b></p><blockquote>${strong}</blockquote></div></div><p><b>Why the strong one works:</b> ${why}</p>`;

MORE({id:"behav.explain",
deep:`<p><b>A repeatable structure for any spoken answer:</b> headline first (the one-sentence answer), then two or three supporting points, then an example, then a check-in ("Should I go deeper on any part?"). This is the "pyramid principle": conclusions before details. <b>When your mind goes blank:</b> repeat the question in your own words, ask a clarifying question, say "Let me take ten seconds to structure this", write three bullet words on paper, then answer the first. Silence of a few seconds reads as thoughtfulness, not failure. <b>For technical explanations:</b> start from what the listener already knows (an analogy), add one layer of detail at a time, and watch for signs they want more or less.</p>`,
ex:[{t:"Explaining caching to a non-technical stakeholder",h:GOODBAD(
"So caching is basically when you store data in memory, like Redis, with a TTL, so you avoid hitting the database, which reduces latency and load, and there's cache invalidation which is hard…",
"Caching means keeping a copy of things people ask for often somewhere fast to reach. It's like a barista who keeps the five most popular pastries on the counter instead of fetching each from the back. Our product pages load in 2 seconds; with caching they'd load in under half a second, and the database would handle three times the traffic. The catch is that the copy can be out of date, so for prices we'd refresh it every minute. Does that level of detail work, or would you like the cost side?",
"It leads with what caching is in plain words, uses one concrete analogy, ties it to the listener's goal (speed, capacity), names the one trade-off that matters to them, and checks the level of detail.")}],
q:[{q:"An interviewer interrupts you mid-answer and says, 'Let's move on.' How do you handle it?",a:`<p>Stop immediately and gracefully ("Sure"), without finishing your sentence or showing frustration. Interruptions usually mean they have what they need or want to cover more ground, not that you failed. Afterwards, tighten your answers: headline first, shorter examples, and ask "Want more detail?" instead of volunteering it.</p>`,
 f:[["What if you think they misunderstood your point?","Add one clarifying sentence if it's essential (\"Just to clarify, the key trade-off was X\"), then follow their lead."]]}],
fx:{1:[[R`The listener says: "So a cache makes everything faster." What do you answer?`,R`I keep what's right and only repair the word "everything": "Nearly. It speeds up what people ask for again and again, such as the start page. The first time, it's as slow as before." I don't say "no", and I don't start again from the beginning. A wrong conclusion is useful: they've thought about it, and it shows me which part of my picture was missing.`]]}});

MORE({id:"behav.star",
deep:`<p><b>STAR in proportions:</b> Situation and Task together about 20% (just enough context), Action about 60% (what <i>you</i> did, the decisions and why, in detail), Result about 20% (numbers, what changed, what you learned). Common mistakes: long backstory, "we" instead of "I", no measurable result, and no reflection. Variants: <b>STAR-L</b> adds Learning; <b>CARL</b> (Context, Action, Result, Learning). <b>Build a story bank:</b> 8–10 real stories, each tagged with the competencies it shows (conflict, failure, leadership, ambiguity, impact, customer focus, technical depth, deadline pressure), so any question maps to a ready story.</p>`,
ex:[{t:"A STAR answer to 'Tell me about a time you improved something'",h:GOODBAD(
"We had a slow API and we fixed it. We added caching and some indexes and it got much faster. The team was happy.",
"<b>S:</b> Our checkout API's p95 latency had crept to 1.8 s and cart abandonment was rising. <b>T:</b> I owned the service and set a goal of under 500 ms within a sprint. <b>A:</b> I profiled production traces and found 70% of time in three queries. I added a composite index for the biggest one, rewrote an N+1 loop into a single join, and cached product data with a one-minute expiry. I load-tested before release and rolled it out behind a flag to 10% of traffic first. <b>R:</b> p95 dropped to 380 ms, abandonment fell 6%, and I added a latency alert so we'd catch regressions early. I learned to measure before optimising: my first guess (the cache) was the smallest win.",
"Specific numbers, clear ownership ('I'), decisions with reasons, a safe rollout, measurable outcome, and a reflection.")},
{t:"Story bank: check which competencies your stories cover",code:R`stories = {
    "checkout latency fix":      {"impact", "technical depth", "ownership", "data-driven"},
    "missed migration deadline": {"failure", "learning", "communication"},
    "disagreed on API design":   {"conflict", "influence", "technical depth"},
    "onboarded two new hires":   {"mentoring", "leadership"},
    "vague analytics request":   {"ambiguity", "customer focus", "communication"},
}
competencies = ["impact", "ownership", "failure", "conflict", "leadership", "ambiguity", "customer focus",
                "mentoring", "influence", "deadline pressure", "technical depth", "learning", "data-driven", "communication"]
print(f"{'competency':18} stories")
for c in competencies:
    matching = [s for s, tags in stories.items() if c in tags]
    print(f"{c:18} {len(matching)}  {', '.join(matching) if matching else '<-- GAP: find or create a story'}")
coverage = sum(any(c in t for t in stories.values()) for c in competencies) / len(competencies)
print(f"\ncoverage {coverage:.0%}; aim for every competency covered by at least two stories")`,run:true}],
q:[{q:"What do you do if you don't have a work example for a behavioural question?",a:`<p>Say so briefly and use the closest real example: from a university project, open source, a side project, volunteering, or a non-technical job, keeping the STAR structure and focusing on your actions. If nothing fits, describe how you would handle it and reference a related experience. Never invent a story: follow-up questions expose fabrication quickly.</p>`,
 f:[["How long should a STAR answer be?","About two minutes spoken; then let the interviewer dig in with follow-ups."]]}],
fx:{0:[["How do you know that the 40% came from your change?",R`The best proof is a comparison at the same time: for a week, half of the users got the new version, and only theirs was faster. Before and after proves less: perhaps fewer people came. If that's all I have, I say so: "We had as many users as before, so I think most of it came from my change." That's easier to believe than "it was all me".`]]}});

MORE({id:"behav.tellme",
deep:`<p><b>Formula (about 90 seconds):</b> present (current role and what you're known for, one highlight with a number) → past (how you got here, one or two relevant experiences) → future (why this role is the logical next step). Tailor the highlights to the job description. End with a hook that invites a question, such as a project they'll want to hear about. Avoid reciting your CV line by line, personal life history, or negativity about current employers.</p>`,
ex:[{t:"'Tell me about yourself' for a backend role",h:GOODBAD(
"I finished my degree, then joined a company where I worked on many different things. I like learning new things. I'm looking for a change now.",
"I'm a backend engineer with three years at a delivery company, where I own the service that plans the routes for about two million parcels a day. Recently I cut its nightly run from four hours to forty minutes by planning only what has changed. Before that I joined as a new graduate on the API team, which is where I got hooked on reliability work. I'm now looking for a team operating at larger scale with stronger engineering practices around distributed systems, which is what drew me to your platform team. Happy to go deeper on the redesign of the route planning if that's useful.",
"Present, past, future in order; one quantified highlight; relevance to the role; a natural hook for the next question; and under 90 seconds.")}],
q:[{q:"How should 'Tell me about yourself' change between a recruiter screen, a hiring manager and a technical interviewer?",a:`<p>Recruiter: broad and clear (role, years, key skills, why you're looking, logistics fit). Hiring manager: impact, ownership and fit for the team's problems. Technical interviewer: shorter, with a technical highlight they can dig into. The structure stays the same; the highlight and level of detail change.</p>`,
 f:[["What if you're changing careers?","Lead with transferable strengths and the concrete steps you've taken (projects, courses, results), framing the move as deliberate."]]}],
fx:{0:[["You've finished, and nobody says anything. What do you do?",R`I wait a few seconds. Usually they're writing something down or looking for their next question. The mistake would be to fill the gap: then I add weaker and weaker facts, and those are the ones they hear last. If it stays quiet, I offer a choice: "Shall I tell you more about that project, or about why I'd like to change?" After that, it's their turn.`]]}});

MORE({id:"behav.whyus",
deep:`<p><b>Research checklist (30 minutes):</b> the product (use it), recent news and engineering blog posts, the team's tech stack from the job description, company values, and the interviewer's background. <b>A strong answer connects three things:</b> something specific about them (product, mission, technical challenge), something specific about you (skills, interests, past work), and how the role links the two. Avoid generic praise ("great culture", "big brand") and answers centred only on pay or perks.</p>`,
ex:[{t:"'Why do you want to work here?'",h:GOODBAD(
"You're a big, well-known company with a great culture and good growth opportunities. I've always wanted to work at a top tech company.",
"Two reasons. First, the problem: your engineering blog post on moving search indexing to streaming described exactly the kind of latency versus cost trade-offs I worked on with our event pipeline, and I'd like to do that at your scale. Second, the team: the role owns the ingestion layer end to end, and I'm at my best when I can own a system from design through on-call. I also use your product to plan trips, so I'd be building something I care about.",
"It cites something specific the candidate learned, links it to their own experience, and shows what they'd contribute, not only what they'd gain.")}],
q:[{q:"How do you answer 'Why are you leaving your current job?' without sounding negative?",a:`<p>Frame it as moving towards something, not away: "I've learned a lot building X, and I'm looking for more scale / ownership of Y / a product closer to Z, which this role offers." Keep it brief and truthful, avoid criticising your employer or manager, and if there was a layoff, say so plainly; it's common and not a mark against you.</p>`,
 f:[["What if you were let go for performance?","Be brief and honest about it, focus on what you learned and changed, and point to evidence of improvement since."]]}],
fx:{0:[["Which other companies are you talking to?",R`I answer openly, but without names: "Two others, and both build software for travellers." It should fit the reason that I've just given. If I say that I love maps, but my other talks are with a bank and a games studio, they'll start to doubt it. If there's a date, I add it: "One of them needs my answer by the 15th." And I never invent an offer.`]]}});

MORE({id:"behav.conflict",
deep:`<p><b>What interviewers look for:</b> that you disagree respectfully, with data and the shared goal in mind; that you listen and can change your mind; that you escalate appropriately; and that the relationship survives. <b>Shape of a good story:</b> the disagreement was about something substantive (design, priorities, process), you sought to understand their view, you proposed a way to decide (prototype, benchmark, experiment, criteria agreed upfront), and the outcome, whoever "won", was good for the team. "Disagree and commit" is a fine ending: you raised concerns, a decision was made, you supported it fully.</p>`,
ex:[{t:"'Tell me about a time you disagreed with a senior engineer'",h:GOODBAD(
"My tech lead wanted to use MongoDB but I knew Postgres was better. I kept arguing until eventually they agreed with me.",
"Our lead wanted a document database for a new orders service; I worried about multi-row transactions for refunds. Rather than argue opinions, I asked what mattered most to them: schema flexibility for fast iteration. I wrote a one-page comparison and spent a day prototyping the three trickiest refund flows in both. Postgres with a JSONB column handled the flexibility and kept transactions simple. I presented the results in our design review as options, not a verdict. The lead chose Postgres, and later told me the prototype made the decision easy. I learned to turn disagreements into shared criteria and evidence.",
"Respect for the other person's goal, evidence instead of persistence, a decision mechanism, and a constructive outcome for the relationship.")}],
q:[{q:"Tell me about a time you had to work with a difficult colleague.",a:`<p>Pick a story where the difficulty was behaviour or communication style, not personality judgements. Show that you tried to understand their perspective and pressures, had a direct private conversation focused on specific behaviours and impact, found a working agreement (communication channel, review process, clear ownership), and that results improved. Avoid blaming; show empathy and professionalism.</p>`,
 f:[["When would you escalate to a manager?","When direct conversation hasn't worked and the issue affects delivery or the team, or immediately for anything involving harassment or ethics."]]}],
fx:{0:[["What if the two of you can't even agree on what counts?","Then we don't disagree about the technology, but about the goal: one wants to be ready in May, the other wants low costs for years. Neither of us can decide that. So we go to the person who's responsible for the product, together and with one page. On it are both goals, in words that both of us would sign. I ask which goal comes first, not who's right."]]}});

MORE({id:"behav.failure",
deep:`<p><b>Choose a real failure with real stakes</b> (a missed deadline, a production incident you caused, a wrong technical bet), not a disguised strength. <b>Structure:</b> what happened and your part in it (own it without excessive self-criticism) → what you did immediately to limit the damage → what you learned → the concrete change you made afterwards and evidence it worked. Interviewers assess self-awareness, accountability and growth, not perfection.</p>`,
ex:[{t:"'Tell me about a time you failed'",h:GOODBAD(
"I can't really think of a failure. Maybe that I work too hard sometimes and take on too much.",
"I shipped a database migration on a Friday afternoon that locked a large table and took our booking API down for 25 minutes. I'd tested it on staging, but staging had a thousandth of the data. I rolled back, posted updates in the incident channel, and wrote the post-mortem. The lessons: test migrations against production-sized data and avoid risky changes before weekends. I added a migration checklist to our PR template, introduced online schema change tooling for big tables, and we haven't had a migration outage since. I now volunteer to review risky migrations for others.",
"A genuine mistake with impact, clear ownership, calm recovery, specific lessons, and lasting process changes with evidence.")}],
q:[{q:"Tell me about a time you missed a deadline.",a:`<p>Show early communication and judgement: when you realised the risk (ideally early), how you told stakeholders with options (cut scope, move the date, add help), what was decided, and what you changed in your estimation or planning afterwards (breaking work down, buffers, flagging risks earlier). The key signal is that nobody was surprised at the last minute.</p>`,
 f:[["What's the worst answer to this question?","Blaming others or claiming you've never missed one."]]}],
fx:{0:[["Every release now waits for the load test. Isn't that a lot for one outage of 25 minutes?","The sum looks bad: say it takes 20 minutes, then 40 releases make 13 hours. But nobody has to work in those hours, because the test runs by itself. In the 25 minutes, nobody could pay, and some of these people may never have come back. Still, I'd skip it when only a text changes. If a rule has no exceptions, people soon look for ways round it."]]}});

MORE({id:"behav.project",
deep:`<p><b>Prepare one project deeply:</b> the problem and users; the architecture (be ready to draw it); your exact role; key design decisions and alternatives you rejected (and why); the hardest technical problem; scale numbers (requests, data size, latency); what broke in production; metrics and impact; and what you'd do differently. Expect the interviewer to keep asking "why?" until you reach the edge of your knowledge; it's fine to say "I don't know, but here's how I'd find out".</p>`,
ex:[{t:"An architecture walkthrough in five minutes (the diagram takes about one)",h:`<ol><li><b>One sentence:</b> "A service that sends 5 million order notifications a day across email, SMS and push."</li><li><b>Users and requirements:</b> latency target (under 30 s), reliability (no lost messages), user preferences and quiet hours.</li><li><b>Diagram:</b> order events → Kafka → notification workers → preference/template service → provider adapters (with retries and dead-letter queue) → delivery status store.</li><li><b>My part:</b> designed the retry and idempotency layer; built the provider failover.</li><li><b>Key decision:</b> idempotency keys per (order, channel) stored in Redis, versus exactly-once Kafka transactions; chose keys for simplicity across providers.</li><li><b>Hardest problem:</b> an SMS provider silently dropping messages; added delivery receipts and automatic failover at a 2% failure threshold.</li><li><b>Impact:</b> delivery success from 97.1% to 99.8%; on-call pages down 60%.</li><li><b>Hindsight:</b> I'd add per-tenant rate limits earlier; one large customer once saturated the queue.</li></ol>`}],
q:[{q:"What would you do differently if you rebuilt that system today?",a:`<p>Interviewers want reflection, not a confession. Name one or two specific technical choices with the reasons they'd change (scale grew, a better tool exists, a hidden cost emerged), what you'd choose now and the trade-off. Shows you learn from production experience and understand that decisions depend on context.</p>`,
 f:[["What if your project was small?","Depth matters more than size: explain decisions, testing, failure modes and how it would scale."]]}],
fx:{0:[["Imagine you'd had only half the time. What would you have left out?",R`Say it's a page that shows which washing machine is free. That has to work, and whatever it doesn't need can wait: the login, the messages, the design. I wouldn't cut the check whether the data is right, because a wrong page is worse than none. And I name the price: "Without a login, nobody would get a message." If you cut a little everywhere, nothing gets finished.`]],1:[["How did you notice that you were looking in the wrong place?",R`"Only after two days. The message said 'timeout', so I was sure it was the network. Then a colleague asked how I knew that, and I had no measurement, only a feeling. I measured, and the network was fine." You can say that openly, because nobody finds a hard bug in a straight line. Add what you do now: write down what you've seen, and separately what you only believe.`]]}});

CON({id:"behav.leadership",d:"behav",lv:1,after:"behav.project",n:"Leadership without authority and mentoring",
eli5:`Leading isn't about having a title. It's when people choose to follow your idea because you explained it well, did the hard work first and made it easy for them to help.`,
body:`<p>Even junior and mid-level engineers are asked "Tell me about a time you led something" or "influenced without authority". Leadership signals at every level include:</p>
<ul><li><b>Driving a project:</b> writing the design doc, breaking down work, coordinating people, unblocking others, tracking risks, communicating status.</li>
<li><b>Influence:</b> persuading peers or other teams with data, prototypes and empathy for their goals, rather than authority.</li>
<li><b>Raising the bar:</b> introducing a practice (tests, code review guidelines, on-call runbooks) and getting adoption.</li>
<li><b>Mentoring:</b> onboarding new hires, pairing, giving actionable code review, helping someone grow.</li>
<li><b>Ownership:</b> fixing something outside your own area because it mattered, and following through.</li></ul>
<p><b>Shape your story:</b> the goal, why people weren't automatically on board, how you built alignment (one-on-ones, a written proposal, a pilot), how you handled resistance, the result, and what others gained.</p>`,
keys:["Leadership = driving outcomes through others, not a title.","Influence with data, prototypes and empathy for others' goals.","Start small: a pilot wins converts.","Show what other people gained."],
q:[{q:"Tell me about a time you influenced a decision without having authority.",a:`<p>Example structure: you saw a problem (flaky deployments costing hours a week), others had different priorities, so you gathered data (incident counts, hours lost), proposed a small low-risk pilot (automated rollback on one service), shared results, and offered to do most of the work. Adoption spread team by team. Emphasise listening to objections and adapting the proposal.</p>`,
 f:[["What if people still said no?","Accept it, understand why, and either improve the proposal later with new evidence or disagree and commit."],["How do you get buy-in from another team?","Frame the change in terms of their goals, make it cheap for them, and find a champion there."]]},
 {q:"How have you helped a teammate grow?",a:`<p>Describe a specific person (anonymised) and their goal, what you did (paired on hard tasks, gave them ownership of a component, regular feedback in code review with explanations, shared resources), how you adjusted to how they learn, and the outcome (they shipped X independently, got promoted, now mentor others). Show patience and that you let them own the work.</p>`,
 f:[["How do you give code review feedback that teaches?","Explain the why, link to examples, separate must-fix from suggestions, and praise good decisions too."]]},
 {q:"Tell me about a project you drove from start to finish.",a:`<p>Cover planning (scope, milestones, risks), coordination (who did what, how you communicated), a mid-project problem and how you adapted, delivery and measured impact, and what you'd improve. Make your role explicit: "I wrote the design doc, ran weekly syncs, and owned the migration plan."</p>`,
 f:[["How did you track progress and risk?","A short weekly written update with status per milestone, top risks and asks, so problems surfaced early."]]}],
ex:[{t:"'Tell me about a time you led without authority'",h:GOODBAD(
"I'm not a lead yet, so I haven't really led anything. My manager decides things.",
"Our team lost about six hours a week to flaky integration tests, but everyone was busy with features. I tracked failures for two weeks and found 80% came from four tests sharing a database. I wrote a short proposal with the data and offered to fix the worst two myself as a pilot. After the pilot cut failures in half, two teammates volunteered to fix the rest, and our lead added 'no shared state in tests' to the review checklist. CI reruns fell from about 30 a week to 4. I learned that data plus doing the first part yourself is the fastest way to win support.",
"Leadership shown through initiative, evidence, a low-risk pilot and bringing others along, without needing a title.")}],
rel:{c:["behav.amazon","career.levels","swe.designdoc"]}});

CON({id:"behav.ambiguity",d:"behav",lv:1,after:"behav.leadership",n:"Ambiguity, prioritisation and pressure",
eli5:`Sometimes your boss says "make it better" without saying what "better" means. Good engineers ask the right questions, pick the most important thing to do first, and keep everyone posted.`,
body:`<p>Common questions: "Tell me about a time you worked with unclear requirements", "had competing priorities", "worked under a tight deadline", "made a decision with incomplete information".</p>
<ul><li><b>Clarify:</b> who the users are, what success looks like (a metric), constraints, and what's out of scope. Write down assumptions and confirm them.</li>
<li><b>Reduce uncertainty cheaply:</b> prototypes, spikes, talking to users, looking at data, shipping a small version first.</li>
<li><b>Prioritise:</b> impact vs effort, urgency vs importance, reversibility (two-way doors can be decided fast; one-way doors deserve care), and dependencies.</li>
<li><b>Communicate trade-offs:</b> "We can have A by Friday or A and B by next Wednesday; which matters more?" Let stakeholders choose with clear options.</li>
<li><b>Under pressure:</b> stay calm, cut scope rather than quality on critical paths, keep people informed, and follow up with what you'd improve.</li></ul>`,
keys:["Clarify the goal and success metric; write assumptions down.","Prototype or ship small to reduce uncertainty.","Prioritise by impact, effort, urgency and reversibility.","Offer stakeholders options with trade-offs."],
q:[{q:"Tell me about a time you had to deliver with unclear requirements.",a:`<p>Show that you didn't wait for perfect clarity or charge ahead blindly: you identified the stakeholders, asked what success looks like, wrote down assumptions and got quick confirmation, built a thin first version to get feedback, and iterated. Results plus what you'd do earlier next time (e.g. write a one-page brief at the start).</p>`,
 f:[["What if stakeholders disagree on what they want?","Make the disagreement visible with options and trade-offs, and get the decision-maker to choose."],["How do you avoid building the wrong thing?","Show something small and early: mock-ups, a prototype or a feature flag to a few users."]]},
 {q:"You have three urgent requests from three different people. What do you do?",a:`<p>Gather facts: the impact and deadline of each, and whether any is blocking others or customers. Prioritise by impact and urgency, handle quick wins immediately if they're truly quick, and be transparent: tell each requester when you can do theirs. If priorities conflict across teams, involve your manager to decide rather than silently choosing. Then consider why three urgent requests collided (process issue?).</p>`,
 f:[["What if one requester is a senior leader?","Seniority matters but doesn't override a customer outage; share the trade-off and let your manager align priorities."]]},
 {q:"Tell me about a decision you made with incomplete information.",a:R`<p>I take a decision that couldn't wait, and begin with the reason: what would waiting have cost?</p>
<p>"One Friday, every tenth payment failed, about 50 an hour, and we didn't know why. I suspected the version from Thursday, but I had no proof. I asked the colleague who knew the payment code, and we switched the new version off for half of the users. That took a minute, and we could undo it. After a quarter of an hour, none of their payments had failed, but some of the others had. So we switched it off for everybody."</p>
<p>So I say what I knew, what I didn't know, and how I kept the risk small: with a feature flag, a test with a fixed end, or a number that I watch. Then comes what I'd check earlier next time: here, a release to a few users first.</p>
<p>Many companies call this <b>bias for action</b>. They want to hear both sides: quick when a step can be undone, careful when it can't.</p>`,
 f:[["What's a two-way-door decision?","One that's cheap to reverse, so it should be made quickly; one-way doors (data deletion, public APIs, contracts) deserve more care."]]}],
ex:[{t:"A quick prioritisation helper: score requests by impact, urgency and effort",code:R`requests = [
    {"task": "checkout errors for 3% of users", "impact": 5, "urgency": 5, "effort": 1, "reversible": True},
    {"task": "VP wants a new dashboard",        "impact": 3, "urgency": 3, "effort": 3, "reversible": True},
    {"task": "upgrade TLS library (CVE)",        "impact": 4, "urgency": 4, "effort": 1, "reversible": True},
    {"task": "refactor billing module",          "impact": 3, "urgency": 1, "effort": 5, "reversible": True},
    {"task": "delete old customer data",         "impact": 2, "urgency": 2, "effort": 1, "reversible": False},
]
for r in requests:
    r["score"] = round(r["impact"] * r["urgency"] / r["effort"], 1)
for r in sorted(requests, key=lambda r: -r["score"]):
    note = "  (irreversible: double-check before acting)" if not r["reversible"] else ""
    print(f"{r['score']:5}  {r['task']}{note}")
print("\nA score is a conversation starter, not the decision: share it with stakeholders and agree.")`,run:true}],
rel:{c:["behav.conflict","swe.agile","behav.leadership"]}});

MORE({id:"behav.amazon",
deep:`<p><b>Values-based interviews</b> (Amazon's Leadership Principles are the best-known, but many companies have similar lists) ask for stories mapped to each value, with deep follow-ups ("What data did you use?", "What would you do differently?", "What was your specific contribution?"). <b>Preparation:</b> read the company's values, map two stories to each, and be ready for the bar raiser: an interviewer from another team focused on raising hiring standards. Common principles and what they probe: customer obsession (starting from user needs), ownership (acting beyond your scope, long-term thinking), dive deep (knowing the details and data), bias for action (calculated risk, speed), earn trust (admitting mistakes, candour), deliver results (meeting goals despite setbacks), disagree and commit.</p>`,
ex:[{t:"Mapping stories to values (example values; use the company's own list)",code:R`values = ["Customer obsession", "Ownership", "Dive deep", "Bias for action", "Earn trust", "Deliver results", "Disagree and commit", "Learn and be curious"]
stories = {
    "Fixed checkout latency":        ["Customer obsession", "Dive deep", "Deliver results"],
    "Friday migration outage":       ["Earn trust", "Ownership", "Learn and be curious"],
    "Postgres vs document DB":       ["Disagree and commit", "Dive deep"],
    "Shipped MVP in two weeks":      ["Bias for action", "Deliver results"],
    "Fixed flaky tests (not my job)":["Ownership"],
}
for v in values:
    s = [name for name, vs in stories.items() if v in vs]
    flag = "" if len(s) >= 2 else "   <- need another story"
    print(f"{v:22} {len(s)}: {'; '.join(s)}{flag}")`,run:true}],
q:[{q:"Tell me about a time you used data to make a decision that went against intuition.",a:`<p>Show "dive deep": the intuitive belief (users want feature X; the slow part is the database), the data you gathered (analytics, logs, profiling, user interviews), what it revealed, the decision you made and its measured result. Mention how you validated the data's quality and handled stakeholders who held the intuitive view.</p>`,
 f:[["What if the data was inconclusive?","Say how you made a reversible decision, set a metric to watch, and revisited it."]]}],
fx:{0:[["The colleague whose job it was got angry about your help. What went wrong?",R`Probably I told them too late: even good help can sound like "You didn't do your job." So I go to them first, and perhaps they know the reason already: "This test has been failing for two weeks. Are you on it, or may I have a look?" If it has already happened, I say sorry for the way, not for the help, and I give them the result.`],["When would you see such a problem and still leave it alone?","When I'd have to break a promise for it, or when I can't say whom it hurts. Then I do the smallest useful thing: I write down what I've seen, with an example, and take it to the person who can decide. That's ten minutes instead of ten days. Ownership doesn't mean that I do everything myself. It means that afterwards, the problem belongs to somebody."]]}});

CON({id:"behav.feedback",d:"behav",lv:1,after:"behav.amazon",n:"Giving and receiving feedback",
eli5:`Feedback is information that helps someone get better. Good feedback is specific ("your talk ran 10 minutes over"), kind, and about what someone did, not who they are.`,
body:`<p>Questions: "Tell me about a time you received critical feedback", "gave difficult feedback to a peer", "what's the best feedback you've had?"</p>
<ul><li><b>Receiving:</b> listen without defending, ask for examples, thank them, decide what to act on, make a visible change, and follow up ("Is this better?"). Interviewers look for coachability: concrete change with evidence.</li>
<li><b>Giving:</b> private, timely and specific. A simple model is <b>SBI</b>: Situation ("in yesterday's design review"), Behaviour ("you interrupted Priya three times"), Impact ("she stopped contributing, and we missed her concerns"). Then ask for their view and agree next steps.</li>
<li><b>Feedback up:</b> to your manager, framed around shared goals and specific situations, offered as your experience, not a verdict.</li>
<li><b>Code review</b> is constant feedback: comment on the code, not the person; explain why; separate blockers from suggestions; recognise good work.</li></ul>`,
keys:["Receive: listen, clarify, thank, act, follow up.","Give: private, timely, specific; Situation-Behaviour-Impact.","Show the change you made, with evidence.","In code review: about the code, explain why, mark severity."],
q:[{q:"Tell me about a time you received critical feedback.",a:R`<p>I choose feedback that stung a little, because it was true. For example: "My lead told me that nobody read my design documents to the end. At first I was annoyed, because each of them had cost me days. Then I asked for an example, and she showed me one: twelve pages, and the decision was on page nine."</p>
<p>"Since then, the decision stands at the top, and the document has two pages. Everything else goes into an appendix. Before, we needed three rounds until everybody agreed. The last four documents needed one."</p>
<p>So I say who said what, how it felt, what I asked, what I changed, and how I know that it worked. Interviewers want to see whether I look for the true part or defend myself.</p>
<p>The same story answers "What's the best feedback you've ever received?" Then I begin with what it has changed for me.</p>`,f:[["What if you disagreed with the feedback?","Ask for examples and other perspectives; take what's valid, and explain your view calmly if part of it rested on a misunderstanding."],["How do you ask for feedback proactively?",R`Ask specific questions after milestones: "What's one thing I could have done better in that review?"`]]},
 {q:"Tell me about a time you gave difficult feedback to a colleague.",a:`<p>Describe the situation and why it mattered, how you prepared (facts, specific examples), how you delivered it (privately, SBI, asked for their perspective), how they responded, and the outcome. Show empathy and that the relationship stayed intact or improved.</p>`,
 f:[["What if they reacted badly?","Stay calm, acknowledge their feelings, keep to specifics, and offer to continue later; follow up and involve a manager only if needed."]]},
 {q:"How do you give feedback to your manager?",a:`<p>Choose a calm moment (a one-on-one), anchor it in a shared goal, describe a specific situation and its effect on you or the team, and suggest an alternative: "In sprint planning, when priorities change mid-sprint without context, the team loses time switching. Could we get a short note on why when that happens?" Ask how they see it.</p>`,
 f:[["Why does framing around shared goals help?","It shows you're trying to help the team succeed rather than complaining, so it's easier to hear."]]}],
ex:[{t:"Receiving feedback: 'Tell me about critical feedback you received'",h:GOODBAD(
"My manager said my code reviews were too harsh, but honestly people just need to write better code. I didn't really change anything.",
"In my first year, my manager told me two juniors found my code reviews discouraging; I'd left 30 terse comments on one PR. I was surprised, because I thought I was being thorough, so I asked one of them directly how it felt. I changed three things: I label comments as 'blocking' or 'nit', I explain the reason or link an example, and for big PRs I talk first instead of leaving dozens of comments. I also started noting what was done well. A few months later the same engineer asked me to be their onboarding buddy for a new hire.",
"Fair, specific feedback; a genuine reaction; curiosity rather than defensiveness; concrete changes; and evidence that the change worked.")}],
rel:{c:["behav.conflict","swe.review","behav.leadership"]}});

CON({id:"behav.weakness",d:"behav",lv:1,after:"behav.feedback",n:"Weaknesses, gaps and tricky questions",
eli5:`Everyone has things they're still working on. Interviewers don't want a perfect person; they want someone who knows themselves honestly and is actively improving.`,
body:`<ul><li><b>"What's your greatest weakness?"</b> Pick a real, work-relevant weakness that isn't core to the role, show awareness (how it shows up), and the concrete steps you're taking with evidence of progress. Avoid disguised strengths ("I'm a perfectionist") and fatal flaws.</li>
<li><b>Career gaps:</b> one or two honest sentences (caregiving, health, layoff, study, travel), then what you did to stay sharp and why you're ready now. No need for private details.</li>
<li><b>"Why so many job changes?"</b> Show a coherent thread (growth, skills, start-ups that folded) and your intention to stay.</li>
<li><b>"Where do you see yourself in five years?"</b> Growth in skills and impact that fits the role's path; ambition without implying you'll leave quickly.</li>
<li><b>"Why should we hire you?"</b> Summarise the match: two or three of their needs, your evidence for each.</li>
<li><b>Questions you don't know:</b> "I haven't worked with that; here's how I'd approach it" beats bluffing.</li>
<li><b>Illegal or inappropriate questions</b> (age, religion, family plans, in many countries): you can redirect to your ability to do the job, or decline politely, and report it to the recruiter if needed.</li></ul>`,
keys:["Real weakness + awareness + concrete steps + progress.","Gaps: brief, honest, then readiness.","Five years: growth that fits the role.","Never bluff; show how you'd find out."],
q:[{q:"What's your greatest weakness?",a:`<p>Example: "I used to stay quiet in large meetings even when I had concerns, which meant problems surfaced late. I've started writing my points down beforehand and committing to speak at least once in design reviews, and I follow up in writing when I can't. Last quarter I raised a capacity concern in a review that led us to change the rollout plan." Real, relevant, improving, with evidence.</p>`,
 f:[["Why avoid 'I'm a perfectionist'?","It's a cliché that sounds evasive; interviewers hear it as an unwillingness to be self-critical."],["What weakness should you never pick?","One central to the role, such as 'I don't like writing code' for an engineering job."]]},
 {q:"You have a one-year gap on your CV. How do you explain it?",a:`<p>Brief and confident: "I took a year to care for a family member. During that time I kept my skills current by completing a distributed-systems course and building a small project, which I'm happy to show you. I'm now fully available and excited to get back to building." Don't apologise or over-explain; move to readiness and recent work.</p>`,
 f:[["What if the gap was due to burnout or health?","You can say 'a health matter, now resolved' without details; focus on readiness and how you maintain balance."]]},
 {q:"Why should we hire you over other candidates?",a:`<p>Don't compare yourself with people you don't know. Restate the role's top two or three needs and your evidence for each, briefly: "You need someone to scale the ingestion pipeline and mentor two juniors. I've scaled a similar pipeline tenfold, and I onboarded and mentored three engineers in my current team." End with enthusiasm.</p>`,
 f:[["How long should this answer be?","Under a minute: three needs, three pieces of evidence, one line of motivation."]]}],
ex:[{t:"'What's your greatest weakness?'",h:GOODBAD(
"I'm a perfectionist and I work too hard. Sometimes I care too much about quality.",
"Estimating work. Early on I'd say 'two days' for things that took a week because I didn't account for testing, reviews and unknowns. It caused a missed sprint goal. Now I break tasks into pieces under a day, add explicit time for testing and review, and compare estimates with actuals each sprint. My estimates are within about 20% most sprints now, and I flag risks in stand-up as soon as something looks bigger.",
"A real, relevant weakness with impact, specific remedies, and measurable progress.")}],
rel:{c:["behav.failure","behav.tellme","behav.questions"]}});

MORE({id:"behav.questions",
deep:`<p><b>Always have three to five prepared questions,</b> tailored to the interviewer: an engineer (how work happens day to day, the tech, code review, on-call), a manager (team goals, how success is measured, how they support growth), a senior leader (strategy, challenges ahead). <b>Good questions:</b> "What does a successful first six months look like in this role?", "What's the biggest technical challenge the team faces this year?", "How are decisions made when engineers disagree?", "What do you like most about working here, and what would you change?", "How is on-call organised and how often do pages happen?" Avoid questions answered on the website, and leave salary and benefits for the recruiter.</p>`,
ex:[{t:"Matching questions to the interviewer",h:`<table><tr><th>Interviewer</th><th>Good questions</th></tr><tr><td>Engineer</td><td>What does a typical week look like? How long from merging code to production? What's the code review culture like? What did you work on most recently?</td></tr><tr><td>Hiring manager</td><td>What would success look like in six months? What's the team's biggest challenge? How do you support people's growth? How do you measure the team's impact?</td></tr><tr><td>Director / leader</td><td>Where is the organisation heading over the next year or two? How does this team's work tie into company goals? What engineering investments are you prioritising?</td></tr><tr><td>Recruiter</td><td>What are the next steps and timeline? What's the compensation range for the role? Is there anything in my background you'd like me to clarify?</td></tr></table>`}],
q:[{q:"Is it ever good to ask 'Do you have any concerns about my candidacy?'",a:`<p>It can be: it gives you a chance to address a misunderstanding while you're still in the room, and shows confidence and openness to feedback. Phrase it gracefully ("Is there anything in my background you'd like me to expand on?"), listen without arguing, and respond briefly with evidence. Some interviewers can't share concerns, so accept a non-answer.</p>`,
 f:[["What should you never ask in a first interview?","Questions showing you didn't research basics, or opening with time off and perks before discussing the role."]]}],
fx:{0:[[R`You ask what a great first six months look like, and they ask back: "What would you like to do in that time?"`,R`Then I need an answer of my own: "In the first month, I'd like to repair small things and get to know the code. After six months, I'd like to look after one part myself. Does that fit your plans?" It ends with a question, so I still find out what they expect. That's why I only ask what I've thought about before.`]]}});

MORE({id:"behav.salary",
deep:`<p><b>Before the conversation:</b> research ranges for your level and location (levels.fyi, Glassdoor, peers, recruiter-shared bands); know your target, your walk-away number and your priorities (base, equity, bonus, joining bonus, level, remote work, start date). <b>During:</b> let them make the first offer when possible ("I'd like to understand the full package first"); respond with enthusiasm and a reasoned counter based on market data or competing offers; negotiate the whole package, and the level especially, which affects future pay. <b>Get it in writing</b> before resigning. Equity: understand vesting schedules, cliffs, refreshers, and for start-ups, the strike price, preference stack and liquidity.</p>`,
ex:[{t:"Compare offers on total compensation over four years",code:R`offers = {
    "BigCo":   {"base": 3_200_000, "bonus_pct": 0.15, "joining": 400_000, "equity_total": 4_000_000, "vest_years": 4},
    "Startup": {"base": 3_600_000, "bonus_pct": 0.00, "joining": 0,       "equity_total": 6_000_000, "vest_years": 4, "equity_risk": 0.3},
    "MidCo":   {"base": 3_400_000, "bonus_pct": 0.10, "joining": 200_000, "equity_total": 1_200_000, "vest_years": 4},
}
for name, o in offers.items():
    expected_equity = o["equity_total"] * o.get("equity_risk", 1.0)   # discount risky private equity
    yearly = [o["base"] * (1 + o["bonus_pct"]) + expected_equity / o["vest_years"] + (o["joining"] if y == 0 else 0) for y in range(4)]
    print(f"{name:8} year 1: {yearly[0]:>12,.0f}  4-year total: {sum(yearly):>12,.0f}")
print("\nAlso weigh: level/title, growth, team, learning, stability, location and work-life balance.")`,run:true},
{t:"Responding to an offer",h:GOODBAD(
"Okay, that sounds fine, I accept.",
"Thank you, I'm really excited about the team and the platform work. Based on the market data I've seen for this level and another offer I'm considering, I was hoping for a base about 10% higher. If we can get there, I'm ready to sign this week. Is there flexibility on base or the joining bonus?",
"Enthusiasm first, a specific reasoned number, a signal of commitment if met, and an open question that invites flexibility across the package.")}],
q:[{q:"How do you negotiate when you don't have a competing offer?",a:`<p>Use market data for your level and location, your specific value (skills in demand, relevant experience), and the role's scope. Ask respectfully whether there's flexibility, and consider levers they may move more easily: joining bonus, level, equity, start date, remote days, learning budget. Be willing to accept a good offer gracefully if they can't move.</p>`,
 f:[["Is it risky to negotiate?","Rarely, if you're polite and reasonable; offers are very seldom withdrawn for a professional counter."]]}],
fx:{0:[["They name their range: 44,000 to 50,000. What do you say now?",R`Not "that's fine": it sounds as if 44,000 were fine, too. I thank them and say where I see myself: "I've worked with the same database for a year, so I'd expect to be in the upper half. What would I need for the top?" Now I know what they pay for, and what I should show. If my lowest number is above 50,000, I say so at once.`],["The job is in another city, and your rent would be 600 euros higher. What does that change?","It changes the number below which I say no. 600 euros a month are 7,200 a year, and I pay them after tax. If tax and insurance take 40% of each extra euro, I'd need 12,000 more to live as I do now. But it's no reason for them: what I ask for depends on what such jobs pay in that city. If that isn't enough, I can't take it."]]}});

// ---------- Career ----------

MORE({id:"career.resume",
deep:`<p><b>Format:</b> one page for up to about ten years of experience; reverse chronological; clear headings; a simple single-column layout that applicant tracking systems (ATS) can parse; consistent dates; a link to GitHub or a portfolio. <b>Bullets:</b> action verb + what you did + how (technologies) + measurable result: "Cut p95 API latency from 1.8 s to 380 ms by adding composite indexes and fixing N+1 queries, reducing checkout abandonment 6%." <b>Tailor</b> each application: mirror the job description's keywords truthfully, reorder bullets by relevance. Skills section: group by category, list only what you can discuss in depth. Remove: objective statements, photos (in most countries), irrelevant early jobs, and filler words.</p>`,
ex:[{t:"Résumé bullet checker: verbs, numbers, length and filler",code:R`import re
STRONG = {"built", "designed", "cut", "reduced", "led", "migrated", "automated", "launched", "scaled", "improved", "owned", "shipped", "mentored"}
WEAK = {"worked", "helped", "responsible", "assisted", "involved", "participated", "various", "etc"}
bullets = ["Worked on backend APIs for various features",
           "Responsible for helping with database stuff etc",
           "Cut p95 checkout latency from 1.8 s to 380 ms by adding composite indexes and removing N+1 queries",
           "Built a Kafka-based notification service sending 5M messages a day with 99.8% delivery success"]
for b in bullets:
    words = re.findall(r"[a-zA-Z0-9.%]+", b.lower())
    issues = []
    if words[0] not in STRONG: issues.append("start with a strong action verb")
    if not re.search(r"\d", b): issues.append("add a number (scale, %, time, money)")
    if any(w in WEAK for w in words): issues.append("remove weak/filler words: " + ", ".join(sorted(set(words) & WEAK)))
    if len(words) > 30: issues.append("shorten (under ~30 words)")
    print(("OK   " if not issues else "FIX  ") + b + ("" if not issues else "\n       -> " + "; ".join(issues)))`,run:true}],
q:[{q:"How do you write résumé bullets if your work lacks clear metrics?",a:`<p>Find proxies: scale (requests, users, data volume, number of services), time saved (build time, manual hours), quality (incidents, bug rate, test coverage), adoption (teams using your tool), speed (delivery time), or scope (owned X end to end). Estimates are fine if honest ("about"). If nothing is measurable, describe the outcome concretely: "enabling the team to release daily instead of weekly".</p>`,
 f:[["How many bullets per role?","Three to five for recent roles, fewer for older ones, ordered by relevance to the target job."]]}],
fx:{0:[["This line has several numbers. Which one would you drop first, and which one last?","First the 12: it only says how much I wrote, and nobody knows whether 12 endpoints are a lot. Last the fall from 2% to 0.3%, because that's the result. Together with the 2 million it says even more: 40,000 failed requests a day became 6,000. I'd have that sum ready for the interview, and also how I measured it. A number that I can't explain doesn't belong here."]]}});

MORE({id:"career.projects",
deep:`<p><b>A project that impresses</b> solves a real problem (ideally one you have), is deployed and usable (a live link), has a clear README (what, why, architecture diagram, how to run, trade-offs), tests and CI, and shows depth in the area you're targeting. One deep project beats five tutorial clones. <b>Ideas by target role:</b> backend (a rate-limited API with caching, background jobs and observability), distributed systems (a replicated key-value store with Raft), data (a pipeline from a public API into a warehouse with dashboards and data-quality checks), AI engineering (a RAG app over a document set with evaluation and citations), mobile/web (a polished offline-first app). Write a short blog post about what you learned.</p>`,
ex:[{t:"A README skeleton that makes reviewers take a project seriously",h:`<ol><li><b>Title + one-line pitch:</b> "PaperTrail: semantic search over research papers with cited answers."</li><li><b>Demo:</b> live link, a GIF or screenshot.</li><li><b>Why:</b> the problem and who it's for.</li><li><b>Architecture:</b> a diagram and a paragraph (ingestion → chunking → embeddings → hybrid search → reranker → LLM with citations).</li><li><b>Key decisions and trade-offs:</b> why pgvector over a dedicated vector DB; chunk size chosen by retrieval evaluation.</li><li><b>Results:</b> retrieval recall@5 of 0.86 on 100 labelled questions; p95 latency 1.9 s.</li><li><b>Run it locally:</b> three commands.</li><li><b>Tests and CI:</b> badge, what's covered.</li><li><b>What I'd do next:</b> honest limitations and ideas.</li></ol>`}],
q:[{q:"How do you talk about a side project in an interview so it counts as real experience?",a:`<p>Treat it like production work: the problem and users, architecture and key decisions with alternatives, the hardest technical challenge, how you tested and deployed it, numbers (users, latency, data size, evaluation scores), what broke, and what you'd do differently. Interviewers care about the depth of your reasoning more than whether someone paid you.</p>`,
 f:[["Are tutorial projects useful?","For learning, yes; for your CV, extend them substantially with your own features, scale or deployment."]]}],
fx:{0:[["Somebody posts your link in a big forum, and 5,000 people try it tonight. What happens?","Every question to the language model costs money. If it's one cent, and everybody asks four, that's 200 euros by tomorrow. So before it goes online, I set two limits: ten questions per person, and a total for each day. When the total is reached, the page shows a few saved examples instead of an error. That's also a story for the interview: I thought of it before it happened."]]}});

MORE({id:"career.network",
deep:`<p><b>Referrals</b> are among the most effective ways to get interviews. <b>How to ask:</b> make it easy (the job link, your CV, two lines on why you fit), be specific, and give them an easy out. <b>Cold outreach</b> to engineers or hiring managers: short, specific, personal (mention their talk or post), with a clear small ask (a 15-minute chat or advice, not "give me a job"). <b>Build relationships before you need them:</b> help others, share what you learn (posts, talks, open source), keep in touch with former colleagues, attend meetups and conferences, and maintain an up-to-date LinkedIn and GitHub.</p>`,
ex:[{t:"A referral request that's easy to say yes to",h:GOODBAD(
"Hi, I saw you work at X. Can you refer me? Thanks.",
"Hi Asha, hope the new team is treating you well! I saw X is hiring a backend engineer for the search team (link). It's a close match for what I've been doing: I own our product search (2M searches a day) and led the move to an index that is always up to date. Would you be comfortable referring me? I've attached my CV and a three-line summary you can paste. Totally fine if not, and I'd also love to hear how you find the engineering culture there.",
"Personal, specific about the role and the fit, does the work for them, and gives an easy out.")}],
q:[{q:"How do you reach out to someone you don't know at a company you'd like to join?",a:`<p>Find someone relevant (an engineer on the team, or a hiring manager), reference something specific (their blog post, talk, open-source work), state who you are in one line, and make a small, clear ask: a 15-minute chat about the team, or advice on the role. Keep it under 100 words, follow up once after a week, and be gracious if they don't reply.</p>`,
 f:[["What do you do after the chat?","Thank them, follow any advice they gave, and if appropriate ask whether they'd be comfortable referring you."]]}],
fx:{0:[["Two people whom you know work there. Which one do you ask?",R`The one who has seen my work, even if the other one has a bigger title. A director who only knows my name can't say what I'm like to work with. I wouldn't ask both of them in secret, because colleagues talk. Instead I tell the second one: "Ana is recommending me, but may I ask you something about the team?" So each of them helps with what they know.`]]}});

MORE({id:"career.levels",
deep:`<p><b>Typical progression</b> (titles vary by company): junior (completes well-defined tasks with guidance) → mid-level (owns features end to end independently, reliable delivery) → senior (owns systems or projects, makes design decisions, mentors, handles ambiguity, influences the team) → staff (sets technical direction across teams, solves organisation-wide problems) → principal (company-wide impact). <b>What changes with level:</b> scope (task → feature → system → multiple teams), ambiguity handled, time horizon, and influence. <b>Getting promoted:</b> know your company's criteria, operate at the next level consistently, make your impact visible (design docs, demos, write-ups), and have your manager advocate with evidence.</p>`,
ex:[{t:"Self-assessment against the next level",code:R`criteria = {   # an example ladder for mid -> senior; use your company's real one
    "Owns a system end to end (design, delivery, operations)": 3,
    "Handles ambiguous problems and breaks them down for others": 2,
    "Makes design decisions with clear trade-offs (design docs)": 3,
    "Mentors others and raises team standards": 1,
    "Influences beyond own team": 1,
    "Delivers consistently and communicates risks early": 4,
}
print("score 1-4 (4 = consistently at next level, with evidence)\n")
for c, score in criteria.items():
    print(f"{'#' * score:<4} {score}  {c}" + ("   <- growth area: find a project that needs this" if score <= 2 else ""))
avg = sum(criteria.values()) / len(criteria)
print(f"\naverage {avg:.1f}; discuss growth areas with your manager and ask for an opportunity to show each one")`,run:true}],
q:[{q:"How do you show senior-level behaviour while you're still at mid-level?",a:`<p>Pick a meaningful problem and own it end to end: write the design doc, consider alternatives and trade-offs, coordinate others, anticipate operational issues, and follow through after launch. Mentor newer engineers, improve team practices, communicate proactively with stakeholders, and make your impact visible through write-ups. Ask your manager which senior criteria you're missing and for projects that require them.</p>`,
 f:[["Why do some engineers get stuck at mid-level?","They keep delivering well-defined tasks excellently but don't seek ambiguity, influence or ownership of larger scope."]]}],
fx:{0:[["Suppose you're the interviewer. How do you find out whether somebody already works like a senior?",R`I give them a vague task, such as "People say that our search is bad", and listen to the first five minutes. A mid-level engineer usually starts with a solution, for example a faster index. A senior first asks: who says so, how do we measure it, and what would be good enough? At the end, they also say what their plan costs and what could go wrong with it.`]]}});

MORE({id:"career.learning",
deep:`<p><b>Learning techniques backed by evidence:</b> active recall (test yourself instead of rereading), spaced repetition (review at growing intervals), interleaving (mix problem types rather than doing twenty of one kind), elaboration (explain why and how, connect to what you know), the Feynman technique (explain it simply; gaps show where you don't understand), and deliberate practice (work at the edge of your ability with feedback). <b>For a new technology:</b> read the official getting-started guide, build something small end to end, then read the core concepts docs, then go deeper where your project hurts. Keep notes in your own words.</p>`,
ex:[{t:"Spaced repetition: when to review each topic",code:R`from datetime import date, timedelta
INTERVALS = [1, 3, 7, 16, 35]          # days after first study, growing each successful review
def schedule(start, topic):
    return [(start + timedelta(days=d), topic, i + 1) for i, d in enumerate(INTERVALS)]
start = date(2026, 1, 5)
plan = sorted(schedule(start, "sliding window") + schedule(start + timedelta(days=2), "consistent hashing") +
              schedule(start + timedelta(days=4), "SQL window functions"))
for day, topic, n in plan[:10]:
    print(f"{day:%a %d %b}: review #{n} {topic}")
print("...each review = answer from memory first (active recall), then check")`,run:true}],
q:[{q:"How do you prepare for interviews while working full time?",a:`<p>Consistency over intensity: a fixed daily slot (45–90 minutes) plus a longer weekend session; a plan across areas (DSA patterns, system design, behavioural stories, the company's specifics); spaced review of problems you couldn't solve; weekly timed mocks; tracking progress to stay motivated; and protecting sleep, since tired practice is inefficient. Prioritise by your target roles and weakest areas.</p>`,
 f:[["One week goes wrong, and you don't open your notes once. What do you do on Monday?","I don't try to catch up on everything. First come the reviews that are due, because what I've already learned fades otherwise. The new topics move back by a week. Then I start small, perhaps with 20 minutes a day, until the habit is back. And I ask why the week failed: if it was the time of day, I move my slot, for example to the morning before work."]]}],
});

MORE({id:"career.trends",
deep:`<p><b>A sustainable system:</b> a small set of high-signal sources (a couple of newsletters, engineering blogs of companies you admire, release notes for your core tools), a weekly 30-minute skim rather than constant scrolling, and a "try it" rule: read about a new tool only deeply enough to decide whether to prototype it. Distinguish durable fundamentals (data structures, networking, databases, distributed systems, security) from fast-changing tools. Ask of any trend: what problem does it solve, for whom, at what cost, and is it being used in production?</p>`,
ex:[{t:"Evaluating a hyped technology in five questions",h:`<ol><li><b>What problem does it solve,</b> and do I or my team have that problem?</li><li><b>What does it replace,</b> and what's the cost of switching (learning, migration, operations)?</li><li><b>Who uses it in production,</b> at what scale, and what do their post-mortems say?</li><li><b>How mature is it:</b> release history, maintainers, community, documentation, licence?</li><li><b>What's the smallest experiment</b> (a weekend prototype, one service, a feature flag) that would tell me whether it's worth adopting?</li></ol>`}],
q:[{q:"How would you decide whether your team should adopt a new framework?",a:`<p>Start from the problem it solves for your team, then evaluate maturity, community, licence, performance, learning curve, integration with your stack and long-term maintenance. Run a time-boxed proof of concept on a real but low-risk use case with success criteria agreed upfront, gather team feedback, and write a short decision record with the trade-offs.</p>`,
 f:[["What's an architecture decision record (ADR)?","A short document capturing a decision, its context, options considered and consequences, so future engineers know why."]]}],
fx:{0:[["Suppose you read the tech news every Friday. What if a dangerous security hole becomes known on a Monday?","Then Friday can be too late, because attackers often need only days. So I don't rely on reading there: every day, a program compares my libraries with a list of known holes, and writes to me if it finds one. Everything else can wait. I hear about many things months later, and that's fine: what's really useful comes up again and again, from colleagues or in job ads."]]}});

CON({id:"career.process",d:"career",lv:0,after:"career.network",n:"The hiring process end to end",
eli5:`Getting a tech job is a series of gates: someone notices your application, a recruiter calls, you solve problems with engineers, you chat about your experience, and finally they make an offer. Knowing each gate means no surprises.`,
body:`<ol><li><b>Application or referral.</b> Résumé screened by a recruiter (often in seconds) or an ATS. Referrals and direct outreach get many more answers.</li>
<li><b>Recruiter screen (20–30 min):</b> background, motivation, logistics (location, notice period, visa), compensation expectations. Ask about the process and what each round assesses.</li>
<li><b>Technical screen (45–60 min):</b> one or two coding problems in a shared editor, an online assessment, or a take-home assignment.</li>
<li><b>Onsite / virtual loop (4–6 rounds):</b> coding (DSA), system design (mid-level and above), low-level/object-oriented design, behavioural, sometimes domain rounds (ML, frontend, data) or a project deep-dive.</li>
<li><b>Debrief and hiring committee:</b> interviewers submit written feedback with ratings; a committee or the hiring manager decides, sometimes also the level.</li>
<li><b>Team matching</b> (at some large companies) and <b>offer</b>, then negotiation, references and background checks.</li></ol>
<p><b>Timeline:</b> two to eight weeks. Ask recruiters for timelines, keep processes with different companies roughly in sync so offers arrive together, and follow up politely after a week of silence.</p>`,
keys:["Know each stage and what it measures; ask the recruiter.","Referrals boost response rates.","Align timelines so offers land together.","Feedback is written per round; every round counts."],
q:[{q:"What should you ask the recruiter in the first call?",a:R`<p>Everything I need for a plan. I ask about:</p>
<ul>
<li><b>The rounds:</b> how many there are, in which order, how long each one is, and what it looks at.</li>
<li><b>The format:</b> which language and which editor, whether the code has to run, and whether there's a take-home task. If there's a design round: is it about large systems or about classes?</li>
<li><b>The job:</b> which level, which team, what it works on, and the pay range.</li>
<li><b>The decision:</b> what comes next, who decides, and by when.</li>
</ul>
<p>Then I turn the answers into a plan. If half of the rounds are coding, about half of my practice is coding. I also ask whether they have something to prepare with. And if I only hear "just be yourself", I ask smaller questions that one word can answer: "Will I write code in every round?"</p>`,
 f:[["Should you share your current salary?","Where legal to ask, you can decline and share your expected range instead; focus on market value for the role."],["How do you handle being asked for expectations early?","Give a researched range or ask for theirs first."]]},
 {q:"You did badly in one round of an onsite. What now?",a:`<p>Reset and give full effort to the remaining rounds: hiring decisions weigh all feedback, and one weaker round doesn't always mean rejection. Afterwards, note what went wrong while it's fresh and practise that area. If rejected, ask the recruiter politely for feedback and when you can reapply (often 6–12 months).</p>`,
 f:[["Should you mention the bad round in later interviews?","No; each interviewer assesses independently. Focus on the round in front of you."]]},
 {q:"How do you handle a take-home assignment?",a:R`<p>Ask first, then do the core well. Before you start, find out how long it should take and what they'll look at. Then build what was asked for, with clear names, a few tests and small commits that show how you worked. Extras don't make up for a core that breaks.</p>
<p>Write a short README: how to run it, what you assumed, which decisions you made and why, and what you'd do with more time.</p>
<p>Keep to the suggested time. If they say four hours and you hand in the work of a week, they notice. A simple task in a huge framework doesn't look clever either: it looks as if you can't tell what matters. And keep the code fresh in your mind. Often the next interview is about your solution, and you have to explain and extend it.</p>`,f:[["What if it's going to take far longer than stated?","Prioritise the core and document what you left out and how you'd build it."]]}],
ex:[{t:"Track your pipeline so nothing slips",code:R`from datetime import date
pipeline = [
    {"company": "A", "stage": "onsite", "next": date(2026, 2, 10), "contact": "recruiter"},
    {"company": "B", "stage": "recruiter screen", "next": date(2026, 2, 3), "contact": "referral: former colleague"},
    {"company": "C", "stage": "applied", "next": None, "applied": date(2026, 1, 12)},
    {"company": "D", "stage": "offer", "next": date(2026, 2, 14), "contact": "deadline to respond"},
]
today = date(2026, 2, 1)
order = ["applied", "recruiter screen", "technical screen", "onsite", "offer"]
for p in sorted(pipeline, key=lambda p: -order.index(p["stage"])):
    line = f"{p['company']}: {p['stage']:<16}"
    if p["next"]: line += f" next on {p['next']:%d %b} ({(p['next'] - today).days} days) - {p['contact']}"
    elif (today - p["applied"]).days > 14: line += f" no reply for {(today - p['applied']).days} days -> follow up or find a referral"
    print(line)
print("\nOffer D has a deadline before A's onsite result: ask A to expedite, and D for a few more days.")`,run:true}],
rel:{c:["career.resume","behav.salary","method.rubric"]}});

CON({id:"career.onboarding",d:"career",lv:1,after:"career.levels",n:"Your first 90 days in a new role",
eli5:`Starting a new job is like moving to a new town. First you learn the streets and meet the neighbours, then you help out with small things, and soon you're fixing bigger problems because you know how everything fits together.`,
body:`<ul><li><b>Days 1–30, learn:</b> set up your environment, ship a small change in the first week or two (the deploy path teaches you a lot), read design docs and post-mortems, map the architecture, and meet your team and key partners one-on-one. Ask your manager what success looks like at 30, 60 and 90 days.</li>
<li><b>Days 31–60, contribute:</b> take on a real feature or bug area, join code reviews and on-call shadowing, write down what confused you (fresh eyes spot documentation gaps; fixing them is an easy early win).</li>
<li><b>Days 61–90, own:</b> own a component or project, propose an improvement based on what you've learned, and get feedback from your manager on how you're doing.</li>
<li><b>Habits:</b> keep a work log (useful for one-on-ones, reviews and promotion), ask questions early (time-box being stuck to about 30–60 minutes, then ask with what you've tried), over-communicate progress, and build relationships beyond your team.</li></ul>`,
keys:["Ship something small in week one or two.","Agree 30/60/90-day success with your manager.","Time-box being stuck, then ask with what you tried.","Keep a work log from day one."],
q:[{q:"How do you get productive quickly in a large, unfamiliar codebase?",a:`<p>Start from behaviour: run the system locally, trace one real request end to end (logs, debugger, breakpoints), read the tests for the area you'll work in, and look at recent pull requests to learn conventions. Ask for an architecture overview, draw your own diagram, take small tasks that touch different parts, and keep notes. Use code search and AI assistants to answer "where is X handled?" questions quickly, verifying what they say.</p>`,
 f:[["How do you know when to ask for help?","After a time-box (30–60 minutes) of genuine effort; ask with context: goal, what you tried, and your best guess."],["What's a good first contribution?","Fixing confusing onboarding docs or a small bug: it teaches you the build, review and deploy path."]]},
 {q:"What would you discuss in your first one-on-one with a new manager?",a:`<p>How they like to communicate (written vs verbal, frequency), what success looks like at 30, 60 and 90 days, the team's priorities and challenges, who you should meet, how performance is evaluated, and how you work best and like to receive feedback. Agree on a regular one-on-one cadence and bring an agenda each time.</p>`,
 f:[["Why keep a work log?","It makes one-on-ones, performance reviews and promotion cases much easier and shows your impact clearly."]]},
 {q:"How do you build credibility in a new team?",a:`<p>Deliver small things reliably and early, do what you say you will, ask thoughtful questions, review others' code carefully, take on unglamorous tasks (flaky tests, docs, on-call improvements), and credit others. Hold off on proposing big changes until you understand why things are the way they are; then propose improvements with evidence.</p>`,
 f:[["Why avoid big changes early?","Systems often look odd for reasons you don't know yet; understanding the history first makes your proposals better and better received."]]}],
ex:[{t:"A 30-60-90 day plan for a backend engineer",h:`<table><tr><th>Period</th><th>Goals</th><th>Evidence of success</th></tr><tr><td>Days 1–30</td><td>Environment set up; ship 2–3 small fixes; read the top design docs and last five post-mortems; one-on-ones with the team and two partner teams</td><td>First change in production in week one; own architecture diagram reviewed by a senior engineer</td></tr><tr><td>Days 31–60</td><td>Deliver a medium feature; shadow on-call; improve one onboarding doc</td><td>Feature shipped with tests and monitoring; on-call shadow week done</td></tr><tr><td>Days 61–90</td><td>Own a component; join the on-call rotation; propose one improvement with data</td><td>Short proposal reviewed; manager feedback that you're operating independently</td></tr></table>`}],
rel:{c:["career.levels","career.learning","swe.git"]}});
