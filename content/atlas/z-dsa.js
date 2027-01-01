// Data structures and algorithms, in the lesson layout: the opening problem (hook), level names,
// Test yourself (multiple choice, output and code questions), the Learn exercise, summary, glossary,
// and the best video found for each lesson with more from the same teacher.
// (Objectives, common mistakes and interview questions for these lessons already exist in x-*.js.)
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "MIT OpenCourseWare": { w: "MIT's free course site; the algorithms videos are the real 6.006 Introduction to Algorithms lectures, taught by MIT professors such as Erik Demaine, Jason Ku and Justin Solomon.",
    l: [["6.006 Introduction to Algorithms (Spring 2020)", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", "every lecture video plus notes, problem sets and exams"], ["6.006 Introduction to Algorithms (Fall 2011)", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/", "the earlier version of the course, with different examples"]] },
  "NeetCode": { w: "a former Google software engineer whose clear, short walkthroughs of interview problems (with Python code) are among the most used free interview resources.",
    l: [["NeetCode roadmap", "https://neetcode.io/roadmap", "interview problems grouped by pattern, in a sensible order"], ["NeetCode practice list", "https://neetcode.io/practice", "the problem lists with a video solution for each"]] },
  "Greg Hogg": { w: "a data scientist and engineer who teaches a complete, free data structures and algorithms course in Python, one short lecture per topic.",
    l: [["Greg Hogg on YouTube", "https://www.youtube.com/@GregHogg", "the full DSA course in Python, lecture by lecture"]] },
  "Errichto Algorithms": { w: "Kamil Dębowski, a world-class competitive programmer, explaining algorithms with careful reasoning and both C++ and Python code.",
    l: [["Errichto on YouTube", "https://www.youtube.com/@Errichto", "lectures and live problem solving on algorithms"]] },
  "CS Dojo": { w: "YK Sugi, a former Google developer, whose beginner-friendly data structures series has introduced millions of people to the basics.",
    l: [["CS Dojo on YouTube", "https://www.youtube.com/@CSDojo", "the data structures and algorithms series"]] },
  "Reducible": { w: "carefully animated computer science explainers in the style of 3Blue1Brown, focused on how to think about a technique rather than one problem.",
    l: [["Reducible on YouTube", "https://www.youtube.com/@Reducible", "animated lessons on recursion, dynamic programming, graphs and more"]] },
  "Spanning Tree": { w: "short, precisely animated explanations of classic computer science algorithms.",
    l: [["Spanning Tree on YouTube", "https://www.youtube.com/@SpanningTree", "animated explainers on algorithms and computing"]] },
  "WilliamFiset": { w: "William Fiset, a former Google engineer, whose graph theory and data structures playlists are a standard free reference.",
    l: [["WilliamFiset on YouTube", "https://www.youtube.com/@WilliamFiset-videos", "the full graph theory and data structures playlists"]] },
  "Abdul Bari": { w: "a long-time university algorithms teacher whose whiteboard lectures are used by computer science students around the world.",
    l: [["Abdul Bari on YouTube", "https://www.youtube.com/@abdul_bari", "the complete algorithms course: greedy, dynamic programming, graphs, strings"]] },
  "HackerRank": { w: "the coding-practice site; its algorithms series is presented by Gayle Laakmann McDowell, author of Cracking the Coding Interview.",
    l: [["Cracking the Coding Interview", "https://www.crackingthecodinginterview.com/", "the book and its free resources"]] },
  "Back To Back SWE": { w: "a channel that explains interview problems by the reasoning behind them, especially recursion, backtracking and dynamic programming.",
    l: [["Back To Back SWE on YouTube", "https://www.youtube.com/@BackToBackSWE", "hundreds of interview problems explained step by step"]] },
  "Tushar Roy - Coding Made Simple": { w: "a software engineer whose detailed whiteboard walkthroughs of advanced data structures and dynamic programming are widely used for interview prep.",
    l: [["Tushar Roy on YouTube", "https://www.youtube.com/@tusharroy2525", "segment trees, Fenwick trees, dynamic programming and graph algorithms"]] }
});
{
MORE({id:"dsa.arrays",
hook:{s:`<p>A shop keeps a year of daily sales in a Python list. Reading day 200 is instant. But when the owner inserts a forgotten day at the <i>front</i> of a list of ten million entries, the program pauses, and a report that asks "has this amount appeared before?" with <code>in</code> inside a loop takes minutes.</p>`,
 q:`Why is reading any position instant, while inserting at the front, or searching inside a loop, slows down as the list grows?`,
 a:`how a list sits in memory as one block, which operations cost O(1) and which cost O(n), and the one-pass patterns (a running value, a seen-set, marking in place) that keep array problems linear.`},
mcq:[["A Python list holds n items. Which operation is O(n)?",["<code>a[i] = x</code>","<code>a.append(x)</code> (usually)","<code>a.insert(0, x)</code>","<code>len(a)</code>"],2,"Inserting at the front shifts every item one slot to the right. Indexing and <code>len</code> are O(1), and append is amortised O(1)."],
 ["Why is <code>a.append(x)</code> O(1) on average even though the list sometimes has to move to a bigger block of memory?",["It copies only the new item when it moves","It grows in proportion to its size, so copies are rare","It links the new block to the old one, so nothing is copied"],1,"A dynamic array over-allocates. A resize copies all n items, but it only happens after a number of cheap appends that grows with n, so the average cost per append stays constant (amortised O(1))."],
 ["Inside a loop over n items you check whether the current value appeared earlier. What keeps the whole loop O(n)?",["<code>x in earlier_list</code>","A set of the values seen so far","Sorting the list inside the loop"],1,"<code>x in list</code> scans, so the loop becomes O(n²). A set lookup is O(1) on average."],
 ["The values are in 1..n and n = len(nums). How can you record \"value v was seen\" without extra memory?",["Make <code>nums[v]</code> negative","Make <code>nums[v - 1]</code> negative","Move v to the front of the list"],1,"Use the value as an index: v belongs to index v − 1, because indices start at 0. A minus sign there means \"seen\", and <code>abs()</code> still gives back the original value later, so nothing is lost. <code>nums[v]</code> would raise an IndexError for v = n."],
 {k:"out",q:"What does this print?",code:R`a = [3, 1, 4, 1, 5]
best = a[0]
for x in a[1:]:
    if x > best:
        best = x
print(best, a.index(best))`,a:"5 4",why:"One pass carrying the largest value so far. 5 is the largest, at index 4."},
 {k:"out",q:"What does this print?",code:R`a = [1, 2, 3]
b = a
b.append(4)
c = a[:]
c.append(5)
print(a, len(c))`,a:"[1, 2, 3, 4] 5",why:"<code>b = a</code> makes a second name for the same list, so appending through <code>b</code> changes <code>a</code>. <code>a[:]</code> copies, so <code>c</code> is separate and has 5 items."},
 {k:"val",q:"Inserting 5 at the front by hand: how many item moves (assignments inside the loop) happen?",code:R`a = [10, 20, 30, 40, 50]
moves = 0
a.append(None)
for j in range(len(a) - 1, 0, -1):
    a[j] = a[j - 1]
    moves += 1
a[0] = 5`,a:"5",ev:"moves",why:"Every existing item shifts one place right, starting from the back so nothing is overwritten. That's n moves, which is why inserting at the front is O(n)."},
 {k:"pick",q:"This should return the running maximum (item i is the largest of a[0..i]). Which line has the bug?",code:R`def running_max(a):
    out = []
    best = 0
    for x in a:
        best = max(best, x)
        out.append(best)
    return out`,o:["line 2","line 3","line 5","line 6"],a:1,why:"Starting at 0 breaks lists of negative numbers: <code>running_max([-3, -5])</code> gives <code>[0, 0]</code>. Start from <code>a[0]</code> or <code>float(\"-inf\")</code>."}],
sum:`<p>An array (a Python list) is one block of memory holding references side by side, so jumping to any index is O(1). Changing the size in the middle is O(n), because everything after that point shifts; appending is amortised O(1) because the list over-allocates and only occasionally copies itself to a bigger block. Searching with <code>in</code> is a scan, O(n).</p><p>Most array problems are solved in one pass that carries a small amount of state: a running total, the best value so far, or a set of values already seen. When memory is tight and values fit the index range, the array itself can be the notebook: mark presence by flipping signs or by swapping values into their own slots. Always ask what each step costs, especially operations hidden inside a loop.</p>`,
gl:[["array","A fixed-size block of memory holding items side by side, so any index is reached in O(1)."],["dynamic array","An array that grows by allocating a bigger block and copying; Python's list."],["amortised O(1)","Constant on average over many operations, even if a rare one is expensive (like a resize)."],["in place","Changing the input itself instead of building a new list, using O(1) extra memory."],["running value","A variable updated on each step of one pass: a total, a maximum, a count."],["index as a key","Using a value v as the position v − 1 to record facts about it inside the array."]],
exr:"xb12",
vbest:{y:"CHhwJjR0mZA",t:"2. Data Structures and Dynamic Arrays",c:"MIT OpenCourseWare",m:"50:18"},
vmore:[["6.006 Spring 2020: lecture notes and problem sets","https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/","the written notes for this lecture and the rest of the course"]]});

MORE({id:"dsa.hashing",
hook:{s:`<p>A sign-up page checks each new username against 5 million taken ones. Stored in a list, each check scans the list and sign-up takes seconds. Stored in a <code>set</code>, the same check takes well under a microsecond, and it stays that fast whether there are ten names or ten million.</p>`,
 q:`How can a lookup take the same time no matter how many items there are?`,
 a:`how a hash table turns a key into a slot, why lookups are O(1) on average, how to choose the key (a count, a sorted word, a pair), and the check-then-store pattern behind Two Sum.`},
mcq:[["What does a dict do first when you look up <code>d[key]</code>?",["Compares the key with each stored key, oldest first","Computes the key's hash to find its slot","Does a binary search over its sorted keys"],1,"The hash picks a slot directly; only the key(s) found there are compared with <code>==</code>. That's why the average cost doesn't grow with the size."],
 ["Why can't a list be a dict key, while a tuple can?",["A list may hold mixed types, and a key needs a single type","A list can change, and then its hash would change too","A list is usually too long for one slot of the hash table"],1,"Keys must be hashable, which means their hash never changes: otherwise the dict would look for a stored key in the wrong slot. Mutable built-ins (list, dict, set) aren't hashable; convert to a tuple or frozenset first."],
 ["You want to group words that are anagrams of each other. Which dict key works?",["<code>sum(ord(c) for c in word)</code>","<code>sorted(word)</code>","<code>\"\".join(sorted(word))</code>","<code>\"\".join(set(word))</code>"],2,"Anagrams contain the same letters, so their sorted letters are the same string. <code>sorted(word)</code> alone is a list, which can't be a key. The sum of the codes is the same for \"ad\" and \"bc\", and a set is the same for \"ab\" and \"aab\". A tuple of 26 letter counts works too."],
 ["When can a dict lookup take O(n) instead of O(1)?",["When the key isn't in the dict, so each slot is checked","When many keys collide in the same slot","When the dict has grown to millions of keys"],1,"O(1) is the average for a good hash, for a missing key and a huge dict too. If every key collides, lookups degrade toward a scan. Python randomises string hashes per process to make deliberate collisions hard."],
 {k:"out",q:"What does this print?",code:R`words = ["cat", "dog", "cat", "bird", "dog", "cat"]
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
print(counts)`,a:"{'cat': 3, 'dog': 2, 'bird': 1}",why:"<code>.get(w, 0)</code> returns 0 for a new word. Dicts keep insertion order, so keys appear in the order first seen."},
 {k:"out",q:"What does this print?",code:R`nums = [2, 7, 11, 15]
target = 18
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        print(seen[target - x], i)
    seen[x] = i`,a:"1 2",why:"At 11 (index 2) the complement 7 is already stored with index 1. Checking before storing means a number is never paired with itself."},
 {k:"val",q:"How many entries does <code>d</code> have at the end?",code:R`d = {}
d[1] = "a"
d[1.0] = "b"
d[True] = "c"
d["1"] = "d"`,a:"2",ev:"len(d)",why:"<code>1</code>, <code>1.0</code> and <code>True</code> are equal and have the same hash, so they're one key (its value ends up <code>\"c\"</code>). The string <code>\"1\"</code> is a different key."},
 {k:"pick",q:"This should say whether two <i>different</i> positions hold values that add up to t. Which call gives the wrong answer?",code:R`def has_sum(nums, t):
    seen = set(nums)
    for x in nums:
        if t - x in seen:
            return True
    return False`,o:["<code>has_sum([1, 2, 3], 5)</code>","<code>has_sum([3, 4], 6)</code>","<code>has_sum([], 0)</code>","<code>has_sum([5, 5], 10)</code>"],a:1,why:"With every value stored up front, 3 finds its own complement 3 and returns True, though there's only one 3. Checking before storing (one pass) fixes it; <code>[5, 5]</code> is correctly True."}],
sum:`<p>A hash table (Python's <code>dict</code> and <code>set</code>) computes a hash of the key to jump straight to a slot, so insert, lookup and delete are O(1) on average. Keys must be hashable (immutable), and equal keys must have equal hashes. The cost is memory, and no ordering beyond insertion order.</p><p>Most hashing problems come down to choosing the key: the value itself (seen it before?), a count (frequency questions), a normalised form (sorted letters for anagrams), or a complement (<code>target - x</code> for Two Sum). Check before you store when an item mustn't match itself, and reach for a hash map whenever a nested loop is only there to find something.</p>`,
gl:[["hash function","Turns a key into a number used to pick a slot; equal keys must give equal hashes."],["hash table","An array of slots indexed by hash; Python's dict and set."],["collision","Two different keys that land in the same slot; handled by probing or chaining."],["hashable","Has a hash that never changes; in Python, immutable values like int, str and tuple."],["load factor","How full the table is: stored keys divided by slots. Above a limit (Python about 2/3, Java 0.75) the table grows, which keeps lookups fast."],["complement","The value still needed to reach a target, such as <code>target - x</code>."]],
exr:"xb13",
vbest:{y:"Nu8YGneFCWE",t:"4. Hashing",c:"MIT OpenCourseWare",m:"52:55"},
vmore:[["Lecture 8: Hashing with Chaining (MIT 6.006 Fall 2011, video)","https://www.youtube.com/watch?v=0M_kIqhwbFo","the earlier lecture, focused on how chaining handles collisions"]]});

MORE({id:"dsa.strings",
hook:{s:`<p>A word game checks, thousands of times a second, whether the letters a player typed can be rearranged into the target word, and whether a phrase like "Never odd or even" reads the same backwards. The first version sorts both strings on every check and builds cleaned copies one character at a time with <code>+=</code>.</p>`,
 q:`What's the fastest way to compare letters and test palindromes, and why can building strings piece by piece cost more than it looks?`,
 a:`that a string is an immutable array of characters: count letters in 26 slots instead of sorting, walk two pointers in from the ends for palindromes, and collect pieces in a list before one <code>join</code>.`},
mcq:[["Why does <code>s[0] = \"X\"</code> fail for a Python string?",["Strings are immutable: they can't be changed in place","A single character needs single quotes: 'X'","Strings can be sliced, but not indexed with a single number"],0,"You can read <code>s[0]</code>, but not assign to it. Convert to <code>list(s)</code>, change it, then <code>\"\".join</code> it back. Single and double quotes mean the same in Python."],
 ["Two lowercase words: are they anagrams? Which approach is O(n)?",["Sort both words with <code>sorted</code>, then compare the results","Count the letters of both words, then compare the counts","For each letter of one word, cross it out in the other"],1,"Counting is one pass over each word, and comparing 26 counts is constant. Sorting is O(n log n), and crossing out searches the other word again for each letter: O(n²)."],
 ["Why is <code>\"\".join(parts)</code> preferred over <code>s += part</code> in a long loop?",["<code>join</code> extends the first string in place, without copying","Each <code>+=</code> may copy everything built so far","<code>+=</code> adds one character at a time, <code>join</code> whole parts"],1,"Strings are immutable, so each <code>+=</code> may build a new string from all the old characters: O(n²) in total. CPython sometimes avoids that copy, but you can't rely on it. <code>join</code> works out the final size once and copies each part once."],
 ["How do you check that a long string is a palindrome without making a reversed copy?",["Compare from both ends with two pointers moving inward","Compare <code>s</code> with <code>s[::-1]</code>, which only reads <code>s</code> backwards","Count the letters and allow at most one odd count"],0,"Compare <code>s[i]</code> with <code>s[j]</code> and move both inward: O(n) time, O(1) extra memory. <code>s[::-1]</code> builds a whole reversed copy, and letter counts only tell you whether some arrangement of the letters is a palindrome."],
 {k:"out",q:"What does this print?",code:R`s = "interview"
print(s[2:5], s[-3:], s[::-1][:3])`,a:"ter iew wei",why:"<code>s[2:5]</code> is indexes 2, 3, 4; <code>s[-3:]</code> is the last three; <code>s[::-1]</code> is \"weivretni\", whose first three are \"wei\"."},
 {k:"out",q:"What does this print?",code:R`count = [0] * 26
for ch in "banana":
    count[ord(ch) - ord("a")] += 1
print(count[0], count[1], count[13], sum(count))`,a:"3 1 2 6",why:"Slot 0 is 'a' (3 times), slot 1 is 'b' (once), slot 13 is 'n' (twice). The counts add up to the length, 6."},
 {k:"val",q:"What is the value of <code>result</code>?",code:R`words = "  the quick   brown fox ".split()
result = "-".join(w.capitalize() for w in words)`,a:"The-Quick-Brown-Fox",ev:"result",why:"<code>split()</code> with no argument drops all extra spaces, giving four words; each is capitalised and the pieces are joined with dashes."},
 {k:"pick",q:"This should count the vowels in lowercase text. Which line has the bug?",code:R`def vowels(s):
    n = 0
    for ch in s:
        if ch in "aeiou":
            n += 1
        return n`,o:["line 2","line 4","line 5","line 6"],a:3,why:"The <code>return</code> is indented inside the loop, so the function returns after the first character. It belongs after the loop."}],
sum:`<p>A string is an immutable sequence of characters: indexing and slicing work like a list, but you can't change it in place. To edit, work on a list of characters and join at the end; to build output, append pieces to a list and call <code>\"\".join</code> once. Slices copy, so a slice inside a loop costs O(k) each time.</p><p>Three tools cover most string problems. Counting (a 26-slot array or a <code>Counter</code>) answers anagram, "can I build this?" and frequency questions in O(n). Two pointers from the ends check palindromes and reverse parts in place. Careful scanning with an index handles parsing: skip spaces, read a sign, read digits, and watch the edge cases (empty string, one character, mixed case, punctuation).</p>`,
gl:[["immutable","Can't be changed after it's created; \"changing\" a string makes a new one."],["slice","<code>s[a:b]</code>: a copy of the characters from a up to (not including) b."],["character count","A 26-slot list or Counter of how often each letter appears."],["anagram","A word made by rearranging all the letters of another."],["palindrome","Reads the same forwards and backwards."],["ord / chr","Convert a character to its code number and back; <code>ord(ch) - ord(\"a\")</code> gives 0–25."],["join","<code>sep.join(parts)</code> glues a list of strings together in one linear pass."]],
exr:"xb14",
vbest:{y:"9UtInBqnCgA",t:"Valid Anagram - Leetcode 242 - Python",c:"NeetCode",m:"12:01"},
vmore:[["Group Anagrams - Categorize Strings by Count (video)","https://www.youtube.com/watch?v=vzdNOK2oB2E","the next step: a 26-count tuple as a dict key"],["NeetCode roadmap: Arrays and Hashing","https://neetcode.io/roadmap","the string and hashing problems in a good order"]]});

MORE({id:"dsa.two",
hook:{s:`<p>A gift app has a sorted list of 100,000 prices and must find two items that together cost exactly the value of a gift card. Trying every pair means about 5 billion sums. Another approach looks at each price at most once and answers instantly.</p>`,
 q:`How can you find the pair without trying all the pairs?`,
 a:`the two-pointer technique: pointers from both ends of sorted data, a reader and writer for filtering in place, pointers over two lists at once, and the argument that each move never skips the answer.`},
mcq:[["Sorted list, <code>a[i] + a[j]</code> is smaller than the target. Why is it safe to drop <code>a[i]</code> (move i right)?",["The other pairs with <code>a[i]</code> have already been checked","<code>a[i]</code> is too small even with the largest remaining value","<code>a[i]</code> can still be used later, once <code>j</code> has moved left"],1,"Every other partner for a[i] is at most a[j], so every sum with a[i] is too small. Each move discards one candidate for good, which is why the scan is O(n)."],
 ["Pointers from both ends with a \"too big / too small\" rule need which property?",["The values are in sorted order","The values are all different","The values are all positive"],0,"The move rule only works when values never grow as you move left and never shrink as you move right. Repeated or negative values don't break it."],
 ["3Sum (all triples that sum to 0) with sorting plus two pointers takes…",["O(n)","O(n log n)","O(n²)","O(n³)"],2,"Sorting is O(n log n); then for each first value, a two-pointer scan of the rest is O(n). That's O(n²) total."],
 ["Container with most water: the left wall is shorter than the right. Why move the left pointer?",["No narrower container with the left wall can hold more","The next wall on the left side will be taller","The pointers take turns, so that they meet in the middle"],0,"The area is width × shorter wall. Keeping the short wall while getting narrower can only shrink the area, so that wall is finished."],
 {k:"out",q:"What does this print?",code:R`a = [1, 1, 2, 3, 3, 3, 4]
w = 1
for r in range(1, len(a)):
    if a[r] != a[w - 1]:
        a[w] = a[r]
        w += 1
print(w, a[:w])`,a:"4 [1, 2, 3, 4]",why:"The reader <code>r</code> visits every item; the writer <code>w</code> marks where the next new value goes. Four distinct values end up at the front."},
 {k:"out",q:"What does this print?",code:R`a = [1, 2, 4, 7, 11, 15]
i, j, steps = 0, len(a) - 1, 0
while i < j:
    steps += 1
    s = a[i] + a[j]
    if s == 15:
        break
    if s < 15:
        i += 1
    else:
        j -= 1
print(a[i], a[j], steps)`,a:"4 11 4",why:"1+15 is too big (j moves), 1+11 and 2+11 are too small (i moves twice), then 4+11 = 15 on the fourth step."},
 {k:"val",q:"How many times does the loop body run?",code:R`s = list("racecars")
i, j, n = 0, len(s) - 1, 0
while i < j:
    s[i], s[j] = s[j], s[i]
    i, j, n = i + 1, j - 1, n + 1`,a:"4",ev:"n",why:"Reversing 8 characters needs 4 swaps: each swap fixes two positions, and the pointers meet in the middle."},
 {k:"pick",q:"This should merge two sorted lists. Which line has the bug?",code:R`def merge(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:]`,o:["line 4","line 5","line 8","line 9"],a:3,why:"When the loop stops, one list may still have items. The leftovers of <code>b</code> are dropped: return <code>out + a[i:] + b[j:]</code>."}],
sum:`<p>Two pointers replace a double loop with one walk in which each step safely rules out at least one candidate. On sorted data, start at both ends: too small moves the left pointer right, too big moves the right pointer left. The same squeeze solves pair sums, 3Sum (sort, fix one, squeeze the rest, skip duplicates), container with most water and palindrome checks.</p><p>The second shape is reader and writer moving in the same direction: the reader visits every item and the writer marks where the next kept item goes, filtering or de-duplicating in place with O(1) extra memory. The third walks two sorted lists side by side to merge or intersect them. In every case, be able to say why a move never skips the answer.</p>`,
gl:[["two pointers","Two indexes moving through the data so each item is visited a constant number of times."],["opposite ends","Pointers starting at both ends and moving toward each other, usually on sorted data."],["reader / writer","Same-direction pointers: one reads every item, one writes the kept items in place."],["3Sum","Find triples with a given sum: sort, fix one value, two-pointer scan the rest."],["skip duplicates","Move past repeated values so the same combination isn't reported twice."],["Dutch national flag","Three-pointer partition that sorts 0s, 1s and 2s in one pass."]],
exr:"xb15",
vbest:{y:"syTs9_w-pwA",t:"2 Pointers Algorithm - DSA Course in Python Lecture 12",c:"Greg Hogg",m:"8:18"},
vmore:[["Sliding Window Algorithm - DSA Course in Python Lecture 13 (video)","https://www.youtube.com/watch?v=GaXwHThEgGk","the next lecture, where two pointers become a window"]]});

MORE({id:"dsa.window",
hook:{s:`<p>A fitness app shows each user their best 7-day step total of the year. The first version adds up every 7-day stretch from scratch. That's fine for one user, but for a million users the nightly job takes hours. The fix changes one line: when the window moves a day, add the day that came in and subtract the day that fell out.</p>`,
 q:`How do you update a window's total in O(1) instead of re-adding it, and what if the window's size isn't fixed?`,
 a:`the sliding window: fixed windows that add one item and drop one, variable windows that grow on the right and shrink from the left while a rule is broken, and how to tell when the technique applies.`},
mcq:[["Which of these is a sliding-window problem?",["Longest substring with at most 2 distinct characters","Number of pairs with sum k in an unsorted list","Longest increasing subsequence, where items may be skipped"],0,"A contiguous range, a \"longest\" goal, and a rule you can check as the range grows: the classic window signal. Pairs and subsequences don't form one contiguous range, so there is no window to slide."],
 ["A variable window has just become invalid. Why shrink with <code>while</code> rather than <code>if</code>?",["The window is emptied first, before it grows again","Removing one item may not make the window valid again","An <code>if</code> could remove more items than needed"],1,"One new item can require several removals (for example a big number pushing the sum far over the limit). The while version is always right."],
 ["Shortest subarray with sum ≥ t, but the list contains negative numbers. Does \"grow right, shrink left while the sum is big enough\" still work?",["Yes: the sum is still updated correctly at each step","No: dropping a negative number makes the sum bigger","No: the running sum is wrong once it drops below zero"],1,"The window technique needs \"a bigger window is never worse\" (or never better). Negative numbers break that: the sum can be too small although a shorter window, without the negative number, would reach t. The running sum itself stays correct. Use prefix sums (with a monotonic deque for this problem)."],
 ["In a variable window, <code>left</code> and <code>right</code> only ever move forward. The total work is…",["O(n·k): each step reads all k items in the window","O(n²): the inner loop can run n times for each item","O(n): each item enters and leaves at most once"],2,"The inner while loop looks nested, but across the whole run <code>left</code> moves at most n times."],
 {k:"out",q:"What does this print?",code:R`a = [2, 1, 5, 1, 3, 2]
k = 3
s = sum(a[:k])
sums = [s]
for i in range(k, len(a)):
    s += a[i] - a[i - k]
    sums.append(s)
print(sums)`,a:"[8, 7, 9, 6]",why:"Start with 2+1+5 = 8, then each step adds the new item and subtracts the one k places back: 8+1−2, 7+3−1, 9+2−5."},
 {k:"out",q:"What does this print?",code:R`s = "abcabcbb"
last, left, best = {}, 0, 0
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    best = max(best, right - left + 1)
print(best, left)`,a:"3 7",why:"The longest run without repeats is 3 (\"abc\"). At the end, the last two characters are both 'b', so left jumps past the earlier one to index 7."},
 {k:"val",q:"How many times does the inner <code>while</code> body run in total?",code:R`a = [2, 3, 1, 2, 4, 3]
t, left, total, shrinks = 7, 0, 0, 0
for right in range(len(a)):
    total += a[right]
    while total >= t:
        total -= a[left]
        left += 1
        shrinks += 1`,a:"5",ev:"shrinks",why:"Shrinks happen after adding the 2 at index 3 (once), the 4 (twice) and the final 3 (twice). Five in all, never more than n, which is why the window is O(n)."},
 {k:"pick",q:"This should return the longest run of 1s if you may flip at most k zeros. Which line has the bug?",code:R`def longest(nums, k):
    left = zeros = best = 0
    for right, x in enumerate(nums):
        if x == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left)
    return best`,o:["line 4","line 6","line 9","line 10"],a:3,why:"The window <code>[left, right]</code> holds <code>right - left + 1</code> items. Without the <code>+ 1</code> every answer is one short."}],
sum:`<p>A sliding window answers questions about contiguous ranges (subarrays, substrings) by keeping the range's state and updating it as the edges move, instead of recomputing it. A fixed window of size k adds the item entering and removes the item leaving: O(n) instead of O(n·k).</p><p>A variable window grows its right edge every step; when the window breaks the rule (too many distinct letters, sum too large), it shrinks from the left until the rule holds again, and the answer is recorded at the right moment (after shrinking for "longest", inside the shrink loop for "shortest"). The state is a sum, a count dict, or a deque for the maximum. It works when validity is monotonic; with negative numbers and sum targets, switch to prefix sums.</p>`,
gl:[["window","A contiguous range [left, right] of a list or string."],["fixed window","A window of constant size k that slides one step at a time."],["variable window","A window whose right edge grows and whose left edge shrinks to keep a rule true."],["window state","What you track about the window: a sum, letter counts, a set, a deque."],["monotonic condition","If a window is invalid, every bigger window containing it is too; required for shrinking to be safe."],["at most k trick","Count windows with exactly k using atMost(k) − atMost(k − 1)."]],
exr:"xb16",
vbest:{y:"GaXwHThEgGk",t:"Sliding Window Algorithm - Variable Length + Fixed Length - DSA Course in Python Lecture 13",c:"Greg Hogg",m:"20:31"},
vmore:[["2 Pointers Algorithm - DSA Course in Python Lecture 12 (video)","https://www.youtube.com/watch?v=syTs9_w-pwA","the lecture just before, on the two-pointer moves windows build on"]]});
MORE({id:"dsa.prefix",
hook:{s:`<p>A sales dashboard lets people drag over any date range (Monday to Thursday, March to May) and shows the total. A page load asks for 10,000 ranges over three years of daily numbers, and adding each range from scratch means millions of additions. Store one list of running totals instead, and every range becomes a single subtraction.</p>`,
 q:`How can the sum of any range be answered in O(1), even when the numbers can be negative?`,
 a:`prefix sums: one O(n) pass of running totals, range sums by subtraction, the prefix-plus-dict trick for counting subarrays with a given sum, and difference arrays for many range updates.`},
mcq:[["<code>a = [3, 1, 4, 1]</code> and <code>pre = [0, 3, 4, 8, 9]</code>. Which expression is the sum of <code>a[1..3]</code> (both ends included)?",["<code>pre[3] - pre[1]</code>","<code>pre[4] - pre[1]</code>","<code>pre[4] - pre[0]</code>","<code>pre[3] - pre[0]</code>"],1,"<code>pre[i]</code> is the sum of the first i items, so a[1..3] = pre[4] − pre[1] = 9 − 3 = 6 (1 + 4 + 1)."],
 ["Why does the prefix list start with 0 (and the counting dict with <code>{0: 1}</code>)?",["So that ranges starting at index 0 need no special case","So that negative numbers can't push the total below zero","So that it has as many entries as the list of numbers"],0,"Without the leading 0, the sum of a[0..j] would need a special case. In the counting version, <code>{0: 1}</code> counts subarrays that start at the very beginning."],
 ["Count the subarrays whose sum is exactly k; the numbers may be negative. Which technique fits?",["A sliding window that shrinks when the sum is above k","Prefix sums with a dict that counts the earlier totals","Sorting, then two pointers moving in from both ends"],1,"A subarray ending here sums to k exactly when an earlier prefix equals <code>run - k</code>. Negative numbers break sliding windows but not this, and sorting would tear the subarrays apart."],
 ["You must add v to every item in a range [l, r], for 100,000 different ranges, then read the final list. What is fast?",["Walk through each range and add v to its items","Write two marks per range, then make one prefix pass","Build the prefix sums once, then correct them after each range"],1,"This is a difference array: <code>diff[l] += v</code> and <code>diff[r + 1] -= v</code> for each range, two O(1) writes. One prefix pass at the end turns the differences back into values: O(n + q) for q ranges, instead of O(n·q)."],
 {k:"out",q:"What does this print?",code:R`a = [2, -1, 3, 4]
pre = [0]
for x in a:
    pre.append(pre[-1] + x)
print(pre, pre[4] - pre[1])`,a:"[0, 2, 1, 4, 8] 6",why:"Each prefix value adds one more item. <code>pre[4] - pre[1]</code> is the sum of a[1..3]: −1 + 3 + 4 = 6."},
 {k:"out",q:"What does this print?",code:R`nums = [1, 2, 3, -3, 3]
k = 3
seen, run, count = {0: 1}, 0, 0
for x in nums:
    run += x
    count += seen.get(run - k, 0)
    seen[run] = seen.get(run, 0) + 1
print(count)`,a:"5",why:"The running sums are 1, 3, 6, 3, 6. Each time, count the earlier running sums equal to run − 3: 0, 1, 1, 1 and 2 of them. The five subarrays are [1, 2], the first [3], [1, 2, 3, −3], [3, −3, 3] and the last [3]."},
 {k:"val",q:"What is <code>arr</code> at the end?",code:R`n = 6
diff = [0] * (n + 1)
for l, r, v in [(0, 2, 5), (1, 4, 2), (3, 5, 1)]:
    diff[l] += v
    diff[r + 1] -= v
arr, run = [], 0
for i in range(n):
    run += diff[i]
    arr.append(run)`,a:"[5, 7, 7, 3, 3, 1]",ev:"arr",why:"Each update marks where its +v starts and where it stops. The running sum of the marks gives every position's total: 5, 5+2, 5+2, 2+1, 2+1, 1."},
 {k:"pick",q:"This should return the sum of <code>a[i..j]</code> with both ends included. Which line has the bug?",code:R`def range_sum(a, i, j):
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    return pre[j] - pre[i]`,o:["line 2","line 4","line 5"],a:2,why:"<code>pre[j]</code> covers only a[0..j−1], so the last item is missing. It should be <code>pre[j + 1] - pre[i]</code>. (In real use, build <code>pre</code> once and reuse it for every query.)"}],
sum:`<p>A prefix sum list stores running totals: <code>pre[0] = 0</code> and <code>pre[i]</code> is the sum of the first i items. After one O(n) pass, the sum of any range a[i..j] is <code>pre[j + 1] - pre[i]</code>, which is O(1) and works with negative numbers. The same idea extends to 2-D grids (rectangle sums by inclusion–exclusion), prefix counts and prefix XOR.</p><p>The most important combination is prefix sums plus a dict: a subarray ending at the current position sums to k exactly when some earlier running sum equals <code>run - k</code>, so counting earlier running sums answers "how many subarrays sum to k?" in one pass (seed the dict with <code>{0: 1}</code>). Reversed, the idea becomes a difference array: many range updates as two marks each, then one prefix pass.</p>`,
gl:[["prefix sum","The running total of the first i items; pre[0] = 0."],["range sum","The sum of a[i..j], computed as pre[j + 1] − pre[i]."],["running sum","The total so far while walking the list once."],["seed {0: 1}","Counts the empty prefix so subarrays starting at index 0 are found."],["difference array","Stores where values change; a prefix pass turns it back into values, making range updates O(1)."],["2-D prefix sum","Rectangle sums from four corner lookups (inclusion–exclusion)."]],
exr:"xb17",
vbest:{y:"PhgtNY_-CiY",t:"Prefix Sums - Problems, Code in C++ & Python",c:"Errichto Algorithms",m:"20:51"},
vmore:[["Sparse Table & RMQ (Range Minimum Query) (video)","https://www.youtube.com/watch?v=0jWeUdxrGm4","the same teacher on fast range queries when you need a minimum instead of a sum"]]});

MORE({id:"dsa.stack",
hook:{s:`<p>A text editor's Undo has to reverse the most recent change first, then the one before it. A code editor underlines the bracket that doesn't match in <code>if (x[0] == {a: 1)]</code>. And when a function calls another function, Python must come back to exactly where it left off.</p>`,
 q:`What single structure handles "the most recent unfinished thing first" in all three cases?`,
 a:`the stack: last in, first out, with O(1) push and pop on a Python list, and the patterns built on it: matching brackets, evaluating expressions, decoding nested text, and stacks that also remember the running minimum.`},
mcq:[["Which list operations give O(1) stack push and pop?",["<code>append</code> and <code>pop()</code>","<code>insert(0, x)</code> and <code>pop(0)</code>","<code>append</code> and <code>pop(0)</code>"],0,"The end of a list is the cheap end. Working at the front shifts every item, which is O(n)."],
 ["Checking brackets in <code>\"(]\"</code>: when does the checker report the error?",["At the end, because the stack isn't empty","At <code>]</code>, because the top of the stack is <code>(</code>","At <code>(</code>, because the string has no <code>)</code> for it"],1,"A closer must match the most recent unclosed opener, which is the top of the stack. The mismatch is found at the closer."],
 ["A min stack returns the current minimum in O(1). What does each entry store?",["The value alone, while one variable keeps the minimum","The value and the minimum at the time of the push","The value and its place in the sorted order"],1,"When you pop, the entry below still knows the minimum of everything up to it, so nothing has to be recomputed. A single variable is out of date as soon as the minimum itself is popped."],
 ["Why can deep recursion raise <code>RecursionError</code> while the same algorithm with an explicit stack doesn't?",["The call stack has a depth limit, but a list can grow","Each recursive call copies its data, but a list doesn't","The explicit stack needs fewer steps to finish"],0,"Every call takes a frame on Python's call stack, which is limited to about 1,000 calls by default. A list can grow until memory runs out. Any recursion can be rewritten with an explicit stack."],
 {k:"out",q:"What does this print?",code:R`stack = []
for op in ["push 1", "push 2", "pop", "push 3", "push 4", "pop"]:
    if op == "pop":
        stack.pop()
    else:
        stack.append(int(op.split()[1]))
print(stack, stack[-1])`,a:"[1, 3] 3",why:"Each pop removes the most recent push: 2 goes, then 4 goes. The top is the last item, 3."},
 {k:"out",q:"What does this print?",code:R`stack = []
for tok in "3 4 + 2 * 7 -".split():
    if tok in "+-*":
        b, a = stack.pop(), stack.pop()
        stack.append(a + b if tok == "+" else a - b if tok == "-" else a * b)
    else:
        stack.append(int(tok))
print(stack)`,a:"[7]",why:"Reverse Polish notation: (3 + 4) = 7, then 7 × 2 = 14, then 14 − 7 = 7. The right operand is popped first."},
 {k:"val",q:"What is the largest size the stack reaches?",code:R`s = "(()(()))"
stack, deepest = [], 0
for ch in s:
    if ch == "(":
        stack.append(ch)
        deepest = max(deepest, len(stack))
    else:
        stack.pop()`,a:"3",ev:"deepest",why:"The stack's size is the current nesting depth. The innermost pair in <code>(()(()))</code> sits three levels deep."},
 {k:"pick",q:"<code>#</code> means backspace. Which call makes this function crash?",code:R`def typed(s):
    out = []
    for ch in s:
        if ch == "#":
            out.pop()
        else:
            out.append(ch)
    return "".join(out)`,o:["<code>typed('ab#')</code>","<code>typed('#a')</code>","<code>typed('abc')</code>","<code>typed('a#b#')</code>"],a:1,why:"A backspace on empty text pops an empty list, which raises <code>IndexError</code>. Guard it: <code>if out: out.pop()</code>."}],
sum:`<p>A stack is last in, first out: you only touch the top. A Python list is a perfect stack (<code>append</code> and <code>pop()</code> are O(1)). Use one whenever the most recent unfinished thing must be handled first: undo, matching brackets, evaluating postfix expressions, simplifying paths, decoding nested strings like <code>3[a2[c]]</code>, and depth-first search.</p><p>Two habits make stack code correct: check that the stack isn't empty before popping or peeking, and check at the end whether anything is left unclosed. When you need extra answers in O(1), store them with each entry, like the minimum so far in a min stack. Recursion uses the call stack in the same way, so it can always be rewritten with an explicit one.</p>`,
gl:[["stack","A last-in, first-out collection: push and pop at the top."],["LIFO","Last in, first out."],["top / peek","The most recently pushed item, <code>stack[-1]</code>."],["call stack","The stack of active function calls that Python keeps for you."],["Reverse Polish notation","Postfix notation (3 4 +) that a stack evaluates in one pass."],["min stack","A stack whose entries also store the minimum so far, so the minimum is O(1)."]],
exr:"xb18",
vbest:{y:"A3ZUpyrnCbM",t:"Introduction to Stacks and Queues (Data Structures & Algorithms #12)",c:"CS Dojo",m:"16:30"},
vmore:[["CS Dojo: the data structures and algorithms series","https://www.youtube.com/@CSDojo","the neighbouring videos in the same beginner series"]]});

MORE({id:"dsa.monostack",
hook:{s:`<p>A weather app shows, for each day, how many days you'll wait for a warmer one. Looking ahead from every day is fine for a 30-day forecast, but the same feature on ten years of hourly sensor readings (about 87,600 of them) can take billions of comparisons.</p>`,
 q:`How can every day find its next warmer day in a single pass?`,
 a:`the monotonic stack: keep the items still waiting in sorted order, and when a new item breaks that order, every item it pops has just found its answer. The same idea finds spans and the largest rectangle in a histogram.`},
mcq:[["For \"next greater element\", the stack holds items that…",["are still waiting for a bigger item","are the biggest items seen so far","have already found their bigger item"],0,"A new item pops every smaller item (they've found their next greater) and then waits itself. So what's left is decreasing from bottom to top."],
 ["Why is a monotonic-stack pass O(n) despite the inner <code>while</code> loop?",["Each index is pushed once and popped at most once","The while loop runs at most once per item","Stack operations are free"],0,"Count the pops over the whole run: never more than n. So the total work is O(n)."],
 ["Daily temperatures asks how many days to wait. What should the stack store?",["The temperatures of the waiting days","The indexes of the waiting days","The waiting time of each day so far"],1,"An index gives you both: the temperature (<code>temps[j]</code>) and the wait (<code>i - j</code>). Storing only temperatures loses the position, and stored waiting times would all have to be updated every day."],
 ["Largest rectangle in a histogram: a bar is popped because a lower bar arrives at index i. Where does the popped bar's rectangle end?",["Just before the lower bar, at i − 1","At index i, together with the lower bar","At the popped bar's own index"],0,"The rectangle at that height extends right until a lower bar, and left back to the bar below it on the stack."],
 {k:"out",q:"What does this print?",code:R`a = [2, 1, 3, 2, 4]
out = [-1] * len(a)
stack = []
for i, x in enumerate(a):
    while stack and a[stack[-1]] < x:
        out[stack.pop()] = x
    stack.append(i)
print(out, stack)`,a:"[3, 3, 4, 4, -1] [4]",why:"3 answers both 2 and 1; 4 answers 3 and 2. Only the last item, 4 (at index 4), never finds anything bigger and stays on the stack."},
 {k:"out",q:"What does this print?",code:R`prices = [100, 80, 60, 70, 60, 75, 85]
stack, spans = [], []
for i, p in enumerate(prices):
    while stack and prices[stack[-1]] <= p:
        stack.pop()
    spans.append(i - stack[-1] if stack else i + 1)
    stack.append(i)
print(spans)`,a:"[1, 1, 1, 2, 1, 4, 6]",why:"The stock span: how many consecutive days up to today had a price ≤ today's. Popping the smaller earlier days leaves the previous higher day on top, so the span is the distance to it."},
 {k:"val",q:"How many pops happen in total?",code:R`a = [5, 4, 3, 2, 1, 6]
stack, pops = [], 0
for x in a:
    while stack and stack[-1] < x:
        stack.pop()
        pops += 1
    stack.append(x)`,a:"5",ev:"pops",why:"The first five values wait on a decreasing stack; 6 pops all five at once. Each item is popped at most once."},
 {k:"pick",q:"This should give each item's next <i>smaller</i> value to its right (−1 if none). Which line must change?",code:R`def next_smaller(a):
    out = [-1] * len(a)
    stack = []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            out[stack.pop()] = x
        stack.append(i)
    return out`,o:["line 2","line 4","line 5","line 6"],a:2,why:"An item finds its next smaller value when a new item is <i>smaller</i> than it, so the condition must be <code>a[stack[-1]] &gt; x</code>. As written, it computes next greater."}],
sum:`<p>A monotonic stack keeps its items in increasing or decreasing order. When a new item would break the order, the items it pops have just found their answer: the new item is their next greater (or next smaller) element. Each item is pushed and popped once, so a problem that looks O(n²) becomes O(n).</p><p>Store indexes rather than values when you need distances (daily temperatures, stock span) or widths. The same pop-time reasoning solves the largest rectangle in a histogram (a popped bar's rectangle runs from the bar below it on the stack to the current index), the maximal rectangle in a grid, and trapping rain water. Signal words: "next greater", "next smaller", "how many days until", "how far can it see".</p>`,
gl:[["monotonic stack","A stack kept in increasing or decreasing order by popping items that would break it."],["next greater element","The first later item that is bigger than this one."],["stock span","How many consecutive days up to today had a price at most today's."],["histogram","Bars of width 1; the classic problem asks for the largest rectangle inside them."],["sentinel","An extra item (like a final bar of height 0) that forces everything left on the stack to be processed."]],
exr:"xb19",
vbest:{y:"cTBiBSnjO3c",t:"Daily Temperatures - Monotonic Stack - Leetcode 739 - Python",c:"NeetCode",m:"11:52"},
vmore:[["Largest Rectangle in Histogram - Leetcode 84 (video)","https://www.youtube.com/watch?v=zx5Sw9130L0","the harder monotonic-stack classic, step by step"]]});

MORE({id:"dsa.queue",
hook:{s:`<p>A ticket site puts 10,000 people in a waiting room, first come, first served. The first version keeps them in a Python list and serves the next person with <code>list.pop(0)</code>. Every single call shifts all the others in the list, and with hundreds of thousands waiting the server falls behind. With <code>collections.deque</code> the length of the line no longer matters.</p>`,
 q:`Why is taking from the front of a list slow, and what structure is built for first in, first out?`,
 a:`queues and deques: O(1) at both ends with <code>deque</code>, FIFO order for breadth-first search and scheduling, sliding time windows for rate limiters and hit counters, and a queue built from two stacks.`},
mcq:[["Why is <code>list.pop(0)</code> O(n)?",["Every remaining item shifts one place to the left","Python walks along the list to find the first item","Python searches the list for the value 0"],0,"The 0 is an index, and a list is one block of memory, so the first item is found at once. But the gap it leaves has to be closed. <code>deque.popleft()</code> doesn't shift anything, so it's O(1)."],
 ["Which search explores with a queue?",["Breadth-first search","Depth-first search","Binary search"],0,"BFS takes the oldest discovered item first, so it explores in rings of distance 1, 2, 3… That's why it finds shortest paths in unweighted graphs."],
 ["A queue built from two stacks (inbox and outbox): when do items move from inbox to outbox?",["On each push, as soon as an item is in the inbox","When a pop or peek finds the outbox empty","On each pop or peek, even if the outbox isn't empty"],1,"Then the whole inbox moves over at once, which reverses it: the oldest item is now on top. Moving while the outbox still holds items would put newer ones on top of older ones. Each item moves at most once, so operations cost O(1) each on average (amortised)."],
 ["A rate limiter allows 100 requests per 60 seconds. What does its deque hold?",["The times of the recently allowed requests","The IDs of the clients that sent requests","A single counter that resets every minute"],0,"Before each decision, pop timestamps older than the window from the front; the deque's length is then the number of requests in the window. A counter that resets every minute could let through 200 requests around the reset."],
 {k:"out",q:"What does this print?",code:R`from collections import deque
q = deque([1, 2, 3])
q.append(4)
q.appendleft(0)
q.popleft()
q.pop()
print(list(q), len(q))`,a:"[1, 2, 3] 3",why:"0 is added at the front and removed by <code>popleft</code>; 4 is added at the back and removed by <code>pop</code>. A deque is O(1) at both ends."},
 {k:"out",q:"What does this print?",code:R`from collections import deque
q = deque("abcde")
q.rotate(2)
print("".join(q))
q.rotate(-3)
print(q[0])`,a:"deabc\nb",why:"<code>rotate(2)</code> moves the last two items to the front. <code>rotate(-3)</code> moves the first three (d, e, a) to the back, giving bcdea."},
 {k:"val",q:"How many timestamps are left in <code>q</code>?",code:R`from collections import deque
q = deque()
for t in [1, 5, 8, 12, 20, 21]:
    q.append(t)
    while q[0] <= t - 10:
        q.popleft()`,a:"3",ev:"len(q)",why:"This keeps the last 10 time units, (t − 10, t]. At t = 21 only 12, 20 and 21 are inside."},
 {k:"pick",q:"This should return the fewest steps from start to target, where a step is +1 or ×2. Which line breaks the \"fewest\" guarantee?",code:R`from collections import deque
def steps(start, target):
    q = deque([(start, 0)])
    seen = {start}
    while q:
        x, d = q.pop()
        if x == target:
            return d
        for nx in (x + 1, x * 2):
            if nx <= target and nx not in seen:
                seen.add(nx)
                q.append((nx, d + 1))`,o:["line 4","line 6","line 7","line 11"],a:1,why:"<code>q.pop()</code> takes the newest item, which turns BFS into DFS. BFS must take the oldest with <code>q.popleft()</code> so numbers are reached in order of distance."}],
sum:`<p>A queue is first in, first out: add at the back, remove from the front. In Python use <code>collections.deque</code>, whose <code>append</code>, <code>popleft</code>, <code>appendleft</code> and <code>pop</code> are all O(1); <code>list.pop(0)</code> is O(n). Queues drive breadth-first search, task scheduling, buffers between producers and consumers, and anything served in arrival order.</p><p>A very common practical shape is the time window: keep timestamps in a deque, drop the ones that have fallen out of the window from the front, and the length is the count (hit counters, rate limiters, moving averages). A deque can also hold a monotonic sequence for sliding-window maximum. A queue made of two stacks is amortised O(1), and a priority queue is a heap, not a FIFO.</p>`,
gl:[["queue","A first-in, first-out collection."],["FIFO","First in, first out."],["deque","A double-ended queue: O(1) add and remove at both ends (<code>collections.deque</code>)."],["BFS","Breadth-first search: explore with a queue, nearest first."],["amortised O(1)","Constant on average across many operations, like the two-stack queue."],["sliding time window","Only events in the last T time units count; old ones are popped from the front."],["circular buffer","A fixed-size array used as a queue with head and tail indexes that wrap around."]],
exr:"xb20",
vbest:{y:"okr-XE8yTO8",t:"Data structures: Array implementation of Queue",c:"mycodeschool",m:"14:59"},
vmore:[["Data structures: Linked List implementation of Queue (video)","https://www.youtube.com/watch?v=A5_XdiK4J8A","the same queue built on a linked list instead of a circular array"]]});

MORE({id:"dsa.ll",
hook:{s:`<p>A music player lets you drag a song from position 3,000 to "play next" instantly, without shifting the other 9,999 songs. Behind it is not one block of songs but songs that each point to the next. The same design powers browser history, LRU caches and the free-memory list inside an allocator.</p>`,
 q:`How can inserting in the middle be O(1), and what do you give up to get it?`,
 a:`linked lists: nodes and <code>next</code> pointers, O(1) insert and delete at a known node but O(n) to reach the i-th one, and the three core techniques: a dummy head, reversing pointers in place, and fast and slow pointers.`},
mcq:[["A singly linked list of n nodes; you hold a reference to node X. Which is O(1)?",["Inserting a new node right after X","Finding the 500th node","Finding the node just before X"],0,"Only X's <code>next</code> pointer changes. Reaching a position, or the previous node, means walking from the head: O(n)."],
 ["Why add a dummy node before the head?",["So that changes at the front need no special case","So that you can also walk the list from back to front","So that finding a node by its value takes fewer steps"],0,"Every real node then has a node before it. Return <code>dummy.next</code> at the end, which is the (possibly new) head."],
 ["A fast pointer moves 2 steps and a slow pointer 1 step. When fast reaches the end, slow is…",["at the middle","at the head","at the end too"],0,"Slow has covered half the distance. The same pair detects cycles: in a loop, fast eventually laps slow."],
 ["Reversing a list: what must happen before <code>cur.next = prev</code>?",["Save the rest: <code>nxt = cur.next</code>","Move <code>prev</code> forward: <code>prev = cur</code>","Move <code>cur</code> forward: <code>cur = cur.next</code>"],0,"Once you flip <code>cur.next</code>, the only link to the rest of the list is gone unless you saved it. <code>prev</code> and <code>cur</code> move forward after the flip, not before."],
 {k:"out",q:"What does this print?",code:R`class Node:
    def __init__(self, val, nxt=None):
        self.val, self.next = val, nxt

head = Node(1, Node(2, Node(3)))
head.next = Node(9, head.next)
vals, cur = [], head
while cur:
    vals.append(cur.val)
    cur = cur.next
print(vals)`,a:"[1, 9, 2, 3]",why:"The new node 9 points to the old second node (2), and the head now points to 9: an O(1) insert after the head."},
 {k:"out",q:"What does this print?",code:R`class Node:
    def __init__(self, val, nxt=None):
        self.val, self.next = val, nxt

prev, cur = None, Node(1, Node(2, Node(3)))
while cur:
    nxt = cur.next
    cur.next = prev
    prev, cur = cur, nxt
print(prev.val, prev.next.val, prev.next.next.next)`,a:"3 2 None",why:"After the loop <code>prev</code> is the new head: 3 → 2 → 1 → None. The old head (1) now points to None."},
 {k:"val",q:"What is <code>slow.val</code> at the end?",code:R`class Node:
    def __init__(self, val, nxt=None):
        self.val, self.next = val, nxt

head = None
for v in [6, 5, 4, 3, 2, 1]:
    head = Node(v, head)
slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next`,a:"4",ev:"slow.val",why:"The list is 1 → 2 → … → 6 (each new node goes in front). With an even length, this loop stops slow at the second middle, 4."},
 {k:"pick",q:"This should remove every node with value <code>val</code>. Which line has the bug? (Try removing 6 from 1 → 6 → 6 → 2.)",code:R`def remove(head, val):
    dummy = Node(0, head)
    cur = dummy
    while cur.next:
        if cur.next.val == val:
            cur.next = cur.next.next
        cur = cur.next
    return dummy.next`,o:["line 2","line 5","line 6","line 7"],a:3,why:"After deleting, <code>cur.next</code> is a new, unchecked node, so cur must not move. Line 7 belongs in an <code>else</code>; as written it skips the second 6 (and crashes when the last node is removed)."}],
sum:`<p>A linked list is a chain of nodes, each holding a value and a pointer to the next node (and the previous one in a doubly linked list). Inserting or deleting at a node you already hold is O(1), because only pointers change, but reaching the i-th node is O(n) and there's no random access. In Python you rarely need one for storage (lists and deques are better), but they're interview favourites and the basis of LRU caches.</p><p>Three techniques solve most problems. A dummy head removes the special case for the first node. In-place reversal walks with <code>prev</code>, <code>cur</code> and a saved <code>nxt</code>. Fast and slow pointers find the middle, detect cycles, and find the n-th node from the end. Draw the boxes and arrows, and change pointers in an order that never loses the rest of the list.</p>`,
gl:[["node","An object holding a value and a <code>next</code> pointer."],["head","The first node; the list is reached through it."],["dummy head","A placeholder node before the head that makes front insertions and deletions uniform."],["doubly linked list","Nodes point both to the next and to the previous node."],["fast and slow pointers","Two pointers moving at different speeds to find the middle or detect a cycle."],["cycle","A list whose last node points back into the list, so walking never ends."]],
exr:"xb21",
vbest:{y:"NobHlGUjV3g",t:"Introduction to linked list",c:"mycodeschool",m:"17:13"},
vmore:[["Reverse a linked list - Iterative method (video)","https://www.youtube.com/watch?v=sYcOK51hl-A","the pointer-by-pointer reversal, drawn out"],["Data structures: Introduction to Doubly Linked List (video)","https://www.youtube.com/watch?v=JdQeNxWCguQ","nodes with both next and previous pointers"]]});
MORE({id:"dsa.recursion",
hook:{s:`<p>A disk-usage tool must add up the size of every file in a folder. But folders contain folders, which contain more folders, and nobody knows how deep it goes. A loop over "the files" doesn't work, because there is no flat list to loop over.</p>`,
 q:`How do you write code for a structure that contains smaller copies of itself?`,
 a:`recursion: a base case, a step that makes the problem smaller, trusting the recursive call, divide and conquer (fast power, merge sort), reading the cost from the recursion tree, and Python's depth limit.`},
mcq:[["What does every correct recursive function need?",["A base case, and calls on smaller inputs that reach it","A base case, and a variable that counts the depth","Two recursive calls, one for each half of the input"],0,"Without a base case, or without getting smaller, the calls never stop and Python raises <code>RecursionError</code>."],
 ["Fast power computes <code>half = power(x, n // 2)</code> once and squares it. About how many calls for n = 1,000,000?",["About 20 (log₂ n)","About 1,000","About 1,000,000"],0,"Each call halves n, so the depth is about log₂ n. Calling <code>power(x, n // 2)</code> twice instead of once would bring back O(n) calls."],
 ["Plain recursive <code>fib(n) = fib(n - 1) + fib(n - 2)</code> is very slow because…",["it solves the same subproblems over and over","the calls go about 2ⁿ levels deep before they return","each call copies the results of all earlier calls"],0,"fib(30) makes over a million calls, although the recursion is only about 30 levels deep and there are just 31 distinct subproblems. Caching each answer (memoisation) is the step from recursion to dynamic programming."],
 ["Merge sort's recursion tree has about log n levels, and each level does O(n) merging work in total. The total is…",["O(n + log n)","O(n log n)","O(n²)"],1,"Work per level × number of levels. Drawing the recursion tree is the quickest way to find a recursive algorithm's cost."],
 {k:"out",q:"What does this print?",code:R`def count_down(n):
    if n == 0:
        return ["go"]
    return [n] + count_down(n - 1)

print(count_down(3))`,a:"[3, 2, 1, 'go']",why:"Each call adds its own number in front of the answer for n − 1; the base case supplies the end of the list."},
 {k:"out",q:"What does this print?",code:R`def depth(x):
    if not isinstance(x, list):
        return 0
    return 1 + max([depth(y) for y in x], default=0)

print(depth([1, [2, [3]], []]), depth(5))`,a:"3 0",why:"A non-list has depth 0, and a list is one deeper than its deepest item. <code>[2, [3]]</code> has depth 2, so the outer list has depth 3."},
 {k:"val",q:"How many times is <code>f</code> called in total, counting the first call?",code:R`calls = 0
def f(n):
    global calls
    calls += 1
    if n <= 1:
        return n
    return f(n - 1) + f(n - 2)

f(5)`,a:"15",ev:"calls",why:"calls(n) = 1 + calls(n − 1) + calls(n − 2) with calls(0) = calls(1) = 1, giving 3, 5, 9, 15. That growth is why memoisation matters."},
 {k:"pick",q:"Which call makes this function crash?",code:R`def total(items):
    if len(items) == 1:
        return items[0]
    return items[0] + total(items[1:])`,o:["<code>total([5])</code>","<code>total([1, 2, 3])</code>","<code>total([])</code>","<code>total([0, 0])</code>"],a:2,why:"An empty list never reaches the base case and <code>items[0]</code> raises IndexError. The safer base case is the empty list: <code>if not items: return 0</code>."}],
sum:`<p>A recursive function solves a problem by calling itself on smaller versions of it. Write it in three steps: say in one sentence what the function returns, handle the smallest case directly (the base case), and build the answer from the answer to a smaller input, trusting that the recursive call works. Recursion fits anything defined in terms of itself: nested lists, folders, trees, expressions.</p><p>Divide and conquer splits the input (usually in half), solves the parts and combines them: fast power, merge sort, quicksort, binary search. Draw the recursion tree to find the cost (work per level × levels). If the tree repeats the same subproblems, memoise them, which is dynamic programming. Each call uses a stack frame, so depth is memory, and Python stops at about 1,000 levels by default.</p>`,
gl:[["recursion","A function that solves a problem by calling itself on smaller inputs."],["base case","The input small enough to answer directly, where the recursion stops."],["recursion tree","A drawing of all the calls; its size and depth give the time and memory cost."],["divide and conquer","Split the problem into parts, solve them recursively, combine the results."],["memoisation","Caching each subproblem's answer so it is computed only once."],["recursion limit","Python's cap on call depth (about 1,000 by default); deeper recursion raises RecursionError."]],
exr:"xb22",
vbest:{y:"ngCos392W4w",t:"5 Simple Steps for Solving Any Recursive Problem",c:"Reducible",m:"21:03"},
vmore:[["5 Simple Steps for Solving Dynamic Programming Problems (video)","https://www.youtube.com/watch?v=aPQY__2H3tE","the follow-up: what to do when the recursion repeats subproblems"]]});

MORE({id:"dsa.sort",
hook:{s:`<p>An online shop re-sorts 2 million products by price whenever a shopper changes a filter. A homemade bubble sort took 40 minutes in testing; Python's built-in sort does it in under a second. Then the shop sorts by rating as well, and products with the same rating must stay in price order.</p>`,
 q:`What makes some sorts O(n log n) and others O(n²), and what does "stable" buy you?`,
 a:`the main sorting algorithms (insertion, merge, quick, counting), their costs and stability, the Ω(n log n) limit for comparison sorts, and how to sort by custom keys in Python.`},
mcq:[["Which sort is O(n log n) in the worst case <i>and</i> stable?",["Quicksort","Merge sort","Selection sort"],1,"Merge sort always splits in half and merges with <code>&lt;=</code>, keeping equal items in order. Quicksort can hit O(n²) and isn't stable in its usual in-place form."],
 ["What does a stable sort guarantee?",["Items that compare equal keep their original relative order","Items are sorted inside the list, without extra memory","The time is the same, whatever the order of the input"],0,"Stability lets you sort by several keys in passes: sort by the secondary key first, then by the primary key. Python's <code>sorted</code> is stable. Sorting without extra memory has a different name: in place."],
 ["When is insertion sort a good choice?",["For small or nearly sorted lists","For large lists in random order","For lists sorted in reverse order"],0,"Each item only slides past the bigger items before it, so the work is about n plus the number of out-of-order pairs. A reversed list has the most of those. Real sorts (like Python's Timsort) use insertion sort for short runs."],
 ["Quicksort's worst case is O(n²). When does it happen?",["When each pivot is the smallest or largest item in its part","When each pivot splits the list into two equal halves","When each pivot is picked at random from the list"],0,"Such pivots split n items into 0 and n − 1, for example when you always pick the first item of a list that is already sorted. Equal halves are the best case, and a random pivot makes the worst case very unlikely."],
 {k:"out",q:"What does this print?",code:R`people = [("ann", 31), ("bo", 25), ("cy", 31), ("di", 25)]
by_age = sorted(people, key=lambda p: p[1])
print([name for name, age in by_age])
print(sorted(people, key=lambda p: (-p[1], p[0]))[0])`,a:"['bo', 'di', 'ann', 'cy']\n('ann', 31)",why:"Sorting by age keeps equal ages in their original order (stable). The tuple key sorts by age descending (negated), then name ascending."},
 {k:"out",q:"What does this print?",code:R`def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]

print(merge([1, 4, 9], [2, 3, 10, 11]))`,a:"[1, 2, 3, 4, 9, 10, 11]",why:"The merge step takes the smaller front item each time; when <code>a</code> runs out, the rest of <code>b</code> is appended as it is."},
 {k:"val",q:"Insertion sort on a reversed list: how many shifts happen?",code:R`a = [4, 3, 2, 1]
shifts = 0
for i in range(1, len(a)):
    key, j = a[i], i - 1
    while j >= 0 and a[j] > key:
        a[j + 1] = a[j]
        j -= 1
        shifts += 1
    a[j + 1] = key`,a:"6",ev:"shifts",why:"Every pair is out of order: 1 + 2 + 3 = 6 shifts, n(n − 1)/2 in general. That's insertion sort's O(n²) worst case."},
 {k:"pick",q:"Counting sort for values in 0..k − 1. Which line has the bug?",code:R`def counting_sort(a, k):
    count = [0] * k
    for x in a:
        count[x] += 1
    out = []
    for v in range(k):
        out.extend([v] * count[x])
    return out`,o:["line 2","line 4","line 7"],a:2,why:"Line 7 uses <code>x</code> (left over from the first loop) instead of <code>v</code>. It should be <code>[v] * count[v]</code>."}],
sum:`<p>Comparison sorts can't beat Ω(n log n) in the worst case. Merge sort reaches it always (stable, O(n) extra memory); quicksort is O(n log n) on average and in place but O(n²) with bad pivots; heapsort is O(n log n) in place but not stable. Insertion sort is O(n²) but excellent on small or nearly sorted input. When values are small integers, counting or bucket sort skips comparisons and runs in O(n + k).</p><p>In Python you almost always call <code>sorted</code> or <code>list.sort</code> (Timsort: stable, O(n log n), fast on partly sorted data) with a <code>key</code>: tuples sort by several fields, and negating a number reverses its order. Know merge sort and quicksort well enough to write them, because sorting is often the first step that unlocks two pointers, greedy choices or interval merging.</p>`,
gl:[["stable sort","Equal items keep their original order."],["in place","Sorts using O(1) extra memory (apart from recursion)."],["merge sort","Split in half, sort each half, merge: O(n log n), stable."],["quicksort","Partition around a pivot and sort the parts: O(n log n) on average, O(n²) worst."],["insertion sort","Slide each item left into place: O(n²), fast on nearly sorted data."],["counting sort","Count each small integer value, then write them out: O(n + k)."],["sort key","A function giving the value to compare, e.g. <code>key=lambda p: (-p.score, p.name)</code>."]],
exr:"xb23",
vbest:{y:"Kg4bqzAqRBM",t:"Lecture 3: Insertion Sort, Merge Sort",c:"MIT OpenCourseWare",m:"51:20"},
vmore:[["3. Sets and Sorting (MIT 6.006 Spring 2020, video)","https://www.youtube.com/watch?v=oS9aPzUNG-s","the newer lecture: sorting as a building block for sets"],["6.006 Spring 2020 lecture notes","https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/","the written notes for every lecture"]]});

MORE({id:"dsa.bsearch",
hook:{s:`<p>A phone holds 2,000 contacts in alphabetical order. Scrolling from the top to "Nguyen" takes ages; opening the middle, seeing "Lee", and jumping into the second half finds it in about 11 looks. The same halving answers questions that aren't about lists at all, like "what's the smallest truck that can ship these parcels in 5 days?"</p>`,
 q:`How do you halve the search space without off-by-one bugs, and when can you binary search an answer instead of a list?`,
 a:`binary search with one reliable template (the first position where a condition becomes true), Python's <code>bisect</code>, rotated arrays, and binary search on the answer when a yes/no check is monotonic.`},
mcq:[["At most how many comparisons does binary search need on a sorted list of 1,000,000 items?",["About 20","About 1,000","About 500,000"],0,"Each step halves the range: 2²⁰ is about a million, so about 20 steps."],
 ["Binary search on the answer (like the smallest ship capacity) requires…",["a check that switches from false to true once","an input list that is sorted in ascending order","a check that runs in constant time for any value"],0,"If capacity c works, every bigger capacity works too. That monotonic yes/no is what lets you discard half the candidates each step. The packages themselves don't have to be sorted, and the check may walk through all of them."],
 ["<code>bisect.bisect_left(a, x)</code> returns…",["the first index i with <code>a[i]</code> ≥ x","the index of x, or −1 if x isn't there","the last index i with <code>a[i]</code> ≤ x"],0,"That's where x would go, left of any equal items, even if x isn't in the list. <code>bisect_right</code> returns the first index with a[i] &gt; x, so their difference counts the copies of x."],
 ["In a rotated sorted list like [4, 5, 6, 7, 0, 1, 2], what is always true for any mid?",["At least one of the halves lo..mid and mid..hi is sorted","The half that contains the target is the sorted one","The left half is sorted, and the right half isn't"],0,"Check which half is sorted, see whether the target lies inside its range, and keep that half or the other."],
 {k:"out",q:"What does this print?",code:R`import bisect
a = [1, 3, 3, 3, 5, 8]
print(bisect.bisect_left(a, 3), bisect.bisect_right(a, 3), bisect.bisect_left(a, 4))`,a:"1 4 4",why:"The 3s occupy indexes 1–3, so left is 1 and right is 4. 4 isn't present; it would be inserted at index 4, before the 5."},
 {k:"out",q:"What does this print?",code:R`a = [2, 4, 4, 7, 9, 12]
lo, hi, steps = 0, len(a), 0
while lo < hi:
    mid = (lo + hi) // 2
    steps += 1
    if a[mid] < 7:
        lo = mid + 1
    else:
        hi = mid
print(lo, steps)`,a:"3 3",why:"The first index with a[i] ≥ 7 is 3. mid = 3 (keep left), then mid = 1 and mid = 2 (both too small, move right): three steps."},
 {k:"val",q:"What is <code>lo</code> at the end? (Each hour you eat up to k bananas from one pile.)",code:R`piles = [3, 6, 7, 11]
h = 8
lo, hi = 1, max(piles)
while lo < hi:
    k = (lo + hi) // 2
    hours = sum((p + k - 1) // k for p in piles)
    if hours <= h:
        hi = k
    else:
        lo = k + 1`,a:"4",ev:"lo",why:"At speed 4 the piles take 1 + 2 + 2 + 3 = 8 hours; at speed 3 they take 10. The search finds the smallest speed whose check passes."},
 {k:"pick",q:"Which line can make this loop run forever?",code:R`def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid
    return lo`,o:["line 3","line 5","line 7"],a:2,why:"When hi = lo + 1, mid equals lo, and <code>lo = mid</code> changes nothing. Since mid is known to be false there, use <code>lo = mid + 1</code>."}],
sum:`<p>Binary search finds a target in sorted data by comparing with the middle and discarding half: O(log n). The safest way to write it is one template: keep a half-open range <code>[lo, hi)</code>, and find the first position where a yes/no condition becomes true (<code>if ok(mid): hi = mid else: lo = mid + 1</code>). Lower bound, upper bound, insert position and first/last occurrence are all this template with different conditions; <code>bisect</code> does the common ones.</p><p>The condition doesn't need a list. Whenever "does value v work?" is monotonic (false, false, …, true, true), you can binary search the smallest v that works: eating speed, ship capacity, the minimum largest sum. Rotated arrays, peaks and 2-D matrices are variations where you decide which half can still hold the answer. Watch for infinite loops (always shrink the range) and empty input.</p>`,
gl:[["binary search","Repeatedly compare with the middle and keep the half that can contain the answer: O(log n)."],["lower bound","The first index whose value is ≥ x (<code>bisect_left</code>)."],["upper bound","The first index whose value is &gt; x (<code>bisect_right</code>)."],["half-open range","[lo, hi): lo is included, hi is not; the loop runs while lo &lt; hi."],["monotonic condition","A yes/no check that switches from false to true once and stays true."],["binary search on the answer","Searching the range of possible answers with a check, instead of searching a list."]],
exr:"xb24",
vbest:{y:"GU7DpgHINWQ",t:"Binary Search tutorial (C++ and Python)",c:"Errichto Algorithms",m:"27:41"},
vmore:[["LeetCode Day 19 - Search in Rotated Sorted Array (video)","https://www.youtube.com/watch?v=84a8fQp5hJA","the same teacher on the rotated-array variation"]]});

MORE({id:"dsa.tree",
hook:{s:`<p>A company's org chart, a web page's HTML, a file system and a tournament bracket are all trees. "How long is the longest chain of managers?", "list everyone level by level" and "what's the longest path between two employees?" all have the same shape of answer.</p>`,
 q:`What is that shape, and when should you go deep first instead of level by level?`,
 a:`binary tree traversal: a recursive function that returns a fact about each subtree (height, sum, is it balanced?), preorder, inorder and postorder, breadth-first search level by level with a queue, and computing two things in one pass, like the diameter.`},
mcq:[["A tree has n nodes and height h. How much extra memory does a recursive DFS use?",["O(h), for the calls on the path to the current node","O(1), since recursion needs no extra list","O(n), since all the calls stay open until the end"],0,"Only the calls on the current root-to-node path are active. For a balanced tree h is about log n; for a line-shaped tree it's n."],
 ["You need the values level by level, top to bottom. Which traversal?",["Breadth-first search with a queue","Preorder traversal, starting at the root","Depth-first search with an explicit stack"],0,"The queue hands out the nodes in order of their distance from the root. Taking exactly <code>len(queue)</code> nodes each round separates the levels."],
 ["Why compute the diameter inside the height function?",["At each node, both child heights are known already","The diameter is the height of the tree, counted twice","The longest path passes through the root of the tree"],0,"The longest path that bends at a node is height(left) + height(right), and it doesn't have to bend at the root. The height recursion visits every node once, so one O(n) pass gives both: return the height and update the best path on the side. Calling height separately at every node can take O(n²)."],
 ["When does postorder visit a node?",["After both of its subtrees","Before its subtrees","Between its left and right subtrees"],0,"Postorder fits any question where a node needs its children's answers first: height, size, balance, deleting a tree."],
 {k:"out",q:"What does this print?",code:R`class T:
    def __init__(self, v, l=None, r=None):
        self.v, self.l, self.r = v, l, r

def walk(n, out):
    if n:
        out.append(n.v)
        walk(n.l, out)
        walk(n.r, out)
    return out

root = T(1, T(2, T(4), T(5)), T(3))
print(walk(root, []))`,a:"[1, 2, 4, 5, 3]",why:"This is preorder: the node first, then its whole left subtree, then its right subtree."},
 {k:"out",q:"What does this print?",code:R`from collections import deque
class T:
    def __init__(self, v, l=None, r=None):
        self.v, self.l, self.r = v, l, r
root = T(1, T(2, T(4)), T(3, None, T(5)))
q, levels = deque([root]), []
while q:
    levels.append([n.v for n in q])
    for _ in range(len(q)):
        n = q.popleft()
        q.extend(c for c in (n.l, n.r) if c)
print(levels)`,a:"[[1], [2, 3], [4, 5]]",why:"At the start of each round the queue holds exactly one level. Processing that many nodes adds the next level's children."},
 {k:"val",q:"What is <code>height(root)</code>?",code:R`class T:
    def __init__(self, v, l=None, r=None):
        self.v, self.l, self.r = v, l, r

def height(n):
    if n is None:
        return 0
    return 1 + max(height(n.l), height(n.r))

root = T(1, T(2, T(3, T(4))), T(5))`,a:"4",ev:"height(root)",why:"The longest root-to-leaf path is 1 → 2 → 3 → 4, four nodes. Each node returns one more than its taller child."},
 {k:"pick",q:"This should say whether some root-to-<b>leaf</b> path sums to target. Which line is wrong? (Try a root 5 whose only child is a left child 3, with target 5.)",code:R`def has_path_sum(n, target):
    if n is None:
        return target == 0
    rest = target - n.v
    return has_path_sum(n.l, rest) or has_path_sum(n.r, rest)`,o:["line 2","line 3","line 4","line 5"],a:1,why:"The missing right child is treated as the end of a path, so 5 alone counts, although 5 isn't a leaf. Check at real leaves: <code>if not n.l and not n.r: return n.v == target</code>."}],
sum:`<p>Most binary tree problems are one recursive function: handle <code>None</code>, ask both children for their answer, and combine them (height = 1 + the larger child height; size = 1 + both sizes; balanced = both balanced and heights close). Preorder, inorder and postorder only differ in when you handle the node itself. DFS uses O(h) memory for the call stack.</p><p>Breadth-first search with a queue visits the tree level by level; take <code>len(queue)</code> nodes per round to separate levels (level sums, right side view, zigzag). When the answer isn't the value you return, such as the diameter or the maximum path sum, return one thing (the height) and update a best-so-far variable on the side, keeping the whole thing O(n).</p>`,
gl:[["binary tree","Each node has at most two children, left and right."],["leaf","A node with no children."],["height","The number of nodes on the longest path from a node down to a leaf."],["DFS","Depth-first search: go down one branch fully before the next (recursion or a stack)."],["BFS","Breadth-first search: visit level by level with a queue."],["preorder / inorder / postorder","Node before, between or after its subtrees."],["diameter","The longest path (in edges) between any two nodes."]],
exr:"xb25",
vbest:{y:"9RHO6jU--GU",t:"Binary tree traversal - breadth-first and depth-first strategies",c:"mycodeschool",m:"11:54"},
vmore:[["Binary tree traversal: Preorder, Inorder, Postorder (video)","https://www.youtube.com/watch?v=gm8DUJJhmY4","the three depth-first orders, with code"],["Binary tree: Level Order Traversal (video)","https://www.youtube.com/watch?v=86g8jAQug04","breadth-first traversal with a queue"]]});

MORE({id:"dsa.bst",
hook:{s:`<p>A game leaderboard holds a million scores. It must add new scores, check whether a score exists, and list scores in order, all quickly. A sorted Python list finds a score in O(log n), but inserting shifts up to a million items. A binary search tree does all three by walking a single path from the top.</p>`,
 q:`How does one ordering rule make search, insert and in-order listing fast, and what can make it slow?`,
 a:`the binary search tree rule, search and insert in O(h), inorder traversal giving sorted order, validating with bounds, and why balanced trees (AVL, red-black, B-trees) keep h small.`},
mcq:[["What does an inorder traversal of a BST produce?",["The values in sorted order","The values level by level","The values in insertion order"],0,"Left subtree (all smaller), then the node, then the right subtree (all larger), recursively: that's sorted order."],
 ["You insert 1, 2, 3, …, 1000 in that order into a plain BST. Searching now costs…",["O(n): the tree has become a line","O(log n): each step halves the tree","O(1): the values are in order"],0,"Every new value goes to the right of the last one. Self-balancing trees (AVL, red-black) rotate nodes to keep the height O(log n)."],
 ["Why isn't \"left child &lt; node &lt; right child at every node\" enough to validate a BST?",["A node can still be on the wrong side of an ancestor","A BST also needs two subtrees of similar height","The root has no parent, so its value isn't checked"],0,"Every node in the left subtree must be smaller than the node, not just its direct child. So pass (low, high) bounds down; they narrow as you go. Height doesn't matter here: an unbalanced BST is slow, but valid."],
 ["Lowest common ancestor of p and q in a BST: walking down from the root, when do you stop?",["When p and q aren't on the same side of the node","When both p and q are somewhere below the node","When the node is smaller than both p and q"],0,"While both are smaller go left, while both are bigger go right. The first node that lies between them, or is one of them, is the answer. The nodes above it have both values below them too, but they aren't the lowest. The walk costs O(h)."],
 {k:"out",q:"What does this print? (A node is a list [value, left, right].)",code:R`def insert(n, v):
    if n is None:
        return [v, None, None]
    side = 1 if v < n[0] else 2
    n[side] = insert(n[side], v)
    return n
def inorder(n):
    return inorder(n[1]) + [n[0]] + inorder(n[2]) if n else []
root = None
for v in [5, 3, 8, 1, 4, 9]:
    root = insert(root, v)
print(inorder(root), root[1][2][0])`,a:"[1, 3, 4, 5, 8, 9] 4",why:"Inorder gives the sorted values. 3 went left of 5, and 4 went left of 5 then right of 3, so the root's left child's right child is 4."},
 {k:"out",q:"What does this print?",code:R`tree = {8: (3, 10), 3: (1, 6), 10: (None, 14),
        1: (None, None), 6: (None, None), 14: (None, None)}
node, path = 8, []
while node is not None:
    path.append(node)
    if node == 6:
        break
    left, right = tree[node]
    node = left if 6 < node else right
print(path)`,a:"[8, 3, 6]",why:"6 is smaller than 8 (go left to 3) and bigger than 3 (go right to 6). A search touches one node per level, never the other branches."},
 {k:"val",q:"What does <code>height_after([1, 2, 3, 4, 5, 6, 7])</code> return? (The same values inserted as 4, 2, 6, 1, 3, 5, 7 give height 3.)",code:R`def height_after(values):
    def insert(n, v):
        if n is None:
            return [v, None, None]
        side = 1 if v < n[0] else 2
        n[side] = insert(n[side], v)
        return n
    def h(n):
        return 1 + max(h(n[1]), h(n[2])) if n else 0
    root = None
    for v in values:
        root = insert(root, v)
    return h(root)`,a:"7",ev:"height_after([1, 2, 3, 4, 5, 6, 7])",why:"Sorted input builds a line of 7 nodes, so every operation becomes O(n). The order of insertion decides the shape of a plain BST."},
 {k:"pick",q:"Which tree (given in level order) does this check wrongly accept as a BST?",code:R`def valid(n):
    if n is None:
        return True
    if n.left and n.left.val >= n.val:
        return False
    if n.right and n.right.val <= n.val:
        return False
    return valid(n.left) and valid(n.right)`,o:["<code>[5, 3, 8, 1, 4]</code>","<code>[5, 3, 8, 1, 6]</code>","<code>[5, 3, 8, 4, 6]</code>","<code>[5, 3, 4, 1, 2]</code>"],a:1,why:"In <code>[5, 3, 8, 1, 6]</code>, 6 is the right child of 3 (fine locally) but sits in 5's left subtree while being bigger than 5. Only bounds passed down from the ancestors catch it."}],
sum:`<p>A binary search tree keeps one rule at every node: everything in the left subtree is smaller, everything in the right subtree is larger. Search, insert and delete each walk one path, so they cost O(h). An inorder traversal visits the values in sorted order, which gives k-th smallest, range queries and "validate by checking that inorder is increasing".</p><p>The height decides everything: O(log n) for a balanced tree, O(n) for a line (inserting sorted data). Production systems use self-balancing trees (AVL, red-black) or B-trees (databases, file systems) to keep h small. In interviews, validate with (low, high) bounds passed down, use the ordering to skip whole subtrees (LCA, search), and remember that deleting a node with two children replaces it with its inorder successor.</p>`,
gl:[["BST property","Left subtree &lt; node &lt; right subtree, at every node."],["inorder successor","The next value in sorted order: the leftmost node of the right subtree."],["height h","The number of nodes on the longest path from the root down to a leaf; BST operations cost O(h)."],["balanced tree","A tree whose height stays O(log n), like an AVL or red-black tree."],["lowest common ancestor","The deepest node that has both given nodes in its subtree."],["B-tree","A wide, shallow balanced search tree used by databases and file systems."]],
exr:"xb26",
vbest:{y:"9Jry5-82I68",t:"Lecture 5: Binary Search Trees, BST Sort",c:"MIT OpenCourseWare",m:"52:40"},
vmore:[["Lecture 6: AVL Trees, AVL Sort (video)","https://www.youtube.com/watch?v=FNeL18KsWPc","the next lecture: keeping a BST balanced with rotations"],["6. Binary Trees, Part 1 (MIT 6.006 Spring 2020, video)","https://www.youtube.com/watch?v=76dhtgZt38A","the newer course's take on trees and traversal order"]]});
MORE({id:"dsa.heap",
hook:{s:`<p>An emergency room doesn't treat patients in arrival order: the most urgent case goes first, and new patients keep arriving. Re-sorting the waiting list on every arrival is wasteful, and scanning the whole list for the most urgent patient is O(n) each time. A heap hands over the most urgent patient in O(log n) per arrival or departure.</p>`,
 q:`How do you always get the smallest (or most urgent) item quickly while items keep arriving?`,
 a:`the binary heap and Python's <code>heapq</code>: push and pop in O(log n), heapify in O(n), size-k heaps for "top k", merging k sorted lists, and two heaps for a running median.`},
mcq:[["What does <code>heapq</code> guarantee about <code>h[0]</code>?",["It is the smallest item","It is the largest item","The whole list is sorted"],0,"A heap only guarantees that each parent is ≤ its children, so the root is the minimum. The rest of the list is not sorted."],
 ["You need the 10 largest of 10 million numbers arriving as a stream. Which approach fits best?",["A list of all the numbers that is sorted at the end","A min-heap of 10 items that drops its smallest","A max-heap of 10 items that drops its largest"],1,"Push each number, and pop the smallest when the heap grows past 10: the root is the smallest of the current top 10, the one to evict. That's O(n log 10) time and O(10) memory, while a full list needs room for all 10 million numbers. A max-heap that drops its largest would keep the 10 smallest."],
 ["Python's <code>heapq</code> is a min-heap. How do you get max-heap behaviour?",["Push the negated value <code>-x</code> instead of <code>x</code>","Pass <code>reverse=True</code> to <code>heappush</code>","Take items from the end of the list with <code>pop()</code>"],0,"Negating flips the order. Remember to negate again when you pop. With priorities, push tuples like <code>(-priority, item)</code>. The end of the list isn't the maximum: a heap only guarantees the item at index 0."],
 ["Running median of a stream: why two heaps?",["The middle values are then the tops of the two heaps","Each heap gets half of the work, so inserting is faster","One heap stores the values, the other one their counts"],0,"A max-heap holds the smaller half and a min-heap the larger half. Keep the halves balanced (sizes differ by at most 1); the median is one top or the average of both, in O(log n) per insert."],
 {k:"out",q:"What does this print?",code:R`import heapq
h = []
for x in [5, 1, 8, 3, 2]:
    heapq.heappush(h, x)
print(h[0], [heapq.heappop(h) for _ in range(3)], len(h))`,a:"1 [1, 2, 3] 2",why:"The root is the minimum. Each pop removes the current smallest, so three pops give 1, 2, 3 and leave two items."},
 {k:"out",q:"What does this print?",code:R`import heapq
h = []
for x in [4, 9, 1, 7, 3, 8]:
    heapq.heappush(h, x)
    if len(h) > 3:
        heapq.heappop(h)
print(sorted(h), h[0])`,a:"[7, 8, 9] 7",why:"A min-heap capped at 3 items keeps the 3 largest: whenever it overflows, the smallest is thrown out. Its root, 7, is the 3rd largest."},
 {k:"val",q:"What is <code>first</code>?",code:R`import heapq
tasks = [(2, "write"), (1, "fix"), (3, "read"), (1, "deploy")]
heapq.heapify(tasks)
first = heapq.heappop(tasks)[1]`,a:"deploy",ev:"first",why:"Tuples compare item by item: priority 1 is lowest, and between the two priority-1 tasks the strings decide (\"deploy\" &lt; \"fix\")."},
 {k:"val",q:"This is meant to smash the two <b>heaviest</b> stones each turn (the difference survives). What does <code>last_stone([2, 7, 4, 1, 8, 1])</code> actually return?",code:R`import heapq
def last_stone(stones):
    h = stones[:]
    heapq.heapify(h)
    while len(h) > 1:
        a = heapq.heappop(h)
        b = heapq.heappop(h)
        if a != b:
            heapq.heappush(h, abs(a - b))
    return h[0] if h else 0`,a:"3",ev:"last_stone([2, 7, 4, 1, 8, 1])",why:"<code>heapq</code> pops the smallest, so this smashes the two lightest stones and returns 3. Storing negated weights (a max-heap) gives the intended answer, 1."}],
sum:`<p>A binary heap is a complete binary tree stored in a list where every parent is ≤ its children, so the minimum is always at index 0. <code>heappush</code> and <code>heappop</code> are O(log n), peeking is O(1), and <code>heapify</code> turns a list into a heap in O(n). Python's <code>heapq</code> is a min-heap; negate values or use tuples like <code>(priority, tiebreak, item)</code> for other orders.</p><p>Reach for a heap when you repeatedly need the smallest or largest of a changing set: "k largest/smallest/closest" (a size-k heap, O(n log k)), merging k sorted lists (one entry per list), scheduling by priority, Dijkstra's algorithm, and the running median (a max-heap for the lower half, a min-heap for the upper half). A heap is not sorted: only the top is guaranteed.</p>`,
gl:[["heap","A tree in a list where each parent is ≤ its children (min-heap), so the minimum is on top."],["priority queue","A collection that always gives you the highest-priority item next; usually a heap."],["heapify","Rearranging a list into a heap in O(n)."],["size-k heap","A heap capped at k items, used to keep the k largest or smallest seen so far."],["max-heap by negation","Storing −x in a min-heap so the largest x comes out first."],["two heaps","A max-heap and a min-heap holding the lower and upper halves, for medians."]],
exr:"xb27",
vbest:{y:"B7hVxCmfPtM",t:"Lecture 4: Heaps and Heap Sort",c:"MIT OpenCourseWare",m:"52:32"},
vmore:[["8. Binary Heaps (MIT 6.006 Spring 2020, video)","https://www.youtube.com/watch?v=Xnpo1atN-Iw","the newer lecture on heaps as priority queues"]]});

MORE({id:"dsa.graph",
hook:{s:`<p>A delivery company's map has 50,000 intersections and the roads between them. "Can a van get from the depot to this street at all?", "how many separate road networks are left after the flood closed some roads?" and "what's the fewest roads to drive along?" are questions about connections, not about any order in a list.</p>`,
 q:`How do you explore a network of connections systematically without going round in circles?`,
 a:`graphs as adjacency lists, breadth-first search with a queue (fewest edges) and depth-first search with a stack or recursion, a visited set, counting connected components, and grids treated as graphs.`},
mcq:[["In an unweighted graph, which search finds the path with the fewest edges?",["BFS","DFS","Either one"],0,"BFS explores in rings: everything 1 edge away, then 2, and so on. The first time it reaches a node is along a shortest path."],
 ["Why mark a node as visited when you add it to the BFS queue, rather than when you take it out?",["Otherwise several neighbours can add the same node","Otherwise the search would visit the farthest nodes first","Otherwise the queue would lose the order of distance"],0,"Marking on enqueue guarantees each node enters the queue once, which keeps BFS at O(V + E)."],
 ["A graph has V nodes and E edges, stored as adjacency lists. BFS from one node costs…",["O(V + E)","O(V²)","O(E log V)"],0,"Each node is dequeued once and each edge is looked at a constant number of times."],
 ["How do you count islands in a grid of '1' (land) and '0' (water)?",["Count the searches needed to visit all the land cells","Count the land cells that have water next to them","Count the groups of land in each row and add them up"],0,"From each land cell that isn't visited yet, start a BFS or DFS that marks its whole island. Each search marks exactly one connected component, so the number of searches is the number of islands. A grid is a graph whose edges go to the 4 neighbouring cells."],
 {k:"out",q:"What does this print?",code:R`from collections import deque
adj = {"a": ["b", "c"], "b": ["d"], "c": ["d", "e"], "d": ["f"], "e": ["f"], "f": []}
dist = {"a": 0}
q = deque(["a"])
while q:
    u = q.popleft()
    for v in adj[u]:
        if v not in dist:
            dist[v] = dist[u] + 1
            q.append(v)
print(dist["f"], list(dist))`,a:"3 ['a', 'b', 'c', 'd', 'e', 'f']",why:"BFS reaches nodes in order of distance: a (0), b and c (1), d and e (2), f (3). The dict records them in that order."},
 {k:"out",q:"What does this print?",code:R`adj = {1: [2, 3], 2: [4], 3: [4], 4: []}
seen, stack, order = {1}, [1], []
while stack:
    u = stack.pop()
    order.append(u)
    for v in adj[u]:
        if v not in seen:
            seen.add(v)
            stack.append(v)
print(order)`,a:"[1, 3, 4, 2]",why:"A stack takes the most recently found node first: 3 (pushed after 2), then 3's neighbour 4, and only then 2. That's depth-first order."},
 {k:"val",q:"How many connected groups are there (the value of <code>comps</code>)?",code:R`edges = [(0, 1), (1, 2), (3, 4)]
adj = {i: set() for i in range(6)}
for a, b in edges:
    adj[a].add(b); adj[b].add(a)
seen, comps = set(), 0
def dfs(u):
    seen.add(u)
    for v in adj[u]:
        if v not in seen:
            dfs(v)
for s in range(6):
    if s not in seen: comps += 1; dfs(s)`,a:"3",ev:"comps",why:"{0, 1, 2}, {3, 4} and the lonely node 5. Every search started from an unvisited node discovers one new group."},
 {k:"pick",q:"This counts islands, but it recurses forever on any land. Which line needs one more statement right after it?",code:R`def islands(grid):
    R, C = len(grid), len(grid[0])
    def sink(r, c):
        if 0 <= r < R and 0 <= c < C and grid[r][c] == "1":
            sink(r + 1, c); sink(r - 1, c)
            sink(r, c + 1); sink(r, c - 1)
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1; sink(r, c)
    return count`,o:["line 3","line 4","line 7","line 11"],a:1,why:"The cell must be marked as visited (<code>grid[r][c] = \"0\"</code>) before visiting its neighbours; otherwise each neighbour sends the search straight back."}],
sum:`<p>A graph is a set of nodes and edges (directed or not, weighted or not). Store it as an adjacency list (a dict or list of neighbour lists): O(V + E) memory and fast neighbour loops. Grids are graphs too: each cell's neighbours are the 4 (or 8) cells around it.</p><p>BFS uses a queue and explores in order of distance, so it finds shortest paths when every edge costs the same. DFS uses a stack or recursion and goes deep first, which suits reachability, connected components, cycle detection and path finding. Both need a visited set (mark on enqueue for BFS) and cost O(V + E). To count components, start a search from every node that isn't visited yet.</p>`,
gl:[["graph","Nodes connected by edges."],["adjacency list","For each node, the list of its neighbours."],["BFS","Breadth-first search: a queue, nearest nodes first; shortest paths in unweighted graphs."],["DFS","Depth-first search: a stack or recursion, as deep as possible first."],["visited set","The nodes already discovered, so nothing is processed twice."],["connected component","A maximal group of nodes that can all reach each other."],["directed / undirected","Whether an edge goes one way (a → b) or both ways."]],
exr:"xb28",
vbest:{y:"s-CYnVz-uh4",t:"Lecture 13: Breadth-First Search (BFS)",c:"MIT OpenCourseWare",m:"50:48"},
vmore:[["Lecture 14: Depth-First Search (DFS), Topological Sort (video)","https://www.youtube.com/watch?v=AfSk24UTFS8","the next lecture: DFS, edge types and ordering"]]});

MORE({id:"dsa.topo",
hook:{s:`<p>A build system must compile 300 modules, and each module needs certain others compiled first. A student planner must order courses that have prerequisites. In the wrong order the build fails; and if two modules each need the other, no valid order exists at all.</p>`,
 q:`How do you find an order that respects every "A before B" rule, and detect when no such order exists?`,
 a:`topological sorting: in-degrees and Kahn's algorithm with a queue of ready tasks, the DFS version, cycle detection, and processing in levels (the fewest semesters).`},
mcq:[["Which graphs have a topological order?",["Directed graphs without a cycle","Directed graphs in which all nodes are connected","Undirected graphs without a cycle"],0,"A cycle means every task in it waits for another task in it, so none can go first. Without directions there is no \"before\", and the graph doesn't have to be connected. A directed graph without a cycle is called a DAG (directed acyclic graph)."],
 ["In Kahn's algorithm, which tasks start in the queue?",["Tasks with no prerequisites (in-degree 0)","Tasks that most others need (high out-degree)","Tasks that no others need (out-degree 0)"],0,"The in-degree counts the tasks that a task still waits for, the out-degree the tasks that wait for it. With in-degree 0 it can start right away. Taking a task removes its outgoing edges; any task whose in-degree drops to 0 becomes ready."],
 ["Kahn's algorithm finishes, but the output has fewer tasks than the graph. What does that mean?",["The graph has a cycle, so some tasks never become ready","The graph has separate parts, and only one was ordered","Several orders are valid, so the rest can go anywhere"],0,"Separate parts are fine: each one has tasks with in-degree 0 to start from. Only a cycle leaves tasks that never become ready: the ones in it, and the ones that wait behind it."],
 ["In the DFS-based topological sort, when is a node added to the list?",["When all nodes reachable from it have finished","When the search reaches it for the first time","When its in-degree has gone down to 0"],0,"A node finishes only after all the nodes that depend on it, so reversing the finish order puts it in front of them. Waiting for in-degree 0 is Kahn's algorithm."],
 {k:"out",q:"What does this print?",code:R`from collections import deque
edges = [(0, 2), (1, 2), (2, 3), (1, 4)]
n = 5
deg, nxt = [0] * n, [[] for _ in range(n)]
for a, b in edges:
    nxt[a].append(b); deg[b] += 1
q, order = deque(i for i in range(n) if deg[i] == 0), []
while q:
    u = q.popleft(); order.append(u)
    for v in nxt[u]:
        deg[v] -= 1
        if deg[v] == 0: q.append(v)
print(order)`,a:"[0, 1, 2, 4, 3]",why:"0 and 1 start ready. Taking 1 makes 2 and 4 ready (2's other prerequisite, 0, is done). Then 2 makes 3 ready, so 4 comes before 3."},
 {k:"out",q:"What does this print?",code:R`edges = [("shop", "pay"), ("cart", "pay"), ("pay", "ship"), ("cart", "ship")]
deg = {}
for a, b in edges:
    deg.setdefault(a, 0)
    deg[b] = deg.get(b, 0) + 1
print(deg)`,a:"{'shop': 0, 'pay': 2, 'cart': 0, 'ship': 2}",why:"The in-degree counts incoming edges: pay needs shop and cart, ship needs pay and cart. shop and cart have none, so they can go first."},
 {k:"val",q:"Taking any number of ready courses per term, how many terms are needed (the value of <code>terms</code>)?",code:R`n, edges = 5, [(0, 1), (1, 2), (0, 3), (3, 2), (4, 2)]
deg, nxt = [0] * n, [[] for _ in range(n)]
for a, b in edges:
    nxt[a].append(b); deg[b] += 1
level, terms = [i for i in range(n) if deg[i] == 0], 0
while level:
    terms += 1
    new = []
    for u in level:
        for v in nxt[u]:
            deg[v] -= 1
            if deg[v] == 0: new.append(v)
    level = new`,a:"3",ev:"terms",why:"Term 1: courses 0 and 4. Term 2: 1 and 3. Term 3: course 2, which needed 1, 3 and 4. The number of levels is the length of the longest prerequisite chain."},
 {k:"pick",q:"This should say whether all n courses can be finished. Which line is wrong?",code:R`def can_finish(n, edges):
    deg, nxt = [0] * n, [[] for _ in range(n)]
    for a, b in edges:
        nxt[a].append(b); deg[b] += 1
    ready = [i for i in range(n) if deg[i] == 0]
    done = 0
    while ready:
        u = ready.pop(); done += 1
        for v in nxt[u]:
            deg[v] -= 1
            if deg[v] == 0: ready.append(v)
    return done > 0`,o:["line 5","line 8","line 11","line 12"],a:3,why:"Finishing some courses isn't enough: a cycle elsewhere leaves courses unfinished. It must be <code>done == n</code>. (Using a stack for <code>ready</code> is fine; any ready course can go next.)"}],
sum:`<p>A topological order lists the nodes of a directed graph so that every edge points forward: every task comes after its prerequisites. It exists exactly when the graph has no cycle (a DAG). Kahn's algorithm counts each node's in-degree, starts with the nodes that have none, and each time a node is taken, lowers its successors' in-degrees, adding any that reach 0. O(V + E).</p><p>If fewer than V nodes come out, the rest are in a cycle or wait behind one, which makes Kahn's algorithm a cycle detector too. Processing the ready nodes in rounds gives levels (fewest semesters, parallel build stages); a heap of ready nodes gives the smallest-label order. The DFS version appends each node when it finishes and reverses the list. Signal words: prerequisites, dependencies, build order, "must come before".</p>`,
gl:[["DAG","Directed acyclic graph: directed edges and no cycles."],["topological order","An ordering where every edge goes from earlier to later."],["in-degree","The number of edges coming into a node (its unmet prerequisites)."],["Kahn's algorithm","Repeatedly take a node with in-degree 0 and remove its outgoing edges."],["cycle detection","If a topological sort can't place every node, the graph has a cycle."],["levels","Rounds of nodes that become ready together; their count is the longest chain."]],
exr:"xb29",
vbest:{y:"cIBFEhD77b4",t:"Topological Sort | Kahn's Algorithm | Graph Theory",c:"WilliamFiset",m:"13:32"},
vmore:[["Topological Sort Algorithm | Graph Theory (video)","https://www.youtube.com/watch?v=eL-KzMXSXXI","the DFS-based version of the same idea"]]});

MORE({id:"dsa.dijkstra",
hook:{s:`<p>A maps app must find the fastest route from home to the airport. Roads have different travel times, so the route with the fewest roads isn't necessarily the fastest, and BFS gives the wrong answer. Dijkstra's algorithm, with a heap, finds the fastest route in milliseconds even on a whole city's road network.</p>`,
 q:`How do you find shortest paths when edges have different (non-negative) costs?`,
 a:`Dijkstra's algorithm: always settle the closest unsettled node using a min-heap, skip stale heap entries, rebuild the route from parent links, and know when to use BFS (equal costs) or Bellman-Ford (negative costs).`},
mcq:[["Why can't plain BFS find the fastest route on a weighted map?",["It finds the route with the fewest roads, not the least time","It can't cope with roads that lead back to a visited place","It follows one road to the end before it tries another"],0,"One slow road can take longer than three quick ones, but BFS prefers the single road. With equal costs, though, BFS is exactly right and simpler."],
 ["Why does Dijkstra require non-negative edge weights?",["A negative edge could improve a distance that counts as final","A heap can't put negative and positive numbers in the right order","A graph with a negative edge has no shortest paths any more"],0,"Once a node is popped, its distance counts as final, because every path through later nodes only adds cost. A negative edge breaks that; use Bellman-Ford. Shortest paths still exist, unless a cycle adds up to less than zero."],
 ["You pop <code>(d, u)</code> from the heap and find <code>d &gt; dist[u]</code>. What should you do?",["Skip it: a shorter way to u was found after it was pushed","Set <code>dist[u] = d</code>: the value from the heap is the newer one","Stop: all the other entries in the heap are out of date too"],0,"It's a stale entry. Python's heap can't decrease a key, so an improved distance is pushed again, and the old entry is skipped when it comes to the top (lazy deletion)."],
 ["What is the running time of Dijkstra with a binary heap, for V nodes and E edges?",["O((V + E) log V)","O(V log V + E)","O(V · E)"],0,"Each edge can push one heap entry, and each push or pop is O(log V), so the edges get the log factor too. Bellman-Ford's O(V · E) is the price for allowing negative weights."],
 {k:"out",q:"What does this print?",code:R`import heapq
adj = {"h": [("w", 5), ("s", 2)], "s": [("w", 1), ("p", 4)], "w": [("p", 1)], "p": []}
dist, pq = {"h": 0}, [(0, "h")]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue
    for v, w in adj[u]:
        if d + w < dist.get(v, float("inf")):
            dist[v] = d + w
            heapq.heappush(pq, (d + w, v))
print(dist)`,a:"{'h': 0, 'w': 3, 's': 2, 'p': 4}",why:"Going h → s → w (2 + 1) beats the direct road to w (5), and p is then reached through w at 3 + 1 = 4 rather than through s at 6. Keys appear in the order first discovered."},
 {k:"out",q:"What does this print?",code:R`parent = {"s": None, "a": "s", "b": "a", "c": "a", "t": "c"}
node, path = "t", []
while node is not None:
    path.append(node)
    node = parent[node]
print(path[::-1], len(path) - 1)`,a:"['s', 'a', 'c', 't'] 3",why:"Following parent links walks the route backwards from the target; reversing it gives the route from the start. The route has 3 edges."},
 {k:"val",q:"How many popped entries are skipped as stale (the value of <code>stale</code>)?",code:R`import heapq
adj = {"a": [("b", 4), ("c", 1)], "c": [("b", 2)], "b": []}
dist, pq, stale = {"a": 0}, [(0, "a")], 0
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        stale += 1
        continue
    for v, w in adj[u]:
        if d + w < dist.get(v, float("inf")):
            dist[v] = d + w
            heapq.heappush(pq, (d + w, v))`,a:"1",ev:"stale",why:"b is first pushed at distance 4, then improved to 3 through c and pushed again. The old (4, b) entry comes out last and is skipped."},
 {k:"pick",q:"Which line makes this return wrong distances?",code:R`import heapq
def shortest(adj, src):
    dist = {src: 0}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        for v, w in adj[u]:
            if v not in dist:
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    return dist`,o:["line 4","line 6","line 8","line 9"],a:2,why:"It fixes a node's distance the first time it's seen, even if a cheaper path turns up later. Compare instead: <code>if d + w &lt; dist.get(v, inf)</code>, and skip stale pops."}],
sum:`<p>Dijkstra's algorithm finds shortest paths from one source when edge weights are non-negative. It keeps a min-heap of (distance, node); popping the smallest gives a node whose distance is final, and relaxing its edges may improve its neighbours (push the new distance). Stale entries are skipped when popped. With a binary heap it runs in O((V + E) log V). Record each node's parent when you improve it to rebuild the route.</p><p>Choose the tool by the weights: all equal → BFS (O(V + E)); 0 or 1 → a deque (0-1 BFS); non-negative → Dijkstra; negative edges → Bellman-Ford (which also detects negative cycles); every pair of nodes on a small graph → Floyd–Warshall. Real map apps add A* (a heuristic towards the target) and precomputed shortcuts.</p>`,
gl:[["weighted graph","A graph whose edges carry costs such as minutes or distance."],["relaxation","Checking whether going through u gives v a shorter distance, and updating it if so."],["settled node","A node popped from the heap; its distance is final."],["stale entry","An old heap entry for a node whose distance has since improved; skip it."],["parent link","The node you came from on the best path, used to rebuild the route."],["Bellman-Ford","Relax every edge V − 1 times; handles negative weights in O(V · E)."]],
exr:"xb30",
vbest:{y:"EFg3u_E6eHU",t:"How Dijkstra's Algorithm Works",c:"Spanning Tree",m:"8:31"},
vmore:[["Spanning Tree on YouTube","https://www.youtube.com/@SpanningTree","more animated explainers, including minimum spanning trees"]]});

MORE({id:"dsa.unionfind",
hook:{s:`<p>A social network adds millions of friendships a day and must instantly answer "are these two people connected through friends of friends?". Running a BFS for every question is far too slow. Union-find answers each new friendship and each question in almost constant time.</p>`,
 q:`How do you keep track of groups that only ever merge, and answer "same group?" instantly?`,
 a:`union-find (disjoint set union): a parent array, find with path compression, union by size or rank, counting groups, and spotting the edge that closes a cycle.`},
mcq:[["In union-find, how do you check whether a and b are in the same group?",["<code>find(a) == find(b)</code>","<code>parent[a] == parent[b]</code>","<code>parent[a] == b</code>"],0,"<code>find</code> follows the parents up to the leader (root), and only the leader identifies the group. Direct parents can differ inside one group."],
 ["What does path compression do?",["During find, it links the nodes on the path closer to the root","During union, it hangs the smaller tree under the larger one","During find, it deletes the nodes between the item and the root"],0,"No node is lost, but later finds have a shorter way to the root. Hanging the smaller tree under the larger one is union by size. With both, an operation is nearly O(1) on average (inverse Ackermann time)."],
 ["Adding edges one at a time, <code>union(a, b)</code> finds that a and b already share a leader. What does that edge do?",["It closes a cycle","It splits a group","Nothing can be said"],0,"a and b were already connected, so this edge creates a second path between them. That's how Kruskal's algorithm and \"redundant connection\" use union-find."],
 ["Why is union-find a poor fit for \"remove this friendship\"?",["It can merge two groups, but it can't split one again","It can remove the leader of a group, but not a member","It has to search through all friend lists to find the pair"],0,"It doesn't remember which friendships hold a group together, so splitting one would mean rebuilding it. Union-find answers connectivity for growing graphs. For deletions you'd re-run a search or process the events in reverse."],
 {k:"out",q:"What does this print?",code:R`parent = list(range(6))
def find(x):
    while parent[x] != x:
        x = parent[x]
    return x
for a, b in [(0, 1), (2, 3), (1, 3), (4, 5)]:
    parent[find(a)] = find(b)
print(find(0) == find(2), find(4) == find(0), len({find(x) for x in range(6)}))`,a:"True False 2",why:"(1, 3) joins the groups {0, 1} and {2, 3}, so 0 and 2 share a root. {4, 5} stays separate: two groups."},
 {k:"out",q:"What does this print?",code:R`parent = [0, 0, 1, 2, 3]
def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])
    return parent[x]
find(4)
print(parent)`,a:"[0, 0, 0, 0, 0]",why:"The chain 4 → 3 → 2 → 1 → 0 is flattened by path compression: every node on the path now points straight at the root."},
 {k:"val",q:"What is <code>extra</code>, the first edge that closes a cycle?",code:R`parent = list(range(5))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
extra = None
for a, b in [(0, 1), (1, 2), (3, 4), (2, 0), (2, 3)]:
    ra, rb = find(a), find(b)
    if ra == rb and extra is None:
        extra = (a, b)
    parent[ra] = rb`,a:"(2, 0)",ev:"extra",why:"After (0, 1) and (1, 2), the nodes 0, 1 and 2 share a root, so (2, 0) connects two nodes that are already connected."},
 {k:"pick",q:"This should count the groups. Which line is wrong? (Try n = 3 with pairs [(0, 1), (0, 2)].)",code:R`def count_groups(n, pairs):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    for a, b in pairs:
        parent[a] = b
    return len({find(x) for x in range(n)})`,o:["line 2","line 5","line 7","line 8"],a:3,why:"Overwriting a's own parent drops its old link: after (0, 2), node 1 is cut off and you get 2 groups instead of 1. Link the roots: <code>parent[find(a)] = find(b)</code>."}],
sum:`<p>Union-find (disjoint set union) tracks a partition of items into groups that only merge. Each item has a parent; following parents leads to the group's root, its leader. <code>find(x)</code> returns the root, and <code>union(a, b)</code> attaches one root under the other. With path compression (point nodes toward the root during find) and union by size or rank (attach the smaller tree under the bigger), both are nearly O(1).</p><p>Use it whenever connections arrive over time and you ask "are these connected?" or "how many groups?": counting components, the earliest time everyone is connected, accounts or emails to merge, islands appearing one by one, and Kruskal's minimum spanning tree. A union that finds both items already in the same group has found an edge that closes a cycle.</p>`,
gl:[["union-find (DSU)","A structure that keeps disjoint groups and supports merge and same-group queries."],["root / leader","The item at the top of a group's tree; it identifies the group."],["find","Follow parents to the root."],["union","Merge two groups by attaching one root under the other."],["path compression","Making nodes on a find path point (closer) to the root."],["union by size / rank","Attaching the smaller tree under the larger one to keep trees shallow."]],
exr:"xb31",
vbest:{y:"wU6udHRIkcc",t:"1.12 Disjoint Sets Data Structure - Weighted Union and Collapsing Find",c:"Abdul Bari",m:"26:04"},
vmore:[["3.5 Prims and Kruskals Algorithms - Greedy Method (video)","https://www.youtube.com/watch?v=4ZlRH0eK-qQ","where union-find is used: building a minimum spanning tree"]]});
}
