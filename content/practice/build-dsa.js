// Build-ups for the DSA lessons (part 1 of 2): one small program per lesson, written in parts.
// Each part adds a function; its tests keep the earlier parts' tests.

SER("bdsa.arrays", {c:"dsa.arrays", tp:"arrays", sn:"A daily sales report"}, [
{id:"bdsa-arrays-1",d:"E",t:"Running sales totals",p:`<code>sales</code> is a list of daily sales. Write <code>running_total(sales)</code> returning a list where item i is the sum of days 0..i. One pass, carrying the sum.`,
sig:"running_total(sales)",st:R`def running_total(sales):
    pass`,
T:[["running_total([3, 1, 4])","[3, 4, 8]"],["running_total([])","[]"],["running_total([5, -2, 0])","[5, 3, 3]"]],
h:["total = 0; for x in sales: total += x; out.append(total)."],
sol:R`def running_total(sales):
    out, total = [], 0
    for x in sales:
        total += x
        out.append(total)
    return out`,
w:["sum(sales[:i + 1]) for each i: O(n²).","Carry the total forward.",["Start at 0","Add each day","Append"],"Recomputing the sum from scratch each day."]},
{id:"bdsa-arrays-2",d:"E",t:"The best sales day",p:`Write <code>best_day(sales)</code> returning the index of the highest day (the first one on ties), or −1 for an empty list. Do it in one loop without calling <code>max</code>.`,
sig:"best_day(sales)",st:R`def best_day(sales):
    pass`,
T:[["best_day([3, 9, 4, 9])","1"],["best_day([])","-1"],["best_day([-5, -2, -9])","1"]],
h:["Keep the best index; replace it only when sales[i] > sales[best] (strictly)."],
sol:R`def best_day(sales):
    best = -1
    for i, x in enumerate(sales):
        if best == -1 or x > sales[best]:
            best = i
    return best`,
w:["Sort and look up the index (loses positions).","One pass keeping the best index.",["best = −1","Strictly greater replaces","Return the index"],"Starting best at value 0 breaks all-negative days."]},
{id:"bdsa-arrays-3",d:"M",t:"Moving average of k days",p:`Write <code>moving_average(sales, k)</code>: the average of every window of k consecutive days, rounded to 2 decimals. Use <code>running_total</code>: the sum of days i..j is <code>pre[j] − pre[i − 1]</code>.`,
sig:"moving_average(sales, k)",st:R`def moving_average(sales, k):
    pass`,
T:[["moving_average([1, 2, 3, 4, 5], 2)","[1.5, 2.5, 3.5, 4.5]"],["moving_average([10, 20, 30], 3)","[20.0]"],["moving_average([1, 2], 3)","[]"],["moving_average([4, 4, 1], 1)","[4.0, 4.0, 1.0]"]],
h:["pre = [0] + running_total(sales); window ending at j (exclusive) = pre[j] − pre[j − k]."],
sol:R`def moving_average(sales, k):
    pre = [0] + running_total(sales)
    return [round((pre[j] - pre[j - k]) / k, 2) for j in range(k, len(pre))]`,
w:["Sum each window again: O(n·k).","Window sum = difference of two running totals.",["Prefix with a 0","Subtract k apart","Divide and round"],"Off-by-one: there are n − k + 1 windows."]}]);

SER("bdsa.hashing", {c:"dsa.hashing", tp:"arrays", sn:"A word-frequency tool"}, [
{id:"bdsa-hashing-1",d:"E",t:"Count words with a dict",p:`Write <code>counts(words)</code> returning a dict of word → how many times it appears. Use a plain dict and <code>.get</code> (no Counter yet).`,
sig:"counts(words)",st:R`def counts(words):
    pass`,
T:[["counts(['a', 'b', 'a'])","{'a': 2, 'b': 1}"],["counts([])","{}"],["counts(['x'] * 3)","{'x': 3}"]],
h:["c[w] = c.get(w, 0) + 1"],
sol:R`def counts(words):
    c = {}
    for w in words:
        c[w] = c.get(w, 0) + 1
    return c`,
w:["words.count(w) for every word: O(n²).","One pass with a dict.",["Empty dict","Increment with get"],"c[w] += 1 on a missing key raises KeyError."]},
{id:"bdsa-hashing-2",d:"E",t:"The k most common words",p:`Write <code>top_k(words, k)</code> returning the k most common words, most common first; ties go alphabetically.`,
sig:"top_k(words, k)",st:R`def top_k(words, k):
    pass`,
T:[["top_k(['b', 'a', 'b', 'c', 'a', 'b'], 2)","['b', 'a']"],["top_k(['z', 'y', 'x'], 2)","['x', 'y']"],["top_k([], 3)","[]"]],
h:["sorted(c, key=lambda w: (-c[w], w))[:k]"],
sol:R`def top_k(words, k):
    c = counts(words)
    return sorted(c, key=lambda w: (-c[w], w))[:k]`,
w:["Repeatedly find the max and remove it.","Sort by (−count, word).",["Count the words","Sort by the key","Slice k"],"reverse=True on the whole key also reverses the alphabetical tie-break."]},
{id:"bdsa-hashing-3",d:"M",t:"The first word that appears once",p:`Write <code>first_unique(words)</code> returning the first word (in order) whose count is 1, or <code>None</code>.`,
sig:"first_unique(words)",st:R`def first_unique(words):
    pass`,
T:[["first_unique(['a', 'b', 'a', 'c'])","'b'"],["first_unique(['a', 'a'])","None"],["first_unique(['q'])","'q'"]],
h:["Count first, then walk the list in order."],
sol:R`def first_unique(words):
    c = counts(words)
    for w in words:
        if c[w] == 1:
            return w
    return None`,
w:["For each word, count it in the whole list: O(n²).","Two passes: count, then scan in order.",["Count","Scan in order","Return the first with count 1"],"Scanning the dict instead of the list (order is insertion order, which hides the bug)."]}]);

SER("bdsa.strings", {c:"dsa.strings", tp:"strings", sn:"A text cleaner"}, [
{id:"bdsa-strings-1",d:"E",t:"Normalise text",p:`Write <code>normalize(s)</code>: lowercase it, keep only letters, digits and spaces, and collapse runs of spaces into one (no leading or trailing spaces).`,
sig:"normalize(s)",st:R`def normalize(s):
    pass`,
T:[["normalize('  Hello,   World! ')","'hello world'"],["normalize('A-B C')","'ab c'"],["normalize('')","''"]],
h:["Build a string of kept chars, then ' '.join(kept.split())."],
sol:R`def normalize(s):
    kept = "".join(ch for ch in s.lower() if ch.isalnum() or ch == " ")
    return " ".join(kept.split())`,
w:["Repeated replace('  ', ' ') calls.","Filter characters, then split/join to collapse spaces.",["Lowercase","Keep alnum and spaces","split() then join"],"Building the string with += in a loop is O(n²) in the worst case."]},
{id:"bdsa-strings-2",d:"E",t:"Palindrome, ignoring punctuation",p:`Write <code>is_pal(s)</code>: true if the normalised text, with spaces removed, reads the same both ways. Use two pointers, not a reversed copy.`,
sig:"is_pal(s)",st:R`def is_pal(s):
    pass`,
T:[["is_pal('A man, a plan, a canal: Panama')","True"],["is_pal('race a car')","False"],["is_pal('')","True"]],
h:["t = normalize(s).replace(' ', ''); move i and j inwards comparing."],
sol:R`def is_pal(s):
    t = normalize(s).replace(" ", "")
    i, j = 0, len(t) - 1
    while i < j:
        if t[i] != t[j]:
            return False
        i, j = i + 1, j - 1
    return True`,
w:["t == t[::-1] (fine, but uses a copy).","Two pointers meeting in the middle.",["Clean with normalize","Drop spaces","Compare inwards"],"Forgetting to remove spaces."]},
{id:"bdsa-strings-3",d:"M",t:"Group phrases that are anagrams",p:`Write <code>anagram_groups(words)</code>: group words that are anagrams of each other (after <code>normalize</code> and removing spaces). Return groups of the original words, each group sorted, and the list of groups sorted.`,
sig:"anagram_groups(words)",st:R`def anagram_groups(words):
    pass`,
T:[["anagram_groups(['eat', 'Tea', 'tan', 'ate', 'nat', 'bat'])","[['Tea', 'ate', 'eat'], ['bat'], ['nat', 'tan']]"],["anagram_groups([])","[]"],["anagram_groups(['Dormitory', 'dirty room'])","[['Dormitory', 'dirty room']]"]],
h:["Key = ''.join(sorted(normalize(w).replace(' ', ''))); groups.setdefault(key, []).append(w)."],
sol:R`def anagram_groups(words):
    groups = {}
    for w in words:
        key = "".join(sorted(normalize(w).replace(" ", "")))
        groups.setdefault(key, []).append(w)
    return sorted(sorted(g) for g in groups.values())`,
w:["Compare every pair: O(n²·k log k).","Sorted letters make a shared key.",["Normalise","Sort letters into a key","Group in a dict","Sort for a stable answer"],"Using the raw word (with capitals) as the key."]}]);

