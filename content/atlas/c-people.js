// Domains: behavioural interviews & communication; career growth.
{
const K = (d) => (id, lv, n, eli5, body, keys, q, c, extra) => CON(Object.assign({id: d + "." + id, d, lv, pr: lv <= 1 ? 1 : 2, n, eli5, body, keys, q, rel: {c: c || []}}, extra || {}));
const B = K("behav"), CR = K("career");

B("explain",0,"Explaining your thinking clearly",
`When nervous, people either go silent or ramble from one idea to the next. The fix is a simple shape for every answer: headline first, then a few numbered points, then check in.`,
`<p>Interviewers can only grade what they hear. A clear structure stops rambling and gives you something to hold on to when you feel stuck:</p>
<ol><li><b>Headline first</b> (one sentence): “I'd use a hash map so it's one pass, O(n).”</li>
<li><b>Signpost:</b> “Three parts: the idea, an example, then edge cases.”</li>
<li><b>Walk through</b> each point briefly, with a concrete example.</li>
<li><b>Check in:</b> “Should I go deeper on any part?”</li></ol>
<p>When stuck, <b>narrate the state</b> instead of going silent: “I'm stuck on how to avoid the second loop. Options I see are sorting or a hash map. Let me try the hash map on the example.” Silence reads as lost; narrated struggle reads as problem solving. The <b>Feynman technique</b> trains this: explain a concept in plain words as if to a 12-year-old; wherever you stumble is a gap to study. <b>Grade my explanation</b>, under “Practise with AI” in every lesson, checks exactly this.</p>`,
["Headline → signpost → points → check in.","Narrate when stuck; never go silent for long.","Concrete example beats abstract talk.","Practise explaining out loud daily (Feynman)."],
[{q:"You've been asked a question and your mind goes blank. What exactly do you say and do?",a:R`<p>I say it openly, and then I follow a few fixed steps. "Let me take a moment to think" is a normal thing to say, and it buys me ten quiet seconds.</p>
<p>First I say the question again in my own words, and ask whether that's right. In a coding task, I then work through a tiny example by hand. What my hand does is usually the slow solution, so I say it: "I could check every pair. That's O(n²)." Now there's something to improve, and I ask which work is done twice. With any other question, I write down three words and begin with the first.</p>
<p>I take these steps out loud. If the interviewer hears where I am, they can help me. And because under stress I can only do what has become a habit, I use the same steps on easy questions at home, against the clock.</p>`,
 f:[["How do you stop rambling?","Lead with a one-sentence answer, give at most three supporting points, then stop and ask whether they want more depth."],["How do you practise this?","Record yourself answering a question in two minutes, listen back, and tighten it; explain one concept a day in plain words (Grade my explanation, at the end of each lesson); do weekly mock interviews."]]},
 {q:"Explain a technical concept you know well to a non-technical person.",a:`<p>Pick something like caching: “It's like keeping your most-used books on your desk instead of walking to the library each time. It's much faster, but the desk is small, so you choose which books to keep and occasionally a book on your desk is an old edition.” Use an analogy, avoid jargon, check understanding, then add one real example from your work.</p>`,f:[["How do you adjust the same explanation for a senior engineer?","Drop the analogy, use precise terms (cache-aside, TTL, invalidation, hit ratio), and focus on trade-offs and failure modes."]]}],
["method.thinkaloud","behav.star"]);

B("star",1,"The STAR method",
`Tell work stories like a short film: where we were (Situation), what I had to do (Task), what I did (Action), and how it ended (Result).`,
`<p>Behavioural questions (“Tell me about a time…”) are scored on concrete evidence of past behaviour. Use <b>STAR</b>:</p>
<ul><li><b>Situation</b> (10%): just enough context: team, product, stakes.</li>
<li><b>Task</b> (10%): your responsibility or the goal.</li>
<li><b>Action</b> (60%): what <b>you</b> did, in specific steps; say “I”, not “we”; include why you chose that approach.</li>
<li><b>Result</b> (20%): measurable outcome (numbers), what you learned, what you'd do differently.</li></ul>
<p>Aim for about 2 minutes, then let them dig in. Prepare 8–10 stories that each cover several themes (conflict, failure, leadership, ambiguity, deadline, mistake, learning, impact) and practise them out loud.</p>`,
["Action is the biggest part; say “I”.","Quantify results.","8–10 reusable stories.","2 minutes, then invite follow-ups."],
[{q:"Tell me about the project you're most proud of.",a:`<p>Use STAR with numbers: the situation and why it mattered; your specific role; 2–4 concrete actions, including a technical decision and its trade-off; the measurable result (latency down 40%, saved 10 hours a week, unblocked a launch); and one learning. Prepare this one first, since it's asked almost everywhere.</p>`,
 f:[["What was the hardest technical decision in that project?","Name the options you considered, the criteria, the decision and its trade-off, and how it turned out."],["What would you do differently?","Show self-awareness with a specific, credible improvement (earlier load testing, involving stakeholders sooner), not a fake weakness."],["What exactly was your contribution versus the team's?","Be precise about what you personally designed, built or drove; credit others honestly."]]}],
["behav.project","behav.tellme"]);

B("tellme",0,"“Tell me about yourself”",
`Your 90-second movie trailer: who you are now, the best bits of your story, and why you're here today.`,
`<p>Formula: <b>Present → Past → Future</b>, about 60–90 seconds. Present: your current role and what you work on (one concrete highlight). Past: 1–2 relevant experiences or skills that built up to this. Future: why this role and company is the logical next step. Tailor it to the job; don't recite your CV; end with a hook they can ask about.</p>`,
["Present → past → future.","60–90 seconds.","Tailor to the role; end with a hook."],
[{q:"Tell me about yourself.",a:`<p>Example shape: “I'm a software engineer at X, where I build Y in Python. Recently I [concrete achievement with a number]. Before that I [relevant experience] which got me into [domain/skill]. I'm now looking for [kind of role] where I can [growth/impact], which is why this role at [company] stood out, especially [specific thing].”</p>`,
 f:[["Why are you leaving your current job?","Stay positive and forward-looking: growth, scope, interest in the domain; never criticise your employer."],["You said you cut the loading time by 40%. What exactly was your part in that?",R`Say what you did yourself, what others did, and how you measured it: "I found the slow query and added an index, a colleague tested it, and the average went from 800 to 480 ms." Expect this question about every number in your introduction. If you can't explain a number in this way, leave it out.`]]}],
["behav.star","behav.whyus"]);

B("whyus",0,"“Why this company?” and “Why this role?”",
`Show you've done your homework: what they build, why it matters to you, and how you'll help.`,
`<p>Research the product, mission, engineering blog, recent news and tech stack. Answer with three parts: <b>what excites you about them specifically</b> (product, problem, scale, culture), <b>how your skills fit</b> the role, and <b>what you want to learn or grow into</b>. Avoid generic answers (“great company”) and compensation as the reason.</p>`,
["Specific to the company.","Fit + growth + genuine interest.","Mention something you learnt from research."],
[{q:"Why do you want to work here?",a:`<p>“I use [product] and I'm impressed by [specific feature/engineering challenge]. I read your post about [blog/topic]; that's the kind of problem I want to work on. My experience with [relevant skill] fits the role's focus on [X], and I want to grow in [area] with a team that [specific practice].”</p>`,f:[]}],
["behav.tellme"]);

B("conflict",1,"Conflict and disagreement",
`Interviewers want to know you can disagree like an adult: listen first, argue with facts, decide together, and stay friends afterwards.`,
`<p>Pick a real, professional disagreement (technical approach, priorities, a deadline), not a personal feud. Show that you: sought to understand the other view, used data or experiments rather than opinions, communicated respectfully (privately first), found common goals, reached a decision (yours, theirs or a compromise), committed to it (“disagree and commit”), and preserved the relationship. End with the outcome and what you learned.</p>`,
["Professional, not personal.","Listen → data → decide → commit.","The relationship survives.","Never blame; show empathy."],
[{q:"Tell me about a time you disagreed with a teammate or manager.",a:`<p>STAR: the context and the disagreement (e.g. rewriting a service vs incrementally fixing it); how you understood their reasoning; how you proposed a data-driven way to decide (a spike, metrics, a design doc with trade-offs); the decision and how you supported it even if it wasn't yours; the outcome; and what you learned about collaboration.</p>`,
 f:[["What if you'd been overruled and you still thought you were right?","Explain how you'd voice concerns clearly once with evidence, then commit fully, while monitoring the risks and raising them again if new data appears."],["What if there had been no time to try both ways? How would you have decided?","I'd suggest the one that's easier to undo, because then a mistake stays cheap. If both are hard to undo, the person who has to run the system later has the last word. And we'd fix a day to look at it again, so that nobody has to keep arguing until then."]]}],
["behav.star","behav.amazon"]);

B("failure",1,"Failures and mistakes",
`Everyone fails. What interviewers want to see is that you own it, fix it, and change how you work so it doesn't happen again.`,
`<p>Choose a real failure with genuine stakes (not a disguised strength). Structure: what happened and your part in it (own it plainly), the immediate actions to limit damage, the root cause, what you changed afterwards (process, habits, tests, communication), and evidence that the change worked. Keep blame out.</p>`,
["Own it; no blame.","Fix → root cause → prevention.","Show the lesson applied later."],
[{q:"Tell me about a time you failed.",a:R`<p>I'd tell a real story and begin with my own part. For example: "I put a change live without a load test, because we were late. At noon, when most people order, our payment page went down for half an hour. Leaving out the test was my decision."</p>
<p>"I told the team at once, rolled the change back, and wrote to the support team what they could tell the customers. The next day, we found the reason: the page asked the database once for every item in the basket, and my test had only one. Now the load test runs by itself before every release. We've had 40 releases since then, and none of them took the page down."</p>
<p>The order matters: what went wrong and what it cost, my part, whom I told and how I limited the damage, the reason, the change, and the proof that it works.</p>`,f:[["What did you learn about yourself?","A genuine insight, e.g. you tend to say yes to deadlines without stating risks, and how you now handle that."],["Has the new test ever stopped a release?","Yes, twice. The second time it was a change of my own: with 200 orders at once the page got slow, and no customer ever saw it. A new rule convinces when you can name something it has caught. If it has caught nothing yet, say so, and say how you know that it runs."]]}],
["behav.star","method.rubric"],{vx:["method.failed"]});

B("project",1,"Your projects, deep dive",
`Interviewers will zoom into one of your projects like a microscope: why you built it that way, what broke, what you'd change. Know your own work cold.`,
`<p>For 2–3 projects, prepare: the problem and users; the architecture (draw it in 1 minute); your specific contributions; key technical decisions and alternatives; scale and numbers; the hardest bug or challenge; testing and deployment; results; and what you'd improve. Expect “why not X?” questions. This round often decides levelling: depth and ownership signal seniority.</p>`,
["Draw the architecture in a minute.","Know the trade-offs behind each decision.","Have numbers: scale, latency, impact.","Hardest bug story ready."],
[{q:"Walk me through the architecture of a system you built.",a:`<p>Start with the problem and scale, draw the components and data flow end to end, explain the main design decisions and their trade-offs, highlight your part, then discuss what went wrong and how you'd evolve it. Keep it high-level first, then go deep where asked. If they ask about a part that a colleague built, say whose it was, what you know about it, and how your part met theirs.</p>`,
 f:[["Why did you choose that database?","Name the access patterns, consistency and scale needs, the alternatives considered and the trade-off accepted."],["What happens in your system if the database doesn't answer for ten minutes?",R`Follow one request through your drawing, and say where it stops: "The product pages still open, because they come from the cache. But nobody can order, and the page says so." Then say why you accepted that: "A second database would have cost more than ten minutes without orders." If you don't know what would happen, say how you'd try it out.`]]},
 {q:"Tell me about the hardest bug you've fixed.",a:`<p>Describe the symptom and impact, how you reproduced it, the hypotheses you tested (logs, debugger, bisect), the root cause (be technical), the fix, and the prevention (a test, monitoring). Show systematic debugging rather than luck.</p>`,f:[]}],
["behav.star","swe.designdoc"]);

B("amazon",2,"Leadership principles and values-based interviews",
`Many companies score answers against their values (Amazon's leadership principles are the famous example). Map each of your stories to the values they care about.`,
`<p>Amazon has 16 principles: Customer Obsession, Ownership, Invent and Simplify, Are Right A Lot, Learn and Be Curious, Hire and Develop the Best, Insist on the Highest Standards, Think Big, Bias for Action, Frugality, Earn Trust, Dive Deep, Have Backbone; Disagree and Commit, Deliver Results, Strive to be Earth's Best Employer, and Success and Scale Bring Broad Responsibility. Other companies have their own values (Google: “Googleyness”, collaboration, ambiguity; Meta: move fast, impact). Read the company's values and prepare a story matrix: stories × values.</p>`,
["Read the company's values.","Story matrix: each story covers several values.","Specific data and “I” actions.","Expect deep follow-ups (Dive Deep)."],
[{q:"Tell me about a time you took ownership of something outside your responsibilities.",a:R`<p>I take a problem that nobody owned, and keep the beginning short: "Every third release failed. Everybody just started it again, and nobody looked for the reason."</p>
<p>Most of the time goes to what I did, and why. "I counted the failures for a week, so that we knew what they cost us. Two tests got in each other's way. I repaired them, and asked the people who know the release script to check my change."</p>
<p>Then comes the result, with a number, and what has stayed: "After that, only one release in 50 failed. And the script now has an owner, so it won't go that far again."</p>
<p>I leave out stories that only show long hours. "I worked all weekend" proves that I was tired. They want to see judgement: why this problem, and why it was worth my time.</p>`,
 f:[["And what happened to your own work in that time?",R`Name the price, with a number: "It took me one day a week for a month. I asked my manager first, and we put off a small task." If you say that nothing suffered, they'll ask where the time came from. A price that you chose on purpose, and that the others knew about, shows good judgement.`],["Tell me about a time you went above and beyond for a customer.","Make the customer impact concrete and show judgment about trade-offs."]]}],
["behav.star","behav.conflict"]);

B("questions",0,"Questions to ask your interviewers",
`The end of the interview is your turn to interview them. Good questions show curiosity and help you decide if you actually want the job.`,
`<p>Always have 3–5 ready. Good ones: “What does success look like in the first 6 months?”, “What's the biggest challenge the team faces right now?”, “How are technical decisions made?”, “How do code reviews and on-call work?”, “What do you enjoy most about working here?”, “How do engineers grow here?”. Avoid things you could have Googled; ask salary questions to the recruiter, not the engineers.</p>`,
["Always ask something.","Tailor to the interviewer's role.","Use answers to evaluate the job."],
[{q:"Do you have any questions for me?",a:`<p>Ask 2–3 tailored questions, e.g. “What would a great first six months look like for this role?” and “What's a recent technical challenge the team solved, and how?”. Listen and follow up briefly. It leaves a strong final impression.</p>`,f:[]}],
["behav.tellme"]);

B("salary",2,"Offers and salary negotiation",
`Negotiating is normal and expected. Be polite, know your market value, and talk about the whole package, not just one number.`,
`<p>Research ranges (levels.fyi, Glassdoor, peers). Avoid giving a number first if you can (“I'd like to understand the role and level first; I'm sure we can find something fair”). Once you have an offer, express enthusiasm, ask for time, and negotiate on total compensation (base, bonus, equity, joining bonus, level, start date, remote work). Competing offers are the strongest lever. Be honest and get the final offer in writing.</p>`,
["Research the market.","Negotiate total compensation and level.","Competing offers are leverage.","Stay warm and honest."],
[{q:"What are your salary expectations?",a:`<p>Deflect early: “I'm focused on finding the right role; could you share the range budgeted for this position?” If pressed, give a researched range based on the market for the level, with the bottom of your range still acceptable, and mention flexibility across the total package. If an online form insists on a number, write one from the upper half of that range, and come back to it on the phone.</p>`,f:[]}],
["career.levels"]);

CR("resume",0,"Résumé that gets interviews",
`A recruiter's first look at your résumé often takes only a few seconds. Show impact with numbers, not a list of duties.`,
`<p>One page (two if very experienced), clean layout, ATS-friendly (simple formatting, standard headings). Bullets in the form <b>accomplished X, measured by Y, by doing Z</b>: “Cut API p95 latency 45% by adding Redis caching and query indexes.” Lead with impact and technologies; tailor keywords to the job; include projects and links (GitHub, portfolio). No photos, long objectives or skill bars.</p>`,
["Impact bullets with numbers.","Tailor to each role.","ATS-friendly formatting.","Projects with links."],
[{q:"How would you rewrite “Worked on backend APIs” on a résumé?",a:`<p>“Built 12 REST endpoints in FastAPI serving 2M requests/day; reduced error rate from 2% to 0.3% by adding validation and retries.” This shows what you built, scale, tech, and measurable impact.</p>`,f:[]}],
["career.projects"]);

CR("projects",1,"Side projects that teach and impress",
`The best projects solve a real problem you have, so you actually finish them, and they give you great stories for interviews.`,
`<p>Choose projects that are deployed, used (even by a few people), and show depth: an API with auth, a database, tests, CI/CD and monitoring; or an AI app with RAG and evals. Write a good README with architecture and decisions. One deep, finished project beats five tutorials. Building in public (blog posts, demos) compounds.</p>`,
["Solve your own real problem.","Deploy it; get real users.","README with architecture and trade-offs."],
[{q:"Describe a side project you'd build to prepare for a backend/AI role.",a:`<p>For example, a personal knowledge assistant: a FastAPI back end with auth, PostgreSQL + pgvector, document ingestion and RAG with citations, an eval suite, Docker deployment with CI, and monitoring, then write up the design decisions and what you measured.</p>`,f:[]}],
["career.resume","llm.rag"]);

CR("network",1,"Referrals and networking",
`Many jobs are found through people. A referral is a friend handing your CV to the hiring manager instead of you posting it into a pile.`,
`<p>With a referral, an interview is much more likely. Build genuine connections: alumni, ex-colleagues, meetups, online communities, and open source. When asking, be specific and easy to help: share the job link, your résumé and 2–3 lines on why you fit. Give value back (share knowledge, help others). Keep LinkedIn and GitHub up to date.</p>`,
["Referrals beat cold applications.","Make asks specific and easy.","Give before you ask."],
[{q:"How would you ask a former colleague for a referral?",a:`<p>“Hi X, hope you're well! I'm applying for [role, link] at your company. Given my work on [relevant thing], I think I'd be a strong fit. Would you be comfortable referring me? I've attached my résumé and a 3-line summary you can forward. No worries if not!”</p>`,f:[]}],
["career.resume"]);

CR("levels",2,"Engineering levels and how to grow",
`Levels describe scope: a junior engineer delivers well-defined tasks; seniors own whole projects and make others better; staff engineers shape direction across teams.`,
`<p>Typical ladder: junior (well-scoped tasks with guidance) → mid-level (owns features end to end independently) → senior (owns projects, ambiguity, mentors, design leadership) → staff/principal (cross-team technical direction). Growth comes from expanding <b>scope</b>, <b>impact</b>, <b>ownership</b> and <b>influence</b>: volunteer for ambiguous problems, write design docs, mentor, communicate results, and make your manager aware of your goals.</p>`,
["Levels = scope and impact.","Make your work visible.","Own ambiguous problems; mentor others."],
[{q:"What's the difference between a mid-level and a senior engineer?",a:`<p>A mid-level engineer reliably delivers well-defined features. A senior engineer turns ambiguous problems into plans, owns projects end to end, makes sound trade-offs, anticipates risks, raises the bar through reviews and mentoring, and influences beyond their own code.</p>`,f:[]}],
["career.learning"]);

CR("learning",0,"Learning how to learn",
`Re-reading feels productive but fades fast. Testing yourself, spacing your practice and explaining things out loud are what make knowledge stick.`,
`<p>Evidence-based learning: <b>active recall</b> (test yourself instead of re-reading), <b>spaced repetition</b> (review just before you'd forget; the Drill and its Again/Hard/Good/Easy buttons do this), <b>interleaving</b> (mix problem types), <b>elaboration</b> (explain why and how, Feynman-style), <b>deliberate practice</b> at the edge of your ability with feedback, and enough sleep. Consistency beats intensity: a little every day for months.</p>`,
["Active recall > re-reading.","Spaced repetition.","Interleave topics.","Daily consistency."],
[{q:"How do you learn a new technology quickly?",a:`<p>Get the big picture from a good overview, build something small immediately, read official docs for the parts you use, test yourself on key concepts, review them spaced over the following days, and explain what you learnt to someone (or write it up).</p>`,f:[]}],
["method.learn","career.trends"]);

CR("trends",1,"Staying ahead: tech trends without drowning",
`The tech world changes every week. Staying ahead isn't reading everything; it's a small routine of good sources, trying new tools hands-on, and connecting them to fundamentals.`,
`<p>Build a weekly routine: skim a few high-signal sources (see the Trends page), pick one new tool or idea a week to try hands-on, write down one takeaway, and connect each trend to fundamentals (an AI agent is an event loop plus tool calls; a vector database is ANN search). Fundamentals change slowly, and they're what let you evaluate fast-moving tools. The Trends page includes an AI briefing that searches the web for the latest developments.</p>`,
["A weekly routine, not doomscrolling.","Try tools hands-on.","Map trends to fundamentals."],
[{q:"How do you keep up with new technology?",a:`<p>Describe a concrete routine: specific newsletters and blogs, a weekly hands-on experiment (e.g. building a small agent with a new framework), notes or posts on what you learnt, and how you evaluate hype (does it solve a real problem? what are the trade-offs?). Give a recent example.</p>`,f:[]}],
["llm.aicoding","career.learning"]);
}
