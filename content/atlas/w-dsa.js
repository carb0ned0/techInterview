// More depth for the lessons of Chapter 4 (Core patterns): for each lesson one worked example traced step by step,
// the questions people ask about it, and ideas that sound right but aren't.
// MORE({id, wk: {t, h, steps: [[title, html]]}, faq: [[question, answer]], myth: [[what people think, what is true]]}).
// The lesson page shows them in Read, after the example (js/walk.js, depthHTML). tests/content.js checks their shape,
// and tests/practice.py runs every piece of code in a worked example that ends with a line "# -> expected value".

MORE({id:"dsa.arrays",
wk:{t:"The best day to buy and the best day to sell, in one pass",
h:`<p>Prices over six days: <code>[7, 1, 5, 3, 6, 4]</code>. Buy on one day and sell on a later one. What is the most you can make?</p>`,
steps:[
["1. The slow way first", `<p>Try every pair of days: buy on day i, sell on day j &gt; i. Six days give 15 pairs, and n days give about n²/2. That is two loops, one inside the other: O(n²). Say this out loud in an interview, then look for what the inner loop does again and again.</p>`],
["2. What to carry along", `<p>The inner loop looks for the cheapest earlier day, and it looks again for every selling day. You don't have to look again: walk through the days once and <b>carry the lowest price so far</b>. On each day ask one thing: "if I sold today, what would I make?"</p>`],
["3. Trace it", `<table class="trace"><tr><th>price</th><th>lowest so far</th><th>sell today</th><th>best</th></tr>
<tr><td>7</td><td>7</td><td>0</td><td>0</td></tr><tr><td>1</td><td>1</td><td>0</td><td>0</td></tr><tr><td>5</td><td>1</td><td>4</td><td>4</td></tr>
<tr><td>3</td><td>1</td><td>2</td><td>4</td></tr><tr><td>6</td><td>1</td><td>5</td><td>5</td></tr><tr><td>4</td><td>1</td><td>3</td><td>5</td></tr></table>
<p>The answer is 5: buy at 1, sell at 6.</p>`],
["4. The code", `<pre><code class="py">def max_profit(prices):
    low, best = prices[0], 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best

max_profit([7, 1, 5, 3, 6, 4])  # -&gt; 5</code></pre>`],
["5. Cost, and the cases to test", `<p>One pass and two numbers to remember: O(n) time, O(1) extra space. Test prices that only fall, like <code>[5, 4, 3]</code>: the answer must be 0, because not buying is allowed. Ask what an empty list should give before you write <code>prices[0]</code>.</p>`]]},
faq:[
["Why is <code>a[i]</code> one step, but <code>x in a</code> slow?", `<p>The items of an array lie side by side, each the same size. So item i is at "start + i × size": one calculation, however long the list is. Searching for a value has no such shortcut. It looks at the items one by one, up to all n of them.</p>`],
["How can <code>append</code> be O(1) if the list sometimes has to be copied?", `<p>When a Python list is full, it moves to a bigger block with spare room. That one append is slow, but the next ones are fast again, and the bigger the list, the rarer the moves. Averaged over many appends, each one costs a constant amount. That is what "amortised O(1)" means.</p>`],
["Is a Python list an array or a linked list?", `<p>An array. More exactly, a dynamic array of references: each cell holds the address of an object. That is why <code>a[i]</code> is O(1), why <code>a.insert(0, x)</code> is O(n), and why one list can hold numbers and strings together.</p>`],
["When is a list the wrong tool?", `<p>When you ask "is x in here?" many times, use a <code>set</code>. When you take items from the front again and again, use a <code>deque</code>. When you look things up by a name or an id, use a <code>dict</code>.</p>`]],
myth:[
["Deleting from the middle is cheap: the list just gets shorter", `Every item after the deleted one moves one place to the left, so it is O(n). Only <code>pop()</code> from the end moves nothing.`],
["Comparing all pairs needs two loops", `Most questions about pairs can be answered in one pass that carries something along: the lowest value so far, a set of values seen, or two pointers on sorted data.`],
["I can remove items from a list while I loop over it", `Removing shifts the later items, and the loop then skips the one that moved into the gap. Build a new list instead: <code>[x for x in a if keep(x)]</code>.`]]});