SER("bdsa.two", {c:"dsa.two", tp:"two", sn:"Pair tools for sorted data"}, [
{id:"bdsa-two-1",d:"E",t:"Pair with a sum in sorted data",p:`<code>a</code> is sorted. Write <code>pair_sum(a, t)</code> returning the index pair <code>(i, j)</code>, i &lt; j, with <code>a[i] + a[j] == t</code>, found by pointers from both ends, or <code>None</code>.`,
sig:"pair_sum(a, t)",st:R`def pair_sum(a, t):
    pass`,
T:[["pair_sum([1, 3, 4, 6, 9], 10)","(0, 4)"],["pair_sum([1, 2], 7)","None"],["pair_sum([2, 2], 4)","(0, 1)"]],
h:["Too small → move i right; too big → move j left."],
sol:R`def pair_sum(a, t):
    i, j = 0, len(a) - 1
    while i < j:
        s = a[i] + a[j]
        if s == t:
            return (i, j)
        if s < t:
            i += 1
        else:
            j -= 1
    return None`,
w:["Every pair: O(n²).","Sorted order tells you which pointer to move.",["Start at both ends","Compare the sum","Move one pointer"],"Moving both pointers at once skips answers."]},
{id:"bdsa-two-2",d:"E",t:"Remove duplicates from sorted data",p:`Write <code>dedupe(a)</code> for sorted <code>a</code>: return the list of distinct values, built with a slow "write" pointer over a copy (the in-place pattern).`,
sig:"dedupe(a)",st:R`def dedupe(a):
    pass`,
T:[["dedupe([1, 1, 2, 3, 3, 3])","[1, 2, 3]"],["dedupe([])","[]"],["dedupe([7])","[7]"]],
h:["w = 1; for r from 1: if a[r] != a[w − 1]: a[w] = a[r]; w += 1. Return a[:w]."],
sol:R`def dedupe(a):
    a = a[:]
    if not a:
        return a
    w = 1
    for r in range(1, len(a)):
        if a[r] != a[w - 1]:
            a[w] = a[r]
            w += 1
    return a[:w]`,
w:["list(set(a)) loses order guarantees.","Read pointer scans; write pointer keeps distinct values.",["Copy","Write pointer at 1","Copy new values forward","Slice"],"Comparing with a[r − 1] instead of the last written value is fine here, but not for 'keep at most 2'."]},
{id:"bdsa-two-3",d:"M",t:"All triplets with a sum",p:`Write <code>triplets(a, t)</code>: all distinct triplets of values (sorted inside, list sorted) from <code>a</code> that sum to t. Sort, fix the first value, and look for a pair in the rest with pointers from both ends, skipping repeated values.`,
sig:"triplets(a, t)",st:R`def triplets(a, t):
    pass`,
T:[["triplets([-1, 0, 1, 2, -1, -4], 0)","[[-1, -1, 2], [-1, 0, 1]]"],["triplets([0, 0, 0, 0], 0)","[[0, 0, 0]]"],["triplets([1, 2], 3)","[]"]],
h:["Skip i if a[i] == a[i − 1]; after a match, move both pointers past equal values."],
sol:R`def triplets(a, t):
    a, out = sorted(a), []
    for i in range(len(a) - 2):
        if i and a[i] == a[i - 1]:
            continue
        lo, hi = i + 1, len(a) - 1
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if s < t:
                lo += 1
            elif s > t:
                hi -= 1
            else:
                out.append([a[i], a[lo], a[hi]])
                lo += 1
                while lo < hi and a[lo] == a[lo - 1]:
                    lo += 1
                hi -= 1
    return out`,
w:["Three loops: O(n³).","Fix one value, two pointers for the rest: O(n²).",["Sort","Fix a[i], skip repeats","Two pointers","Skip repeats after a match"],"Forgetting to skip duplicates gives repeated triplets."]}]);

SER("bdsa.window", {c:"dsa.window", tp:"window", sn:"Streaming metrics"}, [
{id:"bdsa-window-1",d:"E",t:"Best sum of k in a row",p:`Write <code>max_sum_k(a, k)</code>: the largest sum of k consecutive numbers (assume len(a) ≥ k ≥ 1). Slide a fixed window: add the new item, subtract the one leaving.`,
sig:"max_sum_k(a, k)",st:R`def max_sum_k(a, k):
    pass`,
T:[["max_sum_k([2, 1, 5, 1, 3, 2], 3)","9"],["max_sum_k([-1, -2, -3], 1)","-1"],["max_sum_k([4, 4], 2)","8"]],
h:["s = sum(a[:k]); for i in range(k, n): s += a[i] − a[i − k]."],
sol:R`def max_sum_k(a, k):
    s = best = sum(a[:k])
    for i in range(k, len(a)):
        s += a[i] - a[i - k]
        best = max(best, s)
    return best`,
w:["Sum every window: O(n·k).","Update the sum by one in, one out.",["First window sum","Slide","Track the best"],"Starting best at 0 breaks all-negative input."]},
{id:"bdsa-window-2",d:"M",t:"Longest stretch without repeats",p:`Write <code>longest_unique(s)</code>: the length of the longest substring with no repeated character. Grow the right end; when a repeat appears, jump the left end past its last position.`,
sig:"longest_unique(s)",st:R`def longest_unique(s):
    pass`,
T:[["longest_unique('abcabcbb')","3"],["longest_unique('bbbb')","1"],["longest_unique('')","0"],["longest_unique('abba')","2"]],
h:["last = {}; if ch in last and last[ch] >= left: left = last[ch] + 1."],
sol:R`def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best`,
w:["Check every substring: O(n³).","Variable window with a last-seen dict.",["Move right","Jump left past a repeat","Record the width"],"Moving left backwards ('abba'): only jump if last[ch] >= left."]},
{id:"bdsa-window-3",d:"M",t:"Shortest window reaching a target",p:`Write <code>min_len_sum(a, t)</code> for positive numbers: the length of the shortest window with sum ≥ t, or 0 if none. Grow right; while the sum is big enough, record and shrink from the left.`,
sig:"min_len_sum(a, t)",st:R`def min_len_sum(a, t):
    pass`,
T:[["min_len_sum([2, 3, 1, 2, 4, 3], 7)","2"],["min_len_sum([1, 1, 1], 5)","0"],["min_len_sum([10], 7)","1"]],
h:["while s >= t: best = min(best, right − left + 1); s −= a[left]; left += 1."],
sol:R`def min_len_sum(a, t):
    left, s, best = 0, 0, float("inf")
    for right, x in enumerate(a):
        s += x
        while s >= t:
            best = min(best, right - left + 1)
            s -= a[left]
            left += 1
    return 0 if best == float("inf") else best`,
w:["Every window: O(n²).","Positive numbers mean shrinking always lowers the sum.",["Add right","Shrink while ≥ t","Record before shrinking"],"Using if instead of while shrinks only one step."]}]);

