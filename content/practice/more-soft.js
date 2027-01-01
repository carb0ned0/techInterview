// Runnable practice for behavioural (behav.*) and career (career.*) lessons: small tools
// that check, score or plan the things these lessons teach, each with expected output.

// ---------- behav.explain ----------
P({id:"zb1",tp:"eng",c:"behav.explain",t:"Flag jargon in an explanation",d:"E",pr:2,p:`Write <code>dejargon(text, glossary)</code>: glossary maps jargon (lowercase, may be several words) → plain words. Return <code>(rewritten, found)</code>: rewritten replaces each jargon term (case-insensitive, whole words) with its plain version; found is the sorted list of jargon terms used.`,
sig:"dejargon(text, glossary)",
setup:R`G = {"idempotent": "safe to repeat", "p99 latency": "slowest 1% of response times", "cache": "saved copy", "sharded": "split across servers"}`,
T:[["dejargon('The API is idempotent and p99 latency dropped after we sharded the DB.', G)","('The API is safe to repeat and slowest 1% of response times dropped after we split across servers the DB.', ['idempotent', 'p99 latency', 'sharded'])"],["dejargon('Nothing technical here.', G)","('Nothing technical here.', [])"],["dejargon('Cache misses hit the cache server; caches help.', G)[1]","['cache']"]],
h:["re.sub with r'\\b' + re.escape(term) + r'\\b' and re.I; try longer terms first."],
sol:R`import re

def dejargon(text, glossary):
    found = []
    for term in sorted(glossary, key=len, reverse=True):
        pat = r"\b" + re.escape(term) + r"\b"
        if re.search(pat, text, re.I):
            found.append(term)
            text = re.sub(pat, glossary[term], text, flags=re.I)
    return text, sorted(found)`,
why:`Interviewers often ask you to explain a technical idea to a non-engineer. Spotting your own jargon and swapping it for plain words is a skill you can practise mechanically before it becomes a habit.`,
w:["Assuming everyone knows the terms.","List your jargon and replace each with plain words.",["Match whole words","Longer terms first","Collect what was found"],"'caches' isn't 'cache' as a whole word: stems need care."]});

P({id:"zb2",tp:"eng",c:"behav.explain",t:"Measure how readable an explanation is",d:"M",pr:2,p:`Write <code>readability(text)</code> returning <code>(words, sentences, avg_words_per_sentence, long_words_pct)</code>: sentences end with ., ! or ? (ignore empty pieces); words are runs of letters, digits or apostrophes; long words have 3+ syllables, where syllables ≈ groups of vowels (aeiouy) in the lowercase word, minus 1 for a final "e" when the count is above 1. Round the average to 1 and the percentage to whole numbers.`,
sig:"readability(text)",
setup:R`A = "A cache keeps a copy of data close by. Reads get faster. When the data changes, the copy must be updated."
B = "Utilising a distributed in-memory caching infrastructure substantially accelerates retrieval operations, notwithstanding consistency considerations."`,
T:[["readability(A)","(21, 3, 7.0, 5)"],["readability(B)","(14, 1, 14.0, 79)"],["readability('Go.')","(1, 1, 1.0, 0)"]],
h:["re.findall(r\"[a-z0-9']+\", text.lower()); re.findall('[aeiouy]+', word)."],
sol:R`import re

def syllables(w):
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and n > 1:
        n -= 1
    return max(n, 1)

def readability(text):
    sentences = [s for s in re.split(r"[.!?]", text) if s.strip()]
    words = re.findall(r"[a-z0-9']+", text.lower())
    long_ = sum(1 for w in words if syllables(w) >= 3)
    return len(words), len(sentences), round(len(words) / len(sentences), 1), round(100 * long_ / len(words))`,
why:`Short sentences and short words make an explanation easy to follow out loud. The second sample says roughly the same thing as the first but is far harder to understand in an interview.`,
w:["Packing everything into one long sentence.","Measure sentence length and long-word share.",["Split sentences","Count words","Estimate syllables","Average and percentage"],"The syllable count is an estimate; it's good enough to compare drafts."]});

// ---------- behav.tellme ----------
P({id:"zb3",tp:"eng",c:"behav.tellme",t:"Time a 'tell me about yourself' pitch",d:"E",pr:2,p:`Write <code>pitch_time(text, wpm=150)</code> returning <code>(words, seconds, verdict)</code>: seconds = words / wpm × 60 rounded to whole numbers; the verdict looks at these rounded seconds: "too short" under 45, "too long" over 120, else "good".`,
sig:"pitch_time(text, wpm=150)",
T:[["pitch_time('word ' * 200)","(200, 80, 'good')"],["[pitch_time('x ' * 100)[2], pitch_time('x ' * 400)[2], pitch_time('x ' * 400, wpm=220)[2]]","['too short', 'too long', 'good']"],["pitch_time('')","(0, 0, 'too short')"]],
h:["len(text.split())."],
sol:R`def pitch_time(text, wpm=150):
    words = len(text.split())
    secs = round(words / wpm * 60)
    verdict = "too short" if secs < 45 else "too long" if secs > 120 else "good"
    return words, secs, verdict`,
why:`Spoken at a normal pace, about 150 words a minute, a 60–90 second answer is 150–225 words. Most first drafts are twice that long.`,
w:["Rambling for five minutes.","Count words and convert to speaking time.",["Count words","Divide by speaking speed","Compare with the target range"],"Talking faster isn't the fix; cutting is."]});

P({id:"zb4",tp:"eng",c:"behav.tellme",t:"Check the present → past → future order",d:"M",pr:2,p:`A good pitch goes present (what you do now), past (how you got here), future (why this role). Write <code>pitch_order(sentences)</code>: tag each sentence "future" if it contains looking, next, excited or want; else "present" if it contains currently, I'm, I am, now or today; else "past" if it contains before, previously, started, ago or was; otherwise None (case-insensitive, whole words). Return <code>(tags, ok)</code>: ok if the non-None tags, with consecutive repeats merged, are exactly ["present", "past", "future"].`,
sig:"pitch_order(sentences)",
setup:R`GOOD = ["I'm a backend engineer at a payments company.", "I started in sales five years ago.", "Before that I studied physics.", "Now I want to work on larger distributed systems.", "That's why I'm excited about this role."]
BAD = ["I studied physics and was in sales before.", "Currently I build payment APIs.", "I want to grow."]`,
T:[["pitch_order(GOOD)","(['present', 'past', 'past', 'future', 'future'], True)"],["pitch_order(BAD)","(['past', 'present', 'future'], False)"],["pitch_order([])","([], False)"]],
h:["Use re.search(r'\\b(...)\\b', s, re.I) per tag, in order future, present, past: 'Now I want…' is about the future."],
sol:R`import re

TAGS = [("future", r"\b(looking|next|excited|want)\b"),
        ("present", r"\b(currently|i'm|i am|now|today)\b"),
        ("past", r"\b(before|previously|started|ago|was)\b")]

def pitch_order(sentences):
    tags = []
    for s in sentences:
        tags.append(next((t for t, pat in TAGS if re.search(pat, s, re.I)), None))
    seq = []
    for t in tags:
        if t and (not seq or seq[-1] != t):
            seq.append(t)
    return tags, seq == ["present", "past", "future"]`,
why:`Present–past–future is an easy shape to remember under pressure, and it ends on why you want this job, which is the bridge into the rest of the interview.`,
w:["Reciting your CV in date order.","Tag each sentence and check the order.",["Tag sentences","Merge repeats","Compare with the shape"],"Keyword tagging is crude; the point is to see the shape of your draft."]});

// ---------- behav.whyus ----------
P({id:"zb5",tp:"eng",c:"behav.whyus",t:"Match your stories to a company's values",d:"E",pr:2,p:`Write <code>match_values(values, stories)</code>: values maps value → list of keywords; stories maps story title → text. For each value, pick the story with the most keyword hits (case-insensitive substring counts; ties → alphabetical title; zero hits → None). Return a dict value → story.`,
sig:"match_values(values, stories)",
setup:R`V = {"customer obsession": ["customer", "user", "support"], "ownership": ["owned", "on-call", "fixed"], "frugality": ["cost", "saved", "budget"]}
S = {"Billing outage": "I owned the incident, fixed the retry bug and wrote the postmortem for support.",
     "Cloud bill": "I cut our cost by 30% and saved budget by right-sizing instances.",
     "Onboarding": "I interviewed users and rebuilt the onboarding flow for new customers."}`,
T:[["match_values(V, S)","{'customer obsession': 'Onboarding', 'ownership': 'Billing outage', 'frugality': 'Cloud bill'}"],["match_values({'speed': ['fast']}, S)","{'speed': None}"],["match_values({}, S)","{}"]],
h:["Score = sum(text.lower().count(k) for k in keywords)."],
sol:R`def match_values(values, stories):
    out = {}
    for value, kws in values.items():
        best, best_score = None, 0
        for title in sorted(stories):
            score = sum(stories[title].lower().count(k) for k in kws)
            if score > best_score:
                best, best_score = title, score
        out[value] = best
    return out`,
why:`"Why us?" answers land when they link the company's stated values to something you actually did. Mapping stories to values before the interview means you're never stuck for an example.`,
w:["Praising the company in general terms.","Link each value to your best matching story.",["Score each story per value","Pick the best","Mark gaps"],"A value with no matching story is a gap to fill before the interview."]});