MORE({id:"dsa.hashing",
wk:{t:"Two numbers that add up to a target, in one pass",
h:`<p><code>nums = [3, 9, 4, 6, 1]</code>, <code>target = 10</code>. Return the positions of two numbers that add up to the target.</p>`,
steps:[
["1. The slow way first", `<p>Check every pair: 10 pairs for 5 numbers, about n²/2 in general. The inner loop does one job: for the number x, it searches the rest for <code>target - x</code>. A loop that only searches is the sign that a hash map can replace it.</p>`],
["2. The question to ask at each number", `<p>Walk through once. At each number x ask: <b>"have I already seen <code>target - x</code>?"</b> A dict from value to position answers that in one step. If the answer is no, store x and go on.</p>`],
["3. Trace it", `<table class="trace"><tr><th>i</th><th>x</th><th>need</th><th>seen before?</th><th>seen after</th></tr>
<tr><td>0</td><td>3</td><td>7</td><td>no</td><td>{3: 0}</td></tr><tr><td>1</td><td>9</td><td>1</td><td>no</td><td>{3: 0, 9: 1}</td></tr>
<tr><td>2</td><td>4</td><td>6</td><td>no</td><td>{3: 0, 9: 1, 4: 2}</td></tr><tr><td>3</td><td>6</td><td>4</td><td>yes, at 2</td><td>stop</td></tr></table>
<p>The answer is <code>[2, 3]</code>: 4 + 6 = 10.</p>`],
["4. The code", `<pre><code class="py">def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i

two_sum([3, 9, 4, 6, 1], 10)  # -&gt; [2, 3]</code></pre>`],
["5. Why look first and store second", `<p>Take <code>nums = [5, 2]</code> and <code>target = 10</code>. If you stored 5 before looking, the 5 would find itself and you would return the same position twice. Looking first means a number can only pair with one that came earlier.</p>`],
["6. Cost", `<p>One pass, one lookup per number: O(n) time. The dict can grow to n entries: O(n) extra space. Say both: you bought the speed with memory.</p>`]]},
faq:[
["How can a lookup not depend on how many keys there are?", `<p>The key is turned into a number (its hash), and that number says which bucket to look in. So the map never searches all its keys: it works out where to look, and compares only the few keys in that one bucket.</p>`],
["What can be a key?", `<p>Anything that can't change: numbers, strings, and tuples of those. Lists, dicts and sets can change, so they can't be keys. Turn a list into a key with <code>tuple(a)</code>, and a set with <code>frozenset(s)</code>.</p>`],
["Should I use a dict or a set?", `<p>A set, when you only need to know "have I seen this?". A dict, when something belongs to each key: a position, a count, a list of matches.</p>`],
["What is the worst case, and should I say it?", `<p>If many keys land in the same bucket, a lookup has to compare them all: O(n). It is rare with a good hash function. In an interview say "O(1) on average", which shows that you know the difference.</p>`]],
myth:[
["A dict keeps its keys sorted", `It keeps the order in which keys were added, not sorted order. If you need them sorted, write <code>sorted(d)</code>, and count the O(n log n) for it.`],
["A hash map makes the solution free", `It costs O(n) extra memory. Always say the trade: memory for time.`],
["Storing the same key twice keeps both values", `A key is in the map once, and a second assignment replaces the value. To keep several values for one key, make the value a list: <code>groups[key].append(x)</code> with a <code>defaultdict(list)</code>.`]]});

MORE({id:"dsa.strings",
wk:{t:"Group the words that are anagrams of each other",
h:`<p><code>words = ["tea", "tan", "eat", "bat", "nat", "ate"]</code>. Put words that use exactly the same letters into one group.</p>`,
steps:[
["1. What makes two words belong together?", `<p>The same letters, the same number of times. The order doesn't matter. So you need something that is <b>equal for all words of a group</b> and different for other words. Call it the word's signature.</p>`],
["2. Choose a signature", `<p>Sort the letters: "tea", "eat" and "ate" all become <code>"aet"</code>. "tan" and "nat" become <code>"ant"</code>. The sorted letters are the signature, and a dict from signature to list of words does the grouping.</p>`],
["3. Trace it", `<table class="trace"><tr><th>word</th><th>signature</th><th>groups after</th></tr>
<tr><td>tea</td><td>aet</td><td>{aet: [tea]}</td></tr><tr><td>tan</td><td>ant</td><td>{aet: [tea], ant: [tan]}</td></tr>
<tr><td>eat</td><td>aet</td><td>{aet: [tea, eat], ant: [tan]}</td></tr><tr><td>bat</td><td>abt</td><td>… abt: [bat]</td></tr>
<tr><td>nat</td><td>ant</td><td>… ant: [tan, nat]</td></tr><tr><td>ate</td><td>aet</td><td>… aet: [tea, eat, ate]</td></tr></table>`],
["4. The code", `<pre><code class="py">from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())

group_anagrams(["tea", "tan", "eat", "bat", "nat", "ate"])  # -&gt; [['tea', 'eat', 'ate'], ['tan', 'nat'], ['bat']]</code></pre>`],
["5. Cost, and a faster signature", `<p>Sorting a word of k letters costs O(k log k), so n words cost O(n · k log k). For long words, count the letters instead: a tuple of 26 counts is a signature too, and it costs O(k) per word. Both are fine. Say which one you chose and why.</p>`]]},
faq:[
["Why is <code>s += piece</code> in a loop slow?", `<p>A string can't be changed, so <code>+=</code> can build a whole new string each time and copy everything so far. Copying 1, then 2, then 3 … characters adds up to about n²/2. Collect the pieces in a list and join once at the end: <code>"".join(parts)</code> is O(n).</p>`],
["How do I turn a letter into a number from 0 to 25?", `<p><code>ord(ch) - ord("a")</code>. Back again: <code>chr(i + ord("a"))</code>. With that, a list of 26 zeros can count the letters of a lowercase word.</p>`],
["What should I ask before I solve a string problem?", `<p>Do capital letters count as different? Do spaces and punctuation count? Only a to z, or any character? Can the string be empty? Each answer changes the code, and asking shows care.</p>`],
["<code>sorted(s) == sorted(t)</code> or counting letters?", `<p>Both are right. Sorting is one line and O(n log n). Counting is O(n) and a few lines more. Start with the simple one, name its cost, and offer the other.</p>`]],
myth:[
["<code>s[0] = \"x\"</code> changes the first letter", `It raises a TypeError: strings can't be changed in place. Make a list of characters, change that, and join it: <code>t = list(s); t[0] = "x"; s = "".join(t)</code>.`],
["<code>len(s)</code> has to count the characters", `Python stores the length, so <code>len(s)</code> is one step. Calling it inside a loop costs nothing extra.`],
["Comparing two strings with <code>==</code> is one step", `It compares character by character, so it is O(n) when the strings are long and alike. Inside a loop over n strings, that matters.`]]});