SER("bdsa.prefix", {c:"dsa.prefix", tp:"arrays", sn:"A range-sum service"}, [
{id:"bdsa-prefix-1",d:"E",t:"Build a prefix-sum list",p:`Write <code>prefix(a)</code> returning a list one longer than a, starting with 0, where item i is the sum of the first i numbers.`,
sig:"prefix(a)",st:R`def prefix(a):
    pass`,
T:[["prefix([3, 1, 4])","[0, 3, 4, 8]"],["prefix([])","[0]"],["prefix([-2, 2])","[0, -2, 0]"]],
h:["pre = [0]; for x in a: pre.append(pre[-1] + x)."],
sol:R`def prefix(a):
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    return pre`,
w:["sum(a[:i]) for each i.","Each entry adds one number to the previous.",["Start with [0]","Append running sums"],"Forgetting the leading 0 makes every range off by one."]},
{id:"bdsa-prefix-2",d:"E",t:"Answer a range-sum query",p:`Write <code>range_sum(pre, i, j)</code>: the sum of <code>a[i..j]</code> inclusive, from the prefix list, in O(1).`,
sig:"range_sum(pre, i, j)",st:R`def range_sum(pre, i, j):
    pass`,
T:[["range_sum(prefix([3, 1, 4, 1, 5]), 1, 3)","6"],["range_sum(prefix([3, 1, 4, 1, 5]), 0, 4)","14"],["range_sum(prefix([7]), 0, 0)","7"]],
h:["pre[j + 1] − pre[i]"],
sol:R`def range_sum(pre, i, j):
    return pre[j + 1] - pre[i]`,
w:["Loop from i to j each time.","Two lookups and a subtraction.",["pre[j + 1]","minus pre[i]"],"pre[j] − pre[i] drops a[j]."]},
{id:"bdsa-prefix-3",d:"M",t:"Count subarrays with sum k",p:`Write <code>count_k(a, k)</code>: how many contiguous subarrays sum to k (numbers can be negative). Walk the running sum, and count earlier running sums equal to <code>run − k</code> in a dict.`,
sig:"count_k(a, k)",st:R`def count_k(a, k):
    pass`,
T:[["count_k([1, 1, 1], 2)","2"],["count_k([1, -1, 0], 0)","3"],["count_k([], 0)","0"],["count_k([3, 4, 7, 2, -3, 1, 4, 2], 7)","4"]],
h:["seen = {0: 1}; total += seen.get(run − k, 0); then seen[run] += 1."],
sol:R`def count_k(a, k):
    seen, run, total = {0: 1}, 0, 0
    for x in a:
        run += x
        total += seen.get(run - k, 0)
        seen[run] = seen.get(run, 0) + 1
    return total`,
w:["range_sum for every (i, j): O(n²).","A dict of running sums seen so far: O(n).",["seen = {0: 1}","Add x","Count run − k","Record run"],"Recording run before counting counts empty subarrays when k == 0."]}]);

SER("bdsa.stack", {c:"dsa.stack", tp:"stack", sn:"A bracket and calculator checker"}, [
{id:"bdsa-stack-1",d:"E",t:"Balanced brackets",p:`Write <code>balanced(s)</code> for strings of <code>()[]{}</code> and other characters (ignored): true if every bracket closes in the right order.`,
sig:"balanced(s)",st:R`def balanced(s):
    pass`,
T:[["balanced('a(b[c]{d}e)f')","True"],["balanced('(]')","False"],["balanced('((')","False"],["balanced('')","True"]],
h:["Push openers; on a closer, the top must be its partner."],
sol:R`def balanced(s):
    pair, stack = {")": "(", "]": "[", "}": "{"}, []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pair:
            if not stack or stack.pop() != pair[ch]:
                return False
    return not stack`,
w:["Repeatedly delete '()' pairs.","A stack of open brackets.",["Push openers","Match closers with the top","Stack must end empty"],"Forgetting leftover openers ('((')."]},
{id:"bdsa-stack-2",d:"M",t:"Where is the first bracket error?",p:`Write <code>first_error(s)</code>: the index of the first closer that doesn't match, or <code>len(s)</code> if the string ends with unclosed openers, or −1 if it's balanced.`,
sig:"first_error(s)",st:R`def first_error(s):
    pass`,
T:[["first_error('(a]')","2"],["first_error('([]')","3"],["first_error('()')","-1"],["first_error(')')","0"]],
h:["Use a stack of open brackets, as balanced does, but return the index i instead of False."],
sol:R`def first_error(s):
    pair, stack = {")": "(", "]": "[", "}": "{"}, []
    for i, ch in enumerate(s):
        if ch in "([{":
            stack.append(ch)
        elif ch in pair:
            if not stack or stack.pop() != pair[ch]:
                return i
    return len(s) if stack else -1`,
w:["Call balanced on every prefix.","Same stack, reporting positions.",["Track indexes","Bad closer → its index","Leftovers → len(s)"],"Returning 0 for an empty-stack closer instead of its index."]},
{id:"bdsa-stack-3",d:"M",t:"A postfix calculator",p:`Write <code>eval_rpn(tokens)</code> for Reverse Polish notation with <code>+ - * /</code> on integers; division truncates toward zero (use <code>int(a / b)</code>).`,
sig:"eval_rpn(tokens)",st:R`def eval_rpn(tokens):
    pass`,
T:[["eval_rpn(['2', '1', '+', '3', '*'])","9"],["eval_rpn(['4', '13', '5', '/', '+'])","6"],["eval_rpn(['7', '-2', '/'])","-3"],["eval_rpn(['5'])","5"]],
h:["Numbers push; operators pop b then a and push a op b."],
sol:R`def eval_rpn(tokens):
    stack = []
    for tok in tokens:
        if tok in ("+", "-", "*", "/"):
            b, a = stack.pop(), stack.pop()
            if tok == "+": stack.append(a + b)
            elif tok == "-": stack.append(a - b)
            elif tok == "*": stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[0]`,
w:["Convert to infix and eval.","A stack of numbers; operators use the top two.",["Push numbers","Pop b, then a","Push the result"],"a // b floors (−7 // 2 is −4, not −3)."]}]);