P({id:"zb6",tp:"eng",c:"behav.whyus",t:"Specific or generic? Score a 'why us' answer",d:"E",pr:2,p:`Write <code>specificity(answer, company_terms)</code> returning <code>(specific, generic, verdict)</code>: specific = number of company_terms mentioned (case-insensitive) plus the number of numbers in the answer; generic = number of clichés from the list great culture, fast-paced, passionate, innovative, top company, best people, growth opportunities found. Verdict "specific" if specific &gt; generic, else "generic".`,
sig:"specificity(answer, company_terms)",
setup:R`TERMS = ["Ledgerly", "reconciliation API", "SOC 2", "Lisbon"]`,
T:[["specificity('Ledgerly has a great culture and is innovative and fast-paced.', TERMS)","(1, 3, 'generic')"],["specificity('Your reconciliation API handles 2 million matches a day, and I built similar matching at my last job; I also want SOC 2 experience.', TERMS)","(4, 0, 'specific')"],["specificity('', TERMS)","(0, 0, 'generic')"]],
h:["re.findall(r'\\d+(?:\\.\\d+)?', answer) for numbers."],
sol:R`import re

CLICHES = ["great culture", "fast-paced", "passionate", "innovative", "top company", "best people", "growth opportunities"]

def specificity(answer, company_terms):
    low = answer.lower()
    specific = sum(1 for t in company_terms if t.lower() in low) + len(re.findall(r"\d+(?:\.\d+)?", answer))
    generic = sum(1 for c in CLICHES if c in low)
    return specific, generic, "specific" if specific > generic else "generic"`,
why:`Every candidate says "great culture". Naming the product, a number from their engineering blog, or a problem they're solving shows research and real interest.`,
w:["Answers that work for any company.","Count concrete references and clichés.",["Company terms","Numbers","Clichés","Compare"],"Mentioning the company name alone doesn't make an answer specific."]});

// ---------- behav.conflict ----------
P({id:"zb7",tp:"eng",c:"behav.conflict",t:"Blame detector for conflict stories",d:"E",pr:2,p:`Write <code>blame_check(story)</code> returning <code>(i_count, they_count, blame_words, verdict)</code>: i_count counts I, I'm, I've, I'd, me, my; they_count counts they, them, their, he, she, him, her (whole words, case-insensitive); blame_words is a sorted list of words found from: stupid, lazy, refused, incompetent, always, never, fault, blamed. Verdict "blaming" if blame_words has 2+ entries or they_count &gt; 2 × i_count; else "ok".`,
sig:"blame_check(story)",
setup:R`BAD = "They refused to review my PR and they always ignored the design doc. Their lead was lazy, so it was their fault the launch slipped."
GOOD = "I asked the other team's lead for 20 minutes to understand their concerns. I learned they worried about on-call load, so I proposed a staged rollout and we agreed on it."`,
T:[["blame_check(BAD)","(1, 4, ['always', 'fault', 'lazy', 'refused'], 'blaming')"],["blame_check(GOOD)","(3, 2, [], 'ok')"],["blame_check('')","(0, 0, [], 'ok')"]],
h:["Tokenise with re.findall(r\"[a-z']+\", story.lower())."],
sol:R`import re

I_WORDS = {"i", "i'm", "i've", "i'd", "me", "my"}
THEY_WORDS = {"they", "them", "their", "he", "she", "him", "her"}
BLAME = {"stupid", "lazy", "refused", "incompetent", "always", "never", "fault", "blamed"}

def blame_check(story):
    words = re.findall(r"[a-z']+", story.lower())
    i = sum(w in I_WORDS for w in words)
    they = sum(w in THEY_WORDS for w in words)
    blame = sorted(set(words) & BLAME)
    verdict = "blaming" if len(blame) >= 2 or they > 2 * i else "ok"
    return i, they, blame, verdict`,
why:`Interviewers use conflict questions to see whether you blame others or work to understand them. A story full of "they refused" and "their fault" fails even when you were right.`,
w:["Telling the story to prove the other person wrong.","Measure how much the story is about them, and how it judges them.",["Count first-person words","Count third-person words","Find blame words","Judge"],"Being right doesn't help if the story sounds like blame."]});

P({id:"zb8",tp:"eng",c:"behav.conflict",t:"Does the conflict story have all the parts?",d:"E",pr:2,p:`A complete conflict story has: "disagreement" (disagreed, conflict, pushed back, concern), "understanding" (asked, listened, understand, perspective), "data" (data, numbers, benchmark, measured, test), "resolution" (agreed, compromise, decided, resolved) and "relationship" (relationship, trust, still, since then, worked together). Write <code>missing_parts(story)</code> returning the sorted list of part names with none of their phrases present (case-insensitive substring).`,
sig:"missing_parts(story)",
T:[["missing_parts('We disagreed about caching. I asked about her concern and listened. We ran a benchmark, the numbers showed a 3x gain, and we agreed on a compromise. We have worked together on two projects since then.')","[]"],["missing_parts('My manager and I disagreed about the deadline, so I worked late and shipped it.')","['data', 'relationship', 'understanding']"],["missing_parts('')","['data', 'disagreement', 'relationship', 'resolution', 'understanding']"]],
h:["A dict part → phrases; check any(p in low for p in phrases)."],
sol:R`PARTS = {"disagreement": ["disagreed", "conflict", "pushed back", "concern"],
         "understanding": ["asked", "listened", "understand", "perspective"],
         "data": ["data", "numbers", "benchmark", "measured", "test"],
         "resolution": ["agreed", "compromise", "decided", "resolved"],
         "relationship": ["relationship", "trust", "still", "since then", "worked together"]}

def missing_parts(story):
    low = story.lower()
    return sorted(p for p, phrases in PARTS.items() if not any(x in low for x in phrases))`,
why:`The strongest conflict answers show that you tried to understand the other side, used evidence rather than rank, reached a decision, and kept the working relationship. A checklist makes gaps obvious.`,
w:["A story that ends with 'and I was right'.","Check each expected part of the story.",["Define parts and cue phrases","Search","List what's missing"],"'Worked late' isn't resolving a disagreement."]});

// ---------- behav.failure ----------
P({id:"zb9",tp:"eng",c:"behav.failure",t:"Balance a failure story",d:"E",pr:2,p:`Write <code>failure_balance(sentences)</code>: tag each sentence "lesson" if it contains learned, now I, since then, changed, next time or lesson; "fix" if it contains fixed, recovered, rolled back, mitigated or apologised; otherwise "story" (case-insensitive, check lesson first). Return <code>(counts, verdict)</code> with counts a dict for the three tags; verdict "too much story" if story sentences are more than 60% of all sentences, "no lesson" if there are no lesson sentences, else "balanced" (check "no lesson" first).`,
sig:"failure_balance(sentences)",
setup:R`S = ["I pushed a migration that locked the orders table.", "Checkout failed for 12 minutes.", "I rolled back and apologised to the on-call team.",
     "I learned to test migrations against a production-sized copy.", "Since then I add lock timeouts to every migration."]`,
T:[["failure_balance(S)","({'story': 2, 'fix': 1, 'lesson': 2}, 'balanced')"],["failure_balance(S[:3])","({'story': 2, 'fix': 1, 'lesson': 0}, 'no lesson')"],["failure_balance(['a', 'b', 'c', 'I learned x'])[1]","'too much story'"]],
h:["Count tags with a dict initialised to zeros."],
sol:R`LESSON = ["learned", "now i", "since then", "changed", "next time", "lesson"]
FIX = ["fixed", "recovered", "rolled back", "mitigated", "apologised"]

def failure_balance(sentences):
    counts = {"story": 0, "fix": 0, "lesson": 0}
    for s in sentences:
        low = s.lower()
        if any(k in low for k in LESSON):
            counts["lesson"] += 1
        elif any(k in low for k in FIX):
            counts["fix"] += 1
        else:
            counts["story"] += 1
    if counts["lesson"] == 0:
        return counts, "no lesson"
    if counts["story"] > 0.6 * len(sentences):
        return counts, "too much story"
    return counts, "balanced"`,
why:`Failure questions are really about what you changed afterwards. Spend a short time on what went wrong and most of the answer on the fix and the lasting lesson.`,
w:["Five minutes on what went wrong.","Tag each sentence and check the balance.",["Tag sentences","Count","Check that a lesson exists and the story is short"],"A failure with no lesson sounds like it could happen again."]});

P({id:"zb10",tp:"eng",c:"behav.failure",t:"Audit postmortem action items",d:"M",pr:2,p:`Action items are lines like <code>- [ ] Add lock timeout to migrations (owner: @sam, due: 2024-08-01)</code>. Write <code>audit_actions(text, today)</code> returning a sorted list of <code>(item_text, problem)</code>: "no owner" if there's no <code>owner: @name</code>, "no due date" if there's no <code>due: YYYY-MM-DD</code>, "overdue" if it's unchecked (<code>[ ]</code>) and due before today. Only lines starting with "- [" count; item_text is the text between "] " and " (" (or to the end).`,
sig:"audit_actions(text, today)",
setup:R`PM = """## Action items
- [x] Roll back migration (owner: @ana, due: 2024-07-02)
- [ ] Add lock timeout to migrations (owner: @sam, due: 2024-07-20)
- [ ] Alert on checkout error rate (due: 2024-08-15)
- [ ] Load-test with production-sized data (owner: @li)
Notes: follow up next week."""`,
T:[["audit_actions(PM, '2024-08-01')","[('Add lock timeout to migrations', 'overdue'), ('Alert on checkout error rate', 'no owner'), ('Load-test with production-sized data', 'no due date')]"],["audit_actions(PM, '2024-07-01')","[('Alert on checkout error rate', 'no owner'), ('Load-test with production-sized data', 'no due date')]"],["audit_actions('', '2024-01-01')","[]"]],
h:["ISO dates compare correctly as strings."],
sol:R`import re

def audit_actions(text, today):
    out = []
    for line in text.splitlines():
        if not line.startswith("- ["):
            continue
        done = line.startswith("- [x]")
        item = line[6:].split(" (")[0]
        due = re.search(r"due: (\d{4}-\d{2}-\d{2})", line)
        if not re.search(r"owner: @\w+", line):
            out.append((item, "no owner"))
        if not due:
            out.append((item, "no due date"))
        elif not done and due.group(1) < today:
            out.append((item, "overdue"))
    return sorted(out)`,
why:`A failure story that ends with "and we fixed the process" is believable when the follow-ups had owners and dates. Action items with neither are how the same incident happens twice.`,
w:["Action items nobody owns.","Check each item for an owner, a date, and whether it's late.",["Find item lines","Extract owner and date","Compare with today"],"Completed items aren't overdue even if the date passed."]});