MORE({id:"dsa.two",
wk:{t:"Remove the repeats from a sorted list, in place",
h:`<p><code>nums = [1, 1, 2, 2, 2, 3]</code>. Keep one of each value at the front of the same list, and return how many there are. No second list.</p>`,
steps:[
["1. Two fingers, both starting on the left", `<p>This is the second shape of two pointers. One finger, <code>read</code>, looks at every item. The other, <code>write</code>, marks the place where the next item you keep will go. Everything left of <code>write</code> is the answer so far.</p>`],
["2. The rule", `<p>The list is sorted, so equal values stand next to each other. An item is new exactly when it differs from the last one you kept, which is <code>nums[write - 1]</code>. If it is new, copy it to <code>write</code> and move <code>write</code> on. If not, do nothing.</p>`],
["3. Trace it", `<table class="trace"><tr><th>read</th><th>nums[read]</th><th>last kept</th><th>what happens</th><th>write after</th></tr>
<tr><td>1</td><td>1</td><td>1</td><td>repeat: skip</td><td>1</td></tr><tr><td>2</td><td>2</td><td>1</td><td>new: copy to place 1</td><td>2</td></tr>
<tr><td>3</td><td>2</td><td>2</td><td>repeat: skip</td><td>2</td></tr><tr><td>4</td><td>2</td><td>2</td><td>repeat: skip</td><td>2</td></tr>
<tr><td>5</td><td>3</td><td>2</td><td>new: copy to place 2</td><td>3</td></tr></table>
<p>The list now begins with <code>1, 2, 3</code>, and the answer is 3. What stands after place 2 doesn't matter.</p>`],
["4. The code", `<pre><code class="py">def remove_repeats(nums):
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write

remove_repeats([1, 1, 2, 2, 2, 3])  # -&gt; 3</code></pre>`],
["5. Cost", `<p>One pass, and no extra list: O(n) time, O(1) extra space. The same two fingers remove a given value, or move all zeros to the end. Only the rule for "keep this one" changes.</p>`]]},
faq:[
["How do I know which pointer to move?", `<p>Say why the move is safe. With one finger at each end of a sorted list: if the sum is too small, the left value can't work with anything that is left, so move the left finger. If it is too big, move the right one. If you can't give such a reason, two pointers is the wrong tool for the problem.</p>`],
["Does the list have to be sorted?", `<p>For "find a pair with this sum" from both ends: yes, the rule depends on it. For the reader and writer shape, and for checking a palindrome, it doesn't.</p>`],
["Can I sort first if the question asks for positions?", `<p>Sorting loses the original positions. Either sort pairs of (value, position), or leave the list alone and use a hash map, as in Two Sum.</p>`],
["Why is it O(n) when there are two moving things?", `<p>Each step moves at least one finger, and a finger never goes back. Together they can make about n moves before they meet or reach the end.</p>`]],
myth:[
["Two pointers means two loops", `It is one loop. The two fingers together move about n times, which is why it is O(n) and not O(n²).`],
["The pointers always start at the two ends", `That is one shape. In the other, both start on the left: a reader and a writer, or a slow and a fast one.`],
["<code>while left &lt;= right</code> is always the right condition", `When you need two different items, use <code>left &lt; right</code>. With <code>&lt;=</code> the last step lets an item pair with itself.`]]});