SER("bdsa.monostack", {c:"dsa.monostack", tp:"stack", sn:"Temperature tools"}, [
{id:"bdsa-monostack-1",d:"E",t:"Next greater value",p:`Write <code>next_greater(a)</code>: for each item, the first later item that is bigger, or −1. Keep a stack of indexes still waiting for their answer.`,
sig:"next_greater(a)",st:R`def next_greater(a):
    pass`,
T:[["next_greater([2, 1, 3, 2, 4])","[3, 3, 4, 4, -1]"],["next_greater([5, 4, 3])","[-1, -1, -1]"],["next_greater([])","[]"]],
h:["While stack and a[stack[-1]] < x: out[stack.pop()] = x."],
sol:R`def next_greater(a):
    out, stack = [-1] * len(a), []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            out[stack.pop()] = x
        stack.append(i)
    return out`,
w:["For each item scan right: O(n²).","Waiting indexes on a stack get answered by the next bigger item.",["Default −1","Pop smaller waiting items","Push i"],"Pushing values instead of indexes (you can't write the answer back)."]},
{id:"bdsa-monostack-2",d:"E",t:"Days until warmer",p:`Write <code>days_until_warmer(t)</code>: for each day, how many days until a warmer temperature, or 0 if never.`,
sig:"days_until_warmer(t)",st:R`def days_until_warmer(t):
    pass`,
T:[["days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73])","[1, 1, 4, 2, 1, 1, 0, 0]"],["days_until_warmer([30, 30])","[0, 0]"],["days_until_warmer([50])","[0]"]],
h:["Keep a stack of days still waiting for a warmer one; when day i is warmer than day j on top, write i − j."],
sol:R`def days_until_warmer(t):
    out, stack = [0] * len(t), []
    for i, x in enumerate(t):
        while stack and t[stack[-1]] < x:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out`,
w:["Scan forward from each day.","Store the distance when popping.",["Default 0","Pop colder days, write the gap","Push today"],"Using <= pops equal temperatures (equal is not warmer)."]},
{id:"bdsa-monostack-3",d:"H",t:"Largest rectangle under the bars",p:`Write <code>hist_area(h)</code>: the largest rectangle area under the bars. Keep a stack of (start index, height) with increasing heights; a lower bar closes taller ones.`,
sig:"hist_area(h)",st:R`def hist_area(h):
    pass`,
T:[["hist_area([2, 1, 5, 6, 2, 3])","10"],["hist_area([2, 4])","4"],["hist_area([])","0"],["hist_area([3, 3, 3])","9"]],
h:["Append a 0 at the end to flush; when popping, width = i − start, and the new bar inherits the popped start."],
sol:R`def hist_area(h):
    stack, best = [], 0
    for i, x in enumerate(h + [0]):
        start = i
        while stack and stack[-1][1] >= x:
            j, height = stack.pop()
            best = max(best, height * (i - j))
            start = j
        stack.append((start, x))
    return best`,
w:["Every pair of bars: O(n²).","Increasing stack; popping closes rectangles.",["Sentinel 0","Pop taller bars and measure","Inherit the start"],"Forgetting that the new bar extends back to the popped start."]}]);

SER("bdsa.queue", {c:"dsa.queue", tp:"stack", sn:"A ticket line"}, [
{id:"bdsa-queue-1",d:"E",t:"Serve the first k people",p:`Write <code>serve(names, k)</code> using <code>collections.deque</code>: pop k people from the front (or everyone if fewer) and return <code>(served, still_waiting)</code> as lists.`,
sig:"serve(names, k)",st:R`def serve(names, k):
    pass`,
T:[["serve(['ann', 'bo', 'cy'], 2)","(['ann', 'bo'], ['cy'])"],["serve(['ann'], 5)","(['ann'], [])"],["serve([], 1)","([], [])"]],
h:["q = deque(names); served = [q.popleft() for _ in range(min(k, len(q)))]"],
sol:R`from collections import deque

def serve(names, k):
    q = deque(names)
    served = [q.popleft() for _ in range(min(k, len(q)))]
    return served, list(q)`,
w:["list.pop(0) is O(n) each time.","deque.popleft is O(1).",["Make a deque","Pop from the left k times","Return both lists"],"Popping from an empty deque raises IndexError."]},
{id:"bdsa-queue-2",d:"M",t:"Pass the parcel",p:`Write <code>last_standing(names, k)</code>: people stand in a circle; repeatedly move the front person to the back k − 1 times, then remove the person now at the front. Return the last one left (or None for an empty list).`,
sig:"last_standing(names, k)",st:R`def last_standing(names, k):
    pass`,
T:[["last_standing(['a', 'b', 'c', 'd', 'e'], 2)","'c'"],["last_standing(['a', 'b', 'c'], 1)","'c'"],["last_standing(['solo'], 3)","'solo'"],["last_standing([], 2)","None"]],
h:["q.rotate(-(k − 1)) moves the front k − 1 people to the back; then q.popleft()."],
sol:R`from collections import deque

def last_standing(names, k):
    if not names:
        return None
    q = deque(names)
    while len(q) > 1:
        q.rotate(-(k - 1))
        q.popleft()
    return q[0]`,
w:["Index arithmetic on a list with deletes.","A deque rotated like a circle.",["Rotate k − 1","Remove the front","Repeat until one is left"],"rotate(k − 1) rotates the wrong way."]},
{id:"bdsa-queue-3",d:"H",t:"Maximum of each window",p:`Write <code>window_max(a, k)</code>: the max of every window of size k. Keep a deque of indexes whose values decrease; drop indexes that leave the window from the front.`,
sig:"window_max(a, k)",st:R`def window_max(a, k):
    pass`,
T:[["window_max([1, 3, -1, -3, 5, 3, 6, 7], 3)","[3, 3, 5, 5, 6, 7]"],["window_max([4, 2], 1)","[4, 2]"],["window_max([9, 8, 7], 3)","[9]"]],
h:["Pop the back while a[back] <= x; pop the front if it's ≤ i − k; from i ≥ k − 1 record a[dq[0]]."],
sol:R`from collections import deque

def window_max(a, k):
    dq, out = deque(), []
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(a[dq[0]])
    return out`,
w:["max() of every window: O(n·k).","A decreasing deque: the front is always the max.",["Drop smaller from the back","Drop expired from the front","Record from the k-th item"],"Storing values (you can't tell when they expire)."]}]);

SER("bdsa.ll", {c:"dsa.ll", tp:"ll", pre:"ll", sn:"A linked list toolkit"}, [
{id:"bdsa-ll-1",d:"E",t:"Length of a linked list",p:`Write <code>length(head)</code>: count the nodes by walking <code>.next</code> until <code>None</code>.`,
sig:"length(head)",st:R`def length(head):
    pass`,
T:[["length(build([1, 2, 3]))","3"],["length(build([]))","0"],["length(build([9]))","1"]],
h:["n = 0; while head: n += 1; head = head.next"],
sol:R`def length(head):
    n = 0
    while head:
        n += 1
        head = head.next
    return n`,
w:["Convert to a list first.","Walk and count.",["Start at 0","Follow next","Stop at None"],"Checking head.next instead of head skips the last node."]},
{id:"bdsa-ll-2",d:"E",t:"Turn the links around",p:`Write <code>reverse(head)</code>: reverse the list in place and return the new head. Keep three names: prev, cur, nxt.`,
sig:"reverse(head)",st:R`def reverse(head):
    pass`,
T:[["to_list(reverse(build([1, 2, 3])))","[3, 2, 1]"],["to_list(reverse(build([])))","[]"],["to_list(reverse(build([5])))","[5]"]],
h:["nxt = cur.next; cur.next = prev; prev = cur; cur = nxt."],
sol:R`def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev`,
w:["Copy values into a list and rebuild.","Flip each arrow as you walk.",["Save next","Point back","Step forward","Return prev"],"Losing the rest of the list by overwriting cur.next before saving it."]},
{id:"bdsa-ll-3",d:"M",t:"Is the linked list a palindrome?",p:`Write <code>is_palindrome_list(head)</code> in O(1) extra space: find the middle with fast/slow pointers, reverse the second half with <code>reverse</code>, then compare the halves.`,
sig:"is_palindrome_list(head)",st:R`def is_palindrome_list(head):
    pass`,
T:[["is_palindrome_list(build([1, 2, 2, 1]))","True"],["is_palindrome_list(build([1, 2, 3, 2, 1]))","True"],["is_palindrome_list(build([1, 2]))","False"],["is_palindrome_list(build([]))","True"]],
h:["slow moves 1, fast moves 2; reverse from slow; compare from head and the reversed half."],
sol:R`def is_palindrome_list(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    a, b = head, reverse(slow)
    while b:
        if a.val != b.val:
            return False
        a, b = a.next, b.next
    return True`,
w:["Copy to a list and compare with its reverse (O(n) space).","Middle, reverse half, compare.",["Fast/slow to the middle","Reverse the second half","Walk both halves"],"Comparing until a is None (the first half still links into the middle)."]}]);