// ---------- behav.project ----------
P({id:"zb11",tp:"eng",c:"behav.project",t:"Find the impact numbers in a project story",d:"E",pr:2,p:`Write <code>impact(text)</code> returning a sorted list of the quantified claims: percentages (<code>40%</code>), multipliers (<code>3x</code>), money (<code>$2M</code>, <code>$15k</code>, <code>$300</code>), and durations (<code>200ms</code>, <code>3 weeks</code>, <code>2 days</code>, <code>4 hours</code>). Return the matched strings exactly as written.`,
sig:"impact(text)",
T:[["impact('I cut p95 latency from 800ms to 200ms (75%), made batch jobs 3x faster, and saved $40k a year; it took 3 weeks.')","['$40k', '200ms', '3 weeks', '3x', '75%', '800ms']"],["impact('It went well and people liked it.')","[]"],["impact('$2M ARR, 1.5x, 12 days')","['$2M', '1.5x', '12 days']"]],
h:["One pattern with alternatives: r'\\$\\d+(?:\\.\\d+)?[kKmM]?|\\d+(?:\\.\\d+)?(?:%|x\\b|ms\\b| (?:days?|weeks?|hours?|months?)\\b)'."],
sol:R`import re

PAT = r"\$\d+(?:\.\d+)?[kKmM]?|\d+(?:\.\d+)?(?:%|x\b|ms\b| (?:days?|weeks?|hours?|months?)\b)"

def impact(text):
    return sorted(re.findall(PAT, text))`,
why:`"It went well" gives an interviewer nothing to remember. Numbers such as 75% faster, $40k saved or three weeks make your impact concrete, and they invite good follow-up questions.`,
w:["Describing effort instead of results.","Extract every quantified result and add more if there are none.",["Percentages","Multipliers","Money","Durations"],"If the list is empty, the story needs numbers."]});

P({id:"zb12",tp:"eng",c:"behav.project",t:"Separate your work from the team's",d:"E",pr:2,p:`Write <code>ownership(sentences)</code> returning <code>(mine, team, unclear)</code> lists of sentence indexes: "mine" if it contains I, I'm, I've, my or me (whole words, case-insensitive); else "team" if it contains we, our, us or the team; else "unclear". Then <code>score(sentences)</code> = round(100 × mine / total).`,
sig:"ownership(sentences)",st:R`def ownership(sentences):
    pass

def score(sentences):
    pass`,
setup:R`S = ["We built a new search service.", "I designed the ranking pipeline.", "The team launched it in March.", "Latency dropped by half.", "I ran the A/B test and presented the results."]`,
T:[["ownership(S)","([1, 4], [0, 2], [3])"],["score(S)","40"],["score(['We did it.', 'Our launch.'])","0"]],
h:["Tokenise into lowercase words; check set intersections."],
sol:R`import re

def ownership(sentences):
    mine, team, unclear = [], [], []
    for i, s in enumerate(sentences):
        words = set(re.findall(r"[a-z']+", s.lower()))
        if words & {"i", "i'm", "i've", "my", "me"}:
            mine.append(i)
        elif words & {"we", "our", "us"} or "the team" in s.lower():
            team.append(i)
        else:
            unclear.append(i)
    return mine, team, unclear

def score(sentences):
    return round(100 * len(ownership(sentences)[0]) / len(sentences))`,
why:`"Walk me through a project" is about your part. Saying "we" throughout hides what you did; rewrite team sentences into what you personally designed, decided or built.`,
w:["'We' in every sentence.","Classify sentences by who did the work.",["Tokenise","First person → mine","Team words → team","Score"],"Team context is fine; your contribution must be explicit."]});

// ---------- behav.amazon ----------
P({id:"zb13",tp:"eng",c:"behav.amazon",t:"Which leadership principles does a story show?",d:"M",pr:2,p:`Write <code>principles(story, lp)</code>: lp maps principle → keywords. Score each principle by the number of distinct keywords present (case-insensitive substring). Return the top two principles with score ≥ 1 as <code>[(principle, score)]</code>, sorted by score descending then name.`,
sig:"principles(story, lp)",
setup:R`LP = {"Customer Obsession": ["customer", "user", "complaint"], "Ownership": ["owned", "long-term", "on-call", "not my team"],
      "Dive Deep": ["logs", "root cause", "metrics", "traced"], "Bias for Action": ["quickly", "same day", "shipped", "reversible"],
      "Frugality": ["cost", "budget", "cheaper"]}
STORY = "A customer complaint showed duplicate charges. Although it was not my team, I owned it: I traced the logs to the root cause, shipped a fix the same day and added metrics."`,
T:[["principles(STORY, LP)","[('Dive Deep', 4), ('Bias for Action', 2)]"],["principles('I cut cost by moving to a cheaper instance.', LP)","[('Frugality', 2)]"],["principles('Nothing here.', LP)","[]"]],
h:["Distinct keyword hits per principle."],
sol:R`def principles(story, lp):
    low = story.lower()
    scores = [(p, sum(1 for k in kws if k in low)) for p, kws in lp.items()]
    scores = [s for s in scores if s[1] >= 1]
    return sorted(scores, key=lambda s: (-s[1], s[0]))[:2]`,
why:`One good story often shows several principles. Knowing the two it shows best tells you which questions to use it for, and stops you using the same story for everything.`,
w:["Hoping the interviewer spots the principle.","Tag each story with the principles it demonstrates most strongly.",["Score each principle","Keep positives","Top two"],"Pick stories so each principle has its own strong example."]});

P({id:"zb14",tp:"eng",c:"behav.amazon",t:"Story bank coverage",d:"E",pr:2,p:`Write <code>coverage(bank, needed)</code>: bank maps story → list of principles it covers; needed is a list of principles. Return <code>(uncovered, thin, overused)</code>: uncovered = needed principles with no story; thin = needed principles with exactly one story; overused = stories that cover more than 3 principles (likely to be stretched). All sorted.`,
sig:"coverage(bank, needed)",
setup:R`BANK = {"Billing outage": ["Ownership", "Dive Deep", "Bias for Action", "Customer Obsession"],
        "Cloud bill": ["Frugality", "Dive Deep"], "Mentoring Raj": ["Hire and Develop"], "Search launch": ["Deliver Results", "Customer Obsession"]}
NEED = ["Customer Obsession", "Ownership", "Dive Deep", "Frugality", "Earn Trust", "Disagree and Commit", "Deliver Results"]`,
T:[["coverage(BANK, NEED)","(['Disagree and Commit', 'Earn Trust'], ['Deliver Results', 'Frugality', 'Ownership'], ['Billing outage'])"],["coverage({}, ['A'])","(['A'], [], [])"],["coverage({'s': ['A', 'A2']}, ['A'])","([], ['A'], [])"]],
h:["Count stories per principle with a Counter."],
sol:R`from collections import Counter

def coverage(bank, needed):
    cnt = Counter(p for ps in bank.values() for p in set(ps))
    uncovered = sorted(p for p in needed if cnt[p] == 0)
    thin = sorted(p for p in needed if cnt[p] == 1)
    overused = sorted(s for s, ps in bank.items() if len(ps) > 3)
    return uncovered, thin, overused`,
why:`Amazon-style loops ask about many principles, and interviewers compare notes. Two stories per principle, with no single story stretched across everything, is a solid preparation target.`,
w:["Preparing three stories and improvising the rest.","Map stories to principles and find the gaps.",["Count stories per principle","Uncovered and thin","Stories stretched too far"],"Each interviewer may ask about different principles: keep a backup story."]});

// ---------- behav.questions ----------
P({id:"zb15",tp:"eng",c:"behav.questions",t:"Choose questions for each interviewer",d:"E",pr:2,p:`Write <code>pick_questions(bank, role, n=2)</code>: bank is a list of <code>(question, roles, priority)</code> with roles a set like {"engineer", "manager", "recruiter", "any"}. Return up to n questions suitable for the role (role in roles or "any" in roles), highest priority first; ties keep bank order.`,
sig:"pick_questions(bank, role, n=2)",
setup:R`QB = [("What does a typical week look like for the team?", {"engineer"}, 2),
      ("How do you measure success for this role in the first 6 months?", {"manager"}, 3),
      ("What's the next step in the process and the timeline?", {"recruiter"}, 3),
      ("What's the hardest technical problem the team solved recently?", {"engineer"}, 3),
      ("What would you change about how the team works?", {"any"}, 2),
      ("How are on-call and incidents handled?", {"engineer", "manager"}, 1)]`,
T:[["pick_questions(QB, 'engineer')","[\"What's the hardest technical problem the team solved recently?\", 'What does a typical week look like for the team?']"],["pick_questions(QB, 'manager', 3)","['How do you measure success for this role in the first 6 months?', 'What would you change about how the team works?', 'How are on-call and incidents handled?']"],["pick_questions(QB, 'ceo')","['What would you change about how the team works?']"]],
h:["sorted is stable: sort by -priority only."],
sol:R`def pick_questions(bank, role, n=2):
    ok = [(q, p) for q, roles, p in bank if role in roles or "any" in roles]
    return [q for q, _ in sorted(ok, key=lambda x: -x[1])][:n]`,
why:`Asking an engineer about day-to-day work and a manager about how success is measured gets better answers than asking everyone the same thing, and shows you understand their roles.`,
w:["Asking every interviewer 'what's the culture like?'","Prepare a bank and filter by who you're talking to.",["Filter by role","Sort by priority","Take the top few"],"Keep one 'any' question as a fallback."]});