MORE({id:"dsa.window",
wk:{t:"The largest total of 3 days in a row",
h:`<p>Visitors per day: <code>[2, 1, 5, 1, 3, 2]</code>. Which 3 days in a row had the most visitors together?</p>`,
steps:[
["1. The slow way first", `<p>Add up every stretch of 3 days: days 1 to 3, days 2 to 4, and so on. With n days and stretches of k days, that is about n × k additions. Notice how much work repeats: two neighbouring stretches share k − 1 of their days.</p>`],
["2. Slide instead of adding again", `<p>Moving the window one day to the right changes two things only: <b>one day comes in, one day goes out</b>. So keep the total, add the new day and take away the day that left.</p>`],
["3. Trace it", `<table class="trace"><tr><th>window</th><th>comes in</th><th>goes out</th><th>total</th><th>best</th></tr>
<tr><td>2, 1, 5</td><td></td><td></td><td>8</td><td>8</td></tr><tr><td>1, 5, 1</td><td>1</td><td>2</td><td>7</td><td>8</td></tr>
<tr><td>5, 1, 3</td><td>3</td><td>1</td><td>9</td><td>9</td></tr><tr><td>1, 3, 2</td><td>2</td><td>5</td><td>6</td><td>9</td></tr></table>
<p>The answer is 9, for the days with 5, 1 and 3 visitors.</p>`],
["4. The code", `<pre><code class="py">def best_total(nums, k):
    total = sum(nums[:k])
    best = total
    for right in range(k, len(nums)):
        total += nums[right] - nums[right - k]
        best = max(best, total)
    return best

best_total([2, 1, 5, 1, 3, 2], 3)  # -&gt; 9</code></pre>`],
["5. Cost, and the other kind of window", `<p>Each day is added once and taken away once: O(n), whatever k is. This was a window of fixed size. When the question asks for the <i>longest</i> or <i>shortest</i> stretch that keeps a rule, the size changes: grow on the right, and shrink on the left while the rule is broken. The picture above shows that kind.</p>`]]},
faq:[
["Fixed window or changing window?", `<p>If the size is given ("3 days in a row", "every k items"), it is fixed: one in, one out. If the question asks for the longest or shortest stretch that keeps a rule, the size changes: grow on the right, shrink on the left while the rule is broken.</p>`],
["Why <code>while</code> and not <code>if</code> when I shrink?", `<p>One new item can break the rule so badly that several items have to leave before it holds again. <code>if</code> removes only one and leaves a broken window behind.</p>`],
["When does a window not work?", `<p>When shrinking doesn't repair the rule. The usual case is a target sum with negative numbers: taking an item away can make the total bigger. Use prefix sums and a hash map there.</p>`],
["Where do I write down the best answer?", `<p>For the longest: after the shrinking, when the window is valid again. For the shortest: inside the shrinking loop, each time while the window is still valid.</p>`]],
myth:[
["A loop inside a loop makes it O(n²)", `The left end only ever moves forward, so in total it moves at most n times. Both ends together make about 2n moves: O(n).`],
["The window has to hold its items", `Usually it holds only a summary of them: a total, a count per value, or a set. The two ends say which items are in it.`],
["A window solves any question about a part of a list", `It needs items that stand next to each other, and a rule that shrinking can always repair.`]]});

MORE({id:"dsa.prefix",
wk:{t:"How many stretches add up to 3?",
h:`<p><code>nums = [1, 2, 3, -3, 3]</code>, <code>k = 3</code>. Count the stretches of neighbouring numbers that add up to k. There is a negative number, so a sliding window can't be trusted.</p>`,
steps:[
["1. Running totals", `<p>Write down the total after each number, starting with 0 before anything: <code>0, 1, 3, 6, 3, 6</code>. A stretch is the difference of two of these: the total where it ends minus the total where it began.</p>`],
["2. The question to ask at each step", `<p>A stretch that ends here adds up to k when some <b>earlier total equals the current total minus k</b>. So at each step, ask how often you have seen <code>cur - k</code> before. A dict from total to "how many times seen" answers in one step.</p>`],
["3. Trace it", `<table class="trace"><tr><th>number</th><th>cur</th><th>cur − 3</th><th>seen that how often?</th><th>count</th></tr>
<tr><td>1</td><td>1</td><td>−2</td><td>0</td><td>0</td></tr><tr><td>2</td><td>3</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>3</td><td>6</td><td>3</td><td>1</td><td>2</td></tr><tr><td>−3</td><td>3</td><td>0</td><td>1</td><td>3</td></tr>
<tr><td>3</td><td>6</td><td>3</td><td>2</td><td>5</td></tr></table>
<p>Five stretches: <code>[1, 2]</code>, <code>[3]</code>, <code>[1, 2, 3, −3]</code>, <code>[3, −3, 3]</code> and the last <code>[3]</code>.</p>`],
["4. The code", `<pre><code class="py">def count_stretches(nums, k):
    count, cur, seen = 0, 0, {0: 1}
    for x in nums:
        cur += x
        count += seen.get(cur - k, 0)
        seen[cur] = seen.get(cur, 0) + 1
    return count

count_stretches([1, 2, 3, -3, 3], 3)  # -&gt; 5</code></pre>`],
["5. Two details that decide it", `<p><code>seen</code> starts as <code>{0: 1}</code>: the total before any number. Without it, stretches that begin with the first number are missed. And look up <b>before</b> you store the current total. Otherwise, with k = 0, every step would count an empty stretch.</p>`],
["6. Cost", `<p>One pass with one lookup each: O(n) time, and O(n) extra space for the dict. Trying every stretch would be O(n²).</p>`]]},
faq:[
["Why is the list of totals one longer than the numbers?", `<p>Because it begins with 0, the total before the first number. Then the sum of items i to j is always <code>pre[j + 1] - pre[i]</code>, also when i is 0, and no case needs special code.</p>`],
["When is it worth building?", `<p>When there are many questions about ranges and the numbers don't change. You pay O(n) once, and each answer is one subtraction. For a single question, just add the numbers up.</p>`],
["What if the numbers change?", `<p>Then every total after the change is wrong, and rebuilding costs O(n) each time. With many changes and many questions mixed, use a Fenwick tree or a segment tree. They come in the advanced chapter.</p>`],
["Why does this work with negative numbers when a window doesn't?", `<p>A window relies on "longer means bigger", and that is false with negative numbers. Subtracting two totals relies on nothing: it is exact for any numbers.</p>`]],
myth:[
["Prefix sums are only for sums", `They work for anything you can undo by subtracting: counts ("how many vowels in this range"), XOR, or a count per letter.`],
["<code>pre[j] - pre[i]</code> is the sum from i to j", `It is the sum of items i to j − 1. To include item j, use <code>pre[j + 1] - pre[i]</code>. Check with a list of three numbers by hand.`]]});

