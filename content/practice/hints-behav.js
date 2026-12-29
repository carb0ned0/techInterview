// Behavioural interviews (part 1: explain, STAR, tell me about yourself, why us, conflict, failure, project
// deep dive): each lesson's exercise (fill the blanks / fix the bug), new problems so every lesson has an
// easy, a medium and a hard one, and 3-level hints for the existing problems: what you need to know, how it
// connects to this problem, then the plan.
{
// ---------- behav.explain ----------
P({id:"xj1",tp:"eng",c:"behav.explain",t:"Headline, signpost, points, check-in (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The lesson's answer shape, written as code. <code>answer(headline, points, check)</code> builds a spoken answer: the headline first, then a signpost ("I'll cover 2 things."), then one numbered sentence per point ("First, ...", "Second, ..."), then the check-in. Only one to three points are allowed (more and the listener loses track). <code>stuck(obstacle, options, next_try)</code> builds the sentence you say instead of going silent. Fill the blanks.`,
sig:"answer(headline, points, check) / stuck(obstacle, options, next_try)",
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
st:R`ORDINALS = ["First", "Second", "Third"]

def answer(headline, points, check="Should I go deeper on any part?"):
    if not 1 <= len(points) <= ___:
        raise ValueError("keep it to one to three points")
    lines = [___]                                   # 1. headline first
    lines.append(f"I'll cover {___} things.")       # 2. signpost
    for i, p in enumerate(points):                  # 3. numbered points
        lines.append(f"{ORDINALS[___]}, {p}.")
    lines.append(___)                               # 4. check in
    return " ".join(lines)

def stuck(obstacle, options, next_try):
    # narrate the state instead of going silent
    return f"I'm stuck on {obstacle}. Options I see are {' or '.join(___)}. Let me try {next_try} on the example."`,
T:[["answer(\"I'd use a hash map: one pass, O(n).\", ['the idea', 'an example'])","\"I'd use a hash map: one pass, O(n). I'll cover 2 things. First, the idea. Second, an example. Should I go deeper on any part?\""],["answer('Add an index first.', ['why', 'how', 'the risk'], 'Questions?').endswith('Third, the risk. Questions?')","True"],["answer('Add an index first.', ['why']).startswith('Add an index first. ')","True"],["err(answer, 'A.', ['a', 'b', 'c', 'd'])","'ValueError'"],["err(answer, 'A.', [])","'ValueError'"],["stuck('avoiding the second loop', ['sorting', 'a hash map'], 'the hash map')","\"I'm stuck on avoiding the second loop. Options I see are sorting or a hash map. Let me try the hash map on the example.\""]],
h:["The headline is the first thing said, unchanged.","The signpost counts the points.","ORDINALS is indexed from 0, like enumerate."],
hz:["The shape is headline → signpost → points → check-in, with two or three points at most. <code>enumerate</code> gives each point's position from 0, which matches the list of ordinal words. <code>' or '.join(list)</code> glues options together with \" or \".","The first line is the headline itself; the signpost needs the number of points; each point sentence picks its ordinal word by the loop index; the last line is the check-in argument. The narration joins the list of options.","Blanks in order: the maximum number of points (3), <code>headline</code>, <code>len(points)</code>, <code>i</code>, <code>check</code>, and <code>options</code>."],
sol:R`ORDINALS = ["First", "Second", "Third"]

def answer(headline, points, check="Should I go deeper on any part?"):
    if not 1 <= len(points) <= 3:
        raise ValueError("keep it to one to three points")
    lines = [headline]                              # 1. headline first
    lines.append(f"I'll cover {len(points)} things.")  # 2. signpost
    for i, p in enumerate(points):                  # 3. numbered points
        lines.append(f"{ORDINALS[i]}, {p}.")
    lines.append(check)                             # 4. check in
    return " ".join(lines)

def stuck(obstacle, options, next_try):
    # narrate the state instead of going silent
    return f"I'm stuck on {obstacle}. Options I see are {' or '.join(options)}. Let me try {next_try} on the example."`,
why:`The order is the point: the listener hears your answer first, knows how much is coming, can follow each numbered part, and gets a chance to steer. The stuck sentence turns silence into visible problem solving: the obstacle, the options, the next step.`,
w:["Start with background and arrive at the answer at the end.","Say the answer first, announce the parts, number them, then check in.",["headline as the first line","signpost with the count","First / Second / Third for each point","check-in last","for being stuck: obstacle, options, next try"],"Letting the list of points grow to five or six; nobody can follow that out loud."]});

P({id:"nj1",tp:"eng",c:"behav.explain",t:"Plan an explanation from what the listener knows",d:"H",pr:2,
p:`To explain a concept you start from what the listener already knows and add one layer at a time. <code>concepts</code> maps each term to the terms you must explain before it (its prerequisites). Write <code>explain_plan(concepts, target, known)</code> returning the list of terms to explain, in order, so that every term comes after its prerequisites. Skip terms in <code>known</code> (and don't explain their prerequisites because of them). Explain a term's prerequisites in alphabetical order, each one completely (with its own prerequisites) before the next, then the term itself; never list a term twice. A term missing from <code>concepts</code> has no prerequisites. If the prerequisites go round in a circle, raise <code>ValueError</code>.`,
sig:"explain_plan(concepts, target, known)",st:R`def explain_plan(concepts, target, known):
    pass`,
cons:["at most 200 terms","known is a set of terms"],
setup:R`C = {"cache": ["memory", "database"], "database": ["table"], "memory": [], "table": [],
     "cdn": ["cache", "server"], "server": []}
def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
T:[["explain_plan(C, 'cdn', set())","['table', 'database', 'memory', 'cache', 'server', 'cdn']"],["explain_plan(C, 'cdn', {'cache'})","['server', 'cdn']"],["explain_plan(C, 'table', {'table'})","[]"],["explain_plan({'x': ['y', 'z'], 'y': ['w'], 'z': ['w']}, 'x', set())","['w', 'y', 'z', 'x']"],["err(explain_plan, {'a': ['b'], 'b': ['a']}, 'a', set())","'ValueError'"],["explain_plan(C, 'cache', {'table'})","['database', 'memory', 'cache']"]],
h:["This is a depth-first search that adds a term after all its prerequisites."],
hz:["\"Every term after its prerequisites\" is a topological order. A depth-first search that appends a node only after visiting all its children (post-order) produces one. Cycle detection needs three states: not visited, in progress, done.","Start the search at the target. A known term stops the search there, so its prerequisites are never reached through it. Visiting prerequisites in sorted order makes the result deterministic, and the \"done\" state stops a shared prerequisite being listed twice. Meeting a term that is still \"in progress\" means you went round a circle.","Write <code>visit(t)</code>: return if t is known or done; raise if t is in progress; mark it in progress; visit each prerequisite in sorted order; mark it done and append it. Call <code>visit(target)</code> and return the list."],
sol:R`def explain_plan(concepts, target, known):
    order, state = [], {}

    def visit(t):
        if t in known or state.get(t) == "done":
            return
        if state.get(t) == "active":
            raise ValueError("circular explanation")
        state[t] = "active"
        for pre in sorted(concepts.get(t, [])):
            visit(pre)
        state[t] = "done"
        order.append(t)

    visit(target)
    return order`,
why:`This is exactly how a good explanation is built: find the layer the listener already has, then add one layer at a time. The same post-order search orders build steps, course prerequisites and package installs.`,
w:["Explain the target term straight away, using words the listener doesn't know yet.","Search depth-first from the target and write each term down only after its prerequisites.",["stop at known terms","visit prerequisites alphabetically","mark terms done so they appear once","append after the children","raise on a term still in progress"],"Using a single visited set, which can't tell a cycle from a shared prerequisite."]});

PX("zb1",{cons:["up to 50 glossary terms","text up to 10⁴ characters"],hz:[
"Regular expressions can match whole words with <code>\\b</code> boundaries and ignore case with <code>re.I</code>. <code>re.escape</code> makes a term with spaces or symbols safe to put in a pattern.",
"Some jargon terms contain other terms (\"p99 latency\" contains \"latency\"), so replace longer terms first. Check with <code>re.search</code> whether a term appears before replacing it, and record it if it does.",
"Sort the glossary keys by length, longest first. For each term build <code>\\b + escaped term + \\b</code>; if it's found (ignoring case), add it to the found list and substitute its plain version. Return the new text and the sorted found list."]});
PX("zb2",{cons:["text has at least one sentence and one word"],hz:[
"Sentences can be split on <code>[.!?]</code> with <code>re.split</code>; empty pieces are dropped. Words can be found with <code>re.findall</code>. Syllables are estimated as groups of vowels, with a silent final \"e\" removed.",
"Count words and sentences separately, then the average is words / sentences. A word is \"long\" when its estimated syllable count is 3 or more; the percentage is long words / all words. Write the syllable estimate as its own helper so it's easy to test.",
"Helper: count <code>[aeiouy]+</code> groups, subtract 1 if the word ends in \"e\" and the count is above 1, never below 1. Main: split sentences, find lowercase words, count long words, and return the four values with the average rounded to 1 decimal and the percentage to a whole number."]});

// ---------- behav.star ----------
P({id:"xj2",tp:"eng",c:"behav.star",t:"STAR proportions checker (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>star_timing(seconds)</code> gets how many seconds a rehearsed answer spends on each STAR part (a part may be missing) and returns <code>(shares, warnings)</code>. <code>shares</code> maps each of "S", "T", "A", "R" to its percentage of the total, <b>rounded</b> to a whole number. Warnings, in this order: "no result" if there's no R; "more action" if Action is under 50%; "too much setup" if S + T is over 25%; "too long" if the total is over 150 seconds. There are <b>three bugs</b>.`,
sig:"star_timing(seconds)",
st:R`def star_timing(seconds):
    total = sum(seconds.values())
    shares = {p: 100 * seconds.get(p, 0) // total for p in "STAR"}
    warnings = []
    if seconds["R"] == 0:
        warnings.append("no result")
    if shares["A"] < 50:
        warnings.append("more action")
    if shares["S"] + shares["R"] > 25:
        warnings.append("too much setup")
    if total > 150:
        warnings.append("too long")
    return shares, warnings`,
T:[["star_timing({'S': 20, 'T': 10, 'A': 70, 'R': 20})","({'S': 17, 'T': 8, 'A': 58, 'R': 17}, [])"],["star_timing({'S': 60, 'T': 20, 'A': 30})","({'S': 55, 'T': 18, 'A': 27, 'R': 0}, ['no result', 'more action', 'too much setup'])"],["star_timing({'S': 10, 'T': 10, 'A': 60, 'R': 40})[1]","[]"],["star_timing({'S': 20, 'T': 20, 'A': 100, 'R': 40})[1]","['too long']"],["star_timing({'S': 15, 'T': 15, 'A': 60, 'R': 30})[0]['A']","50"]],
h:["Rounding and floor division give different answers for 16.7.","Setup means Situation and Task.","A missing key is not the same as zero."],
hz:["Percentages should be rounded with <code>round()</code>, not cut down with <code>//</code>. The setup is the Situation plus the Task. A missing part has no key in the dict, so look it up with <code>.get(key, 0)</code>.","Trace the first test: 20 of 120 seconds is 16.7%, which should become 17, but floor division gives 16. Trace the second: there's no \"R\" key, so <code>seconds[\"R\"]</code> crashes. Trace the third: S + T is 16%, fine, but the code adds S and R.","Use <code>round(100 * seconds.get(p, 0) / total)</code>; check <code>seconds.get(\"R\", 0) == 0</code>; and add <code>shares[\"S\"] + shares[\"T\"]</code> for the setup."],
sol:R`def star_timing(seconds):
    total = sum(seconds.values())
    shares = {p: round(100 * seconds.get(p, 0) / total) for p in "STAR"}
    warnings = []
    if seconds.get("R", 0) == 0:
        warnings.append("no result")
    if shares["A"] < 50:
        warnings.append("more action")
    if shares["S"] + shares["T"] > 25:
        warnings.append("too much setup")
    if total > 150:
        warnings.append("too long")
    return shares, warnings`,
why:`Timing a rehearsal is the fastest way to find the usual STAR problems: a long backstory, too little action, a missing result, or a story that runs well past two minutes.`,
w:["Assume the story is fine because it felt complete.","Measure each part's share and compare with the target proportions.",["shares rounded to whole percentages","no R → no result","A under 50% → more action","S + T over 25% → too much setup","total over 150 s → too long"],"Indexing a part that might be missing, which crashes on exactly the story that needs the warning."]});

P({id:"nj2",tp:"eng",c:"behav.star",t:"Parse a labelled STAR answer",d:"M",pr:2,
p:`When you draft a story, label the parts: "S: ... T: ... A: ... R: ...". Write <code>star_parse(text)</code> returning <code>(counts, pct, problems)</code>. A label is one of <code>S:</code>, <code>T:</code>, <code>A:</code>, <code>R:</code> followed by whitespace, at the start of the text or after whitespace; text before the first label is ignored. <code>counts</code> maps each of S, T, A, R to the number of words in its parts (0 if missing; a label used twice adds up). <code>pct</code> maps each to its whole-number share of all labelled words (all 0 if there are none). <code>problems</code> is a sorted list with "missing X" for each missing part, "out of order" if the labels first appear in a different order from S, T, A, R, and "action under 50%" if there are words and A's share is under 50.`,
sig:"star_parse(text)",st:R`def star_parse(text):
    pass`,
cons:["text up to 10⁴ characters"],
setup:R`GOOD = ("S: Our checkout API was slow before a big sale. T: I owned the fix. "
        "A: I profiled traces, found an N+1 query, rewrote it as one join and added a short-lived cache for prices "
        "so repeated reads skip the database entirely. R: p95 fell from 2 s to 300 ms.")`,
T:[["star_parse(GOOD)","({'S': 9, 'T': 4, 'A': 26, 'R': 8}, {'S': 19, 'T': 9, 'A': 55, 'R': 17}, [])"],["star_parse('A: I fixed it quickly. S: It was broken.')","({'S': 3, 'T': 0, 'A': 4, 'R': 0}, {'S': 43, 'T': 0, 'A': 57, 'R': 0}, ['missing R', 'missing T', 'out of order'])"],["star_parse('')","({'S': 0, 'T': 0, 'A': 0, 'R': 0}, {'S': 0, 'T': 0, 'A': 0, 'R': 0}, ['missing A', 'missing R', 'missing S', 'missing T'])"],["star_parse('Intro words. S: one two T: three A: four five six seven R: eight')[0]","{'S': 2, 'T': 1, 'A': 4, 'R': 1}"]],
h:["re.split with a capturing group keeps the labels in the result."],
hz:["<code>re.split</code> with a capturing group returns the pieces between matches <i>and</i> the captured labels: <code>['', 'S', 'body', 'T', 'body', ...]</code>. A pattern like <code>(?:^|\\s)([STAR]):\\s</code> finds a label at the start or after whitespace. Word counts are <code>len(body.split())</code>.","Pair labels with bodies using the odd and even slices of the split result, adding each body's word count to its label. Remember the order labels first appear in; it's in order exactly when sorting that list by position in \"STAR\" leaves it unchanged. Percentages need a guard for zero words.","Split; loop over <code>zip(parts[1::2], parts[2::2])</code> adding counts and recording first appearances; compute pct (0s if total is 0); build problems from missing labels, the order check and A's share; return the three values with problems sorted."],
sol:R`import re

def star_parse(text):
    parts = re.split(r"(?:^|\s)([STAR]):\s", text)
    counts = {p: 0 for p in "STAR"}
    seen = []
    for label, body in zip(parts[1::2], parts[2::2]):
        counts[label] += len(body.split())
        if label not in seen:
            seen.append(label)
    total = sum(counts.values())
    pct = {p: round(100 * c / total) if total else 0 for p, c in counts.items()}
    problems = ["missing " + p for p in "STAR" if p not in seen]
    if seen != sorted(seen, key="STAR".index):
        problems.append("out of order")
    if total and pct["A"] < 50:
        problems.append("action under 50%")
    return counts, pct, sorted(problems)`,
why:`Labelling a written draft makes the proportions visible before you rehearse: you can see at once that the situation is too long or the result is missing.`,
w:["Eyeball the draft and guess the proportions.","Split on the labels, count words per part, then check presence, order and the action share.",["split keeping the labels","sum words per label","record first-appearance order","percentages with a zero guard","collect and sort the problems"],"Splitting on every capital letter followed by a colon without requiring whitespace around it."]});

P({id:"nj3",tp:"eng",c:"behav.star",t:"A different story for every question in the loop",d:"H",pr:2,
p:`In one interview loop you shouldn't tell the same story twice. <code>bank</code> maps each story to the set of themes it shows; <code>questions</code> is the list of themes you expect to be asked, in order. Write <code>plan_loop(bank, questions)</code> returning a list with one story per question (a story that shows that theme), using each story at most once. Search in question order, trying stories in alphabetical order, and return the first complete plan found; if none exists, return <code>None</code>. Picking the first fitting story greedily is not enough: an early choice can block a later question.`,
sig:"plan_loop(bank, questions)",st:R`def plan_loop(bank, questions):
    pass`,
cons:["at most 10 questions and 15 stories"],
setup:R`BANK = {"Billing outage": {"failure", "ownership"}, "Checkout latency": {"impact", "ownership"},
        "Schema debate": {"conflict"}, "Vendor deadline": {"conflict", "deadline"}}`,
T:[["plan_loop(BANK, ['ownership', 'failure', 'conflict', 'deadline'])","['Checkout latency', 'Billing outage', 'Schema debate', 'Vendor deadline']"],["plan_loop(BANK, ['conflict', 'conflict', 'conflict'])","None"],["plan_loop(BANK, [])","[]"],["plan_loop(BANK, ['impact', 'ownership'])","['Checkout latency', 'Billing outage']"],["plan_loop(BANK, ['leadership'])","None"]],
h:["Backtracking: try a story, recurse, and undo the choice if the rest fails."],
hz:["This is a matching problem: each question needs a different story that fits. Backtracking solves it for small sizes: make a choice, try to complete the rest, and undo the choice if that fails.","Greedy fails on the first test: giving \"Billing outage\" to the ownership question leaves nothing for failure. A recursive function <code>go(i)</code> that tries every unused fitting story for question i, in alphabetical order, and recurses to i + 1 finds the first plan in the required order.","Keep a list <code>plan</code> and a set <code>used</code>. <code>go(i)</code>: if i equals the number of questions, return True; for each story in sorted order that shows the theme and isn't used, add it, recurse, return True on success, otherwise remove it. Return <code>plan</code> if <code>go(0)</code> succeeds, else None."],
sol:R`def plan_loop(bank, questions):
    plan, used = [], set()

    def go(i):
        if i == len(questions):
            return True
        for story in sorted(bank):
            if questions[i] in bank[story] and story not in used:
                plan.append(story)
                used.add(story)
                if go(i + 1):
                    return True
                plan.pop()
                used.discard(story)
        return False

    return plan if go(0) else None`,
why:`Interviewers compare notes in the debrief, so the same story told twice is a wasted chance to show something new. Thinking about the whole loop at once, not question by question, is what avoids it.`,
w:["Give each question your best-fitting story as it comes.","Search for a full assignment, undoing choices that block later questions.",["recursive go(i) over questions","try unused fitting stories alphabetically","recurse; undo on failure","succeed when every question has a story"],"Committing to the first fit for each question, which fails when one story is the only option for a later theme."]});

PX("en47",{cons:["answer up to 10⁴ characters"],hz:[
"A strong STAR answer uses \"I\" for the actions, contains numbers, stays under about 300 words, and ends with a result. Each check is a simple scan: words with <code>re.findall</code>, digits with <code>re.search</code>.",
"Tokenise the lowercased answer into words once and count the I-forms and we-forms. \"No numbers\" looks at the original text for a digit or %. The result check passes if any word is one of the result words or starts with one of the stems (reduc, increas, improv...).",
"Find the words; compare the counts of I-forms and we-forms; search for <code>[\\d%]</code>; count words with <code>split()</code> for length; check result words and stems; append each warning and return them sorted."]});

// ---------- behav.tellme ----------
P({id:"xj3",tp:"eng",c:"behav.tellme",t:"Fit the pitch into 90 seconds (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A pitch is present → past → future. <code>seconds(text, wpm)</code> estimates speaking time at <code>wpm</code> words per minute. <code>build_pitch(present, past, future, wpm, limit)</code> takes one present sentence, a list of <code>(sentence, priority)</code> past highlights and one future sentence. It keeps the most important past sentences (highest priority first, earlier ones first on ties) as long as the total time stays within <code>limit</code> seconds, then says them in their <b>original</b> order between present and future. Fill the blanks.`,
sig:"seconds(text, wpm) / build_pitch(present, past, future, wpm, limit)",
setup:R`def words(n, tag):
    return " ".join([tag] * n)
P_, F_ = words(60, "now"), words(40, "next")
PAST = [(words(50, "a"), 1), (words(75, "b"), 3), (words(30, "c"), 2), (words(25, "d"), 2)]
def order(text):
    return list(dict.fromkeys(text.split()))`,
st:R`def seconds(text, wpm=150):
    return round(len(text.split()) / wpm * ___)

def build_pitch(present, past, future, wpm=150, limit=90):
    used = seconds(present, wpm) + seconds(future, wpm)
    keep = []
    for i in sorted(range(len(past)), key=lambda i: ___):   # most important first
        s = seconds(past[i][0], wpm)
        if used + s <= ___:
            keep.append(i)
            used += s
    middle = [past[i][0] for i in sorted(___)]               # original order
    return " ".join([___] + middle + [future])`,
T:[["seconds(words(150, 'x'))","60"],["seconds('')","0"],["order(build_pitch(P_, PAST, F_))","['now', 'b', 'c', 'next']"],["seconds(build_pitch(P_, PAST, F_))","82"],["order(build_pitch(P_, PAST, F_, limit=120))","['now', 'a', 'b', 'c', 'd', 'next']"],["order(build_pitch(P_, PAST, F_, limit=40))","['now', 'next']"]],
h:["Words per minute → seconds needs the number of seconds in a minute.","Sort by priority, highest first; sorted is stable, so ties keep their order."],
hz:["Speaking time is words ÷ words-per-minute × 60. To take the most important items first, sort indexes by a key that is the negative priority; Python's sort is stable, so equal priorities stay in their original order.","Start with the time of the present and future sentences, then go through the past highlights by priority, keeping each one that still fits under the limit. Afterwards, sort the kept indexes so the story is told in its original order, and put the present sentence first.","Blanks in order: 60, <code>-past[i][1]</code>, <code>limit</code>, <code>keep</code>, <code>present</code>."],
sol:R`def seconds(text, wpm=150):
    return round(len(text.split()) / wpm * 60)

def build_pitch(present, past, future, wpm=150, limit=90):
    used = seconds(present, wpm) + seconds(future, wpm)
    keep = []
    for i in sorted(range(len(past)), key=lambda i: -past[i][1]):   # most important first
        s = seconds(past[i][0], wpm)
        if used + s <= limit:
            keep.append(i)
            used += s
    middle = [past[i][0] for i in sorted(keep)]               # original order
    return " ".join([present] + middle + [future])`,
why:`Cutting a pitch is a choice about priority, but telling it is about order. Selecting by importance and then restoring the original order gives a short pitch that still flows from present to past to future.`,
w:["Cut sentences from the end until it fits.","Choose past highlights by priority within the time budget, then tell them in their original order.",["time = words / wpm × 60","start with present + future","take highlights by priority while they fit","restore original order","present, past, future"],"Telling the kept highlights in priority order, which jumbles the timeline."]});

P({id:"nj4",tp:"eng",c:"behav.tellme",t:"Tailor the pitch to the job description",d:"H",pr:2,
p:`Choose which highlights to mention so your pitch covers as many of the job's keywords as possible within a word budget. Write <code>tailor(highlights, keywords, budget)</code>: a highlight covers a keyword if the keyword appears in it (case-insensitive substring). Pick the subset of highlights whose total word count is at most <code>budget</code> and that covers the most <b>distinct</b> keywords; on a tie use fewer words; if still tied, the subset whose sorted list of indexes is smallest. Return that sorted list of indexes.`,
sig:"tailor(highlights, keywords, budget)",st:R`def tailor(highlights, keywords, budget):
    pass`,
cons:["at most 12 highlights","at most 20 keywords","0 ≤ budget ≤ 500"],
setup:R`H = ["Built a Kafka pipeline processing 2M events a day",
     "Cut Postgres query time by 60% with indexes",
     "Led the move from Postgres batch jobs to Kafka events",
     "Mentored two interns on Python testing",
     "Wrote Python scripts"]
K = ["kafka", "postgres", "python", "mentor"]`,
T:[["tailor(H, K, 25)","[2, 3]"],["tailor(H, K, 10)","[3]"],["tailor(H, K, 0)","[]"],["tailor(H, K, 100)","[2, 3]"],["tailor(H, ['rust'], 50)","[]"]],
h:["With at most 12 highlights you can try every subset."],
hz:["Coverage counts distinct keywords, so two highlights that mention the same keyword don't add up; that's why choosing greedily by \"most keywords per word\" can go wrong. With n ≤ 12 there are at most 4 096 subsets, so trying them all is fast. <code>itertools.combinations</code> lists subsets of each size in index order.","Precompute each highlight's set of covered keywords and its word count. For each subset within budget, the coverage is the size of the union of its sets. Compare candidates with the tuple <code>(-coverage, words, indexes)</code>: the smallest tuple is the best by all three rules at once.","Loop r from 0 to n and over <code>combinations(range(n), r)</code>; skip subsets over budget; compute the union and the tuple; keep the smallest tuple; return its index list."],
sol:R`from itertools import combinations

def tailor(highlights, keywords, budget):
    kws = [k.lower() for k in keywords]
    cover = [{k for k in kws if k in h.lower()} for h in highlights]
    cost = [len(h.split()) for h in highlights]
    best = None
    for r in range(len(highlights) + 1):
        for combo in combinations(range(len(highlights)), r):
            words = sum(cost[i] for i in combo)
            if words > budget:
                continue
            got = set().union(*(cover[i] for i in combo))
            key = (-len(got), words, list(combo))
            if best is None or key < best:
                best = key
    return best[2]`,
why:`Tailoring is a budget problem: you have about ninety seconds and want to hit what this job cares about. Covering distinct needs beats repeating the same strength twice.`,
w:["Mention the highlights with the most keywords each, in order.","Try every subset within the word budget and compare by coverage, then length, then indexes.",["keyword sets and word counts per highlight","all subsets with combinations","union for coverage","compare (-coverage, words, indexes)"],"Adding up keyword counts per highlight, which rewards saying the same thing twice."]});

PX("zb3",{cons:["0 < wpm ≤ 300"],hz:[
"Speaking time in seconds is words ÷ words per minute × 60. A spoken self-introduction should land between about 45 and 120 seconds.",
"Count words with <code>split()</code> (which also handles the empty string), convert to seconds and round, then compare the seconds with the two thresholds to choose the verdict.",
"Compute <code>words = len(text.split())</code>, <code>secs = round(words / wpm * 60)</code>, then return \"too short\" under 45, \"too long\" over 120, otherwise \"good\", together with words and secs."]});
PX("zb4",{cons:["up to 50 sentences"],hz:[
"Tagging means checking each sentence against keyword patterns in a fixed priority order (future, then present, then past). Whole words with <code>\\b</code> and <code>re.I</code>. Merging consecutive repeats turns a tag list into the sequence of sections.",
"Tag every sentence with the first pattern that matches, or None. Then drop the Nones and collapse runs of the same tag (<code>present, past, past</code> → <code>present, past</code>). The pitch is in order exactly when the collapsed sequence equals present, past, future.",
"Keep a list of (tag, pattern) in priority order; for each sentence use <code>next(...)</code> to find the first match or None. Build the collapsed sequence by appending a tag only when it differs from the last one. Return the tags and the comparison."]});

// ---------- behav.whyus ----------
P({id:"xj4",tp:"eng",c:"behav.whyus",t:"Is each part of the answer specific? (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A "Why us?" answer has three parts: <i>them</i> (something specific about the company), <i>you</i> (something specific about you) and the <i>link</i>. <code>is_specific(part, names)</code> is True if the part mentions one of <code>names</code> (company, product or project names; case-insensitive) or contains a digit. <code>why_us(them, you, link, names)</code> returns <code>(answer, problems)</code>: the answer is the three parts joined with spaces; for each part in order it adds "&lt;label&gt; is generic" if the part isn't specific and "&lt;label&gt; has a cliché" if it contains a cliché (case-insensitive). There are <b>three bugs</b>.`,
sig:"is_specific(part, names) / why_us(them, you, link, names)",
setup:R`N = ["Ledgerly", "reconciliation API", "event pipeline"]`,
st:R`CLICHES = ("great culture", "fast-paced", "innovative", "top company", "growth opportunities")

def is_specific(part, names):
    low = part.lower()
    return any(n in low for n in names) or any(ch.isdigit() for ch in part)

def why_us(them, you, link, names):
    problems = []
    for label, part in (("them", them), ("you", you), ("link", link)):
        if not is_specific(part, names):
            problems.append(label + " is generic")
        if any(c in part for c in CLICHES):
            problems.append(label + " has a cliché")
    answer = f"{them} {you}"
    return answer, problems`,
T:[["why_us('Your reconciliation API matches 2 million payments a day.', 'I built similar matching in our event pipeline.', 'This role would take that to 10x the scale.', N)[1]","[]"],["why_us('Great culture and fast-paced.', 'I love learning.', \"It's a top company.\", N)[1]","['them is generic', 'them has a cliché', 'you is generic', 'link is generic', 'link has a cliché']"],["why_us('Ledgerly ships weekly.', 'I ship daily.', 'Growth opportunities at Ledgerly.', N)[1]","['you is generic', 'link has a cliché']"],["why_us('A.', 'B.', 'C.', N)[0]","'A. B. C.'"],["is_specific('LEDGERLY rocks', N)","True"]],
h:["Lowercase both sides of a case-insensitive comparison.","Count the parts in the joined answer."],
hz:["A case-insensitive substring test lowercases <i>both</i> strings. Clichés are stored in lowercase, so the part has to be lowercased before checking. The answer should contain all three parts.","<code>is_specific</code> lowercases the part but compares it with names that start with a capital, so \"Ledgerly\" never matches. The cliché check compares lowercase clichés with the original text, so \"Great culture\" slips through. And the joined answer forgets the link.","Use <code>n.lower() in low</code>, <code>c in part.lower()</code>, and <code>f\"{them} {you} {link}\"</code>."],
sol:R`CLICHES = ("great culture", "fast-paced", "innovative", "top company", "growth opportunities")

def is_specific(part, names):
    low = part.lower()
    return any(n.lower() in low for n in names) or any(ch.isdigit() for ch in part)

def why_us(them, you, link, names):
    problems = []
    for label, part in (("them", them), ("you", you), ("link", link)):
        if not is_specific(part, names):
            problems.append(label + " is generic")
        if any(c in part.lower() for c in CLICHES):
            problems.append(label + " has a cliché")
    answer = f"{them} {you} {link}"
    return answer, problems`,
why:`Each part of the answer should pass the "could only be about this company, from this person" test. A name or a number is a quick sign of specificity; a cliché is a sign of the opposite.`,
w:["Write one enthusiastic sentence about the company.","Check each of the three parts for something specific and no clichés.",["lowercase both sides when matching names","digits count as specific","lowercase the part before the cliché check","join all three parts"],"Matching case-sensitively, so the company's own name doesn't count."]});

P({id:"nj5",tp:"eng",c:"behav.whyus",t:"Your skills against the job's tech stack",d:"M",pr:2,
p:`Write <code>stack_overlap(job_text, my_skills, tech, aliases)</code>. <code>tech</code> is the set of technologies to look for (canonical lowercase names); <code>aliases</code> maps other spellings to canonical names (such as "k8s" → "kubernetes", "postgres" → "postgresql"). Split the lowercased job text into tokens of letters, digits, "+" and "#"; map each token through <code>aliases</code>; the job's stack is the tokens that are in <code>tech</code>. Your skills are lowercased and mapped through <code>aliases</code> too. Return <code>(have, missing, pct)</code>: sorted stack items you have, sorted ones you don't, and the whole-number percentage you have (0 if the stack is empty).`,
sig:"stack_overlap(job_text, my_skills, tech, aliases)",st:R`def stack_overlap(job_text, my_skills, tech, aliases):
    pass`,
cons:["job_text up to 10⁴ characters"],
setup:R`TECH = {"python", "go", "kubernetes", "postgresql", "kafka", "react", "terraform", "c++"}
AL = {"k8s": "kubernetes", "postgres": "postgresql", "golang": "go", "py": "python"}
AD = "We run Golang and Python services on K8s, with Postgres and Kafka. Terraform for infra."`,
T:[["stack_overlap(AD, ['python', 'postgres', 'react'], TECH, AL)","(['postgresql', 'python'], ['go', 'kafka', 'kubernetes', 'terraform'], 33)"],["stack_overlap(AD, ['Py', 'GO', 'kubernetes', 'PostgreSQL', 'kafka', 'terraform'], TECH, AL)","(['go', 'kafka', 'kubernetes', 'postgresql', 'python', 'terraform'], [], 100)"],["stack_overlap('We value kindness.', ['python'], TECH, AL)","([], [], 0)"],["stack_overlap('C++ and c++ again', ['c++'], TECH, AL)","(['c++'], [], 100)"]],
h:["re.findall(r\"[a-z0-9+#]+\", text.lower()) gives the tokens."],
hz:["Normalising means mapping every spelling to one canonical name before comparing: <code>aliases.get(token, token)</code>. Sets make \"which of these do I have\" a single intersection and \"which am I missing\" a difference.","Tokenise the job text, normalise each token and keep those in <code>tech</code>: that's the stack, as a set so repeats count once. Normalise your own skills the same way. Then have = stack ∩ mine, missing = stack − mine, and the percentage is |have| / |stack|.","Build <code>stack = {aliases.get(t, t) for t in tokens} & tech</code> and <code>mine = {aliases.get(s.lower(), s.lower()) for s in my_skills}</code>; return sorted(stack &amp; mine), sorted(stack − mine) and the rounded percentage with a zero guard."],
sol:R`import re

def stack_overlap(job_text, my_skills, tech, aliases):
    tokens = re.findall(r"[a-z0-9+#]+", job_text.lower())
    stack = {aliases.get(t, t) for t in tokens} & set(tech)
    mine = {aliases.get(s.lower(), s.lower()) for s in my_skills}
    have, missing = sorted(stack & mine), sorted(stack - mine)
    pct = round(100 * len(have) / len(stack)) if stack else 0
    return have, missing, pct`,
why:`The overlap tells you which experiences to put in the "you" part of the answer, and the missing list tells you what to read up on, or to mention honestly as something you'd like to learn.`,
w:["Compare words as written, so Postgres and PostgreSQL don't match.","Normalise both sides through the alias table, then use set operations.",["tokenise the lowercase ad","map aliases, keep known tech","normalise your skills","intersection and difference","percentage with a zero guard"],"Forgetting to normalise your own skills, so \"Py\" doesn't count as Python."]});

P({id:"nj6",tp:"eng",c:"behav.whyus",t:"Pick the blog posts to read before the interview",d:"H",pr:2,
p:`Before an interview you want the engineering blog posts that are both relevant and recent. Write <code>interview_brief(posts, interests, today, k=2)</code>: <code>posts</code> are <code>(title, iso_date, tags)</code>. A post's score is the number of its tags in <code>interests</code>, multiplied by <code>0.5 ** (age_days / 180)</code> (its relevance halves every 180 days). Ignore posts dated after <code>today</code> and posts with score 0. Return up to <code>k</code> pairs <code>(title, score)</code> with score rounded to 2 decimals, sorted by the unrounded score descending, then newer first, then title.`,
sig:"interview_brief(posts, interests, today, k=2)",st:R`def interview_brief(posts, interests, today, k=2):
    pass`,
cons:["up to 10⁴ posts","dates are valid ISO dates (YYYY-MM-DD)"],
setup:R`POSTS = [("Moving search indexing to streaming", "2024-05-01", ["streaming", "search", "kafka"]),
         ("Our design system", "2024-06-01", ["frontend"]),
         ("Postgres at scale", "2023-06-01", ["postgres", "scaling"]),
         ("Kafka consumer lag", "2024-06-10", ["kafka"]),
         ("Future post", "2025-01-01", ["kafka", "streaming"])]
I = {"kafka", "streaming", "postgres"}`,
T:[["interview_brief(POSTS, I, '2024-06-30')","[('Moving search indexing to streaming', 1.59), ('Kafka consumer lag', 0.93)]"],["interview_brief(POSTS, I, '2024-06-30', k=5)","[('Moving search indexing to streaming', 1.59), ('Kafka consumer lag', 0.93), ('Postgres at scale', 0.22)]"],["interview_brief(POSTS, {'rust'}, '2024-06-30')","[]"],["interview_brief([], I, '2024-06-30')","[]"]],
h:["date.fromisoformat turns the strings into dates you can subtract."],
hz:["Exponential decay with a half-life: <code>0.5 ** (age / half_life)</code> is 1 for a new post, 0.5 after one half-life, 0.25 after two. Dates subtract to a <code>timedelta</code> whose <code>.days</code> is the age. A multi-part sort uses a tuple key.","For each post, skip it if its date is after today; compute the relevance (tags ∩ interests) and the decayed score; skip zero scores. Sort by a key of (−score, −date ordinal, title) so higher scores come first, then newer posts, then titles. Round only for the output, after sorting.","Parse today once; build a list of (score, date, title); sort with <code>key=lambda x: (-x[0], -x[1].toordinal(), x[2])</code>; return <code>[(title, round(score, 2)) ...]</code> for the first k."],
sol:R`from datetime import date

def interview_brief(posts, interests, today, k=2):
    t = date.fromisoformat(today)
    scored = []
    for title, d, tags in posts:
        day = date.fromisoformat(d)
        if day > t:
            continue
        score = len(set(tags) & set(interests)) * 0.5 ** ((t - day).days / 180)
        if score > 0:
            scored.append((score, day, title))
    scored.sort(key=lambda x: (-x[0], -x[1].toordinal(), x[2]))
    return [(title, round(score, 2)) for score, day, title in scored[:k]]`,
why:`The best "Why us?" answers mention something recent and relevant to you. Weighting relevance by recency is the same trick news feeds and search engines use to rank results.`,
w:["Read the newest posts, whatever they're about.","Score by relevance, decay by age, then sort by several keys.",["skip future posts","relevance = tags ∩ interests","decay with a 180-day half-life","drop zero scores","sort by score, date, title; round at the end"],"Rounding before sorting, which turns close scores into false ties."]});

PX("zb5",{cons:["up to 50 values and 50 stories"],hz:[
"Picking the best match is an arg-max: keep the best candidate so far and its score. Case-insensitive counting means lowercasing the text before <code>str.count</code>. Iterating titles in sorted order makes ties go to the alphabetically first one automatically.",
"For each value, score every story by adding up how often each keyword appears in its lowercased text. Replace the best only when a score is strictly higher, starting from a best score of 0, so stories with no hits never win and the value maps to None.",
"Loop over values; inside, loop over <code>sorted(stories)</code>, compute the score, and update (best, best_score) on a strictly higher score. Store best for the value and return the dict."]});
PX("zb6",{cons:["answer up to 2 000 characters"],hz:[
"Specificity can be approximated by counting concrete things (company terms you mention and numbers); genericness by counting clichés. <code>re.findall(r\"\\d+(?:\\.\\d+)?\", text)</code> finds numbers.",
"Lowercase the answer once. Specific = company terms found (case-insensitive) + number of numbers. Generic = number of clichés found. The verdict compares the two, and a tie counts as generic.",
"Compute the two counts, then return <code>(specific, generic, \"specific\" if specific &gt; generic else \"generic\")</code>."]});

// ---------- behav.conflict ----------
P({id:"xj5",tp:"eng",c:"behav.conflict",t:"Decide with agreed criteria, then commit (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Turn a disagreement into a decision. <code>totals(weights, scores)</code> gives each option its weighted total (every option must score every criterion, otherwise <code>ValueError</code>). <code>decide(weights, scores)</code> returns the winning option, or "run an experiment" if the top total is tied. <code>commit_message(mine, decision)</code> is what you say afterwards: "We're going with X." if your option won, otherwise "I argued for Y, but we're going with X and I'm fully behind it." Fill the blanks.`,
sig:"totals(weights, scores) / decide(weights, scores) / commit_message(mine, decision)",
setup:R`W = {"refund safety": 3, "speed to ship": 2, "team knows it": 1}
S = {"postgres": {"refund safety": 5, "speed to ship": 3, "team knows it": 4},
     "document db": {"refund safety": 2, "speed to ship": 5, "team knows it": 3}}
def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
st:R`def totals(weights, scores):
    out = {}
    for option, s in scores.items():
        missing = set(weights) - set(s)
        if missing:
            raise ValueError("score every criterion: " + ", ".join(sorted(missing)))
        out[option] = sum(weights[c] * s[___] for c in weights)
    return out

def decide(weights, scores):
    t = totals(weights, scores)
    best = max(t.values())
    winners = sorted(o for o, v in t.items() if v == ___)
    return winners[0] if len(winners) == 1 else ___

def commit_message(mine, decision):
    if mine == decision:
        return f"We're going with {decision}."
    return f"I argued for {mine}, but we're going with {___} and I'm fully behind it."`,
T:[["totals(W, S)","{'postgres': 25, 'document db': 19}"],["decide(W, S)","'postgres'"],["decide({'a': 1}, {'x': {'a': 3}, 'y': {'a': 3}})","'run an experiment'"],["err(totals, W, {'x': {'refund safety': 5}})","'ValueError'"],["commit_message('document db', 'postgres')","\"I argued for document db, but we're going with postgres and I'm fully behind it.\""],["commit_message('postgres', 'postgres')","\"We're going with postgres.\""]],
h:["The sum runs over criteria c.","A tie means more than one option has the best total."],
hz:["A weighted total is the sum over criteria of weight × score. A tie at the top means several options share the maximum; the lesson's answer to a tie is to gather data rather than argue. \"Disagree and commit\" names the decision you're supporting.","In the sum, each term looks up the option's score for the same criterion c as the weight. The winners are the options whose total equals the best total. The commit message must name the decision, not your option.","Blanks in order: <code>c</code>, <code>best</code>, <code>\"run an experiment\"</code>, <code>decision</code>."],
sol:R`def totals(weights, scores):
    out = {}
    for option, s in scores.items():
        missing = set(weights) - set(s)
        if missing:
            raise ValueError("score every criterion: " + ", ".join(sorted(missing)))
        out[option] = sum(weights[c] * s[c] for c in weights)
    return out

def decide(weights, scores):
    t = totals(weights, scores)
    best = max(t.values())
    winners = sorted(o for o, v in t.items() if v == best)
    return winners[0] if len(winners) == 1 else "run an experiment"

def commit_message(mine, decision):
    if mine == decision:
        return f"We're going with {decision}."
    return f"I argued for {mine}, but we're going with {decision} and I'm fully behind it."`,
why:`Agreeing the criteria and weights before scoring turns "my opinion against yours" into a shared calculation; a tie becomes a reason to run an experiment. Saying the commit sentence out loud is how the relationship survives the decision.`,
w:["Argue for your option until the other person gives up.","Agree weighted criteria, score both options, then support the result.",["reject incomplete scoring","weighted sum per option","find every option with the top total","tie → experiment","commit message names the decision"],"Letting each side pick the criteria after seeing the scores."]});

P({id:"nj7",tp:"eng",c:"behav.conflict",t:"Check how a disagreement was handled",d:"M",pr:2,
p:`A conflict log is a list of <code>(day, action)</code> pairs, not necessarily sorted, with actions from: "noticed", "talked privately", "shared data", "proposed criteria", "escalated", "decided", "followed up". Write <code>escalation_ok(events)</code> returning a sorted list of problems: "escalated before talking" if an "escalated" happens before any "talked privately" (or with no private talk at all); "no data" if there's neither "shared data" nor "proposed criteria"; "no decision" if nothing was "decided"; "no follow-up" if there's no "followed up" on or after the first decision day (only checked when there is a decision). Sort events by day first, keeping the original order for the same day.`,
sig:"escalation_ok(events)",st:R`def escalation_ok(events):
    pass`,
cons:["up to 1 000 events","0 ≤ day ≤ 10⁴"],
T:[["escalation_ok([(1, 'noticed'), (2, 'talked privately'), (3, 'shared data'), (5, 'decided'), (12, 'followed up')])","[]"],["escalation_ok([(1, 'noticed'), (1, 'escalated'), (4, 'decided')])","['escalated before talking', 'no data', 'no follow-up']"],["escalation_ok([(5, 'followed up'), (2, 'talked privately'), (3, 'proposed criteria'), (8, 'decided')])","['no follow-up']"],["escalation_ok([])","['no data', 'no decision']"],["escalation_ok([(3, 'escalated'), (3, 'talked privately'), (4, 'shared data'), (6, 'decided'), (6, 'followed up')])","['escalated before talking']"]],
h:["sorted(events, key=lambda e: e[0]) is stable for equal days."],
hz:["Python's sort is stable, so sorting by day alone keeps the original order within a day. \"Before\" questions are about positions in the sorted list: find the index of the first occurrence of each action.","After sorting, the escalation problem exists if there's an escalation and either no private talk or the first escalation comes before the first private talk. The data and decision checks are simple membership tests. The follow-up check compares days: some \"followed up\" must have a day ≥ the first \"decided\" day.","Sort; make a list of actions; use a helper that returns the index of an action's first occurrence (or None); add each problem whose condition holds; return them sorted."],
sol:R`def escalation_ok(events):
    ev = sorted(events, key=lambda e: e[0])
    acts = [a for _, a in ev]

    def first(action):
        return acts.index(action) if action in acts else None

    problems = []
    esc, talk = first("escalated"), first("talked privately")
    if esc is not None and (talk is None or esc < talk):
        problems.append("escalated before talking")
    if "shared data" not in acts and "proposed criteria" not in acts:
        problems.append("no data")
    dec = first("decided")
    if dec is None:
        problems.append("no decision")
    elif not any(a == "followed up" and d >= ev[dec][0] for d, a in ev):
        problems.append("no follow-up")
    return sorted(problems)`,
why:`It checks the shape of a good conflict story: talk to the person before escalating, bring data or agreed criteria, reach a decision, and follow up afterwards so the relationship survives.`,
w:["Judge the story by whether you won.","Sort the events and check the order and presence of the key steps.",["stable sort by day","first index of each action","escalation before private talk?","data or criteria present?","decision, then a follow-up on or after it"],"Checking order in the unsorted input, where a later event can appear first."]});

P({id:"nj8",tp:"eng",c:"behav.conflict",t:"A fair group decision: Condorcet, then Borda",d:"H",pr:2,
p:`Several engineers rank the same options, best first. Write <code>decide(ballots)</code> returning <code>(winner, method)</code>. If one option beats every other option head to head (strictly more ballots rank it higher than the other), it is the Condorcet winner: return <code>(it, "condorcet")</code>. Otherwise use the Borda count: with n options, a ballot gives n − 1 points to its first choice, n − 2 to the second, ..., 0 to the last; return the highest total as <code>(it, "borda")</code>, ties to the alphabetically first. Raise <code>ValueError</code> for no ballots.`,
sig:"decide(ballots)",st:R`def decide(ballots):
    pass`,
cons:["0 ≤ len(ballots) ≤ 1000; no ballots raises an error","at most 10 options, every ballot ranks all of them"],
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
T:[["decide([['x', 'y', 'z'], ['y', 'x', 'z'], ['x', 'z', 'y']])","('x', 'condorcet')"],["decide([['a', 'b', 'c'], ['b', 'c', 'a'], ['c', 'a', 'b']])","('a', 'borda')"],["decide([['a', 'b', 'c', 'd'], ['b', 'c', 'a', 'd'], ['c', 'a', 'b', 'd'], ['a', 'b', 'c', 'd']])","('a', 'borda')"],["decide([['solo', 'other']])","('solo', 'condorcet')"],["err(decide, [])","'ValueError'"]],
h:["Store each ballot's positions in a dict so 'is a above b?' is one lookup."],
hz:["Head-to-head: for options a and b, count the ballots where a's position is smaller than b's. A Condorcet winner wins every such pair strictly; there may be none (preferences can form a cycle: a beats b, b beats c, c beats a). Borda converts positions to points and adds them up.","Precompute, for each ballot, a dict option → position. For each candidate a, check every other b: wins = ballots with pos[a] &lt; pos[b]; a must have wins &gt; len(ballots) − wins. If no candidate passes, compute Borda points n − 1 − position and pick the max, alphabetical on ties.","Raise if empty; options = sorted(ballots[0]); positions per ballot; loop candidates in sorted order and return the first that beats all others; otherwise sum Borda points into a dict and return <code>min(options, key=lambda o: (-points[o], o))</code> with \"borda\"."],
sol:R`def decide(ballots):
    if not ballots:
        raise ValueError("no ballots")
    options = sorted(ballots[0])
    n = len(options)
    pos = [{o: i for i, o in enumerate(b)} for b in ballots]
    for a in options:
        if all(sum(p[a] < p[b] for p in pos) * 2 > len(pos) for b in options if b != a):
            return a, "condorcet"
    points = {o: sum(n - 1 - p[o] for p in pos) for o in options}
    return min(options, key=lambda o: (-points[o], o)), "borda"`,
why:`When a team can't agree, a transparent rule agreed in advance is better than whoever argues longest. Condorcet respects head-to-head majorities; Borda breaks the cycles that majorities sometimes produce.`,
w:["Count only first choices.","Look for an option that wins every head-to-head; if none, add up rank points.",["positions per ballot","a beats b if more than half rank it higher","first candidate that beats all → condorcet","otherwise Borda points n − 1 − position","max points, alphabetical ties"],"Treating a head-to-head tie as a win, which can declare two Condorcet winners."]});

PX("zb7",{cons:["story up to 10⁴ characters"],hz:[
"A blame detector counts words: first-person words versus third-person words, plus a list of blaming words. Whole words come from <code>re.findall(r\"[a-z']+\", text.lower())</code>; set membership makes each check fast.",
"Count words that are in the I-set and in the they-set. For blame words you want the distinct ones present, which is the intersection of the set of words with the blame set, sorted. The verdict uses either condition: two or more blame words, or they-words more than twice the I-words.",
"Tokenise once; compute i, they and <code>sorted(set(words) &amp; BLAME)</code>; set the verdict with the two conditions; return the four values."]});
PX("zb8",{cons:["story up to 10⁴ characters"],hz:[
"A checklist is a dict from part name to phrases that show it. A part is present if any of its phrases appears in the lowercased story (substring is enough).",
"Lowercase the story once, then for each part test <code>any(phrase in low for phrase in phrases)</code>. Collect the parts where that is False.",
"Return <code>sorted(part for part, phrases in PARTS.items() if not any(x in low for x in phrases))</code>."]});

// ---------- behav.failure ----------
P({id:"xj6",tp:"eng",c:"behav.failure",t:"Incident numbers for a blameless postmortem (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>incident_metrics(timeline)</code> gets <code>(time "HH:MM", event)</code> pairs from one day, in order, and returns <code>time_to_detect</code> (impact start → <b>first</b> "detected"), <code>time_to_mitigate</code> (first "detected" → first "mitigated") and <code>impact</code> (impact start → first "mitigated"), all in minutes. An event can appear more than once (a second alert); always use its <b>first</b> time. <code>missing_owner_or_date(items)</code> returns the titles of action items with no owner <b>or</b> no due date. There are <b>three bugs</b>.`,
sig:"incident_metrics(timeline) / missing_owner_or_date(items)",
setup:R`TL = [("14:02", "deploy"), ("14:05", "impact start"), ("14:12", "detected"),
      ("14:20", "rollback started"), ("14:30", "mitigated"), ("14:41", "detected")]
TL2 = [("09:00", "impact start"), ("09:30", "detected"), ("10:15", "mitigated")]
ITEMS = [{"title": "Add lock timeout", "owner": "sam", "due": "2024-08-01"},
         {"title": "Alert on errors", "owner": "", "due": "2024-08-03"},
         {"title": "Load-test with real data", "owner": "ana"}]`,
st:R`from datetime import datetime

def minutes(a, b):
    fmt = "%H:%M"
    return int((datetime.strptime(b, fmt) - datetime.strptime(a, fmt)).total_seconds() // 60)

def incident_metrics(timeline):
    when = {event: t for t, event in timeline}
    start, det, mit = when["impact start"], when["detected"], when["mitigated"]
    return {"time_to_detect": minutes(start, det),
            "time_to_mitigate": minutes(start, mit),
            "impact": minutes(start, mit)}

def missing_owner_or_date(items):
    return [i["title"] for i in items if not i.get("owner") and not i.get("due")]`,
T:[["incident_metrics(TL)","{'time_to_detect': 7, 'time_to_mitigate': 18, 'impact': 25}"],["incident_metrics(TL2)","{'time_to_detect': 30, 'time_to_mitigate': 45, 'impact': 75}"],["missing_owner_or_date(ITEMS)","['Alert on errors', 'Load-test with real data']"],["missing_owner_or_date([{'title': 'x', 'owner': 'a', 'due': 'd'}])","[]"],["incident_metrics([('23:00', 'impact start'), ('23:10', 'detected'), ('23:50', 'detected'), ('23:59', 'mitigated')])","{'time_to_detect': 10, 'time_to_mitigate': 49, 'impact': 59}"]],
h:["A dict comprehension keeps the last value for a repeated key.","Mitigation is measured from detection.","\"Either is missing\" is or."],
hz:["Building a dict from pairs keeps the <i>last</i> value for a repeated key; <code>dict.setdefault</code> keeps the first. Time to mitigate starts at detection, not at impact start. \"No owner or no due date\" is an <code>or</code> of two negations.","In TL the second \"detected\" at 14:41 overwrites 14:12, so detection looks like 36 minutes. In TL2 the mitigation time is measured from 09:00 instead of 09:30. The action-item filter only catches items missing both fields.","Fill <code>when</code> with a loop using <code>when.setdefault(event, t)</code>; use <code>minutes(det, mit)</code> for time_to_mitigate; change <code>and</code> to <code>or</code>."],
sol:R`from datetime import datetime

def minutes(a, b):
    fmt = "%H:%M"
    return int((datetime.strptime(b, fmt) - datetime.strptime(a, fmt)).total_seconds() // 60)

def incident_metrics(timeline):
    when = {}
    for t, event in timeline:
        when.setdefault(event, t)
    start, det, mit = when["impact start"], when["detected"], when["mitigated"]
    return {"time_to_detect": minutes(start, det),
            "time_to_mitigate": minutes(det, mit),
            "impact": minutes(start, mit)}

def missing_owner_or_date(items):
    return [i["title"] for i in items if not i.get("owner") or not i.get("due")]`,
why:`A failure story and a blameless postmortem rest on the same facts: how long until you noticed, how long until you stopped the damage, and which follow-up actions have a named owner and a date. Vague action items are how the same incident happens twice.`,
w:["Write \"it took a while to fix\".","Measure detection and mitigation from the first occurrence of each event, and check every action item.",["first time of each event","detect = start → detected","mitigate = detected → mitigated","impact = start → mitigated","flag items missing owner or date"],"Letting a later repeat of an event overwrite the first one."]});

P({id:"nj9",tp:"eng",c:"behav.failure",t:"Root causes from a chain of whys",d:"H",pr:2,
p:`Asking "why?" repeatedly builds a graph: <code>causes</code> maps each effect to its direct causes. Write <code>root_causes(causes, incident)</code> returning <code>(roots, depth)</code>: <code>roots</code> is the sorted list of causes reachable from the incident that have no causes of their own (not in the dict, or an empty list); the incident itself counts if it has no causes. <code>depth</code> is the length of the longest chain of whys from the incident to a root, counted in steps. If the graph reachable from the incident has a cycle, raise <code>ValueError</code>.`,
sig:"root_causes(causes, incident)",st:R`def root_causes(causes, incident):
    pass`,
cons:["at most 500 effects"],
setup:R`C = {"bookings down": ["table locked"], "table locked": ["migration on big table"],
     "migration on big table": ["staging too small", "no lock timeout"],
     "staging too small": ["no prod-sized data"], "no lock timeout": []}
def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
T:[["root_causes(C, 'bookings down')","(['no lock timeout', 'no prod-sized data'], 4)"],["root_causes(C, 'no lock timeout')","(['no lock timeout'], 0)"],["err(root_causes, {'a': ['b'], 'b': ['a']}, 'a')","'ValueError'"],["root_causes({'x': ['y', 'z'], 'y': ['w'], 'z': ['w']}, 'x')","(['w'], 2)"],["root_causes(C, 'migration on big table')","(['no lock timeout', 'no prod-sized data'], 2)"]],
h:["A depth-first search that returns each node's longest depth, with memoisation."],
hz:["The why-graph is a directed graph; a root cause is a reachable node with no outgoing edges. The longest path in an acyclic graph is found with a depth-first search that remembers each node's answer. Cycle detection again needs an \"in progress\" state.","Write <code>dfs(node)</code> returning the longest number of steps from node to a root. A node with no causes is a root (depth 0) and is recorded. Otherwise its depth is 1 + the maximum over its causes. Memoising results stops shared causes being re-explored; meeting a node still in progress means a cycle.","Keep <code>memo</code>, <code>active</code> and <code>roots</code>. dfs: return memo if present; raise if active; mark active; if no causes, add to roots and the depth is 0, else 1 + max of dfs over causes; unmark, store and return. Return sorted roots and <code>dfs(incident)</code>."],
sol:R`def root_causes(causes, incident):
    memo, active, roots = {}, set(), set()

    def dfs(node):
        if node in memo:
            return memo[node]
        if node in active:
            raise ValueError("circular cause")
        active.add(node)
        kids = causes.get(node, [])
        if not kids:
            roots.add(node)
            d = 0
        else:
            d = 1 + max(dfs(k) for k in kids)
        active.discard(node)
        memo[node] = d
        return d

    depth = dfs(incident)
    return sorted(roots), depth`,
why:`Stopping at the first "why" fixes a symptom. Following every branch to the end finds the real root causes (often more than one), which is what a failure story's "what I changed" should address.`,
w:["Fix the first cause you find.","Follow every chain of whys to the end, remembering what you've explored.",["dfs returns the longest depth","no causes → a root at depth 0","else 1 + max over causes","memoise shared nodes","in-progress node → cycle"],"Counting nodes instead of steps, so a direct root reports depth 1."]});

PX("zb9",{cons:["up to 100 sentences"],hz:[
"Classify each sentence with keyword lists checked in priority order (lesson words first, then fix words, else story). Proportions compare a count with the total number of sentences.",
"Lowercase each sentence and check the lesson phrases before the fix phrases, because a sentence like \"since then I fixed...\" is about the lesson. After counting, test \"no lesson\" first, then whether story sentences exceed 60% of all sentences.",
"Start counts at zero for the three tags; increment one per sentence; return \"no lesson\" if the lesson count is 0, \"too much story\" if story &gt; 0.6 × total, else \"balanced\", together with the counts."]});
PX("zb10",{cons:["up to 1 000 lines","dates are YYYY-MM-DD"],hz:[
"Each action-item line has a checkbox, a title and optional fields. Regular expressions pull out fields like <code>owner: @name</code> and <code>due: YYYY-MM-DD</code>. ISO dates compare correctly as strings.",
"Only lines starting with \"- [\" count. The item text is what follows the checkbox up to \" (\". Check the owner pattern and the due pattern separately; \"overdue\" needs the item unchecked and its due date before today.",
"For each matching line: done = starts with \"- [x]\"; item = <code>line[6:].split(\" (\")[0]</code>; search owner and due; append (item, problem) for each failing check; return the list sorted."]});

// ---------- behav.project ----------
P({id:"xj7",tp:"eng",c:"behav.project",t:"Know your project's numbers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Interviewers ask "how many requests? how much data?" in a deep dive. <code>qps(per_day, peak_factor)</code> returns average and peak requests per second, rounded. <code>storage_gb_per_year(per_day, bytes_each, replicas)</code> returns a year of records, times the replicas, in GB (10⁹ bytes), to 1 decimal. <code>one_liner(what, per_day, latency_ms)</code> builds the opening sentence of your walkthrough. Fill the blanks.`,
sig:"qps(per_day, peak_factor) / storage_gb_per_year(per_day, bytes_each, replicas) / one_liner(what, per_day, latency_ms)",
st:R`SECONDS_PER_DAY = 24 * 60 * ___

def qps(per_day, peak_factor=3):
    avg = per_day / SECONDS_PER_DAY
    return round(avg), round(avg * ___)

def storage_gb_per_year(per_day, bytes_each, replicas=3):
    return round(per_day * ___ * bytes_each * replicas / 10**9, 1)

def one_liner(what, per_day, latency_ms):
    return f"A service that {what}: about {per_day:,} a day, {qps(per_day)[0]} per second on average, under {___} ms."`,
T:[["qps(5_000_000)","(58, 174)"],["qps(86_400, 2)","(1, 2)"],["storage_gb_per_year(5_000_000, 1000)","5475.0"],["storage_gb_per_year(1000, 500, 1)","0.2"],["one_liner('searches products', 5_000_000, 200)","'A service that searches products: about 5,000,000 a day, 58 per second on average, under 200 ms.'"]],
h:["A day has 86 400 seconds.","A year of daily records needs the number of days in a year."],
hz:["Back-of-the-envelope maths: requests per second = requests per day ÷ 86 400; peak is a multiple of the average; storage per year = records per day × 365 × bytes per record × replicas.","The seconds-per-day constant is missing its last factor; the peak multiplies the average by the peak factor argument; the yearly storage needs the days in a year; the sentence uses the latency argument.","Blanks in order: 60, <code>peak_factor</code>, 365, <code>latency_ms</code>."],
sol:R`SECONDS_PER_DAY = 24 * 60 * 60

def qps(per_day, peak_factor=3):
    avg = per_day / SECONDS_PER_DAY
    return round(avg), round(avg * peak_factor)

def storage_gb_per_year(per_day, bytes_each, replicas=3):
    return round(per_day * 365 * bytes_each * replicas / 10**9, 1)

def one_liner(what, per_day, latency_ms):
    return f"A service that {what}: about {per_day:,} a day, {qps(per_day)[0]} per second on average, under {latency_ms} ms."`,
why:`Numbers make a project walkthrough credible and let you justify the architecture: 58 requests a second on average is a very different system from 58 000. Practise turning "five million a day" into per-second and per-year figures quickly.`,
w:["Say \"it handled a lot of traffic\".","Convert daily volume into per-second rates and yearly storage.",["86 400 seconds a day","average and peak QPS","storage = per day × 365 × size × replicas","open with a one-sentence summary"],"Forgetting replicas, which can triple the real storage."]});

P({id:"nj10",tp:"eng",c:"behav.project",t:"Prepare for \"why not X?\" from your decision records",d:"M",pr:2,
p:`You keep short decision records: dicts with "decision", "chosen", "alternatives" (list), "reason" (text) and optionally "cost" (what the choice gave up). Write <code>review_decisions(decisions)</code> returning <code>(problems, prompts)</code>. <code>problems</code> is a sorted list of <code>(decision, issue)</code> with issues "no alternatives" (empty list), "no reason" (missing or blank) and "no cost" (missing or blank). <code>prompts</code> lists the follow-up questions to rehearse, in order: for each record, "Why &lt;chosen&gt; over &lt;alternative&gt;?" for each alternative, then "What did &lt;chosen&gt; cost you?" if it has no cost.`,
sig:"review_decisions(decisions)",st:R`def review_decisions(decisions):
    pass`,
cons:["up to 100 decision records"],
setup:R`D = [{"decision": "message bus", "chosen": "Kafka", "alternatives": ["SQS", "RabbitMQ"],
      "reason": "replay and several consumers", "cost": "more to operate"},
     {"decision": "database", "chosen": "PostgreSQL", "alternatives": [], "reason": "transactions for refunds"},
     {"decision": "cache", "chosen": "Redis", "alternatives": ["in-process"], "reason": " "}]`,
T:[["review_decisions(D)","([('cache', 'no cost'), ('cache', 'no reason'), ('database', 'no alternatives'), ('database', 'no cost')], ['Why Kafka over SQS?', 'Why Kafka over RabbitMQ?', 'What did PostgreSQL cost you?', 'Why Redis over in-process?', 'What did Redis cost you?'])"],["review_decisions([])","([], [])"],["review_decisions(D[:1])","([], ['Why Kafka over SQS?', 'Why Kafka over RabbitMQ?'])"]],
h:["Treat a blank string the same as a missing one: (d.get('reason') or '').strip()."],
hz:["A good decision record states the choice, the alternatives considered, the reason and the cost. Missing and blank fields can be treated the same with <code>(d.get(key) or \"\").strip()</code>.","For each record, check the three fields and record problems as (decision, issue) pairs. Build prompts in record order: one per alternative, then the cost question if the cost is missing. Only the problems are sorted; prompts keep their order.","Loop over records; append problems for empty alternatives, blank reason, blank cost; append the alternative prompts and, if needed, the cost prompt; return <code>(sorted(problems), prompts)</code>."],
sol:R`def review_decisions(decisions):
    problems, prompts = [], []
    for d in decisions:
        name, chosen = d["decision"], d["chosen"]
        alts = d.get("alternatives") or []
        if not alts:
            problems.append((name, "no alternatives"))
        if not (d.get("reason") or "").strip():
            problems.append((name, "no reason"))
        no_cost = not (d.get("cost") or "").strip()
        if no_cost:
            problems.append((name, "no cost"))
        prompts += [f"Why {chosen} over {a}?" for a in alts]
        if no_cost:
            prompts.append(f"What did {chosen} cost you?")
    return sorted(problems), prompts`,
why:`"Why not X?" is the most common deep-dive question. If every important decision has alternatives, a reason and a cost written down, you can answer it as a trade-off instead of a guess.`,
w:["Remember decisions only as \"we used Kafka\".","Check each record for alternatives, reason and cost, and turn them into practice questions.",["blank equals missing","problems as (decision, issue)","one prompt per alternative","a cost prompt when the cost is missing","sort problems, keep prompt order"],"Treating a reason of only spaces as a real reason."]});

P({id:"nj11",tp:"eng",c:"behav.project",t:"Lay out the architecture diagram in layers",d:"H",pr:2,
p:`To draw an architecture quickly, put each component in a column by how far it is from the entry points. <code>edges</code> is a list of <code>(a, b)</code> pairs meaning a sends to b. A component's layer is the length of the <b>longest</b> path to it from any component with no incoming edges (layer 0). Write <code>layers(edges)</code> returning the list of layers, each sorted alphabetically. Raise <code>ValueError</code> if there's a cycle.`,
sig:"layers(edges)",st:R`def layers(edges):
    pass`,
cons:["up to 1 000 edges"],
setup:R`E = [("client", "api"), ("api", "queue"), ("queue", "worker"), ("worker", "db"),
     ("api", "db"), ("api", "cache"), ("worker", "email")]
def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
T:[["layers(E)","[['client'], ['api'], ['cache', 'queue'], ['worker'], ['db', 'email']]"],["layers([])","[]"],["err(layers, [('a', 'b'), ('b', 'c'), ('c', 'a')])","'ValueError'"],["layers([('lb', 'web1'), ('lb', 'web2'), ('web1', 'db'), ('web2', 'db')])","[['lb'], ['web1', 'web2'], ['db']]"]],
h:["Kahn's algorithm processes nodes in topological order; relax layer[b] = max(layer[b], layer[a] + 1)."],
hz:["Longest paths in a directed acyclic graph are computed in topological order. Kahn's algorithm gives that order: repeatedly take nodes with no remaining incoming edges. If some nodes are never taken, there's a cycle.","Count incoming edges for every node. Start with the nodes at zero (layer 0). When you take node a, for each b it sends to, set <code>layer[b] = max(layer[b], layer[a] + 1)</code> and decrement b's count, adding b when it reaches zero. A node's layer is final when it's taken, because all its predecessors are done.","Build adjacency lists and in-degree counts from the edges; run Kahn's algorithm with a queue; raise if fewer nodes were processed than exist; group nodes by layer and sort each group."],
sol:R`from collections import defaultdict, deque

def layers(edges):
    out, indeg, nodes = defaultdict(list), defaultdict(int), set()
    for a, b in edges:
        out[a].append(b)
        indeg[b] += 1
        nodes |= {a, b}
    layer = {n: 0 for n in nodes}
    q = deque(n for n in nodes if indeg[n] == 0)
    seen = 0
    while q:
        a = q.popleft()
        seen += 1
        for b in out[a]:
            layer[b] = max(layer[b], layer[a] + 1)
            indeg[b] -= 1
            if indeg[b] == 0:
                q.append(b)
    if seen < len(nodes):
        raise ValueError("cycle")
    result = defaultdict(list)
    for n, l in layer.items():
        result[l].append(n)
    return [sorted(result[l]) for l in range(len(result))]`,
why:`Drawing your architecture left to right, from clients to storage, is the fastest way to explain a system in a deep dive. The layering rule is the same one diagram tools use to lay out graphs automatically.`,
w:["Place components wherever there's space, so arrows cross everywhere.","Assign each component the longest distance from an entry point, then draw column by column.",["in-degree counts","Kahn's algorithm from layer 0","layer[b] = max(layer[b], layer[a] + 1)","unprocessed nodes → cycle","group by layer, sort each"],"Using the shortest distance (plain BFS), which puts the database next to the API even though the worker also writes to it later."]});

PX("zb11",{cons:["text up to 10⁴ characters"],hz:[
"Quantified claims have recognisable shapes: a number followed by %, x, ms or a time word, or a $ followed by a number and an optional k/M. A single regular expression with alternatives can find them all with <code>re.findall</code>.",
"Write one alternative for money (<code>\\$\\d+(?:\\.\\d+)?[kKmM]?</code>) and one for numbers with a suffix (%, x as a whole word, ms, or a space and day/week/hour/month with an optional s). Use non-capturing groups so <code>findall</code> returns whole matches.",
"Build the combined pattern, return <code>sorted(re.findall(PAT, text))</code>."]});
PX("zb12",{cons:["1 ≤ len(sentences) ≤ 100 for score"],hz:[
"Classify sentences by word sets: first-person words mean the work is yours, team words mean shared work, otherwise unclear. A percentage is the share of sentences that are yours.",
"Check \"mine\" before \"team\", because a sentence like \"I and the team...\" shows your contribution. Use a set of the sentence's words and intersect it with the I-set and the we-set; \"the team\" is a two-word phrase, so check it as a substring.",
"Loop with <code>enumerate</code>, append the index to mine, team or unclear; <code>score</code> calls ownership and returns <code>round(100 × len(mine) / len(sentences))</code>."]});
}
