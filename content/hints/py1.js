// ==== py.start ====
HZ("xa12",
"A function hands back a value with <code>return</code>. Strings join with <code>+</code>; an f-string puts the value of any expression inside <code>{}</code>; <code>round(x, n)</code> rounds to n decimals.",
"The empty-name case swaps in a default before building the text, and the text needs its final \"!\". Money is rounded to 2 decimals. The receipt line shouldn't repeat the maths: it calls <code>line_total</code> inside the f-string.",
"Blanks: <code>\"World\"</code>, <code>\"!\"</code>, <code>2</code>, and <code>line_total(price, qty)</code>.");
HZ("py1",
"An f-string puts values inside text: <code>f\"Hello, {name}!\"</code>. An empty string is falsy, so <code>name or \"World\"</code> picks \"World\" when name is empty.",
"The only special case is the empty name; otherwise the name goes straight into the greeting. Return the string rather than printing it.",
"Return <code>f\"Hello, {name or 'World'}!\"</code>, or use an if to replace an empty name first.");
HZ("bpy-start-1",
"<code>*</code> multiplies; <code>round(x, 2)</code> rounds to 2 decimals and returns the result.",
"The function only needs one expression: the product of price and quantity, rounded.",
"Return <code>round(price * qty, 2)</code>.");
HZ("bpy-start-2",
"A list comprehension builds a list from a loop in one line; tuple unpacking (<code>for name, price, qty in items</code>) names the parts of each item.",
"Each output line is an f-string with the name, the quantity and the line's total, which the given line_total already computes.",
"Return <code>[f\"{name} x{qty} = {line_total(price, qty)}\" for name, price, qty in items]</code>.");
HZ("py2",
"<code>//</code> gives whole units and <code>%</code> the remainder. An hour is 3600 seconds, a minute 60. <code>f\"{m:02d}\"</code> pads to two digits.",
"Hours are the seconds // 3600. What's left after the hours (seconds % 3600) splits into minutes (// 60), and the last remainder (% 60) is the seconds.",
"Compute h, m and s with those three expressions and return <code>f\"{h}:{m:02d}:{s:02d}\"</code>.");
HZ("lp1",
"Greedy change: take as many of the biggest coin as fit, then move to the next. <code>amount // coin</code> is how many fit; <code>amount % coin</code> is what's left.",
"Loop over the coins from biggest to smallest; only coins that fit at least once go into the dict, and the amount shrinks to the remainder each time.",
"For each coin in the list: if amount ≥ coin, store <code>amount // coin</code> under that coin and set <code>amount %= coin</code>. Return the dict.");
HZ("bpy-start-3",
"Build bigger results from the functions you already have; <code>sum</code> of a generator adds up values; lists join with <code>+</code>.",
"The subtotal is the sum of the line totals, the tax is the subtotal times the rate, and the total adds them, each rounded to 2 decimals. The item lines come from receipt_lines.",
"Compute subtotal, tax and total; return <code>receipt_lines(items) + [three f-strings]</code>.");
HZ("lp2",
"f-strings can align and pad: <code>f\"{s:&lt;10}\"</code> left-aligns in 10 characters, <code>f\"{x:&gt;8.2f}\"</code> right-aligns a number with 2 decimals. The width itself can be a variable: <code>{s:&lt;{w}}</code>.",
"Add the TOTAL row first, so the widths account for it. The name width is the longest name; the price width is the longest price once formatted with 2 decimals.",
"rows = items + [(\"TOTAL\", sum of prices)]; compute both widths with <code>max</code>; return one f-string per row with the name padded left, two spaces, and the price padded right.");
// ==== py.vars ====
HZ("xa13",
"<code>//</code> divides and drops the remainder; <code>%</code> gives the remainder. Floats are approximate, so compare them with a small tolerance instead of <code>==</code>.",
"Each person's share is the floor division and the leftover is the remainder. In the clock, the seconds left after removing hours are split into minutes (divide by 60) and seconds (remainder after 60). Two floats are close when the size of their difference is tiny.",
"Blanks: <code>//</code> and <code>%</code>; then <code>60</code> and <code>%</code>; then <code>1e-9</code>.");
HZ("py3",
"Arithmetic follows the usual order: multiply and divide before adding. <code>round(x, 1)</code> rounds to one decimal.",
"Apply the formula F = C × 9 / 5 + 32 to the input, then round the result.",
"Return <code>round(c * 9 / 5 + 32, 1)</code>.");
HZ("bpy-vars-1",
"Arithmetic operators follow the maths order; <code>round(x, 1)</code> rounds to one decimal.",
"Apply c × 9 / 5 + 32 and round.",
"Return <code>round(c * 9 / 5 + 32, 1)</code>.");
HZ("bpy-vars-2",
"Brackets change the order of operations: subtract first, then multiply and divide.",
"The reverse formula is (f − 32) × 5 / 9, rounded to one decimal.",
"f_to_c returning <code>round((f - 32) * 5 / 9, 1)</code>.");
HZ("py4",
"Python can assign several names at once: <code>a, b = b, a</code> builds the right-hand tuple first, then unpacks it.",
"Because the right side is evaluated before anything is assigned, no temporary variable is needed.",
"Swap with one multiple assignment and return <code>a, b</code> (a tuple).");
HZ("lp3",
"<code>//</code> and <code>%</code> split a number into whole units and a remainder. 3600 seconds make an hour and 60 make a minute. <code>:02d</code> pads to two digits.",
"First take out the hours; the remainder after hours gives the minutes; the remainder after minutes gives the seconds.",
"h = seconds // 3600, m = seconds % 3600 // 60, s = seconds % 60; return the f-string with minutes and seconds padded.");
HZ("bpy-vars-3",
"Converting through a common unit (Celsius) means you need only \"to Celsius\" and \"from Celsius\" for each unit, not every pair. A dict of small functions (lambdas) can hold them.",
"Look up how to turn the source unit into Celsius, then how to turn Celsius into the target. If either unit isn't in the tables, return None.",
"Build a to_c dict and a from_c dict of lambdas; check both units exist; return <code>round(from_c[to](to_c[frm](value)), 2)</code>.");
HZ("lp4",
"School addition works right to left with a carry. A digit character becomes a number with <code>ord(ch) - ord(\"0\")</code>. <code>total % 10</code> is the digit to write and <code>total // 10</code> the carry.",
"Use one index into each string, starting at the last digit. Keep looping while either string has digits left or a carry remains; a finished string contributes 0.",
"i, j at the ends, carry 0, out []; loop while i ≥ 0 or j ≥ 0 or carry: add carry and the available digits, append total % 10, set carry; reverse out and join it.");
// ==== py.control ====
HZ("xa14",
"An if / elif chain runs only the first branch whose condition is true, so narrower conditions must come before broader ones. In <code>a or b</code>, each side is a separate condition, and a non-empty string is always truthy.",
"<code>over &lt;= 20</code> is also true for 5 over and for 0 over, so it swallows every smaller case. <code>day == \"Sat\" or \"Sun\"</code> means <code>(day == \"Sat\") or \"Sun\"</code>, which is truthy for any day.",
"Check the bands from smallest to largest (≤ 0, then ≤ 10, then ≤ 20, else 500). Compare day with both names: <code>day in (\"Sat\", \"Sun\")</code>.");
HZ("py6",
"<code>year % 4 == 0</code> tests divisibility. The rule has an exception (centuries) and an exception to the exception (every 400 years).",
"A year is a leap year when it's divisible by 4 and, in addition, either not a century or divisible by 400.",
"Return <code>year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)</code>.");
HZ("bpy-control-1",
"<code>max(0, x)</code> returns x, or 0 if x is negative.",
"How far over is the speed minus the limit, but never below zero.",
"Return <code>max(0, speed - limit)</code>.");
HZ("bpy-control-2",
"An if / elif chain runs only the first true branch, so the bands must be checked from smallest to largest.",
"Use the given over, then: 0 means no fine, up to 10 means 100, up to 20 means 200, anything more 500.",
"fine: d = over(speed, limit); return 0, 100, 200 or 500 with an if / elif chain in that order.");
HZ("py5",
"An if / elif chain stops at the first true condition, so checking from the highest band down means each later check only sees lower scores.",
"Handle the invalid range first (a guard clause), then test 90, 80, 70 and 60 in that order, with \"F\" for anything left.",
"If score is outside 0–100 return \"invalid\"; then return \"A\", \"B\", \"C\" or \"D\" for ≥ 90, ≥ 80, ≥ 70, ≥ 60; otherwise \"F\".");
HZ("w6",
"<code>i % 3 == 0</code> means i is divisible by 3. A number divisible by both 3 and 5 is divisible by 15.",
"The order of the checks matters: test the \"both\" case first, otherwise 15 would stop at \"Fizz\".",
"Loop i from 1 to n; append \"FizzBuzz\" if divisible by 15, else \"Fizz\" for 3, else \"Buzz\" for 5, else <code>str(i)</code>; return the list.");
HZ("lp5",
"Use a guard clause for an invalid month. Leap years: divisible by 4, except centuries, which must be divisible by 400. <code>month in (4, 6, 9, 11)</code> checks a group in one go.",
"After the guard, February is the only month that depends on the year; four months have 30 days and the rest have 31.",
"Return None if not 1 ≤ month ≤ 12; if month == 2 return 29 or 28 using an is_leap helper; return 30 for April, June, September and November; otherwise 31.");
HZ("bpy-control-3",
"Guard clauses handle the \"nothing to do\" case first. <code>min(x, cap)</code> limits a value.",
"Start from fine; if it's 0 return 0 straight away (no extras without a fine). Otherwise double it in a school zone, then add 50 for each previous offence, and cap at 1,000.",
"total_fine: f = fine(...); return 0 if f == 0; double if school; add 50 × previous; return <code>min(f, 1000)</code>.");
HZ("lp6",
"Progressive tax charges each band's rate only on the slice of income inside that band. A list of (low, high, rate) tuples describes the bands.",
"For each band the income reaches (income &gt; low), the taxed slice runs from low up to the smaller of income and high.",
"Loop over the bands; when income &gt; low add <code>(min(income, high) - low) * rate</code>; return the total rounded to 2 decimals.");
// ==== py.loops ====
HZ("xa15",
"Track running values (smallest, largest, total) while a for loop visits each item; start them from a real item, not 0. A while loop repeats until its condition fails. <code>range(start, stop, -1)</code> counts down and excludes stop.",
"Both trackers start at the first item. Each round adds the current item to the total. Digital root repeats while n has two or more digits, replacing n with its digit sum. To include 1 when counting down, the stop must be one below it.",
"Blanks: <code>0</code>, <code>x</code>, <code>10</code>, <code>total</code>, and <code>0</code>.");
HZ("lw6",
"<code>range(1, 5)</code> gives 1, 2, 3, 4. <code>i % 2 == 1</code> is True for odd numbers.",
"Trace with a table: odd i adds i to x, even i subtracts 1. Write x after every step.",
"x: 0 → 1 (i=1) → 0 (i=2) → 3 (i=3) → 2 (i=4). Return that final value.");
HZ("bpy-loops-1",
"A running total starts at 0 and grows inside a for loop.",
"Visit each number once and add it to the total; an empty list leaves the total at 0.",
"total = 0; for each x add it; return total.");
HZ("lw2",
"A running total must start from the value that doesn't change a sum.",
"Every test is off by exactly one, which points at the starting value, not the loop.",
"Change <code>s = 1</code> to <code>s = 0</code>.");
HZ("lw3",
"A \"best so far\" variable must start with a value that could really be the answer.",
"Starting at 0 works when the list contains something positive, but for an all-negative list 0 stays the answer even though it isn't in the list.",
"Start with <code>best = nums[0]</code> instead of 0.");
HZ("w2",
"To find a maximum, keep the best value seen so far and update it when a bigger one appears.",
"The starting value must be a real element of the list. Starting at 0 breaks when every number is negative.",
"Set <code>best = nums[0]</code>; loop over the numbers and replace best whenever x is bigger; return best.");
HZ("lw1",
"A counter starts at 0 before the loop. A number is even when <code>x % 2</code> is 0.",
"The first blank is the counter's starting value; the second is the remainder that means \"even\".",
"Both blanks are <code>0</code>.");
HZ("lw5",
"<code>n % 10</code> is the last digit of n and <code>n // 10</code> removes it.",
"Each round of the loop adds the last digit to the total and then chops it off, until nothing is left.",
"Both blanks are <code>10</code>.");
HZ("py8",
"<code>n % 10</code> is the last digit and <code>n //= 10</code> removes it. A while loop repeats until a condition fails.",
"Two loops: the inner one adds up the digits of n; the outer one repeats that while n still has two or more digits.",
"While n ≥ 10: set total to 0, add digits with the inner loop until n is 0, then set n = total. Return n.");
HZ("bpy-loops-2",
"Track the best value seen so far; start it at a real item so all-negative lists work.",
"Guard the empty list first (return None). Then start with the first item and replace it whenever a bigger one appears.",
"my_max: if not nums return None; best = nums[0]; loop over the rest updating best; return best.");
HZ("w11",
"<code>n % 10</code> is the last digit and <code>n // 10</code> removes it. Building a number digit by digit: <code>result = result * 10 + digit</code>.",
"Work on the absolute value and put the sign back at the end; trailing zeros vanish naturally (120 → 21).",
"Save the sign; take <code>abs(n)</code>; while it's above 0, append its last digit to result and drop that digit; return sign × result.");
HZ("w9",
"A prime has exactly two divisors, 1 and itself, so numbers below 2 aren't prime. If n has a divisor, one of them is at most √n.",
"You only need to test divisors i while <code>i * i &lt;= n</code>; finding any divisor means not prime. That makes it O(√n) instead of O(n).",
"Return False for n &lt; 2; loop i from 2 while i × i ≤ n, returning False if <code>n % i == 0</code>; return True after the loop.");
HZ("py7",
"<code>i % 3 == 0</code> tests divisibility; a number divisible by both 3 and 5 is divisible by 15. <code>range(1, n + 1)</code> includes n.",
"Check the \"both\" case first, because an if / elif chain stops at the first match.",
"Loop i from 1 to n; append \"FizzBuzz\", \"Fizz\", \"Buzz\" or <code>str(i)</code> using the checks 15, 3, 5; return the list.");
HZ("lp7",
"<code>\"\".join(...)</code> glues strings together; a generator expression can pick the words whose divisor divides i. An empty string is falsy.",
"For each number, collect the words of every matching rule in order; if none match, the joined word is empty, so <code>word or str(i)</code> falls back to the number.",
"Loop i from 1 to n; <code>word = \"\".join(w for d, w in rules if i % d == 0)</code>; append <code>word or str(i)</code>; return the list.");
HZ("lw7",
"A while loop runs until a condition fails; here, until n becomes 1. A conditional expression picks between two updates.",
"Each step either halves n (even) or makes it 3n + 1 (odd); count the steps, not the values. n = 1 already needs 0 steps.",
"Steps = 0; <code>while n != 1</code>: update n with <code>n // 2</code> or <code>3 * n + 1</code>, add 1; return steps.");
HZ("bpy-loops-3",
"One loop can update several running values at once: smallest, largest and total.",
"Start smallest and largest at the first item and the total at 0; after the loop, the mean is total / length, rounded to 2 decimals.",
"stats: None for empty; lo = hi = nums[0]; for each x update lo, hi and total; return <code>(lo, hi, round(total / len(nums), 2))</code>.");
HZ("lp8",
"Keep four boundaries: top, bottom, left, right. Each lap walks the outer ring of the remaining rectangle and then shrinks the boundaries inward.",
"Walk the top row, then the right column, then (if a row remains) the bottom row backwards, then (if a column remains) the left column upwards. The checks stop single rows or columns being visited twice.",
"Return [] for an empty grid; loop while top ≤ bottom and left ≤ right doing the four walks with <code>range</code>, moving top down, right left, bottom up and left right after each.");
// ==== py.functions ====
HZ("xa16",
"Default values are created once, when <code>def</code> runs. A function without <code>return</code> gives back None. A function is a value: writing its name refers to it, adding <code>()</code> calls it.",
"The shared default list keeps tags from earlier calls. <code>calc</code> computes the answer and then throws it away. <code>multiplier</code> calls the inner function with no argument instead of handing the function back.",
"Make the default <code>None</code> and create a new list inside when it's None; put <code>return</code> in front of the <code>apply(...)</code> call; return <code>times</code> without brackets.");
HZ("py10",
"<code>*nums</code> collects any number of positional arguments into a tuple. A parameter after it, like <code>scale=1</code>, must be passed by keyword.",
"The tuple can be summed directly; multiply the sum by scale.",
"Return <code>sum(nums) * scale</code>.");
HZ("bpy-functions-1",
"A chain of ifs with early returns maps each operator to its operation; a function with no matching branch should return None explicitly.",
"Division needs a guard: if b is 0, return None instead of dividing. Any other operator symbol also returns None.",
"One <code>if op == ...: return ...</code> per operator, with <code>a / b if b != 0 else None</code> for division, and <code>return None</code> at the end.");
HZ("py9",
"Default values are evaluated once, when <code>def</code> runs, so a default <code>[]</code> would be shared by every call. <code>None</code> is the usual \"not given\" marker.",
"Use None as the default; inside the function, if bucket is None, create a fresh list. Then append and return as normal.",
"<code>def add_item(item, bucket=None)</code>; if bucket is None: bucket = []; append item; return bucket.");
HZ("bpy-functions-2",
"<code>\"3 + 4\".split()</code> gives <code>[\"3\", \"+\", \"4\"]</code>; <code>float(\"2.5\")</code> converts text to a number.",
"Unpack the three tokens, convert both numbers, and let the given apply do the arithmetic.",
"calc: <code>a, op, b = expr.split()</code>; return <code>apply(op, float(a), float(b))</code>.");
HZ("bpy-functions-3",
"After splitting, numbers are at even positions and operators at odd positions. <code>range(1, len(tokens), 2)</code> visits the operators.",
"Keep a running value starting with the first number; for each operator, combine the running value with the number after it using apply. Stop with None as soon as a step fails; an empty expression returns start.",
"calc_chain: split; return start if empty; value = float(tokens[0]); loop over operator positions updating value with apply and returning None if it's None; return value.");
HZ("lp9",
"A function can define another function and return it; the inner function remembers the outer function's variables (a closure). <code>*fs</code> collects any number of functions.",
"multiplier returns an inner function using k. compose returns a function that runs the functions from last to first, feeding each result into the next. repeat returns a function that applies f n times in a loop.",
"Write each as an outer function containing <code>def run(x)</code>: multiplier returns x * k; compose loops over <code>reversed(fs)</code> updating x; repeat loops n times updating x. Each outer function returns run.");
// ==== py.lists ====
HZ("xa17",
"Multiplying a list repeats references to the same objects. Slices take <code>a[start:stop]</code>, and a missing stop means \"to the end\". <code>a.sort()</code> sorts in place and returns None; <code>sorted(a)</code> returns a new list.",
"<code>[row] * rows</code> stores one row object several times, so setting a cell changes every row. With n = 0, <code>a[-0:]</code> is <code>a[0:]</code>, the whole list. <code>sorted_copy</code> returns None and also changes the caller's list.",
"Build the grid with a comprehension that makes a new row for each index; start the slice at <code>len(a) - n</code> (which is safe for 0); return <code>sorted(a)</code>.");
HZ("py12",
"<code>range(0, len(items), n)</code> counts 0, n, 2n, …, the start of each chunk. A slice past the end just stops early, without an error.",
"Each chunk is the slice from a start index to start + n. The last slice may be shorter, which is exactly what's wanted.",
"Loop over the chunk starts with a step of n and collect <code>items[start:start + n]</code> for each, for example in a list comprehension.");
HZ("bpy-lists-1",
"<code>x in a</code> checks membership. <code>a + [x]</code> builds a new list; <code>a[:]</code> copies. <code>append</code> would change the original, which the task forbids.",
"There are only two cases: the item is already there (return an unchanged copy) or it isn't (return a new list with it on the end). Either way the caller's list must stay untouched.",
"If the item is in todos, return a copy; otherwise return todos plus a one-item list.");
HZ("bpy-lists-2",
"A list comprehension with a filter (<code>[t for t in todos if ...]</code>) builds a new list keeping only the items you want.",
"Completing removes <b>every</b> copy of the item, and when the item is missing nothing is removed, so a filter that keeps everything not equal to it covers both cases. <code>list.remove</code> would only drop the first copy and change the original.",
"complete: return a new list of the todos that are not equal to the item.");
HZ("py11",
"Slices make new lists: <code>a[-k:]</code> is the last k items and <code>a[:-k]</code> everything before them. <code>k % len(a)</code> removes the full turns that change nothing.",
"Rotating right by k moves the last k items to the front. Rotating by the length (or a multiple) gives the same list, so reduce k first. Watch the empty list (you can't take % 0) and k = 0 (since <code>a[-0:]</code> is the whole list).",
"Return [] for an empty list; reduce k with % len; if k is 0 return a copy, otherwise return the last k items joined to the rest.");
HZ("lw4",
"Track the index of the best value, not the value itself. A strict <code>&lt;</code> keeps the first position when values repeat.",
"Start by assuming index 0 is the smallest, then compare every later element with <code>nums[best_i]</code>.",
"Set <code>best_i = 0</code>; loop i from 1; if <code>nums[i] &lt; nums[best_i]</code>, set best_i = i; return best_i.");
HZ("lw9",
"A running total remembers the sum of everything seen so far.",
"Each output item is the running total right after adding the current number, so append the total inside the loop.",
"Total = 0, out = []; for each x, add it to the total and append the total; return out.");
HZ("w10",
"You can find the top two values in one pass by tracking both. \"Distinct\" means a repeat of the largest doesn't count as second.",
"When a new maximum arrives, the old maximum becomes second. A value that's smaller than the maximum but bigger than second (and not equal to the maximum) becomes the new second.",
"Keep <code>first</code> and <code>second</code> as None; for each x: if x beats first, shift first to second and set first; elif x differs from first and beats second, set second. Return second.");
HZ("lp10",
"Negative slices count from the end: <code>a[-k:]</code> is the last k items. <code>%</code> wraps a big k into the range 0 … len − 1. <code>a[:]</code> is a copy.",
"Items that fall off the right come back at the front, so the answer is the tail followed by the head. Rotating by a multiple of the length changes nothing, which is why k is reduced first. The empty list and k = 0 need their own handling.",
"If a is empty return []. Set k to k % len(a). If k is 0 return a copy; otherwise join the last k items with the first len − k items.");
HZ("lw8",
"Each row of Pascal's triangle starts and ends with 1, and every inside number is the sum of the two numbers above it.",
"You can build row k from row k − 1: pair each neighbour <code>row[i] + row[i + 1]</code> and put a 1 on both ends. Repeat k times from <code>[1]</code>.",
"Start with <code>row = [1]</code>; repeat k times: <code>row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]</code>; return row.");
HZ("bpy-lists-3",
"<code>a.index(x)</code> gives the position of the first x. Python swaps two items in one line: <code>a[i], a[j] = a[j], a[i]</code>.",
"Work on a copy so the original isn't changed. Find the item's position; only swap if it exists and isn't already first (position 0 has nobody before it).",
"move_up: copy the list; if the item is in it, find its index i; if i is above 0, swap positions i − 1 and i; return the copy.");
HZ("lp11",
"A prefix product is the product of everything before a position; a suffix product is the product of everything after it. Both can be built in one pass each, keeping a running product.",
"The answer at i is (product left of i) × (product right of i). Store the left products in the output list on a forward pass, then multiply in the right products on a backward pass, so no division is needed (and zeros cause no trouble).",
"Start the output as all 1s. Forward: keep a running left product, write it to position i, then multiply in nums[i]. Backward: keep a running right product, multiply it into position i, then multiply in nums[i]. Return the output.");
// ==== py.dicts ====
HZ("xa18",
"<code>d.get(k, default)</code> reads a key safely. A bound method like <code>counts.get</code> is itself a function you can pass around. Sets have <code>&amp;</code> (both), <code>|</code> (either) and <code>-</code> (only the left). An empty set is <code>set()</code>, because <code>{}</code> is an empty dict.",
"Counting uses get with a default of 0. To find the key with the biggest value, <code>max</code> compares keys by <code>counts.get(key)</code>. Shared values are the intersection of two sets. has_pair needs an empty set that grows as you go, so each number checks only the ones before it.",
"Blanks: <code>get</code>, <code>get</code>, <code>&amp;</code>, and <code>set()</code>.");
HZ("py14",
"Converting to sets removes duplicates. <code>&amp;</code> is \"in both\", <code>-</code> is \"in the left but not the right\". <code>sorted</code> turns a set into a sorted list.",
"All three answers are set operations on the same two sets: the intersection, a minus b, and b minus a. Sorting each makes the order predictable.",
"Build a set from each list, then return a tuple of the three sorted results: both, only the first, only the second.");
HZ("w4",
"A dict maps keys to values. <code>counts.get(ch, 0)</code> returns the current count, or 0 for a character not seen yet.",
"Visit every character once and add 1 to its entry. Dicts keep insertion order, so characters appear in the order they were first seen.",
"Start with an empty dict; for each character set <code>counts[ch] = counts.get(ch, 0) + 1</code>; return the dict.");
HZ("pc1",
"Splitting a line on spaces, and counting with a dict.",
"The status code is the third field of each line.",
"For each line, status = line.split()[2]; counts[status] = counts.get(status, 0) + 1. Return counts.");
HZ("pc7",
"Dict copying and <code>.get(key, 0)</code>.",
"Start from a copy of the first dict and add every count from the second; keys missing from the first start at 0.",
"out = dict(d1); for k, v in d2.items(): out[k] = out.get(k, 0) + v. Return out.");
HZ("py13",
"<code>d.items()</code> gives (key, value) pairs. <code>setdefault(k, [])</code> returns the list stored at k, creating an empty one first if needed.",
"Several keys can share a value, so each new key maps to a <b>list</b> of old keys. Walk the pairs and add each old key to the list for its value; sort the lists at the end.",
"Make an empty result dict; for each key and value, append the key to the list at result[value] (created on first use); then sort every list and return the dict.");
HZ("bpy-dicts-1",
"<code>text.lower().split()</code> gives the words. <code>w.strip(\".,!?\")</code> removes punctuation from the ends only. <code>counts[w] = counts.get(w, 0) + 1</code> counts.",
"Each word has to be cleaned the same way before it's counted, or \"Hi\" and \"hi!\" would be different keys. Stripping can leave an empty string (a lone \"!\"), which should be skipped.",
"Lowercase and split the text; for each word strip the punctuation; if anything is left, add one to its count; return the counts dict.");
HZ("pc3",
"Cleaning text: replace punctuation, lowercase, split; counting with a dict.",
"Turning . , ! ? into spaces separates words cleanly; lowercasing makes \"Hi\" and \"hi\" one word.",
"Replace each punctuation mark with a space; for w in text.lower().split(): counts[w] += 1. Return counts.");
HZ("pc6",
"Grouping with <code>defaultdict(list)</code> (or setdefault).",
"Each record goes into the list for its value of the given key.",
"groups = defaultdict(list); for r in records: groups[r[key]].append(r). Return dict(groups).");
HZ("pc12",
"Walking a nested dict one key at a time.",
"Split the path on dots; at every step, if the current value isn't a dict or doesn't have the key, the lookup fails and you return the default.",
"cur = d; for key in path.split(\".\"): if not a dict or key missing, return default; cur = cur[key]. Return cur.");
HZ("bpy-dicts-2",
"<code>sorted(d, key=...)</code> sorts the keys. A key that returns a tuple sorts by the first item, then the second. Negating a number reverses its order.",
"You want highest count first and, for equal counts, alphabetical order. The sort key <code>(-count, word)</code> does both at once. Then take the first k.",
"top_words: get the counts, sort the words by (minus their count, the word), and return the first k.");
HZ("bpy-dicts-3",
"An f-string like <code>f\"{w}: {n}\"</code> builds each line. <code>len(d)</code> is the number of keys, here the distinct words.",
"Use both given functions: top_words gives the order, word_counts gives each number and the distinct total. The report is a list of lines with one extra line at the end.",
"report: get the counts; make a line \"word: count\" for each of the top k words; append \"(N distinct words)\" using the size of the counts; return the list.");
HZ("lp12",
"An inverted index maps each word to the set of places it appears. <code>enumerate(lines, 1)</code> numbers lines from 1. <code>strip(\".,!?\")</code> removes punctuation from the ends. Set intersection <code>&amp;</code> keeps what's in all sets.",
"Building: for every word on every line (lowercased and stripped), add the line number to that word's set. Searching: a line matches only if it contains every query word, which is the intersection of their sets; a word that's not in the index gives an empty set, so the result becomes empty.",
"build_index: for each numbered line, for each cleaned non-empty word, add the line number to index[word] (created as an empty set). search: lowercase and split the query; return [] if empty; start from a copy of the first word's set and intersect with each other word's set (empty if missing); return it sorted.");
// ==== py.strings ====
HZ("xa19",
"<code>split()</code> with no argument splits on any run of whitespace and ignores the ends; <code>split(\" \")</code> splits on every single space and keeps empty strings. A method needs <code>()</code> to run. <code>ord</code> and <code>chr</code> convert letters to codes and back, and <code>%</code> wraps a number into a range.",
"normalise keeps the empty pieces, so the extra spaces survive. initials returns the method object instead of the uppercase string. shift adds k to the code but never wraps, so z plus 3 lands on punctuation.",
"Use plain <code>split()</code> in normalise; add brackets to call <code>upper</code>; in shift, turn each letter into 0–25, add k, take <code>% 26</code>, then add <code>ord(\"a\")</code> back.");
HZ("py15",
"<code>w[:1]</code> is the first character, or \"\" for an empty word, so it never fails. <code>upper()</code> and <code>lower()</code> return new strings. <code>\" \".join(...)</code> glues the words back together.",
"Each word becomes its first letter uppercased plus the rest lowercased. Splitting on a single space and joining with one keeps the spacing exactly as it was.",
"Split on \" \"; for each word build first-letter-upper + rest-lower; join the results with single spaces.");
HZ("w3",
"<code>split()</code> gives the words (ignoring extra spaces), <code>[::-1]</code> reverses a list, and <code>\" \".join</code> rebuilds the sentence.",
"Only the order of the words changes, not the letters inside them, so work on the list of words rather than the characters.",
"Split into words, reverse the list, join with single spaces.");
HZ("bpy-strings-1",
"<code>s.split()</code> with no argument splits on any run of whitespace and ignores whitespace at the ends.",
"Splitting that way gives exactly the words; joining them with a single space rebuilds the text with clean spacing.",
"Return the words from split(), joined with one space.");
HZ("bpy-strings-2",
"<code>enumerate</code> gives each word's position, so you can treat the first word differently. <code>capitalize()</code> uppercases the first letter and lowercases the rest. A set makes the small-word check fast.",
"Tidy and lowercase first. Then every word is capitalised except small words, and only when they're not first: position 0 is always capitalised.",
"Define the set of small words. headline: tidy, lowercase and split; for each (i, word), keep it lowercase if i > 0 and it's small, else capitalise; join with spaces.");
HZ("pc10",
"Converting \"HH:MM\" to minutes since midnight, and modulo for wrapping past midnight.",
"The difference in minutes, taken modulo 24 × 60, gives the forward distance even when the end is on the next day.",
"to_min(t) = h * 60 + m; return (to_min(end) − to_min(start)) % 1440.");
HZ("w1",
"<code>s.lower()</code> makes every letter lowercase; <code>ch in \"aeiou\"</code> checks whether a character is a vowel.",
"Ignoring case means comparing the lowercase version of each character against the five vowels, adding one for each match.",
"Start a counter at 0; loop over <code>s.lower()</code>; add 1 when the character is in \"aeiou\"; return the counter.");
HZ("pc5",
"String methods: <code>count</code>, <code>split</code>, <code>startswith</code>, <code>endswith</code>.",
"Check each rule in turn: no spaces, exactly one @, a non-empty local part, and a domain with a dot that isn't at either end.",
"Return False if \" \" in s or s.count(\"@\") != 1; split into local and domain; require local non-empty and \".\" in domain; return not domain.startswith(\".\") and not domain.endswith(\".\").");
HZ("py16",
"A run is a block of the same character in a row. Two indexes, i at the start of a run and j moving right while the character matches, measure it: the run length is j − i.",
"Process the string run by run: from i, push j forward while s[j] equals s[i], record the character and the count, then jump i to j. Collect pieces in a list and join once at the end to stay O(n).",
"Start i at 0 and an empty list; while i is inside the string, move j from i to the end of the run, append character + str(length), set i to j; return the joined list.");
HZ("bpy-strings-3",
"<code>c.isalnum()</code> is True for letters and digits. <code>\"\".join(...)</code> rebuilds a string from kept characters. <code>replace(\" \", \"-\")</code> swaps spaces for dashes.",
"Order matters: lowercase, drop every character that isn't a letter, digit or space, then tidy (dropping punctuation can leave double spaces), and only then turn spaces into dashes.",
"slug: lowercase; keep only alphanumeric characters and spaces; tidy the result; replace the spaces with \"-\".");
HZ("lp13",
"Encoding scans runs with two indexes. Decoding has to read a number that may have several digits: collect digits in a string until you hit a letter, then <code>int</code> it. <code>ch * n</code> repeats a character.",
"encode is the run scan, writing count then character. decode walks the text: digits extend the current number, and a letter ends it, so append the letter repeated that many times and reset the number.",
"encode: scan runs, append f\"{length}{char}\" for each, join. decode: keep a digit buffer; for each character, if it's a digit add it to the buffer, otherwise append char × int(buffer) and clear the buffer; join and return.");
