// Data structures and algorithms (continued): lesson layout content for the later DSA lessons.
{
MORE({id:"dsa.trie",
hook:{s:`<p>An online shop has two million product names. Every time a customer types a letter into the search box, the page should show the first few names that start with what they've typed. Scanning two million strings on every keystroke is far too slow, and a hash set can only answer "is this exact word here?", not "what starts with <i>mou</i>?".</p>`,
 q:`How do you answer "which words start with this prefix?" without looking at every word?`,
 a:`the trie (prefix tree): nested dicts with an end-of-word marker, insert and lookup in O(length of the word), prefix counts, autocomplete by a DFS below the prefix node, wildcard search, and a trie combined with a grid DFS for word search.`},
mcq:[["Looking up a word of length L in a trie that holds n words costs…",["O(L)","O(n · L)","O(L · log n)"],0,"You follow one child per letter, so the work depends only on the word's length, however many words are stored. Comparing with every word would be O(n · L), a binary search in a sorted list O(L · log n)."],
 ["Why does a trie need an end marker such as <code>\"$\"</code> on the node where a word ends?",["Without it, every prefix would look like a stored word","Without it, a lookup wouldn't stop at the last letter","Without it, words couldn't share their first letters"],0,"After inserting only \"cart\", the path c → a → r exists, but \"car\" isn't stored. Only the marker says whether a word ends at a node."],
 ["You only ever need to check whether whole words are in a dictionary, never prefixes. What's the best choice?",["A set, which looks up the hash of the whole word","A trie, which follows the word letter by letter","A dict from each first letter to a list of its words"],0,"Both a set and a trie need O(L) per lookup, but the set is simpler and uses far less memory. Tries pay off for prefix questions: autocomplete, \"does any word start with…\", shortest root."],
 ["In Word Search II (find many words on a letter grid), why build a trie of the words first?",["One search from each cell looks for all the words at once","One search from a single cell is enough for all the words","The search no longer has to mark the cells it has used"],0,"Each search also stops as soon as its path isn't a prefix of any word. Searching for each word separately would repeat the same walks over the grid. You still start at every cell and mark the cells on the current path."],
 {k:"out",q:"What does this print?",code:R`root = {}
for w in ["tea", "ten", "to"]:
    node = root
    for ch in w:
        node = node.setdefault(ch, {})
    node["$"] = True
print(sorted(root), sorted(root["t"]), len(root["t"]["e"]))`,a:"['t'] ['e', 'o'] 2",why:"All three words share the first node \"t\". Below it come \"e\" (for tea and ten) and \"o\". The \"e\" node has two children, \"a\" and \"n\"."},
 {k:"out",q:"Each node counts how many words pass through it. What does this print?",code:R`root = {"#": 0}
for w in ["app", "apple", "apt", "bat"]:
    node = root
    node["#"] += 1
    for ch in w:
        node = node.setdefault(ch, {"#": 0})
        node["#"] += 1
print(root["#"], root["a"]["#"], root["a"]["p"]["p"]["#"])`,a:"4 3 2",why:"All 4 words pass the root; 3 start with \"a\" (app, apple, apt); 2 start with \"app\". With these counts, \"how many words start with this prefix?\" is just a walk to the prefix node."},
 {k:"val",q:"How many nodes, including the root, does this trie have? What is <code>n</code>?",code:R`def count_nodes(words):
    root, nodes = {}, 1
    for w in words:
        node = root
        for ch in w:
            if ch not in node:
                node[ch] = {}
                nodes += 1
            node = node[ch]
    return nodes
n = count_nodes(["car", "cart", "cat", "dog"])`,a:"9",ev:"n",why:"Root 1, then c, a, r (4), t below r for \"cart\" (5), t below a for \"cat\" (6), and d, o, g (9). Shared prefixes are stored only once."},
 {k:"val",q:"This <code>has_word</code> has a bug. What is <code>r</code>?",code:R`def has_word(trie, w):
    node = trie
    for ch in w:
        if ch not in node:
            return False
        node = node[ch]
    return True
t = {"c": {"a": {"r": {"$": True, "t": {"$": True}}}}}
r = has_word(t, "ca")`,a:"True",ev:"r",why:"It returns True for any prefix of a stored word. The last line should be <code>return \"$\" in node</code>, so \"ca\" (not a word) gives False."}],
sum:`<p>A trie stores strings letter by letter: each node is a dict from a letter to a child node, and a marker such as <code>\"$\"</code> says a word ends here. Inserting or looking up a word of length L takes O(L), whatever the number of words, and words that share a prefix share the nodes for it. Storing a count in every node answers "how many words start with p?" with a single walk.</p><p>Reach for a trie when the question is about prefixes: autocomplete (walk to the prefix node, then DFS its children in sorted order), replacing words by their shortest root, wildcard search with "." (try every child at that position), and word search on a grid with many words (one DFS, pruned as soon as the path stops being a prefix). For exact membership only, a set is simpler. Tries cost memory: one dict per node.</p>`,
gl:[["trie","A tree of letters where each path from the root spells a prefix; also called a prefix tree."],["end marker","A key such as \"$\" on the node where a stored word ends."],["prefix count","A counter in each node for how many words pass through it."],["autocomplete","Listing stored words that start with what's been typed, usually by a DFS below the prefix node."],["wildcard search","Matching \".\" against any letter by trying every child at that position."],["pruning","Stopping a search early because the current path can't lead to an answer."]],
exr:"xb32",
vbest:{y:"oobqoCJlHA0",t:"Implement Trie (Prefix Tree) - Leetcode 208",c:"NeetCode",m:"18:56"},
vmore:[["Design Add and Search Words Data Structure - Leetcode 211 - Python (video)","https://www.youtube.com/watch?v=BTf05gs_8iU","the wildcard \".\" search on a trie"],["Word Search II - Backtracking Trie - Leetcode 212 - Python (video)","https://www.youtube.com/watch?v=asbcE9mZz_U","a trie that prunes a grid DFS"]]});

MORE({id:"dsa.back",
hook:{s:`<p>A conference organiser has 8 talks and wants to list every way to fill a session with 3 of them, then every order those 3 could run in. A puzzle app needs to place 8 queens on a chessboard so none attack each other. You can't write nested loops for this, because how deep the choices go depends on the input, and blindly listing everything wastes time on choices that are already doomed.</p>`,
 q:`How do you generate every choice or arrangement systematically, and give up on dead ends early?`,
 a:`backtracking: choose, explore, un-choose; subsets, permutations and combinations; copying the path when you save it; pruning with constraints such as a remaining sum or the column and diagonal sets of N-Queens; skipping duplicates after sorting; and why the run time is exponential.`},
mcq:[["How many subsets does a set of n distinct items have, and how many orderings?",["2ⁿ subsets and n! orderings","n! subsets and 2ⁿ orderings","n² of each"],0,"Each item is either in or out (2ⁿ). An ordering picks one of n for the first place, n − 1 for the second, and so on (n!)."],
 ["Why do backtracking solutions save <code>path[:]</code> rather than <code>path</code>?",["Without the copy, all results are one and the same list","Without the copy, append adds the numbers one by one","Without the copy, path can't be changed once it's saved"],0,"<code>append</code> stores a reference to the list, so every later change to path also changes the saved results. In the end they're all empty. The copy freezes the current choice."],
 ["In combination sum, where a candidate can be used again, the recursive call passes <code>i</code> instead of <code>i + 1</code>. Why?",["It allows the same candidate again, but no earlier one","It allows every candidate again, the earlier ones as well","It moves on to the next candidate, so none is used twice"],0,"Never going back keeps each combination in one order: starting at 0 every time would produce [2, 3, 2] as well as [2, 2, 3]. And <code>i + 1</code> means each candidate at most once (combination sum II)."],
 ["How do you avoid duplicate subsets when the input has repeated values, like [1, 2, 2]?",["Sort, then skip a value equal to the one before it on the same level","Sort, then skip a value if an equal one is already in the path","Remove the repeated values from the input before you start"],0,"Each different value is tried once per position: <code>if i &gt; start and nums[i] == nums[i - 1]: continue</code>. The other two ideas lose [2, 2], which is a valid subset."],
 {k:"out",q:"What does this print?",code:R`s = "abc"
out = []
def go(i, path):
    if i == len(s):
        out.append(path)
        return
    go(i + 1, path + s[i])
    go(i + 1, path)
go(0, "")
print(out[:4], len(out))`,a:"['abc', 'ab', 'ac', 'a'] 8",why:"At each letter the search first takes it, then skips it. Taking a, b, c gives \"abc\"; skipping c gives \"ab\"; then \"ac\" and \"a\". There are 2³ = 8 subsets. Strings are immutable, so no copy is needed here."},
 {k:"out",q:"What does this print?",code:R`out, path = [], []
def go(i):
    if i == 2:
        out.append(path)
        return
    for x in "xy":
        path.append(x)
        go(i + 1)
        path.pop()
go(0)
print(len(out), out[0])`,a:"4 []",why:"Four results are saved, but all four are the same list object, and every append was undone by the end. Saving <code>path[:]</code> gives [['x', 'x'], ['x', 'y'], ['y', 'x'], ['y', 'y']]."},
 {k:"val",q:"This counts valid bracket strings with n pairs. What is <code>c</code>?",code:R`def count(n, opened=0, closed=0):
    if opened == closed == n:
        return 1
    total = 0
    if opened < n:
        total += count(n, opened + 1, closed)
    if closed < opened:
        total += count(n, opened, closed + 1)
    return total
c = count(4)`,a:"14",ev:"c",why:"Only choices that can still lead to a valid string are explored: open while fewer than n are open, close only when there is something to close. For n = 1, 2, 3, 4 the counts are 1, 2, 5, 14."},
 {k:"pick",q:"<code>perms([1, 2, 3])</code> should return all 6 orderings but returns only [[1, 2, 3]]. Which line is missing something?",code:R`def perms(a):
    out, path, used = [], [], set()
    def go():
        if len(path) == len(a):
            out.append(path[:])
            return
        for x in a:
            if x not in used:
                used.add(x); path.append(x)
                go()
                path.pop()
    go()
    return out`,o:["line 5","line 9","line 11","line 13"],a:2,why:"Every choice must be fully undone: line 11 removes x from the path but not from <code>used</code>, so after the first ordering every item looks taken. It should be <code>path.pop(); used.remove(x)</code>."}],
sum:`<p>Backtracking builds answers one choice at a time: choose, recurse to make the remaining choices, then undo the choice and try the next one. Saving a result means copying the current path (<code>path[:]</code>), because the same list keeps changing. Subsets decide "in or out" for each item (2ⁿ results); permutations pick any unused item for each position (n!); combinations pass a start index so they never go backwards (passing <code>i</code> allows reuse, <code>i + 1</code> doesn't).</p><p>Pruning is what makes backtracking practical: stop as soon as a partial answer can't work (the sum is already too big, a queen's column or diagonal is taken, the path isn't a prefix of any word). With repeated values, sort first and skip a value equal to the previous one at the same level. The run time is still exponential in the worst case, so the inputs in these problems are small; when the same sub-question repeats, it's a dynamic programming problem instead.</p>`,
gl:[["backtracking","Building answers step by step and undoing the last choice to try another."],["choose / explore / un-choose","The three steps around each recursive call."],["state","What the recursion carries: the path so far, a start index, a remaining sum, used items."],["pruning","Abandoning a branch as soon as it can't lead to a valid answer."],["power set","The set of all subsets of a set; 2ⁿ of them."],["duplicate skipping","Sorting, then skipping nums[i] when it equals nums[i − 1] at the same level."],["N-Queens","Placing n non-attacking queens, tracking columns and both diagonals (r − c and r + c)."]],
exr:"xb33",
vbest:{y:"Zq4upTEaQyM",t:"The Backtracking Blueprint: The Legendary 3 Keys To Backtracking Algorithms",c:"Back To Back SWE",m:"13:44"},
vmore:[["The N Queens Problem using Backtracking/Recursion - Explained (video)","https://www.youtube.com/watch?v=wGbuCyNpxIg","the column and diagonal checks step by step"]]});

MORE({id:"dsa.greedy",
hook:{s:`<p>A vending machine gives change by always handing out the largest coin that still fits. With euro or US coins that is always the fewest coins. A company then reuses the same code in a country with coins of 1, 3 and 4 cents, and for 6 cents of change it hands out 4 + 1 + 1 instead of 3 + 3. Taking the best-looking option at each step is sometimes exactly right and sometimes quietly wrong.</p>`,
 q:`When does taking the locally best choice at each step give the best overall answer, and how can you tell?`,
 a:`greedy algorithms: the exchange argument, sort-then-sweep patterns (earliest end time for meetings, smallest with smallest for matching), tracking the farthest reach in jump games, two-pass fixes like Candy, and the counterexamples that tell you to use dynamic programming instead.`},
mcq:[["Coins are 1, 3 and 4. Always taking the biggest coin that fits, how many coins does greedy use for 6, and what is the best possible?",["Greedy uses 3, the best is 2","Greedy uses 2, the best is 2","Greedy uses 3, the best is 3"],0,"Greedy takes 4 + 1 + 1, but 3 + 3 needs only two coins. One small counterexample like this is enough to rule out greedy. Fewest coins for any coin set is a dynamic programming problem."],
 ["To fit the most meetings into one room, sort the meetings by…",["end time, so that the earliest end comes first","start time, so that the earliest start comes first","length, so that the shortest meeting comes first"],0,"Then take each meeting that starts once the last chosen one has ended. Finishing as early as possible leaves the most time for the rest. A long early meeting can block everything, and a short one can overlap two others that would both fit."],
 ["What does an exchange argument show?",["That any best answer can be turned into the greedy one without getting worse","That the greedy answer gets better when two of its choices are exchanged","That the steps of a greedy algorithm can be exchanged without changing the result"],0,"Step by step, any best answer becomes the greedy one and never gets worse, so the greedy answer is a best one too. It's the usual way to prove a greedy rule. If you can't make the argument, look for a counterexample."],
 ["Jump game (can you reach the last index?): what does the greedy scan keep track of?",["The farthest index reachable so far","The number of jumps taken","A list of every reachable index"],0,"Walk left to right; if the current index is beyond the farthest reach, you're stuck. O(n) time, O(1) space."],
 {k:"out",q:"What does this print?",code:R`def max_meetings(ms):
    count, last = 0, float("-inf")
    for s, e in sorted(ms, key=lambda m: m[1]):
        if s >= last:
            count += 1
            last = e
    return count
print(max_meetings([(1, 10), (2, 3), (4, 5), (6, 7)]),
      max_meetings([(1, 4), (2, 3), (3, 5)]))`,a:"3 2",why:"First call: the long meeting (1, 10) ends last, so (2, 3), (4, 5) and (6, 7) are taken. Second: sorted by end, (2, 3) is taken, (1, 4) starts too early, (3, 5) starts exactly when (2, 3) ends, so it fits."},
 {k:"out",q:"What does this print?",code:R`def greedy_coins(coins, amount):
    used = []
    for c in sorted(coins, reverse=True):
        while amount >= c:
            amount -= c
            used.append(c)
    return used
print(greedy_coins([1, 5, 10, 25], 63), len(greedy_coins([1, 3, 4], 6)))`,a:"[25, 25, 10, 1, 1, 1] 3",why:"For US-style coins, largest-first is optimal. For 1, 3, 4 it gives 4 + 1 + 1 = 3 coins, although 3 + 3 needs only 2."},
 {k:"val",q:"Split the string into as many parts as possible so that each letter appears in only one part. What is <code>r</code>?",code:R`def parts(s):
    last = {ch: i for i, ch in enumerate(s)}
    sizes, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            sizes.append(end - start + 1)
            start = i + 1
    return sizes
r = parts("abacdcdz")`,a:"[3, 4, 1]",ev:"r",why:"\"aba\" can close at index 2 because no a or b appears later. Then c and d push the end to index 6 (\"cdcd\"), and \"z\" is a part on its own."},
 {k:"pick",q:"This should return the fewest boats, each carrying at most two people with total weight ≤ limit. Which line is wrong?",code:R`def boats(people, limit):
    people.sort()
    i, j, count = 0, len(people) - 1, 0
    while i < j:
        if people[i] + people[j] <= limit:
            i += 1
        j -= 1
        count += 1
    return count`,o:["line 2","line 4","line 5","line 7"],a:1,why:"When i == j, one person is still waiting and needs a boat. With <code>i &lt; j</code>, <code>boats([3, 3, 4, 5], 5)</code> returns 3 instead of 4. It must be <code>while i &lt;= j</code>."}],
sum:`<p>A greedy algorithm makes the choice that looks best right now and never revisits it. It's usually a sort followed by one pass: meetings by end time, children and cookies both ascending, the heaviest person paired with the lightest. Other greedy scans keep one running value, such as the farthest reachable index (jump game), the fuel balance (gas station) or the range of possible open brackets. Greedy solutions are short and run in O(n) or O(n log n).</p><p>The risk is that greedy is easy to write and easy to get wrong. Before trusting a rule, try to prove it with an exchange argument (a best answer can be swapped into the greedy one without getting worse) or break it with a small counterexample, such as coins 1, 3, 4 for amount 6. If choices interact in ways greedy can't see, switch to dynamic programming. Some problems need two greedy passes, like Candy: left to right for left neighbours, then right to left for right neighbours.</p>`,
gl:[["greedy choice","Taking the option that looks best now, without undoing it later."],["exchange argument","A proof that any optimal answer can be turned into the greedy one without getting worse."],["counterexample","A small input where the greedy rule gives a worse answer than the best one."],["earliest end first","Sorting intervals by end time to fit the most of them."],["farthest reach","The furthest index reachable so far, used in jump games."],["two-pass greedy","Fixing constraints from the left, then from the right."]],
exr:"xb34",
vbest:{y:"ARvQcqJ_-NY",t:"3. Greedy Method -  Introduction",c:"Abdul Bari",m:"12:02"},
vmore:[["3.1 Knapsack Problem - Greedy Method (video)","https://www.youtube.com/watch?v=oTTzNMHM05I","greedy by value per weight for the fractional knapsack"],["Jump Game - Greedy - Leetcode 55 (NeetCode, video)","https://www.youtube.com/watch?v=Yan0cv2cLy8","the farthest-reach scan in an interview problem"]]});

MORE({id:"dsa.intervals",
hook:{s:`<p>A calendar app combines a person's busy blocks from three calendars into one view and shows "free from 14:00 to 15:00". The office booking system next door has to know how many meeting rooms are needed at the busiest moment of the day. Comparing every pair of meetings works for ten meetings but not for ten thousand.</p>`,
 q:`How do you merge, insert into and count overlapping time ranges without comparing every pair?`,
 a:`sorting intervals by start and sweeping once: merging overlaps, inserting a new interval, checking for clashes, finding free gaps, counting rooms with a heap or with sorted start and end lists, and the earliest-end greedy for removing the fewest intervals.`},
mcq:[["After sorting by start, when does the next interval (s, e) overlap the last merged one (ls, le)?",["When s ≤ le","When e ≤ le","When s ≥ ls"],0,"Sorted by start, s ≥ ls is always true. The question is whether it starts before the last one ends. Use s &lt; le instead if touching intervals should stay separate."],
 ["Merging n intervals costs…",["O(n log n), because of the sort","O(n²), because every pair is compared","O(n), because one sweep is enough"],0,"The sweep after sorting is O(n). If the input is already sorted (as in insert interval), the whole job is O(n)."],
 ["Meeting rooms II with a min-heap of end times: for each meeting in start order, you pop the earliest end if it's ≤ this start, then push this meeting's end. What does the heap's size tell you at the end?",["The number of rooms needed","The number of meetings","The length of the longest meeting"],0,"A room is reused only when one has freed up; otherwise the heap grows. Its final size is the peak number of rooms in use."],
 ["To remove the fewest intervals so the rest don't overlap, sort by…",["end time, and keep each one that doesn't overlap the last one kept","start time, and keep each one that doesn't overlap the last one kept","length, and keep each one that doesn't overlap the ones kept"],0,"It's the same as fitting the most meetings into one room: an early end leaves the most space for the rest, and removed = total − kept. Sorted by start, one long early interval can block many short ones."],
 {k:"out",q:"What does this print?",code:R`def merge(iv):
    out = []
    for s, e in sorted(iv):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
print(merge([[8, 10], [1, 3], [2, 6], [6, 7], [15, 18]]))`,a:"[[1, 7], [8, 10], [15, 18]]",why:"Sorted: [1, 3], [2, 6], [6, 7], … [2, 6] overlaps [1, 3] giving [1, 6]; [6, 7] touches it (6 ≤ 6) giving [1, 7]; [8, 10] and [15, 18] start after the last end."},
 {k:"out",q:"What does this print?",code:R`events = []
for s, e in [(0, 30), (5, 10), (15, 20), (10, 15)]:
    events += [(s, 1), (e, -1)]
cur = best = 0
for t, d in sorted(events):
    cur += d
    best = max(best, cur)
print(best, cur)`,a:"2 0",why:"At most two meetings run at once. At equal times (−1) sorts before (+1), so the meeting ending at 10 frees its room before the one starting at 10 takes it. At the end every meeting has finished, so cur is 0."},
 {k:"val",q:"What is <code>r</code>, the fewest intervals to remove so the rest don't overlap?",code:R`def min_remove(iv):
    kept_end, removed = float("-inf"), 0
    for s, e in sorted(iv, key=lambda x: x[1]):
        if s >= kept_end:
            kept_end = e
        else:
            removed += 1
    return removed
r = min_remove([(1, 2), (2, 3), (3, 4), (1, 3), (1, 100)])`,a:"2",ev:"r",why:"By end time: keep (1, 2), (2, 3) and (3, 4); (1, 3) and (1, 100) start before the last kept end and are removed."},
 {k:"val",q:"This merge has a bug. What is <code>r</code>?",code:R`def merge(iv):
    out = []
    for s, e in sorted(iv):
        if out and s <= out[-1][1]:
            out[-1][1] = e
        else:
            out.append([s, e])
    return out
r = merge([[1, 10], [2, 3], [12, 14]])`,a:"[[1, 3], [12, 14]]",ev:"r",why:"[2, 3] lies inside [1, 10], but the code overwrites the end with 3 and shrinks the merged interval. The end must be <code>max(out[-1][1], e)</code>, which gives [[1, 10], [12, 14]]."},
 {k:"pick",q:"Meetings that only touch (one ends at 10, the next starts at 10) don't clash. This should say whether one person can attend all of them. Which line is wrong?",code:R`def can_attend(iv):
    iv.sort()
    for i in range(1, len(iv)):
        if iv[i][0] <= iv[i - 1][1]:
            return False
    return True`,o:["line 2","line 3","line 4","line 6"],a:2,why:"With <code>&lt;=</code>, [[1, 5], [5, 9]] is reported as a clash. A real clash is a meeting starting strictly before the previous one ends: <code>iv[i][0] &lt; iv[i - 1][1]</code>."}],
sum:`<p>Almost every interval problem starts by sorting, usually by start. Then one sweep is enough: an interval overlaps the last merged one if it starts at or before that one's end, so you extend the end with <code>max</code>; otherwise you start a new interval. The same sweep checks whether anyone has a clash, finds free gaps between merged intervals, and inserts a new interval into a sorted list (copy the ones before it, merge the ones that overlap it, copy the rest). Decide early whether touching intervals count as overlapping.</p><p>Counting is the other family. Meeting rooms: sort by start and keep a min-heap of end times (reuse a room when the earliest end is ≤ the new start), or sort starts and ends separately and walk them like two pointers, or turn each interval into +1 and −1 events. Choosing the most non-overlapping intervals, or removing the fewest, sorts by end instead. All of these are O(n log n).</p>`,
gl:[["interval","A range (start, end); decide whether the end is included."],["overlap","Two intervals share time: the later one starts before the earlier one ends."],["merge","Combining overlapping intervals into one with the earliest start and latest end."],["sweep line","Processing start and end events in time order, keeping a running count."],["min-heap of ends","The earliest finishing meeting is on top, so you know when a room frees up."],["free gap","Time between the end of one merged interval and the start of the next."]],
exr:"xb35",
vbest:{y:"44H3cEC2fFM",t:"Merge Intervals - Sorting - Leetcode 56",c:"NeetCode",m:"10:15"},
vmore:[["Insert Interval - Leetcode 57 - Python (video)","https://www.youtube.com/watch?v=A8NUOmlwOlM","inserting into a sorted list in one pass"],["Meeting Rooms II - Leetcode 253 - Python (video)","https://www.youtube.com/watch?v=FdzJmTCVyJU","counting rooms with sorted starts and ends"],["Non-Overlapping Intervals - Leetcode 435 - Python (video)","https://www.youtube.com/watch?v=nONCGxWoUfM","the earliest-end greedy for removals"]]});

MORE({id:"dsa.dp",
hook:{s:`<p>The vending machine from the greedy lesson needs the fewest coins of 1, 3 and 4 cents. Trying every combination recursively is correct, but to answer "best for 100 cents" it asks "best for 96?", "best for 97?" and "best for 99?", and each of those asks the same smaller questions again, millions of times. Answering each amount once and writing it down turns hours into microseconds.</p>`,
 q:`How do you turn an exponential "try everything" recursion into a fast loop?`,
 a:`dynamic programming: defining the state, writing the recurrence, caching it top-down (<code>functools.cache</code>) or filling a table bottom-up, shrinking the table to a couple of variables, and the 1-D classics: climbing stairs, house robber, coin change, word break, decode ways and longest increasing subsequence.`},
mcq:[["Which two properties make a problem a good fit for dynamic programming?",["Overlapping subproblems and optimal substructure","Independent subproblems and a fast way to merge them","A locally best choice and a proof that it's safe"],0,"The same smaller questions come up again and again, and the best answer can be built from the best answers to smaller questions. Independent subproblems point to divide and conquer, a safe local choice to greedy."],
 ["Memoisation (top-down) versus tabulation (bottom-up): which statement is true?",["With both of them, no state is worked out twice","Top-down works out many states again and again","Bottom-up skips the states that aren't needed"],0,"Top-down caches the result of each call and works out only the states it needs. Bottom-up fills the whole table, in an order where everything a state needs is already done. Top-down is often easier to write; bottom-up avoids deep recursion and makes it easy to keep only the last few values."],
 ["House robber: dp[i] is the best total from the first i houses. Which recurrence is right?",["dp[i] = max(dp[i − 1], dp[i − 2] + a[i − 1])","dp[i] = max(dp[i − 1], dp[i − 1] + a[i − 1])","dp[i] = dp[i − 2] + a[i − 1]"],0,"Either you skip house i − 1 (dp[i − 1]) or you rob it, and the house before it must be skipped (dp[i − 2] + a[i − 1]). dp[i − 1] + a[i − 1] could rob two neighbours, and without the max you could never skip two houses in a row."],
 ["Coin change (fewest coins) for amount A with k coin types, filling dp[0..A]. How long does it take?",["O(A · k)","O(2^A)","O(A + k)"],0,"There are A + 1 states and each tries k coins. Note that it depends on the amount's value, not just on the input's length."],
 {k:"out",q:"What does this print?",code:R`calls = 0
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(15), calls)`,a:"610 1973",why:"Without caching, fib(n) makes 2·fib(n + 1) − 1 calls: 1,973 calls for n = 15, and the count grows about 1.6 times for every step of n. The same small values are recomputed again and again."},
 {k:"out",q:"Coins 1, 3 and 4. What does this print?",code:R`coins, amount = [1, 3, 4], 6
dp = [0] + [float("inf")] * amount
for a in range(1, amount + 1):
    for c in coins:
        if c <= a:
            dp[a] = min(dp[a], dp[a - c] + 1)
print(dp)`,a:"[0, 1, 2, 1, 1, 2, 2]",why:"dp[a] is the fewest coins for amount a: dp[3] and dp[4] are single coins, dp[5] = 4 + 1, and dp[6] = 3 + 3 = 2 coins, the answer greedy missed."},
 {k:"val",q:"The same function with a cache. What is <code>c</code>, the number of calls?",code:R`from functools import cache
calls = 0
@cache
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)
x = fib(30)
c = calls`,a:"31",ev:"c",why:"With the cache, the body runs once for each n from 0 to 30; every repeated call is answered from the cache without running the body."},
 {k:"pick",q:"This should return the most money from houses in a row without robbing two neighbours. Which line is wrong?",code:R`def rob(a):
    prev2 = prev1 = 0
    for x in a:
        prev2, prev1 = prev1, prev2 + x
    return prev1`,o:["line 2","line 3","line 4","line 5"],a:2,why:"It always robs the current house. The best up to here is either the best without this house (prev1) or this house plus the best two back: <code>max(prev1, prev2 + x)</code>."}],
sum:`<p>Dynamic programming solves a problem by answering smaller versions of it and reusing those answers. First define the state (for example "the fewest coins for amount a" or "the best total from the first i houses"), then the recurrence that builds it from smaller states, the base cases, and where the final answer is. Compute it top-down with a cache (<code>@functools.cache</code>), or bottom-up by filling a table in an order where each state's inputs are already done. Either way every state is computed once, so the cost is roughly (number of states) × (work per state).</p><p>Many 1-D problems only look back one or two steps, so the table shrinks to two variables: climbing stairs (Fibonacci), min-cost stairs, house robber and decode ways. Others look back at every smaller state: coin change (try each coin), word break (try each split point) and longest increasing subsequence (O(n²), or O(n log n) with binary search). If a greedy rule has a counterexample, DP is usually the fix. Signal words: "number of ways", "minimum or maximum", "is it possible", with choices that affect later choices.</p>`,
gl:[["dynamic programming","Solving a problem by combining stored answers to smaller versions of it."],["state","What one entry of the table means, e.g. dp[a] = fewest coins for amount a."],["recurrence","The rule that computes a state from smaller states."],["base case","The smallest states whose answers you know directly, like dp[0] = 0."],["memoisation","Top-down: caching the results of recursive calls."],["tabulation","Bottom-up: filling a table from the smallest states upward."],["space optimisation","Keeping only the last few states when that's all the recurrence needs."]],
exr:"xb36",
vbest:{y:"aPQY__2H3tE",t:"5 Simple Steps for Solving Dynamic Programming Problems",c:"Reducible",m:"21:27"},
vmore:[["Coin Change - Dynamic Programming Bottom Up - Leetcode 322 (NeetCode, video)","https://www.youtube.com/watch?v=H9bfqozjoqs","the coin table from this lesson, step by step"],["House Robber - Leetcode 198 - Python Dynamic Programming (NeetCode, video)","https://www.youtube.com/watch?v=73r3KWiEvyk","the two-variable version"]]});
MORE({id:"dsa.dp2",
hook:{s:`<p>A spell-checker sees "recieve" and has to rank dictionary words by how few single-letter edits turn the typo into each one. A diff tool lines up two versions of a file to show what changed. Both compare two sequences, and trying every possible alignment explodes long before the strings get interesting.</p>`,
 q:`How do you solve problems about two sequences, or a grid, where each answer depends on a row and a column?`,
 a:`2-D dynamic programming: a table indexed by (i, j), filled row by row from a base row and column; paths in a grid, longest common subsequence, edit distance, interleaving strings, 0/1 knapsack and subset sums; and shrinking the table to a single row.`},
mcq:[["In LCS, dp[i][j] is the LCS length of a[:i] and b[:j]. If a[i − 1] == b[j − 1], then dp[i][j] = …",["dp[i − 1][j − 1] + 1","max(dp[i − 1][j], dp[i][j − 1])","dp[i − 1][j] + dp[i][j − 1]"],0,"Matching last characters extend the LCS of both shorter prefixes. When they differ, you drop the last character of one string or the other and take the better result."],
 ["Edit distance: what are dp[i][0] and dp[0][j]?",["i and j, with one edit for each letter","Both 0, as there's nothing to compare yet","Both infinity, as there's nothing to edit"],0,"Turning i characters into nothing takes i deletions, and building j characters from nothing takes j inserts. The empty row and column are the base cases that every other cell builds on, and forgetting them is a common edit-distance bug."],
 ["Two strings of lengths m and n. How long does filling the LCS table take?",["O(m · n)","O(m + n)","O(2^(m + n))"],0,"(m + 1)(n + 1) cells, each computed in O(1) from its neighbours. Keeping only the previous row cuts memory to O(n)."],
 ["In 0/1 knapsack with a 1-D array, why does the capacity loop run downwards?",["So that dp[c − w] still holds the value from before this item","So that the heavy items get into the bag before the light ones","So that dp[c − w] already includes the current item"],0,"That way each item is used at most once. Looping upwards lets an item be added on top of itself, which solves the unbounded knapsack instead."],
 {k:"out",q:"Paths from the top-left corner that only move right or down. What does this print?",code:R`R, C = 3, 4
dp = [[1] * C for _ in range(R)]
for r in range(1, R):
    for c in range(1, C):
        dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
print(dp[1], dp[2][3])`,a:"[1, 2, 3, 4] 10",why:"The first row and column have exactly one path each. Every other cell is reached from above or from the left, so the counts add: row 1 is 1, 2, 3, 4 and row 2 is 1, 3, 6, 10."},
 {k:"out",q:"What does this print?",code:R`a, b = "abcde", "ace"
dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
print(dp[2], dp[-1][-1])`,a:"[0, 1, 1, 1] 3",why:"Row 2 compares \"ab\" with \"\", \"a\", \"ac\" and \"ace\": only the \"a\" is shared, so the row is 0, 1, 1, 1. The whole strings share \"ace\", length 3."},
 {k:"val",q:"Edit distance with one row at a time. What is <code>d</code>?",code:R`def edit(a, b):
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[-1]
d = edit("kitten", "sitting")`,a:"3",ev:"d",why:"k → s, e → i, and insert g. Each cell needs only the row above and the cell to its left, so two rows are enough."},
 {k:"pick",q:"Each item may be taken at most once, but <code>knapsack([2], [3], 4)</code> returns 6. Which line is wrong?",code:R`def knapsack(weights, values, cap):
    dp = [0] * (cap + 1)
    for w, v in zip(weights, values):
        for c in range(w, cap + 1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]`,o:["line 2","line 3","line 4","line 5"],a:2,why:"Going upwards, dp[2] already includes the item when dp[4] reads it, so the item is taken twice. Loop <code>range(cap, w - 1, -1)</code> so every read sees the values from before this item."}],
sum:`<p>When a problem involves two sequences, or a grid, the state usually needs two indexes: dp[i][j] is the answer for the first i items of one and the first j of the other (or for cell (i, j)). Set the base row and column first (empty prefixes, the first row of a grid), then fill the table in an order where each cell's neighbours are already done, usually row by row. LCS takes dp[i − 1][j − 1] + 1 on a match and otherwise the better of dropping a character from either string; edit distance takes 1 + the minimum of delete, insert and replace; grid paths add or minimise over "from above" and "from the left".</p><p>The cost is the table size, O(m · n). Because each row only needs the row above it, you can usually keep one or two rows (O(n) memory). Knapsack-style problems (0/1 knapsack, subset sum, partition into equal halves) are 2-D too, items × capacity, and squash into one array if you loop the capacity downwards so each item is used once. Signal words: two strings, "minimum edits", "common subsequence", "can these items make exactly X", a grid where you move right or down.</p>`,
gl:[["2-D DP","A table indexed by two values, such as prefix lengths of two strings or a grid cell."],["LCS","Longest common subsequence: the longest sequence found in both strings in order, not necessarily together."],["edit distance","The fewest inserts, deletes and replacements that turn one string into another."],["base row and column","The answers for empty prefixes, which every other cell builds on."],["rolling array","Keeping only the previous row of a table to save memory."],["0/1 knapsack","Choosing items, each at most once, to maximise value within a capacity."],["subset sum","Whether some of the numbers add up to a target; a knapsack with yes/no values."]],
exr:"xb37",
vbest:{y:"Ua0GhsJSlWM",t:"Longest Common Subsequence - Dynamic Programming - Leetcode 1143",c:"NeetCode",m:"18:25"},
vmore:[["Dynamic Programming 2D - Full Course - Python (video)","https://www.youtube.com/watch?v=qMky6D6YtXU","a long run through many 2-D DP problems"],["Edit Distance - Dynamic Programming - Leetcode 72 - Python (video)","https://www.youtube.com/watch?v=XYi2-LPrwm4","the edit-distance table cell by cell"],["Unique Paths - Dynamic Programming - Leetcode 62 (video)","https://www.youtube.com/watch?v=IlEsdxuD4lY","grid paths and the one-row trick"]]});

MORE({id:"dsa.bits",
hook:{s:`<p>A permissions system stores 30 yes/no flags per user: read, write, export, admin and so on. Thirty separate boolean columns are clumsy; one integer whose bits are the flags fits in a single field, and "can this user both write and export?" becomes one AND. Interviewers like the same ideas for puzzles such as "every number appears twice except one; find it in O(1) memory".</p>`,
 q:`How do you store and test many on/off facts in one integer, and what tricks do bitwise operators make possible?`,
 a:`binary representation and the operators <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>, <code>&lt;&lt;</code> and <code>&gt;&gt;</code>; setting, clearing and testing bit k; <code>n &amp; (n − 1)</code> to clear the lowest set bit; XOR to cancel pairs; bitmasks as subsets; and how Python's unbounded integers treat negative numbers.`},
mcq:[["What does <code>n &amp; (n − 1)</code> do?",["Clears the lowest set bit of n","Keeps only the lowest set bit of n","Clears the last bit, so n is even"],0,"Subtracting 1 flips the lowest 1 and every 0 below it; ANDing keeps everything above, so 1100 becomes 1000. It's the core of counting bits and of the power-of-two test. To keep only the lowest 1, use <code>n &amp; −n</code>."],
 ["How do you test whether bit k of x is set?",["<code>(x &gt;&gt; k) &amp; 1</code>","<code>(x &lt;&lt; k) &amp; 1</code>","<code>x | (1 &lt;&lt; k)</code>"],0,"Shifting right by k moves bit k to the last place, and <code>&amp; 1</code> reads it. <code>x &amp; (1 &lt;&lt; k)</code> works too: it's 0 when the bit is off. <code>x | (1 &lt;&lt; k)</code> sets the bit, <code>x &amp; ~(1 &lt;&lt; k)</code> clears it and <code>x ^ (1 &lt;&lt; k)</code> flips it."],
 ["Every number appears twice except one. Why does XOR-ing all of them give the lonely number?",["Each pair cancels to 0, in any order, and x ^ 0 is x","Each number is compared with the next, and pairs drop out","Each pair adds up to an even number, so the odd number is left"],0,"x ^ x = 0 and x ^ 0 = x, and the order doesn't matter, so the pairs vanish wherever they stand. That takes O(n) time and O(1) memory, with no set or Counter."],
 ["How many subsets of an n-item list can bitmasks represent, and how do you loop over them?",["2ⁿ, with <code>for mask in range(1 &lt;&lt; n)</code>","2ⁿ − 1, with <code>for mask in range(1, 1 &lt;&lt; n)</code>","n², with <code>for mask in range(n * n)</code>"],0,"Every mask from 0 to 2ⁿ − 1 is one subset: 0 is the empty one, and it counts. Item i is in the subset when <code>mask &gt;&gt; i &amp; 1</code> is 1. Bitmask DP and brute force over small sets (n ≤ 20 or so) both use this loop."],
 {k:"out",q:"What does this print?",code:R`x = 0b1011
print(x, x & 0b0110, x | 0b0100, x ^ 0b1111, x >> 1, x << 2)`,a:"11 2 15 4 5 44",why:"1011 is 11. AND keeps shared bits (0010), OR adds bits (1111), XOR flips the bits set in the mask (0100). Shifting right by 1 halves (rounding down) and shifting left by 2 multiplies by 4."},
 {k:"out",q:"What does this print?",code:R`n, steps = 44, []
while n:
    steps.append(n)
    n &= n - 1
print(steps, bin(44).count("1"))`,a:"[44, 40, 32] 3",why:"44 is 101100. Each step clears the lowest 1: 101000 (40), then 100000 (32), then 0. The loop runs once per set bit, so it counts them."},
 {k:"val",q:"What is <code>r</code>?",code:R`items = ["a", "b", "c"]
subs = []
for mask in range(1 << len(items)):
    subs.append("".join(items[i] for i in range(len(items)) if mask >> i & 1))
r = subs[:6]`,a:"['', 'a', 'b', 'ab', 'c', 'ac']",ev:"r",why:"Mask 0 is the empty set, 1 (001) is a, 2 (010) is b, 3 (011) is ab, 4 (100) is c, 5 (101) is ac. Bit i stands for item i."},
 {k:"val",q:"This should say whether n is a <b>positive</b> power of two. What does <code>is_pow2(0)</code> return?",code:R`def is_pow2(n):
    return n & (n - 1) == 0`,a:"True",ev:"is_pow2(0)",why:"0 &amp; −1 is 0, so 0 passes the test. In Python <code>&amp;</code> binds tighter than <code>==</code> (unlike C), so the expression itself is fine; the fix is <code>n &gt; 0 and n &amp; (n − 1) == 0</code>."}],
sum:`<p>Integers are stored in binary, and the bitwise operators work on each bit: <code>&amp;</code> (both), <code>|</code> (either), <code>^</code> (exactly one), <code>~</code> (flip), and the shifts <code>&lt;&lt;</code> and <code>&gt;&gt;</code> (multiply or divide by powers of two). With a mask <code>1 &lt;&lt; k</code> you can test, set, clear and flip bit k. Python integers have no fixed width: negative numbers behave as if they had infinitely many leading 1s, so <code>~5</code> is −6 and you may need <code>&amp; 0xFFFFFFFF</code> to imitate 32-bit behaviour.</p><p>A handful of tricks cover most interview questions: <code>n &amp; (n − 1)</code> clears the lowest set bit (count bits, test for a power of two), <code>n &amp; −n</code> isolates it (Fenwick trees), XOR cancels pairs (the lonely number, a missing number, swapping), and <code>i ^ (i &gt;&gt; 1)</code> gives Gray codes. Counting a bit position across all numbers gives answers per bit, such as total Hamming distance. A bitmask can also stand for a subset of up to about 20 items, which is the basis of bitmask brute force and bitmask DP.</p>`,
gl:[["bit","A single binary digit, 0 or 1."],["mask","An integer whose set bits select positions, such as 1 &lt;&lt; k."],["AND / OR / XOR","Bitwise both, either, and exactly one."],["shift","Moving bits left (×2 per step) or right (÷2 per step, rounding down)."],["lowest set bit","The rightmost 1; n &amp; −n isolates it and n &amp; (n − 1) clears it."],["popcount","The number of set bits in a number."],["Hamming distance","The number of bit positions where two numbers differ."]],
exr:"xb38",
vbest:{y:"NLKQEOgBAnw",t:"Algorithms: Bit Manipulation",c:"HackerRank",m:"9:06"},
vmore:[["Single Number - Leetcode 136 - Python (NeetCode, video)","https://www.youtube.com/watch?v=qMPX1AOa83k","XOR cancelling pairs"],["Counting Bits - Dynamic Programming - Leetcode 338 - Python (NeetCode, video)","https://www.youtube.com/watch?v=RyBM56RIWrM","bits[i] from bits[i &gt;&gt; 1]"],["Bit manipulation (cp-algorithms)","https://cp-algorithms.com/algebra/bit-manipulation.html","a written reference for the operators and tricks"]]});

MORE({id:"dsa.matrix",
hook:{s:`<p>A photo app rotates a picture by 90°. A paint program's bucket tool recolours the whole patch of same-coloured pixels you click on. A game checks that no row, column or box of a Sudoku repeats a digit. Each is a grid of values, and the bugs are almost always in the bookkeeping: rows mixed up with columns, an index one past the edge, or a "copy" that shares its rows with the original.</p>`,
 q:`How do you move around a grid cleanly: rotate it, walk it in a spiral, and search or fill it?`,
 a:`grids as lists of lists: (row, col) indexing, building rows without sharing them, transpose and rotate, spiral and diagonal walks with shrinking boundaries, neighbour loops with bounds checks, and BFS or DFS over cells for islands, flood fill and rotting oranges.`},
mcq:[["Why is <code>[[0] * 3] * 3</code> a trap?",["All three rows are the same list, so they change together","All three cells of a row are linked and change together","It makes one flat list of nine zeros, not three rows"],0,"The outer * repeats a reference to one row, so <code>m[0][1] = 5</code> shows up in every row. Build each row separately: <code>[[0] * 3 for _ in range(3)]</code>."],
 ["Rotating a square matrix 90° clockwise is the same as…",["transposing it, then reversing each row","reversing each row, then transposing it","transposing it, then reversing each column"],0,"Transposing swaps m[i][j] and m[j][i]; reversing each row then puts the first column, read from the bottom up, into the first row. The other two both turn the matrix anticlockwise."],
 ["Which cells (r, c) lie on the same top-left to bottom-right diagonal?",["Those with the same r − c","Those with the same r + c","Those with the same r × c"],0,"Moving down-right adds 1 to both r and c, so r − c stays the same. On the other diagonals (down-left) r + c stays the same."],
 ["Rotting oranges asks for the minutes until every fresh orange is rotten. Why start a BFS from all rotten oranges at once?",["Each round of the search then stands for one minute","One round of the search then reaches every fresh orange","The search then needs no marks for the cells it has seen"],0,"All rotten oranges spread in the same minute, so one shared queue moves outwards in rings, and counting the rounds gives the answer. Separate searches, one after another, would mix up the timings. Each cell still has to be marked when it turns rotten."],
 {k:"out",q:"What does this print?",code:R`m = [[1, 2, 3], [4, 5, 6]]
t = [list(row) for row in zip(*m)]
rot = [row[::-1] for row in t]
print(t, rot)`,a:"[[1, 4], [2, 5], [3, 6]] [[4, 1], [5, 2], [6, 3]]",why:"<code>zip(*m)</code> walks the columns, giving the transpose (3 × 2). Reversing each of its rows rotates the original 90° clockwise: the left column 1, 4 read bottom-up becomes the top row."},
 {k:"out",q:"What does this print?",code:R`a = [[0] * 3] * 2
b = [[0] * 3 for _ in range(2)]
a[0][1] = 7
b[0][1] = 7
print(a, b)`,a:"[[0, 7, 0], [0, 7, 0]] [[0, 7, 0], [0, 0, 0]]",why:"Both rows of a are the same list object, so the change shows up twice. The comprehension creates a new list for each row of b."},
 {k:"val",q:"What is <code>s</code>?",code:R`def spiral(m):
    out = []
    while m:
        out += m.pop(0)
        m = [list(r) for r in zip(*m)][::-1]
    return out
s = spiral([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])`,a:"[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]",ev:"s",why:"Take the top row, then rotate what's left anticlockwise (transpose, then reverse the row order) so the next edge to read becomes the top row. Short and clever, but it rebuilds the matrix each time; the four-boundary loop is O(1) extra space."},
 {k:"pick",q:"For the corner cell (0, 0) this returns (−1, 0) and (0, −1), which Python silently reads as cells in the last row and column. Which line is wrong?",code:R`def neighbours(grid, r, c):
    R, C = len(grid), len(grid[0])
    out = []
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if nr < R and nc < C:
            out.append((nr, nc))
    return out`,o:["line 2","line 4","line 5","line 6"],a:3,why:"Negative indexes don't raise an error in Python; they wrap around. The check must be <code>0 &lt;= nr &lt; R and 0 &lt;= nc &lt; C</code>."}],
sum:`<p>A matrix is a list of rows, so <code>m[r][c]</code> is row r, column c; <code>len(m)</code> is the number of rows and <code>len(m[0])</code> the number of columns. Build new grids with a comprehension so each row is its own list, and copy with <code>[row[:] for row in m]</code>. <code>zip(*m)</code> gives the columns, which makes the transpose a one-liner; rotate clockwise by transposing and reversing each row (in place for a square: swap across the diagonal, then reverse rows). Spiral order keeps four shrinking boundaries; diagonals group cells by r − c or r + c.</p><p>Many grid problems are graph problems in disguise: each cell is a node and its 4 (or 8) neighbours are the edges. Loop over direction pairs, check <code>0 &lt;= nr &lt; R and 0 &lt;= nc &lt; C</code> (negative indexes silently wrap in Python), and mark cells as visited. DFS or BFS from every unvisited land cell counts islands; BFS from all sources at once measures spreading time (rotting oranges); BFS whose state includes extra information (walls you may still break) finds shortest paths with constraints. A sorted matrix can be searched from the top-right corner in O(R + C).</p>`,
gl:[["row-major","Storing a grid as a list of rows, indexed m[row][col]."],["transpose","Swapping rows and columns: t[c][r] = m[r][c]."],["aliasing","Two names (or rows) pointing to the same list, so a change shows up in both."],["spiral order","Reading the outer ring clockwise, then the next ring inside, and so on."],["4-neighbours","The cells up, down, left and right of a cell."],["flood fill","Recolouring a connected region of equal cells, by BFS or DFS."],["multi-source BFS","A BFS that starts with several cells in the queue at once."]],
exr:"xb39",
vbest:{y:"pV2kpPD66nE",t:"NUMBER OF ISLANDS - Leetcode 200 - Python",c:"NeetCode",m:"11:41"},
vmore:[["Rotate Image - Matrix - Leetcode 48 (video)","https://www.youtube.com/watch?v=fMSJSS7eO1w","rotating in place"],["Spiral Matrix - Microsoft Interview Question - Leetcode 54 (video)","https://www.youtube.com/watch?v=BJnMZNwUk1M","the four-boundary spiral walk"],["Rotting Oranges - Leetcode 994 - Python (video)","https://www.youtube.com/watch?v=y704fEOx0s0","multi-source BFS on a grid"]]});

MORE({id:"dsa.math",
hook:{s:`<p>Two buses leave the depot together, one every 12 minutes and one every 18. When do they next leave together? A hashing scheme needs 3²⁰⁰ modulo a prime, a number with 96 digits before the modulo. A report counts primes below ten million, and testing each number by trial division takes far too long. Each has a short, classic answer from number theory.</p>`,
 q:`Which pieces of number theory come up in coding interviews, and how do you compute them without brute force?`,
 a:`Euclid's algorithm for GCD and LCM, the Sieve of Eratosthenes, taking numbers apart digit by digit with <code>%</code> and <code>//</code>, modular arithmetic (reduce at every step, fast power with <code>pow(b, e, m)</code>), and counting tricks such as the factors of 5 in n!.`},
mcq:[["Why is Euclid's algorithm fast?",["It at least halves the numbers every two steps","It tries only divisors up to the square root","It splits both numbers into primes first"],0,"Replacing (a, b) by (b, a % b) shrinks the pair so quickly that it takes only O(log min(a, b)) steps, without looking for any divisors or primes. Then lcm(a, b) = a · b // gcd(a, b)."],
 ["The sieve of Eratosthenes starts crossing out multiples of p at p × p. Why?",["The multiples from 2 × p up to there are already crossed out","Starting at 2 × p would also cross out some prime numbers","p × p is the first multiple of p that isn't a prime number"],0,"A smaller multiple k × p (k from 2 to p − 1) was already crossed out by a prime factor of k. That's also why the outer loop can stop once p × p &gt; n. The sieve runs in O(n log log n)."],
 ["The answer is wanted modulo 10⁹ + 7. Why take <code>% MOD</code> after every multiplication?",["The result is the same, and small numbers are faster to multiply","Python's integers would overflow as soon as they pass 2⁶³","It spreads the results more evenly, with fewer collisions"],0,"(a · b) mod m equals ((a mod m) · (b mod m)) mod m. Python's integers never overflow, but arithmetic on huge numbers gets slow; in languages with fixed-size integers, small numbers also prevent overflow. Subtraction needs care: (a − b) % m is never negative in Python, but it can be in C or Java."],
 ["How many trailing zeros does 100! have?",["24","20","11"],0,"Each zero needs a 2 and a 5, and 2s are plentiful, so count the 5s: 100 // 5 = 20 of the numbers up to 100 have a factor 5, and 100 // 25 = 4 of them have a second one. 20 + 4 = 24."],
 {k:"out",q:"What does this print?",code:R`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a
print(gcd(48, 18), gcd(17, 5), 12 * 18 // gcd(12, 18))`,a:"6 1 36",why:"48, 18 → 18, 12 → 12, 6 → 6, 0. 17 and 5 share no factor. The buses: lcm(12, 18) = 216 // 6 = 36 minutes."},
 {k:"out",q:"What does this print?",code:R`n = 30
is_p = [True] * (n + 1)
is_p[0] = is_p[1] = False
for p in range(2, int(n ** 0.5) + 1):
    if is_p[p]:
        for m in range(p * p, n + 1, p):
            is_p[m] = False
print([i for i in range(n + 1) if is_p[i]])`,a:"[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]",why:"Only p = 2, 3 and 5 are needed (√30 ≈ 5.5); every composite number up to 30 has a prime factor of at most 5."},
 {k:"val",q:"Fast power by repeated squaring. What is <code>r</code>?",code:R`def power(b, e, m):
    result = 1
    b %= m
    while e:
        if e & 1:
            result = result * b % m
        b = b * b % m
        e >>= 1
    return result
r = (power(3, 200, 13), pow(3, 200, 13))`,a:"(9, 9)",ev:"r",why:"3³ = 27 ≡ 1 (mod 13), and 200 = 3 · 66 + 2, so 3²⁰⁰ ≡ 3² = 9. Squaring halves the exponent each step: O(log e) multiplications, the same as the built-in three-argument <code>pow</code>."},
 {k:"val",q:"What is <code>x</code>?",code:R`def digits_reversed(n):
    r = 0
    while n:
        r = r * 10 + n % 10
        n //= 10
    return r
x = digits_reversed(1200) + digits_reversed(305)`,a:"524",ev:"x",why:"<code>n % 10</code> is the last digit and <code>n // 10</code> drops it. 1200 reversed is 0021, which is 21; 305 reversed is 503."}],
sum:`<p>A few number-theory tools cover most interview maths. Euclid's algorithm, <code>(a, b) → (b, a % b)</code> until b is 0, gives the GCD in O(log) steps, and lcm(a, b) = a · b // gcd(a, b). The Sieve of Eratosthenes finds every prime up to n in O(n log log n): for each prime p up to √n, cross out p², p² + p, … Digits come out with <code>n % 10</code> and <code>n // 10</code>, which handles reversing numbers, digit sums, happy numbers and base conversions (Excel columns are base 26 with no zero, hence the <code>n −= 1</code>).</p><p>When answers are huge, problems ask for them modulo a prime such as 10⁹ + 7. Reduce after every addition and multiplication; compute powers by repeated squaring (<code>pow(b, e, m)</code> in Python), and divide by multiplying with the inverse <code>pow(a, m − 2, m)</code> when m is prime. Counting questions often have a shortcut: trailing zeros of n! count the factors of 5, and "how often does digit d appear up to n" can be counted position by position. Watch edge cases: 0, 1, negative numbers and 32-bit limits when the problem asks for them.</p>`,
gl:[["GCD","Greatest common divisor: the largest number dividing both."],["Euclid's algorithm","Repeatedly replacing (a, b) with (b, a mod b) until b is 0."],["LCM","Least common multiple: a · b // gcd(a, b)."],["sieve of Eratosthenes","Finding all primes up to n by crossing out multiples of each prime."],["modulo","The remainder after division; answers are often asked mod 10⁹ + 7."],["fast power","Computing bᵉ with O(log e) multiplications by squaring."],["modular inverse","x with a · x ≡ 1 (mod m); for prime m it's a^(m − 2) mod m."]],
exr:"xb40",
vbest:{y:"-OPohCQqi_E",t:"Computations Modulo P in Competitive Programming",c:"Errichto Algorithms",m:"18:15"},
vmore:[["Sieve of Eratosthenes (cp-algorithms)","https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html","the sieve and why it starts at p²"],["Euclidean algorithm for computing the greatest common divisor (cp-algorithms)","https://cp-algorithms.com/algebra/euclid-algorithm.html","why Euclid's algorithm takes O(log) steps"],["Binary Exponentiation (cp-algorithms)","https://cp-algorithms.com/algebra/binary-exp.html","fast power by repeated squaring"]]});

MORE({id:"dsa.segtree",
hook:{s:`<p>A sales dashboard shows the total for any date range, and the figures behind it keep being corrected. Prefix sums answer each range in O(1), but every correction means rebuilding them in O(n). A plain array takes corrections in O(1) but needs O(n) per range. With a million queries and a million corrections, both approaches are far too slow.</p>`,
 q:`How do you answer range questions (sum, minimum) quickly while the values keep changing?`,
 a:`Fenwick trees (binary indexed trees) for prefix sums with point updates, built on <code>i &amp; −i</code>; segment trees for range minimum, maximum or sum, stored in a list of size 2n; O(log n) per operation for both; range updates with a difference array; and counting inversions with a Fenwick tree over value ranks.`},
mcq:[["Prefix sums versus a Fenwick tree, for one range-sum query and one point update:",["Prefix sums O(1) and O(n), Fenwick O(log n) for both","Prefix sums O(n) and O(1), Fenwick O(log n) for both","Prefix sums O(1) and O(n), Fenwick O(1) for both"],0,"A query on prefix sums is one subtraction, but an update changes every sum behind it. If the values never change, prefix sums win. Once updates and queries are mixed, O(log n) for both wins."],
 ["What is <code>i &amp; −i</code>?",["The lowest set bit of i, such as 4 for 12","The highest set bit of i, such as 8 for 12","i without its lowest set bit, such as 8 for 12"],0,"12 is 1100 in binary, and only its lowest 1 is left: 0100. In a Fenwick tree, index i stores the sum of the i &amp; −i values ending at i. Adding it climbs to the next node that covers i; subtracting it jumps to the previous block."],
 ["Which job is awkward for a Fenwick tree but easy for a segment tree?",["The minimum of a range, with point updates","The sum of a range, with point updates","The number of smaller values before each item"],0,"A Fenwick range sum is prefix(r) − prefix(l − 1), and a minimum can't be subtracted back out like that. A segment tree combines whole child ranges, so min, max, gcd and sum all work."],
 ["In the iterative segment tree stored in a list t of size 2n, where are the leaves, and what is the parent of node i?",["Leaves are t[n] to t[2n − 1]; the parent of i is i // 2","Leaves are t[0] to t[n − 1]; the parent of i is i − 1","Leaves are at the end; the parent of i is 2i"],0,"Node i combines its children 2i and 2i + 1. An update changes a leaf and walks up through i // 2, recomputing each ancestor."],
 {k:"out",q:"Which Fenwick nodes does an update at index i touch? What does this print?",code:R`def update_path(i, n):
    out = []
    while i <= n:
        out.append(i)
        i += i & -i
    return out
print(update_path(3, 16), update_path(5, 8), 12 & -12)`,a:"[3, 4, 8, 16] [5, 6, 8] 4",why:"3 (011) + 1 = 4, 4 + 4 = 8, 8 + 8 = 16. 5 (101) + 1 = 6, 6 (110) + 2 = 8. At most about log₂ n steps. 12 is 1100, so its lowest set bit is 4."},
 {k:"out",q:"What does this print?",code:R`a = [5, 2, 8, 6, 3, 1, 4, 7]
tree = [0] * 9
for k, x in enumerate(a, 1):
    i = k
    while i < 9:
        tree[i] += x
        i += i & -i
def prefix(i):
    s = 0
    while i > 0:
        s += tree[i]; i -= i & -i
    return s
print(prefix(4), prefix(8) - prefix(2), tree[4], tree[8])`,a:"21 29 21 36",why:"The first four values sum to 21; values 3 to 8 sum to 36 − 7 = 29. Node 4 covers positions 1–4 and node 8 covers all eight, so those nodes hold 21 and 36 directly."},
 {k:"val",q:"An iterative segment tree for range minimum. What is <code>ans</code>?",code:R`n = 5
t = [0] * n + [5, 2, 8, 6, 3]
for i in range(n - 1, 0, -1):
    t[i] = min(t[2 * i], t[2 * i + 1])
def query(l, r):
    res, l, r = float("inf"), l + n, r + n + 1
    while l < r:
        if l & 1: res = min(res, t[l]); l += 1
        if r & 1: r -= 1; res = min(res, t[r])
        l //= 2; r //= 2
    return res
ans = (query(0, 4), query(2, 3), query(3, 4))`,a:"(2, 6, 3)",ev:"ans",why:"The minimum of everything is 2, of [8, 6] is 6 and of [6, 3] is 3. The query climbs from both ends, taking a node whenever it sticks out of its parent's range, so it touches O(log n) nodes."},
 {k:"val",q:"Range additions with a difference array. What is <code>vals</code>?",code:R`n = 6
diff = [0] * (n + 1)
for l, r, v in [(1, 3, 5), (2, 5, 1), (0, 0, 2)]:
    diff[l] += v
    diff[r + 1] -= v
vals, run = [], 0
for i in range(n):
    run += diff[i]
    vals.append(run)`,a:"[2, 5, 6, 6, 1, 1]",ev:"vals",why:"Adding v to a range only marks its two ends: +v at l and −v after r. A running sum turns the marks back into values. Put the difference array in a Fenwick tree and both range updates and point reads become O(log n)."}],
sum:`<p>When values change between range queries, prefix sums are too slow to rebuild. A Fenwick tree (binary indexed tree) is a list where position i holds the sum of the <code>i &amp; −i</code> values ending at i (1-based). To add to position i, climb with <code>i += i &amp; −i</code>; to get a prefix sum, descend with <code>i −= i &amp; −i</code>. Both take O(log n) and the code is about ten lines. A range sum is prefix(r) − prefix(l − 1). For range additions with point reads, store a difference array in it; for counting inversions or "smaller numbers after self", index it by value rank and scan from the right.</p><p>A segment tree stores the answer for a whole range in each node: leaves are the values, and each parent combines its two children. Stored iteratively in a list of size 2n (leaves at n … 2n − 1, parent of i at i // 2), a point update recomputes O(log n) ancestors and a range query combines O(log n) nodes. It handles any operation that can merge two ranges (sum, min, max, gcd), which makes it more general than a Fenwick tree; lazy propagation extends it to range updates. Reach for these when a problem mixes many updates with many range queries.</p>`,
gl:[["Fenwick tree","A list-based structure for prefix sums with point updates, both O(log n); also called a binary indexed tree."],["lowest set bit","i &amp; −i, the size of the block Fenwick node i covers."],["segment tree","A binary tree where each node stores the answer for a range, combined from its two children."],["point update","Changing one value and fixing every node that covers it."],["range query","Asking for the sum, minimum or similar over positions l to r."],["difference array","Storing changes at range ends so a range update touches only two positions."],["coordinate compression","Replacing values by their rank so they can index a small array."]],
exr:"xb41",
vbest:{y:"ZBHKZF5w4YU",t:"Segment Tree Range Minimum Query",c:"Tushar Roy - Coding Made Simple",m:"27:44"},
vmore:[["Fenwick Tree or Binary Indexed Tree (video)","https://www.youtube.com/watch?v=CWDQJGaN1gY","the same teacher on Fenwick trees"],["Fenwick Tree (cp-algorithms)","https://cp-algorithms.com/data_structures/fenwick.html","a written reference with range-update variants"]]});
MORE({id:"dsa.patterns",
hook:{s:`<p>The interviewer pastes a problem you've never seen: "For each day's temperature, how many days until a warmer one?" Starting to type straight away usually ends in a double loop that is O(n²) and too slow. Experienced candidates spend the first two minutes reading signals: the input is a list, the question is "next greater", n can be 10⁵. That points to a monotonic stack before a line of code is written.</p>`,
 q:`How do you get from an unfamiliar problem statement to the right technique quickly?`,
 a:`a pattern checklist: the shape of the input and of the question, signal words (sorted, top k, longest substring, next greater, all combinations, how many ways), the brute force as a starting point, the complexity that the input size allows, and the twenty or so patterns that cover most interview problems.`},
mcq:[["The input is sorted and you need a pair with a given sum. What's the best first idea?",["Two pointers from both ends: O(n) time, O(1) memory","A nested loop over all pairs","Sort it again, then binary search for every item"],0,"Sorted plus pair is the classic two-pointer signal. For an unsorted list, a set of seen values does the same job in O(n)."],
 ["\"The longest substring with at most k distinct characters\" signals…",["A sliding window that grows and shrinks","A sliding window with a fixed size of k","A heap that keeps the k best substrings"],0,"\"Longest/shortest\" + \"substring/subarray\" + a condition you can maintain as the window grows and shrinks = sliding window. Here k limits the different characters, not the length, and a counter keeps track of them."],
 ["n can be 10⁵. Which complexities are realistic?",["O(n) and O(n log n), but not O(n²)","O(n log n) and O(n²), but not O(2ⁿ)","O(log n) and O(n), but not O(n log n)"],0,"Rough budget: about 10⁷–10⁸ simple steps. For n = 10⁵, n log n is about 1.7 million and n² is 10 billion. n ≤ 20 suggests exponential search; n ≤ 500, O(n³); n ≤ 10⁴, O(n²); larger n needs O(n log n) or better."],
 ["\"Return all possible subsets\" or \"all arrangements\" usually means…",["Backtracking, because each result has to be built","Dynamic programming, because smaller results are reused","A greedy pass, because no choice has to be undone"],0,"There are 2ⁿ subsets and n! arrangements, so no method can avoid building them all. When the question asks for a count or the best value instead of the list itself, look for dynamic programming."],
 {k:"out",q:"A sliding window with a counter. What does this print?",code:R`def longest_k(s, k):
    counts, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while len(counts) > k:
            counts[s[left]] -= 1
            if counts[s[left]] == 0:
                del counts[s[left]]
            left += 1
        best = max(best, right - left + 1)
    return best
print(longest_k("eceba", 2), longest_k("aabbcc", 1), longest_k("abaccc", 2))`,a:"3 2 4",why:"\"ece\" has two distinct letters; with k = 1 the best is a pair like \"aa\"; in \"abaccc\" the window \"accc\" (4) beats \"aba\" (3). The window grows on the right and shrinks on the left only while it breaks the rule."},
 {k:"out",q:"A monotonic stack. What does this print?",code:R`temps = [73, 74, 75, 71, 69, 72, 76, 73]
ans, stack = [0] * len(temps), []
for i, t in enumerate(temps):
    while stack and temps[stack[-1]] < t:
        j = stack.pop()
        ans[j] = i - j
    stack.append(i)
print(ans, stack)`,a:"[1, 1, 4, 2, 1, 1, 0, 0] [6, 7]",why:"Each day waits on the stack until a warmer day pops it. Days 6 (76) and 7 (73) never find a warmer day, so they're still on the stack and keep 0. Each index is pushed and popped at most once: O(n)."},
 {k:"val",q:"Prefix sums with a hash map. What is <code>c</code>, the number of subarrays summing to 3?",code:R`def count_k(a, k):
    seen, run, count = {0: 1}, 0, 0
    for x in a:
        run += x
        count += seen.get(run - k, 0)
        seen[run] = seen.get(run, 0) + 1
    return count
c = count_k([1, 2, 3, -3, 3, 1, 2], 3)`,a:"7",ev:"c",why:"A subarray sums to k when two running sums differ by k. The map counts earlier running sums, so each step adds how many subarrays ending here work. Negative numbers rule out a sliding window, which is the signal for this pattern."},
 {k:"pick",q:"This should return the first index with a[i] ≥ x in a sorted list, but for some inputs it loops forever. Which line is wrong?",code:R`def first_at_least(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid
        else:
            hi = mid
    return lo`,o:["line 2","line 3","line 6","line 8"],a:2,why:"When hi = lo + 1, mid equals lo, so <code>lo = mid</code> never moves. Everything up to mid is too small, so the next candidate is <code>mid + 1</code>."}],
sum:`<p>Most interview problems are variations on about twenty patterns: hash map, two pointers, sliding window, prefix sums, stack and monotonic stack, binary search, linked-list pointers, tree DFS and BFS, graph BFS and DFS, topological sort, heap and top-k, intervals, backtracking, greedy, 1-D and 2-D dynamic programming, union-find, trie, and bit tricks. The skill is recognising which one a problem wants. Read the input (sorted? a grid? a graph? a stream?), read what's asked (a count, the best value, every arrangement, the k-th item, "next greater"), and look at the input size to see which complexity is allowed.</p><p>A reliable routine: restate the problem and an example, write down the brute force and its complexity, then ask which repeated work a data structure or pattern removes (a set instead of an inner loop, a window instead of recomputing, a heap instead of re-sorting, a table instead of re-solving subproblems). Signal words help: "sorted" → two pointers or binary search, "top k" → heap, "longest/shortest substring" → window, "next greater" → monotonic stack, "shortest path"/"fewest steps" → BFS, "all combinations" → backtracking, "how many ways"/"minimum cost" → DP. Practical rounds may ask for the same ideas in JavaScript, with Map, Set and arrays instead of dict, set and list.</p>`,
gl:[["pattern","A reusable problem-solving technique, like sliding window or backtracking."],["signal words","Phrases in a problem that point to a pattern, such as \"top k\" or \"longest substring\"."],["brute force","The simplest correct solution, usually trying everything; a baseline to improve on."],["complexity budget","The fastest-growing run time the input size allows, roughly 10⁸ simple steps."],["monotonic stack","A stack kept in increasing or decreasing order, for next-greater questions."],["invariant","A fact that stays true at every step, such as \"the window has at most k distinct letters\"."]],
exr:"xb42",
vbest:{y:"UrcwDOEBzZE",t:"Most Common Concepts for Coding Interviews",c:"NeetCode",m:"6:08"},
vmore:[["Top 6 Coding Interview Concepts (Data Structures & Algorithms) (video)","https://www.youtube.com/watch?v=ft0owvS5tQA","a second short tour of the core patterns"]]});

MORE({id:"dsa.fastslow",
hook:{s:`<p>A bug in a cache leaves one node of a ten-million-node linked list pointing back into the middle of the list. Any loop that walks to the end now never finishes. Remembering every visited node in a set would catch it, but costs ten million entries of memory. Two pointers that move at different speeds catch it with two variables.</p>`,
 q:`How do you detect a cycle, find where it starts, or find the middle of a list, using O(1) extra memory?`,
 a:`Floyd's tortoise and hare: a slow pointer moving one step and a fast pointer moving two; detecting a cycle when they meet, finding where it starts by restarting one pointer from the head, measuring its length, finding the middle of a list, and using the same idea on "next" functions such as happy numbers and the duplicate-number problem.`},
mcq:[["If there is a cycle, why must the fast pointer eventually land on the slow one?",["In the cycle, the gap between them shrinks by one each round","In the cycle, the gap between them is halved in each round","The cycle's length can be divided by both speeds, 1 and 2"],0,"Fast gains one step per round, so it can't skip past: the distance goes 3, 2, 1, 0, whatever the length of the cycle. If there's no cycle, fast reaches the end."],
 ["After the pointers meet, how do you find the node where the cycle starts?",["Put one back at the head, then move both one step at a time","Put one back at the head, then move both at their old speeds","Keep both moving at their old speeds until they meet again"],0,"They meet exactly at the start of the cycle: the distance from the head to the start equals the distance from the meeting point forward to the start (plus whole laps)."],
 ["How do you find the middle of a linked list in one pass?",["Move slow one step and fast two until fast reaches the end","Count the nodes first, then walk halfway from the head","Start fast two nodes ahead, then move both step by step"],0,"When fast reaches the end, slow has walked half as far, so it's at the middle. Counting first needs a second walk. The middle is also how you split a list for merge sort or check a palindrome list without extra memory."],
 ["In Find the Duplicate Number (n + 1 values between 1 and n), what plays the role of the linked list?",["Each index i, with an arrow to the index nums[i]","Each index i, with an arrow to the next index i + 1","Each value nums[i], with an arrow to the next larger value"],0,"The repeated value has at least two arrows coming in, so it's where the cycle starts. That turns the problem into cycle-start detection: O(n) time, O(1) memory, and the list isn't modified."],
 {k:"out",q:"What does this print?",code:R`def middle(a):
    slow = fast = 0
    while fast + 1 < len(a):
        slow += 1
        fast += 2
    return a[slow]
print(middle([1, 2, 3, 4, 5]), middle([1, 2, 3, 4]), middle([7]))`,a:"3 3 7",why:"Fast moves twice as far, so slow is halfway when fast runs out. For an even length this version stops on the second of the two middle items."},
 {k:"out",q:"Following \"sum of the squares of the digits\" from 4. What does this print?",code:R`def step(n):
    return sum(int(d) ** 2 for d in str(n))
seq, n = [], 4
for _ in range(10):
    seq.append(n)
    n = step(n)
print(seq)`,a:"[4, 16, 37, 58, 89, 145, 42, 20, 4, 16]",why:"Every number points to exactly one next number, like a linked list. From 4 the sequence enters a cycle of length 8 and never reaches 1, so 4 isn't a happy number. Fast and slow pointers detect that without storing the sequence."},
 {k:"val",q:"What is <code>d</code>?",code:R`def find_duplicate(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = 0
    while slow != fast:
        slow, fast = nums[slow], nums[fast]
    return slow
d = find_duplicate([3, 1, 3, 4, 2])`,a:"3",ev:"d",why:"The arrows are 0 → 3 → 4 → 2 → 3, so a cycle starts at 3, the value that two indexes (0 and 2) point to. Phase one finds a meeting point inside the cycle; phase two walks to its start."},
 {k:"val",q:"What is <code>length</code>?",code:R`nxt = {1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 3}
slow, fast = nxt[1], nxt[nxt[1]]
while slow != fast:
    slow, fast = nxt[slow], nxt[nxt[fast]]
length, cur = 1, nxt[slow]
while cur != slow:
    cur, length = nxt[cur], length + 1`,a:"4",ev:"length",why:"The pointers meet somewhere inside the loop 3 → 4 → 5 → 6 → 3. Walking once around from the meeting point and counting gives its length, 4."}],
sum:`<p>Floyd's algorithm walks two pointers along a "next" relation: slow takes one step, fast takes two. If the path ends, fast reaches the end first and there is no cycle. If there is a cycle, fast gains one step per round once both are inside it, so they must meet. To find where the cycle starts, move one pointer back to the head and advance both one step at a time; they meet at the start. To measure the cycle, walk once around from the meeting point. All of this is O(n) time and O(1) memory, compared with a set of visited nodes.</p><p>The same two speeds find the middle of a list in one pass (when fast reaches the end, slow is in the middle), which helps split a list for merge sort or check whether a list is a palindrome. The "list" doesn't have to be made of nodes: any function where each value has exactly one next value works, such as the digit-square sequence of happy numbers or index i → nums[i] in the duplicate-number problem. Watch the loop conditions: check that fast and fast's next exist before moving.</p>`,
gl:[["tortoise and hare","Floyd's method: a slow pointer (1 step) and a fast pointer (2 steps)."],["cycle","A path that returns to a node it already visited."],["meeting point","The node where the two pointers land together inside the cycle."],["cycle start","The first node of the cycle; found by restarting one pointer from the head."],["cycle length","The number of steps to go once around the loop."],["functional graph","A graph where every node has exactly one outgoing arrow, such as x → f(x)."]],
exr:"xb43",
vbest:{y:"gBTe7lFR3vc",t:"Linked List Cycle - Floyd's Tortoise and Hare - Leetcode 141 - Python",c:"NeetCode",m:"10:44"},
vmore:[["Find the Duplicate Number - Floyd's Cycle Detection - Leetcode 287 - Python (video)","https://www.youtube.com/watch?v=wjYnzkAhcNk","cycle start on an array, with the proof drawn out"]]});

MORE({id:"dsa.quickselect",
hook:{s:`<p>A monitoring system wants the median and the 99th-percentile response time of the five million requests from the last hour. Sorting all five million costs O(n log n) and produces far more than was asked for: the full order, when only one position in it matters. Quickselect finds that one position in O(n) on average.</p>`,
 q:`How do you find the k-th smallest item without sorting everything?`,
 a:`partitioning around a pivot (a three-way split, or Lomuto in place), quickselect that recurses into one side only for O(n) average time, why a bad pivot gives O(n²) and how a random or middle pivot avoids that in practice, and when a size-k heap or plain sorting is the better tool.`},
mcq:[["Quickselect averages O(n), quicksort O(n log n). Why the difference?",["Quickselect goes on with only one side of the split","Quickselect is finished after the first partition","Quickselect uses the median of the list as its pivot"],0,"Quicksort has to sort both sides; quickselect throws away the side that can't contain the k-th item. With about half left each time, that's n + n/2 + n/4 + … ≈ 2n steps."],
 ["What is quickselect's worst case, and when does it happen?",["O(n²), when each pivot is the smallest or largest item left","O(n²), when the item you're looking for is in the middle","O(n log n), when both of the sides have to be searched"],0,"Then each round removes only one item. With good pivots, an item in the middle is found quickly too. A random pivot makes the worst case very unlikely; median-of-medians guarantees O(n) but is rarely written in interviews."],
 ["After a three-way split into less, equal and greater, where is the k-th smallest (1-based) if len(less) &lt; k ≤ len(less) + len(equal)?",["It's the pivot","In greater, at position k","In less, at position k"],0,"If k ≤ len(less), recurse into less with the same k; if it's beyond the equal part, recurse into greater with k − len(less) − len(equal)."],
 ["You need the 10 largest values of a stream that never ends. Quickselect or a heap?",["A heap, because it only has to keep the 10 best values","Quickselect, because it needs only O(n) on average","Either one, because both keep only the 10 best values"],0,"Use a min-heap of size 10: its smallest value is the one to beat. Quickselect needs all the data in memory at once, so it fits a list you already have (O(n) average). Sorting is fine when n is small or you need the full order anyway."],
 {k:"out",q:"What does this print?",code:R`def split3(a, pivot):
    return ([x for x in a if x < pivot],
            [x for x in a if x == pivot],
            [x for x in a if x > pivot])
less, equal, greater = split3([7, 2, 9, 4, 7, 1, 8], 7)
print(less, equal, greater, len(less) + 1)`,a:"[2, 4, 1] [7, 7] [9, 8] 4",why:"Three items are smaller than 7, so 7 is the 4th smallest (and the 5th, because it appears twice). Neither side needs to be sorted for that."},
 {k:"out",q:"Lomuto partition with the pivot at index 4. What does this print?",code:R`def partition(a, p):
    a = a[:]
    a[p], a[-1] = a[-1], a[p]
    pivot, i = a[-1], 0
    for j in range(len(a) - 1):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[-1] = a[-1], a[i]
    return a, i
print(partition([3, 8, 1, 6, 4], 4))`,a:"([3, 1, 4, 6, 8], 2)",why:"Items smaller than the pivot 4 (3 and 1) are swapped to the front, then the pivot goes right after them, at index 2. It's now exactly where it would be in sorted order: the 3rd smallest."},
 {k:"val",q:"What is <code>r</code>?",code:R`def kth(a, k):
    pivot = a[len(a) // 2]
    less = [x for x in a if x < pivot]
    equal = [x for x in a if x == pivot]
    if k <= len(less):
        return kth(less, k)
    if k <= len(less) + len(equal):
        return pivot
    return kth([x for x in a if x > pivot], k - len(less) - len(equal))
r = [kth([9, 1, 8, 2, 7, 3], k) for k in (1, 3, 6)]`,a:"[1, 3, 9]",ev:"r",why:"In sorted order the list is 1, 2, 3, 7, 8, 9, so the 1st, 3rd and 6th smallest are 1, 3 and 9. Each call keeps only the part that contains position k."},
 {k:"pick",q:"<code>kth([5, 5, 1, 9, 7], 5)</code> should return 9, but this version crashes with an IndexError. Which line is wrong?",code:R`def kth(a, k):
    pivot = a[len(a) // 2]
    less = [x for x in a if x < pivot]
    equal = [x for x in a if x == pivot]
    if k <= len(less):
        return kth(less, k)
    if k <= len(less) + len(equal):
        return pivot
    greater = [x for x in a if x > pivot]
    return kth(greater, k - len(less))`,o:["line 2","line 5","line 7","line 10"],a:3,why:"Going into greater skips both the smaller items <i>and</i> the copies of the pivot, so k must drop by <code>len(less) + len(equal)</code>. Otherwise k ends up larger than the list, which eventually becomes empty."}],
sum:`<p>Partitioning rearranges items around a pivot: smaller ones on one side, larger ones on the other. After a partition the pivot sits exactly where it belongs in sorted order. Quickselect uses this to find the k-th smallest item: partition, then continue only in the side that contains position k. On average each step halves the work, n + n/2 + n/4 + … ≈ 2n, so it's O(n), but a pivot that's always the smallest or largest makes it O(n²). Choose the pivot at random (or the middle item for nearly sorted data) to make that unlikely.</p><p>A three-way split (less, equal, greater) is the easiest version to get right and handles duplicates; Lomuto or Hoare partitioning does the same in place with O(1) extra memory. Use quickselect for "k-th largest", the median, or "k closest points" on a list you already have. For a stream or a small k, a size-k heap (O(n log k)) is simpler; if the data is small or you need everything in order, just sort. Remember that "k-th largest" is the (n − k + 1)-th smallest.</p>`,
gl:[["pivot","The item a partition compares everything against."],["partition","Rearranging items so the smaller ones come before the pivot and the larger ones after."],["three-way split","Partitioning into less than, equal to and greater than the pivot."],["Lomuto partition","An in-place partition that sweeps once and swaps smaller items to the front."],["quickselect","Finding the k-th smallest item by partitioning and recursing into one side."],["order statistic","The item at a given position in sorted order, such as the minimum or the median."]],
exr:"xb44",
vbest:{y:"XEmy13g1Qxc",t:"Kth Largest Element in an Array - Quick Select - Leetcode 215 - Python",c:"NeetCode",m:"18:48"},
vmore:[["Sort Colors - Quicksort Partition - Leetcode 75 - Python (video)","https://www.youtube.com/watch?v=4xbWSRZHqac","a three-way partition in place"],["K-th order statistic in O(N) (cp-algorithms)","https://cp-algorithms.com/sequences/k-th.html","the algorithm and its average-case analysis"]]});

MORE({id:"dsa.twoheaps",
hook:{s:`<p>A ride-sharing app shows the median trip price in each city, updated whenever a trip finishes, thousands of times a minute. Keeping a sorted list costs O(n) per insert, and recomputing from scratch costs even more. Splitting the prices into a lower half and an upper half, each in its own heap, keeps the median sitting right on top.</p>`,
 q:`How do you keep track of the median, or the boundary between two halves, while numbers keep arriving?`,
 a:`two heaps: a max-heap for the lower half (negated values in Python) and a min-heap for the upper half, the push-across-then-rebalance routine, reading the median from the tops, keeping running sums of each half, and related pairs of heaps such as the IPO problem and a CPU scheduler with a heap of available tasks.`},
mcq:[["Why is the lower half a max-heap and the upper half a min-heap?",["So that the two values next to the middle are on top","So that both halves are kept in sorted order","So that the smallest and the largest value are on top"],0,"The median sits at the border, so you need the largest of the lower half and the smallest of the upper half. Those are exactly the tops of a max-heap and a min-heap, in O(1). Neither half is sorted."],
 ["How much does adding one number cost?",["O(log n), as it takes a few pushes and pops","O(1), as only the two tops change","O(n), as the other numbers have to move"],0,"Reading the median is O(1). Compare: a sorted list with <code>bisect.insort</code> finds the place in O(log n) but shifting items costs O(n)."],
 ["Which two rules must stay true after every insert?",["Lower values ≤ upper values; the lower half has the same count or one more","Lower values ≤ upper values; both halves have the same count","Both halves are in sorted order; the lower half has the same count or one more"],0,"Pushing into low, moving low's top to high, and moving one back if high got bigger keeps both rules. With an odd number of values the halves can't have the same count, and a heap isn't a sorted list."],
 ["In IPO (finish at most k projects, each needing some capital to start), what does the max-heap hold?",["The profits of the projects that you can already afford","The profits of all projects, whatever capital they need","The capital that each of the remaining projects needs"],0,"Projects sorted by capital feed the heap as they become affordable; each round you take the most profitable affordable one."],
 {k:"out",q:"What does this print?",code:R`import heapq
low, high, out = [], [], []
for x in [5, 15, 1, 3, 8]:
    heapq.heappush(low, -x)
    heapq.heappush(high, -heapq.heappop(low))
    if len(high) > len(low):
        heapq.heappush(low, -heapq.heappop(high))
    out.append(float(-low[0]) if len(low) > len(high) else (-low[0] + high[0]) / 2)
print(out, sorted(-v for v in low), sorted(high))`,a:"[5.0, 10.0, 5.0, 4.0, 5.0] [1, 3, 5] [8, 15]",why:"After 5 numbers the lower half is {1, 3, 5} and the upper half {8, 15}, so the median is the top of the lower half, 5. With an even count it's the average of the two tops, e.g. (3 + 5) / 2 = 4.0 after four numbers."},
 {k:"out",q:"What does this print?",code:R`import heapq
h = []
for x in [4, 9, 2]:
    heapq.heappush(h, -x)
print(h[0], -h[0], -heapq.heappop(h), -h[0])`,a:"-9 9 9 4",why:"Storing −x turns Python's min-heap into a max-heap: the most negative value, −9, is on top. Negate again when reading. After popping 9, the largest left is 4."},
 {k:"val",q:"What is <code>r</code>?",code:R`import heapq
def max_capital(k, w, profits, capital):
    projects = sorted(zip(capital, profits))
    heap, i = [], 0
    for _ in range(k):
        while i < len(projects) and projects[i][0] <= w:
            heapq.heappush(heap, -projects[i][1]); i += 1
        if not heap:
            break
        w -= heapq.heappop(heap)
    return w
r = max_capital(3, 0, [1, 2, 3], [0, 1, 2])`,a:"6",ev:"r",why:"With capital 0 only the first project is affordable (+1). Then the second becomes affordable (+2, capital 3), then the third (+3, capital 6). Popping a negated profit and subtracting it adds the profit."},
 {k:"val",q:"This version pushes every number into the lower half and skips the push-across step. What does <code>medians([1, 2, 3])</code> return?",code:R`import heapq
def medians(stream):
    low, high, out = [], [], []
    for x in stream:
        heapq.heappush(low, -x)
        if len(low) > len(high) + 1:
            heapq.heappush(high, -heapq.heappop(low))
        out.append(float(-low[0]) if len(low) > len(high) else (-low[0] + high[0]) / 2)
    return out`,a:"[1.0, 1.5, 3.0]",ev:"medians([1, 2, 3])",why:"After 3 arrives, it sits in the lower half although it's bigger than everything in the upper half (2), so the \"median\" is 3 instead of 2. Passing each new number through the other heap first keeps every lower value ≤ every upper value."}],
sum:`<p>The two-heaps pattern splits a growing collection at its middle. The lower half lives in a max-heap (in Python, a min-heap of negated values) and the upper half in a min-heap. Two rules hold after every insert: everything in the lower half is ≤ everything in the upper half, and the lower half has the same number of items as the upper half or one more. A simple way to keep them: push the new number into the lower half, move the lower half's largest into the upper half, and if the upper half is now bigger, move its smallest back. The median is the lower top (odd count) or the average of both tops (even count): O(log n) per insert, O(1) per read.</p><p>Extra bookkeeping rides along easily: keep running sums of each half and update them whenever a number moves, or flag values far above the current median. Sliding-window medians need deletions too, done with "lazy deletion" or a sorted window. Other problems use two heaps in a different way: one holds items that aren't available yet (sorted by when they become available) and the other holds available ones (sorted by priority), as in IPO and the single-threaded CPU scheduler.</p>`,
gl:[["two heaps","A max-heap for the lower half and a min-heap for the upper half of the data."],["running median","The median of everything seen so far, updated after each new value."],["rebalancing","Moving a top item between the heaps so their sizes differ by at most one."],["max-heap by negation","Storing −x in Python's min-heap so the largest x is on top."],["lazy deletion","Marking items as deleted and discarding them only when they reach the top."],["available heap","A heap of items that can be chosen now, refilled as more become available."]],
exr:"xb45",
vbest:{y:"itmhHWaHupI",t:"Find Median from Data Stream - Heap & Priority Queue - Leetcode 295",c:"NeetCode",m:"23:35"},
vmore:[["IPO - Leetcode 502 - Python (NeetCodeIO, video)","https://www.youtube.com/watch?v=1IUzNJ6TPEM","a heap of affordable projects fed from a sorted list"]]});

MORE({id:"dsa.shortest",
hook:{s:`<p>A currency app stores exchange rates as a graph. Taking the negative logarithm of each rate turns "is there a loop of trades that makes money?" into "is there a cycle whose weights add up to less than zero?". A flight search wants the cheapest route with at most one stop. Dijkstra's algorithm can't help with either: it breaks on negative weights and knows nothing about a limit on stops.</p>`,
 q:`Which shortest-path algorithm fits when weights can be negative, the number of edges is limited, or you need every pair?`,
 a:`Bellman–Ford (relax every edge n − 1 times, then one more round to detect a negative cycle), the round-limited version for "at most k stops", Floyd–Warshall for all pairs, and Dijkstra variants where a path's cost is its largest edge, plus a guide to which algorithm to use when.`},
mcq:[["Why can Dijkstra's algorithm give wrong answers with negative edge weights?",["It takes a popped node as final, but a cheaper way may come later","It follows the cheapest edge at each node, not the cheapest total","It needs a cheapest path, and a negative weight means there's none"],0,"With non-negative weights, nothing found later can be cheaper than the current smallest distance. A negative edge breaks that guarantee. Cheapest paths still exist, unless a cycle adds up to less than zero."],
 ["Why does Bellman–Ford run n − 1 rounds?",["A shortest path without repeated nodes has at most n − 1 edges","The graph has n − 1 edges, and each round relaxes one of them","Each round starts from another node, and the last one needs none"],0,"Each round makes at least one more edge of such a path correct, so n − 1 rounds are enough. If a further round still improves a distance, some path keeps getting cheaper forever: there's a negative cycle."],
 ["For \"cheapest flight with at most k stops\", why does each round relax from a copy of the previous round's distances?",["So that one round adds at most one flight to a route","So that no flight is used twice on the same route","So that a higher price can't replace a lower one"],0,"Updating in place could chain several flights in a single round. With a copy, after round r dist holds the cheapest prices with at most r flights. k stops means k + 1 flights, so run k + 1 rounds."],
 ["What does Floyd–Warshall cost, and when is it a good choice?",["O(n³), for all pairs of nodes in a small graph","O(n · E), for one start and negative weights","O(n³), for one start node in a dense graph"],0,"Three nested loops over an n × n table try each node as a stopover. That's fine for a few hundred nodes, and it also handles negative edges (but not negative cycles). For one start node, it does far more work than you need."],
 {k:"out",q:"What does this print?",code:R`def bellman(n, edges, src):
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist
print(bellman(4, [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 4)], 0),
      bellman(3, [(0, 1, 2)], 0))`,a:"[0, 4, 1, 5] [0, 2, inf]",why:"Going 0 → 1 → 2 costs 4 − 3 = 1, cheaper than the direct edge of 5, and node 3 is then 1 + 4 = 5. Node 2 of the second graph has no incoming edge, so it stays at infinity."},
 {k:"out",q:"Cheapest price from 0 to 2 with at most k stops. What does this print?",code:R`INF = float("inf")
res, flights = [], [(0, 1, 100), (1, 2, 100), (0, 2, 500)]
for k in range(3):
    dist = [0, INF, INF]
    for _ in range(k + 1):
        new = dist[:]
        for u, v, p in flights:
            if dist[u] + p < new[v]:
                new[v] = dist[u] + p
        dist = new
    res.append(dist[2])
print(res)`,a:"[500, 200, 200]",why:"With no stops only the direct flight counts (500). One stop allows 0 → 1 → 2 for 200. More rounds can't improve it."},
 {k:"val",q:"What is <code>r</code>?",code:R`def has_negative_cycle(n, edges):
    dist = [0] * n
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return any(dist[u] + w < dist[v] for u, v, w in edges)
r = (has_negative_cycle(3, [(0, 1, 1), (1, 2, -1), (2, 0, -1)]),
     has_negative_cycle(3, [(0, 1, 1), (1, 2, -1), (2, 0, 1)]))`,a:"(True, False)",ev:"r",why:"The first cycle sums to 1 − 1 − 1 = −1, so its distances keep falling and an extra round still finds an improvement. The second sums to +1. Starting every node at 0 finds a negative cycle anywhere in the graph, not just one reachable from a source."},
 {k:"val",q:"Floyd–Warshall on an undirected graph. What is <code>r</code>?",code:R`INF = float("inf")
n = 4
d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
for u, v, w in [(0, 1, 3), (1, 2, 1), (2, 3, 1), (0, 3, 10)]:
    d[u][v] = d[v][u] = w
for m in range(n):
    for i in range(n):
        for j in range(n):
            d[i][j] = min(d[i][j], d[i][m] + d[m][j])
r = (d[0][3], d[3][1])`,a:"(5, 2)",ev:"r",why:"0 → 1 → 2 → 3 costs 3 + 1 + 1 = 5, beating the direct road of 10; 3 → 2 → 1 costs 2. The outer loop must be the stopover m, so that paths through earlier stopovers are already done."}],
sum:`<p>Bellman–Ford relaxes every edge (if dist[u] + w &lt; dist[v], lower dist[v]) in n − 1 rounds. A shortest simple path has at most n − 1 edges and each round fixes at least one more of them, so it works with negative weights, in O(V · E). If one more round still improves something, there is a negative cycle; starting every distance at 0 checks the whole graph. Limiting the rounds to k + 1, and relaxing from a copy of the previous round, gives the cheapest path with at most k + 1 edges (k stops), something Dijkstra can't express.</p><p>Floyd–Warshall computes all pairs at once with a table and three loops (stopover m outermost): O(n³), good for a few hundred nodes and for questions like "which city reaches the fewest others within a distance". Dijkstra adapts to other path costs as long as extending a path never makes it cheaper; for example, if a path costs its largest edge (swim in rising water), push max(cost, edge) instead of the sum. Quick guide: unweighted → BFS; non-negative weights → Dijkstra; negative weights or a limit on edges → Bellman–Ford; all pairs on a small graph → Floyd–Warshall; DAG → relax in topological order.</p>`,
gl:[["relaxation","Lowering dist[v] when dist[u] + w is cheaper."],["Bellman–Ford","Relaxing every edge n − 1 times; handles negative weights."],["negative cycle","A cycle whose weights add up to less than zero, so there is no cheapest path through it."],["round-limited relaxation","k rounds from copies of the previous round give cheapest paths with at most k edges."],["Floyd–Warshall","All-pairs shortest paths by trying each node as a stopover, O(n³)."],["bottleneck path","A path judged by its largest (or smallest) edge rather than the sum."]],
exr:"xb46",
vbest:{y:"lyw4FaxrwHg",t:"Bellman Ford Algorithm | Shortest path & Negative cycles | Graph Theory",c:"WilliamFiset",m:"15:01"},
vmore:[["Floyd Warshall All Pairs Shortest Path Algorithm | Graph Theory | Dynamic Programming (video)","https://www.youtube.com/watch?v=4NQ3HnhyNfQ","the all-pairs table and negative cycles"],["Dijkstra's Shortest Path Algorithm | Graph Theory (video)","https://www.youtube.com/watch?v=pSqmAO-m7Lk","for comparison: the heap-based algorithm and when it applies"]]});
MORE({id:"dsa.mst",
hook:{s:`<p>A city wants fibre cable connecting all 40 of its neighbourhoods, and digging each possible route has a known cost. Any loop in the network is wasted cable, because the last link of a loop connects places that were already connected. The cheapest plan is a tree that touches every neighbourhood with the smallest possible total cost: a minimum spanning tree.</p>`,
 q:`How do you connect every node of a weighted graph as cheaply as possible?`,
 a:`minimum spanning trees: the cut property behind them, Kruskal's algorithm (sort the edges, join different components with union-find), Prim's algorithm (grow one tree from a start node, with a heap or an O(n²) array for dense graphs), spotting a disconnected graph, and which edges every minimum tree needs.`},
mcq:[["A spanning tree of a connected graph with n nodes has how many edges?",["n − 1","n","n(n − 1) / 2"],0,"Each edge joins two separate pieces, and n separate nodes need n − 1 joins to become one piece. One more edge would close a cycle."],
 ["When does Kruskal's algorithm skip an edge?",["When its two ends are already connected to each other","When one of its two ends is already in the tree","When a cheaper edge already leads to one of its ends"],0,"It would close a cycle: more cost, and nothing new is connected. Edges come in increasing weight order; union-find answers \"same component?\" in nearly O(1). The sort dominates: O(E log E)."],
 ["When is Prim's O(n²) array version the better choice?",["When almost every pair of nodes has an edge","When most of the nodes have only a few edges","When the edges are already sorted by weight"],0,"Such a graph is dense. With n points and a cost between every pair, building and sorting all the edges is wasteful. Prim with an array of best distances needs no edge list at all. If the edges are few or already sorted, Kruskal is a good choice."],
 ["Is the minimum spanning tree the same as the shortest-path tree from a node?",["No: the MST has the smallest total, the other the shortest distances","Yes: the tree with the smallest total has the shortest distances","No: the MST has the shortest distances, the other the smallest total"],0,"An MST minimises the total weight, a shortest-path tree each node's distance from the source. Triangle A–B 2, B–C 2, A–C 3: the MST is A–B and B–C (total 4), but the shortest route from A to C is the direct edge of 3."],
 {k:"out",q:"Kruskal's algorithm. What does this print?",code:R`edges = [(4, "A", "D"), (1, "A", "B"), (3, "B", "D"), (2, "B", "C"), (5, "C", "D")]
parent = {x: x for x in "ABCD"}
def find(x):
    while parent[x] != x:
        x = parent[x]
    return x
taken = []
for w, u, v in sorted(edges):
    if find(u) != find(v):
        parent[find(u)] = find(v)
        taken.append(u + v)
print(taken, len(taken))`,a:"['AB', 'BC', 'BD'] 3",why:"Edges in weight order: AB (1), BC (2) and BD (3) each join new nodes. AD (4) and CD (5) would close cycles, so they're skipped. Four nodes need three edges; the total is 6."},
 {k:"out",q:"Prim's algorithm with an array, on points where a cable costs the Manhattan distance. What does this print?",code:R`pts = [(0, 0), (2, 2), (3, 10), (5, 2), (7, 0)]
n, INF = len(pts), float("inf")
best, done, total = [0] + [INF] * (n - 1), [False] * n, 0
for _ in range(n):
    u = min((i for i in range(n) if not done[i]), key=lambda i: best[i])
    done[u], total = True, total + best[u]
    for v in range(n):
        d = abs(pts[u][0] - pts[v][0]) + abs(pts[u][1] - pts[v][1])
        if not done[v] and d < best[v]:
            best[v] = d
print(total)`,a:"20",why:"best[v] is the cheapest cable from the tree to v. Each round adds the closest outside point and updates the others: (0, 0) → (2, 2) for 4, → (5, 2) for 3, → (7, 0) for 4, and (3, 10) for 9. O(n²) with no edge list."},
 {k:"val",q:"What is <code>r</code>?",code:R`def mst(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    total = used = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        if find(u) != find(v):
            parent[find(u)] = find(v); total += w; used += 1
    return total if used == n - 1 else -1
r = (mst(4, [(0, 1, 1), (1, 2, 2), (2, 3, 1), (0, 3, 4), (0, 2, 3)]), mst(3, [(0, 1, 5)]))`,a:"(4, -1)",ev:"r",why:"The first graph takes edges of weight 1, 1 and 2. The second never reaches node 2, so fewer than n − 1 edges are used: the graph is disconnected and there's no spanning tree."},
 {k:"pick",q:"Edges are (u, v, w). <code>mst_cost(3, [(0, 1, 10), (1, 2, 1), (0, 2, 2)])</code> returns 12 instead of 3. Which line is wrong?",code:R`def mst_cost(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    total = 0
    for u, v, w in sorted(edges):
        if find(u) != find(v):
            parent[find(u)] = find(v)
            total += w
    return total`,o:["line 2","line 5","line 8","line 10"],a:2,why:"Tuples sort by their first item, so the edges come in order of u, not weight, and the expensive 0–1 edge is taken first. It must be <code>sorted(edges, key=lambda e: e[2])</code>."}],
sum:`<p>A spanning tree connects all n nodes with n − 1 edges and no cycles; a minimum spanning tree (MST) does it with the smallest total weight. Both classic algorithms rest on the cut property: for any split of the nodes into two groups, the cheapest edge crossing between them is safe to use. Kruskal's algorithm sorts the edges by weight and takes each one that joins two different components, checked with union-find; O(E log E). If it ends with fewer than n − 1 edges, the graph is disconnected.</p><p>Prim's algorithm grows a single tree from any start node, always adding the cheapest edge leaving it: with a heap of (weight, node) entries it's O(E log V), and with an array of "cheapest connection so far" it's O(V²), which suits dense inputs like "connect all points". An MST is not a shortest-path tree; it minimises the total, not each distance. Related questions: is a set of edges a spanning tree (n − 1 edges and connected), and which edges are critical (removing one makes the MST more expensive), answered by rerunning Kruskal without each edge.</p>`,
gl:[["spanning tree","A set of n − 1 edges that connects all n nodes without cycles."],["minimum spanning tree","A spanning tree with the smallest total edge weight."],["cut property","The cheapest edge crossing any split of the nodes belongs to some MST."],["Kruskal's algorithm","Taking edges in weight order, skipping those that would close a cycle."],["Prim's algorithm","Growing one tree by repeatedly adding the cheapest edge that leaves it."],["union-find","A structure that tracks components and merges them, used by Kruskal."],["critical edge","An edge whose removal makes the MST heavier or impossible."]],
exr:"xb47",
vbest:{y:"4ZlRH0eK-qQ",t:"3.5 Prims and Kruskals Algorithms - Greedy Method",c:"Abdul Bari",m:"20:12"},
vmore:[["How Do You Calculate a Minimum Spanning Tree? (Spanning Tree, video)","https://www.youtube.com/watch?v=Yldkh0aOEcg","an animated explanation of the cut property and both algorithms"],["Minimum spanning tree - Kruskal with Disjoint Set Union (cp-algorithms)","https://cp-algorithms.com/graph/mst_kruskal_with_dsu.html","Kruskal's algorithm with union-find, written out"]]});

MORE({id:"dsa.strmatch",
hook:{s:`<p>A log scanner searches gigabytes of text for an error signature, and a DNA tool looks for repeated sequences in millions of letters. Checking the pattern at every position works, but after a near-miss it re-reads the same characters again: searching for "aaaab" in a long run of "a"s costs about n × m comparisons. Smarter methods never step backwards in the text.</p>`,
 q:`How do you find a pattern in a text without re-reading characters after a mismatch?`,
 a:`the naive method and its worst case, the KMP failure (prefix) function and the linear-time search built on it, rolling hashes (Rabin–Karp) that compare windows in O(1), and tricks that reuse the failure table: strings made of a repeated block and the shortest palindrome.`},
mcq:[["What is the worst case of naive matching, for a text of length n and a pattern of length m?",["O(n · m)","O(n + m)","O(n log m)"],0,"Each of about n start positions may compare up to m characters before failing. In practice it's often fast, and Python's <code>in</code> and <code>str.find</code> are heavily optimised."],
 ["In KMP's failure table, f[i] is…",["the length of the longest proper prefix of p[:i + 1] that's also a suffix","the length of the longest palindrome at the end of p[:i + 1]","the number of letters of p[:i + 1] that match the text up to this point"],0,"\"Proper\" means that the whole string doesn't count. For \"abab\", f[3] = 2: \"ab\" is both a prefix and a suffix of \"abab\". The table needs only the pattern, not the text."],
 ["After a mismatch, why doesn't KMP move backwards in the text?",["It knows how much of the pattern still matches what it has read","It starts the pattern from the beginning again at the next letter","It knows that the letters it has read can't be part of a match"],0,"The failure table says how much still matches: the pattern pointer falls back along the table, and the text pointer never moves back. That makes the search O(n + m). Starting the pattern again would miss \"aab\" in \"aaab\"."],
 ["What makes a rolling hash useful in Rabin–Karp?",["Each hash can be worked out from the one before in O(1)","Each hash belongs to one string only, so no check is needed","Each window is hashed from scratch, which beats comparing it"],0,"Sliding the window by one takes out the old character and adds the new one, however long the window is. Different strings can share a hash, so confirm a hash match by comparing the actual strings."],
 {k:"out",q:"What does this print?",code:R`def failure(p):
    f, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = f[k - 1]
        if p[i] == p[k]:
            k += 1
        f[i] = k
    return f
print(failure("aabaaab"), failure("abcd"))`,a:"[0, 1, 0, 1, 2, 2, 3] [0, 0, 0, 0]",why:"At index 5 the match \"aab…\" breaks (a ≠ b), so k falls back to f[1] = 1 and \"aa\" matches again. The whole string ends in \"aab\", which is also its prefix, so f[6] = 3. \"abcd\" has no repeated prefix at all."},
 {k:"out",q:"What does this print?",code:R`text, p = "abababa", "aba"
naive = [i for i in range(len(text) - len(p) + 1) if text[i:i + len(p)] == p]
print(naive, text.find(p), text.count(p))`,a:"[0, 2, 4] 0 2",why:"The pattern occurs at 0, 2 and 4, overlapping. <code>find</code> returns only the first, and <code>count</code> counts non-overlapping occurrences, so it reports 2. When overlaps matter, you need your own loop or KMP."},
 {k:"val",q:"What is <code>r</code>?",code:R`def failure(p):
    f, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = f[k - 1]
        if p[i] == p[k]:
            k += 1
        f[i] = k
    return f
def repeated_block(s):
    L = failure(s)[-1]
    return L > 0 and len(s) % (len(s) - L) == 0
r = (repeated_block("abab"), repeated_block("aba"), repeated_block("abcabcabc"))`,a:"(True, False, True)",ev:"r",why:"If the longest prefix that is also a suffix has length L, then len(s) − L is the length of the shortest possible repeating block, and it works if it divides len(s). \"aba\" gives L = 1 and a block of 2, which doesn't divide 3."},
 {k:"val",q:"A rolling hash over 4-letter windows of a DNA string. What is <code>repeats</code>?",code:R`s = "ACGTACGTAC"
code = {"A": 0, "C": 1, "G": 2, "T": 3}
L, h, seen, repeats = 4, 0, {}, []
for i, ch in enumerate(s):
    h = ((h << 2) | code[ch]) & ((1 << 2 * L) - 1)
    if i >= L - 1:
        start = i - L + 1
        if h in seen:
            repeats.append((seen[h], start))
        else:
            seen[h] = start`,a:"[(0, 4), (1, 5), (2, 6)]",ev:"repeats",why:"Each letter is 2 bits, so a 4-letter window is an 8-bit number: shift in the new letter and mask off the one that left. Equal numbers mean equal windows here (this encoding can't collide), so windows 4, 5 and 6 repeat windows 0, 1 and 2."}],
sum:`<p>Naive matching tries the pattern at every start position: simple, and often fine, but O(n · m) in the worst case. KMP removes the wasted work with a failure table: f[i] is the length of the longest proper prefix of p[:i + 1] that is also its suffix. While scanning the text, a mismatch moves only the pattern pointer back to f[k − 1], never the text pointer, so the search is O(n + m); after a full match, falling back to f[m − 1] finds overlapping matches too. The table itself is built the same way, matching the pattern against itself.</p><p>Rabin–Karp compares hashes instead of strings: a window's hash can be updated in O(1) as it slides (subtract the leaving character, multiply by the base, add the new one, all mod a large number), and a matching hash is confirmed with a real comparison. Encoding small alphabets as bits (2 bits per DNA letter) gives collision-free hashes for short windows. The failure table has other uses: a string is a repeated block exactly when L = f[−1] &gt; 0 and len(s) − L divides len(s), and the table of s + "#" + reversed(s) gives the longest palindromic prefix (shortest palindrome by adding letters in front).</p>`,
gl:[["naive matching","Checking the pattern at every start position; O(n · m) worst case."],["failure table","f[i] = length of the longest proper prefix of p[:i + 1] that is also a suffix; also called the prefix function."],["KMP","Knuth–Morris–Pratt: linear-time matching that never moves backwards in the text."],["border","A string that is both a proper prefix and a suffix of another string."],["rolling hash","A window hash that can be updated in O(1) as the window slides."],["Rabin–Karp","Pattern matching by comparing rolling hashes, confirming matches directly."],["collision","Two different strings with the same hash value."]],
exr:"xb48",
vbest:{y:"V5-7GzOfADQ",t:"9.1 Knuth-Morris-Pratt KMP String Matching Algorithm",c:"Abdul Bari",m:"18:56"},
vmore:[["9.2 Rabin-Karp String Matching Algorithm (video)","https://www.youtube.com/watch?v=qQ8vS2btsxI","the same teacher on rolling hashes"],["Prefix function. Knuth–Morris–Pratt algorithm (cp-algorithms)","https://cp-algorithms.com/string/prefix-function.html","the failure table, its proof and more uses"]]});

MORE({id:"dsa.knapsack",
hook:{s:`<p>A cloud scheduler has 64 GB of memory free on a machine and a queue of jobs, each needing some memory and bringing some value. Which jobs should it run? Greedy by value per GB fails because jobs can't be split, and trying every subset is 2ⁿ. The same shape appears in "can these numbers be split into two equal halves?" and "how many ways can I make this amount from coins?".</p>`,
 q:`How do you choose items under a capacity limit, and how do the 0/1, unbounded and counting versions differ?`,
 a:`the knapsack family: the 2-D table and the 1-D array, looping the capacity downwards (each item once) or upwards (unlimited copies), recovering which items were chosen, counting ways (combinations versus orderings), and problems that turn into knapsack: subset sum, equal partition, target sum and coin change.`},
mcq:[["Why does greedy (best value per kilogram first) fail for 0/1 knapsack?",["Items can't be split, so part of the capacity may stay empty","An item's value per kilogram changes as the bag fills up","Ratios are fractions, so rounding errors change their order"],0,"Capacity 50, items (weight 10, value 60), (20, 100), (30, 120): by ratio, greedy takes the first two for 160 and leaves 20 empty, but the last two fill the bag for 220. Greedy is right only for the fractional knapsack, where items can be split."],
 ["In the 1-D knapsack array, which direction does the capacity loop go?",["Downwards for 0/1, upwards for unbounded","Upwards for 0/1, downwards for unbounded","In either direction: the result is the same"],0,"In 0/1 knapsack each item may be used at most once: downwards, dp[c − w] still holds the value without this item. Upwards, it may already include this item, which is exactly what the unlimited copies of the unbounded knapsack need."],
 ["Counting the ways to make an amount from coins, with coins in the outer loop and amounts in the inner loop, counts…",["Combinations: 1 + 2 and 2 + 1 count once","Orderings: 1 + 2 and 2 + 1 count twice","Only the solutions with the fewest coins"],0,"Each coin is fully processed before the next, so every combination is built in one fixed coin order. With amounts outside and coins inside, every ordering is counted separately."],
 ["Target sum (put + or − in front of each number to reach T) turns into…",["counting the subsets with sum (total + T) / 2","counting the subsets with a sum of exactly T","counting the subsets with half the total sum"],0,"If P is the sum of the plus group, P − (total − P) = T, so P = (total + T) / 2: a 0/1 knapsack that counts ways. If that isn't a whole number (or |T| &gt; total), the answer is 0."],
 {k:"out",q:"What does this print?",code:R`items, cap = [(1, 15), (3, 20), (4, 30)], 4
dp, rows = [0] * (cap + 1), []
for w, v in items:
    for c in range(cap, w - 1, -1):
        dp[c] = max(dp[c], dp[c - w] + v)
    rows.append(dp[:])
print(rows[1], rows[-1][cap])`,a:"[0, 15, 15, 20, 35] 35",why:"After the first two items, capacity 3 holds the weight-3 item (20) and capacity 4 holds both (15 + 20 = 35). The weight-4 item alone (30) doesn't beat 35, so the answer stays 35."},
 {k:"out",q:"Coins 1 and 2, amount 4. What does this print?",code:R`coins, amount = [1, 2], 4
combos = [1] + [0] * amount
for c in coins:
    for a in range(c, amount + 1):
        combos[a] += combos[a - c]
orders = [1] + [0] * amount
for a in range(1, amount + 1):
    for c in coins:
        if c <= a:
            orders[a] += orders[a - c]
print(combos[amount], orders[amount])`,a:"3 5",why:"Combinations: 1+1+1+1, 1+1+2, 2+2. Orderings also count 1+2+1 and 2+1+1 separately, giving 5. The only difference is which loop is on the outside."},
 {k:"val",q:"What is <code>r</code>?",code:R`def target_ways(nums, target):
    total = sum(nums)
    if abs(target) > total or (total + target) % 2:
        return 0
    want = (total + target) // 2
    dp = [1] + [0] * want
    for x in nums:
        for s in range(want, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[want]
r = (target_ways([1, 1, 1, 1, 1], 3), target_ways([1, 2, 3], 7))`,a:"(5, 0)",ev:"r",why:"Five ones reaching 3 means four pluses and one minus: 5 ways, one for each place the minus can go. 7 is more than the total of 6, so it's impossible."},
 {k:"pick",q:"This should count coin combinations with unlimited coins, but <code>count_ways(4, [1, 2])</code> returns 0 instead of 3. Which line is wrong?",code:R`def count_ways(amount, coins):
    dp = [1] + [0] * amount
    for c in coins:
        for a in range(amount, c - 1, -1):
            dp[a] += dp[a - c]
    return dp[amount]`,o:["line 2","line 3","line 4","line 5"],a:2,why:"Looping downwards allows each coin at most once, and no subset of {1, 2} sums to 4. Unlimited coins need the upward loop, <code>range(c, amount + 1)</code>."}],
sum:`<p>The 0/1 knapsack picks items, each at most once, to maximise value within a capacity. The full table t[i][c] is the best value using the first i items with capacity c: either skip item i (t[i − 1][c]) or take it (t[i − 1][c − w] + v). Keeping the table lets you walk back to see which items were taken. Usually one row is enough: dp[c], updated for each item with the capacity loop going <i>downwards</i> so that every read sees the values from before this item. O(n · C) time, O(C) memory; C is the capacity's value, so a huge capacity needs another approach.</p><p>Change the loop direction to <i>upwards</i> and each item can be used any number of times (unbounded knapsack, coin change). Replace max with + and the table counts ways; with items in the outer loop you count combinations, with amounts in the outer loop you count orderings. Many problems are knapsacks in disguise: subset sum and equal partition (booleans, target half the total), target sum (count subsets with sum (total + T) / 2), last stone weight II, and two-constraint versions such as profitable schemes (members and profit). Signal words: "choose a subset", "within a limit", "exactly this sum", "how many ways to make".</p>`,
gl:[["0/1 knapsack","Each item can be taken at most once."],["unbounded knapsack","Each item can be taken any number of times."],["capacity loop direction","Downwards for 0/1, upwards for unbounded, in the 1-D version."],["reconstruction","Walking back through the full table to find which items were chosen."],["combinations vs orderings","Items outside count combinations; amounts outside count orderings."],["subset sum","Whether some of the numbers add up exactly to a target."],["pseudo-polynomial","Running time that depends on a number's value (like the capacity), not just the input length."]],
exr:"xb49",
vbest:{y:"nLmhmB6NzcM",t:"4.5 0/1 Knapsack - Two Methods - Dynamic Programming",c:"Abdul Bari",m:"28:24"},
vmore:[["3.1 Knapsack Problem - Greedy Method (video)","https://www.youtube.com/watch?v=oTTzNMHM05I","the same teacher on the fractional version, where greedy works"],["Coin Change 2 - Dynamic Programming Unbounded Knapsack - Leetcode 518 - Python (NeetCode, video)","https://www.youtube.com/watch?v=Mjy4hd2xgrs","counting combinations with unlimited coins"],["Target Sum - Dynamic Programming - Leetcode 494 - Python (NeetCode, video)","https://www.youtube.com/watch?v=g0npyaQtAQM","a sign problem that becomes a counting knapsack"]]});
}