SER("bdsa.recursion", {c:"dsa.recursion", tp:"back", sn:"A recursion workshop"}, [
{id:"bdsa-recursion-1",d:"E",t:"Fast power",p:`Write <code>power(x, n)</code> for n ≥ 0 using recursion: x⁰ = 1; for even n, compute half = power(x, n // 2) once and square it; for odd n, multiply by x once more. O(log n) calls.`,
sig:"power(x, n)",st:R`def power(x, n):
    pass`,
T:[["power(3, 4)","81"],["power(7, 0)","1"],["power(10, 5)","100000"],["power(2, 100) == 2 ** 100","True"]],
h:["half = power(x, n // 2); return half * half if n % 2 == 0 else half * half * x."],
sol:R`def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    return half * half if n % 2 == 0 else half * half * x`,
w:["Multiply n times: O(n).","Halve n each call: O(log n).",["Base case n == 0","Recurse on n // 2 once","Square, maybe times x"],"Calling power(x, n // 2) twice makes it O(n) again."]},
{id:"bdsa-recursion-2",d:"E",t:"Flatten nested lists",p:`Write <code>flatten(x)</code>: given a list that may contain lists (to any depth), return one flat list of the non-list items, in order.`,
sig:"flatten(x)",st:R`def flatten(x):
    pass`,
T:[["flatten([1, [2, [3, [4]]], 5])","[1, 2, 3, 4, 5]"],["flatten([])","[]"],["flatten([[[]], ['a']])","['a']"]],
h:["For each item: if it's a list, extend with flatten(item); else append it."],
sol:R`def flatten(x):
    out = []
    for item in x:
        if isinstance(item, list):
            out.extend(flatten(item))
        else:
            out.append(item)
    return out`,
w:["Loops with a manual depth counter.","Recurse into every sub-list.",["Loop items","Recurse on lists","Append the rest"],"Appending the flattened list instead of extending (it nests again)."]},
{id:"bdsa-recursion-3",d:"M",t:"All subsets",p:`Write <code>subsets(a)</code>: every subset of a (distinct items), each as a list in the original order. Return them sorted. Each call decides: include a[i] or skip it.`,
sig:"subsets(a)",st:R`def subsets(a):
    pass`,
T:[["subsets([1, 2, 3])","[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]"],["subsets([])","[[]]"],["len(subsets(list(range(10))))","1024"]],
h:["go(i, chosen): at i == len(a) record a copy; else go(i + 1, chosen + [a[i]]) and go(i + 1, chosen)."],
sol:R`def subsets(a):
    out = []
    def go(i, chosen):
        if i == len(a):
            out.append(chosen)
            return
        go(i + 1, chosen + [a[i]])
        go(i + 1, chosen)
    go(0, [])
    return sorted(out)`,
w:["Count in binary from 0 to 2ⁿ − 1 (works, less clear).","Include/skip at each index: a binary tree of choices.",["Base: all items decided","Include a[i]","Skip a[i]"],"Appending the same list object, then mutating it."]}]);

SER("bdsa.sort", {c:"dsa.sort", tp:"sort", sn:"Sorting by hand"}, [
{id:"bdsa-sort-1",d:"E",t:"Merge two sorted lists",p:`Write <code>merge(a, b)</code> for two sorted lists: return one sorted list, by repeatedly taking the smaller front item (take from a on ties, to stay stable).`,
sig:"merge(a, b)",st:R`def merge(a, b):
    pass`,
T:[["merge([1, 4, 9], [2, 3, 10])","[1, 2, 3, 4, 9, 10]"],["merge([], [1])","[1]"],["merge([2, 2], [2])","[2, 2, 2]"]],
h:["i = j = 0; while both: append the smaller; then add the leftovers."],
sol:R`def merge(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]`,
w:["sorted(a + b): O(n log n).","Two pointers: O(n).",["Compare fronts","Take the smaller","Append leftovers"],"Using < instead of <= breaks stability."]},
{id:"bdsa-sort-2",d:"M",t:"Merge sort",p:`Write <code>merge_sort(a)</code>: split in half, sort each half recursively, and join them with <code>merge</code>. Return a new list.`,
sig:"merge_sort(a)",st:R`def merge_sort(a):
    pass`,
T:[["merge_sort([5, 2, 4, 6, 1, 3])","[1, 2, 3, 4, 5, 6]"],["merge_sort([])","[]"],["merge_sort([1])","[1]"],["merge_sort(list(range(50, 0, -1))) == list(range(1, 51))","True"]],
h:["if len(a) <= 1: return a[:]; mid = len(a) // 2."],
sol:R`def merge_sort(a):
    if len(a) <= 1:
        return a[:]
    mid = len(a) // 2
    return merge(merge_sort(a[:mid]), merge_sort(a[mid:]))`,
w:["Insertion sort: O(n²).","Divide, sort halves, merge: O(n log n).",["Base case","Split","Recurse","Merge"],"Missing the base case recurses forever."]},
{id:"bdsa-sort-3",d:"M",t:"Sort by how often it appears",p:`Write <code>by_frequency(a)</code>: sort numbers by how often they appear (most frequent first); equal frequencies go in increasing value. Use a sort key.`,
sig:"by_frequency(a)",st:R`def by_frequency(a):
    pass`,
T:[["by_frequency([4, 6, 2, 6, 4, 4])","[4, 4, 4, 6, 6, 2]"],["by_frequency([3, 1, 2])","[1, 2, 3]"],["by_frequency([])","[]"]],
h:["sorted(a, key=lambda x: (-count[x], x))"],
sol:R`def by_frequency(a):
    count = {}
    for x in a:
        count[x] = count.get(x, 0) + 1
    return sorted(a, key=lambda x: (-count[x], x))`,
w:["Write a custom comparison sort.","A tuple key (−count, value) does both rules.",["Count","Sort with the key"],"Calling a.count(x) inside the key is O(n²)."]}]);

