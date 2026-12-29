// Guided lesson: Arrays & hashing (remember what you've seen → count & group → prefix sums)
{
P({id:"la1",tp:"arrays",t:"Seen it before? (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Return <code>True</code> if any value appears at least twice, otherwise <code>False</code>. Use a set as your "seen" notebook.`,
sig:"has_duplicate(nums)",T:[["has_duplicate([1, 2, 3, 1])","True"],["has_duplicate([1, 2, 3])","False"],["has_duplicate([])","False"],["has_duplicate([5, 5])","True"]],
st:R`def has_duplicate(nums):
    seen = ___
    for x in nums:
        if x in ___:
            return True
        seen.add(x)
    return False`,
h:[`An empty set is <code>set()</code>. (<code>{}</code> is an empty dict!)`],
sol:R`def has_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,why:`Check, then remember. O(n) time, O(n) space.`});
P({id:"la2",tp:"arrays",t:"Fix the pair finder",d:"E",pr:1,kind:"bug",
p:`Return the indices of the two different positions whose values add up to <code>target</code> (there's exactly one answer). The code works for the first test but not the others. Two lines are in the wrong order.`,
sig:"pair_indices(nums, target)",norm:"lambda v: sorted(v)",T:[["pair_indices([2, 7, 11, 15], 9)","[0, 1]"],["pair_indices([3, 2, 4], 6)","[1, 2]"],["pair_indices([3, 3], 6)","[0, 1]"],["pair_indices([1, 5, 9], 10)","[0, 2]"]],
st:R`def pair_indices(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        seen[x] = i
        if target - x in seen:
            return [seen[target - x], i]
    return []`,
h:[`With [3, 2, 4] and target 6, what happens at the very first number?`,`A number must not pair with itself: look first, store after.`],
sol:R`def pair_indices(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,why:`Storing first lets 3 find "itself" when target is 6. Check before you store.`});
P({id:"la3",tp:"arrays",t:"Most frequent value (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Return the value that appears most often. If there's a tie, return the smallest of the tied values.`,
sig:"most_frequent(nums)",T:[["most_frequent([1, 3, 3, 2, 1, 3])","3"],["most_frequent([4])","4"],["most_frequent([2, 1, 2, 1])","1"],["most_frequent([5, 5, 6])","5"]],
st:R`def most_frequent(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, ___) + 1
    best = None
    for x, c in counts.items():
        if best is None or c > counts[best] or (c == counts[best] and x < best):
            best = ___
    return best`,
h:[`<code>get(x, 0)</code> means "the count, or 0 if x is new".`,`When a value wins, it becomes the new best.`],
sol:R`def most_frequent(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    best = None
    for x, c in counts.items():
        if best is None or c > counts[best] or (c == counts[best] and x < best):
            best = x
    return best`,why:`Count in one pass, then pick the best in a second pass over the counts. O(n).`});
P({id:"la4",tp:"arrays",t:"Answer many range sums",d:"E",pr:2,kind:"build",
p:`<code>queries</code> is a list of <code>(i, j)</code> pairs. For each one, return the sum of <code>nums[i]</code> through <code>nums[j]</code> (both included). Build a prefix-sum list once so each query is one subtraction.`,
sig:"range_sums(nums, queries)",T:[["range_sums([1, 2, 3, 4], [(0, 1), (1, 3), (2, 2)])","[3, 9, 3]"],["range_sums([5], [(0, 0)])","[5]"],["range_sums([-1, 2, -3], [(0, 2), (1, 2)])","[-2, -1]"],["range_sums([], [])","[]"]],
h:[`Step 1: <code>prefix = [0]</code>, then append the running total.`,`Step 2: sum of i..j = <code>prefix[j + 1] - prefix[i]</code>.`],
sol:R`def range_sums(nums, queries):
    prefix = [0]
    for x in nums:
        prefix.append(prefix[-1] + x)
    return [prefix[j + 1] - prefix[i] for i, j in queries]`,why:`O(n) to build, then O(1) per query instead of O(n).`});
P({id:"la5",tp:"arrays",t:"Subarray sum equals K",d:"M",pr:2,lc:"subarray-sum-equals-k",
p:`Count how many contiguous subarrays (unbroken slices) add up to exactly <code>k</code>. Numbers can be negative.`,
sig:"subarray_sum(nums, k)",T:[["subarray_sum([1, 1, 1], 2)","2"],["subarray_sum([1, 2, 3], 3)","2"],["subarray_sum([1, -1, 0], 0)","3"],["subarray_sum([3], 3)","1"],["subarray_sum([], 0)","0"]],
h:[`A slice sums to k when <code>prefix_now - prefix_earlier == k</code>.`,`So ask: "how many earlier prefixes equal <code>prefix_now - k</code>?" Keep their counts in a dict, starting with <code>{0: 1}</code>.`],
sol:R`def subarray_sum(nums, k):
    count, total = 0, 0
    seen = {0: 1}               # prefix value -> how many times
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count`,why:`Prefix sums + "have I seen the partner?" (Two Sum on prefixes). O(n) time and space.`});
P({id:"la6",tp:"arrays",t:"First missing positive",d:"H",pr:3,lc:"first-missing-positive",
p:`Return the smallest positive whole number (1, 2, 3…) that is <b>not</b> in the list.`,
sig:"first_missing_positive(nums)",T:[["first_missing_positive([1, 2, 0])","3"],["first_missing_positive([3, 4, -1, 1])","2"],["first_missing_positive([7, 8, 9, 11, 12])","1"],["first_missing_positive([1])","2"],["first_missing_positive([])","1"]],
h:[`A set makes "is 1 here? is 2 here?" instant.`,`Expert version: the answer is at most n + 1, so you can use the list itself as the notebook (O(1) extra space).`],
sol:R`def first_missing_positive(nums):
    seen = set(nums)
    i = 1
    while i in seen:
        i += 1
    return i`,why:`O(n) with a set. The in-place version swaps each value v into index v − 1, then scans for the first mismatch.`});
P({id:"la7",tp:"arrays",t:"Longest balanced 0/1 slice",d:"M",pr:3,lc:"contiguous-array",
p:`<code>nums</code> holds only 0s and 1s. Return the length of the longest contiguous slice with as many 0s as 1s.`,
sig:"longest_balanced(nums)",T:[["longest_balanced([0, 1])","2"],["longest_balanced([0, 1, 0])","2"],["longest_balanced([0, 0, 1, 0, 0, 0, 1, 1])","6"],["longest_balanced([])","0"],["longest_balanced([1, 1, 1])","0"]],
h:[`Turn every 0 into −1. Now "balanced" means "sums to 0".`,`If the same running total appears twice, the slice between them sums to 0. Remember the <b>first</b> index of each total.`],
sol:R`def longest_balanced(nums):
    first = {0: -1}
    total = best = 0
    for i, x in enumerate(nums):
        total += 1 if x == 1 else -1
        if total in first:
            best = max(best, i - first[total])
        else:
            first[total] = i
    return best`,why:`Prefix sums again, but the dict stores the earliest index to get the longest slice.`});

LESSON({id:"arrays",hrs:4,intro:`This is the single most useful idea in coding interviews: <b>instead of searching again, remember what you've seen</b>. If you master one topic, master this one.`,
steps:[
{type:"level",n:0,t:"Like you're 5",short:"Like you're 5",sub:"Why searching is slow, and how a cloakroom fixes it."},
{type:"story",html:`<p>You're at a big party with 500 coats on hooks. You want your blue coat.</p>
<p><b>Way 1:</b> walk past every hook and look at each coat. With 500 coats that's slow, and if 500 people each do it, the queue is enormous.</p>
<p><b>Way 2:</b> when you arrived, the attendant gave you a <b>ticket with a number</b>. Now you hand over ticket 217 and they walk straight to hook 217. One step, however many coats there are.</p>
<p>A <b>dictionary</b> (Python <code>dict</code>) is that cloakroom. You give it a <b>key</b> (the ticket) and it jumps straight to the <b>value</b> (the coat). A <b>set</b> is a cloakroom that only remembers <i>whether</i> a ticket exists.</p>`},
{type:"problem",t:"The classic: Two Sum",html:`<p>Given <code>nums = [3, 8, 4, 5, 2]</code> and <code>target = 10</code>, find the positions of two numbers that add up to 10. (Answer: 8 + 2, positions <code>[1, 4]</code>.)</p>`},
{type:"try",t:"The obvious way: try every pair",html:`<p>Check every pair. Run it and look at how many checks it needs, especially for the big list with no answer.</p>`,
code:R`def two_sum_slow(nums, target):
    checks = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            checks += 1
            if nums[i] + nums[j] == target:
                print("found after", checks, "checks")
                return [i, j]
    print("no pair after", checks, "checks")
    return []

two_sum_slow([3, 8, 4, 5, 2], 10)
two_sum_slow(list(range(500)), -1)   # 500 numbers → 124,750 checks!`,
after:`<p>For <i>n</i> numbers that's about n × n ÷ 2 checks. We write that as <b>O(n²)</b>. Double the list and it gets <b>four times</b> slower.</p>`},

{type:"level",n:1,t:"Remember what you've seen",short:"Remember",sub:"Turn “search again” into “look it up”."},
{type:"ask",q:"You're standing on the 2 (target 10). Instead of comparing it with every other number, what single question could you ask?",hint:"What number would 2 need as a partner?",
a:`<p>"<b>Have I already seen 8?</b>" (because 10 − 2 = 8). If we wrote down every number we walked past, that's one look-up instead of a whole search. And with a dictionary, a look-up is one step.</p>`},
{type:"idea",t:"Hash maps: the cloakroom in code",html:`<p>A dictionary uses a <b>hash function</b>: a little machine that turns a key (like 8) into a hook number. Same key → same hook, every time. So <code>8 in seen</code> doesn't search. It goes straight to the hook. That's <b>O(1)</b>: the time doesn't grow with the size.</p>
<ul><li><code>seen = {}</code> a dict: key → value (here number → its index).</li><li><code>seen = set()</code> a set: only "is it there?".</li><li><code>x in seen</code> is O(1) for a dict or set but O(n) for a list.</li></ul>
<p><b>The pattern:</b> walk once. At each item, <b>first</b> ask the notebook about the partner, <b>then</b> write yourself down.</p>`},
{type:"viz",t:"Two Sum with a notebook",html:`<p><code>nums = [3, 8, 4, 5, 2]</code>, <code>target = 10</code>. The box on the right is the dictionary <code>seen</code> (number → index).</p>`,mapName:"seen (number → index)",frames:[
{arr:[3,8,4,5,2],map:{},note:"Start with an empty notebook."},
{arr:[3,8,4,5,2],ptr:{i:0},hi:[0],map:{},vars:{need:7},note:"x = 3 needs 10 − 3 = <b>7</b>. Is 7 in seen? No."},
{arr:[3,8,4,5,2],ptr:{i:0},hi:[0],map:{3:0},mapHi:3,note:"Write ourselves down: seen[3] = 0."},
{arr:[3,8,4,5,2],ptr:{i:1},hi:[1],map:{3:0,8:1},mapHi:8,vars:{need:2},note:"x = 8 needs 2. Not there. Store 8 → 1."},
{arr:[3,8,4,5,2],ptr:{i:2},hi:[2],map:{3:0,8:1,4:2},mapHi:4,vars:{need:6},note:"x = 4 needs 6. Not there. Store 4 → 2."},
{arr:[3,8,4,5,2],ptr:{i:3},hi:[3],map:{3:0,8:1,4:2,5:3},mapHi:5,vars:{need:5},note:"x = 5 needs 5. We check <b>before</b> storing, so 5 can't pair with itself. Not there. Store 5 → 3."},
{arr:[3,8,4,5,2],ptr:{i:4},hi:[4],ok:[1,4],map:{3:0,8:1,4:2,5:3},mapHi:8,vars:{need:8},note:"x = 2 needs <b>8</b>, and seen[8] = 1! Answer: <b>[1, 4]</b>. One walk, 5 look-ups."}]},
{type:"code",t:"Two Sum, the fast way",code:R`def two_sum(nums, target):
    seen = {}                          # number -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:               # 1. ask about the partner
            return [seen[need], i]
        seen[x] = i                    # 2. then remember yourself
    return []

print(two_sum([3, 8, 4, 5, 2], 10))   # [1, 4]`,
notes:[`<code>enumerate</code> gives the index and the value together.`,`Ask first, store second. Otherwise [3, 3] with target 6 would pair a 3 with itself.`,`O(n) time (one walk) and O(n) space (the notebook). We traded memory for speed. Say that in interviews.`]},
{type:"check",qs:[
{q:"Which is O(1) on average?",o:["x in my_list","x in my_set","sorted(nums)","nums.index(x)"],a:1,w:"Sets and dicts jump straight to the hook. Lists search one by one."},
{q:"What's printed?",c:`seen = {}
for i, x in enumerate([5, 1, 5]):
    seen[x] = i
print(seen)`,o:["{5: 0, 1: 1}","{5: 2, 1: 1}","{5: 0, 1: 1, 5: 2}","[5, 1, 5]"],a:1,w:"Keys are unique. The second 5 overwrites the first: 5 → 2."},
{q:"Why check for the partner before storing the current number?",o:["It's faster","So a number can't pair with itself","Dicts need it","No reason"],a:1,w:"With [3] and target 6, storing first would find 3 = 6 − 3 at the same index."},
{q:"Two Sum with a dict costs…",o:["O(n²) time, O(1) space","O(n) time, O(n) space","O(log n)","O(1)"],a:1,w:"One walk, and the notebook can grow to n entries."}]},
{type:"practice",lv:1,t:"Warm-up set",html:"Every one of these is “walk once, ask the notebook”.",ids:["la1","h1","la2","h3","h2","h7","a4"]},

{type:"level",n:2,t:"Count and group",short:"Count & group",sub:"The notebook can hold counts, or whole lists."},
{type:"ask",q:"Are “listen” and “silent” anagrams (same letters, different order)? Sorting both words works, but costs O(n log n). What could the notebook store instead?",
a:`<p>How many of <b>each letter</b> there are. If both words have the same counts, they're anagrams. Counting is one walk: O(n).</p>`},
{type:"idea",t:"Counting and grouping",html:`<p><b>Count:</b> <code>counts[ch] = counts.get(ch, 0) + 1</code>. Or let Python do it: <code>from collections import Counter</code>, then <code>Counter(s)</code>.</p>
<p><b>Group:</b> sometimes the value is a <i>list</i>. To group anagrams, give each word a <b>signature</b> that's the same for all its anagrams (the sorted letters, like <code>"eilnst"</code>), and put the word in that signature's list: <code>groups[key].append(word)</code>. <code>defaultdict(list)</code> creates the empty list for you.</p>`},
{type:"viz",t:"Counting letters in “banana”",mapName:"counts",frames:[
{arr:["b","a","n","a","n","a"],map:{},note:"Empty counts."},
{arr:["b","a","n","a","n","a"],ptr:{ch:0},hi:[0],map:{b:1},mapHi:"b",note:"b is new: get('b', 0) + 1 = 1."},
{arr:["b","a","n","a","n","a"],ptr:{ch:1},hi:[1],map:{b:1,a:1},mapHi:"a",note:"a is new → 1."},
{arr:["b","a","n","a","n","a"],ptr:{ch:2},hi:[2],map:{b:1,a:1,n:1},mapHi:"n",note:"n is new → 1."},
{arr:["b","a","n","a","n","a"],ptr:{ch:3},hi:[3],map:{b:1,a:2,n:1},mapHi:"a",note:"a again → 2."},
{arr:["b","a","n","a","n","a"],ptr:{ch:4},hi:[4],map:{b:1,a:2,n:2},mapHi:"n",note:"n again → 2."},
{arr:["b","a","n","a","n","a"],ptr:{ch:5},hi:[5],map:{b:1,a:3,n:2},mapHi:"a",note:"a again → 3. Done: <code>{'b': 1, 'a': 3, 'n': 2}</code>, the same as Counter('banana')."}]},
{type:"code",t:"Count, compare, group",code:R`from collections import Counter, defaultdict

def is_anagram(a, b):
    return Counter(a) == Counter(b)     # same letters, same counts

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        key = "".join(sorted(w))         # signature shared by all anagrams
        groups[key].append(w)
    return list(groups.values())

print(is_anagram("listen", "silent"))
print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))`,
notes:[`Two Counters are equal when every key has the same count.`,`Lists can't be dict keys (they can change). Strings and tuples can. Use <code>tuple(...)</code> if you need a list-like key.`,`Expert key for anagrams: a tuple of 26 letter counts makes the key O(k) instead of O(k log k).`]},
{type:"check",qs:[
{q:"Counter('hello')['l'] is…",o:["1","2","3","KeyError"],a:1,w:"There are two l's."},
{q:"Which can be a dict key?",o:["[1, 2]","(1, 2)","{1: 2}","set([1])"],a:1,w:"Keys must be hashable (unchangeable). Tuples yes, lists no."},
{q:"Best signature to group anagrams?",o:["len(word)","word[0]","''.join(sorted(word))","word.upper()"],a:2,w:"All anagrams sort to the same letters."}]},
{type:"practice",lv:2,t:"Core set",ids:["h4","la3","h5","h6","a6","a10","a5","a7","a8"]},

{type:"level",n:3,t:"Prefix sums",short:"Prefix sums",sub:"Remember running totals, not just items."},
{type:"ask",q:"You'll be asked “what's the sum from position i to j?” a thousand times for the same list. Adding up the slice each time is slow. What could you prepare once, so each question is instant?",
a:`<p>A list of <b>running totals</b> (prefix sums): <code>prefix[k]</code> = sum of the first k numbers. Then sum(i..j) = <code>prefix[j + 1] − prefix[i]</code>: the total up to j, minus the part before i. One subtraction!</p>`},
{type:"viz",t:"Building prefix sums for [2, 4, 1, 3]",mapName:"prefix (k → sum of first k)",frames:[
{arr:[2,4,1,3],map:[[0,0]],note:"prefix[0] = 0 (the sum of nothing)."},
{arr:[2,4,1,3],ptr:{x:0},hi:[0],map:[[0,0],[1,2]],mapHi:1,note:"prefix[1] = 0 + 2 = 2."},
{arr:[2,4,1,3],ptr:{x:1},hi:[1],map:[[0,0],[1,2],[2,6]],mapHi:2,note:"prefix[2] = 2 + 4 = 6."},
{arr:[2,4,1,3],ptr:{x:2},hi:[2],map:[[0,0],[1,2],[2,6],[3,7]],mapHi:3,note:"prefix[3] = 6 + 1 = 7."},
{arr:[2,4,1,3],ptr:{x:3},hi:[3],map:[[0,0],[1,2],[2,6],[3,7],[4,10]],mapHi:4,note:"prefix[4] = 7 + 3 = 10."},
{arr:[2,4,1,3],win:[1,2],ok:[1,2],map:[[0,0],[1,2],[2,6],[3,7],[4,10]],mapHi:3,note:"Sum of positions 1..2 = prefix[3] − prefix[1] = 7 − 2 = <b>5</b> (4 + 1). Instant."}]},
{type:"idea",t:"Prefix sums + a notebook = superpower",html:`<p>Combine both ideas. "How many slices sum to k?" A slice from i+1 to j sums to k exactly when <code>prefix[j] − prefix[i] = k</code>, that is when <b>an earlier prefix equals <code>prefix[j] − k</code></b>. That's Two Sum again, on running totals! Keep a dict of how many times each prefix has appeared.</p>`},
{type:"code",t:"Count slices that sum to k",code:R`def subarray_sum(nums, k):
    count, total = 0, 0
    seen = {0: 1}                     # the empty prefix, seen once
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count

print(subarray_sum([1, 2, 3], 3))   # 2: [1, 2] and [3]`,
notes:[`<code>{0: 1}</code> lets a slice that starts at index 0 be counted.`,`This works with negative numbers. A sliding window (next topics) doesn't.`]},
{type:"practice",lv:2,t:"Prefix-sum set",ids:["lw9","la4","a2","la5"]},

{type:"level",n:4,t:"Expert",short:"Expert",sub:"How hashing really works, and how to talk about it."},
{type:"expert",t:"Under the hood",html:`<ul>
<li><b>Collisions.</b> Two keys can hash to the same hook. Python keeps probing to the next free slot. With a good hash function and enough empty space this stays O(1) <i>on average</i>. The <b>worst case is O(n)</b>, which is rare in practice but worth mentioning.</li>
<li><b>Resizing.</b> When the table gets about ⅔ full, Python makes a bigger one and moves everything. A single insert can be slow, but spread over many inserts it's still O(1). That's called <b>amortised O(1)</b>.</li>
<li><b>Hashable keys.</b> Keys must not change: str, int, tuple, frozenset. Not list, dict or set.</li>
<li><b>Order.</b> Since Python 3.7, dicts remember insertion order. Sets don't promise any order.</li>
<li><b>Time vs memory.</b> Hashing buys speed with O(n) memory. If memory is tight, <b>sort + two pointers</b> (next topics) is O(1) extra space but O(n log n) time.</li>
<li><b>Say it like this:</b> "Brute force checks every pair, O(n²). I'll trade memory for time: one pass with a hash map from value to index, O(n) time and O(n) space. I check before inserting so an element can't pair with itself."</li></ul>`},
{type:"practice",lv:3,t:"Challenge set",ids:["a3","a1","la7","a9","la6"]},
{type:"recap"},
{type:"next",html:`<p>Hash maps answer "have I seen it?". But text problems bring their own traps: strings can't be changed in place, and building them the wrong way is secretly slow. Next, we take everything above and apply it to <b>strings</b>.</p>`,to:"t-strings"}
]});
}