P({id:"zb16",tp:"eng",c:"behav.questions",t:"Filter out weak questions",d:"E",pr:2,p:`Write <code>weak(question, stage)</code> returning a sorted list of reasons: "yes/no" if its first word is one of is, are, do, does, can, will, did (case-insensitive); "on the website" if it contains what does the company do, mission or founded; "too early" if stage is "first" and it mentions salary, vacation, pto or bonus; "about me" if it contains how did I do or any concerns about me. Apart from the first rule, look for the words anywhere in the question, also inside longer words.`,
sig:"weak(question, stage)",
T:[["weak('Do you like working here?', 'onsite')","['yes/no']"],["weak('Is there a bonus and how much PTO is there?', 'first')","['too early', 'yes/no']"],["[weak('What would make someone successful here in the first year?', 'first'), weak('So what does the company do?', 'onsite'), weak('Any concerns about me for this role?', 'onsite')]","[[], ['on the website'], ['about me']]"]],
h:["question.lower().split()[0] for the first word."],
sol:R`def weak(question, stage):
    q = question.lower()
    r = []
    if q.split() and q.split()[0] in {"is", "are", "do", "does", "can", "will", "did"}:
        r.append("yes/no")
    if any(k in q for k in ("what does the company do", "mission", "founded")):
        r.append("on the website")
    if stage == "first" and any(k in q for k in ("salary", "vacation", "pto", "bonus")):
        r.append("too early")
    if "how did i do" in q or "any concerns about me" in q:
        r.append("about me")
    return sorted(r)`,
why:`Your questions are part of the evaluation. Open, researched, role-specific questions signal interest; yes/no questions and things on the homepage waste your few minutes.`,
w:["'Do you like it here?'","Check each question against common weaknesses.",["Yes/no openers","Answerable by research","Wrong timing","Fishing for feedback"],"'Any concerns about me' can work late in a loop; it's flagged so you choose it deliberately."]});

// ---------- behav.leadership ----------
P({id:"zb17",tp:"eng",c:"behav.leadership",t:"Validate a RACI matrix",d:"E",pr:2,p:`A RACI matrix maps task → {person: letter} with letters R (responsible), A (accountable), C (consulted), I (informed). Write <code>raci_problems(matrix)</code> returning a sorted list of <code>(task, problem)</code>: "no A" or "multiple A" (exactly one A is required), "no R" (at least one R). Also <code>overloaded(matrix, limit=2)</code>: sorted people who are R on more than limit tasks.`,
sig:"raci_problems(matrix)",st:R`def raci_problems(matrix):
    pass

def overloaded(matrix, limit=2):
    pass`,
setup:R`M = {"API design": {"ana": "A", "bo": "R", "cy": "C"}, "Migration": {"bo": "R", "cy": "R"},
     "Launch comms": {"ana": "A", "dee": "A", "bo": "I"}, "Load test": {"bo": "R", "ana": "A"}, "Docs": {"bo": "R", "dee": "A"}}`,
T:[["raci_problems(M)","[('Launch comms', 'multiple A'), ('Launch comms', 'no R'), ('Migration', 'no A')]"],["overloaded(M)","['bo']"],["raci_problems({'t': {'x': 'A', 'y': 'R'}})","[]"]],
h:["Count letters per task with list(values).count('A')."],
sol:R`def raci_problems(matrix):
    out = []
    for task, roles in matrix.items():
        letters = list(roles.values())
        a = letters.count("A")
        if a == 0:
            out.append((task, "no A"))
        elif a > 1:
            out.append((task, "multiple A"))
        if "R" not in letters:
            out.append((task, "no R"))
    return sorted(out)

def overloaded(matrix, limit=2):
    cnt = {}
    for roles in matrix.values():
        for p, l in roles.items():
            if l == "R":
                cnt[p] = cnt.get(p, 0) + 1
    return sorted(p for p, c in cnt.items() if c > limit)`,
why:`Leading without authority often means making ownership explicit: one accountable person per task, someone actually doing it, and nobody quietly holding everything.`,
w:["'Everyone owns it' (so nobody does).","Check that each task has exactly one A and at least one R.",["Count A per task","Check R exists","Count R per person"],"Two accountable people is as bad as none."]});

P({id:"zb18",tp:"eng",c:"behav.leadership",t:"Split mentoring time fairly",d:"M",pr:2,p:`Write <code>allocate(hours, mentees)</code>: mentees maps name → weight (need). Give each mentee hours in proportion to weight, in whole half-hours (0.5 units): first give each floor(share × 2) / 2, then hand out the remaining half-hours one at a time to mentees with the largest remainders (ties alphabetical). Return a dict name → hours. Compare the remainders exactly (whole numbers are enough for that), because decimals can make two equal remainders look different.`,
sig:"allocate(hours, mentees)",
T:[["allocate(4, {'raj': 3, 'mia': 2, 'tom': 1})","{'raj': 2.0, 'mia': 1.5, 'tom': 0.5}"],["allocate(3, {'a': 1, 'b': 1, 'c': 1})","{'a': 1.0, 'b': 1.0, 'c': 1.0}"],["allocate(2, {'a': 1, 'b': 1, 'c': 1})","{'a': 1.0, 'b': 0.5, 'c': 0.5}"]],
h:["Work in half-hour units: units = hours × 2. This is the largest-remainder method."],
sol:R`def allocate(hours, mentees):
    units = round(hours * 2)
    total = sum(mentees.values())
    got = {m: units * w // total for m, w in mentees.items()}
    rest = {m: units * w % total for m, w in mentees.items()}      # whole numbers, so a tie is a tie
    left = units - sum(got.values())
    for m in sorted(rest, key=lambda m: (-rest[m], m))[:left]:
        got[m] += 1
    return {m: got[m] / 2 for m in mentees}`,
why:`Mentoring several people means deciding where your limited time goes. Proportional allocation with a fair rounding rule is the same maths as splitting seats or budget.`,
w:["Whoever asks loudest gets the time.","Share time by need, then round fairly.",["Convert to half-hour units","Floor each share","Hand out leftovers by largest remainder"],"Rounding each share on its own can add up to more hours than you have."]});

// ---------- behav.ambiguity ----------
P({id:"zb19",tp:"eng",c:"behav.ambiguity",t:"Prioritise with RICE",d:"E",pr:2,p:`RICE score = reach × impact × confidence / effort. Write <code>rice(items)</code> for items <code>(name, reach, impact, confidence, effort)</code> returning <code>[(name, score)]</code> sorted by score descending (ties by name), with scores rounded to 1. Effort 0 raises <code>ValueError</code>.`,
sig:"rice(items)",
setup:R`ITEMS = [("Fix signup bug", 5000, 2, 0.9, 1), ("Dark mode", 20000, 0.5, 0.8, 4), ("New billing system", 3000, 3, 0.5, 10), ("Faster search", 15000, 1, 0.7, 3)]
def zero():
    try:
        rice([("x", 1, 1, 1, 0)])
    except ValueError:
        return "error"`,
T:[["rice(ITEMS)","[('Fix signup bug', 9000.0), ('Faster search', 3500.0), ('Dark mode', 2000.0), ('New billing system', 450.0)]"],["zero()","'error'"],["rice([])","[]"]],
h:["Validate effort first."],
sol:R`def rice(items):
    out = []
    for name, reach, impact, conf, effort in items:
        if effort <= 0:
            raise ValueError("effort must be positive")
        out.append((name, round(reach * impact * conf / effort, 1)))
    return sorted(out, key=lambda x: (-x[1], x[0]))`,
why:`When everything is urgent, a simple scoring model turns arguments into a discussion about inputs ("is reach really 20,000?"), which is the answer interviewers want for ambiguity questions.`,
w:["Prioritising by who asked most recently.","Score each item on reach, impact, confidence and effort.",["Compute the score","Sort","Discuss the inputs"],"Low confidence should pull big, uncertain projects down."]});

