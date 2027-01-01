// ==== swe.tdd ====
HZ("xi6",
"TDD grows this one rule at a time: count frames, not rolls; then add the spare bonus; then the strike bonus. Thinking in frames is the design insight the tests push you to.",
"Loop over 10 frames with an index into rolls. A strike consumes one roll and adds the next two; a spare consumes two and adds the next one (at i + 2); an open frame consumes two.",
"Blanks, in order: <code>10</code>, <code>1</code>, <code>i + 2</code>, <code>2</code>.");
HZ("zf6",
"Roman numerals are built greedily from a table of values including the subtractive pairs (CM, CD, XC, XL, IX, IV). Parsing reads left to right and subtracts a symbol when a larger one follows. Round-tripping validates the input.",
"to_roman: walk the table from largest to smallest, appending a symbol while the number is at least its value. from_roman: add each symbol's value, or subtract it if the next symbol is larger; then reject the input unless converting the total back gives exactly the same string.",
"TABLE of 13 (value, symbol) pairs. to_roman: range check, then the greedy loop. from_roman: values dict; total += -v if next is larger else v; if total out of range or to_roman(total) != s → ValueError; return total.");
HZ("en21",
"The string calculator kata grows by rules: empty string, comma and newline separators, an optional custom delimiter header, rejecting negatives with all of them listed, and ignoring numbers over 1000.",
"Handle the empty string first. If the input starts with <code>//</code>, the delimiter is the next character and the numbers start after the newline. Normalise newlines to the delimiter, split, convert to ints, collect negatives (raise if any), and sum the rest that are ≤ 1000.",
"if not s → 0. delim = \",\"; if s startswith \"//\": delim, s = s[2], s[4:]. nums = [int(x) for x in s.replace(\"\\n\", delim).split(delim)]. neg = [n for n in nums if n &lt; 0]; if neg → raise ValueError(\"negatives not allowed: \" + \", \".join(map(str, neg))). Return sum of n ≤ 1000.");
HZ("ni10",
"Each rule is a case the tests add one at a time: fits → done; otherwise find where to break. The clean TDD solution ends up recursive: first line, newline, wrap(rest).",
"If <code>len(text) &lt;= width</code>, return it. Otherwise look for the last space at or before index <code>width</code>: if there is one, the first line is everything before it and the rest is after it; if not, cut hard at width. Strip spaces where you break.",
"<code>text = text.strip(' ')</code>-style handling at each break: <code>i = text.rfind(' ', 0, width + 1)</code>; if i &gt; 0: return <code>text[:i].rstrip() + '\\n' + wrap(text[i:].lstrip(), width)</code>; else return <code>text[:width] + '\\n' + wrap(text[width:].lstrip(), width)</code>. (An iterative loop works too, and avoids deep recursion on huge texts.)");
// ==== swe.regex ====
HZ("xi8",
"Quantifier ranges, word boundaries, named groups, lookahead and anchoring are the tools here. The difference between <code>search</code>, <code>match</code> and <code>fullmatch</code> decides whether a validator accepts junk at the end.",
"Order ids need 5 to 6 digits. The user group must be named so the dict has the key <code>user</code>; <code>groupdict()</code> returns all named groups. The lookahead requires four digits after each replaced digit. Validation must cover the whole string.",
"Blanks, in order: <code>5,6</code>, <code>user</code>, <code>groupdict</code>, <code>4</code>, <code>fullmatch</code>.");
HZ("ni12",
"You need a character class for the first letter, another for the rest, and a lookbehind <code>(?&lt;!...)</code> so the # isn't glued to a word. Then de-duplicate while keeping order.",
"Pattern: not preceded by a word character, then #, then a capturing group of one letter followed by word characters. findall returns the groups; lowercase them and keep the first occurrence of each.",
"<code>re.findall(r\"(?&lt;!\\w)#([A-Za-z]\\w*)\", text)</code>, then loop, adding each lowercased tag to the result if it isn't in a <code>seen</code> set (or use <code>dict.fromkeys</code>).");
HZ("zf8",
"Three regexes: ISO dates with word boundaries, times with range-limited hours and minutes plus lookarounds so they aren't part of longer numbers, and durations made of optional hour and minute parts.",
"Dates: four digits, dash, two, dash, two, between <code>\\b</code>. Times: <code>[01]\\d|2[0-3]</code>, a colon, <code>[0-5]\\d</code>, with <code>(?&lt;![\\d:])</code> before and <code>(?![\\d:])</code> after. Durations: <code>(?:(\\d+)h)?(?:(\\d+)m)?</code> between boundaries, skipping empty matches, converting to minutes.",
"dates = findall(date pattern). times = [f\"{h}:{m}\" for h, m in findall(time pattern)]. minutes: for h, m in findall(duration pattern): if h or m: add int(h or 0) × 60 + int(m or 0). Return the dict.");
HZ("en23",
"One regex with named groups can parse a whole log line: <code>(?P&lt;name&gt;...)</code> pieces for ip, time, method, path, status, bytes and seconds. Convert the captured strings to numbers afterwards.",
"Build the pattern piece by piece from the sample line: non-space ip, two ignored fields, a bracketed time, a quoted request whose path stops before <code>?</code>, a 3-digit status, bytes as digits or <code>-</code>, and a float. Use match and return None on failure. For slow paths, parse every line and collect a set.",
"Compile the pattern once. parse_line: m = LINE.match(line); groupdict; int status; bytes 0 if \"-\" else int; float seconds. slow_paths: sorted({p[\"path\"] for p in map(parse_line, lines) if p and p[\"seconds\"] &gt; threshold}).");
HZ("ni13",
"A glob is a tiny language; translating it to a regex is a tokenizer: look at the next one or few characters and emit the equivalent regex. Order matters because <code>**/</code> starts with <code>*</code>.",
"At each position: if the pattern continues with <code>**/</code>, emit <code>(?:.*/)?</code> (zero or more directories); else <code>**</code> → <code>.*</code>; <code>*</code> → <code>[^/]*</code>; <code>?</code> → <code>[^/]</code>; <code>[</code> → copy up to the closing <code>]</code>, turning a leading <code>!</code> into <code>^</code>; anything else → <code>re.escape(ch)</code>.",
"Loop with index i over the pattern, appending pieces to a list, advancing i by the token length. <code>glob_match</code> returns <code>re.fullmatch(glob_to_regex(pattern), path) is not None</code>.");
// ==== swe.review ====
HZ("xi9",
"Reading diffs means knowing the format: <code>+++ b/path</code> names the new file, the hunk header gives the starting new-file line, and only lines that exist in the new file (added and context lines) advance the counter.",
"Trace the sample diff by hand: after the removed line, every comment lands one line too low. Removed lines (starting with <code>-</code>) fall into the final <code>else</code> and advance the new-file counter, but they don't exist in the new file.",
"Add a branch before the <code>+</code> branch: <code>elif raw.startswith(\"-\"): continue</code>. It skips removed lines (and the <code>---</code> header). Context lines still advance the counter in the final else.");
HZ("zf9",
"A unified diff names each new file with <code>+++ b/path</code>, and content lines start with <code>+</code> (added), <code>-</code> (removed) or a space. The <code>+++</code>/<code>---</code> header lines are not content.",
"Scan lines, tracking the current file from <code>+++</code> headers. Skip <code>---</code> headers. Count + and − lines for the current file. Then sort per-file stats, total them, and apply the size rule.",
"stats = {}; for each line: +++ → cur = path without \"b/\", setdefault [0, 0]; --- → continue; + → stats[cur][0] += 1; - → stats[cur][1] += 1. per = sorted tuples; total = Σ; verdict \"large\" if total &gt; 400 or len(per) &gt; 10 else \"ok\".");
HZ("ni14",
"Labelled feedback lets authors fix what matters first. Severity order is data: a dict from kind to rank makes the sort key and the validation trivial.",
"Validate every kind against the rank table. Filter to unresolved comments, sort them by (rank, file, line), and decide the verdict from which kinds remain.",
"RANK = {\"blocking\": 0, \"question\": 1, \"suggestion\": 2, \"nit\": 3}. Raise if a kind is missing from RANK. open = unresolved; order = sorted tuples by key; kinds = set of open kinds; choose the verdict with two ifs.");
HZ("en24",
"Python's <code>ast</code> module turns source into a tree you can walk: <code>ExceptHandler</code> nodes (type None = bare except), function <code>args.defaults</code>, <code>Import</code>/<code>ImportFrom</code> nodes, <code>Name</code> nodes for uses, and <code>Call</code> nodes for calls.",
"Walk every node once. Record issues for bare excepts, list/dict/set literal defaults (including keyword-only defaults) and calls to <code>print</code>. Separately, collect imported names (alias, or the first part of a dotted name) with their lines, and every Name used. After the walk, report imports never used.",
"issues, imports, used. For node in ast.walk(tree): ExceptHandler with type None → bare-except; FunctionDef: for d in defaults + kw_defaults, if List/Dict/Set → mutable-default at d.lineno; Import/ImportFrom → imports[name] = lineno; Name → used.add; Call to Name print → print-call. Then add unused-import for imports not in used (once per line) and return sorted(issues).");
// ==== swe.semver ====
HZ("xi12",
"Versions must compare as numbers, and pre-releases have special rules: they sort before the release and don't match ranges like caret.",
"The parts are left as strings, so \"10\" sorts before \"9\" and <code>kb[0] == 0</code> is never true for the string \"0\". And nothing rejects a pre-release version in <code>caret_ok</code>.",
"Convert with <code>int()</code>: <code>major, minor, patch = (int(x) for x in core.split(\".\"))</code>. In caret_ok, return False first if <code>kv[3] == 0</code> (v is a pre-release).");
HZ("ni18",
"Semver bumps reset the less significant parts: a new minor version starts at patch 0, a new major at 0.0. A pre-release precedes its release, so the release is the next patch-level step.",
"Separate the core from the suffix and parse three ints. Then branch on the part: major → (M+1, 0, 0); minor → (M, m+1, 0); patch → (M, m, p+1), except when there was a pre-release, which simply releases (M, m, p).",
"<code>core, _, pre = version.partition(\"-\")</code>; ints; if/elif per part; otherwise raise; join with dots.");
HZ("en26",
"Semantic versions compare numerically part by part, and a pre-release sorts before its release. Ranges: caret keeps the major (the minor for 0.x), tilde keeps major.minor, &gt;= is a lower bound, and pre-releases only match exact versions. Conventional commits decide the bump.",
"Make a sort key tuple (major, minor, patch, 0 for pre-release / 1 for release, pre). For satisfies, parse the operator and base, reject pre-releases and versions below the base, then compare the parts the operator keeps fixed. For next_version, check breaking markers first, then feat, then fix.",
"parse: partition on \"-\", ints, flag. satisfies: exact if no operator; pv[3] == 0 or pv &lt; pb → False; &gt;= → True; ~ → same first two; ^ → same first two if base major is 0 else same major. next_version: BREAKING CHANGE or \"!:\" → major+1.0.0; any startswith feat → minor; fix → patch; else unchanged.");
HZ("zf13",
"Conventional Commits encode the release level in the message: <code>type(scope)!:</code> or a <code>BREAKING CHANGE:</code> footer means major, <code>feat</code> minor, <code>fix</code>/<code>perf</code> patch, everything else no release. Below 1.0.0, breaking changes bump the minor.",
"Find the highest level across all commits with a regex for the header (type, optional scope, optional !). Then turn that level into the new version, demoting major to minor for 0.x versions, and resetting lower parts.",
"level = 0. For each message: m = re.match(r\"(\\w+)(\\([^)]*\\))?(!)?:\", msg); skip if none; ! or a BREAKING CHANGE: line → 3; feat → 2; fix/perf → 1; keep the max. If level 3 and major 0 → 2. Build the version for levels 3, 2, 1, else return current.");
HZ("ni19",
"Dependency resolution is constraint satisfaction: each package needs one version satisfying every constraint placed on it, and choosing a version adds new constraints. Greedy newest-first can paint you into a corner, so the search must backtrack.",
"State: <code>chosen</code> (name → version) and the pending queue. Take the first requirement. If its name is chosen, just check it. Otherwise try the versions that satisfy it, newest first; for each, extend chosen and the queue and recurse; return the first success, else None.",
"<code>def search(pending, chosen)</code>: if not pending return chosen. name, c = pending[0]; rest = pending[1:]. If name in chosen: return search(rest, chosen) if satisfies(chosen[name], c) else None. For v in sorted(index.get(name, {}), key=numeric, reverse=True): if satisfies(v, c): r = search(rest + sorted(index[name][v].items()), {**chosen, name: v}); if r is not None: return r. Return None.");
// ==== swe.refactor ====
HZ("xi14",
"A refactor must preserve behaviour exactly; characterisation tests compare the new code with the old on many inputs, including boundaries and error cases. When they disagree, the new code is wrong, even if it looks more sensible.",
"Two differences: the legacy discount applies at amounts of 1000 <i>or more</i> (<code>&gt;=</code>), but the refactor uses <code>&gt;</code>; and the legacy raises <code>ValueError</code> for an unknown kind, while the refactor silently uses a rate of 0 (then charges the minimum fee).",
"Use <code>if amount &gt;= BIG_ORDER</code>, and replace <code>RATES.get(kind, 0)</code> with a lookup that raises: <code>if kind not in RATES: raise ValueError(\"unknown payment kind: \" + kind)</code>.");
HZ("ni21",
"A golden master (characterisation) test captures current behaviour, including errors, so any change shows up during refactoring. Exceptions are part of the behaviour too.",
"For each input tuple, call <code>func(*args)</code> inside try/except: success gives (\"ok\", value), an exception gives (\"error\", its class name). diff records new outcomes with the same helper and keeps the ones that differ.",
"Helper <code>outcome(func, args)</code>. <code>record</code>: <code>[(args, outcome(func, args)) for args in inputs]</code>. <code>diff</code>: loop over golden pairs, compute the new outcome, append (args, old, new) when they differ.");
HZ("zf17",
"Duplicate detection slides a fixed-size window over normalised lines (stripped, blanks and comments removed) and groups identical windows; any window seen more than once is duplicated code.",
"Keep the kept lines with their original line numbers. For each start position, take the tuple of the next size stripped lines as a key and append the original line number of the window's first line. Report keys with two or more starts.",
"kept = [(i, l.strip()) for numbered lines if non-blank and not a comment]. For k in range(len(kept) − size + 1): block = tuple of texts; seen.setdefault(block, []).append(kept[k][0]). Return sorted((tuple(lines), \"\\n\".join(block)) for blocks with len(lines) &gt; 1).");
HZ("zf16",
"The <code>tokenize</code> module splits Python source into tokens (NAME, OP, STRING, COMMENT…), so you can change identifiers without touching strings or comments. An attribute name is a NAME right after a <code>.</code> operator.",
"Generate all tokens, and for each NAME token equal to the old name that doesn't follow a <code>.</code>, replace its string. Track the previous significant token (ignoring newlines and comments) to detect the dot. Rebuild the source with <code>untokenize</code>.",
"toks = list(tokenize.generate_tokens(io.StringIO(src).readline)). prev = None. For t: if NAME and t.string == old and not (prev is OP \".\") → t = t._replace(string=new). Append; update prev unless NL or COMMENT. Return tokenize.untokenize(out).");
HZ("ni22",
"The strangler fig pattern moves traffic to new code one route at a time; shadow mode (a parallel run) exercises the new code with real requests while users still get the old answers, so you gain confidence before switching.",
"Keep routes, the mismatch list, and per-prefix shadow stats (calls and mismatches). To handle: find the longest matching prefix and its mode. old/new: call that handler. shadow: call old, then call new inside try/except; compare and record; count the call under that prefix; return old's result.",
"<code>match = max((p for p in routes if path.startswith(p)), key=len, default=None)</code>. Stats: <code>calls[prefix] += 1</code>, <code>bad[prefix] += 1</code> on mismatch. ready: <code>calls.get(prefix, 0) &gt;= min_calls and bad.get(prefix, 0) == 0</code>.");
// ==== swe.designdoc ====
HZ("xi10",
"A design doc's value is in its sections (especially non-goals and alternatives) and in surfacing open questions early. A linter makes missing pieces visible before review.",
"Build a set of present section names in lowercase; a required section is missing if its lowercase form is not in that set. Count lines with TODO or a trailing ?. Words come from splitting on whitespace. ok needs no missing sections and zero open questions.",
"Blanks, in order: <code>lower</code>, <code>not in</code>, <code>endswith</code>, <code>split</code>, <code>open_q</code>.");
HZ("zf10",
"A weighted decision matrix scores each option on criteria, multiplies by importance weights and normalises by the total weight. Sensitivity analysis asks whether the winner changes when one weight changes.",
"Compute each option's weighted average and round it; sort by score descending and name ascending for ties. For sensitivity, copy the weights with one criterion doubled and reuse decide to find the new winner.",
"wsum = Σ weights. rows = [(o, round(Σ weights[c] × s[c] / wsum, 2))]; sort by (−score, name). sensitivity: w2 = dict(weights) with criterion × 2; return decide(w2, scores)[0][0].");
HZ("zf11",
"Rollouts move through phases with waiting (bake) periods counted in working days; weekends and holidays don't count. The datetime module gives <code>weekday()</code> (Monday 0 … Sunday 6) and <code>timedelta</code>.",
"Find the first working day on or after the start. For each phase, record the date, then advance bake_days working days: step one day at a time and skip non-working days. The next phase starts on that working day.",
"working(d) = weekday &lt; 5 and not a holiday; next_workday(d) loops forward until working. d = next_workday(start). For pct in phases: append (iso, pct); repeat bake_days times: d = next_workday(d + 1 day). Return the list.");
HZ("ni15",
"A rollout plan is a small state machine: the current phase, progress in it, and the rules that advance, hold or roll back based on metrics. Writing it down precisely is what a good rollout section does.",
"Walk through the days. A bad day ends everything with the previous phase's percent (0 before the first). A healthy day increments the bake counter; when it reaches <code>bake</code>, either finish (last phase) or move to the next phase and reset the counter. Warning days change nothing.",
"phase = 0, healthy = 0. For day, e in enumerate(errors, 1): if e &gt; 2·slo → return rolled back with <code>phases[phase-1] if phase else 0</code>; elif e ≤ slo → healthy += 1; if healthy == bake: if last phase → return done; else phase += 1, healthy = 0. After the loop → in progress with phases[phase] and len(errors).");