SER("bdsa.bsearch", {c:"dsa.bsearch", tp:"bsearch", sn:"Searching a sorted log"}, [
{id:"bdsa-bsearch-1",d:"E",t:"Lower bound without bisect",p:`Write <code>lower_bound(a, x)</code> without bisect: the first index i where <code>a[i] &gt;= x</code> in sorted a (len(a) if none). Use the half-open loop <code>lo, hi = 0, len(a)</code>.`,
sig:"lower_bound(a, x)",st:R`def lower_bound(a, x):
    pass`,
T:[["lower_bound([1, 3, 3, 5], 3)","1"],["lower_bound([1, 3, 3, 5], 4)","3"],["lower_bound([1, 3], 9)","2"],["lower_bound([], 1)","0"]],
h:["while lo < hi: mid = (lo + hi) // 2; if a[mid] < x: lo = mid + 1 else: hi = mid."],
sol:R`def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
w:["Scan from the left: O(n).","Halve the range each step.",["lo = 0, hi = len","Move lo past smaller","Shrink hi otherwise"],"Using hi = len − 1 with lo < hi misses 'not found'."]},
{id:"bdsa-bsearch-2",d:"E",t:"Count values in a range",p:`Write <code>count_between(a, lo, hi)</code>: how many items of sorted a satisfy lo ≤ x ≤ hi, using two calls to <code>lower_bound</code>.`,
sig:"count_between(a, lo, hi)",st:R`def count_between(a, lo, hi):
    pass`,
T:[["count_between([1, 2, 2, 3, 5, 8], 2, 5)","4"],["count_between([1, 2], 3, 4)","0"],["count_between([4, 4, 4], 4, 4)","3"]],
h:["lower_bound(a, hi + 1) − lower_bound(a, lo) for integers."],
sol:R`def count_between(a, lo, hi):
    return lower_bound(a, hi + 1) - lower_bound(a, lo)`,
w:["Count with a loop.","Two boundaries, one subtraction.",["Start = first ≥ lo","End = first > hi","Subtract"],"lower_bound(a, hi) misses the copies equal to hi."]},
{id:"bdsa-bsearch-3",d:"M",t:"Smallest truck capacity",p:`Write <code>min_capacity(weights, days)</code>: packages must ship in order, at most one truckload per day. Return the smallest capacity that ships everything within <code>days</code>. Binary search on the answer between max(weights) and sum(weights).`,
sig:"min_capacity(weights, days)",st:R`def min_capacity(weights, days):
    pass`,
T:[["min_capacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5)","15"],["min_capacity([3, 2, 2, 4, 1, 4], 3)","6"],["min_capacity([7], 1)","7"]],
h:["fits(cap): count days greedily. Find the smallest cap where fits is true."],
sol:R`def min_capacity(weights, days):
    def fits(cap):
        need, load = 1, 0
        for w in weights:
            if load + w > cap:
                need, load = need + 1, 0
            load += w
        return need <= days
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
w:["Try every capacity upwards.","'Fits' is monotonic, so binary search the capacity.",["Greedy check","Search between max and sum","Keep the smallest that fits"],"Starting lo below max(weights): one package could never fit."]}]);

SER("bdsa.tree", {c:"dsa.tree", tp:"tree", pre:"tree", sn:"Tree measurements"}, [
{id:"bdsa-tree-1",d:"E",t:"Height of a tree",p:`Write <code>height(root)</code>: the number of nodes on the longest root-to-leaf path (0 for an empty tree).`,
sig:"height(root)",st:R`def height(root):
    pass`,
T:[["height(build_tree([3, 9, 20, None, None, 15, 7]))","3"],["height(build_tree([]))","0"],["height(build_tree([1, 2, None, 3]))","3"]],
h:["1 + max(height(left), height(right))"],
sol:R`def height(root):
    if root is None:
        return 0
    return 1 + max(height(root.left), height(root.right))`,
w:["BFS counting levels (also fine).","Recursion: each node is 1 + its taller child.",["Empty → 0","Recurse on both","Add 1"],"Returning 1 for None counts phantom nodes."]},
{id:"bdsa-tree-2",d:"E",t:"Sum of each tree level",p:`Write <code>level_sums(root)</code>: a list with the sum of the values on each level, top to bottom. Use BFS with a queue, one level at a time.`,
sig:"level_sums(root)",st:R`def level_sums(root):
    pass`,
T:[["level_sums(build_tree([3, 9, 20, None, None, 15, 7]))","[3, 29, 22]"],["level_sums(build_tree([]))","[]"],["level_sums(build_tree([1, -1, -1]))","[1, -2]"]],
h:["for _ in range(len(q)): process exactly one level."],
sol:R`from collections import deque

def level_sums(root):
    if root is None:
        return []
    out, q = [], deque([root])
    while q:
        s = 0
        for _ in range(len(q)):
            n = q.popleft()
            s += n.val
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        out.append(s)
    return out`,
w:["DFS with a depth argument (also works).","BFS level by level.",["Queue the root","Process len(q) nodes","Record the level sum"],"Not fixing len(q) before the loop mixes levels."]},
{id:"bdsa-tree-3",d:"M",t:"Diameter of a tree",p:`Write <code>diameter(root)</code>: the number of edges on the longest path between any two nodes. At each node, the best path through it is height(left) + height(right). Compute heights and the best in one DFS.`,
sig:"diameter(root)",st:R`def diameter(root):
    pass`,
T:[["diameter(build_tree([1, 2, 3, 4, 5]))","3"],["diameter(build_tree([1]))","0"],["diameter(build_tree([]))","0"],["diameter(build_tree([1, 2, None, 3, 4, 5, None, None, 6]))","4"]],
h:["A helper returns the height and updates a nonlocal best with l + r."],
sol:R`def diameter(root):
    best = 0
    def h(n):
        nonlocal best
        if n is None:
            return 0
        l, r = h(n.left), h(n.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    h(root)
    return best`,
w:["Call height at every node: O(n²).","One DFS returning height and tracking the best.",["Heights of both sides","Best = l + r","Return 1 + max"],"Assuming the longest path goes through the root."]}]);

SER("bdsa.bst", {c:"dsa.bst", tp:"tree", pre:"tree", sn:"A binary search tree of numbers"}, [
{id:"bdsa-bst-1",d:"E",t:"Add a value to a BST",p:`Write <code>insert(root, v)</code>: insert v into the BST (smaller to the left, bigger or equal to the right) and return the root (a new <code>TreeNode(v)</code> if the tree was empty).`,
sig:"insert(root, v)",st:R`def insert(root, v):
    pass`,
T:[["tree_to_list(insert(build_tree([4, 2, 7]), 5))","[4, 2, 7, None, None, 5]"],["tree_to_list(insert(None, 1))","[1]"],["tree_to_list(insert(build_tree([4, 2, 7]), 1))","[4, 2, 7, 1]"]],
h:["If root is None return TreeNode(v); go left or right and assign the returned subtree."],
sol:R`def insert(root, v):
    if root is None:
        return TreeNode(v)
    if v < root.val:
        root.left = insert(root.left, v)
    else:
        root.right = insert(root.right, v)
    return root`,
w:["Rebuild the tree from a sorted list.","Walk down one side until an empty spot.",["Empty → new node","Go left or right","Return the root"],"Forgetting to assign the result back to root.left / root.right."]},
{id:"bdsa-bst-2",d:"E",t:"Build and search a BST",p:`Write <code>from_values(vals)</code> (insert each value into an empty tree, in order) and <code>contains(root, v)</code> (walk down without recursion).`,
sig:"contains(root, v)",st:R`def from_values(vals):
    pass

def contains(root, v):
    pass`,
T:[["contains(from_values([8, 3, 10, 1, 6]), 6)","True"],["contains(from_values([8, 3, 10, 1, 6]), 7)","False"],["contains(from_values([]), 1)","False"],["tree_to_list(from_values([2, 1, 3]))","[2, 1, 3]"]],
h:["while root: if v == root.val: True; root = root.left if v < root.val else root.right."],
sol:R`def from_values(vals):
    root = None
    for v in vals:
        root = insert(root, v)
    return root

def contains(root, v):
    while root:
        if v == root.val:
            return True
        root = root.left if v < root.val else root.right
    return False`,
w:["Search the whole tree.","Each comparison discards one side.",["Insert each value","Walk left or right","Stop at None"],"Searching both sides throws away the BST advantage."]},
{id:"bdsa-bst-3",d:"M",t:"k-th smallest in a BST",p:`Write <code>kth_smallest(root, k)</code>: walk in order (left, node, right) with an explicit stack and return the k-th value visited (1-based).`,
sig:"kth_smallest(root, k)",st:R`def kth_smallest(root, k):
    pass`,
T:[["kth_smallest(from_values([5, 3, 6, 2, 4, 1]), 3)","3"],["kth_smallest(from_values([5, 3, 6, 2, 4, 1]), 6)","6"],["kth_smallest(from_values([9]), 1)","9"]],
h:["Push left children; pop, count, then go right."],
sol:R`def kth_smallest(root, k):
    stack, node = [], root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
    return None`,
w:["Collect all values and sort.","In-order visits a BST in sorted order; stop at k.",["Go left pushing","Pop and count","Go right"],"Off by one: k is 1-based."]}]);