P({id:"zb20",tp:"eng",c:"behav.ambiguity",t:"Sort tasks into an Eisenhower matrix",d:"E",pr:2,p:`Tasks are <code>(name, due_in_days, impact)</code> with impact 1–5. Urgent = due in 2 days or less; important = impact ≥ 4. Write <code>eisenhower(tasks)</code> returning a dict with keys "do" (urgent and important), "schedule" (important only), "delegate" (urgent only), "drop" (neither), each a list of names sorted by due date then name.`,
sig:"eisenhower(tasks)",
setup:R`T = [("Fix prod alert", 0, 5), ("Write design doc", 7, 5), ("Reply to vendor survey", 1, 1), ("Update team wiki", 14, 2), ("Prep demo", 2, 4), ("Book offsite room", 2, 2)]`,
T:[["eisenhower(T)","{'do': ['Fix prod alert', 'Prep demo'], 'schedule': ['Write design doc'], 'delegate': ['Reply to vendor survey', 'Book offsite room'], 'drop': ['Update team wiki']}"],["eisenhower([])","{'do': [], 'schedule': [], 'delegate': [], 'drop': []}"],["eisenhower([('a', 3, 4)])['schedule']","['a']"]],
h:["Sort tasks first, then append to buckets."],
sol:R`def eisenhower(tasks):
    out = {"do": [], "schedule": [], "delegate": [], "drop": []}
    for name, due, impact in sorted(tasks, key=lambda t: (t[1], t[0])):
        urgent, important = due <= 2, impact >= 4
        key = "do" if urgent and important else "schedule" if important else "delegate" if urgent else "drop"
        out[key].append(name)
    return out`,
why:`Under pressure, urgent-but-unimportant work crowds out important work. Saying out loud what you'd schedule, delegate or drop is a strong answer to "how do you handle competing priorities?"`,
w:["Doing whatever arrived last.","Classify by urgency and importance.",["Decide urgency and importance","Bucket","Order by due date"],"Important-not-urgent work (the design doc) is where impact comes from."]});

// ---------- behav.feedback ----------
P({id:"zb21",tp:"eng",c:"behav.feedback",t:"Format feedback with SBI",d:"E",pr:2,p:`Write <code>sbi(situation, behavior, impact, request=None)</code> returning one string: "In {situation}, you {behavior}. The impact was {impact}." plus " Could you {request}?" when a request is given. Strip trailing full stops from the parts. Raise <code>ValueError("vague")</code> if behavior contains always, never, attitude or lazy (case-insensitive, whole words).`,
sig:"sbi(situation, behavior, impact, request=None)",
setup:R`def vague():
    try:
        sbi("standup", "always interrupt people", "x")
    except ValueError as e:
        return str(e)`,
T:[["sbi('Tuesday’s design review', 'cut off Priya twice while she presented the data model.', 'we never heard her concern about indexes', 'let presenters finish before jumping in')","'In Tuesday’s design review, you cut off Priya twice while she presented the data model. The impact was we never heard her concern about indexes. Could you let presenters finish before jumping in?'"],["sbi('the launch', 'wrote a clear rollback plan', 'on-call recovered in 5 minutes')","'In the launch, you wrote a clear rollback plan. The impact was on-call recovered in 5 minutes.'"],["vague()","'vague'"]],
h:["str.rstrip('.') on each part."],
sol:R`import re

def sbi(situation, behavior, impact, request=None):
    if re.search(r"\b(always|never|attitude|lazy)\b", behavior, re.I):
        raise ValueError("vague")
    s, b, i = (x.rstrip(".") for x in (situation, behavior, impact))
    out = f"In {s}, you {b}. The impact was {i}."
    if request:
        out += f" Could you {request.rstrip('.?')}?"
    return out`,
why:`Situation–Behaviour–Impact keeps feedback about one observable event and its effect, not someone's character. It's easier to hear and easier to act on, for praise as well as criticism.`,
w:["'You're always rude in meetings.'","Name the situation, the observable behaviour and its impact.",["Reject character judgements","Build the sentence","Add a request"],"'Always' and 'never' turn a specific event into a judgement."]});

P({id:"zb22",tp:"eng",c:"behav.feedback",t:"Turn review comments into actions",d:"M",pr:2,p:`Write <code>triage(comments)</code>: comments are strings. Classify each as "praise" (contains great, nice, love, thanks), "blocking" (contains must, security, bug, breaks, wrong), "suggestion" (contains consider, maybe, could, nit, optional) or "question" (ends with ?), checking blocking first, then question, then suggestion, then praise; otherwise "other". Return a dict category → count (only categories present) and the list of blocking comments.`,
sig:"triage(comments)",
setup:R`C = ["This breaks pagination when the page size is 0.", "Nice test coverage!", "Consider extracting this into a helper.", "Why do we retry here?",
     "nit: trailing whitespace", "This must check the user's tenant before returning data.", "LGTM"]`,
T:[["triage(C)","({'blocking': 2, 'praise': 1, 'suggestion': 2, 'question': 1, 'other': 1}, ['This breaks pagination when the page size is 0.', \"This must check the user's tenant before returning data.\"])"],["triage([])","({}, [])"],["triage(['Could this be a bug?'])","({'blocking': 1}, ['Could this be a bug?'])"]],
h:["Order of checks matters: blocking wins."],
sol:R`def kind(c):
    low = c.lower()
    if any(k in low for k in ("must", "security", "bug", "breaks", "wrong")):
        return "blocking"
    if low.rstrip().endswith("?"):
        return "question"
    if any(k in low for k in ("consider", "maybe", "could", "nit", "optional")):
        return "suggestion"
    if any(k in low for k in ("great", "nice", "love", "thanks")):
        return "praise"
    return "other"

def triage(comments):
    counts, blocking = {}, []
    for c in comments:
        k = kind(c)
        counts[k] = counts.get(k, 0) + 1
        if k == "blocking":
            blocking.append(c)
    return counts, blocking`,
why:`Receiving feedback well starts with sorting it: fix what blocks, answer questions, weigh suggestions, and don't treat a nit like a rejection. Labelled comments (nit:, blocking:) make this easier for everyone.`,
w:["Treating every comment as equally urgent.","Classify comments and handle blocking ones first.",["Define categories","Check in priority order","Count and list blockers"],"A question that mentions a bug is still blocking."]});

// ---------- behav.weakness ----------
P({id:"zb23",tp:"eng",c:"behav.weakness",t:"Check a weakness answer",d:"E",pr:2,p:`Write <code>weakness_check(answer)</code> returning a sorted list of problems: "humblebrag" if it contains perfectionist, work too hard, care too much or too detail-oriented; "no action" if none of started, practising, practicing, use, set up, asked, took, now appear; "no evidence" if there's no digit (no measurable progress); "core skill" if it contains coding, communication or teamwork together with "bad at" or "can't" (a weakness that rules you out). All case-insensitive. Look for the words anywhere in the answer, also inside longer words.`,
sig:"weakness_check(answer)",
T:[["weakness_check(\"I'm a perfectionist and I work too hard.\")","['humblebrag', 'no action', 'no evidence']"],["weakness_check('I used to over-commit in sprint planning. I now use last sprint\\'s velocity and keep 20% buffer; we missed 1 sprint goal this quarter instead of 4.')","[]"],["weakness_check(\"Honestly I'm bad at communication.\")","['core skill', 'no action', 'no evidence']"]],
h:["Build the list with independent ifs, then sort."],
sol:R`def weakness_check(answer):
    a = answer.lower()
    p = []
    if any(k in a for k in ("perfectionist", "work too hard", "care too much", "too detail-oriented")):
        p.append("humblebrag")
    if not any(k in a for k in ("started", "practising", "practicing", "use", "set up", "asked", "took", "now")):
        p.append("no action")
    if not any(ch.isdigit() for ch in a):
        p.append("no evidence")
    if any(k in a for k in ("coding", "communication", "teamwork")) and ("bad at" in a or "can't" in a):
        p.append("core skill")
    return sorted(p)`,
why:`A good weakness answer is real but not disqualifying, and shows a concrete habit you've built plus evidence it's working. Humblebrags are noticed immediately.`,
w:["'I'm a perfectionist.'","Name a real weakness, the action you're taking and proof of progress.",["Spot humblebrags","Look for actions","Look for numbers","Avoid core-skill gaps"],"Self-awareness plus a fix is the point of the question."]});

P({id:"zb24",tp:"eng",c:"behav.weakness",t:"Plan how to close skill gaps",d:"M",pr:2,p:`Write <code>gap_plan(required, have, hours_per_week)</code>: required maps skill → (importance 1–5, hours to learn); have is a set. For missing skills, order by importance descending, then hours ascending, then name, then schedule them back to back at hours_per_week. Return a list of <code>(skill, start_week, end_week)</code> with weeks starting at 1 (end_week = ceil of cumulative hours / hours_per_week, start_week = the week the skill's first hour falls in).`,
sig:"gap_plan(required, have, hours_per_week)",
setup:R`REQ = {"python": (5, 40), "sql": (4, 15), "docker": (3, 10), "kubernetes": (3, 25), "system design": (5, 30)}`,
T:[["gap_plan(REQ, {'python'}, 10)","[('system design', 1, 3), ('sql', 4, 5), ('docker', 5, 6), ('kubernetes', 6, 8)]"],["gap_plan(REQ, set(REQ), 5)","[]"],["gap_plan({'a': (1, 3)}, set(), 2)","[('a', 1, 2)]"]],
h:["start_week = floor(done / hpw) + 1 before adding the skill's hours."],
sol:R`import math

def gap_plan(required, have, hours_per_week):
    todo = sorted((s for s in required if s not in have), key=lambda s: (-required[s][0], required[s][1], s))
    plan, done = [], 0
    for s in todo:
        start = done // hours_per_week + 1
        done += required[s][1]
        plan.append((s, start, math.ceil(done / hours_per_week)))
    return plan`,
why:`"What's your biggest gap?" lands well when followed by a plan with dates. The same plan is how you'd prepare for a new role or a promotion.`,
w:["'I'll learn it eventually.'","Order gaps by importance and cost, then put them on a calendar.",["Find missing skills","Sort by importance then effort","Assign weeks"],"Importance first, then quick wins among equally important skills."]});

