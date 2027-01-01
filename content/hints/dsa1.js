// ==== dsa.arrays ====
HZ("xb12",
"A list is one block: to insert in the middle, every later item moves one slot right, starting from the back so nothing is overwritten. One pass can carry a running value (the lowest price so far). Values in 1..n can be used as indexes into the list itself.",
"<code>insert_at</code>: the loop must stop when j reaches i, because slot i gets x. <code>best_gain</code>: compare today's price with the cheapest earlier price, then update the cheapest. <code>missing</code>: seeing value v makes slot v − 1 negative (keep using <code>abs</code> when reading, because the value may already be marked); slots still positive at the end are the missing values.",
"Blanks, in order: the stop index i; the running low; <code>min</code>; the negated value at k; and the comparison \"greater than\" 0.");
HZ("a5",
"The sum of 0..n is n(n + 1)/2 (or use XOR).",
"All numbers 0..n are present except one, so the expected total minus the actual total is the missing number.",
"n = len(nums); return n * (n + 1) // 2 − sum(nums).");
HZ("a7",
"A set of present values gives O(1) membership checks (or mark in place by negating).",
"The answer is every value in 1..n that isn't in the set of values you have.",
"Build a set of nums; return the numbers i from 1 to n that aren't in it.");
HZ("bdsa-arrays-1",
"A running value: one variable carried through a single pass and updated at every item.",
"The total after day i is the total after day i − 1 plus day i, so you never need to re-add earlier days.",
"Start a total at 0 and an empty output list; for each sale, add it to the total and append the total.");
HZ("bdsa-arrays-2",
"Track the best index seen so far while you loop; <code>enumerate</code> gives index and value together.",
"An empty list has no best day, so start at −1. A later day only replaces the best if it is strictly bigger, which keeps the first one on ties.",
"best = −1; for each (i, x): if best is −1 or x > sales[best], set best = i. Return best.");
HZ("a8",
"Adding by hand: start at the last digit and carry.",
"A digit below 9 just goes up by one and you're done. A 9 becomes 0 and the carry moves left. If every digit was 9, a new leading 1 is needed.",
"Loop i from the last index down: if digits[i] &lt; 9, add 1 and return; else set it to 0. After the loop return [1] + digits.");
HZ("a9",
"Rotating by k is the same as rotating by k % n; slices (or three reversals) do it.",
"After a right rotation by k, the last k items come first, followed by the rest.",
"If the list is empty return it; k %= n; if k, set nums[:] = nums[-k:] + nums[:-k]. Return nums. (In place with O(1) memory: reverse all, reverse the first k, reverse the rest.)");
HZ("bdsa-arrays-3",
"Prefix sums: with <code>pre = [0] + running totals</code>, the sum of items i..j is a difference of two prefix values.",
"A window of k days ending at day j − 1 (in 0-based days) has sum <code>pre[j] - pre[j - k]</code>, so every window costs O(1) after one pass.",
"Build prefix sums pre with a leading 0; for j from k to len(pre) − 1, append round((pre[j] − pre[j − k]) / k, 2).");
HZ("la6",
"A set of the values gives O(1) membership checks.",
"The answer is at most n + 1, so you only need to check 1, 2, 3, … until a number is missing.",
"Put the numbers in a set; start i at 1 and increase it while i is in the set; return i. (The O(1)-memory version places each value v at index v − 1 by swapping.)");
// ==== dsa.hashing ====
HZ("xb13",
"A dict answers \"have I seen this?\" in O(1). The key you choose decides what counts as \"the same\". <code>.get(key, default)</code> returns the default for a key that isn't there yet.",
"In <code>two_sum</code>, the order of storing and checking matters: if x is stored first, it can find itself as its own complement. Anagrams share their sorted letters, so that's the key that groups them. A count should be 0 before the first occurrence, so the first one makes it 1.",
"Move <code>seen[x] = i</code> after the check; use <code>\"\".join(sorted(w))</code> as the key; use 0 as the default in <code>.get</code>.");
HZ("h3",
"A set answers \"have I seen this?\" in O(1) on average, and it stores each value only once.",
"Walk the numbers keeping a set of those seen so far. The moment a number is already in the set, you've found a repeat. (Alternatively, a list with repeats is longer than its set.)",
"Make an empty set; for each number, return True if it's in the set, otherwise add it; after the loop return False.");
HZ("a4",
"Sets remove duplicates and support intersection (<code>&amp;</code>) in about O(n + m).",
"\"Unique values present in both\" is exactly the intersection of the two sets.",
"Convert both lists to sets, intersect them, and return the result as a list.");
HZ("lx1",
"Set membership is O(1); a string can be turned into a set of its characters.",
"Each stone is a jewel exactly when its letter is in the jewel set (case matters).",
"Make a set of jewels; count the stones whose letter is in it.");
HZ("bdsa-hashing-1",
"A dict maps each word to a count; <code>.get(w, 0)</code> handles words seen for the first time.",
"One pass: every occurrence adds one to that word's count.",
"c = {}; for each word, c[w] = c.get(w, 0) + 1; return c.");
HZ("la1",
"A set remembers values seen so far with O(1) lookups.",
"Before adding the current value, check whether it's already in the set; if so, it's a duplicate.",
"Loop over nums: if x is in seen return True, else add it. Return False after the loop.");
HZ("h5",
"Counting values with a dict; a majority element appears more than n // 2 times.",
"As soon as a value's count passes n // 2, nothing else can be the majority, so you can return immediately. (Boyer–Moore voting does it in O(1) memory.)",
"For each x, increase its count; if the count is now > len(nums) // 2, return x.");
HZ("la2",
"Two Sum with a dict from value to index, filled as you go.",
"If the current value is stored before the check, it can match itself (3 + 3 when there's only one 3).",
"Check whether target − x is in seen first; only then store seen[x] = i.");
HZ("h1",
"A dict answers \"have I seen this value, and where?\" in O(1). For a number x, the number it needs is <code>target - x</code>.",
"Instead of checking every pair (O(n²)), remember each number's index as you go; when the partner of the current number is already remembered, you've found the answer in one pass.",
"Loop with <code>enumerate</code>; compute <code>partner = target - x</code>; if partner is in the dict, return <code>[dict[partner], i]</code>; otherwise store <code>dict[x] = i</code>.");
HZ("h2",
"Counting with a dict (or Counter), then a second pass in the original order.",
"You can't know a character is unique until you've seen the whole string, so count first, then look for the first count of 1.",
"Pass 1: count every character. Pass 2: enumerate the string and return the first index whose character has count 1; return −1 if none.");
HZ("a6",
"Two dicts can enforce a one-to-one mapping: s → t and t → s.",
"Each pair (a, b) must agree with any earlier mapping in both directions; a mismatch either way means two letters map to the same letter or one letter maps to two.",
"Zip the strings; if s_to_t has a with a value other than b, or t_to_s has b with a value other than a, return False; otherwise record both and continue. Return True.");
HZ("la3",
"Counting with a dict, then choosing the best key by (count, value).",
"The winner has the biggest count; when counts tie, the smaller value wins, so the comparison needs both parts.",
"Count every value; walk the dict and replace best when the count is higher, or equal with a smaller value. Return best.");
HZ("a10",
"A one-to-one mapping checked with two dicts (letter → word and word → letter).",
"The pattern and words must have the same length, and every pair (letter, word) must agree with earlier pairs in both directions.",
"Split the sentence; return False if the lengths differ; for each (p, w), fail if either dict already maps it to something else, otherwise record both. Return True.");
HZ("a3",
"A set gives O(1) checks for \"is x + 1 here?\".",
"Only start counting at a number that begins a run (x − 1 is not in the set). Each run is then walked once, so the whole thing is O(n).",
"Put the numbers in a set; for each x with x − 1 missing, count up while x + length is in the set; keep the longest length.");
HZ("bdsa-hashing-2",
"Sorting with a key; a tuple key sorts by its first part, then breaks ties with the second.",
"\"Most common first, then alphabetical\" is the key (−count, word): negating the count makes bigger counts sort first.",
"Get the the given counts, sort the distinct words by (−c[w], w) and return the first k.");
HZ("h7",
"A multiset of available letters: a Counter of the magazine.",
"Each letter of the note uses up one copy from the magazine. If a needed letter has no copies left, the note can't be built.",
"Count the magazine; for each letter of the note, return False if its count is 0, otherwise decrease it. Return True at the end.");
HZ("h4",
"Anagrams have the same letter counts. A dict (or Counter, or a 26-slot list) counts letters in O(n). Different lengths can never be anagrams.",
"Count the letters of s, then walk t and use them up: if t needs a letter that has run out (count 0 or missing), they're not anagrams. With equal lengths, never running out means every count ends at exactly 0.",
"If the lengths differ return False; count s's letters; for each letter of t, return False if its count is 0, otherwise subtract 1; return True.");
HZ("bdsa-hashing-3",
"Counts first, then a second pass in the original order.",
"A word is unique only if its total count is 1, which you only know after counting everything.",
"Count the words; loop over the list in order and return the first word with count 1; otherwise return None.");
HZ("a1",
"Counting with a Counter; picking the top k by sorting, a heap, or bucket sort by frequency.",
"Counts can't exceed n, so you can put each value in a bucket indexed by its count and read buckets from high to low, which is O(n). <code>most_common(k)</code> is the short version.",
"Count the values; make n + 1 empty buckets; put each value in buckets[count]; walk counts from n down to 1, collecting values until you have k.");
HZ("h6",
"Two words are anagrams when they contain the same letters the same number of times, so they become identical when their letters are sorted. A dict of lists (or <code>defaultdict(list)</code>) groups items by a key.",
"Use a signature that all anagrams share, such as the sorted letters joined into a string (or a tuple of 26 counts), as the dict key. Each word goes into the list for its signature, so every group is collected in one pass.",
"Make a dict from signature to list; for each word compute its signature and append the word to that list; return the dict's values as a list.");
HZ("lx18",
"Points on one line through a fixed point share a slope. A slope stored exactly as a reduced fraction (dy, dx) with <code>math.gcd</code> avoids float rounding.",
"Fix each point as an anchor and group every later point by its slope from the anchor; the biggest group plus the anchor is a line. The sign must be normalised so (1, 2) and (−1, −2) count as the same slope.",
"For each i: an empty dict; for each j &gt; i: dx, dy divided by their gcd, flip both signs if dx &lt; 0 (or dx is 0 and dy &lt; 0), count the pair. best = max(best, largest count + 1). Return best (or n if n ≤ 2).");
// ==== dsa.strings ====
HZ("xb14",
"<code>ord(ch) - ord(\"a\")</code> maps a lowercase letter to 0–25. Two pointers from the ends compare characters without building a reversed copy. Strings are immutable, so build output as a list of pieces and join once.",
"For anagrams, the letters of a add and the letters of b subtract; equal letter counts cancel out exactly. The palindrome loop skips non-alphanumeric characters on either side, then compares the lowercase forms. In <code>compress</code>, j runs to the end of the current run, so its length is the distance from i.",
"Blanks: <code>ord(y)</code>; 0; <code>lower</code>; <code>j - i</code>; the empty string <code>\"\"</code>.");
HZ("ls4",
"Slicing: <code>s[a:b]</code> is a up to b − 1, negative indexes count from the end, and a step takes every k-th character.",
"Work out each piece separately and then glue them: s[2:5], s[−1], and s[::4] (indexes 0, 4, 8).",
"\"interview\": s[2:5] = \"ter\", s[−1] = \"w\", s[::4] = \"irw\". Return the joined string.");
HZ("st12",
"<code>split()</code> with no argument drops leading, trailing and repeated spaces.",
"The last word is the last element of the split list.",
"Return len(s.split()[-1]). (Without split: walk back past spaces, then count letters.)");
HZ("ls2",
"<code>isalnum</code> keeps letters and digits; <code>lower</code> makes case not matter.",
"The palindrome test should run on a cleaned version: only letters and digits, all lowercase.",
"Build the cleaned list from the characters that are alphanumeric, lowercased; compare it with its reverse.");
HZ("st9",
"A number's digits as a string, and slicing to reverse it.",
"A negative number can't be a palindrome (the minus sign has no mirror), and str handles that automatically.",
"s = str(x); return s == s[::-1]. (Without strings: reverse half of the digits arithmetically.)");
HZ("bdsa-strings-1",
"String methods: <code>lower</code>, <code>isalnum</code>, and <code>split()</code> with no argument (which drops all runs of spaces).",
"Filter the characters first (keep letters, digits and spaces), then <code>split()</code> + <code>\" \".join</code> collapses repeated spaces and trims both ends.",
"Lowercase, keep only alphanumeric characters and spaces, then join the split pieces with single spaces.");
HZ("st10",
"The substring test <code>in</code>, and the trick that every rotation of s1 appears inside s1 + s1.",
"If s2 has the same length as s1 and appears inside s1 doubled, it's a rotation.",
"Return len(s1) == len(s2) and s2 in s1 + s1.");
HZ("st2",
"One pointer into s, advanced while you scan t (a greedy match).",
"Matching each character of s at its earliest chance in t never hurts later matches.",
"i = 0; for each ch in t, if i &lt; len(s) and s[i] == ch, i += 1. Return i == len(s).");
HZ("ls1",
"<code>split()</code> to get the words, string slicing and <code>upper</code>/<code>lower</code>, and <code>join</code>.",
"Each word becomes its first letter in capitals plus the rest in lowercase; split/join also removes extra spaces.",
"Split; for each word append w[0].upper() + w[1:].lower(); join with single spaces.");
HZ("st5",
"Slicing compares a window of the haystack with the needle.",
"Only start positions 0..len(haystack) − len(needle) can fit the needle.",
"For each start i in that range, if haystack[i:i + n] == needle return i. Return −1. (KMP makes it O(n + m).)");
HZ("st1",
"<code>str.startswith</code>, and the fact that the common prefix can only shrink.",
"Start with the first word as the candidate prefix; every other word may force it to get shorter.",
"prefix = first word; for each other word, while it doesn't start with prefix, drop the last character of prefix. Return prefix (empty input gives \"\").");
HZ("bdsa-strings-2",
"Two pointers from both ends compare characters without a reversed copy; reuse the given <code>normalize</code>.",
"Normalise and remove the spaces, then the text is a palindrome if every mirrored pair matches.",
"t = normalize(s) without spaces; i at 0, j at the end; while i &lt; j, return False on a mismatch, else move both inward. Return True.");
HZ("st4",
"A dict of symbol values, and the subtraction rule (IV = 4, IX = 9).",
"A symbol smaller than the one after it is subtracted; otherwise it's added.",
"total = 0; for each index i, if the next symbol exists and is bigger, subtract this value, else add it. Return total.");
HZ("ls3",
"<code>ord</code>/<code>chr</code> and the modulo operator for wrapping around 26 letters.",
"Turn a lowercase letter into 0–25, add k, wrap with % 26, then turn it back into a letter; other characters stay as they are.",
"For each ch: if it's a–z, pos = ord(ch) − ord(\"a\") and append chr((pos + k) % 26 + ord(\"a\")); else append ch. Join.");
HZ("st6",
"Counting runs of equal characters; building output in a list and joining once.",
"A run ends when the character changes; then you write the character and its count. The final run has no change after it, so write it after the loop.",
"count = 1; for i from 1: same as previous → count += 1, else append previous char + count and reset. Append the last run, join.");
HZ("st11",
"Adding column by column from the right with a carry, as by hand.",
"Each column adds the two bits (if present) and the carry: the result bit is total % 2 and the new carry is total // 2. Keep going while either string has digits or a carry remains.",
"i, j at the ends, carry 0; loop while i ≥ 0 or j ≥ 0 or carry: add the available bits, append total % 2, update carry. Reverse and join.");
HZ("st7",
"Two pointers for palindromes, plus a helper that checks a range.",
"At the first mismatch, one of the two characters must be the deleted one, so try skipping the left one or the right one and check the rest.",
"Move l and r inward while equal; on a mismatch return is_pal(l + 1, r) or is_pal(l, r − 1). If they meet, return True.");
HZ("ls5",
"Length-prefix encoding: write each string's length and a separator before it.",
"Because the decoder reads the length first, it knows exactly how many characters to take, so # or digits inside a string can't confuse it.",
"encode: join len(w) + \"#\" + w for every string. decode: from position i, find the next \"#\", read the length before it, take that many characters after it, and move i past them.");
HZ("ls6",
"Scanning a string with an index and building a number digit by digit (n = n * 10 + digit).",
"Do it in stages: skip spaces, read one optional sign, read digits until something else appears; then clamp to the 32-bit range.",
"i = 0; skip spaces; if s[i] is + or −, set the sign and move on; while digits, accumulate; return max(−2³¹, min(2³¹ − 1, sign * n)).");
HZ("st8",
"Expand around a centre: every palindrome mirrors around a middle character or a gap between two characters.",
"There are 2n − 1 centres. From each, grow outwards while the ends match; the longest found overall is the answer. That's O(n²) time and O(1) memory.",
"For each i, expand(i, i) and expand(i, i + 1); expand moves l left and r right while s[l] == s[r] and returns s[l + 1:r]. Keep the longest.");
HZ("st3",
"Two pointers from both ends on a list of characters (strings are immutable); a set of vowels.",
"Move each pointer inward until it sits on a vowel, then swap the two vowels and move both.",
"chars = list(s); l, r at the ends; skip non-vowels on each side; swap when both are vowels. Join and return.");
HZ("st13",
"Cleaning text (replace punctuation, lowercase), a set of banned words, and a Counter.",
"Turn punctuation into spaces so words separate properly, ignore banned words, and the most common of the rest is the answer.",
"Replace each of !?',;. with a space; lowercase and split; filter out banned; return the top word of the Counter.");
HZ("bdsa-strings-3",
"A dict from a canonical key to a list of words; anagrams share their sorted letters.",
"The key must ignore case, punctuation and spaces, so build it from the normalised word with spaces removed, then sorted. The output needs each group sorted and the list of groups sorted.",
"For each word: key = sorted letters of normalize(w) without spaces; append w to groups[key]. Return sorted(sorted(g) for each group).");
HZ("st14",
"Splitting a log into (identifier, rest) with <code>split(\" \", 1)</code>, and sorting by a tuple key. Python's sort is stable.",
"Letter-logs sort by content, then identifier; digit-logs keep their original order, which you get by simply not sorting them.",
"Separate the logs: digit-logs to one list, letter-logs as (rest, ident, log) to another. Sort the letter tuples, then return their logs followed by the digit-logs.");
HZ("lx19",
"Greedy line filling, then distributing spaces with <code>divmod</code>; <code>str.ljust</code> pads on the right.",
"A word fits on the current line if the letters so far, one space per existing word, and the new word fit in width. For a full line, the extra spaces divided by the gaps gives an even share q, and the first r gaps get one more. The last line and one-word lines are just left-justified.",
"Pass 1: build lists of words per line. Pass 2: for each line, if it's the last or has one word, join with single spaces and ljust; else compute spaces = width − letters, q, r = divmod(spaces, gaps) and join with q (+1 for the first r gaps) spaces.");
// ==== dsa.two ====
HZ("xb15",
"On sorted data, the left pointer moves to bigger values and the right pointer to smaller ones. A reader/writer pair moves in the same direction: the reader visits everything, the writer marks where the next kept item goes.",
"The loop must stop when the pointers meet, or one item is added to itself. If the sum is too small, the left value can't be in any answer, so the left pointer moves right (and the other way round when too big). In <code>dedupe</code>, advancing the writer for every item counts duplicates too.",
"Use <code>i &lt; j</code>; swap the two moves (too small → <code>i += 1</code>, too big → <code>j -= 1</code>); indent <code>w += 1</code> inside the <code>if</code>.");
HZ("lt4",
"Reader (r) and writer (w) pointers: the swap moves each non-zero to the front.",
"Trace it: each non-zero is swapped to position w, then w grows; the zeros drift to the end.",
"Non-zeros 1, 3, 12 end at the front, w ends at 3, so the tuple is (3, [1, 3, 12, 0, 0]).");
HZ("t3",
"Reader/writer pointers: the reader visits everything, the writer marks where the next non-zero goes.",
"Swapping each non-zero into the writer's slot keeps the non-zeros in order and pushes the zeros toward the end.",
"write = 0; for each read index: if nums[read] != 0, swap it with nums[write] and write += 1. Return nums.");
HZ("t2",
"Swapping in place with two pointers from the ends.",
"Swapping the outermost pair and moving both pointers inward reverses the list in n/2 swaps.",
"l = 0, r = n − 1; while l &lt; r: swap chars[l] and chars[r], l += 1, r −= 1. Return chars.");
HZ("t10",
"Reader/writer filtering in place.",
"Every value not equal to val is kept by copying it to the writer's slot; the writer's final position is the count kept.",
"write = 0; for x in nums: if x != val, nums[write] = x and write += 1. Return write.");
HZ("t4",
"Reader and writer on a sorted list.",
"A value is new when it differs from the previous one; only then copy it to the writer's position.",
"If empty return 0; write = 1; for read from 1: if nums[read] != nums[read − 1], nums[write] = nums[read], write += 1. Return write.");
HZ("t9",
"Two pointers from both ends; the largest square is at one of the ends of a sorted list (negatives included).",
"Fill the output from the back: compare absolute values at the ends and place the bigger square in the next slot from the right.",
"out = [0] * n; for pos from n − 1 down to 0: take the end with the bigger absolute value, square it into out[pos], move that pointer. Return out.");
HZ("lt1",
"Two pointers from both ends on a sorted list.",
"Too small a sum needs a bigger value (move the left pointer right); too big needs a smaller one (move the right pointer left). Stop when they meet.",
"L, R at the ends; while L &lt; R: equal → True; smaller → L += 1; bigger → R −= 1. Return False.");
HZ("bdsa-two-1",
"Two pointers from both ends of a sorted list.",
"Too small a sum means the left value can't be used with anything, so move left; too big means move right.",
"i, j at the ends; while i &lt; j: return (i, j) on a match; s &lt; t → i += 1; else j −= 1. Return None.");
HZ("bdsa-two-2",
"Reader and writer pointers moving in the same direction.",
"In a sorted list duplicates sit together, so a value is new exactly when it differs from the last value written.",
"Copy the list; w = 1; for r from 1: if a[r] != a[w − 1], write a[w] = a[r] and w += 1. Return a[:w].");
HZ("t1",
"Two pointers, one from each end, can compare characters moving inward. <code>isalnum()</code> picks out letters and digits; <code>lower()</code> ignores case.",
"Skip anything that isn't a letter or digit on either side, then compare the two characters case-insensitively. A mismatch means no; if the pointers meet, it's a palindrome. This avoids building a cleaned copy.",
"Set left to 0 and right to the end; while left < right: move left past non-alphanumerics, move right past non-alphanumerics, return False if the lowercase characters differ, otherwise step both inward; return True.");
HZ("t8",
"Two pointers from both ends; area = width × shorter height.",
"The shorter wall limits every container that keeps it, and those are all narrower, so it can be discarded: move the pointer at the shorter wall.",
"l, r at the ends; update best with (r − l) × min(height[l], height[r]); move the shorter side inward; repeat while l &lt; r.");
HZ("lt2",
"Two pointers on sorted data, tracking the best sum by its distance to the target.",
"If the sum is below the target, only moving the left pointer right can bring it closer; above the target, move the right pointer left.",
"best = first pair sum; while L &lt; R: update best if closer; s &lt; target → L += 1, else R −= 1. Return best.");
HZ("lt7",
"Three pointers (Dutch national flag): low, mid and high.",
"Everything before low is 0, between low and mid is 1, after high is 2. Look at nums[mid]: 0 swaps to low, 1 stays, 2 swaps to high (and isn't advanced past, because the swapped-in value is unchecked).",
"low = mid = 0, high = n − 1; while mid ≤ high: 0 → swap with low, low += 1, mid += 1; 1 → mid += 1; 2 → swap with high, high −= 1. Return nums.");
HZ("t6",
"Two pointers, one per sorted list.",
"Repeatedly take the smaller front item; when one list runs out, the rest of the other is already sorted.",
"i = j = 0; while both have items, append the smaller and advance that pointer; then extend with a[i:] and b[j:].");
HZ("lt3",
"Two pointers, one per sorted list, like the merge step.",
"Equal items are common (take one from each, so repeats count correctly); otherwise the smaller one can't match anything later in the other list.",
"While both pointers are inside: equal → append and move both; a[i] &lt; b[j] → i += 1; else j += 1.");
HZ("t5",
"Two pointers from both ends on sorted input (O(1) extra space).",
"Too small → move left; too big → move right. The answer is 1-based.",
"l, r at the ends; on a match return [l + 1, r + 1]; adjust the pointer by comparing the sum with the target.");
HZ("lt5",
"Sort, fix one number, two pointers on the rest (as in 3Sum); track the closest sum.",
"For a fixed first value, a sum below the target needs a bigger value (move L) and above needs a smaller one (move R). An exact match can't be beaten.",
"Sort; best = sum of the first three; for each i squeeze L/R, updating best when |s − target| is smaller, returning s on an exact hit. Return best.");
HZ("t7",
"Sorting, then fix one number and two-pointer the rest; skipping duplicates.",
"For each first value, look for two later values summing to its negative. Equal first values, and equal values after a match, would repeat triples, so skip them.",
"Sort; for each i (skip if equal to nums[i − 1]): l = i + 1, r = end; move l or r by the sign of the sum; on 0, record and move l past duplicates. Return the triples.");
HZ("bdsa-two-3",
"Sort first; then two pointers closing in from both ends find pairs for a fixed first value.",
"Fix a[i] and look for two values in the rest summing to t − a[i]. Skip repeated values for the first item and after each found pair, so no triplet repeats.",
"Sort; for each i (skipping a value equal to the previous one), squeeze lo/hi over the rest; on a match record the triple and move both pointers past duplicates. Return the list.");
HZ("lx20",
"Three pointers, one per sorted list; the spread of a choice is max − min.",
"To shrink the spread you must raise the minimum, so advance the pointer that points at the smallest value. Raising anything else can only grow the max.",
"While all three pointers are inside their lists: update best with max − min of the three values (return 0 early if it's 0), then advance the pointer holding the minimum. Return best.");
// ==== dsa.window ====
HZ("xb16",
"A fixed window adds the entering item and subtracts the leaving one. A variable window grows on the right every step and shrinks from the left while it breaks the rule. A dict of counts tracks which characters are inside; a key whose count hits 0 must be deleted so <code>len(counts)</code> stays the number of distinct characters.",
"When item i enters a size-k window, item i − k leaves. In <code>longest_k_distinct</code>, shrink until there are at most k distinct characters (a loop, not one step), then record the window's length. In <code>shortest_at_least</code> the record happens inside the shrink loop, because every window that reaches t is a candidate; then drop the leftmost item.",
"Blanks: <code>i - k</code>; <code>while</code>; <code>s[left]</code>; <code>right - left + 1</code>; <code>left</code>.");
HZ("lsw3",
"Slices and a generator: <code>sum(nums[i:i + k])</code> for every start i.",
"List the windows of size 2: [3, −1], [−1, 4], [4, −2], [−2, 5], with sums 2, 3, 2, 3.",
"The largest is 3, so return 3.");
HZ("bdsa-window-1",
"A fixed-size sliding window that keeps a running sum.",
"When the window moves one step, item i enters and item i − k leaves, so the sum changes by a[i] − a[i − k].",
"s = best = sum of the first k; for i from k: s += a[i] − a[i − k]; best = max(best, s). Return best.");
HZ("r1",
"One pass carrying the cheapest price so far.",
"The best sale on day i uses the cheapest earlier day, so profit = price − cheapest; keep the best of those.",
"cheapest = infinity, best = 0; for each price: cheapest = min(cheapest, p); best = max(best, p − cheapest). Return best.");
HZ("lsw1",
"A fixed-size window with a running total.",
"Moving the window one step: add the new item, subtract the one that leaves (k places back).",
"total = sum of the first k; for R from k: total += nums[R] − nums[R − k]; best = max(best, total).");
HZ("sw1",
"A fixed-size window with a running sum.",
"Maximising the average of k items is the same as maximising their sum, then dividing once.",
"window = sum of the first k; slide: add nums[i], subtract nums[i − k], track the max; return best / k.");
HZ("lsw2",
"A fixed window that records a result at each position.",
"There are len(nums) − k + 1 windows. The first is recorded before the loop and each slide gives the next; check that every one is appended.",
"Record the first average; for each R from k to the end, update the total and append total / k (the append must be inside the loop).");
HZ("r3",
"A running count that resets.",
"Each 1 extends the current streak; a 0 ends it.",
"best = cur = 0; for x: if 1, cur += 1 and update best; else cur = 0. Return best.");
HZ("lsw5",
"A variable window; with non-negative numbers, shrinking never increases the sum.",
"Grow the window; while its sum is over the limit, drop items from the left. Every valid window is a candidate for the longest.",
"L = total = best = 0; for each R: total += nums[R]; while total &gt; limit, subtract nums[L], L += 1; best = max(best, R − L + 1).");
HZ("r2",
"Kadane's algorithm: the best sum of a run that ends here.",
"A run ending at x either extends the previous run or starts fresh at x, whichever is bigger; a negative running sum never helps.",
"cur = best = nums[0]; for each later x: cur = max(x, cur + x); best = max(best, cur). Return best.");
HZ("bdsa-window-2",
"A variable window plus a dict of each character's last position.",
"When the new character was already seen inside the window, the left edge must jump just past that earlier position.",
"last = {}, left = 0; for each (right, ch): if ch was seen at an index ≥ left, set left to that index + 1; store last[ch] = right; best = max(best, right − left + 1).");
HZ("bdsa-window-3",
"A variable window over positive numbers: shrinking always lowers the sum.",
"Grow the right edge; whenever the sum reaches t, the window is a candidate, so record its length and shrink from the left to look for a shorter one.",
"left = 0, s = 0, best = infinity; for each x: s += x; while s ≥ t: best = min(best, length), s −= a[left], left += 1. Return 0 if best is still infinity.");
HZ("r4",
"A variable sliding window with a dict of last-seen positions.",
"A repeat inside the window means the left edge must move just past the earlier copy; the window is then repeat-free again.",
"last_seen = {}, left = 0; for (right, ch): if ch was seen at an index ≥ left, left = that + 1; record ch; best = max(best, right − left + 1).");
HZ("sw2",
"A variable window over positive numbers; shortest windows record inside the shrink loop.",
"Once the sum reaches the target, every shrink from the left gives a shorter candidate until the sum drops below.",
"left = total = 0; for each x: total += x; while total ≥ target: record right − left + 1, subtract nums[left], left += 1. Return 0 if nothing was recorded.");
HZ("sw3",
"A variable window with letter counts and the count of the most frequent letter.",
"A window is fixable when its length minus the top letter count (the letters to change) is at most k. If it isn't, shrink from the left.",
"For each right: count the letter, update max_freq; while length − max_freq &gt; k, remove s[left] and move left; best = max(best, length). (max_freq never needs to go down, because only a bigger value can improve the answer.)");
HZ("sw6",
"A variable window that counts the zeros inside it.",
"Flipping at most k zeros means the window may contain at most k zeros; when it has more, shrink from the left.",
"left = zeros = best = 0; for each x: count a zero; while zeros &gt; k, move left (un-counting a zero if one leaves); best = max(best, right − left + 1).");
HZ("lsw4",
"A variable window with a dict of character counts; <code>len(counts)</code> is the number of distinct characters.",
"When a third kind of character enters, shrink from the left until only two kinds remain (delete a key when its count reaches 0).",
"For each R: count s[R]; while len(counts) &gt; 2, decrement s[L] (deleting at 0) and L += 1; best = max(best, R − L + 1).");
HZ("sw4",
"A fixed window of length len(s1) with a Counter, compared with s1's Counter.",
"Any rearrangement of s1 has exactly the same letter counts, so you need a window of that length whose counts match.",
"need = Counter(s1); window = counts of the first k letters; slide: add the new letter, remove the old one (deleting zero counts); return True when window == need.");
HZ("sw5",
"A fixed window of length len(p) with a Counter.",
"An anagram of p is any window with the same counts as p. Slide the window over s and compare at each position.",
"need = Counter(p); for each i: add s[i]; if i ≥ k remove s[i − k] (delete at zero); if window == need, record i − k + 1.");
HZ("lsw6",
"A monotonic deque of indexes, values decreasing from front to back; <code>collections.deque</code>.",
"A smaller value behind a bigger newer one can never be a window's maximum, so pop it from the back. The front is the current maximum, unless it has slid out of the window.",
"For each i: pop from the back while nums[back] ≤ x; append i; pop the front if it's ≤ i − k; once i ≥ k − 1, append nums[front] to the output.");
HZ("lsw7",
"A variable window with a Counter of needed characters and a count of how many are still missing.",
"Grow right until nothing is missing; then shrink from the left as far as possible while still valid, recording the shortest window. Removing a needed character makes it missing again.",
"need = Counter(t), missing = len(t); for each R: if need[ch] &gt; 0, missing −= 1; need[ch] −= 1; while missing == 0: record, then give back s[L] (if need[s[L]] becomes &gt; 0, missing += 1) and L += 1. Return the best slice or \"\".");
// ==== dsa.prefix ====
HZ("xb17",
"A prefix list holds running totals, starting at 0, so any range sum is a difference of two of them. A dict can count how often each running total has appeared. A difference array records where a change starts and where it stops.",
"<code>pre[i]</code> is the sum of a[0..i − 1], so a[i..j] is pre[j + 1] − pre[i]. A subarray ending here sums to k exactly when some earlier running total equals the current total minus k; the empty prefix (total 0) has been seen once before you start. An update on l..r adds v at l and cancels it right after r.",
"Blanks: 0; <code>j + 1</code>; 1; <code>run - k</code>; <code>r + 1</code>.");
HZ("la4",
"Prefix sums: build once in O(n), then each range sum is one subtraction.",
"For a query (i, j), the sum of nums[i..j] is prefix[j + 1] − prefix[i].",
"Build prefix starting with 0; return [prefix[j + 1] − prefix[i] for each (i, j)].");
HZ("bdsa-prefix-1",
"A prefix list: running totals with an extra 0 at the front.",
"Item i of the result is the sum of the first i numbers, so each new item is the previous one plus the next number.",
"pre = [0]; for x in a, append pre[-1] + x; return pre.");
HZ("bdsa-prefix-2",
"With pre[i] = sum of the first i items, a range sum is a difference of two prefix values.",
"Items 0..j are pre[j + 1] and items 0..i − 1 are pre[i]; subtracting leaves a[i..j].",
"Return pre[j + 1] − pre[i].");
HZ("la7",
"Turn 0 into −1 so \"equal numbers of 0s and 1s\" means \"sum 0\"; a dict of first positions of each running sum.",
"If the running sum is the same at positions j and i, the items between them sum to 0, which means balanced. For the longest, keep the first index where each sum appeared.",
"first = {0: −1}; total = 0; for (i, x): total += 1 or −1; if total in first, best = max(best, i − first[total]); else first[total] = i.");
HZ("a2",
"Prefix and suffix products: the product of everything to the left times everything to the right.",
"out[i] = (product of nums[0..i − 1]) × (product of nums[i + 1..]). Both can be built with one pass each, carrying a running product, without division.",
"out = [1] * n; left = 1; forward pass: out[i] = left, left *= nums[i]. right = 1; backward pass: out[i] *= right, right *= nums[i].");
HZ("bdsa-prefix-3",
"A running sum and a dict counting how often each running sum has appeared; seed it with {0: 1}.",
"A subarray ending at the current position sums to k exactly when an earlier running sum equals run − k. Each such earlier sum is one subarray.",
"seen = {0: 1}, run = total = 0; for each x: run += x; total += seen.get(run − k, 0); seen[run] += 1. Return total.");
HZ("la5",
"Prefix sums with a dict of how many times each running total has been seen (works with negative numbers).",
"When the running total is t, every earlier total equal to t − k starts a subarray that sums to k. Seed {0: 1} for subarrays starting at index 0.",
"count = total = 0, seen = {0: 1}; for x: total += x; count += seen.get(total − k, 0); seen[total] += 1. Return count.");
HZ("lx21",
"Prefix sums plus a dict count subarrays with a target sum in O(n); a 2-D problem can be reduced to many 1-D ones.",
"Fix a top and a bottom row. Adding the rows between them column by column gives one array, and every sub-rectangle between those rows is a subarray of it. Counting subarrays summing to target is the 1-D prefix-sum trick.",
"For each top: col = zeros; for each bottom ≥ top: add row bottom into col; run the 1-D count over col (seen = {0: 1}, add seen[run − target], record run). Sum all counts. O(R² · C).");
// ==== dsa.stack ====
HZ("xb18",
"A stack matches each closer with the most recent unclosed opener. Popping an empty list raises an error. A min stack stores, with every value, the minimum of everything at or below it.",
"A closer with nothing on the stack is an error, so check for an empty stack before popping. At the end, any opener still on the stack was never closed. The top entry (the last one) holds the minimum of the whole stack; the first entry only knows about itself.",
"Make the check <code>if not stack or stack.pop() != pairs[ch]</code>; return <code>not stack</code>; read the minimum from <code>self.items[-1][1]</code>.");
HZ("s1",
"A stack of open brackets and a dict mapping each closer to its opener.",
"Every closer must match the most recent unmatched opener (the top). Anything left open at the end is invalid.",
"For each ch: closer → fail if the stack is empty or the top isn't its opener, else pop; opener → push. Return not stack.");
HZ("lk1",
"A stack of typed letters: typing pushes, undo pops the most recent.",
"Undo on an empty editor does nothing, so check before popping.",
"For each op: \"undo\" → pop if the stack isn't empty; else push the letter (op[-1]). Join at the end.");
HZ("lk2",
"Bracket matching with a stack; a closer needs an opener on top.",
"Openers left on the stack at the end were never closed, so the final answer must check that the stack is empty.",
"Keep the loop; return <code>not st</code> instead of True.");
HZ("s3",
"A stack of kept characters.",
"A new character equal to the top cancels it (pop); otherwise it's pushed. Cancelling can expose a new pair, which the stack handles automatically.",
"For each ch: if the stack's top equals ch, pop; else push. Join the stack.");
HZ("bdsa-stack-1",
"A stack of openers and a dict from each closer to its opener.",
"Openers are pushed. A closer must match the top of the stack; an empty stack or a mismatch means unbalanced. Leftover openers at the end also mean unbalanced. Other characters are ignored.",
"For each ch: opener → push; closer → if the stack is empty or pop() isn't its pair, return False. Return not stack.");
HZ("sk7",
"A stack simulates typing: a letter is pushed, a backspace pops (if there's anything to pop).",
"Build the final text for both strings the same way, then compare.",
"Helper build(text): for ch, \"#\" → pop if not empty, else push. Return build(s) == build(t). (O(1) memory: walk both strings backwards, skipping characters.)");
HZ("s2",
"A stack of recorded scores; the last two are at <code>stack[-1]</code> and <code>stack[-2]</code>.",
"Each operation only looks at the most recent scores: + adds the last two, D doubles the last, C removes the last.",
"Loop over operations applying each rule to the stack (int(op) for numbers); return sum(stack).");
HZ("sk4",
"Split the path on \"/\" and use a stack of directory names.",
"Empty parts and \".\" mean nothing; \"..\" goes up one level (pop if possible); anything else is a directory to enter (push).",
"For each part: \"..\" → pop if the stack isn't empty; skip \"\" and \".\"; otherwise push. Return \"/\" + \"/\".join(stack).");
HZ("sk2",
"Postfix (reverse Polish) notation puts each operator after its operands, so a stack evaluates it left to right without brackets. <code>int(a / b)</code> truncates toward zero.",
"Push numbers. For an operator, pop the right operand first and then the left, compute, and push the result back. The final answer is the only value left on the stack.",
"For each token: if it's a single-character operator, <code>b = pop()</code>, <code>a = pop()</code>, push <code>a op b</code> (with <code>int(a / b)</code> for /); else push <code>int(token)</code>. Return <code>stack[0]</code>.");
HZ("sk5",
"A stack that saves the string built so far and the repeat count when a bracket opens; numbers can have several digits.",
"At \"[\" you start a fresh inner string, remembering the outer string and the count. At \"]\" the inner string is finished: repeat it and append it to the saved outer string.",
"cur = \"\", num = 0; digit → num = num*10 + d; \"[\" → push (cur, num), reset both; \"]\" → (prev, n) = pop, cur = prev + cur * n; letter → cur += ch. Return cur.");
HZ("lk5",
"A stack of surviving asteroids; collisions only happen when the top moves right (positive) and the new one moves left (negative).",
"A new left-mover keeps destroying smaller right-movers on top; it stops when it meets a bigger one (it dies) or an equal one (both die), or when there's nothing moving right on top (it survives).",
"For each r: alive = True; while alive and r &lt; 0 and stack top &gt; 0: compare sizes, pop and/or set alive = False. If alive, push r. Return the stack.");
HZ("s4",
"Store extra information with each stack entry so queries stay O(1).",
"If every entry remembers the minimum of itself and everything below it, the top entry always knows the current minimum, even after pops.",
"push(val): m = val if empty else min(val, top's min); append (val, m). pop: pop. top: stack[-1][0]. get_min: stack[-1][1].");
HZ("bdsa-stack-2",
"The same bracket stack, but with <code>enumerate</code> to know positions.",
"The first error is at the first closer that has nothing to match or the wrong opener. If the scan finishes with openers left, the error is \"at the end\", which is len(s).",
"Same loop with indexes: return i at the first bad closer; after the loop return len(s) if the stack isn't empty, else −1.");
HZ("bdsa-stack-3",
"Reverse Polish notation is evaluated with a stack of numbers; <code>int(a / b)</code> truncates toward zero.",
"Numbers are pushed. An operator pops the right operand first, then the left, and pushes the result. At the end one number remains.",
"For each token: if it's + − * /, b = pop(), a = pop(), push a op b (int(a / b) for /); else push int(token). Return stack[0].");
HZ("lx22",
"Largest rectangle in a histogram with a monotonic stack, and building one histogram per row.",
"For each row, a column's height is how many 1s stack up ending at this row (0 if this cell is 0). The largest rectangle of 1s whose bottom is this row is the largest rectangle in that histogram.",
"heights = zeros; for each row: update heights (+1 for '1', else 0); best = max(best, largest_in_histogram(heights)). The histogram helper uses a stack of (start, height) with a 0 sentinel.");
// ==== dsa.queue ====
HZ("xb20",
"Two stacks make a queue because popping everything from one stack onto another reverses the order, putting the oldest item on top. A deque of timestamps can track a sliding time window: drop old ones from the front, then the length is the count.",
"The transfer must pop from the end of the inbox (its top), not the front. The queue's size counts both lists. For the window (t − window, t], a timestamp equal to t − window has expired, so the drop condition must include equality.",
"Use <code>self.inbox.pop()</code> in the transfer loop; return <code>len(self.inbox) + len(self.outbox)</code>; drop while <code>self.times[0] &lt;= t - self.window</code>.");
HZ("bdsa-queue-1",
"<code>collections.deque</code> and its O(1) <code>popleft</code>.",
"Serving k people means taking k from the front, or everyone if fewer are waiting.",
"q = deque(names); served = [q.popleft() for _ in range(min(k, len(q)))]; return served, list(q).");
HZ("lk6",
"A queue (deque) of recent ping times; old ones leave from the front.",
"Times arrive in increasing order, so once a ping is older than t − 3000 it will never count again.",
"For each t: append t; while q[0] &lt; t − 3000, popleft; append len(q) to the output.");
HZ("bdsa-queue-2",
"A deque as a circle: <code>rotate(-n)</code> moves n people from the front to the back.",
"Moving the front person to the back k − 1 times then removing the front is the Josephus elimination; repeat until one remains.",
"If empty return None; q = deque(names); while len(q) &gt; 1: q.rotate(−(k − 1)); q.popleft(). Return q[0].");
HZ("pc8",
"A deque holding the last size values, plus a running total.",
"Each new value enters the window; if the window is too big, the oldest leaves. Keeping the total up to date makes each average O(1).",
"next(val): append val and add it to total; if len &gt; size, subtract popleft(); return total / len(window).");
HZ("sk6",
"Two stacks: an inbox for pushes and an outbox for pops; moving one onto the other reverses the order.",
"Only refill the outbox when it's empty, by moving everything from the inbox. Each item moves once, so every operation is amortised O(1).",
"push → inbox.append. pop/peek → if the outbox is empty, move all of the inbox onto it; then pop/peek the outbox. empty → both lists empty.");
HZ("lk7",
"Breadth-first search with a queue and a seen set; each state is a number.",
"BFS reaches numbers in order of step count, so the first time target is taken from the queue is the fewest steps. Numbers above target can be skipped, because both moves only increase the value.",
"q = deque([(start, 0)]), seen = {start}; pop from the front; if x == target return d; push x + 1 and x * 2 (if ≤ target and unseen) with d + 1. Return −1.");
HZ("pc9",
"A deque of allowed request times; a sliding time window (t − window, t].",
"Before deciding, drop times that have left the window. If fewer than max remain, allow the request and record it; rejected requests aren't recorded.",
"allow(t): while times and times[0] ≤ t − window: popleft; if len(times) &lt; max: append t, return True; return False.");
HZ("oc6",
"A deque of hit timestamps; a sliding time window.",
"get_hits(t) counts hits in (t − 300, t]: drop timestamps ≤ t − 300 from the front, then the deque's length is the answer.",
"hit(t): append t. get_hits(t): while the front ≤ t − 300, popleft; return len(hits).");
HZ("bdsa-queue-3",
"A monotonic deque of indexes whose values decrease from front to back.",
"A value smaller than a newer one can never be a window's maximum again, so pop it from the back. The front is the maximum, unless its index has slid out of the window.",
"For (i, x): pop from the back while a[back] ≤ x; append i; if dq[0] ≤ i − k, popleft; once i ≥ k − 1, append a[dq[0]].");
HZ("lx23",
"Prefix sums, and a monotonic deque of indexes with increasing prefix values (sliding windows fail with negative numbers).",
"A subarray (j, i] has sum pre[i] − pre[j]. For each i, the useful starts j are at the deque's front: pop them while pre[i] − pre[front] ≥ k (each gives a candidate, and later i can only be longer). Before adding i, pop from the back any index with prefix ≥ pre[i]: i is a later and lower start, so it's always better.",
"Build pre; for (i, p) in pre: while dq and p − pre[dq[0]] ≥ k: best = min(best, i − popleft()); while dq and pre[dq[-1]] ≥ p: pop(); append i. Return best or −1.");