MORE({id:"dsa.stack",
wk:{t:"Remove neighbouring pairs of the same letter",
h:`<p><code>s = "abbaca"</code>. Whenever two equal letters stand next to each other, remove both. Go on until no such pair is left.</p>`,
steps:[
["1. Why a stack fits", `<p>Removing "bb" makes two new neighbours: the "a" before it and the "a" after it. So a letter you already passed can matter again, but only <b>the most recent one that is still there</b>. "The newest thing still open decides what happens next" is the sign for a stack.</p>`],
["2. The rule", `<p>Go through the letters. If the letter equals the one on top of the stack, take the top off: the pair is gone. If not, put the letter on.</p>`],
["3. Trace it", `<table class="trace"><tr><th>letter</th><th>top before</th><th>what happens</th><th>stack after</th></tr>
<tr><td>a</td><td>none</td><td>put on</td><td>a</td></tr><tr><td>b</td><td>a</td><td>put on</td><td>a b</td></tr>
<tr><td>b</td><td>b</td><td>pair: take off</td><td>a</td></tr><tr><td>a</td><td>a</td><td>pair: take off</td><td>empty</td></tr>
<tr><td>c</td><td>none</td><td>put on</td><td>c</td></tr><tr><td>a</td><td>c</td><td>put on</td><td>c a</td></tr></table>
<p>What is left on the stack, from the bottom up, is the answer: <code>"ca"</code>.</p>`],
["4. The code", `<pre><code class="py">def remove_pairs(s):
    stack = []
    for ch in s:
        if stack and stack[-1] == ch:
            stack.pop()
        else:
            stack.append(ch)
    return "".join(stack)

remove_pairs("abbaca")  # -&gt; 'ca'</code></pre>`],
["5. Cost, and the check people forget", `<p>Each letter is put on once and taken off at most once: O(n) time, O(n) space. Note <code>if stack and …</code>: looking at the top of an empty list raises an error, so check that it isn't empty first.</p>`]]},
faq:[
["How do I recognise a stack problem?", `<p>The most recent unfinished thing must be dealt with first. Look for things inside other things (brackets, tags, folders), undo, and questions like "the nearest bigger value before this one".</p>`],
["What is a stack in Python?", `<p>A plain list. <code>append(x)</code> puts on, <code>pop()</code> takes off, <code>stack[-1]</code> looks at the top. All three are O(1). You need no special class.</p>`],
["How is this related to recursion?", `<p>Each function call goes on the call stack and comes off when it returns. So any recursion can be rewritten as a loop with your own stack. That is useful in Python when the calls would go more than about 1,000 deep.</p>`],
["What should I always check?", `<p>Two things. Is the stack empty before you take from it or look at the top? And what is left on it at the end: for brackets, anything left means an opener was never closed.</p>`]],
myth:[
["For brackets, counting openers and closers is enough", `<code>([)]</code> has matching counts and is still wrong. The order matters, and only a stack remembers which opener is the newest.`],
["<code>pop()</code> on an empty list gives None", `It raises an IndexError and the program stops. Check <code>if stack:</code> before you take from it or look at the top.`],
["A list is too slow to be a stack", `Adding and removing at the end of a list are O(1). Only the front is slow, and a stack never touches the front.`]]});

MORE({id:"dsa.queue",
wk:{t:"A queue built from two stacks",
h:`<p>A classic interview task: you may only use stacks (put on top, take from top). Build a queue, where the first item in is the first one out.</p>`,
steps:[
["1. The idea", `<p>Use two stacks. New items always go on the <code>inbox</code>. Items are always taken from the <code>outbox</code>. When the outbox is empty, tip the whole inbox into it: that turns the order around, so the oldest item ends up on top.</p>`],
["2. Trace it", `<table class="trace"><tr><th>step</th><th>inbox (top right)</th><th>outbox (top right)</th><th>gives back</th></tr>
<tr><td>add 1, 2, 3</td><td>1 2 3</td><td>empty</td><td></td></tr><tr><td>take</td><td>empty</td><td>3 2</td><td>1</td></tr>
<tr><td>add 4</td><td>4</td><td>3 2</td><td></td></tr><tr><td>take</td><td>4</td><td>3</td><td>2</td></tr>
<tr><td>take</td><td>4</td><td>empty</td><td>3</td></tr><tr><td>take</td><td>empty</td><td>empty</td><td>4</td></tr></table>
<p>In the first "take" the outbox was empty, so 1, 2, 3 were tipped over and became 3, 2, 1 with 1 on top. In the last one, 4 was tipped over alone. The items come out as 1, 2, 3, 4: first in, first out.</p>`],
["3. The code", `<pre><code class="py">class Queue:
    def __init__(self):
        self.inbox, self.outbox = [], []
    def add(self, x):
        self.inbox.append(x)
    def take(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        return self.outbox.pop()

q = Queue()
for x in [1, 2, 3]:
    q.add(x)
first = q.take()
q.add(4)
[first, q.take(), q.take(), q.take()]  # -&gt; [1, 2, 3, 4]</code></pre>`],
["4. Why it is fast enough", `<p>One "take" can move many items, which looks slow. But follow one item: it is put on the inbox once, moved to the outbox once, and taken off once. That is three steps per item in its whole life, however the calls are mixed. So each operation is O(1) on average: amortised O(1).</p>`],
["5. The rule not to break", `<p>Only tip the inbox over when the outbox is <b>empty</b>. If you tip while old items are still in the outbox, newer items land on top of older ones and the order is wrong.</p>`]]},
faq:[
["Why not <code>list.pop(0)</code>?", `<p>It removes the first item and then moves every other item one place forward: O(n) each time. Emptying a list of n items that way costs about n²/2 moves. <code>deque.popleft()</code> moves nothing.</p>`],
["<code>deque</code> or <code>queue.Queue</code>?", `<p><code>queue.Queue</code> is for passing work between threads, and it locks on every call. For algorithms use <code>collections.deque</code>.</p>`],
["When do I need both ends?", `<p>For the largest value in a sliding window (a deque that keeps its values in falling order), for checking a palindrome from both sides, and for a shortest path where steps cost 0 or 1.</p>`],
["Queue or stack to search a graph?", `<p>A queue visits everything one step away, then two steps away, and so on: breadth first, which finds the shortest way in steps. A stack goes as deep as it can first: depth first.</p>`]],
myth:[
["A deque is just a faster list", `Only at its two ends. Reading an item in the middle of a deque is O(n), where a list does it in O(1).`],
["Queue or stack: only the name differs", `The order in which things are handled changes the result. The same search with a queue finds the shortest way, and with a stack it may find a long one first.`]]});

