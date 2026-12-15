// The personal preparation strategy shown on the "Strategy" page.
const STRATEGY_HTML = `
<h1>Your strategy: never freeze again</h1>
<p class="lede">Written for you: a working engineer aiming at SDE-1 and beyond, who wants every domain from level 0, prepares in Python, has no fixed interview date, and froze in the last interview, going “left, right and centre”. The plan fixes the cause first, then builds breadth and depth steadily.</p>

<h2>1. What actually went wrong (and the fix for each)</h2>
<table>
<tr><th>What happened</th><th>Real cause</th><th>Fix in this app</th></tr>
<tr><td>Froze in the coding round</td><td>No fixed procedure, so with nerves there was nothing to hold on to</td><td>The <a href="#c-method.framework">6-step framework</a>, practised on <i>every</i> problem until it's automatic</td></tr>
<tr><td>Python syntax slipped</td><td>Syntax wasn't automatic, so it used up working memory under pressure</td><td>Python domain L0–L1 drills + daily typed practice in the Arena (no autocomplete)</td></tr>
<tr><td>Couldn't structure HLD/LLD answers</td><td>No template; started drawing boxes without requirements</td><td>The <a href="#c-hld.intro">HLD framework</a> and <a href="#c-lld.approach">LLD 7 steps</a>, with step-by-step case studies</td></tr>
<tr><td>Ideas came out jumbled</td><td>Thinking and talking were never practised together</td><td><a href="#c-behav.explain">Headline → points → check in</a>, plus the “Explain” tab on every concept, graded by AI</td></tr></table>

<h2>2. The principles</h2>
<ol class="rules">
<li><b>Procedure beats talent under pressure.</b> When nervous, you fall back to the level of your habits. The frameworks are habits you build now.</li>
<li><b>Practise out loud, always.</b> Silent practice trains the wrong skill. Narrate every problem as if an interviewer is listening.</li>
<li><b>Recall, don't re-read.</b> The Drill uses spaced repetition: answer first, then reveal, then rate honestly.</li>
<li><b>Depth before breadth in each phase, breadth across phases.</b> Finish a phase's “Confident” bar before moving on, but every phase touches several domains.</li>
<li><b>Fundamentals outlive tools.</b> Trends change monthly; the Atlas concepts don't. Learn the concept, then map tools onto it.</li>
<li><b>Consistency over intensity.</b> With a job, 60–90 focused minutes a day for months beats weekend marathons.</li></ol>

<h2>3. The phases (follow the path on Today)</h2>
<p>The Today page always shows your next concept. Rough timings at about 8–10 hours a week. Go faster or slower as needed; there's no deadline.</p>
<table>
<tr><th>Phase</th><th>Focus</th><th>Roughly</th><th>Done when</th></tr>
<tr><td>0</td><td>The method, Python from zero, Big-O, thinking out loud</td><td>2–3 weeks</td><td>You can solve 10 warm-ups out loud using all 6 steps, without looking anything up</td></tr>
<tr><td>1</td><td>Core patterns: hashing, two pointers, window, stack, binary search, sorting, recursion</td><td>5–6 weeks</td><td>You can solve most easy and many medium problems in these patterns in 25 minutes</td></tr>
<tr><td>2</td><td>OOP, SQL, OS, networking, engineering basics</td><td>4–5 weeks</td><td>You can answer the theory questions in the Drill marked “Good” or “Easy”</td></tr>
<tr><td>3</td><td>Trees, graphs, heaps, DP; LLD patterns; HLD fundamentals; your STAR stories</td><td>8–10 weeks</td><td>SDE-1/2 ready: a passing mock in each round type</td></tr>
<tr><td>4</td><td>AI engineering, cloud, web, security, data, hardware</td><td>6–8 weeks</td><td>You can explain how a modern product is built end to end</td></tr>
<tr><td>5</td><td>Distributed systems, case studies in depth, internals</td><td>ongoing</td><td>Senior-style design discussions feel natural</td></tr>
<tr><td>6</td><td>Specialist topics: graphics, mobile, hardware depth, frontier</td><td>ongoing</td><td>Your own interests</td></tr></table>
<p class="small">Interviews can start at the end of Phase 3. Keep progressing afterwards: the later phases are what make you valuable in any team.</p>

<h2>4. Your daily loop (60–90 minutes)</h2>
<ol class="rules">
<li><b>10 min, Drill reviews:</b> clear the cards due today. Say each answer out loud before revealing.</li>
<li><b>20 min, learn one concept:</b> watch the video, read the explanation, run the code, answer its questions.</li>
<li><b>30–40 min, one coding problem:</b> in the Arena, timed, using the 6 steps out loud. If stuck for 15 minutes, take one hint, never the full solution.</li>
<li><b>5–10 min, explain:</b> use the Explain tab on today's concept; let the AI grade your explanation. Fix the gaps it finds.</li></ol>

<h2>5. Your weekly rhythm</h2>
<table>
<tr><th>Day</th><th>Extra focus (on top of the daily loop)</th></tr>
<tr><td>Mon–Thu</td><td>The daily loop, following the path</td></tr>
<tr><td>Fri</td><td>Re-solve two problems from last week from memory (no notes)</td></tr>
<tr><td>Sat</td><td>One design session: an LLD or HLD case study with the AI interviewer in the Coach (45 min)</td></tr>
<tr><td>Sun</td><td>Behavioural: write or polish one STAR story, then tell it out loud to the Coach. Then 15 min on Trends</td></tr></table>

<h2>6. The anti-freeze protocol (memorise this)</h2>
<pre data-c="strat:freeze"></pre>
<ol class="rules">
<li><b>Repeat</b> the problem in your own words and ask one clarifying question.</li>
<li><b>Example:</b> work through a small input by hand, out loud.</li>
<li><b>Brute force:</b> say it, with its complexity, even if it's slow. You now have a solution.</li>
<li><b>Bottleneck:</b> “What work is repeated?” Run through the pattern checklist: hash map? sort? two pointers? window? heap? BFS/DFS? DP?</li>
<li><b>Narrate when stuck:</b> “I'm considering X because… the problem is…” Never more than 30 seconds of silence.</li>
<li><b>Code clean, then test</b> with your example and one edge case before saying you're done.</li></ol>

<h2>7. Mock interviews</h2>
<ul>
<li><b>From Phase 1:</b> one AI mock every week in the Coach (coding mode), out loud with the timer.</li>
<li><b>From Phase 3:</b> alternate weekly between coding, LLD, HLD and behavioural mocks; once a month, a full loop (four rounds in a day) with the Mock page.</li>
<li><b>Real humans:</b> once a month, a mock with a friend or a peer platform. Real pressure is the best training against freezing.</li>
<li>After every mock, write down <b>one</b> thing to fix and make it next week's focus.</li></ul>

<h2>8. How to use this app</h2>
<ul>
<li><b>Today:</b> your 4 tasks for the day; just do them.</li>
<li><b>Atlas:</b> every domain from L0 Zero to L4 Expert. Each concept has a video from a top English-language tutor, a plain-words explanation, runnable code, interview questions with follow-ups, and AI tabs.</li>
<li><b>Drill:</b> spaced-repetition questions. Filter by domain, concept or level; press “🔀 Another question” for a fresh one on the same concept (generated by AI and saved).</li>
<li><b>Coach:</b> an AI interviewer that asks, follows up and gives feedback, in coding, concept, LLD, HLD, behavioural, teach-me and code-review modes.</li>
<li><b>Arena / Practice:</b> 230+ Python problems with tests, hints and solutions.</li>
<li><b>Tracker:</b> streak, heatmap, level per domain, weak spots. Aim to raise every domain one level at a time.</li>
<li><b>Trends:</b> curated list plus a live AI briefing with web search. Check it weekly.</li></ul>

<h2>9. Before a real interview</h2>
<ul>
<li>One week before: ask the recruiter what each round tests (and whether AI tools are allowed). Drill only those areas plus your weak spots.</li>
<li>Prepare 8–10 STAR stories and the answers to “Tell me about yourself” and “Why us?” (the Behavioural domain).</li>
<li>The day before: light review only, sleep well, and test your setup (editor, camera, mic).</li>
<li>On the day: use the frameworks, think out loud, and remember an interview is a conversation where they <i>want</i> you to succeed.</li></ul>
`;
C["strat:freeze"] = R`# Anti-freeze: say these out loud, in order
1. "Let me restate the problem..."        # confirm understanding
2. "For example, if the input is..."      # work a small example
3. "The brute force is ... O(n^2)."       # always have a solution
4. "The repeated work is... so I'll use"  # pattern checklist
5. "I'm stuck on X; options are A or B."  # narrate, never go silent
6. "Let me test with the example + edge."  # verify before 'done'`;
