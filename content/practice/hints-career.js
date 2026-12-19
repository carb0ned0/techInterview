// Career lessons: each lesson's exercise (fill the blanks / fix the bug), new problems so every lesson has an
// easy, a medium and a hard one, and 3-level hints for the existing problems: what you need to know, how it
// connects to this problem, then the plan.
{
// ---------- career.resume ----------
P({id:"xj15",tp:"eng",c:"career.resume",t:"Write an impact bullet (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A strong résumé bullet is <i>action verb + what + how + measurable result</i>. <code>bullet(verb, what, how, result)</code> builds "Verb what by how, result." It refuses weak verbs and results without a number (<code>ValueError</code>). <code>too_long(b, limit)</code> is True when a bullet has more than <code>limit</code> words. Fill the blanks.`,
sig:"bullet(verb, what, how, result) / too_long(b, limit)",
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
st:R`WEAK = {"responsible", "worked", "helped", "assisted", "involved", "participated"}

def bullet(verb, what, how, result):
    if verb.lower() in ___:
        raise ValueError("start with a strong action verb")
    if not any(ch.isdigit() for ch in ___):
        raise ValueError("the result needs a number")
    return f"{verb.capitalize()} {what} by {how}, {___}."

def too_long(b, limit=30):
    return len(b.split()) > ___`,
T:[["bullet('cut', 'p95 API latency from 1.8 s to 380 ms', 'adding composite indexes and fixing N+1 queries', 'reducing checkout abandonment 6%')","'Cut p95 API latency from 1.8 s to 380 ms by adding composite indexes and fixing N+1 queries, reducing checkout abandonment 6%.'"],["err(bullet, 'Worked', 'on APIs', 'coding', 'saving 3 hours')","'ValueError'"],["err(bullet, 'built', 'a dashboard', 'using React', 'making managers happy')","'ValueError'"],["bullet('Automated', 'weekly reports', 'writing a Python job', 'saving the team 4 hours a week')","'Automated weekly reports by writing a Python job, saving the team 4 hours a week.'"],["[too_long('word ' * 30), too_long('word ' * 31), too_long('a b c', 2)]","[False, True, True]"]],
h:["The weak verbs are in a set.","The number must be in the result."],
hz:["An impact bullet starts with a strong verb and ends with a measurable result. Checking a word against a set is <code>word in SET</code>; checking for a number is <code>any(ch.isdigit() for ch in text)</code>.","The verb check uses the WEAK set; the number check looks at the result part; the final sentence ends with the result; the length check compares with the limit argument.","Blanks in order: <code>WEAK</code>, <code>result</code>, <code>result</code>, <code>limit</code>."],
sol:R`WEAK = {"responsible", "worked", "helped", "assisted", "involved", "participated"}

def bullet(verb, what, how, result):
    if verb.lower() in WEAK:
        raise ValueError("start with a strong action verb")
    if not any(ch.isdigit() for ch in result):
        raise ValueError("the result needs a number")
    return f"{verb.capitalize()} {what} by {how}, {result}."

def too_long(b, limit=30):
    return len(b.split()) > limit`,
why:`The template forces the parts recruiters look for: what you did, how, and what changed because of it. If you can't fill in the result with a number, find one (scale, time saved, before and after) before writing the bullet.`,
w:["List duties: \"Responsible for reports\".","Fill the template: strong verb, what, how, and a number in the result.",["reject weak verbs","require a digit in the result","Verb what by how, result.","keep it under about 30 words"],"Putting the number in the \"what\" part and leaving the result vague."]});

P({id:"nj22",tp:"eng",c:"career.resume",t:"Keyword match the way a tracking system might",d:"M",pr:2,
p:`Write <code>ats_match(resume, keywords, synonyms)</code>. <code>keywords</code> are the job's skills (lowercase); <code>synonyms</code> maps a keyword to other ways of writing it. A keyword matches if it or any synonym appears in the résumé as a whole word or phrase (case-insensitive; use <code>\\b</code> boundaries with <code>re.escape</code>). Return <code>(pct, missing, stuffed)</code>: the whole-number percentage of keywords matched (0 for no keywords), the sorted missing keywords, and the sorted keywords whose forms appear more than 4 times in total (keyword stuffing).`,
sig:"ats_match(resume, keywords, synonyms)",st:R`def ats_match(resume, keywords, synonyms):
    pass`,
cons:["résumé up to 2·10⁴ characters","up to 50 keywords"],
setup:R`SYN = {"kubernetes": ["k8s"], "postgresql": ["postgres"], "javascript": ["js"]}
CV = "Built Python services on K8s with Postgres. Wrote JavaScript tooling. Python, Python, Python, Python!"`,
T:[["ats_match(CV, ['python', 'kubernetes', 'postgresql', 'kafka'], SYN)","(75, ['kafka'], ['python'])"],["ats_match(CV, [], SYN)","(0, [], [])"],["ats_match('I like javas and jsx.', ['javascript'], SYN)","(0, ['javascript'], [])"],["ats_match(CV, ['javascript', 'postgresql'], SYN)","(100, [], [])"]],
h:["re.findall(r'\\b' + re.escape(form) + r'\\b', text, re.I) counts whole-word matches."],
hz:["Whole-word matching uses <code>\\b</code> boundaries, so \"js\" doesn't match inside \"jsx\". <code>re.escape</code> protects forms that contain symbols such as \"c++\". Synonyms mean each keyword has several forms; count matches across all of them.","For each keyword, build its list of forms (itself plus synonyms), count whole-word matches of each with <code>re.findall</code>, and add them up. A count of 0 means missing; more than 4 means stuffed. The percentage is matched keywords over all keywords.","Loop over keywords; total = sum of <code>len(re.findall(pattern, resume, re.I))</code> over forms; collect missing and stuffed; return the rounded percentage (with a zero guard) and the two sorted lists."],
sol:R`import re

def ats_match(resume, keywords, synonyms):
    missing, stuffed, matched = [], [], 0
    for k in keywords:
        forms = [k] + synonyms.get(k, [])
        n = sum(len(re.findall(r"\b" + re.escape(f) + r"\b", resume, re.I)) for f in forms)
        if n == 0:
            missing.append(k)
        else:
            matched += 1
        if n > 4:
            stuffed.append(k)
    pct = round(100 * matched / len(keywords)) if keywords else 0
    return pct, sorted(missing), sorted(stuffed)`,
why:`Tracking systems and recruiters search for the job's terms, often in more than one spelling. Covering the real keywords helps; repeating them unnaturally looks like stuffing to a human reader.`,
w:["Paste the whole job description into the résumé.","Count whole-word matches of each keyword and its synonyms; report coverage, gaps and over-use.",["forms = keyword + synonyms","whole-word, case-insensitive counts","0 → missing; > 4 → stuffed","percentage with a zero guard"],"Substring matching, so \"js\" matches \"jsx\" and \"java\" matches \"javascript\"."]});

P({id:"nj23",tp:"eng",c:"career.resume",t:"Fit the résumé on one page",d:"H",pr:2,
p:`<code>roles</code> is a list of <code>(role, bullets)</code>, newest first, where bullets is a list of <code>(text, relevance)</code>. Each role takes 1 line for its heading, and each bullet takes 1 line (2 lines if it has more than 15 words). Write <code>one_page(roles, max_lines)</code>: every role keeps its most relevant bullet (earliest on ties); raise <code>ValueError</code> if even that doesn't fit. Then go through the remaining bullets from most to least relevant (ties: newer role first, then earlier bullet) and add each one that still fits, skipping those that don't. Return <code>[(role, [kept bullet texts in their original order])]</code>.`,
sig:"one_page(roles, max_lines)",st:R`def one_page(roles, max_lines):
    pass`,
cons:["up to 10 roles with up to 10 bullets each","1 ≤ max_lines ≤ 100"],
setup:R`LONG = "Led the migration of twelve services from a shared database to per-service schemas with zero downtime overall"
ROLES = [("Ledgerly", [("Cut API latency 45% with caching", 5), (LONG, 4), ("Mentored 2 new hires", 2)]),
         ("ShopCo", [("Built search used by 1M users", 4), ("Fixed 30 bugs", 1)])]
def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
T:[["one_page(ROLES, 6)","[('Ledgerly', ['Cut API latency 45% with caching', 'Led the migration of twelve services from a shared database to per-service schemas with zero downtime overall']), ('ShopCo', ['Built search used by 1M users'])]"],["one_page(ROLES, 8)","[('Ledgerly', ['Cut API latency 45% with caching', 'Led the migration of twelve services from a shared database to per-service schemas with zero downtime overall', 'Mentored 2 new hires']), ('ShopCo', ['Built search used by 1M users', 'Fixed 30 bugs'])]"],["one_page(ROLES, 20)","[('Ledgerly', ['Cut API latency 45% with caching', 'Led the migration of twelve services from a shared database to per-service schemas with zero downtime overall', 'Mentored 2 new hires']), ('ShopCo', ['Built search used by 1M users', 'Fixed 30 bugs'])]"],["err(one_page, ROLES, 3)","'ValueError'"],["one_page(ROLES, 5)","[('Ledgerly', ['Cut API latency 45% with caching', 'Mentored 2 new hires']), ('ShopCo', ['Built search used by 1M users'])]"]],
h:["Work out each bullet's cost in lines first."],
hz:["This is a budget with a guaranteed minimum: first reserve what's mandatory (headings and each role's best bullet), then spend what's left greedily by relevance. Each bullet's cost is 1 or 2 lines depending on its length.","Compute the mandatory lines: one per heading plus each role's best bullet. If that's over the budget, raise. Then sort the other bullets by <code>(-relevance, role index, bullet index)</code> and add each one whose cost still fits. Keep the chosen bullets as (role index, bullet index) pairs so you can print them in their original order.","Pick each role's best bullet with <code>min(range(n), key=lambda j: (-rel, j))</code>; compute used lines; raise if over; sort the rest; add when <code>used + cost ≤ max_lines</code>; build the output by role, keeping bullets whose index was chosen, in index order."],
sol:R`def one_page(roles, max_lines):
    def cost(text):
        return 2 if len(text.split()) > 15 else 1

    chosen, used = set(), 0
    for i, (role, bullets) in enumerate(roles):
        used += 1
        if bullets:
            j = min(range(len(bullets)), key=lambda j: (-bullets[j][1], j))
            chosen.add((i, j))
            used += cost(bullets[j][0])
    if used > max_lines:
        raise ValueError("doesn't fit even with one bullet per role")
    rest = sorted(((i, j) for i, (_, bs) in enumerate(roles) for j in range(len(bs)) if (i, j) not in chosen),
                  key=lambda ij: (-roles[ij[0]][1][ij[1]][1], ij[0], ij[1]))
    for i, j in rest:
        c = cost(roles[i][1][j][0])
        if used + c <= max_lines:
            chosen.add((i, j))
            used += c
    return [(role, [b[0] for j, b in enumerate(bs) if (i, j) in chosen]) for i, (role, bs) in enumerate(roles)]`,
why:`Cutting a résumé to one page is a prioritisation problem: every role should still show something, and the remaining space goes to the most relevant work for this job. Long bullets cost more space, which is a good reason to tighten them.`,
w:["Delete the oldest job's bullets until it fits.","Reserve a heading and the best bullet for each role, then fill the rest by relevance.",["cost 1 or 2 lines","mandatory lines first; raise if over","sort the rest by relevance, newer role first","add while it fits, skipping what doesn't","print in original order"],"Stopping at the first bullet that doesn't fit, when a shorter, less relevant one would still fit."]});

PX("en48",{cons:["up to 100 bullets"],hz:[
"Linting means checking each item against simple rules and collecting the problems. Here the rules are: weak first word, no digit, over 30 words, and first-person words. Splitting on spaces and stripping punctuation gives clean words.",
"For each bullet, split into words, make a lowercase version with punctuation stripped, then test the first word against the weak set, test for any digit, count words, and look for I, my or me. Only bullets with at least one issue go into the result, with their index.",
"Loop with <code>enumerate</code>; build the issues list in the rule order; append <code>(i, issues)</code> when it's not empty; return the list."]});

// ---------- career.projects ----------
P({id:"xj16",tp:"eng",c:"career.projects",t:"Is the project ready to show? (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>readiness(project)</code> scores a portfolio project: 2 points each for being deployed, having CI, having <b>at least</b> 10 tests, having at least 5 users, and a README with <b>all</b> of the sections why, architecture, run and decisions (section names in any case). Missing keys count as False or 0. It returns <code>(score, todo)</code> where todo lists the missing items in this order: "deploy it", "add CI", "write tests", "find users", "finish README". There are <b>three bugs</b>.`,
sig:"readiness(project)",
setup:R`P1 = {"deployed": True, "ci": True, "tests": 10, "users": 30, "readme_sections": ["Why", "Architecture", "Run", "Decisions"]}
P2 = {"deployed": False, "tests": 3, "readme_sections": ["why"]}
P3 = {"deployed": True, "ci": True, "tests": 25, "users": 2, "readme_sections": ["why", "run"]}`,
st:R`README_NEEDS = ("why", "architecture", "run", "decisions")

def readiness(project):
    todo = []
    if not project.get("deployed"):
        todo.append("deploy it")
    if not project.get("ci"):
        todo.append("add CI")
    if project.get("tests", 0) <= 10:
        todo.append("write tests")
    if project.get("users", 0) < 5:
        todo.append("find users")
    sections = set(project.get("readme_sections", []))
    if not any(n in sections for n in README_NEEDS):
        todo.append("finish README")
    return 2 * (5 - len(todo)), todo`,
T:[["readiness(P1)","(10, [])"],["readiness(P2)","(0, ['deploy it', 'add CI', 'write tests', 'find users', 'finish README'])"],["readiness(P3)","(6, ['find users', 'finish README'])"],["readiness({})[0]","0"]],
h:["\"At least 10\" means 10 is enough.","Section names can be in any case.","The README needs every section."],
hz:["\"At least 10 tests\" fails only below 10, so the comparison is <code>&lt; 10</code>. Case-insensitive matching means lowercasing the section names before comparing. \"All of the sections\" is <code>all(...)</code>, not <code>any(...)</code>.","P1 has exactly 10 tests but is told to write more. Its README sections are capitalised, so none match the lowercase names. And P3's README has only two of the four sections, but <code>any</code> accepts it.","Use <code>&lt; 10</code>, build <code>sections = {s.lower() for s in ...}</code>, and use <code>all(n in sections for n in README_NEEDS)</code>."],
sol:R`README_NEEDS = ("why", "architecture", "run", "decisions")

def readiness(project):
    todo = []
    if not project.get("deployed"):
        todo.append("deploy it")
    if not project.get("ci"):
        todo.append("add CI")
    if project.get("tests", 0) < 10:
        todo.append("write tests")
    if project.get("users", 0) < 5:
        todo.append("find users")
    sections = {s.lower() for s in project.get("readme_sections", [])}
    if not all(n in sections for n in README_NEEDS):
        todo.append("finish README")
    return 2 * (5 - len(todo)), todo`,
why:`A project that impresses is deployed, tested, used and explained. A checklist like this turns "is it ready?" into a short to-do list before you put the link on your résumé.`,
w:["Put the repository link on the résumé as soon as the code runs.","Check deployment, CI, tests, users and README sections, and list what's missing.",["missing keys count as no","at least 10 tests","at least 5 users","README needs all four sections, any case","score = 2 per item done"],"Using any() for a checklist that needs every item."]});

P({id:"nj24",tp:"eng",c:"career.projects",t:"Plan the MVP in weekly milestones",d:"M",pr:2,
p:`Write <code>milestones(features, days_per_week)</code>. <code>features</code> are <code>(name, days, must_have)</code>. Order them must-haves first, then nice-to-haves, each group in input order. Fill weeks in that order: a feature goes into the current week if it fits in the days left, otherwise it starts the next week (features are never split). A feature longer than <code>days_per_week</code> raises <code>ValueError</code>. Return <code>(weeks, mvp_week)</code>: weeks is a list of lists of names, and mvp_week is the 1-based week in which the last must-have is scheduled (0 if there are none).`,
sig:"milestones(features, days_per_week)",st:R`def milestones(features, days_per_week):
    pass`,
cons:["up to 200 features","1 ≤ days ≤ days_per_week ≤ 7 for a valid plan"],
setup:R`F = [("auth", 2, True), ("dark mode", 1, False), ("short links", 2, True),
     ("analytics", 3, False), ("rate limit", 1, True), ("custom domains", 2, False)]
def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
T:[["milestones(F, 3)","([['auth'], ['short links', 'rate limit'], ['dark mode'], ['analytics'], ['custom domains']], 2)"],["milestones(F, 5)","([['auth', 'short links', 'rate limit'], ['dark mode', 'analytics'], ['custom domains']], 1)"],["milestones([], 5)","([], 0)"],["err(milestones, [('huge', 9, True)], 5)","'ValueError'"],["milestones([('blog', 1, False)], 2)","([['blog']], 0)"]],
h:["sorted(features, key=lambda f: not f[2]) puts must-haves first and keeps input order."],
hz:["Must-haves first, keeping input order, is a stable sort on <code>not must_have</code>. Filling weeks one after another without going back is \"next fit\": keep the days left in the current week and open a new week when a feature doesn't fit.","Validate each feature's length first. Walk the ordered features; if the current week has room, add it there; otherwise open a new week. Record the week number every time you place a must-have; the last one recorded is the MVP week.","Sort; start <code>weeks = []</code> and <code>left = 0</code>; for each feature, raise if too long, open a week when <code>days &gt; left</code>, append, subtract, and update mvp_week for must-haves; return both."],
sol:R`def milestones(features, days_per_week):
    weeks, left, mvp = [], 0, 0
    for name, days, must in sorted(features, key=lambda f: not f[2]):
        if days > days_per_week:
            raise ValueError("split " + name + " into smaller pieces")
        if days > left:
            weeks.append([])
            left = days_per_week
        weeks[-1].append(name)
        left -= days
        if must:
            mvp = len(weeks)
    return weeks, mvp`,
why:`Side projects die from scope. Scheduling must-haves first tells you when the MVP can ship, and makes it obvious which nice-to-haves to postpone.`,
w:["Build features in the order you thought of them.","Put must-haves first and fill weeks in order, so the MVP date is visible.",["stable sort: must-haves first","reject features longer than a week","open a new week when it doesn't fit","record the week of each must-have"],"Splitting a feature across weeks, which hides how long it really takes."]});

P({id:"nj25",tp:"eng",c:"career.projects",t:"Add a rate limiter to your API project",d:"H",pr:2,
p:`"A rate-limited API" is a classic backend portfolio project. Implement a <b>token bucket</b> per user: each user's bucket starts full with <code>capacity</code> tokens and refills continuously at <code>rate</code> tokens per second, never above capacity. A request is allowed if the bucket has at least 1 token, which it then uses. Write <code>rate_limit(requests, rate, capacity)</code> where <code>requests</code> is a list of <code>(time_in_seconds, user)</code> in non-decreasing time, returning a list of booleans (allowed or not).`,
sig:"rate_limit(requests, rate, capacity)",st:R`def rate_limit(requests, rate, capacity):
    pass`,
cons:["up to 10⁵ requests","0 < rate ≤ 1 000","1 ≤ capacity ≤ 1 000"],
T:[["rate_limit([(0, 'a'), (0, 'a'), (0, 'a'), (1, 'a'), (1, 'b'), (3, 'a'), (3, 'a'), (3, 'a')], 1, 2)","[True, True, False, True, True, True, True, False]"],["rate_limit([(0, 'u'), (0, 'u'), (1, 'u'), (2, 'u'), (4, 'u')], 0.5, 1)","[True, False, False, True, True]"],["rate_limit([], 1, 1)","[]"],["rate_limit([(0, 'x')] * 5, 10, 3)","[True, True, True, False, False]"]],
h:["Store (tokens, last_time) per user and refill lazily when a request arrives."],
hz:["A token bucket allows short bursts (up to capacity) but limits the average rate. You don't need a timer: when a request arrives, add <code>(now − last) × rate</code> tokens, capped at capacity, then decide.","Keep a dict user → (tokens, last_time), starting at (capacity, first request time). On each request: refill based on the elapsed time, update last_time, and allow the request if tokens ≥ 1 (subtracting 1), otherwise deny. Different users never affect each other.","For each (t, user): get or create the state; <code>tokens = min(capacity, tokens + (t − last) × rate)</code>; append <code>tokens &gt;= 1</code>; subtract 1 when allowed; store (tokens, t)."],
sol:R`def rate_limit(requests, rate, capacity):
    state, out = {}, []
    for t, user in requests:
        tokens, last = state.get(user, (capacity, t))
        tokens = min(capacity, tokens + (t - last) * rate)
        ok = tokens >= 1
        if ok:
            tokens -= 1
        out.append(ok)
        state[user] = (tokens, t)
    return out`,
why:`A rate limiter is small enough to finish and deep enough to discuss: burst versus average rate, per-user state, what happens with many servers (a shared store such as Redis), and how to tell clients to retry. That's exactly the kind of depth that turns a side project into interview material.`,
w:["Count requests per second in a fixed window and reset every second.","Refill each user's bucket lazily from the elapsed time, then spend a token.",["state per user: tokens, last time","refill = elapsed × rate, capped","allow if ≥ 1 token","spend one token when allowed"],"Resetting the bucket to full on every new second, which allows double bursts at window edges."]});

PX("zb25",{cons:["README up to 10⁵ characters"],hz:[
"A README checklist is a set of independent text tests: headings are lines starting with \"#\", an image is <code>![</code>, a link is http:// or https://. Case-insensitive tests lowercase the text first.",
"Split into lines and collect the lowercased heading lines. The title needs a line starting with \"# \"; install and usage look only at headings; screenshot, tests, license and demo link look anywhere in the text.",
"Run each test, append the name of each missing item, and return the sorted list."]});
PX("zb26",{cons:["up to 100 ideas"],hz:[
"Scoring ideas with a formula, then sorting: set intersection counts covered skills, a boolean adds a bonus, and integer division turns weeks into a penalty per four weeks.",
"For each idea compute <code>2 × |skills ∩ target| + (3 if deployed else 0) − weeks // 4</code>. Sort the (name, score) pairs by score descending, then name.",
"Build the list of pairs and return <code>sorted(out, key=lambda x: (-x[1], x[0]))</code>."]});

// ---------- career.network ----------
P({id:"xj17",tp:"eng",c:"career.network",t:"A referral request that's easy to say yes to (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>referral_ask(name, role, link, fit_lines, ask)</code> builds the message: a greeting by name, the role and its link, one or two lines on why you fit (more or fewer raise <code>ValueError</code>), the ask, and an easy out ("No worries at all if not."). <code>word_count_ok(msg, limit)</code> checks the message is at most <code>limit</code> words. Fill the blanks.`,
sig:"referral_ask(name, role, link, fit_lines, ask) / word_count_ok(msg, limit)",
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError:
        return "ValueError"
    return "no error"`,
st:R`def referral_ask(name, role, link, fit_lines, ask="Would you be comfortable referring me?"):
    if not 1 <= len(fit_lines) <= ___:
        raise ValueError("one or two lines on why you fit")
    parts = [f"Hi {___}!", f"I saw the {role} role ({link})."]
    parts += fit_lines
    parts.append(___)
    parts.append("No worries at all if not.")
    return " ".join(parts)

def word_count_ok(msg, limit=120):
    return len(msg.split()) <= ___`,
T:[["referral_ask('Asha', 'backend engineer', 'https://example.com/jobs/42', [\"I've owned our reconciliation service for two years.\"])","\"Hi Asha! I saw the backend engineer role (https://example.com/jobs/42). I've owned our reconciliation service for two years. Would you be comfortable referring me? No worries at all if not.\""],["err(referral_ask, 'A', 'r', 'l', ['1', '2', '3'])","'ValueError'"],["err(referral_ask, 'A', 'r', 'l', [])","'ValueError'"],["referral_ask('Bo', 'SRE', 'link', ['a.', 'b.'], 'Could we chat for 15 minutes?').endswith('a. b. Could we chat for 15 minutes? No worries at all if not.')","True"],["[word_count_ok('word ' * 120), word_count_ok('word ' * 121), word_count_ok('a b c', 2)]","[True, False, False]"]],
h:["One or two lines.","The ask comes before the easy out."],
hz:["An easy-to-answer ask is short and specific: who you are writing to, which job (with a link), why you fit in one or two lines, the question, and a way to say no comfortably.","The fit check allows at most two lines; the greeting uses the person's name; the ask argument goes after the fit lines and before the easy out; the word check compares with the limit.","Blanks in order: 2, <code>name</code>, <code>ask</code>, <code>limit</code>."],
sol:R`def referral_ask(name, role, link, fit_lines, ask="Would you be comfortable referring me?"):
    if not 1 <= len(fit_lines) <= 2:
        raise ValueError("one or two lines on why you fit")
    parts = [f"Hi {name}!", f"I saw the {role} role ({link})."]
    parts += fit_lines
    parts.append(ask)
    parts.append("No worries at all if not.")
    return " ".join(parts)

def word_count_ok(msg, limit=120):
    return len(msg.split()) <= limit`,
why:`The person referring you is doing you a favour. Giving them the link, a short reason you fit and an easy way to decline means they can say yes in a minute, or no without awkwardness.`,
w:["Send \"Can you refer me?\" with nothing else.","Greet by name, link the role, give one or two lines of fit, ask, and offer an easy out.",["limit fit lines to two","greeting with the name","role and link","the ask, then the easy out","keep it under about 120 words"],"Writing a long life story; the referrer only needs enough to forward it."]});

P({id:"nj26",tp:"eng",c:"career.network",t:"Who to ask first at a company",d:"M",pr:2,
p:`Write <code>best_contacts(contacts, company, today)</code>. Each contact is a dict with "name", "company", "past" (list of former companies), "strength" ("close", "warm" or "cold") and "last" (ISO date of your last contact). Score: 5 if they work at the company now, else 3 if they worked there before, else they're left out. Add 3 for close, 2 for warm, 0 for cold, and 1 more if you were in touch within the last 180 days (inclusive). Return <code>[(name, score)]</code> sorted by score descending, then name.`,
sig:"best_contacts(contacts, company, today)",st:R`def best_contacts(contacts, company, today):
    pass`,
cons:["up to 10⁴ contacts"],
setup:R`C = [{"name": "Ana", "company": "Ledgerly", "past": [], "strength": "warm", "last": "2024-05-01"},
     {"name": "Bo", "company": "ShopCo", "past": ["Ledgerly"], "strength": "close", "last": "2023-01-10"},
     {"name": "Cy", "company": "Ledgerly", "past": [], "strength": "cold", "last": "2022-02-02"},
     {"name": "Dee", "company": "DataInc", "past": [], "strength": "close", "last": "2024-06-01"}]`,
T:[["best_contacts(C, 'Ledgerly', '2024-06-30')","[('Ana', 8), ('Bo', 6), ('Cy', 5)]"],["best_contacts(C, 'Nowhere', '2024-06-30')","[]"],["best_contacts(C, 'DataInc', '2024-06-30')","[('Dee', 9)]"]],
h:["date.fromisoformat and subtraction give the days since last contact."],
hz:["Ranking by a points formula: a base score for the connection to the company, a bonus for relationship strength, and a bonus for recency. Contacts with no connection to the company are filtered out before scoring.","Compute the base: 5 for current, 3 for former, otherwise skip. Add the strength bonus from a dict and 1 if <code>(today − last).days ≤ 180</code>. Then sort by <code>(-score, name)</code>.","Parse today once; loop over contacts; skip when base is 0; append (name, score); return the sorted list."],
sol:R`from datetime import date

BONUS = {"close": 3, "warm": 2, "cold": 0}

def best_contacts(contacts, company, today):
    t = date.fromisoformat(today)
    out = []
    for c in contacts:
        base = 5 if c["company"] == company else 3 if company in c["past"] else 0
        if not base:
            continue
        score = base + BONUS[c["strength"]] + ((t - date.fromisoformat(c["last"])).days <= 180)
        out.append((c["name"], score))
    return sorted(out, key=lambda x: (-x[1], x[0]))`,
why:`A warm contact who works there now is the best person to ask; a close friend who used to work there is a great second. Recency matters too: someone you spoke to last month is much easier to ask than someone you haven't contacted in years.`,
w:["Message everyone you've ever met at the company.","Score contacts by connection, closeness and recency, then start at the top.",["base: current 5, former 3, else skip","strength bonus","recency bonus within 180 days","sort by score, then name"],"Forgetting to skip contacts with no link to the company, so everyone appears in the list."]});

P({id:"nj27",tp:"eng",c:"career.network",t:"The shortest chain of introductions",d:"H",pr:2,
p:`<code>knows</code> lists who knows whom (knowing is mutual, and each pair may be listed only once); <code>works_at</code> maps people to their company. Write <code>intro_path(knows, works_at, me, company)</code> returning the shortest chain of people from <code>me</code> to someone who works at <code>company</code>, as a list of names starting with <code>me</code>. If several chains are equally short, return the one that comes first alphabetically when the lists are compared. Return <code>[me]</code> if you work there yourself and <code>None</code> if nobody there is reachable.`,
sig:"intro_path(knows, works_at, me, company)",st:R`def intro_path(knows, works_at, me, company):
    pass`,
cons:["up to 10⁴ people"],
setup:R`K = {"me": ["ana", "bo"], "ana": ["cy"], "bo": ["cy", "dee"], "cy": ["eli"], "dee": ["fay"]}
W = {"me": "ShopCo", "ana": "DataInc", "bo": "DataInc", "cy": "Agency", "dee": "Startup",
     "eli": "Ledgerly", "fay": "Ledgerly"}`,
T:[["intro_path(K, W, 'me', 'Ledgerly')","['me', 'ana', 'cy', 'eli']"],["intro_path(K, W, 'me', 'DataInc')","['me', 'ana']"],["intro_path(K, W, 'me', 'ShopCo')","['me']"],["intro_path(K, W, 'me', 'Nowhere')","None"],["intro_path(K, W, 'eli', 'Startup')","['eli', 'cy', 'bo', 'dee']"]],
h:["Breadth-first search finds shortest paths; build the mutual graph first."],
hz:["Shortest chains in an unweighted graph come from breadth-first search. Because knowing is mutual, add each listed pair in both directions. To break ties alphabetically, visit neighbours in sorted order and compare candidate paths at the first level where the company appears.","BFS level by level from me, keeping the path to each discovered person (the first discovery, with sorted neighbours, is the alphabetically smallest shortest path). When a level contains people from the company, return the smallest of their paths.","Build an adjacency dict of sets; if I work there, return [me]; frontier = [[me]]; repeat: build the next frontier by extending each path with unseen neighbours in sorted order; collect paths ending at the company; return min of them if any; stop with None when the frontier is empty."],
sol:R`def intro_path(knows, works_at, me, company):
    adj = {}
    for a, people in knows.items():
        for b in people:
            adj.setdefault(a, set()).add(b)
            adj.setdefault(b, set()).add(a)
    if works_at.get(me) == company:
        return [me]
    seen, frontier = {me}, [[me]]
    while frontier:
        nxt = []
        for path in frontier:
            for p in sorted(adj.get(path[-1], ())):
                if p not in seen:
                    seen.add(p)
                    nxt.append(path + [p])
        hits = [p for p in nxt if works_at.get(p[-1]) == company]
        if hits:
            return min(hits)
        frontier = nxt
    return None`,
why:`A warm introduction through someone you know beats a cold message. Thinking of your network as a graph makes it obvious who to ask for an introduction, and why keeping in touch with people widens every future search.`,
w:["Message strangers at the company directly.","Search your network breadth-first for the shortest chain of people who know each other.",["make knowing mutual","BFS level by level","sorted neighbours for alphabetical ties","stop at the first level with the company","None when nobody is reachable"],"Building the graph one way only, so a friendship listed under the other person is missed."]});

PX("zb27",{cons:["up to 10⁴ contacts"],hz:[
"Follow-up scheduling is date arithmetic: the next contact date is the last contact plus a gap that depends on relationship strength. <code>date.fromisoformat</code> parses ISO dates, and <code>timedelta(days=n)</code> adds days.",
"For each contact compute the due date; it's due if that date is on or before today, and the days overdue are today minus the due date. Sort the due ones by most overdue first, then name.",
"Parse today; loop; append <code>(name, (today − due).days)</code> when <code>due ≤ today</code>; return <code>sorted(out, key=lambda x: (-x[1], x[0]))</code>."]});
PX("zb28",{cons:["message up to 5 000 characters"],hz:[
"Each problem with a cold message is a separate text test on the message or its lowercase version: word count, personal details, a question mark, a big ask without a small one, and attachments.",
"Lowercase once. \"Not personal\" needs neither the name nor the company. \"Big ask\" applies when the message asks for a referral or job and doesn't also offer a short call or chat. Collect every problem that applies.",
"Run the five checks in turn, appending each problem name, and return the sorted list."]});

// ---------- career.levels ----------
P({id:"xj18",tp:"eng",c:"career.levels",t:"Self-assessment against the next level (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>assess(ratings, need)</code> takes self-ratings (1–5) against the next level's criteria and returns <code>(average, gaps, ready)</code>: the average rounded to 1 decimal, the sorted criteria rated <b>below</b> <code>need</code>, and ready = average ≥ need with at most one gap. <code>focus(ratings, k)</code> returns the k weakest criteria, weakest first, ties alphabetical. There are <b>three bugs</b>.`,
sig:"assess(ratings, need) / focus(ratings, k)",
setup:R`R = {"owns a system": 3, "ambiguity": 2, "design docs": 4, "mentoring": 1, "influence": 3}`,
st:R`def assess(ratings, need=3):
    avg = round(sum(ratings.values()) // len(ratings), 1)
    gaps = sorted(c for c, r in ratings.items() if r <= need)
    ready = avg >= need and len(gaps) <= 1
    return avg, gaps, ready

def focus(ratings, k=2):
    return [c for c, r in sorted(ratings.items(), key=lambda x: (-x[1], x[0]))][:k]`,
T:[["assess(R)","(2.6, ['ambiguity', 'mentoring'], False)"],["assess({'a': 4, 'b': 3, 'c': 2})","(3.0, ['c'], True)"],["focus(R)","['mentoring', 'ambiguity']"],["focus(R, 3)","['mentoring', 'ambiguity', 'influence']"]],
h:["// throws away the decimals before round can keep one.","Below need means strictly less.","Weakest first means lowest rating first."],
hz:["Floor division <code>//</code> drops the fraction, so rounding to one decimal afterwards keeps nothing. \"Below\" is strictly less than. Sorting lowest first uses the rating itself as the key, not its negative.","The average of R is 13/5 = 2.6, but floor division gives 2. A rating of exactly 3 meets the bar, yet <code>&lt;=</code> counts it as a gap. <code>focus</code> sorts by negative rating, so it returns the strongest criteria.","Use <code>/</code>, <code>r &lt; need</code>, and the key <code>(x[1], x[0])</code>."],
sol:R`def assess(ratings, need=3):
    avg = round(sum(ratings.values()) / len(ratings), 1)
    gaps = sorted(c for c, r in ratings.items() if r < need)
    ready = avg >= need and len(gaps) <= 1
    return avg, gaps, ready

def focus(ratings, k=2):
    return [c for c, r in sorted(ratings.items(), key=lambda x: (x[1], x[0]))][:k]`,
why:`Comparing yourself honestly with the next level's written expectations shows where to grow. Picking the one or two weakest areas to work on with your manager is far more effective than trying to improve everything at once.`,
w:["Ask for a promotion because you've been here long enough.","Rate yourself against the ladder, find the gaps, and pick the weakest to work on.",["true division for the average","gaps strictly below the bar","ready: average meets the bar, at most one gap","weakest first, alphabetical ties"],"Sorting by the negative rating, which picks your strengths instead of your gaps."]});

P({id:"nj28",tp:"eng",c:"career.levels",t:"Turn your work log into a brag document",d:"H",pr:2,
p:`Your work log has lines like <code>2024-03-12 [impact] Shipped search filters (+12% conversion)</code>: a date, a category in square brackets, then text. Write <code>brag_summary(lines)</code> returning a dict with: "per_quarter" — a dict from quarter ("2024-Q1") to a dict of category → count; "quiet" — the quarters from the first to the last quarter in the log (inclusive, in order) that have no "impact" entry; "top" — up to 3 <code>(text, pct)</code> pairs for entries containing a percentage, by absolute percentage descending (ties: earlier line first), where text is everything after the category and pct is a float; "skipped" — the number of lines that don't match the format.`,
sig:"brag_summary(lines)",st:R`def brag_summary(lines):
    pass`,
cons:["up to 10⁴ lines"],
setup:R`LOG = ["2024-01-15 [impact] Shipped search filters (+12% conversion)",
       "2024-02-02 [mentoring] Onboarded two new hires",
       "2024-02-20 [impact] Cut p95 latency 40%",
       "not a log line",
       "2024-07-01 [design] Wrote the caching design doc",
       "2024-08-09 [impact] Reduced cloud cost by 8.5%",
       "2024-11-30 [mentoring] Ran a testing workshop for 12 people"]`,
T:[["brag_summary(LOG)","{'per_quarter': {'2024-Q1': {'impact': 2, 'mentoring': 1}, '2024-Q3': {'design': 1, 'impact': 1}, '2024-Q4': {'mentoring': 1}}, 'quiet': ['2024-Q2', '2024-Q4'], 'top': [('Cut p95 latency 40%', 40.0), ('Shipped search filters (+12% conversion)', 12.0), ('Reduced cloud cost by 8.5%', 8.5)], 'skipped': 1}"],["brag_summary([])","{'per_quarter': {}, 'quiet': [], 'top': [], 'skipped': 0}"],["brag_summary(['2024-05-05 [impact] Fixed -20% drop'])['top']","[('Fixed -20% drop', 20.0)]"]],
h:["A regex for the line, and (month − 1) // 3 + 1 for the quarter."],
hz:["Parse each line with a regular expression such as <code>^(\\d{4})-(\\d{2})-\\d{2} \\[([^\\]]+)\\] (.+)$</code>. The quarter of month m is <code>(m − 1) // 3 + 1</code>. Listing every quarter between two quarters is easiest with a single number per quarter (year × 4 + quarter − 1).","Group counts in a dict of dicts. Remember the smallest and largest quarter numbers seen, then walk from one to the other and keep those without an impact count. For the top list, search each entry's text for a number followed by % and sort by <code>(-abs(pct), line order)</code>.","Loop with an index; skip and count non-matching lines; update per_quarter and the quarter range; collect (index, text, pct) when a percentage is found; build quiet by walking the range; sort and cut the top list to 3; return the dict."],
sol:R`import re

LINE = re.compile(r"^(\d{4})-(\d{2})-\d{2} \[([^\]]+)\] (.+)$")
PCT = re.compile(r"([+-]?\d+(?:\.\d+)?)%")

def brag_summary(lines):
    per, found, skipped, qs = {}, [], 0, []
    for i, line in enumerate(lines):
        m = LINE.match(line)
        if not m:
            skipped += 1
            continue
        y, mo, cat, text = int(m.group(1)), int(m.group(2)), m.group(3), m.group(4)
        q = (mo - 1) // 3 + 1
        key = f"{y}-Q{q}"
        per.setdefault(key, {})
        per[key][cat] = per[key].get(cat, 0) + 1
        qs.append(y * 4 + q - 1)
        p = PCT.search(text)
        if p:
            found.append((i, text, abs(float(p.group(1)))))
    quiet = []
    if qs:
        for n in range(min(qs), max(qs) + 1):
            key = f"{n // 4}-Q{n % 4 + 1}"
            if per.get(key, {}).get("impact", 0) == 0:
                quiet.append(key)
    top = [(t, p) for i, t, p in sorted(found, key=lambda x: (-x[2], x[0]))[:3]]
    return {"per_quarter": per, "quiet": quiet, "top": top, "skipped": skipped}`,
why:`Promotion cases are built from evidence, and evidence is easy to forget. A log you can summarise by quarter shows your strongest results and also the quarters with no visible impact, which is worth discussing with your manager early.`,
w:["Try to remember a year of work the night before the review.","Parse a running log, group it by quarter and category, and pull out the measurable results.",["regex per line; count skipped","quarter = (month − 1) // 3 + 1","per-quarter category counts","quiet quarters across the whole range","top results by absolute percentage"],"Only listing quarters that have entries, so a completely empty quarter never shows up as quiet."]});

PX("zb29",{cons:["counts are non-negative","up to 1 000 evidence items"],hz:[
"Each scope maps to a level number. \"At least 2 pieces of evidence at that level or above\" is a cumulative count: higher-scope work also counts as evidence for lower levels.",
"Try levels from the highest down; for each, add up the counts of all evidence whose scope level is at least that level. The first level with a total of 2 or more is the answer; if none qualifies, it's insufficient.",
"Loop <code>for L in range(5, 0, -1)</code>, compute <code>sum(c for s, c in evidence if LV[s] &gt;= L)</code>, return (L, NAMES[L]) when it's ≥ 2, and (0, \"insufficient\") after the loop."]});
PX("zb30",{cons:["up to 200 items"],hz:[
"A promotion packet needs enough evidence per competency and impact numbers for each item. Counting per competency is a dict tally initialised with every competency at 0.",
"Loop over items and add 1 to each competency the item shows (ignore unknown ones). Gaps are competencies with fewer than <code>need</code> items; weak items are those whose impact is None.",
"Initialise counts, tally, then return the sorted gaps and the sorted titles with no impact number."]});

// ---------- career.learning ----------
P({id:"xj19",tp:"eng",c:"career.learning",t:"Space it and mix it (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>schedule(start, topic)</code> returns <code>(date, topic)</code> review pairs at 1, 3, 7, 16 and 35 days after the first study. <code>due_on(plan, day)</code> lists the topics due on a date, sorted. <code>interleave(*lists)</code> mixes problem lists by taking one item from each list in turn until all are used. Fill the blanks.`,
sig:"schedule(start, topic) / due_on(plan, day) / interleave(*lists)",
st:R`from datetime import date, timedelta

INTERVALS = [1, 3, 7, 16, 35]

def schedule(start, topic):
    return [(start + timedelta(days=___), topic) for d in INTERVALS]

def due_on(plan, day):
    return sorted(t for d, t in plan if d == ___)

def interleave(*lists):
    out, i = [], 0
    while any(i < len(l) for l in lists):
        for l in lists:
            if i < len(___):
                out.append(l[i])
        i += ___
    return out`,
T:[["schedule(date(2026, 1, 5), 'bfs')[:2]","[(date(2026, 1, 6), 'bfs'), (date(2026, 1, 8), 'bfs')]"],["due_on(schedule(date(2026, 1, 5), 'bfs') + schedule(date(2026, 1, 7), 'heaps'), date(2026, 1, 8))","['bfs', 'heaps']"],["due_on(schedule(date(2026, 1, 5), 'bfs'), date(2026, 1, 9))","[]"],["interleave([1, 2, 3], ['a'], [True, False])","[1, 'a', True, 2, False, 3]"],["interleave()","[]"],["schedule(date(2026, 1, 5), 'dp')[-1][0]","date(2026, 2, 9)"]],
h:["Each review is d days after the start.","Interleaving takes item i from every list that still has one."],
hz:["Spaced repetition reviews at growing intervals after the first study; <code>start + timedelta(days=d)</code> computes each date. Interleaving mixes topics: round i takes the i-th item of every list that still has one.","The schedule adds each interval d; <code>due_on</code> keeps pairs whose date equals the given day; inside the interleave loop, check the length of the current list and move to the next round by adding 1.","Blanks in order: <code>d</code>, <code>day</code>, <code>l</code>, <code>1</code>."],
sol:R`from datetime import date, timedelta

INTERVALS = [1, 3, 7, 16, 35]

def schedule(start, topic):
    return [(start + timedelta(days=d), topic) for d in INTERVALS]

def due_on(plan, day):
    return sorted(t for d, t in plan if d == day)

def interleave(*lists):
    out, i = [], 0
    while any(i < len(l) for l in lists):
        for l in lists:
            if i < len(l):
                out.append(l[i])
        i += 1
    return out`,
why:`Spacing reviews just before you'd forget, and mixing problem types instead of doing twenty of one kind, are two of the best-supported study techniques. Both feel harder than re-reading, which is part of why they work.`,
w:["Study one topic for a whole weekend, then move on.","Schedule reviews at growing intervals and mix topics within each session.",["review dates = start + interval","topics due on a date","round-robin across lists","skip lists that have run out"],"Stopping interleaving when the shortest list runs out, which drops the rest."]});

P({id:"nj29",tp:"eng",c:"career.learning",t:"An interleaved practice sequence",d:"H",pr:2,
p:`You have a number of practice problems for each topic and want a sequence that uses them all with no topic twice in a row. Write <code>interleaved_plan(counts)</code>: at each step choose, among topics other than the previous one, the one with the most problems left (ties alphabetical). Return the list of topics, or <code>None</code> if no valid sequence exists (one topic has more than half the problems, rounded up).`,
sig:"interleaved_plan(counts)",st:R`def interleaved_plan(counts):
    pass`,
cons:["up to 26 topics","total problems up to 10⁴"],
T:[["interleaved_plan({'graphs': 3, 'dp': 2, 'heaps': 1})","['graphs', 'dp', 'graphs', 'dp', 'graphs', 'heaps']"],["interleaved_plan({'a': 3, 'b': 1})","None"],["interleaved_plan({})","[]"],["interleaved_plan({'x': 1})","['x']"],["interleaved_plan({'trees': 2, 'arrays': 2, 'sql': 2})","['arrays', 'sql', 'trees', 'arrays', 'sql', 'trees']"]],
h:["Check feasibility first: the largest count must be at most (total + 1) // 2."],
hz:["This is the \"reorganise string\" problem. A valid order exists exactly when no topic has more than half the items (rounded up). When it exists, always taking the topic with the most remaining items (other than the previous one) never gets stuck.","Check the condition first and return None if it fails. Then repeat until everything is used: choose the best topic with <code>min(candidates, key=lambda t: (-left[t], t))</code> among those with items left and not equal to the previous; take one and record it.","Copy the counts; compute the total and check <code>max ≤ (total + 1) // 2</code>; loop total times choosing as above; return the list. A heap makes each step O(log k), but with at most 26 topics a simple scan is fine."],
sol:R`def interleaved_plan(counts):
    left = dict(counts)
    total = sum(left.values())
    if total and max(left.values()) > (total + 1) // 2:
        return None
    out, prev = [], None
    for _ in range(total):
        options = [t for t, n in left.items() if n > 0 and t != prev]
        t = min(options, key=lambda t: (-left[t], t))
        left[t] -= 1
        out.append(t)
        prev = t
    return out`,
why:`Interleaving forces you to decide which technique a problem needs, which is exactly what an interview asks. Spreading the biggest topic out first is what guarantees a valid mix whenever one exists.`,
w:["Do all the graph problems, then all the DP problems.","Always take the topic with the most problems left that isn't the one you just did.",["feasibility: max ≤ (total + 1) // 2","candidates: items left and not previous","most left, alphabetical ties","repeat until all used"],"Choosing alphabetically instead of by most remaining, which can get stuck with one topic left at the end."]});

PX("zb31",{cons:["grades are integers 0–5","up to 1 000 grades"],hz:[
"SM-2 keeps three numbers per card: ease (starting 2.5), repetitions and the current interval. A passing grade (3 or more) grows the interval; a failing grade resets it to 1 day. The ease changes after every review but never goes below 1.3.",
"For a pass: the first repetition gives 1 day, the second 6 days, later ones <code>round(previous interval × ease)</code>, using the ease from before this review's update. For a fail: repetitions back to 0 and interval 1. Then update the ease with the formula and clamp it.",
"Loop over grades updating (interval, reps) by the rules, then the ease with <code>max(1.3, ease + 0.1 − (5 − g) × (0.08 + (5 − g) × 0.02))</code>, appending the interval each time."]});
PX("zb32",{cons:["boxes are 1–5","day ≥ 1"],hz:[
"In the Leitner system, box k is reviewed every <code>2 ** (k − 1)</code> days, so a card is due when the day is a multiple of that. Correct answers move a card up a box (at most 5); wrong ones send it back to box 1.",
"Copy the boxes so you don't change the input. For each card, check whether it's due today; if so, record it as reviewed and move it based on today's result. Cards not due stay where they are.",
"Loop over cards; when <code>day % 2 ** (box − 1) == 0</code>, add to reviewed and set the new box; return the new dict and the sorted reviewed list."]});

// ---------- career.trends ----------
P({id:"xj20",tp:"eng",c:"career.trends",t:"Five questions before adopting a tool (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>evaluate(answers)</code> takes yes/no answers to the five questions (solves our problem, low switching cost, used in production, mature, small experiment) and returns <code>(yes_count, verdict)</code>. Only the five questions count (other keys are ignored; missing ones are False). Verdict: "adopt" for 5 yeses; "trial" for 3 or 4 yeses when it solves our problem; "assess" for other scores of 2 or more; "hold" otherwise. There are <b>three bugs</b>.`,
sig:"evaluate(answers)",
setup:R`ALL = {q: True for q in ("solves our problem", "low switching cost", "used in production", "mature", "small experiment")}`,
st:R`QUESTIONS = ("solves our problem", "low switching cost", "used in production", "mature", "small experiment")

def evaluate(answers):
    yes = sum(answers.values())
    if yes == 5:
        return yes, "adopt"
    if yes > 3 and answers["solves our problem"]:
        return yes, "trial"
    if yes >= 2:
        return yes, "assess"
    return yes, "hold"`,
T:[["evaluate(ALL)","(5, 'adopt')"],["evaluate({'solves our problem': True, 'used in production': True, 'small experiment': True})","(3, 'trial')"],["evaluate({'mature': True, 'used in production': True, 'low switching cost': True, 'nice logo': True})","(3, 'assess')"],["evaluate({'nice logo': True, 'mature': True})","(1, 'hold')"],["evaluate({})","(0, 'hold')"]],
h:["Count only the five questions.","3 or 4 yeses means >= 3.","A missing answer is False, not an error."],
hz:["Counting only certain keys means looping over the question list and using <code>answers.get(q)</code>, which also treats missing ones as False. \"3 or 4\" includes 3, so the comparison is ≥ 3. Looking up a key that may be missing needs <code>.get</code>.","<code>sum(answers.values())</code> counts extra keys like \"nice logo\". With <code>&gt; 3</code>, three yeses that include solving our problem become \"assess\" instead of \"trial\". And <code>answers[\"solves our problem\"]</code> crashes when that answer is missing.","Use <code>sum(1 for q in QUESTIONS if answers.get(q))</code>, <code>yes &gt;= 3</code>, and <code>answers.get(\"solves our problem\")</code>."],
sol:R`QUESTIONS = ("solves our problem", "low switching cost", "used in production", "mature", "small experiment")

def evaluate(answers):
    yes = sum(1 for q in QUESTIONS if answers.get(q))
    if yes == 5:
        return yes, "adopt"
    if yes >= 3 and answers.get("solves our problem"):
        return yes, "trial"
    if yes >= 2:
        return yes, "assess"
    return yes, "hold"`,
why:`A fixed set of questions turns hype into a decision. The verdicts mirror a technology radar's rings: adopt, trial, assess and hold. Note that a tool that doesn't solve your problem never gets past "assess", however mature it is.`,
w:["Adopt whatever is trending.","Answer the five questions and map the score to adopt, trial, assess or hold.",["count only the five questions","5 → adopt","3–4 and solves our problem → trial","2+ → assess, else hold"],"Counting unrelated answers such as a nice logo towards adoption."]});

P({id:"nj30",tp:"eng",c:"career.trends",t:"Merge the same story from several sources",d:"M",pr:2,
p:`Your weekly skim pulls headlines from several sources, and the same story appears in different words. Write <code>top_stories(items, min_sources=2)</code>: <code>items</code> are <code>(source, title)</code>. Normalise a title by lowercasing, turning every character that isn't a letter or digit into a space, dropping the stop words (the, a, an, to, of, in, on, for, and, is, with) and sorting the remaining words; titles with the same normalised words are the same story. Return <code>[(first title seen, number of distinct sources)]</code> for stories from at least <code>min_sources</code> sources, sorted by number of sources descending, then title.`,
sig:"top_stories(items, min_sources=2)",st:R`def top_stories(items, min_sources=2):
    pass`,
cons:["up to 10⁴ items"],
setup:R`ITEMS = [("blog A", "Postgres 17 is released!"), ("news B", "Released: Postgres 17"),
         ("feed C", "postgres 17 released"), ("blog A", "Postgres 17 released (again)"),
         ("news B", "A new JavaScript framework"), ("feed C", "New JavaScript Framework"),
         ("blog A", "Kafka 4.0 drops ZooKeeper")]`,
T:[["top_stories(ITEMS)","[('Postgres 17 is released!', 3), ('A new JavaScript framework', 2)]"],["top_stories(ITEMS, 1)","[('Postgres 17 is released!', 3), ('A new JavaScript framework', 2), ('Kafka 4.0 drops ZooKeeper', 1), ('Postgres 17 released (again)', 1)]"],["top_stories([])","[]"],["top_stories([('x', 'Same'), ('x', 'same!')])","[]"]],
h:["Use the tuple of sorted words as a dict key."],
hz:["Grouping near-duplicates needs a normal form: the same story should produce the same key however it's worded. Lowercasing, replacing punctuation with spaces (<code>re.sub(r\"[^a-z0-9]+\", \" \", s)</code>), removing stop words and sorting the words gives a key that ignores order and filler.","Build a dict from key to (first title, set of sources). Distinct sources come from the set, so the same source repeating a story doesn't count twice. Then filter by min_sources and sort by <code>(-count, title)</code>.","Write <code>norm(title)</code> returning a tuple of sorted words; loop over items, <code>setdefault</code> the group with the first title, add the source; build and sort the result list."],
sol:R`import re

STOP = {"the", "a", "an", "to", "of", "in", "on", "for", "and", "is", "with"}

def norm(title):
    words = re.sub(r"[^a-z0-9]+", " ", title.lower()).split()
    return tuple(sorted(w for w in words if w not in STOP))

def top_stories(items, min_sources=2):
    groups = {}
    for source, title in items:
        first, sources = groups.setdefault(norm(title), (title, set()))
        sources.add(source)
    out = [(first, len(s)) for first, s in groups.values() if len(s) >= min_sources]
    return sorted(out, key=lambda x: (-x[1], x[0]))`,
why:`A story covered by several independent sources is more likely to matter. Merging duplicates keeps a weekly skim short: you read each story once and see which ones are widely discussed.`,
w:["Read every headline from every source.","Normalise titles into a key, group by it and count distinct sources.",["lowercase, punctuation to spaces","drop stop words, sort words","group: first title + set of sources","filter by min_sources; sort"],"Counting items instead of distinct sources, so one blog repeating itself looks like broad coverage."]});

P({id:"nj31",tp:"eng",c:"career.trends",t:"Spend a fixed learning budget well",d:"H",pr:2,
p:`You have <code>hours</code> to spend this quarter on new things to learn. Each item is <code>(name, hours, value)</code>. Write <code>learning_plan(items, hours)</code> choosing the set with the greatest total value whose hours fit the budget; on a tie, fewer hours; if still tied, the set whose sorted list of names is alphabetically smallest. Return <code>(sorted names, total value, total hours)</code>. Picking by value per hour doesn't always work.`,
sig:"learning_plan(items, hours)",st:R`def learning_plan(items, hours):
    pass`,
cons:["at most 15 items","0 ≤ hours ≤ 200","item hours are positive integers"],
setup:R`ITEMS = [("Rust basics", 20, 6), ("Kafka deep dive", 12, 5), ("LLM evals", 10, 7),
         ("Kubernetes course", 25, 8), ("SQL window functions", 4, 3)]`,
T:[["learning_plan(ITEMS, 30)","(['Kafka deep dive', 'LLM evals', 'SQL window functions'], 15, 26)"],["learning_plan(ITEMS, 0)","([], 0, 0)"],["learning_plan([('a', 6, 6), ('b', 5, 5), ('c', 5, 5)], 10)","(['b', 'c'], 10, 10)"],["learning_plan(ITEMS, 100)","(['Kafka deep dive', 'Kubernetes course', 'LLM evals', 'Rust basics', 'SQL window functions'], 29, 71)"]],
h:["With at most 15 items, try every subset; compare (-value, hours, names)."],
hz:["This is the 0/1 knapsack problem: each item is taken whole or not at all. Greedy by value per hour fails (in the third test, the best ratio item a blocks the better pair b + c). With at most 15 items, trying all 2¹⁵ subsets is fast; for larger inputs dynamic programming over hours is the standard solution.","For each subset compute total hours and value; skip it if it's over budget. Compare candidates with the tuple <code>(-value, hours, sorted names)</code>: the smallest tuple satisfies all three rules in order.","Loop over sizes and <code>itertools.combinations</code>; compute the totals; keep the best tuple; return its names, value and hours."],
sol:R`from itertools import combinations

def learning_plan(items, hours):
    best = (0, 0, [])
    for r in range(1, len(items) + 1):
        for combo in combinations(items, r):
            h = sum(c[1] for c in combo)
            if h > hours:
                continue
            v = sum(c[2] for c in combo)
            key = (-v, h, sorted(c[0] for c in combo))
            if key < best:
                best = key
    return best[2], -best[0], best[1]`,
why:`Time to learn is limited, so choosing what to learn is an optimisation problem: sometimes two medium items beat one big one. Making value and cost explicit, even roughly, gives you a defensible plan instead of chasing whatever is loudest this week.`,
w:["Start with the biggest, most valuable course.","Try every combination that fits the budget and compare by value, then hours, then names.",["all subsets within the budget","compare (-value, hours, names)","the empty set is the starting best","return names, value, hours"],"Picking by value per hour, which can leave unused hours that a better combination would fill."]});

PX("zb33",{cons:["up to 10⁴ skills"],hz:[
"Growth is (this year − last year) / last year × 100. A skill with no postings last year has undefined growth, so it's labelled \"new\". Mixed sorting (labels and numbers) is easiest with a key tuple that puts \"new\" in its own first group.",
"Skip skills below min_count this year. Compute growth or \"new\". Sort with a key like <code>(0, 0, name)</code> for new skills and <code>(1, -growth, name)</code> for the rest, so new comes first and the others go from fastest growing down.",
"Build the list of (skill, growth); return it sorted with that key."]});
PX("zb34",{cons:["up to 1 000 postings"],hz:[
"Two questions: how many postings you're a good match for (you have at least 70% of the listed skills), and which skills you lack are asked for most often. Set intersection answers the first; a Counter of skills across postings answers the second.",
"For each posting, compare <code>len(set(p) &amp; mine)</code> with 0.7 × the number of listed skills. Count each skill once per posting with <code>set(p)</code>. The missing list is the counted skills you don't have, sorted by count descending then name, cut to <code>top</code>.",
"Handle no postings; count the matching postings; build the Counter; sort and slice the missing skills; return the rounded percentage and the list."]});

// ---------- career.process ----------
P({id:"xj21",tp:"eng",c:"career.process",t:"Map the hiring process (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The stages are recruiter screen, technical screen, onsite, decision and offer. <code>days_to_offer(durations, waits)</code> adds up, for every stage, the days it takes plus the days of waiting before it (missing stages count as 0). <code>recruiter_questions(known)</code> asks "What does the &lt;stage&gt; cover?" for each of the first three stages you don't know about yet. <code>next_stage(current)</code> returns the stage after the current one, or None after the offer. <code>prep_days(onsite, today)</code> counts the days you have to prepare. Fill the blanks.`,
sig:"days_to_offer / recruiter_questions / next_stage / prep_days",
st:R`from datetime import date

STAGES = ["recruiter screen", "technical screen", "onsite", "decision", "offer"]

def days_to_offer(durations, waits):
    return sum(durations.get(s, 0) + waits.get(___, 0) for s in STAGES)

def recruiter_questions(known):
    return [f"What does the {s} cover?" for s in STAGES[:3] if s not in ___]

def next_stage(current):
    i = STAGES.index(current)
    return STAGES[i + ___] if i + 1 < len(STAGES) else None

def prep_days(onsite, today):
    return (date.fromisoformat(onsite) - date.fromisoformat(___)).days`,
T:[["days_to_offer({'recruiter screen': 1, 'technical screen': 1, 'onsite': 1, 'decision': 5}, {'technical screen': 7, 'onsite': 14, 'offer': 3})","32"],["days_to_offer({}, {})","0"],["recruiter_questions({'recruiter screen'})","['What does the technical screen cover?', 'What does the onsite cover?']"],["[next_stage('recruiter screen'), next_stage('decision'), next_stage('offer')]","['technical screen', 'offer', None]"],["prep_days('2024-10-21', '2024-10-01')","20"]],
h:["Waiting happens before the same stage s.","The next stage is one index along."],
hz:["A process timeline is a sum of stage lengths and the waits between them. Membership tests (<code>s not in known</code>) filter the questions. The next item in a list is at index i + 1. Subtracting two dates gives a timedelta with <code>.days</code>.","The wait is looked up for the same stage s as the duration; questions are only for stages not in the known set; the next stage is one position along; preparation time runs from today to the onsite.","Blanks in order: <code>s</code>, <code>known</code>, <code>1</code>, <code>today</code>."],
sol:R`from datetime import date

STAGES = ["recruiter screen", "technical screen", "onsite", "decision", "offer"]

def days_to_offer(durations, waits):
    return sum(durations.get(s, 0) + waits.get(s, 0) for s in STAGES)

def recruiter_questions(known):
    return [f"What does the {s} cover?" for s in STAGES[:3] if s not in known]

def next_stage(current):
    i = STAGES.index(current)
    return STAGES[i + 1] if i + 1 < len(STAGES) else None

def prep_days(onsite, today):
    return (date.fromisoformat(onsite) - date.fromisoformat(today)).days`,
why:`Knowing the stages, what each covers and roughly how long the whole process takes lets you prepare for the right round at the right time and line up several processes.`,
w:["Treat each email from the recruiter as a surprise.","Map the stages, ask what each covers, and estimate the timeline and your prep time.",["sum of durations and waits","questions for unknown stages","next stage by index","days to prepare"],"Forgetting the waiting time between stages, which is often longer than the interviews themselves."]});

P({id:"nj32",tp:"eng",c:"career.process",t:"Schedule interviews from several companies",d:"H",pr:2,
p:`Several companies offer you interview slots. <code>slots</code> maps company → list of <code>(day, start_hour, end_hour)</code> (end not included). Write <code>schedule(slots)</code> choosing one slot per company so that no two chosen slots overlap on the same day (back-to-back is fine). Search companies in alphabetical order and each company's slots in order of (day, start); return the first complete choice found as a dict company → slot, or <code>None</code> if impossible.`,
sig:"schedule(slots)",st:R`def schedule(slots):
    pass`,
cons:["at most 8 companies with at most 10 slots each","0 ≤ start < end ≤ 24"],
setup:R`S = {"Ledgerly": [(1, 10, 12), (2, 9, 11)],
     "DataInc": [(1, 11, 13)],
     "ShopCo": [(1, 9, 10), (1, 12, 14)]}`,
T:[["schedule(S)","{'DataInc': (1, 11, 13), 'Ledgerly': (2, 9, 11), 'ShopCo': (1, 9, 10)}"],["schedule({})","{}"],["schedule({'A': [(1, 9, 12)], 'B': [(1, 10, 11)]})","None"],["schedule({'A': [(1, 9, 10)], 'B': [(1, 10, 11)]})","{'A': (1, 9, 10), 'B': (1, 10, 11)}"]],
h:["Two slots overlap if they're on the same day and start < other end and other start < end."],
hz:["Choosing one option per company with no conflicts is a constraint search; backtracking handles it: choose a slot, recurse to the next company, and undo the choice if it leads nowhere. Two half-open intervals on the same day overlap when <code>s1 &lt; e2 and s2 &lt; e1</code>.","Order companies alphabetically and each one's slots by (day, start). The recursive function takes the index of the next company and the slots already chosen; it tries each slot that doesn't overlap any chosen one.","Write <code>overlaps(a, b)</code>; <code>go(i)</code>: return True when every company has a slot; for each sorted slot of company i without conflicts, record it, recurse, and remove it on failure. Return the dict if <code>go(0)</code> succeeds, else None."],
sol:R`def schedule(slots):
    names = sorted(slots)
    chosen = {}

    def overlaps(a, b):
        return a[0] == b[0] and a[1] < b[2] and b[1] < a[2]

    def go(i):
        if i == len(names):
            return True
        for slot in sorted(slots[names[i]]):
            if not any(overlaps(slot, c) for c in chosen.values()):
                chosen[names[i]] = slot
                if go(i + 1):
                    return True
                del chosen[names[i]]
        return False

    return dict(chosen) if go(0) else None`,
why:`Running several processes at once means juggling slots. Thinking of it as a small search problem explains why accepting the first slot offered by each company can leave you with no slot for the last one.`,
w:["Accept every company's first slot and hope they don't clash.","Search for one non-overlapping slot per company, undoing choices that block later companies.",["companies alphabetical, slots by (day, start)","overlap test for half-open intervals","recursive choice with undo","None when no combination works"],"Treating back-to-back slots (10–11 then 11–12) as overlapping."]});

PX("zb35",{cons:["up to 10⁴ applications"],hz:[
"A funnel counts how many applications reached each stage. Reaching a stage implies reaching every earlier one, so each application adds 1 to every stage up to the one it reached. A rejection at a stage still counts as reaching that stage.",
"Strip the \"rejected_at_\" prefix to find the stage reached, get its index, and add 1 to every count up to it. Then compute each stage's percentage of the previous stage, with None for the first and 0 if the previous count is 0.",
"Loop over applications with <code>removeprefix</code> and <code>STAGES.index</code>; fill the counts; build the list of (stage, count, pct) and return it."]});
PX("zb36",{cons:["process lengths are positive day counts"],hz:[
"Working backwards from a target date: each company's process should start <code>target − length</code> days. If that's already in the past, the earliest start is today, so the offer comes later than the target.",
"Parse the target and today. For each company, start = max(today, target − length), and the expected offer = start + length. Return the results sorted by company with ISO strings.",
"Use <code>date.fromisoformat</code> and <code>timedelta(days=n)</code>; build tuples (company, start.isoformat(), offer.isoformat()); return them sorted."]});

// ---------- career.onboarding ----------
P({id:"xj22",tp:"eng",c:"career.onboarding",t:"Time-box being stuck (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>stuck_report(log, timebox)</code> gets <code>(task, minutes_stuck, asked)</code> entries and returns <code>(silent, asked_pct)</code>: the tasks where you were stuck for <b>longer than</b> the time-box and did <b>not</b> ask for help, and the whole-number percentage of those long stucks where you did ask (100 if there were no long stucks). <code>weekly_summary(entries)</code> counts work-log entries per week. There are <b>three bugs</b>.`,
sig:"stuck_report(log, timebox) / weekly_summary(entries)",
setup:R`LOG = [("build error", 50, False), ("flaky test", 120, True), ("naming", 45, False),
       ("deploy", 46, False), ("setup", 10, False)]`,
st:R`def stuck_report(log, timebox=45):
    long = [(t, m, a) for t, m, a in log if m >= timebox]
    silent = [t for t, m, a in long if a]
    asked_pct = round(100 * (len(long) - len(silent)) / len(long)) if long else 0
    return silent, asked_pct

def weekly_summary(entries):
    out = {}
    for week, _ in sorted(entries):
        out[week] = out.get(week, 0) + 1
    return out`,
T:[["stuck_report(LOG)","(['build error', 'deploy'], 33)"],["stuck_report([('a', 5, False)])","([], 100)"],["stuck_report([('x', 90, True)], 60)","([], 100)"],["weekly_summary([(2, 'x'), (1, 'y'), (2, 'z')])","{1: 1, 2: 2}"]],
h:["Exactly 45 minutes is within the time-box.","Silent means you didn't ask.","No long stucks is a perfect record."],
hz:["\"Longer than the time-box\" is strictly greater. The silent list should hold the tasks where you did <i>not</i> ask. With no long stucks there's nothing to fault, so the percentage is 100.","\"naming\" at exactly 45 minutes is wrongly counted as long. The silent list keeps tasks where <code>a</code> is True, the opposite of what's wanted. And a log with no long stucks reports 0% instead of 100%.","Use <code>m &gt; timebox</code>, <code>if not a</code>, and <code>else 100</code>."],
sol:R`def stuck_report(log, timebox=45):
    long = [(t, m, a) for t, m, a in log if m > timebox]
    silent = [t for t, m, a in long if not a]
    asked_pct = round(100 * (len(long) - len(silent)) / len(long)) if long else 100
    return silent, asked_pct

def weekly_summary(entries):
    out = {}
    for week, _ in sorted(entries):
        out[week] = out.get(week, 0) + 1
    return out`,
why:`Being stuck alone for hours is the most common way new joiners lose time. A time-box (ask after about 30–60 minutes, with what you've tried) and a simple log of your habits make the fix visible.`,
w:["Stay stuck for a day rather than look slow.","Ask after the time-box, and check your log for long silent stucks.",["long = strictly over the time-box","silent = long and not asked","percentage asked, 100 if none","count log entries per week"],"Treating exactly the time-box as over it."]});

P({id:"nj33",tp:"eng",c:"career.onboarding",t:"Who to ask about each part of the codebase",d:"H",pr:2,
p:`In a new codebase, version history tells you who knows what. <code>commits</code> is a list of <code>(author, [file paths])</code>. A file's area is its first <code>depth</code> path components joined by "/" (files with fewer components use their directory, and files at the top level use "."). For each area, count each author's commits that touch it (a commit touching several files in one area counts once for that area). Write <code>owners(commits, depth=1)</code> returning a dict area → <code>(owner, bus_factor, commits)</code>: the owner has the most commits (ties alphabetical); the bus factor is the smallest number of authors, taken by commit count descending (ties alphabetical), whose commits add up to at least half of the area's commits.`,
sig:"owners(commits, depth=1)",st:R`def owners(commits, depth=1):
    pass`,
cons:["up to 10⁵ commits","1 ≤ depth ≤ 5"],
setup:R`CM = [("ana", ["api/users.py", "api/auth.py"]), ("bo", ["api/users.py"]), ("ana", ["api/orders.py"]),
      ("cy", ["web/app.js", "README.md"]), ("bo", ["web/app.js"]), ("dee", ["web/style.css"]),
      ("cy", ["api/auth.py", "infra/deploy/main.tf"]), ("ana", ["infra/deploy/vars.tf"])]`,
T:[["owners(CM)","{'api': ('ana', 1, 4), '.': ('cy', 1, 1), 'web': ('bo', 2, 3), 'infra': ('ana', 1, 2)}"],["owners(CM, depth=2)['infra/deploy']","('ana', 1, 2)"],["owners([])","{}"],["owners([('x', ['a.py']), ('y', ['b.py'])])","{'.': ('x', 1, 2)}"]],
h:["Map each commit to the set of areas it touches, then count per area and author."],
hz:["Version history is a map of expertise: authors with many commits in an area are good people to ask. The bus factor measures concentration: how few people hold most of the knowledge. Counting each commit once per area needs a set of the commit's areas.","For each commit, turn every path into its area (the directory parts, cut to <code>depth</code>, or \".\") and take the set. Add 1 to <code>counts[area][author]</code> for each area in the set. Then for each area, sort authors by <code>(-count, name)</code>: the first is the owner, and the bus factor is how many you take from the front before reaching half the total.","Write <code>area(path)</code> using <code>path.split(\"/\")[:-1][:depth]</code>; build a dict of Counters; for each area compute total, the sorted authors, the owner and the bus factor by accumulating counts until <code>2 × running ≥ total</code>."],
sol:R`from collections import Counter

def owners(commits, depth=1):
    def area(path):
        dirs = path.split("/")[:-1][:depth]
        return "/".join(dirs) if dirs else "."

    counts = {}
    for author, files in commits:
        for a in {area(f) for f in files}:
            counts.setdefault(a, Counter())[author] += 1
    out = {}
    for a, c in counts.items():
        total = sum(c.values())
        ranked = sorted(c.items(), key=lambda x: (-x[1], x[0]))
        run, bus = 0, 0
        for _, n in ranked:
            run += n
            bus += 1
            if 2 * run >= total:
                break
        out[a] = (ranked[0][0], bus, total)
    return out`,
why:`In your first weeks, knowing who to ask about each area saves hours, and a low bus factor tells you which knowledge is concentrated in one person (and worth documenting as you learn it).`,
w:["Ask whoever sits nearest, about everything.","Group commits by area, count per author, and find the owner and the bus factor.",["area = first depth directories or \".\"","count a commit once per area","owner = most commits, alphabetical ties","bus factor = fewest top authors covering half"],"Counting files instead of commits, so one big commit makes its author look like the main owner."]});

PX("zb37",{cons:["up to 1 000 tasks"],hz:[
"A 30-60-90 plan maps each kind of task to a phase: learning and meeting people first, shipping in the middle, improving and leading last. A dict from kind to bucket with a default for unknown kinds does the mapping.",
"Start with three empty lists keyed 30, 60 and 90, then append each task's name to its bucket in input order. <code>dict.get(kind, 60)</code> sends unknown kinds to 60. <code>balance</code> just finds the empty buckets.",
"<code>plan_30_60_90</code>: loop and append; return the dict. <code>balance</code>: return <code>sorted(k for k, v in plan.items() if not v)</code>."]});
PX("zb38",{cons:["up to 1 000 people"],hz:[
"Ordering by priority, then name, is a sort with a tuple key. The priority comes from rules checked in order: your manager, your teammates, other teams' tech leads, product managers, everyone else.",
"Write a helper that returns 0–4 for a person by checking the rules in order (the manager rule needs both your team and the manager role). Sort by <code>(priority, name)</code>, then count the distinct teams among the first five.",
"Helper <code>prio(p, my_team)</code>; <code>order = sorted(people, key=lambda p: (prio(p, my_team), p[\"name\"]))</code>; return the names and <code>len({p[\"team\"] for p in order[:5]})</code>."]});
}