SER("bdsa.heap", {c:"dsa.heap", tp:"heap", sn:"A priority job queue"}, [
{id:"bdsa-heap-1",d:"E",t:"The k smallest numbers",p:`Write <code>k_smallest(a, k)</code> returning the k smallest numbers in increasing order, using <code>heapq</code> (heapify, then pop k times).`,
sig:"k_smallest(a, k)",st:R`def k_smallest(a, k):
    pass`,
T:[["k_smallest([5, 1, 4, 2, 3], 3)","[1, 2, 3]"],["k_smallest([2], 5)","[2]"],["k_smallest([], 1)","[]"]],
h:["h = a[:]; heapq.heapify(h); pop min(k, len(h)) times."],
sol:R`import heapq

def k_smallest(a, k):
    h = a[:]
    heapq.heapify(h)
    return [heapq.heappop(h) for _ in range(min(k, len(h)))]`,
w:["sorted(a)[:k]: O(n log n).","heapify is O(n), each pop O(log n).",["Copy","Heapify","Pop k times"],"heapify changes the input list in place."]},
{id:"bdsa-heap-2",d:"M",t:"Merge many sorted lists",p:`Write <code>merge_lists(lists)</code>: merge any number of sorted lists into one sorted list. Keep one (value, list index, position) entry per list in a heap.`,
sig:"merge_lists(lists)",st:R`def merge_lists(lists):
    pass`,
T:[["merge_lists([[1, 4, 5], [1, 3, 4], [2, 6]])","[1, 1, 2, 3, 4, 4, 5, 6]"],["merge_lists([[], [1]])","[1]"],["merge_lists([])","[]"]],
h:["Push the first item of each list; pop the smallest and push the next item from the same list."],
sol:R`import heapq

def merge_lists(lists):
    h = [(l[0], i, 0) for i, l in enumerate(lists) if l]
    heapq.heapify(h)
    out = []
    while h:
        v, i, j = heapq.heappop(h)
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(h, (lists[i][j + 1], i, j + 1))
    return out`,
w:["Concatenate and sort.","A heap holding each list's current front: O(N log k).",["Push fronts","Pop smallest","Push its successor"],"Pushing only the value loses which list it came from."]},
{id:"bdsa-heap-3",d:"M",t:"Run jobs by priority",p:`Write <code>run_jobs(jobs)</code>: jobs are <code>(arrival, priority, name)</code>, in any order. At each time step from 0, add the jobs that have arrived, then run the one with the lowest priority number (ties: earliest arrival, then name). One job per step; if none is waiting, time still moves on. Return the names in run order.`,
sig:"run_jobs(jobs)",st:R`def run_jobs(jobs):
    pass`,
T:[["run_jobs([(0, 2, 'b'), (0, 1, 'a'), (1, 0, 'c')])","['a', 'c', 'b']"],["run_jobs([(3, 1, 'late')])","['late']"],["run_jobs([])","[]"],["run_jobs([(0, 5, 'x'), (0, 5, 'w')])","['w', 'x']"]],
h:["Sort jobs by arrival; push (priority, arrival, name) as time reaches them."],
sol:R`import heapq

def run_jobs(jobs):
    jobs = sorted(jobs)
    h, out, t, k = [], [], 0, 0
    while len(out) < len(jobs):
        while k < len(jobs) and jobs[k][0] <= t:
            arr, pr, name = jobs[k]
            heapq.heappush(h, (pr, arr, name))
            k += 1
        if h:
            out.append(heapq.heappop(h)[2])
        t += 1
    return out`,
w:["Scan all waiting jobs each step.","A heap ordered by (priority, arrival, name).",["Sort by arrival","Push arrived jobs","Pop one per step","Advance time"],"Pushing (name, priority) orders by name first."]}]);

SER("bdsa.graph", {c:"dsa.graph", tp:"graph", sn:"A map of a small town"}, [
{id:"bdsa-graph-1",d:"E",t:"Build an adjacency list",p:`Write <code>build_adj(edges)</code> for undirected roads <code>(a, b)</code>: return a dict of place → sorted list of neighbours.`,
sig:"build_adj(edges)",st:R`def build_adj(edges):
    pass`,
T:[["build_adj([('a', 'b'), ('a', 'c')])","{'a': ['b', 'c'], 'b': ['a'], 'c': ['a']}"],["build_adj([])","{}"],["build_adj([(1, 2), (2, 3), (3, 1)])","{1: [2, 3], 2: [1, 3], 3: [1, 2]}"]],
h:["setdefault(a, []).append(b) and the reverse; sort each list at the end."],
sol:R`def build_adj(edges):
    adj = {}
    for a, b in edges:
        adj.setdefault(a, []).append(b)
        adj.setdefault(b, []).append(a)
    return {k: sorted(v) for k, v in adj.items()}`,
w:["An n × n matrix (wastes space for sparse maps).","A dict of lists, both directions.",["Add a→b","Add b→a","Sort"],"Adding only one direction for an undirected road."]},
{id:"bdsa-graph-2",d:"E",t:"Places you can reach",p:`Write <code>reachable(edges, start)</code>: all places reachable from start (including start), sorted. Use DFS with a stack and a visited set.`,
sig:"reachable(edges, start)",st:R`def reachable(edges, start):
    pass`,
T:[["reachable([(1, 2), (2, 3), (4, 5)], 1)","[1, 2, 3]"],["reachable([(1, 2)], 9)","[9]"],["reachable([(1, 2), (2, 1)], 2)","[1, 2]"]],
h:["adj = build_adj(edges); stack = [start]; pop, add unseen neighbours."],
sol:R`def reachable(edges, start):
    adj = build_adj(edges)
    seen, stack = {start}, [start]
    while stack:
        for v in adj.get(stack.pop(), []):
            if v not in seen:
                seen.add(v)
                stack.append(v)
    return sorted(seen)`,
w:["Recursive DFS (fine for small maps).","Iterative DFS with a visited set.",["Build adjacency","Stack from start","Visit unseen neighbours"],"Marking visited on pop instead of on push can push the same node many times."]},
{id:"bdsa-graph-3",d:"M",t:"Count the neighbourhoods",p:`Write <code>components(n, edges)</code> for places 0..n − 1: the number of connected groups. Start a search from every place not yet visited.`,
sig:"components(n, edges)",st:R`def components(n, edges):
    pass`,
T:[["components(5, [(0, 1), (1, 2), (3, 4)])","2"],["components(3, [])","3"],["components(4, [(0, 1), (2, 3), (1, 2)])","1"]],
h:["For each place not seen: count += 1 and mark everything reachable from it."],
sol:R`def components(n, edges):
    seen, count = set(), 0
    for s in range(n):
        if s not in seen:
            count += 1
            seen.update(reachable(edges, s))
    return count`,
w:["Union-find (also fine).","One search per unvisited place.",["Loop all places","New search = new group","Mark what it reaches"],"Looping only over places that appear in edges misses isolated ones."]}]);

