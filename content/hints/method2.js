// ==== method.rubric ====
HZ("xa7",
"<code>str.split(sep, maxsplit)</code> stops after maxsplit splits, keeping the rest together. Sorting by a tuple key sorts by the first item, then breaks ties with the second; negating a number reverses its order.",
"A four-field split of a multi-word message fails, so the parser must split at most three times. Counting errors by level gives one bucket (ERROR); the question asks per service. The ranking sorts counts upward, but the biggest must come first.",
"Use <code>line.split(\" \", 3)</code>; count by <code>\"service\"</code>; sort with the key <code>(-counts[s], s)</code>.");
HZ("bme-rubric-1",
"<code>line.split(\" \", 3)</code> splits on the first three spaces only, so a message with spaces stays in one piece. Tuple unpacking can name all four parts at once.",
"Unpack the four fields into well-named variables, then build the dict from them, which reads like the log format itself.",
"<code>time, level, service, msg = line.split(\" \", 3)</code>, then return the dict with those four keys.");
HZ("bme-rubric-2",
"Counting with a dict: <code>counts[key] = counts.get(key, 0) + 1</code>.",
"Reuse the given parse to get each line's level instead of splitting again; then count each level.",
"count_levels: an empty dict; for each line, get its level with parse and add one; return the dict.");
HZ("zm8",
"<code>ch.isdigit()</code> picks out digits; <code>\"\".join(...)</code> glues them together. Slicing <code>s[:3]</code>, <code>s[3:6]</code>, <code>s[6:]</code> splits a string into parts.",
"Do it in named steps: extract the digits, drop a leading country code 1 if there are 11 digits, reject anything that isn't exactly 10 digits, then format.",
"digits = only the digit characters; if 11 long and starting with \"1\", drop the first; if not 10 long return None; return <code>f\"({area}) {prefix}-{line}\"</code> from the three slices.");
HZ("zm9",
"<code>split(maxsplit=3)</code> splits on whitespace at most three times. <code>\"key=value\".split(\"=\", 1)</code> splits at the first equals sign only.",
"The first three parts are time, level and service; validate the brackets. The rest of the line is a mix of plain words (the message) and key=value pairs (the fields); separate them by whether a word contains \"=\".",
"Split into at most 4 parts; return None for fewer than 3 or a service without brackets; split the rest into words; build fields from words with \"=\" and the message by joining the others; return the dict, stripping the brackets from service.");
HZ("bme-rubric-3",
"Filter, count, rank: three small steps. Sorting by <code>(-count, name)</code> puts the most frequent first and breaks ties alphabetically.",
"Keep only the ERROR records (using parse), count them by service, then sort the service names by that key and take the first k.",
"top_error_services: the list of parsed ERROR lines; a dict of service → count; <code>sorted(counts, key=lambda s: (-counts[s], s))[:k]</code>.");
HZ("lm9",
"Greedy filling: keep adding words to the current line while they fit (current length + 1 space + word ≤ width). A word longer than the width must be split into chunks first.",
"Separate the two jobs into helpers: one that cuts a long word into width-sized pieces, and the main loop that places pieces onto lines. When a piece doesn't fit, close the current line and start a new one with that piece.",
"chunks(word, width) returns slices of length width. In wrap, make the list of pieces from every word; keep a current line; for each piece start the line, append with a space if it fits, or push the line and start fresh; push the last line.");
// ==== method.mock ====
HZ("xa11",
"<code>max(0, x)</code> stops a value going below zero. <code>min(items, key=f)</code> returns the item with the smallest <code>f(item)</code>, and the first one on a tie. Index 0 is the first item of a list.",
"Time left is the length minus the minutes used, floored at zero. To find the weakest area, look each area's score up in the dict. Progress compares the latest total with the first one.",
"Blanks: <code>0</code>; <code>area</code>; and <code>0</code>.");
HZ("lm15",
"<code>c.isalnum()</code> keeps letters and digits; <code>c.lower()</code> ignores case; <code>t[::-1]</code> reverses a list or string.",
"Clean the string first (only letters and digits, lowercased), then a palindrome is simply equal to its reverse.",
"Build the list of cleaned characters and return whether it equals its reverse.");
HZ("zm15",
"<code>re.findall(r\"[a-z']+\", text)</code> extracts words; <code>collections.Counter</code> counts them; sorting by <code>(-count, word)</code> gives most frequent first, ties alphabetical.",
"Lowercase before extracting so \"The\" and \"the\" are one word. Then count, rank with the tuple key and take the first k.",
"<code>counts = Counter(re.findall(r\"[a-z']+\", text.lower()))</code>; return <code>sorted(counts, key=lambda w: (-counts[w], w))[:k]</code>.");
HZ("zm16",
"Interval problems usually start by sorting by start time. Two sorted intervals overlap or touch when the next start ≤ the current end.",
"Sweep through the sorted meetings keeping a result list: either extend the last merged meeting's end, or start a new one.",
"For each (s, e) in sorted order: if the result is non-empty and s ≤ its last end, replace the last with (last start, max(last end, e)); otherwise append (s, e). Return the result.");
HZ("bme-mock-1",
"Sort the meetings by start; then two neighbours overlap or touch when the next start ≤ the current end.",
"Sweep once, extending the last merged meeting when the next one overlaps it, otherwise starting a new merged meeting.",
"For each (s, e) in sorted order: extend <code>out[-1]</code> with <code>max</code> of the ends if s ≤ its end, else append. Return out.");
HZ("bme-mock-2",
"After merging, meetings no longer overlap, so their lengths can simply be added.",
"Reuse the given merge and add up end − start for each merged block.",
"busy: return <code>sum(e - s for s, e in merge(meetings))</code>.");
HZ("bme-mock-3",
"Two meetings overlap when each starts before the other ends; touching endpoints are fine, so use strict comparisons.",
"The new meeting can be booked if it overlaps none of the existing ones, which is a job for <code>all(...)</code>.",
"can_book: unpack new as (s, e); return <code>all(not (s &lt; e2 and s2 &lt; e) for s2, e2 in meetings)</code>.");
HZ("lm16",
"<code>collections.OrderedDict</code> remembers order, and has O(1) <code>move_to_end(key)</code> and <code>popitem(last=False)</code> to remove the oldest entry.",
"Keep the most recently used key at the end. Both get (on a hit) and put count as a use, so both move the key to the end. When the size exceeds the capacity, the front is the least recently used.",
"get: return −1 if missing, else move to end and return the value. put: move to end if present, set the value, and if the length exceeds the capacity, pop the first item.");
// ==== method.recognise ====
HZ("xa9",
"Problem words signal patterns: contiguous → sliding window, top k → heap, prerequisites → topological sort, number of ways → dynamic programming, sorted → two pointers. The input size sets a complexity budget (about 10<sup>6</sup> for O(n log n)). <code>in</code> tests whether a substring appears.",
"Fill the missing pattern name exactly as it appears in COST. The filter keeps a pattern when its phrase occurs in the text. The middle budget tier ends at a million. A plan keeps patterns whose cost rank is no more than the budget rank for this n.",
"Blanks: <code>\"dynamic programming\"</code>; <code>in</code>; <code>10 ** 6</code>; and <code>budget_rank(n)</code>.");
HZ("zm12",
"About 10⁸ simple steps run per second, so input size limits the affordable complexity: tiny n allows n! or 2ⁿ, a few thousand allows n², around a million needs n log n.",
"The thresholds are checked from smallest to largest; the first limit that n doesn't exceed gives the answer. A list of (limit, label) pairs keeps that readable.",
"Loop over the (limit, label) pairs in order and return the label when <code>n &lt;= limit</code>; after the loop return \"O(log n)\".");
HZ("bme-recognise-1",
"Input size tells you which complexity fits in about a second: n ≤ 20 → 2ⁿ, ≤ 5,000 → n², ≤ 10⁶ → n log n, otherwise n.",
"Check the small limits first so each n falls into the first bucket it fits.",
"Four if-statements in increasing order of limit, each returning its label, with \"O(n)\" at the end.");
HZ("bme-recognise-2",
"A dict from pattern name to its keywords; <code>any(w in text for w in words)</code> checks whether one matches.",
"Lowercase the text once, then test every pattern; return the matches sorted by name.",
"the KEYS dict and suggest: lowercase, filter the pattern names with any(), return <code>sorted(...)</code>.");
HZ("zm13",
"Problem words are clues to patterns. <code>phrase in text</code> tests for a substring; lowercasing first makes it case-insensitive.",
"Store each pattern with its keyword list in a dict. A pattern is suggested if any of its keywords appears. Several can match; none matching means fall back to brute force.",
"Lowercase the text; collect the names whose keywords match with <code>any(...)</code>; sort them; return the list, or <code>[\"brute force\"]</code> if it's empty.");
HZ("bme-recognise-3",
"Complexities can be ranked by their position in an ordered list, from fastest to slowest; \"fits\" means a rank no slower than the budget's rank.",
"Find the budget's position with <code>ORDER.index(budget(n))</code>; keep each suggested pattern whose typical cost has a position at or before it.",
"COST and ORDER; plan computes the limit index and returns the suggested patterns whose cost index ≤ limit, preserving suggest's order.");
HZ("lm12",
"\"Top k\" is the signal for a heap: <code>heapq.nsmallest(k, items, key=...)</code> picks the k best without sorting everything. A dict counts occurrences.",
"Count each value and remember the index where it first appeared. \"Most frequent first, ties by first appearance\" is the key (−count, first index), the smallest key being the best.",
"One pass to fill count and first (with <code>setdefault</code>); return <code>heapq.nsmallest(k, count, key=lambda x: (-count[x], first[x]))</code>.");