// ---------- career.projects ----------
P({id:"zb25",tp:"eng",c:"career.projects",t:"Check a portfolio project's README",d:"E",pr:2,p:`Write <code>readme_check(md)</code> returning a sorted list of what's missing from: "title" (a line starting with "# "), "install" (a heading containing install or setup), "usage" (a heading containing usage or example), "screenshot" (an image <code>![</code>), "tests" (the text test anywhere, also inside words such as tests or pytest), "license" (license anywhere), "demo link" (http:// or https://). Headings are lines starting with "#"; checks are case-insensitive.`,
sig:"readme_check(md)",
setup:R`MD = """# Tiny URL shortener
A FastAPI service with Redis.

## Setup
pip install -r requirements.txt

## Usage
curl -X POST localhost:8000/shorten

![diagram](docs/arch.png)

Run pytest to test. Live demo: https://short.example.dev"""`,
T:[["readme_check(MD)","['license']"],["readme_check('my project')","['demo link', 'install', 'license', 'screenshot', 'tests', 'title', 'usage']"],["readme_check('# X\\n## Installation\\n## Examples\\n![a](b.png) tests MIT License https://x.dev')","[]"]],
h:["Collect heading lines first."],
sol:R`def readme_check(md):
    lines = md.splitlines()
    low = md.lower()
    heads = [l.lower() for l in lines if l.startswith("#")]
    missing = []
    if not any(l.startswith("# ") for l in lines):
        missing.append("title")
    if not any("install" in h or "setup" in h for h in heads):
        missing.append("install")
    if not any("usage" in h or "example" in h for h in heads):
        missing.append("usage")
    if "![" not in md:
        missing.append("screenshot")
    if "test" not in low:
        missing.append("tests")
    if "license" not in low:
        missing.append("license")
    if "http://" not in low and "https://" not in low:
        missing.append("demo link")
    return sorted(missing)`,
why:`Reviewers spend under a minute on a portfolio repo. A README with what it is, how to run it, a picture, tests and a live link turns a code dump into evidence of engineering habits.`,
w:["A repo with no README.","Check for the sections a reviewer looks for.",["Title","Setup and usage","Screenshot","Tests, license, demo"],"The README is the project's first impression."]});

P({id:"zb26",tp:"eng",c:"career.projects",t:"Rank project ideas for a portfolio",d:"E",pr:2,p:`Write <code>rank_projects(ideas, target_skills)</code>: ideas are dicts with name, skills (list), weeks and deployed (bool, whether it will run publicly). Score = 2 × (number of target skills covered) + 3 if deployed − weeks // 4. Return <code>[(name, score)]</code> sorted by score descending then name.`,
sig:"rank_projects(ideas, target_skills)",
setup:R`IDEAS = [{"name": "Todo app", "skills": ["react"], "weeks": 1, "deployed": False},
         {"name": "Rate-limited URL shortener", "skills": ["python", "redis", "docker", "sql"], "weeks": 3, "deployed": True},
         {"name": "Distributed KV store", "skills": ["python", "raft", "testing"], "weeks": 10, "deployed": False},
         {"name": "RAG over docs", "skills": ["python", "llm", "sql"], "weeks": 4, "deployed": True}]
TARGET = {"python", "sql", "docker", "redis", "llm", "testing"}`,
T:[["rank_projects(IDEAS, TARGET)","[('Rate-limited URL shortener', 11), ('RAG over docs', 8), ('Distributed KV store', 2), ('Todo app', 0)]"],["rank_projects([], TARGET)","[]"],["rank_projects(IDEAS, set())[0][0]","'Rate-limited URL shortener'"]],
h:["len(set(skills) & target_skills)."],
sol:R`def rank_projects(ideas, target_skills):
    out = []
    for i in ideas:
        score = 2 * len(set(i["skills"]) & set(target_skills)) + (3 if i["deployed"] else 0) - i["weeks"] // 4
        out.append((i["name"], score))
    return sorted(out, key=lambda x: (-x[1], x[0]))`,
why:`One deployed project that uses the skills on your target job postings beats five tutorial clones. Scoring ideas makes the trade-off between ambition and finishing explicit.`,
w:["Building whatever seems fun.","Score ideas by relevant skills, deployment and time cost.",["Skill overlap","Bonus for deploying","Penalty for long projects","Sort"],"A long project you never finish scores zero in practice."]});

// ---------- career.network ----------
P({id:"zb27",tp:"eng",c:"career.network",t:"Schedule follow-ups for your contacts",d:"E",pr:2,p:`Write <code>due_followups(contacts, today)</code>: contacts are <code>(name, last_contact_iso, strength)</code> with strength "close" (every 30 days), "warm" (every 60) or "cold" (every 120). Return <code>[(name, days_overdue)]</code> for contacts whose next follow-up date is today or earlier, most overdue first (ties by name).`,
sig:"due_followups(contacts, today)",
setup:R`C = [("Ana", "2024-05-01", "close"), ("Bo", "2024-04-15", "warm"), ("Cy", "2024-03-01", "cold"), ("Dee", "2024-05-20", "warm"), ("Eli", "2024-05-02", "close")]`,
T:[["due_followups(C, '2024-06-01')","[('Ana', 1), ('Eli', 0)]"],["due_followups(C, '2024-01-01')","[]"],["due_followups([('X', '2024-01-01', 'close')], '2024-01-31')","[('X', 0)]"]],
h:["date.fromisoformat and timedelta(days=…)."],
sol:R`from datetime import date, timedelta

GAP = {"close": 30, "warm": 60, "cold": 120}

def due_followups(contacts, today):
    t = date.fromisoformat(today)
    out = []
    for name, last, strength in contacts:
        due = date.fromisoformat(last) + timedelta(days=GAP[strength])
        if due <= t:
            out.append((name, (t - due).days))
    return sorted(out, key=lambda x: (-x[1], x[0]))`,
why:`Most referrals come from people you kept in touch with before you needed anything. A simple cadence keeps your network warm without it feeling transactional.`,
w:["Contacting people only when job hunting.","Track the last contact and follow up on a cadence.",["Gap by relationship strength","Next due date","Overdue days","Sort"],"Due today counts as due."]});

P({id:"zb28",tp:"eng",c:"career.network",t:"Review a cold outreach message",d:"E",pr:2,p:`Write <code>outreach_check(msg, name, company)</code> returning a sorted list of problems: "too long" over 120 words; "not personal" if neither the person's name nor the company appears; "no ask" if there's no question mark; "big ask" if it asks for a referral or job in the message (contains refer, referral or job opening) without also mentioning a short call or chat ("15 minutes", "20 minutes", "quick call", "quick chat"); "attachment" if it mentions attached or resume. Look for the words and the names anywhere in the message, also inside longer words; upper and lower case count the same.`,
sig:"outreach_check(msg, name, company)",
setup:R`GOOD = "Hi Priya, I enjoyed your talk on Ledgerly's reconciliation pipeline. I'm building something similar and I'm stuck on idempotency keys. Would you have 15 minutes for a quick chat next week?"
BAD = "Hello, I am looking for a job. Please refer me to a job opening at your company. My resume is attached."`,
T:[["outreach_check(GOOD, 'Priya', 'Ledgerly')","[]"],["outreach_check(BAD, 'Priya', 'Ledgerly')","['attachment', 'big ask', 'no ask', 'not personal']"],["outreach_check('word ' * 130 + 'Priya?', 'Priya', 'X')","['too long']"]],
h:["Lowercase once; check each rule independently."],
sol:R`def outreach_check(msg, name, company):
    low = msg.lower()
    p = []
    if len(msg.split()) > 120:
        p.append("too long")
    if name.lower() not in low and company.lower() not in low:
        p.append("not personal")
    if "?" not in msg:
        p.append("no ask")
    small = any(k in low for k in ("15 minutes", "20 minutes", "quick call", "quick chat"))
    if any(k in low for k in ("refer", "referral", "job opening")) and not small:
        p.append("big ask")
    if "attached" in low or "resume" in low:
        p.append("attachment")
    return sorted(p)`,
why:`Short, specific messages with a small ask get replies; generic "please refer me" messages with a CV attached get ignored. The referral comes later, after a conversation.`,
w:["Copy-paste messages asking for referrals.","Check length, personalisation and the size of the ask.",["Word count","Name or company","A question","Small ask","No attachments"],"Ask for advice first; referrals follow."]});

// ---------- career.levels ----------
P({id:"zb29",tp:"eng",c:"career.levels",t:"Estimate level from scope signals",d:"M",pr:2,p:`Write <code>estimate_level(evidence)</code>: evidence is a list of <code>(scope, count)</code> with scope "task", "feature", "project", "multi-team" or "org". Each scope has a level: task 1, feature 2, project 3, multi-team 4, org 5. The estimated level is the highest level with at least 2 pieces of evidence at that level or above (count all evidence at higher scopes too). Return <code>(level, name)</code> with names 1 Junior, 2 Mid, 3 Senior, 4 Staff, 5 Principal, or (0, "insufficient") if no level qualifies.`,
sig:"estimate_level(evidence)",
T:[["estimate_level([('task', 10), ('feature', 4), ('project', 1)])","(2, 'Mid')"],["estimate_level([('feature', 3), ('project', 1), ('multi-team', 1)])","(3, 'Senior')"],["[estimate_level([('org', 1)]), estimate_level([])]","[(0, 'insufficient'), (0, 'insufficient')]"]],
h:["For each level from 5 down, sum counts with level ≥ L."],
sol:R`LV = {"task": 1, "feature": 2, "project": 3, "multi-team": 4, "org": 5}
NAMES = {1: "Junior", 2: "Mid", 3: "Senior", 4: "Staff", 5: "Principal"}

def estimate_level(evidence):
    for L in range(5, 0, -1):
        if sum(c for s, c in evidence if LV[s] >= L) >= 2:
            return L, NAMES[L]
    return 0, "insufficient"`,
why:`Levels are mostly about scope: the size of problem you can own end to end. One multi-team project isn't a pattern yet, which is why promotion committees look for repeated evidence.`,
w:["Equating years of experience with level.","Find the largest scope you've shown repeatedly.",["Map scope to level","Count evidence at or above each level","Take the highest with two pieces"],"Higher-scope work also counts as evidence for lower levels."]});

