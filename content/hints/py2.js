// ==== py.comprehension ====
HZ("xa20",
"A comprehension reads <i>expression</i> <code>for</code> <i>item</i> <code>in</code> <i>items</i> <code>if</code> <i>condition</i>. A conditional expression is <code>a if cond else b</code>. Several for clauses nest left to right. <code>enumerate</code> yields (index, item). Brackets-free <code>(... for ...)</code> inside a call is a generator expression.",
"long_words drops items, so it needs a filter. labels keeps every item and chooses a value, so its <code>if</code> sits at the front with an <code>else</code>. pairs is just a second for clause, which needs its <code>in</code>. index_of needs positions, and a later duplicate overwrites the earlier one. total_len passes a generator straight to sum.",
"Blanks: <code>if</code>, <code>if</code>, <code>in</code>, <code>enumerate</code>, and <code>for</code>.");
HZ("py17",
"A list comprehension <code>[expr for x in xs if cond]</code> builds a list; the if at the end filters. <code>x % 2</code> is 1 (truthy) for odd numbers.",
"Keep only the odd numbers (a filter) and square each kept one (the expression). The order is preserved automatically.",
"Return a comprehension that squares x for every x in nums where x is odd.");
HZ("py19",
"A comprehension can have several for clauses; they nest in the order written, so the first is the outer loop.",
"Row by row means the outer loop goes over the rows and the inner loop over the items in each row; the expression is just the item.",
"Return [x for row in grid for x in row].");
HZ("w5",
"<code>x % 2 == 0</code> is True for even numbers, including negative even numbers and 0.",
"Keep a running total and add only the numbers that pass the even test; an empty list gives 0.",
"Total = 0; for each x, if it's even add it; return the total.");
HZ("lp14",
"Nested comprehensions read like nested loops, outer first; the filter if comes after the for clauses.",
"Go over rows, then numbers in each row, keep the even ones, and square them. Everything fits in one comprehension: expression, two for parts, one if.",
"Return a comprehension of x * x for row in grid for x in row if x is even.");
HZ("py18",
"A dict comprehension <code>{key: value for ...}</code> builds a dict. If a key appears twice, the later value just overwrites the earlier one.",
"Split the text into words, use the lowercased word as the key and its length as the value. Repeated words collapse into one key, which gives \"distinct\" for free.",
"Return a dict comprehension mapping w.lower() to len(w) for every w in text.split().");
HZ("bpy-comprehension-1",
"<code>d.items()</code> gives (name, marks). A dict comprehension can filter with an if at the end. An empty list is falsy. <code>round(x, 1)</code> rounds to one decimal.",
"Each student's average is sum ÷ count, but an empty list would divide by zero, so the filter must skip students with no marks.",
"Return a dict comprehension mapping each name to round(sum(marks) / len(marks), 1), keeping only students whose marks list is non-empty.");
HZ("bpy-comprehension-2",
"<code>sorted</code> accepts a generator expression directly, so you don't need an extra list. A filter keeps only matching items.",
"Reuse the given averages instead of recomputing; keep the names whose average reaches the cut (at least, so ≥), then sort them.",
"passed: return sorted names from averages(grades).items() whose average is ≥ cut.");
HZ("bpy-comprehension-3",
"A small helper function keeps a comprehension readable. Checking thresholds from highest to lowest lets each if return early.",
"The letter depends only on the average, so put the threshold logic in its own function and call it inside a dict comprehension over the averages.",
"Write letter(avg) returning A, B, C or F by checking 85, 70, 55 in that order. letters: a dict comprehension mapping each name to letter(its average).");
HZ("lp15",
"Transposing swaps rows and columns: the new row j is the old column j. Entry [i][j] of a product is the dot product of row i of a with column j of b. <code>zip</code> pairs two sequences item by item.",
"Matrix multiplication only works when a's column count equals b's row count, so check the shapes first (and empty inputs). Transposing b turns its columns into rows, so each entry becomes a sum over zip(row, column).",
"transpose: for each column index j build [row[j] for each row] (empty matrix gives []). matmul: return None if either is empty or the shapes don't fit; transpose b; for each row of a and each column of b, sum the products of paired items.");
// ==== py.errors ====
HZ("xa21",
"An except clause only catches the exception types it names. When an exception jumps out of a loop, the loop is over. <code>raise</code> signals an error; returning an exception object just hands back an ordinary value.",
"safe_ratio names the wrong exception, so dividing by zero still crashes. parse_all wraps the whole loop, so the first bad item ends it. check_age gives the error back as a normal value, so describe_age prints it as if it were an age.",
"Catch ZeroDivisionError; move the try inside the loop around the single <code>int(s)</code> call and skip that item on failure; change <code>return</code> to <code>raise</code> in check_age.");
HZ("py20",
"<code>int(\"x\")</code> raises ValueError. <code>try</code> / <code>except ValueError</code> catches just that one error and lets anything else surface.",
"Converting either works (return the number) or raises ValueError (return the default). Catching only ValueError keeps unexpected bugs visible.",
"Try to return int(text); in an except ValueError block, return default.");
HZ("py21",
"<code>raise ValueError(\"message\")</code> signals bad input with a clear message. <code>isinstance(q, int)</code> checks the type.",
"Check the rules in order: quantity must be an int and above 0, and price can't be negative. Any failure raises with its own message; if everything passes, return quantity × price. The tests' check function catches the error and shows the message.",
"Read quantity and price; raise ValueError if quantity isn't a positive int; raise ValueError if price < 0; otherwise return their product.");
HZ("bpy-errors-1",
"<code>int(\"2.5\")</code> raises ValueError but <code>float(\"2.5\")</code> works. You can raise a new ValueError with your own message inside an except block.",
"Try the stricter conversion first (int), then fall back to float; if both fail, raise with the original text in the message. Strip the spaces first, but report the text exactly as given.",
"Strip the text; try to return int of it; if that fails try to return float of it; if that fails too, raise ValueError(\"not a number: \" + the original text).");
HZ("bpy-errors-2",
"Catching an exception raised by another function works the same way as catching a built-in one.",
"read_or is a thin wrapper: call to_number, and if it raises ValueError, hand back the default instead.",
"read_or: try to return to_number(s); on ValueError return default.");
HZ("bpy-errors-3",
"<code>enumerate</code> gives each item's index. <code>except ValueError as e</code> gives you the error, and <code>str(e)</code> its message.",
"The try must be inside the loop: then each bad value is caught, recorded as (index, message), and the loop moves on to the next item.",
"read_all: two empty lists; for each index and item, try to append to_number(item) to numbers, and on ValueError append (index, message) to problems; return both.");
HZ("lp16",
"A function can raise ValueError with a message, and the caller reads it with <code>except ValueError as e</code> and <code>str(e)</code>. <code>enumerate(lines, 1)</code> numbers from 1. <code>str.partition(\"@\")</code> splits at the first @.",
"Split the work in two. parse_record validates one line and raises on the first problem, checked in the order the task lists. parse_all loops over the lines with the try <b>inside</b> the loop, so a bad line is recorded as (line number, message) and the loop carries on.",
"parse_record: split on commas and strip; check field count, empty name, age (digits and 0–150), and email (exactly one @ with text both sides), raising the matching message; return (name, int age, email). parse_all: for each numbered line, try to append the parsed record, and on ValueError append (number, message); return both lists.");
// ==== py.files ====
HZ("xa26",
"Each line read from a file ends with a newline, so a blank line isn't an empty string until you strip it. In the json module, the function names ending in s work on strings. csv.reader gives lists; csv.DictReader gives dicts keyed by the header row and handles quoted commas.",
"count_lines keeps a line only if something is left after removing whitespace. to_json goes from Python to a JSON string; from_json goes the other way. column looks each row up by the column name, so it needs the reader that uses the header.",
"Blanks: <code>strip</code>, <code>dumps</code>, <code>loads</code>, and <code>DictReader</code>.");
HZ("bpy-files-1",
"<code>io.StringIO(text)</code> gives a file-like object. <code>csv.DictReader</code> reads the header and yields one dict per row. <code>list()</code> collects them.",
"The header row becomes the keys, and every other row becomes a dict. There's no parsing to do by hand.",
"Return list(csv.DictReader(io.StringIO(text))).");
HZ("py30",
"<code>with open(path, \"w\", encoding=\"utf-8\") as f:</code> opens for writing and closes automatically. <code>json.dump(obj, f)</code> writes JSON to the file; <code>json.load(f)</code> reads it back.",
"Two separate with blocks: one to write the data, and one to open the same path for reading and load it. The file is closed between them, so everything is saved before it's read.",
"Open path for writing and json.dump the data; open it again for reading and return json.load of it.");
HZ("pc11",
"Splitting text into lines and fields; <code>zip</code> pairs headers with values; <code>dict</code> builds a row.",
"The first line names the columns; every other line becomes one dict by pairing each header with the field in the same position.",
"lines = non-empty lines of the text; headers = lines[0].split(\",\"); return [dict(zip(headers, line.split(\",\"))) for each other line].");
HZ("py31",
"<code>io.StringIO(text)</code> makes a string behave like a file. <code>csv.DictReader</code> gives each row as a dict keyed by the header. CSV values are strings, so convert with float.",
"Read the rows, and for each add its amount (as a float) to a running total for its category, using get with a default of 0.",
"Make an empty dict; for each row from DictReader over StringIO(text), add float(row amount) to the total for row category; return the dict.");
HZ("bpy-files-2",
"Every CSV value is a string; <code>float()</code> converts it and raises ValueError on bad text. <code>d.get(k, 0) + n</code> accumulates per key.",
"Reuse the given rows. For each row, try to read the value column as a number, skip the row on failure, and add it to the total for that row's key column.",
"totals: empty dict; for each row, try n = float(row[value]) and continue on ValueError; add n to out[row[key]]; return out.");
HZ("bpy-files-3",
"<code>json.dumps(obj, sort_keys=True)</code> gives a JSON string with keys in order. A dict comprehension can round every value.",
"Reuse the given totals, round each total to 2 decimals, then serialise with sorted keys.",
"report_json: compute the totals, round each value with a dict comprehension, return json.dumps of it with sort_keys=True.");
HZ("lp22",
"csv.DictReader reads rows as dicts. <code>float()</code> raises ValueError on bad text, which you can catch to skip a row. <code>json.dumps(obj, sort_keys=True)</code> produces the string.",
"For every row with a valid amount, update that category's count and total in a dict of dicts (setdefault makes the inner dict). Round totals to 2 decimals, then turn the whole dict into JSON with sorted keys.",
"Loop over the rows; try float(amount) and skip the row on ValueError; get or create the category's {count, total}; add 1 and the amount (rounding to 2); finally return json.dumps of the dict with sort_keys=True.");
// ==== py.modules ====
HZ("xa22",
"<code>from module import Name</code> brings one name into your file. collections has Counter; datetime has date (a calendar day) and timedelta (a span of time). math has square roots. A date turns back into \"YYYY-MM-DD\" text with one method. A file run directly has <code>__name__</code> set to \"__main__\".",
"letter_counts uses Counter, so it must be imported; due_date adds a timedelta, so that must be imported too. hypot needs the square root function from math. The date result has to become an ISO string, and the guard compares <code>__name__</code> with the main-module name.",
"Blanks: <code>Counter</code>, <code>timedelta</code>, <code>sqrt</code>, <code>isoformat</code>, and <code>\"__main__\"</code>.");
HZ("py22",
"<code>date.fromisoformat(\"2024-01-31\")</code> parses an ISO date. Subtracting two dates gives a timedelta, and its <code>.days</code> is the difference. <code>abs</code> makes it non-negative.",
"Let datetime handle month lengths and leap years: parse both strings, subtract, and read the days. The order of the dates shouldn't matter, so take the absolute value.",
"Import date; parse both inputs; return the absolute value of (second − first).days.");
HZ("bpy-modules-1",
"<code>date.fromisoformat</code> parses the text. A date has <code>.day</code>, <code>.month</code> (1–12) and <code>.year</code>. An f-string formats them, and a list of month names indexed by month − 1 gives \"Mar\".",
"parse is a one-line wrapper. fmt builds the text from the date's parts: day as a plain number (no padding), then the short month name, then the year.",
"Write a list of 12 three-letter month names. parse returns date.fromisoformat(s). fmt returns f\"{day} {MONTHS[month - 1]} {year}\".");
HZ("bpy-modules-2",
"Adding <code>timedelta(days=n)</code> to a date moves it n days (negative n goes back), handling month and year ends. <code>isoformat()</code> turns a date back into \"YYYY-MM-DD\".",
"Reuse the given parse, add the timedelta, and convert the result back to text.",
"Import timedelta. add_days returns (parse(s) + timedelta(days=n)).isoformat().");
HZ("lp17",
"<code>date.fromisoformat</code> parses \"YYYY-MM-DD\". Subtracting dates gives a timedelta with <code>.days</code> (negative if the second is earlier). <code>weekday()</code> is 0 for Monday up to 6 for Sunday.",
"days_between keeps the sign, so it's simply (b − a).days. For weekday, a list of day names indexed by <code>weekday()</code> turns the number into the English name.",
"Make a list of names Monday…Sunday. days_between: parse both and return (b − a).days. weekday: parse the date and return the name at its weekday() index.");
HZ("py23",
"<code>Counter(items)</code> counts; <code>most_common(n)</code> returns the n most common (item, count) pairs, and equal counts keep the order items were first seen.",
"Lowercase the text and split it into words, then let Counter do the counting and the ranking. The tie rule in the task is exactly Counter's own behaviour.",
"Import Counter; return Counter of the lowercased, split words, then most_common(n).");
HZ("bpy-modules-3",
"<code>weekday()</code> is 5 for Saturday and 6 for Sunday, so a working day has weekday() below 5.",
"Start from the day <b>after</b> s (strictly after), then keep stepping one day forward while you're on a weekend. At most two steps are ever needed.",
"next_workday: take the date one day after s; while its weekday is 5 or more, move one more day; return it as ISO text.");
HZ("lp18",
"<code>statistics.mean</code> is the average; <code>statistics.pstdev</code> is the population standard deviation, a measure of typical distance from the mean. A list comprehension keeps the original order.",
"An outlier is further than z standard deviations from the mean, so compare |x − mean| with z × stdev. Two edge cases come first: under 2 values there's nothing to compare, and a standard deviation of 0 means every value is the same.",
"Return [] if there are fewer than 2 values; compute the mean and pstdev; return [] if the stdev is 0; otherwise keep each x whose distance from the mean is greater than z × stdev.");
// ==== py.venv ====
HZ("xa27",
"<code>split</code> returns strings, and strings compare character by character, so \"10\" &lt; \"9\". Converting each part with int makes tuples compare as numbers. <code>max</code> accepts a key function. Python chains comparisons: <code>a &lt;= b &lt; c</code>.",
"vtuple leaves the parts as text, so every comparison built on it is alphabetical. newest compares the raw strings instead of their number tuples. allowed lets the upper bound itself through, but the spec says high is excluded.",
"Convert each part with int; give max the key vtuple; make the second comparison a strict less-than.");
HZ("bpy-venv-1",
"<code>v.split(\".\")</code> gives the parts as strings; <code>int()</code> converts each one; <code>tuple(...)</code> of a generator builds the tuple.",
"Versions compare correctly only as numbers, so every part must become an int.",
"Return a tuple of int(part) for each part of v split on \".\".");
HZ("bpy-venv-2",
"Tuples compare item by item. Padding with zeros (<code>t + (0,) * k</code>) makes lengths equal. <code>(x &gt; y) - (x &lt; y)</code> gives 1, 0 or −1 because True is 1 and False is 0.",
"Turn both versions into tuples, pad the shorter one so missing parts count as 0, then compare.",
"compare: convert both, pad both to the longer length with zeros, and return (x &gt; y) − (x &lt; y).");
HZ("lp23",
"<code>in</code> checks whether an operator appears; <code>split(op, 1)</code> splits once. Check two-character operators before \"&gt;\" and \"&lt;\", or \"&gt;=\" would be read as \"&gt;\".",
"Remove spaces, then try each operator in order. The first one that appears splits the line into name and version. A line with no operator is just a name.",
"Remove spaces; for each operator in the order ==, &gt;=, &lt;=, ~=, !=, &gt;, &lt;: if present, split once and return (name, op, version). Otherwise return (line, \"\", \"\").");
HZ("py32",
"<code>line.split(\"#\")[0]</code> drops a comment. <code>s.split(op, 1)</code> splits at the first occurrence of an operator. Order matters when one operator starts another: check \"&gt;=\" before \"&gt;\".",
"Clean the line (remove the comment and spaces), then try each operator, two-character ones first. The first one found splits the line into name and version; if none is found, the whole thing is the name with empty operator and version. Lowercase the name.",
"Strip the comment and spaces; for each operator in the order ==, &gt;=, &lt;=, ~=, !=, &gt;, &lt;: if it's in the line, split once and return (name lowercased, operator, version); otherwise return (line lowercased, \"\", \"\").");
HZ("zm20",
"Versions compare correctly as tuples of ints. Padding the shorter tuple with zeros makes 1.2 equal 1.2.0. The operator module has eq, ne, ge, le, gt and lt as functions.",
"Split the spec on commas and skip empty clauses; every clause must hold. For each clause, find its operator (two-character ones first), parse the version after it, pad both tuples to the same length, and apply the comparison. An empty spec has no clauses, so it accepts everything.",
"Parse the version to a tuple. For each non-empty clause, find the matching operator, parse the clause's version, pad both with zeros to equal length, and return False if the comparison fails. After all clauses, return True.");
HZ("bpy-venv-3",
"A running \"best so far\" variable, replaced only when something is strictly greater, keeps the first of equal items.",
"Use the given compare rather than comparing strings. Start with None so an empty list returns None.",
"latest: best = None; for each version, if best is None or compare(v, best) is 1, set best = v; return best.");
HZ("lp24",
"Cut the zeros at the end of each version tuple, so that \"3\" equals \"3.0.0\". ~=X.Y means at least X.Y and below the next major version (X + 1).",
"Every comma-separated clause must hold. Handle ~= specially by turning it into two comparisons. For the others, find the operator (longer ones first), compare the tuples, and fail on the first clause that doesn't hold.",
"Write a helper that parses a version and cuts the zeros at its end. For each clause: if it starts with ~=, check v ≥ base and v &lt; (major + 1), else find its operator and check the comparison; return False on any failure, True at the end.");
// ==== py.sorting ====
HZ("xa23",
"A key function decides what's compared; a tuple key compares field by field, and negating a number reverses just that field. Sorting or iterating a dict uses its keys. <code>max(d, key=d.get)</code> finds the key with the biggest value. <code>.sort()</code> works in place and returns None. Python's sort is stable.",
"by_length's reverse flag only flips the length order; ties keep their input order instead of becoming alphabetical. top_scorer sorts the names alphabetically and never looks at the scores. oldest_first stores the None that <code>sort</code> returns.",
"Use a key of (minus length, word) without reverse; return the name with the largest score using max and the dict's get; sort the list in place (or use sorted) and return the list itself.");
HZ("py24",
"<code>sorted(..., key=...)</code> sorts by whatever the key returns. A tuple key sorts by its first item, then the second; negating a number reverses just that field.",
"High score first means negating the score; ties alphabetical means the name comes second in the tuple, ascending. Then keep only the names.",
"Sort the pairs by (minus score, name) and return the list of names in that order.");
HZ("bpy-sorting-1",
"Sorting a dict sorts its keys. A key function can look up each key's value: <code>key=lambda p: (-scores[p], p)</code>.",
"Highest score first means negating the score; for ties, the name sorts alphabetically as the second field.",
"Return the dict's keys sorted by (minus their score, the name).");
HZ("so3",
"A sort key can return a tuple; Python compares the first items and only looks at the second to break ties.",
"Age is the main rule and name the tie-break, both ascending, so the key is (age, name). For descending age, you'd negate the age.",
"Return people sorted with a key that returns (age, name) for each pair.");
HZ("bpy-sorting-2",
"<code>enumerate(items, 1)</code> numbers items from 1. Remembering the previous score lets you tell whether the current one ties with it.",
"\"Competition ranking\" (1, 1, 3): walk the ranked names; when the score changes, the position jumps to the current count; when it's the same as the previous score, the position stays.",
"positions: walk the ranked names with a counter from 1, keeping the previous score and current position; when the score differs from the previous one, set the position to the counter; append (position, name, score); return the list.");
HZ("bpy-sorting-3",
"A filter in a comprehension keeps only items that pass a test.",
"the given positions already gives tied players the same position, so \"in the top n, including ties\" is simply every entry whose position is ≤ n.",
"top: return the names from positions(scores) whose position is at most n.");
HZ("py25",
"As strings, \"1.10\" &lt; \"1.2\" because characters compare one at a time. A tuple of ints like (1, 10, 0) compares as numbers.",
"Use a key that turns each version into a tuple of numbers; Python's tuple comparison then does the rest, including different lengths.",
"Return sorted(vs) with a key that splits on \".\" and converts each part to int, as a tuple.");
HZ("lp19",
"<code>s.split(\" \", 1)</code> splits only at the first space, giving the id and the rest. <code>str.isdigit()</code> tells digit-logs apart. Python's sort is stable.",
"Separate the logs into letter-logs and digit-logs first. Only letter-logs are sorted, by (rest, id); digit-logs keep their original order, so just append them afterwards.",
"Loop over the logs, splitting each into id and rest and putting it in one of two lists by whether rest starts with a digit; sort the letter list by (rest, id); return the letter logs followed by the digit logs.");
// ==== py.collections ====
HZ("xa24",
"Counter has a method for the top k items. A deque removes from the front in O(1) with one method and from the back with <code>pop</code>. heapq has helpers for the n smallest and n largest items. bisect gives the insertion point in a sorted list: <code>bisect_left</code> before equal values, <code>bisect_right</code> after them.",
"top_two only needs the two most common pairs. First come, first served means taking from the front. k_smallest wants the smallest values in order. The number of scores strictly below x is exactly the position where x would go before any equal scores.",
"Blanks: <code>most_common</code>, <code>popleft</code>, <code>nsmallest</code>, and <code>bisect_left</code>.");
HZ("bpy-collections-1",
"<code>deque(items)</code> builds a queue; <code>popleft()</code> takes from the front in O(1).",
"First in, first out: keep taking from the front until the queue is empty, recording each item.",
"Make a deque from the tasks and an empty list; while the deque isn't empty, append its popleft() to the list; return the list.");
HZ("bpy-collections-2",
"heapq keeps the smallest item first. Tuples compare item by item, so (priority, arrival index, name) orders by priority, then arrival.",
"Equal priorities must keep their arrival order, and names shouldn't decide ties, so include the arrival index as the second field. Then pop everything.",
"by_priority: build (priority, index, name) tuples with enumerate; heapify; pop all of them, collecting the names; return the names.");
HZ("bpy-collections-3",
"A deque lets you take from the front and put unfinished work at the back in O(1).",
"Each turn, the front job does up to one slice of work. If it still has work left, it goes to the back with the reduced amount; otherwise it's finished and its name is recorded.",
"round_robin: make a deque of the jobs; while it isn't empty, popleft a job, subtract the slice, append it back if work remains, else add its name to the finished list; return that list.");
HZ("lp20",
"A deque supports O(1) append on the right and popleft on the left, a perfect sliding time window.",
"Times always increase, so the oldest requests are at the front. After adding t, drop from the front every time earlier than t − 3000; what's left is exactly the window, and its length is the answer.",
"In __init__ create an empty deque. ping: append t; while the front is below t − 3000, popleft; return the deque's length.");
HZ("py27",
"<code>bisect.bisect_right(a, x)</code> gives the position after any values equal to x in a sorted list. <code>list.insert(i, x)</code> puts x at position i.",
"\"After any equal values\" is exactly bisect_right. Copy the list first so the caller's list isn't changed, then insert.",
"Copy nums; find i with bisect_right; insert x at i in the copy; return (i, copy).");
HZ("pc2",
"A Counter for frequencies and sorting with a tuple key.",
"Count the first field (the IP) of every line. \"Most frequent first, ties by IP ascending\" is the key (−count, ip).",
"counts = Counter(first field of each line); return sorted(counts, key=(−counts[ip], ip))[:k].");
HZ("py26",
"A deque can add and remove at both ends in O(1). Storing <b>indexes</b> lets you tell when the front has slid out of the window.",
"Keep the deque's values decreasing from front to back: before adding index i, pop from the back every index whose value is ≤ nums[i] (they can never be a maximum again). The front is then always the window's maximum; drop it once its index is i − k or earlier.",
"For each i: pop smaller-or-equal values from the back; append i; if the front index has left the window, pop it from the front; once i ≥ k − 1, record nums[front]. Return the recorded values.");
// ==== py.recursion ====
HZ("xa25",
"A recursive function needs a base case for the <b>smallest</b> input and a recursive case that returns something built from a smaller call. A function without <code>return</code> gives back None. Integer division drops the remainder: 5 // 2 is 2.",
"total's base case is a one-item list, so an empty list skips it and fails on <code>nums[0]</code>. count_down builds the right list in its recursive case and then throws it away. power squares the half result, which is right for even n, but for odd n one factor of x is lost (3⁵ is 3² · 3² · 3).",
"Make the base case the empty list (return 0); add <code>return</code> before the list expression; when n is odd, multiply the squared half by x once more.");
HZ("w8",
"Naive recursion recomputes the same values exponentially many times. Either remember results (memoisation) or build up from the bottom keeping only the last two values.",
"Each Fibonacci number needs only the two before it, so you can walk forward from (0, 1), shifting the pair n times. That's O(n) time and O(1) memory.",
"Start a = 0, b = 1; repeat n times: a, b = b, a + b; return a. (Or add @cache to the recursive version.)");
HZ("py28",
"<code>isinstance(x, list)</code> tells a nested list from a number. A recursive call can handle a sub-list of any depth.",
"Go through the items: a number is added directly; a list is summed by calling the same function on it, trusting that call to handle whatever is nested inside. An empty list sums to 0 naturally.",
"Start a total at 0; for each item, add deep_sum(item) if it's a list, otherwise the item itself; return the total.");
HZ("bpy-recursion-1",
"<code>folder.values()</code> gives each entry. <code>isinstance(v, dict)</code> tells a sub-folder from a file size.",
"A file adds its size; a sub-folder adds its own total, computed by calling the same function. The recursion stops naturally at folders containing only files.",
"Start at 0; for each value, add total(value) if it's a dict, otherwise the value; return the sum.");
HZ("w7",
"n! multiplies all whole numbers from 1 to n, and 0! is defined as 1. Recursively, n! = n × (n − 1)!.",
"With a loop, start from 1 and multiply in 2, 3, …, n. With recursion, the base case is n ≤ 1 (answer 1), and every other n multiplies by the answer for n − 1.",
"Loop version: result = 1, multiply by every i from 2 to n, return it. Recursive version: return 1 if n ≤ 1, otherwise n times factorial(n − 1).");
HZ("bpy-recursion-2",
"<code>sum</code> of a generator expression adds up one number per item.",
"Same shape as total: each file contributes 1 and each sub-folder contributes its own file count, found recursively.",
"count_files returns the sum over the values of count_files(value) for dicts and 1 for files.");
HZ("py29",
"The base case is length 0, which has exactly one string: the empty string. Lists of strings can be built with comprehensions.",
"Every binary string of length n is \"0\" or \"1\" followed by a string of length n − 1. Putting all the \"0\" ones first keeps them in increasing order.",
"If n is 0 return [\"\"]. Otherwise get the strings of length n − 1, and return \"0\" + each of them followed by \"1\" + each of them.");
HZ("bpy-recursion-3",
"A recursive call can return a pair (size, path) or None. Build paths by joining names with \"/\", with no leading slash at the top level.",
"For each entry, work out its path. A file is a candidate (size, path); a sub-folder's best candidate comes from calling largest on it with its path. Keep whichever candidate is biggest; an empty folder gives None, which must be skipped.",
"largest: best starts as None; for each name and value, build the path; get a candidate from the recursive call (for dicts) or (value, path); if it exists and beats best, replace best; return best.");
HZ("pc4",
"Recursion over a dict, building dotted keys.",
"A value that is itself a dict is flattened with the current path as its prefix; any other value is stored under the full dotted path.",
"For key, value: full = prefix + \".\" + key (or key at the top level); if value is a dict, update out with flatten_dict(value, full); else out[full] = value.");
HZ("lp21",
"Backtracking builds an answer one choice at a time, through a helper that carries the partial string and the counts so far. A string is valid if you never close more brackets than you've opened.",
"At each step you can add \"(\" if fewer than n have been opened, and \")\" if fewer have been closed than opened. When the string reaches length 2n, it's complete. Those two rules alone guarantee only balanced strings are built.",
"Write a helper build(s, opened, closed): if len(s) is 2n, record s; otherwise try adding \"(\" when allowed and \")\" when allowed. Call it with an empty string and zero counts, then return the results sorted.");
