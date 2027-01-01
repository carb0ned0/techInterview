// ==== dsa.trie ====
HZ("xb32",
"A trie stores one letter per level. Keeping a count in each node turns \"how many words start with p?\" into a walk of len(p) steps. The keys \"#\" and \"$\" are bookkeeping, not letters, so the DFS must skip them.",
"<code>add</code> bumps the count of every node on the word's path. <code>count_prefix</code> walks the prefix and reads the count where it stops. <code>words_with</code> walks to the prefix node and does a DFS below it, visiting children in sorted order so the words come out alphabetically; a node with the end marker is a complete word.",
"Blanks: <code>1</code>; <code>0</code>; <code>\"$\"</code>; <code>+</code>.");
HZ("lx6",
"A trie where every node stores a count of the words passing through it.",
"Insert each word, adding 1 to the root and to each node on its path. Then the answer is the count at the node where the prefix ends, or 0 if the walk falls off the trie.",
"For each word: root count += 1; for each letter: node = setdefault(letter, new node with count 0); node count += 1. Walk the prefix; return the count there, or 0 if a letter is missing.");
HZ("bdsa-trie-1",
"Nested dicts, one level per letter, with <code>node.setdefault(ch, {})</code> to create children, and an end marker \"$\".",
"Building follows each word's letters, creating nodes as needed, and marks the last node. Looking up follows the same path; the word exists only if the walk succeeds <i>and</i> the final node has the marker.",
"build_trie: for each word walk/create the nodes, then node[\"$\"] = True. has_word: walk the letters, return False if one is missing; finally return whether \"$\" is in the node.");
HZ("ad5",
"A trie, plus a recursive search that branches on \".\".",
"Normal letters follow one child. A \".\" can be any letter, so the search must try every child at that position (skipping the end-marker key). A match needs the end marker after the last character.",
"add_word: standard insert with \"$\". search: go(node, i): if i == len(word) return \"$\" in node; if word[i] == \".\": return any(go(child, i + 1) for each letter child); else go into that child if it exists, otherwise False.");
HZ("ad1",
"A trie of nested dicts with an end marker, and one helper that walks a string.",
"search and starts_with differ only at the end: both walk the letters; search also requires the end marker, starts_with only that the walk didn't fall off.",
"insert: walk with setdefault and set \"$\" at the end. _walk(s): follow the letters, returning None if one is missing. search: node is not None and \"$\" in node. starts_with: node is not None.");
HZ("bdsa-trie-2",
"Walking to the prefix node, then a DFS below it that visits children in sorted order.",
"Every word under the prefix node starts with the prefix. Visiting children alphabetically (skipping the \"$\" key) produces the words in alphabetical order, and a word ending at a node comes before longer words through it. Stop once you have 3.",
"Build the trie; walk the prefix (return [] if it falls off). DFS(node, word): if 3 found, stop; if \"$\" in node, add word; for each letter in sorted children: DFS(child, word + letter).");
HZ("bdsa-trie-3",
"A trie of the roots, and walking each sentence word through it until the first end marker.",
"The shortest root that is a prefix of a word is the first \"$\" you meet while walking that word's letters. If the walk falls off the trie before any marker, the word stays as it is.",
"Build the trie of roots. For each word: walk its letters; if a letter is missing, stop and keep the word; if the node now has \"$\", use word[:i + 1] and stop. Join the results with spaces.");
HZ("ad2",
"Sorting the products, and <code>bisect.bisect_left</code> to find where a prefix would go.",
"In a sorted list, all words starting with a prefix sit together, beginning at the position where the prefix itself would be inserted. So the first 3 candidates are the next 3 words, as long as they really start with the prefix. (A trie with a sorted DFS works too.)",
"Sort products. For each typed letter extend the prefix; i = bisect_left(products, prefix); add [p for p in products[i:i + 3] if p.startswith(prefix)].");
HZ("ad7",
"A trie of the words, and one DFS from every cell that walks the trie and the board together.",
"Instead of searching for each word separately, follow the trie while moving across the board: if the current letter isn't a child of the current trie node, stop. Storing the whole word at its end node lets you record it when you reach that node (then remove the marker to avoid duplicates).",
"Build the trie with node[\"$\"] = word. dfs(r, c, node): letter = board[r][c]; child = node.get(letter); stop if none; if \"$\" in child: record and delete it; mark the cell, recurse into the 4 neighbours with child, unmark. Start from every cell; return the found words sorted.");
// ==== dsa.strmatch ====
HZ("xb48",
"KMP never moves back in the text; after a full match it falls back along the failure table so overlapping matches are found. A rolling hash treats the window as a number in base 256: sliding means subtracting the leaving character times base^(m − 1), multiplying by the base, and adding the new character. A string is a repeated block when its longest border L is positive and len(s) − L divides len(s).",
"<code>kmp_all</code> resets k to 0 after a match, throwing away the overlap, so \"aaaa\" finds \"aa\" only at 0 and 2. <code>rk_find</code> never removes the old character, so after the first window the hash no longer matches any real window. <code>repeated_block</code> forgets L &gt; 0: with no border, len(s) − L is len(s), which always divides itself.",
"Fixes: <code>k = f[k - 1]</code>; <code>ht = ((ht - ord(text[i]) * high) * base + ord(text[i + m])) % mod</code>; <code>return L &gt; 0 and len(s) % (len(s) - L) == 0</code>.");
HZ("lx14",
"Slicing and comparing at every start position.",
"Positions 0 to len(text) − len(p) are possible starts. Checking each one with a slice finds overlapping matches automatically. An empty pattern returns [] by definition here.",
"If not p: return []. m = len(p). Return [i for i in range(len(text) − m + 1) if text[i:i + m] == p].");
HZ("bdsa-strmatch-1",
"Matching the pattern against itself with a pointer k (the current border length).",
"At position i, try to extend the current border: if p[i] == p[k], the border grows by one. On a mismatch, fall back to the next shorter border, f[k − 1], and try again, until k is 0.",
"f = [0] * len(p); k = 0. For i from 1: while k and p[i] != p[k]: k = f[k − 1]; if p[i] == p[k]: k += 1; f[i] = k. Return f.");
HZ("dx13",
"The KMP failure table and one left-to-right scan of the text.",
"Build lps for the pattern. While scanning the text, a mismatch falls back to lps[j − 1] instead of restarting, so the text pointer never moves backwards. When j reaches the pattern length, a match ends at i.",
"If not pattern: return 0. Build lps. j = 0; for i, ch in text: while j and ch != pattern[j]: j = lps[j − 1]; if ch == pattern[j]: j += 1; if j == m: return i − m + 1. Return −1.");
HZ("bdsa-strmatch-2",
"The failure table plus a single scan of the text.",
"k is how many pattern characters currently match. On a mismatch k falls back along the table; on a match it grows. When k reaches len(p), record a match and fall back to f[k − 1] so overlapping matches are still found.",
"If not p: return []. f = failure(p); k = 0. For i, ch: while k and ch != p[k]: k = f[k − 1]; if ch == p[k]: k += 1; if k == len(p): append i − len(p) + 1; k = f[k − 1].");
HZ("bdsa-strmatch-3",
"The last value of the failure table, L = failure(s)[−1].",
"If s is a block repeated several times, its longest border is everything except one block, so len(s) − L is the block length. The answer is True when L &gt; 0 and that block length divides len(s).",
"L = failure(s)[−1]. Return L &gt; 0 and len(s) % (len(s) − L) == 0.");
HZ("dx14",
"A rolling hash of 2 bits per letter, and two sets (seen hashes, repeated strings).",
"A 10-letter window over A, C, G, T fits in 20 bits. Shift in the new letter's code and mask to 20 bits to drop the letter that left: O(1) per window, and no collisions. The first time a hash repeats, record the substring.",
"code = {A: 0, C: 1, G: 2, T: 3}; mask = (1 &lt;&lt; 20) − 1. For i, ch: h = ((h &lt;&lt; 2) | code[ch]) &amp; mask; once i ≥ 9: if h in seen: add s[i − 9:i + 1] to found; else add h to seen. Return sorted(found).");
HZ("lx44",
"The KMP failure table of s + \"#\" + reversed(s).",
"The last value of that table is the length of the longest prefix of s that equals a suffix of reversed(s), which is the longest palindromic prefix of s. The \"#\" stops a match from running across the middle. Whatever comes after that prefix must be mirrored in front.",
"t = s + \"#\" + s[::−1]; build its failure table f. keep = f[−1] (0 for an empty s). Return s[keep:][::−1] + s.");
// ==== dsa.dp2 ====
HZ("xb37",
"2-D DP: one table entry per pair of indexes (a grid cell, or prefix lengths of two strings), filled so that the entries it needs are already done. Subset sum is a knapsack with yes/no values, squashed into one array.",
"Cell (r, c) of the grid is reached from above or from the left; edge cells have only one option. In LCS, a match extends dp[i − 1][j − 1] by one, otherwise you drop a character from one string and keep the larger result. In subset sum, s becomes reachable if s − x was reachable before x was considered, which is why the loop runs from high to low.",
"Blanks: <code>r - 1</code>; <code>1</code>; <code>max</code>; <code>-1</code>.");
HZ("dp5",
"paths(r, c) = paths(r − 1, c) + paths(r, c − 1), with the first row and column equal to 1.",
"Every path into a cell comes from above or from the left, so the counts add. Each row depends only on the row above, so one row updated left to right is enough.",
"row = [1] * n. Repeat m − 1 times: for c in 1..n − 1: row[c] += row[c − 1]. Return row[−1]. (Or the formula C(m + n − 2, m − 1).)");
HZ("dp8",
"The LCS table: dp[i][j] for the prefixes a[:i] and b[:j].",
"A match extends the diagonal by one; a mismatch takes the better of skipping a character in a or in b.",
"dp of size (len(a) + 1) × (len(b) + 1), all 0. Fill with: match → dp[i − 1][j − 1] + 1, else max(dp[i − 1][j], dp[i][j − 1]). Return dp[−1][−1].");
HZ("bdsa-dp2-1",
"A (len(a) + 1) × (len(b) + 1) table where dp[i][j] is the LCS of a[:i] and b[:j].",
"If the last characters match, they extend the LCS of both shorter prefixes by one. If not, one of them isn't used: take the better of dropping a's last character or b's. Row 0 and column 0 are 0 (empty prefix).",
"For i in 1..len(a), j in 1..len(b): if a[i − 1] == b[j − 1]: dp[i][j] = dp[i − 1][j − 1] + 1 else max(dp[i − 1][j], dp[i][j − 1]). Return dp[−1][−1].");
HZ("bdsa-dp2-2",
"dp[i][j] = the fewest edits turning a[:i] into b[:j], with base cases dp[i][0] = i and dp[0][j] = j.",
"If the last characters are equal, no edit is needed: dp[i − 1][j − 1]. Otherwise one edit plus the best of delete (dp[i − 1][j]), insert (dp[i][j − 1]) and replace (dp[i − 1][j − 1]).",
"Fill row 0 and column 0 with 0..n and 0..m. For each i, j: equal → diagonal; else 1 + min(up, left, diagonal). Return dp[m][n].");
HZ("lx7",
"A table best[r][c] = the most coins collected on any path to cell (r, c).",
"A cell can only be reached from above or from the left, so its best total is its own coins plus the better of those two. The first row and column have only one way in.",
"best[0][0] = grid[0][0]; for each cell: best = grid + max(best above, best to the left), using only the neighbours that exist. Return best[−1][−1].");
HZ("dp9",
"The edit-distance table with base row 0..n and base column 0..m.",
"Equal last characters cost nothing (take the diagonal). Otherwise pay 1 for the cheapest of deleting from a (up), inserting into a (left) or replacing (diagonal).",
"Initialise dp[i][0] = i and dp[0][j] = j. For each i, j: equal → dp[i − 1][j − 1], else 1 + min(dp[i − 1][j], dp[i][j − 1], dp[i − 1][j − 1]). Return dp[m][n].");
HZ("lx34",
"dp[i][j] = does s[i:] match p[j:], filled from the end of both strings.",
"Check whether the current characters match (equal, or the pattern has \".\"). If the next pattern character is \"*\", either skip \"x*\" entirely (dp[i][j + 2]) or, if the current characters match, use it for one character and stay on the same pattern position (dp[i + 1][j]). Otherwise both move on one step.",
"dp[m][n] = True. For i from m down to 0, j from n − 1 down to 0: first = i &lt; m and p[j] in (s[i], \".\"); if p[j + 1] == \"*\": dp[i][j] = dp[i][j + 2] or (first and dp[i + 1][j]); else dp[i][j] = first and dp[i + 1][j + 1]. Return dp[0][0].");
HZ("bdsa-dp2-3",
"dp[i][j] = can the first i letters of a and the first j of b make the first i + j letters of c.",
"The last letter of c[:i + j] came either from a (then a[i − 1] must equal it and dp[i − 1][j] must hold) or from b (b[j − 1] equal and dp[i][j − 1]). If the lengths don't add up, the answer is False straight away.",
"If len(a) + len(b) != len(c): return False. dp[0][0] = True. For i, j (not both 0): dp[i][j] = (i &gt; 0 and dp[i − 1][j] and a[i − 1] == c[i + j − 1]) or (j &gt; 0 and dp[i][j − 1] and b[j − 1] == c[i + j − 1]). Return dp[len(a)][len(b)].");
// ==== dsa.knapsack ====
HZ("xb49",
"The 1-D knapsack array dp[c] holds the best value (or a count, or True/False) for capacity c. The loop direction decides whether an item can be reused: downwards it can't, upwards it can. Counting replaces max with +, and dp[0] = 1 because the empty choice makes 0. Equal partition is subset sum with half the total as the target.",
"<code>best_value</code> must loop downwards so dp[c − w] is still the value before this item. <code>best_unbounded</code> loops upwards from w, so dp[c − w] may already contain this item. <code>count_combos</code> starts from one way to make 0. In <code>can_split</code>, s becomes reachable if s − x was reachable without x.",
"Blanks: <code>-1</code>; <code>w</code>; <code>1</code>; <code>x</code>.");
HZ("lx15",
"A boolean list can[a] for amounts 0..amount, with can[0] = True.",
"An amount a can be made if, for some coin c ≤ a, the amount a − c can be made. Filling the list from small to large means those smaller answers are ready.",
"can = [True] + [False] * amount. For a from 1: can[a] = any(c ≤ a and can[a − c] for c in coins). Return can[amount].");
HZ("dx15",
"Unbounded knapsack counting: dp[a] = number of combinations making a, coins in the outer loop.",
"Processing one coin at a time means each combination is built in a fixed coin order, so 1 + 2 and 2 + 1 are counted once. Looping the amount upwards lets the same coin be used again.",
"dp = [1] + [0] * amount. For c in coins: for a from c to amount: dp[a] += dp[a − c]. Return dp[amount].");
HZ("bdsa-knapsack-1",
"A 1-D list dp[c] = the best value with capacity c, with the capacity loop going downwards.",
"For each item, each capacity c ≥ w may skip it (dp[c]) or take it (dp[c − w] + v). Going downwards means dp[c − w] hasn't been updated for this item yet, so it's used at most once.",
"dp = [0] * (cap + 1). For (w, v): for c from cap down to w: dp[c] = max(dp[c], dp[c − w] + v). Return dp[cap].");
HZ("dp10",
"A 1-D array dp[c] = the best value with capacity c, updated once per item.",
"For each item, every capacity c ≥ w can either skip it (dp[c]) or take it (dp[c − w] + v). Looping c downwards means dp[c − w] still describes the choices without this item, so each item is used at most once.",
"dp = [0] * (capacity + 1). For each (w, v): for c from capacity down to w: dp[c] = max(dp[c], dp[c − w] + v). Return dp[capacity].");
HZ("dp13",
"Subset sum: can some numbers add up to half of the total?",
"If the total is odd, it's impossible. Otherwise keep the set of sums you can reach (up to half the total) and extend it with each number; equal halves exist exactly when half the total is reachable.",
"total = sum(nums); if odd return False. target = total // 2; reachable = {0}; for x: reachable |= {s + x for s in reachable if s + x ≤ target}. Return target in reachable.");
HZ("dx16",
"Turning signs into a subset: the plus group must sum to (total + target) / 2.",
"If P is the plus group's sum, then P − (total − P) = target, so P = (total + target) / 2. If that isn't a whole number or |target| &gt; total, there are no ways. Otherwise count the subsets with sum P: a 0/1 knapsack with + instead of max.",
"If abs(target) &gt; total or (total + target) is odd: return 0. want = (total + target) // 2; dp = [1] + [0] * want; for x: for s from want down to x: dp[s] += dp[s − x]. Return dp[want].");
HZ("bdsa-knapsack-2",
"The full 2-D table t[i][c], and a walk back from t[n][cap].",
"t[i][c] is the best value using the first i items. Walking back from the last item: if t[i][c] differs from t[i − 1][c], item i − 1 must have been taken, so record it and subtract its weight from c.",
"Fill t with t[i][c] = max(t[i − 1][c], t[i − 1][c − w] + v when c ≥ w). Then c = cap; for i from n down to 1: if t[i][c] != t[i − 1][c]: record i − 1; c −= its weight. Return the indexes sorted.");
HZ("bdsa-knapsack-3",
"Subset sum with target half of the total.",
"If the total is odd, equal halves are impossible. Otherwise the question is whether some numbers add up to total // 2; a boolean 0/1 knapsack answers it, with the loop going downwards so each number is used once.",
"If sum(a) is odd: return False. half = sum(a) // 2; can = [True] + [False] * half; for x: for s from half down to x: can[s] = can[s] or can[s − x]. Return can[half].");
HZ("lx45",
"A 2-D knapsack count: dp[m][p] = number of crime subsets using m members with profit p (profit capped at min_profit).",
"Each crime is used at most once, so loop members downwards. Profit above min_profit is all equally good, so cap it at min_profit; then the answer is the sum of dp[m][min_profit] over all m. Take everything modulo 10⁹ + 7.",
"dp[0][0] = 1. For each crime (g, pr): for m from n down to g: for p from min_profit down to 0: q = min(min_profit, p + pr); dp[m][q] += dp[m − g][p] (mod). Return the sum of dp[m][min_profit] for all m (mod).");
// ==== dsa.twoheaps ====
HZ("xb45",
"Two heaps split the numbers at the middle: a max-heap (negated values) for the lower half and a min-heap for the upper half. Each new number passes through the lower half into the upper half, and one moves back if the upper half grew too big. The IPO-style problem pairs a sorted list (not yet affordable) with a max-heap of affordable profits.",
"<code>add</code> pushes −x into low, moves low's largest to high, and rebalances from high. With an odd count, low has the extra number, so the median is its top, negated back. In <code>best_projects</code>, every project whose required capital is ≤ the current capital w joins the ready heap before each choice.",
"Blanks: <code>-x</code>; <code>high</code>; <code>-self.low[0]</code>; <code>w</code>.");
HZ("bdsa-twoheaps-1",
"A max-heap of the lower half (negated) and a min-heap of the upper half.",
"Push each number into the lower half, move the lower half's largest into the upper half, and move one back if the upper half got bigger. Then the median is the lower top (odd count) or the average of both tops.",
"For x: heappush(low, −x); heappush(high, −heappop(low)); if len(high) &gt; len(low): heappush(low, −heappop(high)). Append float(−low[0]) or (−low[0] + high[0]) / 2.");
HZ("bdsa-twoheaps-2",
"A max-heap of the lower half and a min-heap of the upper half, plus a running sum for each.",
"Every time a number enters or leaves a heap, update that heap's sum: add it when pushed, subtract it when popped. After rebalancing, the two sums describe the lower and upper halves.",
"Keep ls and hs. On each push/pop between low and high, adjust the sums by the value moved. After each insert, append (ls, hs).");
HZ("lx11",
"<code>bisect.insort</code> to keep a sorted list, and the middle index.",
"After each insert, the median of n items is s[n // 2] for odd n, or the average of s[n // 2 − 1] and s[n // 2] for even n. Insertion is O(n) because items shift, which is why two heaps are better for long streams.",
"s = []; for x in stream: insort(s, x); n = len(s); append float(s[n // 2]) if n is odd else (s[n // 2 − 1] + s[n // 2]) / 2.");
HZ("bdsa-twoheaps-3",
"the given medians, shifted by one index.",
"The median of everything before index i is medians(stream)[i − 1]. Compute the medians once, then compare each value with factor times the previous median.",
"m = medians(stream). Return [i for i in range(1, len(stream)) if stream[i] &gt; factor * m[i − 1]].");
HZ("lx17",
"Tasks sorted by enqueue time, and a min-heap of available tasks keyed by (duration, index).",
"Whenever the CPU is free, add every task that has arrived by now to the heap and run the shortest one; time advances by its duration. If nothing is available, jump time forward to the next arrival.",
"order = indexes sorted by enqueue time; now = 0. While not all done: if the heap is empty and the next task arrives after now, set now to its arrival; push all arrived tasks as (duration, index); pop one, record its index, now += duration.");
HZ("hp6",
"Two heaps: a max-heap (negated) for the lower half and a min-heap for the upper half.",
"Keep every value in low ≤ every value in high, and the sizes equal or low one bigger. Then the median is low's top, or the average of both tops.",
"add_num: push into low, move low's largest into high, and if high is now bigger move its smallest back to low. find_median: −low[0] if sizes differ, else (−low[0] + high[0]) / 2.");
HZ("dx8",
"Projects sorted by required capital, and a max-heap of profits you can afford.",
"Before each choice, move every project whose capital requirement is ≤ your current capital into the heap. Then take the most profitable one. If nothing is affordable, stop early.",
"Sort zip(capital, profits). For each of k rounds: push −profit of every newly affordable project; if the heap is empty, break; w −= heappop(heap). Return w.");
HZ("dx7",
"A sorted window kept with <code>bisect</code> (or two heaps with lazy deletion).",
"When the window slides, remove the item leaving (find it with bisect_left and delete it) and insert the item arriving with insort. The median is the middle item, or the average of the two middle items for even k. Deleting from a list is O(k), so this is O(n · k); two heaps with lazy deletion give O(n log k).",
"win = sorted(nums[:k]); record the median. For i from k: delete nums[i − k] from win; insort nums[i]; record the median (as a float).");
// ==== dsa.segtree ====
HZ("xb41",
"Node i of a Fenwick tree holds the sum of the <code>i &amp; −i</code> values ending at i (1-based). Updates climb by adding that amount; prefix sums descend by subtracting it. A range sum is a difference of two prefix sums. Over ranks instead of positions, the tree counts how many values smaller than x have been seen.",
"<code>add</code> converts to 1-based and climbs with <code>i &amp; -i</code>; <code>prefix</code> walks down with <code>i -= i &amp; -i</code>. Positions l..r are the first r + 1 values minus the first l. Scanning from the right, the tree holds the values to the right of the current one; <code>prefix(rank)</code> counts those strictly smaller (equal values share a rank and aren't counted), then x is recorded by adding 1.",
"Blanks: <code>-i</code>; <code>-</code> (so the line reads <code>i -= i &amp; -i</code>); <code>l</code>; <code>1</code>.");
HZ("lx8",
"The lowest set bit i &amp; −i.",
"An update starts at i and repeatedly adds the lowest set bit, staying ≤ n. A query starts at i and repeatedly subtracts it, stopping at 0. Each path has at most about log₂ n steps.",
"update_path: while i ≤ n: record i; i += i &amp; −i. query_path: while i &gt; 0: record i; i −= i &amp; −i.");
HZ("bdsa-segtree-1",
"The Fenwick climb i += i &amp; −i, with a 1-based tree of length len(a) + 1.",
"Adding delta at position i must update every node whose block covers i: i itself, then i + (i &amp; −i), and so on while inside the list. Building is just adding each value at its 1-based position.",
"fen_add: while i &lt; len(tree): tree[i] += delta; i += i &amp; −i. fen_build: tree = [0] * (len(a) + 1); for i, x: fen_add(tree, i + 1, x). Return tree.");
HZ("dx2",
"A Fenwick tree over a difference array.",
"Adding v to [l, r] means +v at l and −v at r + 1 in the difference array; the current value at i is then the prefix sum of the difference array up to i. A Fenwick tree makes both O(log n).",
"Tree of size n + 2. add(i, v): 1-based climb. prefix(i): sum down to 0. For (\"add\", l, r, v): add(l, v), add(r + 1, −v). For (\"get\", i): append prefix(i).");
HZ("bdsa-segtree-2",
"The Fenwick descent i −= i &amp; −i.",
"Node i covers the i &amp; −i values ending at i. Adding nodes while stepping down by the lowest set bit covers exactly the first i values with no overlap.",
"s = 0; while i &gt; 0: s += tree[i]; i −= i &amp; −i. Return s.");
HZ("bdsa-segtree-3",
"fen_add for updates and two fen_sum calls for a range.",
"Positions are 0-based in the operations but 1-based in the tree. The sum of l..r (inclusive) is the sum of the first r + 1 values minus the sum of the first l.",
"tree = fen_build(a). For each op: \"add\" → fen_add(tree, i + 1, delta); \"sum\" → append fen_sum(tree, r + 1) − fen_sum(tree, l). Return the answers.");
HZ("dx1",
"An iterative segment tree in a list of size 2n: leaves at n … 2n − 1, node i = min of nodes 2i and 2i + 1.",
"Build the parents from n − 1 down to 1. An update changes a leaf and recomputes its ancestors (i //= 2). A query moves l and r up from the leaves, taking a node whenever it's a right child on the left side or a left child on the right side, so it covers the range with O(log n) nodes.",
"t = [0] * n + nums; build parents. update: i += n; set; while i &gt; 1: i //= 2; recompute. query(l, r): l += n, r += n + 1; while l &lt; r: if l odd: take t[l], l += 1; if r odd: r −= 1, take t[r]; halve both. Return the minimum taken.");
HZ("ad6",
"A Fenwick tree (binary indexed tree): an array where index i covers a block of size i &amp; −i.",
"update(i, val) adds the difference (val − old) along i, i + (i &amp; −i), …; a prefix sum adds tree values along i, i − (i &amp; −i), … Both take O(log n). sum_range(l, r) is prefix(r) − prefix(l − 1). Keep the current values so you know the difference.",
"Use 1-based indexes in the tree. _add(i, delta): i += 1; while i ≤ n: tree[i] += delta; i += i &amp; −i. _prefix(i): sum while i &gt; 0 stepping i −= i &amp; −i. update stores the new value and adds the difference; sum_range = prefix up to r minus prefix up to l − 1.");
HZ("ad9",
"A Fenwick tree over value ranks, scanning from the right.",
"Scanning right to left, the tree holds the values already seen (those to the right of the current index). \"How many are smaller than v?\" is a prefix sum up to rank(v) − 1. Ranks compress the values into 1..m so the tree stays small.",
"ranks = {v: position in sorted(set(nums)) + 1}. For v in reversed(nums): append query(rank(v) − 1), then add 1 at rank(v). Reverse the collected answers.");
HZ("lx38",
"A Fenwick tree over the sorted distinct values, scanning from right to left, with <code>bisect</code> to find how many stored values are below x / 2.",
"When you stand at index i, the tree holds the values to its right. Pairs with nums[i] &gt; 2 × nums[j] are the stored values v with 2v &lt; x, i.e. v &lt; x / 2: their count is a prefix sum up to the position bisect_left gives for x / 2. Then insert x at its own position.",
"vals = sorted(set(nums)). For x in reversed(nums): k = bisect_left(vals, x / 2); count += prefix(k); add(index of x in vals). Return count.");