P({id:"zb30",tp:"eng",c:"career.levels",t:"Promotion packet: evidence per competency",d:"E",pr:2,p:`Write <code>packet_gaps(items, competencies, need=2)</code>: items are <code>(title, [competencies it shows], impact_number_or_None)</code>. Return <code>(gaps, weak)</code>: gaps = sorted competencies with fewer than <code>need</code> items; weak = sorted titles with no impact number.`,
sig:"packet_gaps(items, competencies, need=2)",
setup:R`ITEMS = [("Led search migration", ["technical", "execution", "leadership"], 35), ("Mentored two new hires", ["leadership"], None),
         ("Cut CI time", ["technical", "execution"], 60), ("Wrote on-call guide", ["communication"], None)]
COMP = ["technical", "execution", "leadership", "communication", "influence"]`,
T:[["packet_gaps(ITEMS, COMP)","(['communication', 'influence'], ['Mentored two new hires', 'Wrote on-call guide'])"],["packet_gaps(ITEMS, COMP, need=1)","(['influence'], ['Mentored two new hires', 'Wrote on-call guide'])"],["packet_gaps([], ['x'])","(['x'], [])"]],
h:["Count items per competency."],
sol:R`def packet_gaps(items, competencies, need=2):
    cnt = {c: 0 for c in competencies}
    for _, comps, _ in items:
        for c in comps:
            if c in cnt:
                cnt[c] += 1
    gaps = sorted(c for c, n in cnt.items() if n < need)
    weak = sorted(t for t, _, imp in items if imp is None)
    return gaps, weak`,
why:`Promotions go to people who can show evidence for every expectation of the next level. Tracking it as you go makes gaps visible months early, while there's still time to close them.`,
w:["Writing the packet the week it's due.","Map evidence to competencies and find thin areas.",["Count evidence per competency","Find gaps","Flag items without measurable impact"],"Evidence without impact numbers is weaker."]});

// ---------- career.learning ----------
P({id:"zb31",tp:"eng",c:"career.learning",t:"Spaced repetition with SM-2",d:"M",pr:2,p:`Write <code>sm2(grades)</code> returning the list of intervals (days) after each review for a card with grades 0–5. Start with ease 2.5, repetitions 0. If grade ≥ 3: interval = 1 for the first repetition, 6 for the second, else round(prev_interval × ease); repetitions += 1. If grade &lt; 3: repetitions = 0, interval = 1. After each review: ease += 0.1 − (5 − g)(0.08 + (5 − g)·0.02), minimum 1.3.`,
sig:"sm2(grades)",
T:[["sm2([5, 5, 5, 5])","[1, 6, 16, 45]"],["sm2([4, 4, 2, 4, 4, 4])","[1, 6, 1, 1, 6, 13]"],["sm2([])","[]"]],
h:["Keep ease, reps and interval as running state."],
sol:R`def sm2(grades):
    ease, reps, interval = 2.5, 0, 0
    out = []
    for g in grades:
        if g >= 3:
            if reps == 0:
                interval = 1
            elif reps == 1:
                interval = 6
            else:
                interval = round(interval * ease)
            reps += 1
        else:
            reps, interval = 0, 1
        ease = max(1.3, ease + 0.1 - (5 - g) * (0.08 + (5 - g) * 0.02))
        out.append(interval)
    return out`,
why:`Reviewing just before you'd forget makes material stick with far less total time. Anki uses a variant of SM-2, and it's ideal for patterns, complexities and system design numbers.`,
w:["Re-reading notes the night before.","Space reviews further apart as recall gets easier.",["First intervals 1 and 6 days","Then multiply by ease","Reset on a failed recall","Adjust ease"],"A failed review resets the interval but keeps the lowered ease."]});

P({id:"zb32",tp:"eng",c:"career.learning",t:"Leitner boxes",d:"E",pr:2,p:`Cards live in boxes 1–5; box k is reviewed every 2^(k−1) days (box 1 daily, box 5 every 16 days). Write <code>leitner(cards, results, day)</code>: cards maps card → box; results maps card → True/False for today's review. Only cards due on <code>day</code> (day % 2^(box−1) == 0) are reviewed: correct moves up a box (max 5), wrong goes back to box 1. Return <code>(new_boxes, reviewed_sorted)</code>.`,
sig:"leitner(cards, results, day)",
setup:R`CARDS = {"two pointers": 1, "heap": 2, "LRU": 3, "consistent hashing": 5, "BFS": 4}
RES = {"two pointers": True, "heap": False, "LRU": True, "consistent hashing": True, "BFS": True}`,
T:[["leitner(CARDS, RES, 4)","({'two pointers': 2, 'heap': 1, 'LRU': 4, 'consistent hashing': 5, 'BFS': 4}, ['LRU', 'heap', 'two pointers'])"],["leitner(CARDS, RES, 3)","({'two pointers': 2, 'heap': 2, 'LRU': 3, 'consistent hashing': 5, 'BFS': 4}, ['two pointers'])"],["leitner({'x': 5}, {'x': True}, 16)","({'x': 5}, ['x'])"]],
h:["Cards not reviewed keep their box."],
sol:R`def leitner(cards, results, day):
    new, reviewed = dict(cards), []
    for c, box in cards.items():
        if day % 2 ** (box - 1) == 0:
            reviewed.append(c)
            new[c] = min(5, box + 1) if results.get(c) else 1
    return new, sorted(reviewed)`,
why:`Leitner boxes are spaced repetition you can run with index cards: what you know drifts to rarely-reviewed boxes, and what you miss comes back daily.`,
w:["Reviewing every card every day.","Review a box on its schedule; move cards by result.",["Which boxes are due","Promote correct","Demote wrong","Leave others"],"Missing a card in box 4 sends it all the way back to box 1."]});

// ---------- career.trends ----------
P({id:"zb33",tp:"eng",c:"career.trends",t:"Which skills are growing in job postings?",d:"E",pr:2,p:`Write <code>growth(last_year, this_year, min_count=20)</code>: both map skill → number of postings. For skills with at least min_count postings this year, compute growth % = (this − last) / last × 100 (skills new this year, with last = 0, get "new"). Return a list of <code>(skill, growth)</code> with growth rounded to a whole number. Sort by this rounded growth, highest first ("new" comes before all numbers), ties by name.`,
sig:"growth(last_year, this_year, min_count=20)",
setup:R`LY = {"python": 400, "kubernetes": 120, "rust": 15, "llm": 30, "jquery": 80, "terraform": 60}
TY = {"python": 440, "kubernetes": 150, "rust": 24, "llm": 210, "jquery": 40, "terraform": 66, "vector db": 35, "cobol": 5}`,
T:[["growth(LY, TY)","[('vector db', 'new'), ('llm', 600), ('rust', 60), ('kubernetes', 25), ('python', 10), ('terraform', 10), ('jquery', -50)]"],["growth(LY, TY, 200)","[('llm', 600), ('python', 10)]"],["growth({}, {})","[]"]],
h:["Sort key: (0 if new else 1, -growth, name)."],
sol:R`def growth(last_year, this_year, min_count=20):
    out = []
    for s, n in this_year.items():
        if n < min_count:
            continue
        last = last_year.get(s, 0)
        out.append((s, "new" if last == 0 else round((n - last) / last * 100)))
    return sorted(out, key=lambda x: (0, 0, x[0]) if x[1] == "new" else (1, -x[1], x[0]))`,
why:`Trends are best read from data, not headlines: count postings that mention a skill over time. The minimum count filters out noise from tiny numbers (15 → 24 is +60% but still rare).`,
w:["Chasing every hyped framework.","Measure growth in demand, ignoring tiny counts.",["Filter by volume","Compute growth","Mark new skills","Sort"],"Big growth from a tiny base means little."]});

P({id:"zb34",tp:"eng",c:"career.trends",t:"Match your skills against target postings",d:"E",pr:2,p:`Write <code>skill_gap(postings, mine, top=3)</code>: postings is a list of skill lists (one per job ad). Count how many postings mention each skill. Return <code>(coverage_pct, missing)</code>: coverage_pct = percentage of postings where you have at least 70% of the listed skills (rounded to whole number); missing = up to <code>top</code> skills you lack, most frequently requested first (ties by name), as <code>(skill, count)</code>.`,
sig:"skill_gap(postings, mine, top=3)",
setup:R`POST = [["python", "sql", "aws", "docker"], ["python", "kubernetes", "aws", "terraform"], ["python", "sql", "airflow"],
        ["go", "kubernetes", "aws"], ["python", "sql", "llm", "aws"]]
MINE = {"python", "sql", "docker", "airflow"}`,
T:[["skill_gap(POST, MINE)","(40, [('aws', 4), ('kubernetes', 2), ('go', 1)])"],["skill_gap(POST, MINE | {'aws', 'kubernetes'})","(80, [('go', 1), ('llm', 1), ('terraform', 1)])"],["skill_gap([], MINE)","(0, [])"]],
h:["Counter over all postings' skills."],
sol:R`from collections import Counter

def skill_gap(postings, mine, top=3):
    if not postings:
        return 0, []
    ok = sum(1 for p in postings if len(set(p) & mine) >= 0.7 * len(p))
    cnt = Counter(s for p in postings for s in set(p))
    missing = sorted(((s, c) for s, c in cnt.items() if s not in mine), key=lambda x: (-x[1], x[0]))[:top]
    return round(100 * ok / len(postings)), missing`,
why:`Collect 20 postings for the role you want and count. The skills that appear in most of them and that you lack are your learning plan; everything else can wait.`,
w:["Learning whatever is trending on social media.","Count demand across real postings and compare with your skills.",["Count skills across postings","Coverage per posting","Most-requested missing skills"],"One skill (here aws) can unlock most postings."]});