MORE({id:"dsa.ll",
wk:{t:"Find the middle in one walk",
h:`<p>A linked list <code>1 → 2 → 3 → 4 → 5</code>. Return the middle node. You can't ask for its length, and you can't jump to a position.</p>`,
steps:[
["1. The plain way", `<p>Walk once to count the nodes, then walk again to the middle. That is correct and O(n). Say it first. Then show the way with one walk, because the same trick finds cycles and the n-th node from the end.</p>`],
["2. A slow and a fast walker", `<p>Two pointers start at the head. In each round, <code>slow</code> takes one step and <code>fast</code> takes two. When fast reaches the end, slow has gone half as far: it stands in the middle.</p>`],
["3. Trace it", `<table class="trace"><tr><th>round</th><th>slow</th><th>fast</th></tr>
<tr><td>start</td><td>1</td><td>1</td></tr><tr><td>1</td><td>2</td><td>3</td></tr><tr><td>2</td><td>3</td><td>5</td></tr></table>
<p>Now <code>fast.next</code> is None, so the loop stops with slow at 3. With six nodes, fast runs off the end after three rounds (1, 3, 5, None) and slow stops at 4: the second of the two middle nodes.</p>`],
["4. The code", `<pre><code class="py">class Node:
    def __init__(self, val, nxt=None):
        self.val, self.next = val, nxt

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

head = None
for v in [5, 4, 3, 2, 1]:
    head = Node(v, head)
middle(head).val  # -&gt; 3</code></pre>`],
["5. The order of the two checks", `<p><code>while fast and fast.next</code>: first "is there a node?", then "does it have a next one?". The other way round, <code>fast.next</code> is asked of None when the list has an even length, and the program stops with an error. Test with no node, one node and two nodes.</p>`]]},
faq:[
["Why learn linked lists when Python has lists?", `<p>Interviews use them to see whether you can change pointers without losing anything. And they are real: a cache that forgets the least recently used item is a dict plus a doubly linked list, because a node you hold can be unlinked in O(1).</p>`],
["What is a dummy node?", `<p>An extra node placed before the head. With it, "insert at the front" and "delete the first node" are the same code as anywhere else, because every real node has a node before it. At the end you return <code>dummy.next</code>.</p>`],
["How do I avoid losing nodes?", `<p>Before a line overwrites a <code>next</code> pointer, ask if anything else still points to what it pointed to. If not, save it in a variable first. Drawing boxes and arrows, and changing one arrow at a time, catches most mistakes.</p>`],
["What should I test?", `<p>An empty list, one node, two nodes, and the operation at the head and at the tail. Most linked-list bugs live at the two ends.</p>`]],
myth:[
["Getting item i is one step, like in a list", `There is no address arithmetic here. You walk i steps from the head: O(n).`],
["Inserting into a linked list is always O(1)", `Only once you stand at the place. Getting there is a walk of O(n).`],
["If <code>fast</code> is not None, <code>fast.next.next</code> is safe", `<code>fast.next</code> itself can be None, and then asking for its <code>next</code> is an error. Check <code>fast and fast.next</code>.`]]});

