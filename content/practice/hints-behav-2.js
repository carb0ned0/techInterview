// Behavioural interviews (part 2: values-based interviews, your questions, offers, leadership, ambiguity,
// feedback, weaknesses): each lesson's exercise, new problems so every lesson has an easy, a medium and a
// hard one, and 3-level hints for the existing problems.
{
// ---------- behav.amazon ----------
P({id:"xj8",tp:"eng",c:"behav.amazon",t:"Build the story matrix (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>bank</code> maps each story to the values it shows. <code>matrix(bank, values)</code> returns each value's sorted list of stories (values not in the list are ignored). <code>gaps(bank, values, need)</code> lists the values with fewer than <code>need</code> stories. <code>overused(bank, limit)</code> lists stories stretched over more than <code>limit</code> distinct values. <code>pick(bank, values)</code> chooses one story per value in order, preferring a story not used yet, otherwise reusing one, or None if there is none. Fill the blanks.`,
sig:"matrix / gaps / overused / pick",
setup:R`BANK = {"Checkout latency": ["Customer Obsession", "Dive Deep", "Deliver Results"],
        "Friday outage": ["Ownership", "Earn Trust", "Dive Deep"],
        "Cloud bill": ["Frugality", "Dive Deep"],
        "Billing rewrite": ["Ownership", "Deliver Results", "Invent and Simplify", "Dive Deep"]}
VALUES = ["Dive Deep", "Ownership", "Customer Obsession", "Bias for Action"]`,
st:R`def matrix(bank, values):
    m = {v: [] for v in values}
    for story, tags in bank.items():
        for v in tags:
            if v in ___:
                m[v].append(story)
    return {v: sorted(s) for v, s in m.items()}

def gaps(bank, values, need=2):
    m = matrix(bank, values)
    return sorted(v for v in values if len(m[v]) < ___)

def overused(bank, limit=3):
    return sorted(s for s, tags in bank.items() if len(set(tags)) > ___)

def pick(bank, values):
    m = matrix(bank, values)
    used, out = set(), {}
    for v in values:
        fresh = [s for s in m[v] if s not in ___]
        choice = (fresh or m[v] or [None])[0]
        out[v] = choice
        if choice:
            used.add(choice)
    return out`,
T:[["matrix(BANK, VALUES)","{'Dive Deep': ['Billing rewrite', 'Checkout latency', 'Cloud bill', 'Friday outage'], 'Ownership': ['Billing rewrite', 'Friday outage'], 'Customer Obsession': ['Checkout latency'], 'Bias for Action': []}"],["gaps(BANK, VALUES)","['Bias for Action', 'Customer Obsession']"],["gaps(BANK, VALUES, need=3)","['Bias for Action', 'Customer Obsession', 'Ownership']"],["overused(BANK)","['Billing rewrite']"],["pick(BANK, VALUES)","{'Dive Deep': 'Billing rewrite', 'Ownership': 'Friday outage', 'Customer Obsession': 'Checkout latency', 'Bias for Action': None}"],["pick({'Only story': ['Dive Deep', 'Ownership']}, ['Dive Deep', 'Ownership'])","{'Dive Deep': 'Only story', 'Ownership': 'Only story'}"]],
h:["Only count values that are in the matrix.","A story is fresh if it hasn't been used yet."],
hz:["A story matrix is a dict from value to the stories that show it. Gaps are values with too few stories; overuse is a story claiming too many values (likely stretched). When choosing stories for a loop, prefer unused ones so interviewers hear different stories.","The membership test checks the value is one of the matrix keys; the gap test compares the count with <code>need</code>; overuse compares the number of distinct values with <code>limit</code>; fresh stories are those not in the <code>used</code> set.","Blanks in order: <code>m</code>, <code>need</code>, <code>limit</code>, <code>used</code>."],
sol:R`def matrix(bank, values):
    m = {v: [] for v in values}
    for story, tags in bank.items():
        for v in tags:
            if v in m:
                m[v].append(story)
    return {v: sorted(s) for v, s in m.items()}

def gaps(bank, values, need=2):
    m = matrix(bank, values)
    return sorted(v for v in values if len(m[v]) < need)

def overused(bank, limit=3):
    return sorted(s for s, tags in bank.items() if len(set(tags)) > limit)

def pick(bank, values):
    m = matrix(bank, values)
    used, out = set(), {}
    for v in values:
        fresh = [s for s in m[v] if s not in used]
        choice = (fresh or m[v] or [None])[0]
        out[v] = choice
        if choice:
            used.add(choice)
    return out`,
why:`The matrix shows at a glance where you're thin (fewer than two stories for a value) and which story you're leaning on too heavily. Fill the gaps before the interview, not during it.`,
w:["Prepare your three favourite stories and hope they fit.","Map stories to values, find gaps and overuse, and plan which story answers which value.",["value → stories","gaps: fewer than need","overused: more than limit values","pick fresh stories first","reuse only when nothing else fits"],"Counting a story twice for a value because it lists the value twice; use distinct values."]});

P({id:"nj12",tp:"eng",c:"behav.amazon",t:"Dive deep: check the numbers in your stories",d:"H",pr:2,
p:`"Dive deep" follow-ups check your numbers. Each claim looks like "p95 fell from 1.8 s to 300 ms (83%)": <b>from</b> an old value <b>to</b> a new value, then a stated percentage in brackets. Values may have a "$" in front, a "k" (thousand) or "M" (million) after the number, and a unit ms, s or min (convert all to milliseconds). Write <code>dive_deep(claims)</code> returning a list of <code>(index, stated, actual)</code> for every claim whose stated percentage differs from the actual change <code>round(100 × |new − old| / old)</code> by more than 1, and <code>(index, None, None)</code> for claims that don't match the pattern. Stated percentages are whole numbers.`,
sig:"dive_deep(claims)",st:R`def dive_deep(claims):
    pass`,
cons:["up to 1 000 claims","old values are never 0"],
setup:R`CLAIMS = ["p95 fell from 1.8 s to 300 ms (83%)",
          "cloud cost dropped from $40k to $30k (33%)",
          "errors went from 120 to 30 a day (75%)",
          "signups rose from 200 to 260 (30%)",
          "it got much better",
          "build time from 12 min to 90 s (88%)"]`,
T:[["dive_deep(CLAIMS)","[(1, 33, 25), (4, None, None)]"],["dive_deep([])","[]"],["dive_deep(['revenue from $2M to $3M (50%)'])","[]"],["dive_deep(['latency from 2 s to 500 ms (60%)'])","[(0, 60, 75)]"]],
h:["One regular expression with groups for the sign, number, multiplier and unit of each side."],
hz:["Parsing semi-structured text is a job for a regular expression with capturing groups: one set for the old value (optional $, number, optional k/M, optional unit) and one for the new value, then the percentage in brackets. Unit conversion means multiplying both values to a common unit before comparing.","Use a pattern like <code>from\\s+\\$?([\\d.]+)\\s*([kM]?)\\s*(ms|s|min)?\\s+to\\s+\\$?([\\d.]+)\\s*([kM]?)\\s*(ms|s|min)?.*?\\((\\d+)%\\)</code>. Turn each side into a number with a multiplier table (k, M) and a unit table (ms 1, s 1000, min 60000). The actual change is the absolute difference over the old value.","For each claim: search the pattern; if no match, add (i, None, None); otherwise convert both sides, compute actual, and add (i, stated, actual) when <code>abs(stated − actual) &gt; 1</code>. Return the list."],
sol:R`import re

PAT = re.compile(r"from\s+\$?([\d.]+)\s*([kM]?)\s*(ms|s|min)?\s+to\s+\$?([\d.]+)\s*([kM]?)\s*(ms|s|min)?.*?\((\d+)%\)")
MULT = {"": 1, "k": 1_000, "M": 1_000_000}
UNIT = {None: 1, "ms": 1, "s": 1_000, "min": 60_000}

def dive_deep(claims):
    out = []
    for i, c in enumerate(claims):
        m = PAT.search(c)
        if not m:
            out.append((i, None, None))
            continue
        a, ak, au, b, bk, bu, stated = m.groups()
        old = float(a) * MULT[ak] * UNIT[au]
        new = float(b) * MULT[bk] * UNIT[bu]
        actual = round(100 * abs(new - old) / old)
        if abs(int(stated) - actual) > 1:
            out.append((i, int(stated), actual))
    return out`,
why:`Interviewers who probe "dive deep" often ask you to recompute your own numbers. A percentage that doesn't match its before and after values (40k → 30k is 25%, not 33%) undermines the whole story. Check them before the interview.`,
w:["Trust the percentages you wrote months ago.","Parse each claim, convert units, recompute the change and compare.",["regex with groups for both sides","multipliers k and M","units to milliseconds","actual = |new − old| / old","flag differences over 1 point"],"Computing the change relative to the new value instead of the old one."]});

PX("zb13",{cons:["up to 30 principles, each with up to 20 keywords"],hz:[
"Scoring by keywords means counting how many of a principle's keywords appear in the story (distinct keywords, case-insensitive substring). Sorting by a tuple <code>(-score, name)</code> gives highest scores first with alphabetical ties.",
"Lowercase the story once. For each principle compute the number of its keywords present; drop principles with score 0; sort the rest by score descending then name and keep the first two.",
"Build a list of (principle, score), filter score ≥ 1, sort with <code>key=lambda s: (-s[1], s[0])</code>, return the first two."]});
PX("zb14",{cons:["up to 50 stories"],hz:[
"Coverage questions are counting questions: how many stories cover each principle. <code>collections.Counter</code> counts them in one pass; using <code>set(ps)</code> stops a story counting twice for the same principle.",
"Count principle occurrences across all stories. Uncovered principles have count 0, thin ones exactly 1, both only among the needed principles. Overused stories are those with more than three principles, checked per story.",
"Build the Counter, then three sorted lists: needed with count 0, needed with count 1, and stories whose principle list is longer than 3. Return them as a tuple."]});

// ---------- behav.questions ----------
P({id:"xj9",tp:"eng",c:"behav.questions",t:"Plan your questions for the whole loop (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>bank</code> is a list of <code>(question, roles)</code> where roles is a set of interviewer roles the question suits ("any" suits everyone). <code>loop</code> is a list of <code>(interviewer, role)</code> in interview order. <code>plan_questions(bank, loop, per_person)</code> gives each interviewer up to <code>per_person</code> suitable questions, in bank order, never asking the same question twice in the loop. There are <b>three bugs</b>.`,
sig:"plan_questions(bank, loop, per_person)",
setup:R`QB = [("What does a typical week look like?", {"engineer"}),
      ("How is on-call organised?", {"engineer"}),
      ("What do you enjoy most here?", {"any"}),
      ("What does success look like in 6 months?", {"manager"}),
      ("How do engineers grow here?", {"manager"}),
      ("What would you change about the team?", {"any"}),
      ("What is the interview timeline?", {"recruiter"})]`,
st:R`def plan_questions(bank, loop, per_person=2):
    asked = set()
    plan = {}
    for name, role in loop:
        mine = []
        for q, roles in bank:
            if role in roles and "any" in roles:
                if q not in asked:
                    mine.append(q)
            if len(mine) > per_person:
                break
        plan[name] = mine
    return plan`,
T:[["plan_questions(QB, [('Ana', 'engineer'), ('Bo', 'engineer'), ('Cy', 'manager')])","{'Ana': ['What does a typical week look like?', 'How is on-call organised?'], 'Bo': ['What do you enjoy most here?', 'What would you change about the team?'], 'Cy': ['What does success look like in 6 months?', 'How do engineers grow here?']}"],["plan_questions(QB, [('Ana', 'engineer')], 1)","{'Ana': ['What does a typical week look like?']}"],["plan_questions(QB, [('Rae', 'recruiter')], 3)","{'Rae': ['What do you enjoy most here?', 'What would you change about the team?', 'What is the interview timeline?']}"],["plan_questions(QB, [])","{}"]],
h:["A question suits the role if the role is listed or \"any\" is.","Something has to remember what was already asked.","Stop when you have exactly per_person."],
hz:["\"Suits the role or suits everyone\" is an <code>or</code>. To avoid repeats across interviewers, every chosen question must go into the <code>asked</code> set. A loop that should collect at most k items stops when it has k, not more than k.","With <code>and</code>, only questions tagged with both the role and \"any\" qualify, so almost nothing is chosen. Without adding to <code>asked</code>, Bo gets the same questions as Ana. With <code>&gt;</code>, each interviewer can get one question too many.","Use <code>role in roles or \"any\" in roles</code>, add <code>asked.add(q)</code> after appending, and stop with <code>len(mine) == per_person</code>."],
sol:R`def plan_questions(bank, loop, per_person=2):
    asked = set()
    plan = {}
    for name, role in loop:
        mine = []
        for q, roles in bank:
            if role in roles or "any" in roles:
                if q not in asked:
                    mine.append(q)
                    asked.add(q)
            if len(mine) == per_person:
                break
        plan[name] = mine
    return plan`,
why:`Planning questions for the whole loop means each interviewer gets questions suited to their role, and you learn something new from every conversation instead of asking everyone the same thing.`,
w:["Ask every interviewer the same two questions.","Go through the loop in order, giving each interviewer unused questions that suit their role.",["suits: role listed or \"any\"","skip questions already asked","remember each chosen question","stop at per_person"],"Forgetting to record asked questions, so the second engineer hears the same ones."]});

P({id:"nj13",tp:"eng",c:"behav.questions",t:"Compare teams by the red flags in their answers",d:"M",pr:2,
p:`After each interview you wrote down the answers to your questions. <code>notes</code> maps each team to a list of answer strings; <code>flags</code> maps a category (such as "on-call") to warning phrases. Write <code>red_flags(notes, flags)</code> returning a list of <code>(team, total, categories)</code>: total is the number of times any phrase occurs across that team's answers (case-insensitive, count every occurrence), and categories is the sorted list of categories with at least one occurrence. Sort by total ascending, then team.`,
sig:"red_flags(notes, flags)",st:R`def red_flags(notes, flags):
    pass`,
cons:["up to 20 teams, 50 answers each"],
setup:R`FLAGS = {"on-call": ["paged every night", "no runbook"],
         "growth": ["no promotions", "no time for learning"],
         "process": ["no code review", "deploy on fridays"]}
NOTES = {"payments": ["We get paged every night, honestly. Paged every night during sales.", "Reviews are quick."],
         "search": ["On-call is calm with a runbook.", "Promotions happen twice a year."],
         "growth": ["No code review on hotfixes.", "No time for learning lately, and no runbook."]}`,
T:[["red_flags(NOTES, FLAGS)","[('search', 0, []), ('payments', 2, ['on-call']), ('growth', 3, ['growth', 'on-call', 'process'])]"],["red_flags({}, FLAGS)","[]"],["red_flags({'x': ['NO CODE REVIEW. no code review.']}, FLAGS)","[('x', 2, ['process'])]"]],
h:["str.count counts every non-overlapping occurrence."],
hz:["Counting phrase occurrences is <code>text.lower().count(phrase)</code>, summed over answers and phrases. A category is hit when its count is above zero. Sorting by <code>(total, team)</code> puts the cleanest team first.","For each team, join or loop over its answers in lowercase; for each category add up the counts of its phrases; total is the sum over categories; the hit categories are those with a positive count.","Loop over teams; build a dict category → count; compute total and the sorted hit list; append (team, total, hits); sort with <code>key=lambda r: (r[1], r[0])</code>."],
sol:R`def red_flags(notes, flags):
    out = []
    for team, answers in notes.items():
        text = " ".join(answers).lower()
        per = {cat: sum(text.count(p.lower()) for p in phrases) for cat, phrases in flags.items()}
        total = sum(per.values())
        out.append((team, total, sorted(c for c, n in per.items() if n)))
    return sorted(out, key=lambda r: (r[1], r[0]))`,
why:`Your questions are research. Writing the answers down and comparing teams on the same warning signs turns a vague feeling into evidence when you choose between offers.`,
w:["Remember which interview felt nicer.","Count warning phrases per category for each team and compare totals.",["lowercase all answers","count every phrase occurrence","categories with a positive count","sort by total, then team"],"Checking only whether a phrase appears, so a team that mentions nightly pages twice looks the same as one that mentions it once."]});

P({id:"nj14",tp:"eng",c:"behav.questions",t:"What the on-call answer really means",d:"H",pr:2,
p:`An interviewer shares last month's page times so you can judge on-call. <code>pages</code> is a list of ISO datetimes like "2024-05-06T23:14" (any order). Write <code>oncall_load(pages)</code> returning a dict with: "per_week" (pages divided by the number of weeks spanned, where weeks = (last date − first date in days) // 7 + 1, rounded to 1 decimal), "night_pct" (whole-number percentage of pages at 22:00–06:59), "longest_streak" (the most consecutive calendar days with at least one page) and "worst_day" (the ISO date with the most pages, the earliest on ties). For no pages return per_week 0, night_pct 0, longest_streak 0 and worst_day None.`,
sig:"oncall_load(pages)",st:R`def oncall_load(pages):
    pass`,
cons:["up to 10⁴ pages"],
setup:R`PAGES = ["2024-05-06T23:14", "2024-05-07T02:30", "2024-05-07T14:00", "2024-05-08T03:10",
         "2024-05-10T05:00", "2024-05-15T22:05", "2024-05-16T09:30", "2024-05-07T23:59"]`,
T:[["oncall_load(PAGES)","{'per_week': 4.0, 'night_pct': 75, 'longest_streak': 3, 'worst_day': '2024-05-07'}"],["oncall_load([])","{'per_week': 0, 'night_pct': 0, 'longest_streak': 0, 'worst_day': None}"],["oncall_load(['2024-01-01T10:00'])","{'per_week': 1.0, 'night_pct': 0, 'longest_streak': 1, 'worst_day': '2024-01-01'}"],["oncall_load(['2024-01-31T06:59', '2024-02-01T07:00'])['longest_streak']","2"]],
h:["datetime.fromisoformat parses the strings; .date() and .hour give the parts you need."],
hz:["Parse each string with <code>datetime.fromisoformat</code>. Night is an hour ≥ 22 or &lt; 7. Counting pages per day is a <code>Counter</code> of dates. Consecutive days can be found by walking sorted unique dates and checking whether each is one day after the previous.","Per week needs the span from the earliest to the latest date. The worst day is the max of the counter by (count, then earliest date). The streak resets whenever the gap between consecutive unique dates is more than one day; crossing a month boundary is handled because dates subtract correctly.","Handle the empty list; parse; compute weeks, per_week and night_pct; count dates; worst = <code>min(counts, key=lambda d: (-counts[d], d))</code>; walk sorted unique dates tracking the current and best streak; return the dict with the date as ISO text."],
sol:R`from collections import Counter
from datetime import datetime, timedelta

def oncall_load(pages):
    if not pages:
        return {"per_week": 0, "night_pct": 0, "longest_streak": 0, "worst_day": None}
    times = sorted(datetime.fromisoformat(p) for p in pages)
    weeks = (times[-1].date() - times[0].date()).days // 7 + 1
    night = sum(1 for t in times if t.hour >= 22 or t.hour < 7)
    counts = Counter(t.date() for t in times)
    worst = min(counts, key=lambda d: (-counts[d], d))
    days = sorted(counts)
    best = cur = 1
    for a, b in zip(days, days[1:]):
        cur = cur + 1 if b - a == timedelta(days=1) else 1
        best = max(best, cur)
    return {"per_week": round(len(times) / weeks, 1), "night_pct": round(100 * night / len(times)),
            "longest_streak": best, "worst_day": worst.isoformat()}`,
why:`"On-call is fine" means very different things to different people. A few numbers (pages per week, the share at night, the longest run of bad days) tell you what the rota would actually feel like.`,
w:["Accept \"it's manageable\" as the answer.","Turn raw page times into weekly rate, night share, streaks and the worst day.",["parse and sort","weeks spanned from first to last date","night = hour ≥ 22 or < 7","count per date; worst = most, earliest","streak over consecutive unique dates"],"Counting streaks by day-of-month numbers, which breaks across month boundaries."]});

PX("zb15",{cons:["up to 100 questions in the bank"],hz:[
"Filtering then sorting: keep questions whose roles include the interviewer's role or \"any\", then order by priority. Python's sort is stable, so equal priorities keep their bank order.",
"Build a list of (question, priority) for the suitable questions, sort it by negative priority, and take the first n question texts.",
"Return <code>[q for q, _ in sorted(ok, key=lambda x: -x[1])][:n]</code> where ok holds the suitable (question, priority) pairs."]});
PX("zb16",{cons:["question up to 300 characters"],hz:[
"Each weakness is a simple text test on the lowercased question: its first word (yes/no questions), contained phrases (website facts, questions about yourself), and phrases that only matter at a given stage.",
"Lowercase once. The first word comes from <code>split()</code>; guard against an empty question. \"Too early\" applies only when the stage is \"first\". Collect every matching reason, then sort.",
"Append \"yes/no\", \"on the website\", \"too early\" and \"about me\" when their tests pass, and return the sorted list."]});

// ---------- behav.salary ----------
P({id:"xj10",tp:"eng",c:"behav.salary",t:"Your counter-offer, decided in advance (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Decide your numbers before the call. <code>counter(market_mid, competing, step)</code> is the higher of your researched market midpoint and any competing offer, rounded <b>up</b> to the next multiple of <code>step</code>. <code>decide(offer, walk_away, target)</code> returns "accept" at or above target, "negotiate" between walk-away and target, "decline" below walk-away. <code>script(ask)</code> is the warm, reasoned sentence you say. Fill the blanks.`,
sig:"counter(market_mid, competing, step) / decide(offer, walk_away, target) / script(ask)",
st:R`import math

def counter(market_mid, competing=None, step=5000):
    best = market_mid if competing is None else max(market_mid, ___)
    return math.ceil(best / ___) * step

def decide(offer, walk_away, target):
    if offer >= ___:
        return "accept"
    if offer >= walk_away:
        return ___
    return "decline"

def script(ask):
    return f"Thank you, I'm excited about the role. Based on market data and my other offer, could you get to {___:,}?"`,
T:[["counter(160000, 172000)","175000"],["counter(160000)","160000"],["counter(161000, None, 10000)","170000"],["[decide(165000, 140000, 160000), decide(150000, 140000, 160000), decide(120000, 140000, 160000)]","['accept', 'negotiate', 'decline']"],["script(175000)","\"Thank you, I'm excited about the role. Based on market data and my other offer, could you get to 175,000?\""]],
h:["Rounding up to a multiple of step: ceil(x / step) * step.","The middle band is where you negotiate."],
hz:["Your anchor is evidence-based: the stronger of market data and a real competing offer. <code>math.ceil(x / step) * step</code> rounds up to a multiple of step. Deciding the walk-away and target numbers in advance means the call itself is easy.","The max compares the market midpoint with the competing offer; the rounding divides by step; acceptance compares with the target; the band between walk-away and target returns \"negotiate\"; the script names the ask.","Blanks in order: <code>competing</code>, <code>step</code>, <code>target</code>, <code>\"negotiate\"</code>, <code>ask</code>."],
sol:R`import math

def counter(market_mid, competing=None, step=5000):
    best = market_mid if competing is None else max(market_mid, competing)
    return math.ceil(best / step) * step

def decide(offer, walk_away, target):
    if offer >= target:
        return "accept"
    if offer >= walk_away:
        return "negotiate"
    return "decline"

def script(ask):
    return f"Thank you, I'm excited about the role. Based on market data and my other offer, could you get to {ask:,}?"`,
why:`Negotiation goes best when the decisions are made before the conversation: your evidence-based counter, your target and your walk-away. Then the call is just a polite, specific request.`,
w:["Decide on the spot while the recruiter waits.","Compute the counter from evidence and decide the bands in advance.",["anchor = max(market, competing)","round up to a clean number","accept / negotiate / decline bands","warm, specific script"],"Rounding down, which quietly gives away part of your own evidence."]});

P({id:"nj15",tp:"eng",c:"behav.salary",t:"First-year total compensation",d:"E",pr:1,
p:`Compare offers on more than the base salary. Each offer is a dict with "base", "bonus_pct" (target bonus as a fraction of base), "equity" (total grant value, vesting evenly over "years") and "sign_on" (joining bonus, year one only; may be missing). Write <code>first_year(offer)</code> returning base × (1 + bonus_pct) + equity / years + sign_on, rounded to a whole number, and <code>rank(offers)</code> returning <code>[(name, first_year)]</code> sorted by first-year total descending, then name.`,
sig:"first_year(offer) / rank(offers)",st:R`def first_year(offer):
    pass

def rank(offers):
    pass`,
cons:["up to 20 offers","years ≥ 1"],
setup:R`A = {"base": 150000, "bonus_pct": 0.10, "equity": 200000, "years": 4, "sign_on": 20000}
B = {"base": 170000, "bonus_pct": 0.0, "equity": 100000, "years": 4}
C = {"base": 140000, "bonus_pct": 0.15, "equity": 0, "years": 4, "sign_on": 30000}`,
T:[["first_year(A)","235000"],["first_year(B)","195000"],["rank({'A': A, 'B': B, 'C': C})","[('A', 235000), ('B', 195000), ('C', 191000)]"],["rank({})","[]"]],
h:["offer.get('sign_on', 0) handles a missing joining bonus."],
hz:["Total compensation adds salary, bonus, the equity that vests this year and any joining bonus. A missing key is handled with <code>dict.get(key, 0)</code>.","Year one equity is the grant divided by the number of vesting years. <code>rank</code> computes the total for each named offer and sorts by the negative total, then the name.","<code>first_year</code>: return the rounded sum. <code>rank</code>: <code>sorted(((n, first_year(o)) for n, o in offers.items()), key=lambda x: (-x[1], x[0]))</code>."],
sol:R`def first_year(offer):
    return round(offer["base"] * (1 + offer["bonus_pct"]) + offer["equity"] / offer["years"] + offer.get("sign_on", 0))

def rank(offers):
    return sorted(((n, first_year(o)) for n, o in offers.items()), key=lambda x: (-x[1], x[0]))`,
why:`Two offers with similar base salaries can differ by tens of thousands once bonus, equity and joining bonuses are included. Always compare totals.`,
w:["Compare base salaries only.","Add base, bonus, one year of equity and the joining bonus, then sort.",["bonus = base × pct","equity / years","sign_on with a default of 0","sort by total, then name"],"Counting the whole equity grant in year one."]});

P({id:"nj16",tp:"eng",c:"behav.salary",t:"Vesting with a cliff and refreshers",d:"H",pr:2,
p:`Equity grants often vest over 48 months with a 12-month cliff: nothing until 12 months after the grant, then 12/48 at once, then 1/48 more each month until month 48. <code>grants</code> is a list of <code>(start_month, amount)</code> (an initial grant at month 0 and yearly refreshers). Write <code>vested(grants, month)</code> (total vested by the given month, counting from your start date), <code>year_equity(grants, year)</code> (what vests during year 1, 2, ...: vested at 12 × year minus vested at 12 × (year − 1)) and <code>leave_cost(grants, month)</code> (the unvested value you'd give up by leaving at that month, counting every grant in the list, even one that starts later). Round results to whole numbers.`,
sig:"vested(grants, month) / year_equity(grants, year) / leave_cost(grants, month)",st:R`def vested(grants, month):
    pass

def year_equity(grants, year):
    pass

def leave_cost(grants, month):
    pass`,
cons:["up to 20 grants","0 ≤ month ≤ 240"],
setup:R`G = [(0, 480000), (12, 96000), (24, 96000)]`,
T:[["[vested(G, 11), vested(G, 12), vested(G, 13)]","[0, 120000, 130000]"],["[year_equity(G, y) for y in range(1, 6)]","[120000, 144000, 168000, 168000, 48000]"],["leave_cost(G, 30)","336000"],["leave_cost(G, 11)","672000"],["vested(G, 100)","672000"]],
h:["For one grant: elapsed = month − start; nothing if elapsed < 12; else amount × min(elapsed, 48) / 48."],
hz:["A cliff means the vested amount jumps from 0 to a quarter at month 12, then grows linearly to the full grant at month 48. With several grants starting at different months, each one runs its own schedule and the totals add up.","Write the one-grant formula: elapsed months, zero before the cliff, otherwise <code>amount × min(elapsed, 48) / 48</code>. <code>vested</code> sums it over grants. Year equity is a difference of two vested totals. Leaving costs everything granted minus what has vested.","Implement a helper for one grant; <code>vested</code> = round(sum of the helper); <code>year_equity</code> = vested(12y) − vested(12(y − 1)); <code>leave_cost</code> = sum of amounts − vested(month)."],
sol:R`def _one(start, amount, month):
    elapsed = month - start
    if elapsed < 12:
        return 0
    return amount * min(elapsed, 48) / 48

def vested(grants, month):
    return round(sum(_one(s, a, month) for s, a in grants))

def year_equity(grants, year):
    return vested(grants, 12 * year) - vested(grants, 12 * (year - 1))

def leave_cost(grants, month):
    return round(sum(a for _, a in grants)) - vested(grants, month)`,
why:`Refreshers overlap, so the equity you earn each year is the sum of several schedules. Knowing what vests per year, and what you'd forfeit by leaving at a given month, is essential when comparing offers or timing a move.`,
w:["Divide each grant by four and add it to every year.","Model each grant's cliff and monthly vesting, then sum and take differences.",["one-grant formula with a cliff","sum over grants","year = difference of cumulative totals","leave cost = granted − vested"],"Ignoring the cliff, which shows equity vesting in months 1–11 that you'd lose by leaving."]});

PX("en49",{cons:["up to 20 offers","vesting has exactly four fractions"],hz:[
"Yearly compensation = base (growing by the raise each year from year 2) × (1 + bonus) + the equity that vests that year, plus the joining bonus in year 1 only. Compound growth is <code>base × (1 + raise) ** y</code> for year index y from 0.",
"Loop over four years with y from 0: compute the year's base, add the bonus as a multiple of base, add <code>equity × vesting[y]</code>, and add sign_on only when y is 0. Round each year. <code>compare</code> sums each offer's four years and sorts by the total descending.",
"<code>yearly_comp</code>: build and return the list of four rounded totals. <code>compare</code>: <code>sorted({name: sum(yearly_comp(o))}.items(), key=lambda kv: -kv[1])</code>."]});

// ---------- behav.leadership ----------
P({id:"xj11",tp:"eng",c:"behav.leadership",t:"Track adoption after a pilot (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`You piloted a practice and other teams are adopting it. <code>adoption(teams, week)</code>: teams maps team → the week it adopted (None if not yet); return <code>(adopted, waiting, pct)</code>: sorted teams that adopted <b>by</b> that week (including that week), sorted teams still waiting, and the <b>rounded</b> whole-number percentage adopted (0 for no teams). <code>next_to_ask(teams, week, allies)</code> lists waiting teams, those where you have an ally first, then alphabetical. There are <b>three bugs</b>.`,
sig:"adoption(teams, week) / next_to_ask(teams, week, allies)",
setup:R`T = {"payments": 2, "search": 4, "growth": None, "infra": 3}`,
st:R`def adoption(teams, week):
    adopted = sorted(t for t, w in teams.items() if w is not None and w < week)
    waiting = sorted(t for t in teams if t not in adopted)
    pct = 100 * len(adopted) // len(teams) if teams else 0
    return adopted, waiting, pct

def next_to_ask(teams, week, allies):
    _, waiting, _ = adoption(teams, week)
    return sorted(waiting, key=lambda t: (t in allies, t))`,
T:[["adoption(T, 3)","(['infra', 'payments'], ['growth', 'search'], 50)"],["adoption({'a': 1, 'b': 1, 'c': None}, 1)","(['a', 'b'], ['c'], 67)"],["next_to_ask(T, 3, {'search'})","['search', 'growth']"],["adoption({}, 5)","([], [], 0)"],["adoption(T, 4)[2]","75"]],
h:["\"By week 3\" includes week 3.","2 of 3 is 66.7%, which rounds to 67.","False sorts before True."],
hz:["\"By\" a week includes that week, so the comparison is ≤. Rounding uses <code>round()</code>; floor division always rounds down. When sorting by a boolean, False comes before True, so to put allies first the key must be False for them.","With <code>&lt;</code>, infra (week 3) isn't counted at week 3. With <code>//</code>, 2 of 3 teams becomes 66 instead of 67. The key <code>(t in allies, t)</code> puts teams with allies last.","Use <code>w &lt;= week</code>, <code>round(100 * len(adopted) / len(teams))</code>, and the key <code>(t not in allies, t)</code>."],
sol:R`def adoption(teams, week):
    adopted = sorted(t for t, w in teams.items() if w is not None and w <= week)
    waiting = sorted(t for t in teams if t not in adopted)
    pct = round(100 * len(adopted) / len(teams)) if teams else 0
    return adopted, waiting, pct

def next_to_ask(teams, week, allies):
    _, waiting, _ = adoption(teams, week)
    return sorted(waiting, key=lambda t: (t not in allies, t))`,
why:`Influence without authority shows in numbers: how many teams adopted the practice and how fast. Asking teams where you already have an ally first is how pilots usually spread.`,
w:["Announce the practice and hope everyone adopts it.","Track who has adopted by each week and approach the waiting teams through allies first.",["adopted: week ≤ current week","waiting: everyone else","rounded percentage, 0 for no teams","allies first, then alphabetical"],"Sorting with the ally flag the wrong way round, because True sorts after False."]});

P({id:"nj17",tp:"eng",c:"behav.leadership",t:"Find the critical path of the project you drive",d:"H",pr:2,
p:`Driving a project means knowing which tasks decide the finish date. <code>tasks</code> maps each task to <code>(days, [dependencies])</code>. A task can start when all its dependencies are finished. Write <code>critical_path(tasks)</code> returning <code>(finish_day, path)</code>: the earliest day everything can be finished, and the chain of tasks that determines it. Build the path backwards: start from the task that finishes last (alphabetically first on ties) and repeatedly step to the dependency that finishes last (alphabetically first on ties) until a task has no dependencies; return it in forward order. Raise <code>ValueError</code> for a cycle or an unknown dependency. No tasks → <code>(0, [])</code>.`,
sig:"critical_path(tasks)",st:R`def critical_path(tasks):
    pass`,
cons:["up to 1 000 tasks","1 ≤ days ≤ 365"],
setup:R`P_ = {"design doc": (3, []), "api": (5, ["design doc"]), "ui": (4, ["design doc"]),
      "migration": (2, ["design doc"]), "load test": (2, ["api", "migration"]),
      "launch": (1, ["load test", "ui"])}
def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
T:[["critical_path(P_)","(11, ['design doc', 'api', 'load test', 'launch'])"],["critical_path({})","(0, [])"],["err(critical_path, {'a': (1, ['b']), 'b': (1, ['a'])})","'ValueError'"],["err(critical_path, {'a': (1, ['zzz'])})","'ValueError'"],["critical_path({'x': (2, []), 'y': (2, [])})","(2, ['x'])"]],
h:["Earliest finish of a task = its days + the latest earliest finish of its dependencies."],
hz:["The critical path is the longest chain through the dependency graph: any delay on it delays the whole project. Each task's earliest finish is <code>days + max(finish of dependencies)</code> (0 when there are none), computed with memoised recursion or in topological order.","Compute earliest finishes with a depth-first search that detects cycles (an in-progress state) and unknown names. The project finishes at the maximum earliest finish. Walking back from the last-finishing task to its latest-finishing dependency retraces the chain that set that date.","Write <code>ef(t)</code> with memo and an active set; compute it for every task; pick the end task with <code>min(tasks, key=lambda t: (-finish[t], t))</code>; loop back through dependencies the same way; reverse the path."],
sol:R`def critical_path(tasks):
    finish, active = {}, set()

    def ef(t):
        if t not in tasks:
            raise ValueError("unknown task " + t)
        if t in finish:
            return finish[t]
        if t in active:
            raise ValueError("cycle")
        active.add(t)
        days, deps = tasks[t]
        finish[t] = days + max((ef(d) for d in deps), default=0)
        active.discard(t)
        return finish[t]

    if not tasks:
        return 0, []
    for t in tasks:
        ef(t)
    cur = min(tasks, key=lambda t: (-finish[t], t))
    path = [cur]
    while tasks[cur][1]:
        cur = min(tasks[cur][1], key=lambda t: (-finish[t], t))
        path.append(cur)
    return finish[path[0]], path[::-1]`,
why:`When you drive a project, the critical path tells you where to spend your attention: unblocking a task on it moves the launch date, while speeding up the UI here changes nothing.`,
w:["Add up every task's days.","Compute each task's earliest finish from its dependencies, then trace back the longest chain.",["memoised earliest finish","cycle and unknown checks","finish = max earliest finish","walk back via the latest-finishing dependency","reverse the path"],"Summing all durations, which ignores the work that can happen in parallel."]});

PX("zb17",{cons:["up to 100 tasks and 30 people"],hz:[
"A RACI matrix needs exactly one Accountable person and at least one Responsible person per task. Counting letters per task and counting R's per person are both simple tallies.",
"For each task, count the A's among its letters: 0 is \"no A\", more than 1 is \"multiple A\". Separately check that \"R\" appears. For overload, loop over all tasks and count how many times each person holds an R.",
"<code>raci_problems</code>: collect (task, problem) pairs and return them sorted. <code>overloaded</code>: build a dict person → R count and return the sorted people above the limit."]});
PX("zb18",{cons:["0 ≤ hours ≤ 100","up to 20 mentees, positive weights"],hz:[
"Proportional allocation in whole units uses the largest remainder method: give each person the floor of their exact share, then hand out the leftover units to the largest fractional parts. Working in half-hour units turns it into whole numbers.",
"Convert hours to half-hour units. Each mentee's exact share is units × weight / total weight; the floor is their base allocation. The leftover units go one each to the mentees with the largest remainders, alphabetical on ties.",
"Compute units, exact shares and floors; left = units − sum of floors; sort mentees by (−remainder, name) and add one unit to the first <code>left</code> of them; return each mentee's units / 2 in the original order."]});

// ---------- behav.ambiguity ----------
P({id:"xj12",tp:"eng",c:"behav.ambiguity",t:"Give stakeholders options, not excuses (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The deadline is fixed and the work won't all fit. <code>fit(features, capacity)</code> goes through <code>(name, days)</code> pairs in priority order and takes each one that still fits, returning <code>(plan, cut, days_left)</code>. <code>options(features, capacity, extra_days)</code> builds the sentence offering two options: what fits on time, or what would be added with extra days. <code>assumptions_to_confirm(assumptions)</code> returns, in order, the assumptions not yet confirmed. Fill the blanks.`,
sig:"fit(features, capacity) / options(features, capacity, extra_days) / assumptions_to_confirm(assumptions)",
setup:R`F = [("checkout fix", 3), ("export", 4), ("dark mode", 5), ("audit log", 2)]`,
st:R`def fit(features, capacity):
    plan, cut = [], []
    for name, days in features:
        if days <= ___:
            plan.append(name)
            capacity -= ___
        else:
            cut.append(name)
    return plan, cut, capacity

def options(features, capacity, extra_days):
    now = fit(features, capacity)[0]
    later = fit(features, capacity + ___)[0]
    added = [f for f in later if f not in ___]
    return (f"We can have {', '.join(now)} on time, or also {', '.join(added) or 'nothing more'} "
            f"with {extra_days} more days. Which matters more?")

def assumptions_to_confirm(assumptions):
    return [a for a, ok in assumptions if not ___]`,
T:[["fit(F, 10)","(['checkout fix', 'export', 'audit log'], ['dark mode'], 1)"],["options(F, 10, 4)","'We can have checkout fix, export, audit log on time, or also dark mode with 4 more days. Which matters more?'"],["options(F, 10, 1)","'We can have checkout fix, export, audit log on time, or also nothing more with 1 more days. Which matters more?'"],["fit(F, 0)","([], ['checkout fix', 'export', 'dark mode', 'audit log'], 0)"],["assumptions_to_confirm([('users are on mobile', True), ('metric is day-7 retention', False), ('launch is in May', False)])","['metric is day-7 retention', 'launch is in May']"]],
h:["A feature fits if its days are within what's left.","The extra option uses more capacity."],
hz:["Cutting scope in priority order is a greedy pass with a running budget. Offering two options (on time with less, or later with more) lets the stakeholder make the trade-off. Assumptions are tracked as (text, confirmed) pairs.","A feature fits if its days are at most the remaining capacity, and taking it uses those days. The later option runs the same pass with the extra days added; what it adds is whatever isn't in the on-time plan. Unconfirmed assumptions are those whose flag is False.","Blanks in order: <code>capacity</code>, <code>days</code>, <code>extra_days</code>, <code>now</code>, <code>ok</code>."],
sol:R`def fit(features, capacity):
    plan, cut = [], []
    for name, days in features:
        if days <= capacity:
            plan.append(name)
            capacity -= days
        else:
            cut.append(name)
    return plan, cut, capacity

def options(features, capacity, extra_days):
    now = fit(features, capacity)[0]
    later = fit(features, capacity + extra_days)[0]
    added = [f for f in later if f not in now]
    return (f"We can have {', '.join(now)} on time, or also {', '.join(added) or 'nothing more'} "
            f"with {extra_days} more days. Which matters more?")

def assumptions_to_confirm(assumptions):
    return [a for a, ok in assumptions if not ok]`,
why:`Under pressure, cut scope rather than quality, and make the trade-off visible: "We can have A on time, or A and B with four more days." Stakeholders can then choose, and your unconfirmed assumptions are the questions to ask them.`,
w:["Promise everything and work weekends.","Fill the capacity in priority order and offer the stakeholder a clear choice.",["take features that still fit","subtract their days","rerun with extra days","show what the extra days buy","list assumptions to confirm"],"Stopping at the first feature that doesn't fit, which leaves out smaller ones that still would."]});

P({id:"nj18",tp:"eng",c:"behav.ambiguity",t:"One-way or two-way door?",d:"M",pr:2,
p:`Match the care you take to how reversible a decision is. Each decision is <code>(name, reversible, delay_cost_per_day, cost_if_wrong)</code>. Write <code>triage_decisions(decisions)</code> returning <code>(advice, careful_order)</code>. <code>advice</code> maps each name to: "decide now" for reversible decisions (two-way doors); for irreversible ones, "spike first" if <code>cost_if_wrong ≥ 10 × delay_cost_per_day</code> (a few days of investigation is cheap compared with being wrong), else "decide carefully now". <code>careful_order</code> lists the irreversible decisions by cost_if_wrong descending, then name.`,
sig:"triage_decisions(decisions)",st:R`def triage_decisions(decisions):
    pass`,
cons:["up to 1 000 decisions","costs are non-negative numbers"],
setup:R`D = [("button colour", True, 50, 500),
     ("database engine", False, 2000, 200000),
     ("public API field names", False, 1000, 8000),
     ("feature flag default", True, 300, 1000),
     ("data retention policy", False, 500, 200000)]`,
T:[["triage_decisions(D)","({'button colour': 'decide now', 'database engine': 'spike first', 'public API field names': 'decide carefully now', 'feature flag default': 'decide now', 'data retention policy': 'spike first'}, ['data retention policy', 'database engine', 'public API field names'])"],["triage_decisions([])","({}, [])"],["triage_decisions([('x', False, 0, 0)])","({'x': 'spike first'}, ['x'])"]],
h:["Two-way doors: decide fast. One-way doors: compare the cost of being wrong with the cost of waiting."],
hz:["Reversible decisions can be corrected cheaply, so speed wins. For irreversible ones, compare the cost of a wrong choice with the cost of delay: if being wrong costs far more than a few days' delay, investigate first.","Loop once: reversible → \"decide now\"; otherwise apply the 10× rule. Collect irreversible decisions separately and sort them by <code>(-cost_if_wrong, name)</code>.","Build the advice dict and a list of (name, cost_if_wrong) for irreversible ones; return the dict and the names in sorted order."],
sol:R`def triage_decisions(decisions):
    advice, careful = {}, []
    for name, reversible, delay, wrong in decisions:
        if reversible:
            advice[name] = "decide now"
            continue
        advice[name] = "spike first" if wrong >= 10 * delay else "decide carefully now"
        careful.append((name, wrong))
    return advice, [n for n, _ in sorted(careful, key=lambda x: (-x[1], x[0]))]`,
why:`Treating every decision with the same care is slow, and treating every decision quickly is risky. Sorting decisions by reversibility is how experienced engineers move fast where it's safe and slow down where it matters.`,
w:["Hold a long meeting for every decision.","Decide two-way doors quickly; for one-way doors, compare the cost of being wrong with the cost of waiting.",["reversible → decide now","irreversible: wrong ≥ 10 × delay → spike first","else decide carefully now","order irreversible ones by cost if wrong"],"Spending a week on a button colour that can be changed in five minutes."]});

P({id:"nj19",tp:"eng",c:"behav.ambiguity",t:"Is a spike worth it? Expected value under uncertainty",d:"H",pr:2,
p:`You must choose between options whose payoff depends on a scenario you can't know yet. <code>options</code> maps option → {scenario: payoff}; <code>probs</code> maps scenario → probability. Write <code>best_option(options, probs)</code> returning <code>(option, expected_value)</code> with the highest expected value (ties alphabetical), <code>value_of_information(options, probs)</code> = (expected payoff if you knew the scenario before choosing, picking the best option in each scenario) − (the best expected value), and <code>worth_spike(options, probs, cost)</code> = True if the value of information is greater than the cost of a spike that would reveal the scenario. Round values to 2 decimals.`,
sig:"best_option(options, probs) / value_of_information(options, probs) / worth_spike(options, probs, cost)",st:R`def best_option(options, probs):
    pass

def value_of_information(options, probs):
    pass

def worth_spike(options, probs, cost):
    pass`,
cons:["up to 20 options and 20 scenarios","probabilities sum to 1"],
setup:R`O = {"build in-house": {"high demand": 100, "low demand": -40},
     "buy vendor": {"high demand": 60, "low demand": 10},
     "wait": {"high demand": 0, "low demand": 0}}
P = {"high demand": 0.4, "low demand": 0.6}`,
T:[["best_option(O, P)","('buy vendor', 30.0)"],["value_of_information(O, P)","16.0"],["[worth_spike(O, P, 10), worth_spike(O, P, 20)]","[True, False]"],["value_of_information(O, {'high demand': 1.0, 'low demand': 0.0})","0.0"],["best_option(O, {'high demand': 0.9, 'low demand': 0.1})","('build in-house', 86.0)"]],
h:["Expected value = Σ probability × payoff."],
hz:["The expected value of an option is the probability-weighted average of its payoffs. With perfect information you'd pick the best option separately in each scenario, so its value is Σ probability × (best payoff in that scenario). The difference is the most it's worth paying to find out first.","<code>best_option</code> computes each option's EV and takes the max with alphabetical ties. <code>value_of_information</code> computes the perfect-information value and subtracts the best EV. A spike is worth it when it costs less than that difference.","EV: <code>sum(probs[s] * pay[s] for s in probs)</code>. Best: <code>min(options, key=lambda o: (-ev(o), o))</code>. Perfect: <code>sum(p * max(options[o][s] for o in options) for s, p in probs.items())</code>. Round at the end."],
sol:R`def _ev(pay, probs):
    return sum(p * pay[s] for s, p in probs.items())

def best_option(options, probs):
    best = min(options, key=lambda o: (-_ev(options[o], probs), o))
    return best, round(_ev(options[best], probs), 2)

def value_of_information(options, probs):
    perfect = sum(p * max(options[o][s] for o in options) for s, p in probs.items())
    best = max(_ev(options[o], probs) for o in options)
    return round(perfect - best, 2)

def worth_spike(options, probs, cost):
    return value_of_information(options, probs) > cost`,
why:`"Reduce uncertainty cheaply" has a number behind it: a prototype or spike is worth running when the decision would change with what you learn and the improvement is worth more than the spike's cost. When one scenario is certain, information is worth nothing.`,
w:["Pick the option with the biggest best case.","Compare expected values, then ask how much knowing the scenario first would be worth.",["EV per option","best EV, alphabetical ties","perfect information: best per scenario, weighted","VOI = perfect − best EV","spike if VOI > cost"],"Comparing best cases only, which picks the risky option every time."]});

PX("zb19",{cons:["up to 1 000 items","effort is a number"],hz:[
"RICE = reach × impact × confidence / effort. A non-positive effort makes the score meaningless, so it should raise <code>ValueError</code>. Sorting by <code>(-score, name)</code> gives highest first with alphabetical ties.",
"Validate effort for each item before dividing, compute and round the score to 1 decimal, collect (name, score) pairs, then sort.",
"Loop over the tuples; raise if effort ≤ 0; append (name, round(score, 1)); return <code>sorted(out, key=lambda x: (-x[1], x[0]))</code>."]});
PX("zb20",{cons:["up to 1 000 tasks","impact is 1–5"],hz:[
"The Eisenhower matrix sorts tasks by two yes/no questions: urgent (due in 2 days or less) and important (impact 4 or more). Each combination maps to one box: do, schedule, delegate, drop.",
"Sort the tasks by due date then name first, so every box's list comes out in the right order automatically. For each task compute the two booleans and pick the box.",
"Start a dict with the four empty lists; loop over <code>sorted(tasks, key=lambda t: (t[1], t[0]))</code>; append the name to the right box; return the dict."]});

// ---------- behav.feedback ----------
P({id:"xj13",tp:"eng",c:"behav.feedback",t:"Review comments about the code, not the person (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>review_comment(severity, issue, why, fix)</code> formats a code review comment as "[severity] issue, because why." plus " fix?" when a fix is suggested (trailing full stops and question marks are stripped from the parts first). It rejects unknown severities and personal words (you always, you never, lazy, careless, sloppy; whole words, <b>any case</b>) with <code>ValueError</code>. <code>follow_ups(feedback, today)</code> returns the feedback texts not yet acted on that are <b>14 or more</b> days old. There are <b>three bugs</b>.`,
sig:"review_comment(severity, issue, why, fix) / follow_ups(feedback, today)",
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
st:R`import re
from datetime import date

SEVERITIES = ("blocking", "suggestion", "nit", "question", "praise")
PERSONAL = r"\b(you always|you never|lazy|careless|sloppy)\b"

def review_comment(severity, issue, why, fix=None):
    if severity not in SEVERITIES:
        raise ValueError("unknown severity")
    if re.search(PERSONAL, issue + " " + why):
        raise ValueError("comment on the code, not the person")
    text = f"[{severity}] {issue.rstrip('.')}, because {why.rstrip('.')}."
    if fix:
        text += f" {fix}"
    return text

def follow_ups(feedback, today):
    t = date.fromisoformat(today)
    return [txt for d, txt, acted in feedback if not acted and (t - date.fromisoformat(d)).days > 14]`,
T:[["review_comment('blocking', 'This query runs once per item', 'with 1000 items that is 1000 calls', 'Could we fetch them in one query')","'[blocking] This query runs once per item, because with 1000 items that is 1000 calls. Could we fetch them in one query?'"],["err(review_comment, 'blocking', 'Sloppy naming', 'it is hard to read')","'ValueError'"],["err(review_comment, 'urgent', 'x', 'y')","'ValueError'"],["review_comment('nit', 'Rename tmp to total', 'the name says what it holds.')","'[nit] Rename tmp to total, because the name says what it holds.'"],["review_comment('suggestion', 'Extract this into a helper', 'it appears three times', 'Maybe call it parse_row?')","'[suggestion] Extract this into a helper, because it appears three times. Maybe call it parse_row?'"],["follow_ups([('2024-03-01', 'Shorter design docs', False), ('2024-03-10', 'Speak up earlier', False), ('2024-02-01', 'Fewer meetings', True)], '2024-03-15')","['Shorter design docs']"]],
h:["re.search needs a flag to ignore case.","The fix should end with exactly one question mark.","\"14 or more\" is >=."],
hz:["<code>re.search(pattern, text, re.I)</code> ignores case. A suggested fix is phrased as a question, so strip any trailing \"?\" or \".\" and add one \"?\". \"14 or more days\" includes exactly 14.","\"Sloppy\" with a capital S isn't caught without the case flag. The fix is appended as given, without the question mark the format needs (and a fix that already ends in \"?\" must not get two). Feedback received exactly 14 days ago is skipped because of <code>&gt;</code>.","Add <code>re.I</code>; append <code>f\" {fix.rstrip('?.')}?\"</code>; compare with <code>&gt;= 14</code>."],
sol:R`import re
from datetime import date

SEVERITIES = ("blocking", "suggestion", "nit", "question", "praise")
PERSONAL = r"\b(you always|you never|lazy|careless|sloppy)\b"

def review_comment(severity, issue, why, fix=None):
    if severity not in SEVERITIES:
        raise ValueError("unknown severity")
    if re.search(PERSONAL, issue + " " + why, re.I):
        raise ValueError("comment on the code, not the person")
    text = f"[{severity}] {issue.rstrip('.')}, because {why.rstrip('.')}."
    if fix:
        text += f" {fix.rstrip('?.')}?"
    return text

def follow_ups(feedback, today):
    t = date.fromisoformat(today)
    return [txt for d, txt, acted in feedback if not acted and (t - date.fromisoformat(d)).days >= 14]`,
why:`Good review comments say how serious they are, explain why, suggest a fix as a question, and are about the code. Good receivers of feedback act on it and follow up; a list of unaddressed feedback older than two weeks is a nudge to do that.`,
w:["Write \"this is wrong\" and move on.","Label the severity, explain why, suggest a fix as a question, and keep it about the code.",["reject unknown severities","reject personal words in any case","[severity] issue, because why.","fix as one question","follow up on feedback ≥ 14 days old"],"A case-sensitive check that lets \"Sloppy\" through."]});

P({id:"nj20",tp:"eng",c:"behav.feedback",t:"Find the themes in 360 feedback",d:"H",pr:2,
p:`You collected written feedback from several colleagues. <code>feedback</code> is a list of <code>(reviewer, text)</code>; <code>themes</code> maps a theme to keywords; <code>neg</code> and <code>pos</code> are cue words. Split each text into sentences on ".", "!" and "?". A sentence mentions a theme if it contains one of its keywords (case-insensitive substring); that mention is negative if the same sentence contains a negative cue, else positive if it contains a positive cue, else neutral. Write <code>themes_report(feedback, themes, neg, pos, k=2)</code> returning <code>(rows, focus)</code>: rows are <code>(theme, reviewers, negatives, positives)</code> for themes mentioned by at least <code>k</code> distinct reviewers, sorted by reviewers descending, then negatives descending, then theme; <code>focus</code> is the row theme with the most negative mentions (ties: more reviewers, then name), or None if no row has a negative mention.`,
sig:"themes_report(feedback, themes, neg, pos, k=2)",st:R`def themes_report(feedback, themes, neg, pos, k=2):
    pass`,
cons:["up to 500 feedback items"],
setup:R`FB = [("ana", "Your design docs are clear. You interrupt people in reviews."),
      ("bo", "Great code reviews! Sometimes you interrupt others."),
      ("cy", "Design docs could be shorter. Reviews are thorough and helpful."),
      ("dee", "Your docs are too long. I'd like fewer interruptions in meetings.")]
TH = {"documents": ["doc"], "interrupting": ["interrupt"], "reviews": ["review"]}
NEG = ["interrupt", "could be", "too long", "fewer"]
POS = ["clear", "great", "helpful", "thorough"]`,
T:[["themes_report(FB, TH, NEG, POS)","([('interrupting', 3, 3, 0), ('documents', 3, 2, 1), ('reviews', 3, 1, 2)], 'interrupting')"],["themes_report(FB, TH, NEG, POS, k=5)","([], None)"],["themes_report([], TH, NEG, POS)","([], None)"],["themes_report([('a', 'Clear docs.'), ('b', 'Docs are clear.')], TH, NEG, POS)","([('documents', 2, 0, 2)], None)"]],
h:["Count reviewers with a set per theme, and mentions per sentence."],
hz:["Aggregating qualitative feedback: count how many <i>different</i> people raise a theme (a set of reviewers per theme) and how each mention leans, using cue words in the same sentence. A theme raised by one person is an opinion; raised by several, it's a pattern.","Split each text with <code>re.split(r\"[.!?]\", text)</code> and lowercase each sentence. For every theme whose keyword appears, add the reviewer to that theme's set and classify the sentence: negative cues first, then positive. Keep only themes with at least k reviewers, sort the rows, then choose the focus among rows with negatives.","Keep dicts theme → set of reviewers, theme → negatives, theme → positives; fill them sentence by sentence; build rows; sort by <code>(-reviewers, -negatives, theme)</code>; focus = <code>min</code> over rows with negatives by <code>(-neg, -reviewers, theme)</code>, or None."],
sol:R`import re

def themes_report(feedback, themes, neg, pos, k=2):
    who = {t: set() for t in themes}
    n_neg = {t: 0 for t in themes}
    n_pos = {t: 0 for t in themes}
    for reviewer, text in feedback:
        for sentence in re.split(r"[.!?]", text):
            low = sentence.lower()
            for t, kws in themes.items():
                if any(kw in low for kw in kws):
                    who[t].add(reviewer)
                    if any(c in low for c in neg):
                        n_neg[t] += 1
                    elif any(c in low for c in pos):
                        n_pos[t] += 1
    rows = [(t, len(who[t]), n_neg[t], n_pos[t]) for t in themes if len(who[t]) >= k]
    rows.sort(key=lambda r: (-r[1], -r[2], r[0]))
    bad = [r for r in rows if r[2] > 0]
    focus = min(bad, key=lambda r: (-r[2], -r[1], r[0]))[0] if bad else None
    return rows, focus`,
why:`When you receive a lot of feedback at once, look for themes several people mention, and separate what they praise from what they'd change. That gives you one clear thing to work on and evidence to show you acted on it.`,
w:["React to the single harshest comment.","Count distinct reviewers per theme and the tone of each mention, then pick one focus.",["split into sentences","theme mentioned → add reviewer","negative cue first, then positive","keep themes with ≥ k reviewers","focus = most negative mentions"],"Counting mentions instead of distinct reviewers, so one person repeating themselves looks like a pattern."]});

PX("zb21",{cons:["each part up to 300 characters"],hz:[
"Situation-Behaviour-Impact names when it happened, the observable action and its effect. Words like always, never, attitude or lazy are judgements, not behaviour, so the function rejects them with a whole-word, case-insensitive regex.",
"Check the behaviour for the vague words first and raise if any appear. Then strip a trailing full stop from each part and fill the template; if there's a request, strip its trailing punctuation and add it as a question.",
"<code>re.search(r\"\\b(always|never|attitude|lazy)\\b\", behavior, re.I)</code> → raise; build the f-string; append the request part when given; return the text."]});
PX("zb22",{cons:["up to 1 000 comments"],hz:[
"Classifying comments by keywords in a priority order: blocking words first (they matter most), then questions (ending with \"?\"), then suggestions, then praise, else other. A dict of counts only includes categories that appear.",
"Write a helper that returns the category of one comment, checking the rules in the stated order on the lowercased text. Then tally the categories and collect the blocking comments in order.",
"Helper <code>kind(c)</code>; in <code>triage</code>, loop over comments, update <code>counts[k] = counts.get(k, 0) + 1</code> and append to the blocking list when needed; return both."]});

// ---------- behav.weakness ----------
P({id:"xj14",tp:"eng",c:"behav.weakness",t:"A real weakness with evidence (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>progress(before, after, lower_is_better)</code> returns the whole-number percentage improvement relative to the "before" value. <code>weakness_answer(...)</code> builds the answer: the weakness, how it showed up, the steps you're taking (joined with " and "), and the before → after evidence. It rejects disguised strengths and answers with no steps (<code>ValueError</code>). Fill the blanks.`,
sig:"progress(before, after, lower_is_better) / weakness_answer(weakness, how_it_shows, steps, before, after, unit, lower_is_better)",
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
st:R`DISGUISED = ("perfectionist", "work too hard", "care too much")

def progress(before, after, lower_is_better=True):
    change = (before - after) if lower_is_better else (after - before)
    return round(100 * change / ___)

def weakness_answer(weakness, how_it_shows, steps, before, after, unit, lower_is_better=True):
    if any(d in weakness.lower() for d in ___):
        raise ValueError("pick a real weakness, not a disguised strength")
    if not steps:
        raise ValueError("say what you're doing about it")
    p = progress(before, after, ___)
    return (f"{weakness} It showed up when {how_it_shows}. "
            f"So I {' and '.join(___)}. "
            f"{unit.capitalize()}: {before} -> {after} ({p}% better).")`,
T:[["progress(4, 1)","75"],["progress(50, 80, False)","60"],["weakness_answer('I used to over-commit in sprint planning.', 'we missed sprint goals', [\"plan from last sprint's velocity\", 'keep a 20% buffer'], 4, 1, 'missed sprint goals per quarter')","\"I used to over-commit in sprint planning. It showed up when we missed sprint goals. So I plan from last sprint's velocity and keep a 20% buffer. Missed sprint goals per quarter: 4 -> 1 (75% better).\""],["err(weakness_answer, \"I'm a perfectionist.\", 'x', ['y'], 1, 1, 'z')","'ValueError'"],["err(weakness_answer, 'I rush code reviews.', 'bugs slipped through', [], 5, 2, 'escaped bugs')","'ValueError'"],["weakness_answer('I avoided public speaking.', 'I skipped demos', ['present at every sprint demo'], 1, 6, 'demos given per quarter', False).endswith('(500% better).')","True"]],
h:["Improvement is measured relative to where you started.","Pass the direction flag through."],
hz:["A percentage change is (difference) ÷ (starting value) × 100. Whether a smaller number is better (bugs, missed goals) or a bigger one is (demos given) decides the sign of the difference. A disguised strength is caught by checking the weakness text against a list.","The division uses the starting value; the cliché check loops over the DISGUISED tuple; <code>progress</code> must receive the same direction flag the caller passed; the steps are joined into one sentence.","Blanks in order: <code>before</code>, <code>DISGUISED</code>, <code>lower_is_better</code>, <code>steps</code>."],
sol:R`DISGUISED = ("perfectionist", "work too hard", "care too much")

def progress(before, after, lower_is_better=True):
    change = (before - after) if lower_is_better else (after - before)
    return round(100 * change / before)

def weakness_answer(weakness, how_it_shows, steps, before, after, unit, lower_is_better=True):
    if any(d in weakness.lower() for d in DISGUISED):
        raise ValueError("pick a real weakness, not a disguised strength")
    if not steps:
        raise ValueError("say what you're doing about it")
    p = progress(before, after, lower_is_better)
    return (f"{weakness} It showed up when {how_it_shows}. "
            f"So I {' and '.join(steps)}. "
            f"{unit.capitalize()}: {before} -> {after} ({p}% better).")`,
why:`The structure is the answer: a real weakness, how it shows up, what you're doing about it, and a number that shows progress. Disguised strengths and \"I'm working on it\" without evidence are what interviewers distrust.`,
w:["Say \"I'm a perfectionist\" and smile.","Name a real weakness, the steps you take, and a before → after number.",["reject disguised strengths","require at least one step","improvement relative to before","direction depends on the metric","weakness, how it shows, steps, evidence"],"Dividing by the after value, which overstates or understates the improvement."]});

P({id:"nj21",tp:"eng",c:"behav.weakness",t:"Check your career timeline before they do",d:"H",pr:2,
p:`Interviewers notice gaps, overlaps and short stints. <code>jobs</code> is a list of <code>(company, "YYYY-MM" start, "YYYY-MM" end or None for your current job)</code> in any order; both months are included in the job. Write <code>timeline(jobs, today)</code> returning a dict with: "gaps" — a list, in time order, of <code>(first missing month, last missing month, months)</code> for every gap longer than 3 months between the end of all earlier work and the next start; "overlaps" — the sorted list of <code>(a, b)</code> company pairs (a &lt; b alphabetically) whose dates overlap; "avg_tenure" — the average job length in months (current jobs run to <code>today</code>), rounded to 1 decimal; "short_stints" — sorted companies left after fewer than 12 months (not counting current jobs).`,
sig:"timeline(jobs, today)",st:R`def timeline(jobs, today):
    pass`,
cons:["1 ≤ len(jobs) ≤ 50","months are valid YYYY-MM"],
setup:R`JOBS = [("Ledgerly", "2021-09", None), ("ShopCo", "2018-07", "2019-12"),
        ("Freelance", "2020-02", "2020-05"), ("DataInc", "2020-06", "2021-02")]`,
T:[["timeline(JOBS, '2024-07')","{'gaps': [('2021-03', '2021-08', 6)], 'overlaps': [], 'avg_tenure': 16.5, 'short_stints': ['DataInc', 'Freelance']}"],["timeline([('A', '2020-01', '2021-12'), ('B', '2021-06', '2023-01')], '2024-01')","{'gaps': [], 'overlaps': [('A', 'B')], 'avg_tenure': 22.0, 'short_stints': []}"],["timeline([('Solo', '2023-01', None)], '2023-12')","{'gaps': [], 'overlaps': [], 'avg_tenure': 12.0, 'short_stints': []}"],["timeline([('A', '2015-01', '2015-06'), ('B', '2017-01', '2017-03')], '2024-01')['gaps']","[('2015-07', '2016-12', 18)]"]],
h:["Turn \"YYYY-MM\" into a month number: year × 12 + month − 1."],
hz:["Month arithmetic is easy with a single number per month (<code>year * 12 + month - 1</code>) and a helper to turn it back into text. Job length with both ends included is end − start + 1. Gaps are found by sorting jobs by start and tracking the latest end so far, which handles overlapping jobs.","Convert every job to (start, end) numbers, using today for current jobs. Walk the jobs sorted by start: if a start is more than one month after the latest end so far, the months in between are a gap; keep it if it's longer than 3. Overlaps: every pair whose ranges intersect (<code>max(starts) ≤ min(ends)</code>). Tenure and short stints come from each job's length.","Write <code>num()</code> and <code>txt()</code>; build the list of (company, start, end, is_current); compute gaps with a running <code>last_end</code>; compute overlaps with a double loop; average the lengths; collect short finished jobs; return the dict."],
sol:R`def num(s):
    y, m = map(int, s.split("-"))
    return y * 12 + m - 1

def txt(n):
    return f"{n // 12:04d}-{n % 12 + 1:02d}"

def timeline(jobs, today):
    rows = sorted((num(s), num(e) if e else num(today), c, e is None) for c, s, e in jobs)
    gaps, last_end = [], None
    for s, e, c, cur in rows:
        if last_end is not None and s - last_end - 1 > 3:
            gaps.append((txt(last_end + 1), txt(s - 1), s - last_end - 1))
        last_end = e if last_end is None else max(last_end, e)
    overlaps = []
    for i in range(len(rows)):
        for j in range(i + 1, len(rows)):
            a, b = rows[i], rows[j]
            if max(a[0], b[0]) <= min(a[1], b[1]):
                overlaps.append(tuple(sorted((a[2], b[2]))))
    lengths = [e - s + 1 for s, e, c, cur in rows]
    short = sorted(c for s, e, c, cur in rows if not cur and e - s + 1 < 12)
    return {"gaps": gaps, "overlaps": sorted(overlaps),
            "avg_tenure": round(sum(lengths) / len(lengths), 1), "short_stints": short}`,
why:`If you know exactly where your gaps and short stints are, you can prepare one or two calm, honest sentences for each, instead of being surprised by the question. Overlaps are worth checking too: they're often a typo that makes a CV look careless.`,
w:["Hope nobody notices the gap.","Convert months to numbers, sort, and scan for gaps, overlaps and short jobs.",["month number = year × 12 + month − 1","current job ends today","gap if next start − latest end − 1 > 3","overlap if ranges intersect","average length; short finished jobs"],"Comparing each job only with the previous one, which reports a false gap after an overlapping long job."]});

PX("zb23",{cons:["answer up to 2 000 characters"],hz:[
"A weakness answer is judged on four things: it's not a disguised strength, it shows action, it has measurable evidence, and it isn't a core skill for the role. Each can be checked with phrase lists on the lowercased answer.",
"Lowercase once. Humblebrag: any of the cliché phrases. No action: none of the action words. No evidence: no digit anywhere. Core skill: a core-skill word together with \"bad at\" or \"can't\". Collect the problems that apply.",
"Run the four checks in turn, appending each problem name, and return the sorted list."]});
PX("zb24",{cons:["up to 50 skills","hours_per_week ≥ 1"],hz:[
"Scheduling learning back to back is a running total: each skill starts in the week where its first hour falls and ends in the week where its last hour falls, <code>ceil(cumulative / hours_per_week)</code>.",
"Keep only skills you don't have and sort them by importance descending, then hours ascending (then name). Track the hours done so far: the start week is <code>done // hours_per_week + 1</code> before adding the skill's hours, and the end week uses the new total.",
"Sort the missing skills with key <code>(-importance, hours, name)</code>; loop with a running <code>done</code>; append (skill, start, end); return the plan."]});
}