// ---------- career.process ----------
P({id:"zb35",tp:"eng",c:"career.process",t:"Your application funnel",d:"E",pr:2,p:`Applications are dicts with a <code>stage</code> (use only this key; there may be no company): one of applied, screen, technical, onsite, offer, or <code>rejected_at_</code> followed by a stage name, like <code>rejected_at_screen</code>. A stage reached counts for every earlier stage too (an offer also reached screen, technical and onsite; rejected_at_technical reached screen and technical). Write <code>funnel(apps)</code> returning a list of <code>(stage, count, pct_of_previous)</code> for applied, screen, technical, onsite, offer, where pct is rounded to whole numbers (None for applied). If nobody reached the previous stage, the percentage is 0.`,
sig:"funnel(apps)",
setup:R`APPS = [{"stage": "applied"}] * 20 + [{"stage": "rejected_at_screen"}] * 6 + [{"stage": "rejected_at_technical"}] * 5 + [{"stage": "rejected_at_onsite"}] * 3 + [{"stage": "offer"}] * 2 + [{"stage": "screen"}] * 2`,
T:[["funnel(APPS)","[('applied', 38, None), ('screen', 18, 47), ('technical', 10, 56), ('onsite', 5, 50), ('offer', 2, 40)]"],["funnel([{'stage': 'offer'}])","[('applied', 1, None), ('screen', 1, 100), ('technical', 1, 100), ('onsite', 1, 100), ('offer', 1, 100)]"],["funnel([{'stage': 'applied'}])[1]","('screen', 0, 0)"]],
h:["Strip 'rejected_at_' and map stages to an index."],
sol:R`STAGES = ["applied", "screen", "technical", "onsite", "offer"]

def funnel(apps):
    counts = [0] * len(STAGES)
    for a in apps:
        reached = STAGES.index(a["stage"].removeprefix("rejected_at_"))
        for i in range(reached + 1):
            counts[i] += 1
    out = []
    for i, s in enumerate(STAGES):
        pct = None if i == 0 else (round(100 * counts[i] / counts[i - 1]) if counts[i - 1] else 0)
        out.append((s, counts[i], pct))
    return out`,
why:`Treat a job search like a product funnel. A low applied→screen rate means the CV or targeting needs work; a low technical→onsite rate means more coding practice. Fix the weakest step.`,
w:["Applying to more places and hoping.","Measure conversion at each stage and fix the weakest.",["Map each application to the furthest stage","Count cumulatively","Conversion from the previous stage"],"Rejected at a stage still reached that stage."]});

P({id:"zb36",tp:"eng",c:"career.process",t:"Line up offers to arrive together",d:"M",pr:2,p:`Each company has a process length in days from the first call to an offer. Write <code>start_dates(lengths, target, today)</code> returning, for each company, the ISO date to start its process so its offer arrives on the ISO <code>target</code> date; if that start date is before today (the <code>today</code> argument), use today and report the actual offer date. Return a sorted list of <code>(company, start, expected_offer)</code>.`,
sig:"start_dates(lengths, target, today)",
setup:R`L = {"Ledgerly": 21, "BigCo": 45, "Startup": 10, "MidCorp": 30}`,
T:[["start_dates(L, '2024-10-15', '2024-09-10')","[('BigCo', '2024-09-10', '2024-10-25'), ('Ledgerly', '2024-09-24', '2024-10-15'), ('MidCorp', '2024-09-15', '2024-10-15'), ('Startup', '2024-10-05', '2024-10-15')]"],["start_dates({'A': 5}, '2024-01-10', '2024-01-01')","[('A', '2024-01-05', '2024-01-10')]"],["start_dates({}, '2024-01-10', '2024-01-01')","[]"]],
h:["start = target − length; clamp to today."],
sol:R`from datetime import date, timedelta

def start_dates(lengths, target, today):
    t, now = date.fromisoformat(target), date.fromisoformat(today)
    out = []
    for c, n in lengths.items():
        start = max(now, t - timedelta(days=n))
        out.append((c, start.isoformat(), (start + timedelta(days=n)).isoformat()))
    return sorted(out)`,
why:`Offers that arrive weeks apart can't be compared or used in negotiation. Starting slow processes first and fast ones later lets offers land in the same week.`,
w:["Applying everywhere on the same day.","Work backwards from a target date using each company's process length.",["Subtract process length","Clamp to today","Report the expected offer date"],"Slow processes (big companies) must start first."]});

// ---------- career.onboarding ----------
P({id:"zb37",tp:"eng",c:"career.onboarding",t:"Build a 30-60-90 day plan",d:"E",pr:2,p:`Tasks are <code>(name, kind)</code> with kind learn, meet, ship, improve or lead. Write <code>plan_30_60_90(tasks)</code> returning a dict with keys 30, 60 and 90: learn and meet go to 30, ship to 60, improve and lead to 90; unknown kinds go to 60. Keep input order within each bucket. Also <code>balance(plan)</code>: a sorted list of buckets with no tasks.`,
sig:"plan_30_60_90(tasks)",st:R`def plan_30_60_90(tasks):
    pass

def balance(plan):
    pass`,
setup:R`TASKS = [("Set up dev environment", "learn"), ("1:1 with each teammate", "meet"), ("Fix a small bug", "ship"), ("Read the last 3 postmortems", "learn"),
         ("Ship first feature", "ship"), ("Propose flaky-test fix", "improve"), ("Run a design review", "lead"), ("Shadow on-call", "other")]`,
T:[["plan_30_60_90(TASKS)","{30: ['Set up dev environment', '1:1 with each teammate', 'Read the last 3 postmortems'], 60: ['Fix a small bug', 'Ship first feature', 'Shadow on-call'], 90: ['Propose flaky-test fix', 'Run a design review']}"],["balance(plan_30_60_90([('a', 'learn')]))","[60, 90]"],["balance(plan_30_60_90(TASKS))","[]"]],
h:["A dict kind → bucket."],
sol:R`BUCKET = {"learn": 30, "meet": 30, "ship": 60, "improve": 90, "lead": 90}

def plan_30_60_90(tasks):
    plan = {30: [], 60: [], 90: []}
    for name, kind in tasks:
        plan[BUCKET.get(kind, 60)].append(name)
    return plan

def balance(plan):
    return sorted(k for k, v in plan.items() if not v)`,
why:`A new job goes better when the first month is for learning and relationships, the second for small wins, and the third for improvements you're now qualified to suggest.`,
w:["Proposing a rewrite in week one.","Learn and meet first, ship next, improve last.",["Classify tasks","Bucket by phase","Check no phase is empty"],"Suggesting changes before you understand the context costs trust."]});

P({id:"zb38",tp:"eng",c:"career.onboarding",t:"Who to meet first",d:"M",pr:2,p:`Write <code>meet_order(people, my_team)</code>: people are dicts with name, team and role. Priority: your manager (role "manager" on my_team) 0, teammates 1, tech leads on other teams 2, product managers 3, everyone else 4. Return names sorted by priority then name, and the number of distinct teams covered by the first 5.`,
sig:"meet_order(people, my_team)",
setup:R`PEOPLE = [{"name": "Zoe", "team": "payments", "role": "engineer"}, {"name": "Ana", "team": "payments", "role": "manager"},
          {"name": "Bo", "team": "search", "role": "tech lead"}, {"name": "Cy", "team": "payments", "role": "engineer"},
          {"name": "Dee", "team": "growth", "role": "product manager"}, {"name": "Eli", "team": "infra", "role": "tech lead"},
          {"name": "Fay", "team": "search", "role": "designer"}]`,
T:[["meet_order(PEOPLE, 'payments')","(['Ana', 'Cy', 'Zoe', 'Bo', 'Eli', 'Dee', 'Fay'], 3)"],["meet_order([], 'x')","([], 0)"],["meet_order(PEOPLE, 'search')[0][:2]","['Bo', 'Fay']"]],
h:["A priority function, then sorted(key=(priority, name))."],
sol:R`def prio(p, my_team):
    if p["team"] == my_team and p["role"] == "manager":
        return 0
    if p["team"] == my_team:
        return 1
    if p["role"] == "tech lead":
        return 2
    if p["role"] == "product manager":
        return 3
    return 4

def meet_order(people, my_team):
    order = sorted(people, key=lambda p: (prio(p, my_team), p["name"]))
    return [p["name"] for p in order], len({p["team"] for p in order[:5]})`,
why:`Early one-on-ones are the fastest way to learn how things really work. Start with your manager and team, then the people your work depends on: neighbouring tech leads and product managers.`,
w:["Waiting for people to introduce themselves.","Rank people by how much your work depends on them.",["Manager","Teammates","Neighbouring leads","Product","Everyone else"],"Meeting other teams early pays off the first time you need something from them."]});