MORE({id:"dsa.recursion",
wk:{t:"How many ways up the stairs?",
h:`<p>A staircase has n steps. You go up 1 or 2 steps at a time. In how many different ways can you reach the top? Take n = 4.</p>`,
steps:[
["1. Say what the function gives back", `<p>One sentence first: <b><code>ways(n)</code> is the number of ways to climb n steps</b>. Don't think about how yet.</p>`],
["2. The smallest cases", `<p>With 0 steps left there is one way: do nothing. With 1 step there is one way. So <code>ways(0) = 1</code> and <code>ways(1) = 1</code>. Two base cases are needed, because a jump of 2 from step 2 lands on 0, and from step 3 on 1.</p>`],
["3. Trust it for smaller stairs", `<p>Your first move is 1 step or 2 steps. After 1 step, n − 1 steps are left, and after 2 steps, n − 2. Trust that the function is right for those: <code>ways(n) = ways(n - 1) + ways(n - 2)</code>.</p>`],
["4. Trace it for n = 4", `<p><code>ways(4) = ways(3) + ways(2)</code>. <code>ways(2) = ways(1) + ways(0) = 2</code>. <code>ways(3) = ways(2) + ways(1) = 3</code>. So <code>ways(4) = 3 + 2 = 5</code>. Check by hand: 1111, 112, 121, 211, 22.</p>`],
["5. The problem: the same work again and again", `<p><code>ways(2)</code> was worked out twice above. It gets worse quickly: <code>ways(30)</code> makes about 2.7 million calls, almost all of them repeats. The tree of calls roughly doubles with every level.</p>`],
["6. Remember the answers", `<pre><code class="py">from functools import lru_cache

@lru_cache(maxsize=None)
def ways(n):
    if n &lt;= 1:
        return 1
    return ways(n - 1) + ways(n - 2)

[ways(4), ways(30)]  # -&gt; [5, 1346269]</code></pre>
<p>With the answers remembered, each n is worked out once: 31 pieces of work for <code>ways(30)</code>, not 2.7 million. This is called memoisation, and it is the door to dynamic programming.</p>`]]},
faq:[
["How do I start writing a recursive function?", `<p>In this order: one sentence for what it gives back, the smallest inputs and their answers, then how the answer for n follows from answers for smaller inputs. Trust the smaller calls. Don't follow them in your head.</p>`],
["How do I find the cost?", `<p>Draw the tree of calls. If every level does the same amount of work, the cost is work per level times number of levels: merge sort is n times log n. With remembered answers, count the different calls and multiply by the work in one.</p>`],
["What does Python's recursion limit mean for me?", `<p>Python stops after about 1,000 calls inside each other and raises a RecursionError. A recursion that goes n deep, like walking a list of 100,000 items, needs a loop or your own stack.</p>`],
["Recursion or a loop?", `<p>Recursion when the data is nested or splits into parts: trees, folders, divide and conquer. A loop for a simple walk along a list. If both are easy, the loop is safer in Python.</p>`]],
myth:[
["Recursion is slow", `It is slow when it solves the same smaller problem many times. Remember the answers, and each one is worked out once.`],
["One base case, <code>n == 0</code>, is always enough", `The base cases must catch every smallest input a call can reach. With steps of 1 and 2 that is 0 and 1. With lists it is often the empty list and the list of one.`],
["All the calls share the same variables", `Each call has its own local variables. Only objects that are passed in and changed, like a list, are shared between calls.`]]});

MORE({id:"dsa.sort",
wk:{t:"Sort by two things at once",
h:`<p>Results of a test: <code>[("Mia", 82), ("Tom", 90), ("Ana", 82), ("Raj", 90)]</code>. Show the highest score first. Where scores are equal, order the names from A to Z.</p>`,
steps:[
["1. Say the order exactly", `<p>First by score, biggest first. Then, among equal scores, by name, A first. Writing this down first prevents most sorting bugs.</p>`],
["2. One key that says both", `<p>Python compares tuples from left to right: the first parts decide, and the second parts only matter on a tie. So give each person the key <code>(-score, name)</code>. The minus sign makes a bigger score come earlier.</p>`],
["3. Trace the keys", `<table class="trace"><tr><th>person</th><th>key</th></tr>
<tr><td>Mia, 82</td><td>(−82, "Mia")</td></tr><tr><td>Tom, 90</td><td>(−90, "Tom")</td></tr><tr><td>Ana, 82</td><td>(−82, "Ana")</td></tr><tr><td>Raj, 90</td><td>(−90, "Raj")</td></tr></table>
<p>Smallest key first: (−90, "Raj"), (−90, "Tom"), (−82, "Ana"), (−82, "Mia").</p>`],
["4. The code", `<pre><code class="py">people = [("Mia", 82), ("Tom", 90), ("Ana", 82), ("Raj", 90)]
sorted(people, key=lambda p: (-p[1], p[0]))  # -&gt; [('Raj', 90), ('Tom', 90), ('Ana', 82), ('Mia', 82)]</code></pre>`],
["5. When you can't put a minus in front", `<p>A minus works for numbers, not for names. Then sort twice, the less important thing first:</p>
<pre><code class="py">people = [("Mia", 82), ("Tom", 90), ("Ana", 82), ("Raj", 90)]
by_name = sorted(people, key=lambda p: p[0])
sorted(by_name, key=lambda p: p[1], reverse=True)  # -&gt; [('Raj', 90), ('Tom', 90), ('Ana', 82), ('Mia', 82)]</code></pre>
<p>This works because Python's sort is <b>stable</b>: people with equal scores keep the order they had, which is the order by name from the first sort.</p>`],
["6. Cost", `<p>O(n log n) for each sort. The key is worked out once per item, not once per comparison.</p>`]]},
faq:[
["Which algorithm does Python use?", `<p>Timsort, a mix of merge sort and insertion sort. It is O(n log n) in the worst case, close to O(n) when the data is already nearly in order, and stable.</p>`],
["<code>a.sort()</code> or <code>sorted(a)</code>?", `<p><code>a.sort()</code> changes the list itself and gives back None. <code>sorted(a)</code> leaves <code>a</code> alone and gives back a new list, and it takes anything you can loop over, such as a set or the keys of a dict.</p>`],
["What does stable mean, and when does it matter?", `<p>Items with equal keys keep the order they had before. It matters when you sort by several things one after another, and when the order of equal items means something, like "earliest order first".</p>`],
["Will I have to write a sort myself in an interview?", `<p>To use one, no: call <code>sorted</code>. But be ready to write merge sort and the partition step of quicksort, to give their costs, and to say when counting sort beats both: small whole numbers in a known range.</p>`]],
myth:[
["A cleverer comparison sort could beat n log n", `No sort that works only by comparing two items can do better than about n log n comparisons in the worst case. Faster sorts use what the keys are, like counting sort for small numbers.`],
["<code>x = a.sort()</code> gives me the sorted list", `It gives None, because <code>sort()</code> changes <code>a</code> in place. Use <code>x = sorted(a)</code>.`],
["Sorting first doesn't change the cost of my solution", `Sorting costs O(n log n). If the rest is O(n), the whole solution is O(n log n). Say so.`]]});