SER("bdsa.topo", {c:"dsa.topo", tp:"graph", sn:"A course planner"}, [
{id:"bdsa-topo-1",d:"E",t:"Count prerequisites",p:`Courses are 0..n − 1; an edge <code>(a, b)</code> means "a before b". Write <code>indegrees(n, edges)</code>: for each course, how many prerequisites it has.`,
sig:"indegrees(n, edges)",st:R`def indegrees(n, edges):
    pass`,
T:[["indegrees(4, [(0, 1), (0, 2), (1, 3), (2, 3)])","[0, 1, 1, 2]"],["indegrees(2, [])","[0, 0]"],["indegrees(3, [(0, 2), (1, 2)])","[0, 0, 2]"]],
h:["deg = [0] * n; for a, b: deg[b] += 1."],
sol:R`def indegrees(n, edges):
    deg = [0] * n
    for a, b in edges:
        deg[b] += 1
    return deg`,
w:["Count with nested loops.","One pass over the edges.",["Zeros","Increment the target"],"Incrementing deg[a] counts what a unlocks, not what it needs."]},
{id:"bdsa-topo-2",d:"M",t:"A valid course order",p:`Write <code>course_order(n, edges)</code>: Kahn's algorithm, always taking the <b>smallest</b> ready course next (use a heap), so the answer is unique. Return <code>[]</code> if there is a cycle.`,
sig:"course_order(n, edges)",st:R`def course_order(n, edges):
    pass`,
T:[["course_order(4, [(0, 1), (0, 2), (1, 3), (2, 3)])","[0, 1, 2, 3]"],["course_order(3, [(2, 0), (1, 0)])","[1, 2, 0]"],["course_order(2, [(0, 1), (1, 0)])","[]"]],
h:["Start the heap with every course of indegree 0; when you take one, lower its successors' indegrees."],
sol:R`import heapq

def course_order(n, edges):
    deg = indegrees(n, edges)
    nxt = [[] for _ in range(n)]
    for a, b in edges:
        nxt[a].append(b)
    ready = [i for i in range(n) if deg[i] == 0]
    heapq.heapify(ready)
    out = []
    while ready:
        u = heapq.heappop(ready)
        out.append(u)
        for v in nxt[u]:
            deg[v] -= 1
            if deg[v] == 0:
                heapq.heappush(ready, v)
    return out if len(out) == n else []`,
w:["Try permutations.","Kahn: repeatedly take a course with no remaining prerequisites.",["Indegrees","Heap of ready courses","Take one, unlock others","Cycle if some are left"],"Returning a partial order when there's a cycle."]},
{id:"bdsa-topo-3",d:"M",t:"Fewest semesters",p:`Write <code>semesters(n, edges)</code>: you can take any number of ready courses per semester. Return the fewest semesters to take all courses, or −1 if impossible. Process ready courses level by level.`,
sig:"semesters(n, edges)",st:R`def semesters(n, edges):
    pass`,
T:[["semesters(4, [(0, 1), (0, 2), (1, 3), (2, 3)])","3"],["semesters(3, [])","1"],["semesters(2, [(0, 1), (1, 0)])","-1"],["semesters(5, [(0, 1), (1, 2), (2, 3), (3, 4)])","5"]],
h:["Take all ready courses at once as one term, then find the next ready ones; count the terms."],
sol:R`def semesters(n, edges):
    deg = indegrees(n, edges)
    nxt = [[] for _ in range(n)]
    for a, b in edges:
        nxt[a].append(b)
    level = [i for i in range(n) if deg[i] == 0]
    taken = count = 0
    while level:
        count += 1
        taken += len(level)
        new = []
        for u in level:
            for v in nxt[u]:
                deg[v] -= 1
                if deg[v] == 0:
                    new.append(v)
        level = new
    return count if taken == n else -1`,
w:["Longest path by brute force.","Kahn level by level: each level is one semester.",["Start with indegree 0","Take the whole level","Unlock the next level","Check all were taken"],"Counting courses instead of levels."]}]);

SER("bdsa.dijkstra", {c:"dsa.dijkstra", tp:"graph", sn:"A route planner"}, [
{id:"bdsa-dijkstra-1",d:"E",t:"Build a weighted road map",p:`Write <code>build(edges)</code> for one-way roads <code>(a, b, minutes)</code>: return a dict of a → list of <code>(b, minutes)</code>, in input order.`,
sig:"build(edges)",st:R`def build(edges):
    pass`,
T:[["build([('h', 'w', 5), ('h', 's', 2), ('s', 'w', 1)])","{'h': [('w', 5), ('s', 2)], 's': [('w', 1)]}"],["build([])","{}"],["build([(1, 2, 7)])","{1: [(2, 7)]}"]],
h:["adj.setdefault(a, []).append((b, w))"],
sol:R`def build(edges):
    adj = {}
    for a, b, w in edges:
        adj.setdefault(a, []).append((b, w))
    return adj`,
w:["A matrix of weights.","A dict of (neighbour, weight) lists.",["Loop edges","Append (b, w) under a"],"Adding the reverse edge for one-way roads."]},
{id:"bdsa-dijkstra-2",d:"M",t:"Shortest travel times",p:`Write <code>shortest(edges, src)</code>: Dijkstra with heapq. Return a dict of place → shortest minutes, for every reachable place.`,
sig:"shortest(edges, src)",st:R`def shortest(edges, src):
    pass`,
T:[["shortest([('h', 'w', 5), ('h', 's', 2), ('s', 'w', 1)], 'h')","{'h': 0, 'w': 3, 's': 2}"],["shortest([], 'x')","{'x': 0}"],["shortest([(1, 2, 4), (1, 3, 1), (3, 2, 2), (2, 4, 1)], 1)","{1: 0, 2: 3, 3: 1, 4: 4}"]],
h:["Pop (d, u); skip if d > dist[u]; relax each (v, w)."],
sol:R`import heapq

def shortest(edges, src):
    adj = build(edges)
    dist = {src: 0}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj.get(u, []):
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    return dist`,
w:["Try all paths.","Always settle the closest unsettled place next.",["dist[src] = 0","Pop the closest","Skip stale entries","Relax edges"],"Not skipping stale heap entries (correct, but slow)."]},
{id:"bdsa-dijkstra-3",d:"M",t:"The shortest route itself",p:`Write <code>route(edges, src, dst)</code>: the list of places on a shortest path from src to dst, or <code>[]</code> if unreachable. Record each place's parent when you improve its distance, then walk back from dst.`,
sig:"route(edges, src, dst)",st:R`def route(edges, src, dst):
    pass`,
T:[["route([('h', 'w', 5), ('h', 's', 2), ('s', 'w', 1)], 'h', 'w')","['h', 's', 'w']"],["route([(1, 2, 1)], 2, 1)","[]"],["route([], 'a', 'a')","['a']"],["route([(1, 2, 4), (1, 3, 1), (3, 2, 2), (2, 4, 1)], 1, 4)","[1, 3, 2, 4]"]],
h:["parent[v] = u whenever dist[v] improves; then follow parent from dst to src and reverse."],
sol:R`import heapq

def route(edges, src, dst):
    adj = build(edges)
    dist, parent = {src: 0}, {src: None}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj.get(u, []):
            if d + w < dist.get(v, float("inf")):
                dist[v], parent[v] = d + w, u
                heapq.heappush(pq, (d + w, v))
    if dst not in dist:
        return []
    path = []
    while dst is not None:
        path.append(dst)
        dst = parent[dst]
    return path[::-1]`,
w:["Store whole paths in the heap (memory heavy).","Store one parent per place and walk back.",["Dijkstra with parents","Unreachable → []","Walk back from dst","Reverse"],"Forgetting to reverse the walked-back path."]}]);