MORE({id:"dsa.bsearch",
wk:{t:"The smallest truck that ships everything in 3 days",
h:`<p>Parcels weigh <code>[3, 2, 2, 4, 1, 4]</code> and must go in this order. Each day the truck takes as many of the next parcels as fit. What is the smallest capacity that gets everything out in 3 days? There is no sorted list here: you search among the possible <i>answers</i>.</p>`,
steps:[
["1. A question with a yes or no answer", `<p>Don't ask "what is the capacity?". Ask <b>"is capacity c enough?"</b>. That is easy to check: load parcels until the next one doesn't fit, start a new day, and count the days.</p>`],
["2. Why binary search is allowed", `<p>If a capacity is enough, every bigger one is enough too. So along the capacities the answers read no, no, no, yes, yes, yes: they flip once. You want the first yes, and that is what the template finds.</p>`],
["3. The smallest and biggest sensible answers", `<p>The truck must carry the heaviest parcel: at least 4. A truck that takes everything in one day needs 3 + 2 + 2 + 4 + 1 + 4 = 16. So the answer lies from 4 to 16.</p>`],
["4. Trace it", `<table class="trace"><tr><th>lo</th><th>hi</th><th>mid</th><th>days needed</th><th>enough?</th><th>so</th></tr>
<tr><td>4</td><td>16</td><td>10</td><td>2</td><td>yes</td><td>hi = 10</td></tr><tr><td>4</td><td>10</td><td>7</td><td>3</td><td>yes</td><td>hi = 7</td></tr>
<tr><td>4</td><td>7</td><td>5</td><td>4</td><td>no</td><td>lo = 6</td></tr><tr><td>6</td><td>7</td><td>6</td><td>3</td><td>yes</td><td>hi = 6</td></tr></table>
<p>Now lo equals hi: the answer is 6. With capacity 6 the days are (3, 2), (2, 4) and (1, 4).</p>`],
["5. The code", `<pre><code class="py">def days_needed(weights, cap):
    days, load = 1, 0
    for w in weights:
        if load + w &gt; cap:
            days, load = days + 1, 0
        load += w
    return days

def smallest_truck(weights, days):
    lo, hi = max(weights), sum(weights)
    while lo &lt; hi:
        mid = (lo + hi) // 2
        if days_needed(weights, mid) &lt;= days:
            hi = mid
        else:
            lo = mid + 1
    return lo

smallest_truck([3, 2, 2, 4, 1, 4], 3)  # -&gt; 6</code></pre>`],
["6. Cost", `<p>Each check walks through the n parcels, and the search makes about log of (sum − max) checks: O(n log S). Trying every capacity from 4 upwards would be O(n · S).</p>`]]},
faq:[
["<code>lo &lt;= hi</code> or <code>lo &lt; hi</code>?", `<p>Pick one way and never mix them. This course uses: <code>lo, hi = 0, n</code>, then <code>while lo &lt; hi</code>, then <code>hi = mid</code> or <code>lo = mid + 1</code>. It ends with lo at the first place where the condition is true, and it can't loop for ever.</p>`],
["How do I know that I may binary search?", `<p>Either the data is sorted, or you can ask a yes or no question whose answer flips only once as the value grows: no, no, no, yes, yes. "Smallest value that is enough" and "largest value that still fits" are the usual wording.</p>`],
["What does <code>bisect</code> give me?", `<p><code>bisect_left(a, x)</code> is the first position whose value is at least x. <code>bisect_right(a, x)</code> is the first position whose value is greater than x. The difference of the two is how often x occurs.</p>`],
["Why do people write <code>lo + (hi - lo) // 2</code>?", `<p>In languages where whole numbers have a fixed size, <code>lo + hi</code> can become too big and wrap around. Python's numbers grow as needed, so <code>(lo + hi) // 2</code> is safe here. Knowing the reason is worth a sentence in an interview.</p>`]],
myth:[
["Binary search only finds a value in a list", `It finds a boundary: the first place where something becomes true. That covers "where would x go?", "how many are smaller?" and "what is the smallest answer that works?".`],
["It says by itself when the value isn't there", `The template gives the place where the value would stand. Check <code>i &lt; len(a) and a[i] == x</code> yourself.`],
["It's O(log n), so sorting first costs nothing", `Sorting is O(n log n), far more than one search. Sort only when many searches follow, or use a set for plain "is it there?".`]]});
