// ==== dsa.trie ====
MORE({id:"dsa.trie",
wk:{t:"What does this call cost? The longest code that fits decides",
h:`<p>A phone company has a price list, in cents per minute. What you pay depends on the code, the first digits of the number: <code>{"3": 10, "31": 6, "3120": 2, "4": 8}</code>. (The list is invented.) If several codes fit, the longest one counts. What does a minute cost if you call <code>3125507</code>?</p>`,
steps:[
["1. The slow way first", `<p>Go through the whole list. For each code, test whether the number begins with it, and keep the longest one that fits. That is correct, and for four codes it is fine.</p>
<p>But say the list has 10,000 codes. Then every call needs 10,000 tests, and almost all of them fail. And each test starts again at the first digit, although many codes begin in the same way.</p>`],
["2. Put the codes into a trie", `<p>Every code becomes a path, with one step for each digit. 3, 31 and 3120 lie on the same path, so the digits they share are stored only once. Where a code ends, there is the marker <code>"$"</code>. Here it holds the price, not just <code>True</code>:</p>
<p><code>{"3": {"$": 10, "1": {"$": 6, "2": {"0": {"$": 2}}}}, "4": {"$": 8}}</code></p>
<p>The node for 312 has no price. No code ends there: it is only a step on the way to 3120.</p>`],
["3. What to carry along", `<p>Now follow the number through the trie, digit by digit. Each price you pass belongs to a longer code than the price before it. So you carry one thing: <b>the last price you passed</b>.</p>
<p>Stop when there is no way on, or when the number ends. The price that you carry is the answer. Don't ask the node where you stopped: it may have no price.</p>`],
["4. Trace it", `<table class="trace"><tr><th>digit</th><th>is there a way on?</th><th>price here</th><th>you carry</th></tr>
<tr><td>3</td><td>yes, to 3</td><td>10</td><td>10</td></tr>
<tr><td>1</td><td>yes, to 31</td><td>6</td><td>6</td></tr>
<tr><td>2</td><td>yes, to 312</td><td>none</td><td>6</td></tr>
<tr><td>5</td><td>no: stop</td><td></td><td>6</td></tr></table>
<p>The answer is 6 cents. The walk got as far as 312, but the longest code on the way was 31. The last three digits were never read.</p>`],
["5. In Python", `<pre><code class="py">def build(prices):
    root = {}
    for code, price in prices.items():
        node = root
        for digit in code:
            node = node.setdefault(digit, {})
        node["$"] = price
    return root

def price_of(root, number):
    node, carry = root, None
    for digit in number:
        if digit not in node:
            break
        node = node[digit]
        if "$" in node:
            carry = node["$"]
    return carry

codes = build({"3": 10, "31": 6, "3120": 2, "4": 8})
price_of(codes, "3125507")  # -&gt; 6</code></pre>
<p>Write <code>if "$" in node</code>, not <code>if node.get("$")</code>. A free call has the price 0, and Python treats 0 as false. The second version would skip it and charge the price of a shorter code.</p>`],
["6. Cost, and the cases to test", `<p>Say there are n codes, and the longest has L digits. The slow way is O(n · L) for each call. With the trie a call is O(L): at most 4 steps down here, and just as few with 10,000 codes of this length. Building needs one step, and at most one node, for each digit of each code: O(n · L) time and memory, but only once.</p>
<p>Internet routers have the same question when they choose where a packet goes next: what is the longest beginning of this address that I know?</p>
<p>Test a number that no code fits, such as 77 (<code>None</code>: ask what should happen then). Test a number that is a code itself (3120 gives 2), and one that stops between two codes (312 gives 6).</p>`]]},
faq:[
["Do I need a class for the nodes, or are nested dicts enough?", `<p>Nested dicts are enough, and quick to write. A small class with the fields <code>children</code> and <code>is_word</code> is longer. But it is easier to read as soon as a node stores more, for example a count. It also keeps the end marker apart from the letters. With dicts, a word that contains <code>$</code> could be mixed up with the marker. A marker of several letters, such as <code>"end"</code>, is safe: the key of a child is always a single character.</p>`],
["Why do other solutions give every node a list with 26 places?", `<p>One place for each letter from a to z. This is common in Java and C++, because the place of a child is a single calculation. But every node then reserves 26 places, and most of them stay empty. A capital letter, a digit or an é has no place at all. A dict holds only the children that exist, and it takes any character. In Python, use the dict.</p>`],
["How do I delete a word?", `<p>Walk to its last node and remove the marker. From then on, the word isn't found any more. To free the memory too, go back up and remove every node that has no children and no marker. Stop at the first one that is still needed. Say you delete <code>cart</code> and keep <code>car</code>. The node for t goes. The node for r stays, because a word ends there. If your nodes count words, subtract 1 all along the path, but only if the word was really there.</p>`],
["The price list is a dict already. Why not look up 3, 31, 312 … in it?", `<p>You can, and for short codes it is a good first answer: one lookup for each length, and the last hit wins. But a miss tells you nothing: 312 isn't a code, but 3120 is. So you must try every length up to the longest code. In a trie, a missing child means that a longer code can't fit either, so you stop at once. And a node knows which characters can come next. Suggestions, and word search on a grid, need exactly that.</p>`],
["How do you pronounce \"trie\"?", `<p>The name is the middle of the word "re<b>trie</b>val", which means getting something back. Many people say it like "try", so that nobody hears "tree". Others say "tree". Both are fine. In an interview, say "prefix tree" once, and everybody knows what you mean.</p>`]],
myth:[
["A trie finds a piece of text anywhere in a word", `It follows every word from its first letter. If <code>cart</code> is stored, you find it with <code>car</code>, but not with <code>art</code>. For that you would have to insert <code>art</code>, <code>rt</code> and <code>t</code> as well, and the same for every other word. To find a piece in the middle of a text, use string matching.`],
["The words come out in alphabetical order by themselves", `A Python dict keeps the order in which its keys were added. Insert <code>to</code> first and then <code>tea</code>: a plain walk finds <code>to</code> first. If the order matters, visit the children with <code>sorted(node)</code>.`],
["A node knows its letter and its word", `In nested dicts, the letter is the key in the node <i>above</i>. The node itself holds only its children and the marker. The word is spelled by the path. So a search has to carry the letters along, or you store the whole word at its last node.`],
["Tries are only for words", `Anything that comes as a sequence can be a path: the digits of a phone number, the bits of a number, the folders of a file path. The items only have to be allowed as keys of a dict.`]]});
// ==== dsa.strmatch ====
MORE({id:"dsa.strmatch",
wk:{t:"Where does 274 appear in a row of digits?",
h:`<p>Your lucky number is <code>274</code>. Somebody gives you a row of digits: <code>357127466</code>. At which position does your number begin? Count from 0, as Python does. The tool is a rolling hash. With digits you can see how it works.</p>`,
steps:[
["1. The slow way first", `<p>Lay 274 under every place of the row and compare digit by digit. For nine digits that is quick. But take a row of a million digits and a pattern of 1,000. If the pattern almost fits at every place, that is nearly a billion comparisons.</p>
<p>What is wasted? Call the piece that you are looking at the window. When it moves on by one place, one digit goes out and one comes in. All the others stay, but the slow way reads them again.</p>`],
["2. A window is a number", `<p>Read the first window as a number: 357. For the next window you don't have to read the 5 and the 7 again. Take away the 3 hundreds: 57 is left. Multiply by 10 and add the new digit 1: 571.</p>
<p>One digit out, one digit in: three calculations, however long the window is.</p>`],
["3. What to carry along", `<p>There is a catch. A window of 1,000 digits is a number with 1,000 digits, and calculating with such a number is slow. So don't carry the number. Carry its <b>remainder</b>: what is left over when you divide it by a fixed number, called <code>mod</code> in the code. This remainder is the hash of the window. Here <code>mod</code> is 11, so that you can check everything by hand. The three calculations work with remainders too.</p>
<p>Equal windows always have equal remainders. But two different windows can have the same remainder as well. So a different remainder means "certainly not here". The same remainder means "perhaps": now compare the digits.</p>`],
["4. Trace it", `<p>274 = 24 × 11 + 10, so you are looking for the remainder 10. The digit that goes out stands for hundreds. 100 = 9 × 11 + 1 has the remainder 1. So instead of 3 hundreds you take away 3 × 1 = 3.</p>
<table class="trace"><tr><th>window</th><th>calculation</th><th>left over</th><th>what to do</th></tr>
<tr><td>357</td><td>32 × 11 + 5</td><td>5</td><td>go on</td></tr>
<tr><td>571</td><td>(5 − 3) × 10 + 1 = 21</td><td>10</td><td>look: not 274</td></tr>
<tr><td>712</td><td>(10 − 5) × 10 + 2 = 52</td><td>8</td><td>go on</td></tr>
<tr><td>127</td><td>(8 − 7) × 10 + 7 = 17</td><td>6</td><td>go on</td></tr>
<tr><td>274</td><td>(6 − 1) × 10 + 4 = 54</td><td>10</td><td>look: found at 4</td></tr>
<tr><td>746</td><td>(10 − 2) × 10 + 6 = 86</td><td>9</td><td>go on</td></tr>
<tr><td>466</td><td>(9 − 7) × 10 + 6 = 26</td><td>4</td><td>go on</td></tr></table>
<p>274 begins at position 4. The window 571 was a false alarm: the right remainder, but other digits. This is called a collision, and it is why you always look.</p>`],
["5. The code", `<pre><code class="py">def find_digits(text, p, mod=11):
    size = len(p)
    if size &gt; len(text):
        return []
    lead = pow(10, size - 1, mod)  # what the first digit is worth
    want = have = 0
    for j in range(size):
        want = (want * 10 + int(p[j])) % mod
        have = (have * 10 + int(text[j])) % mod
    found = []
    for i in range(len(text) - size + 1):
        if have == want and text[i:i + size] == p:
            found.append(i)
        if i + size &lt; len(text):
            have -= int(text[i]) * lead
            have = (have * 10 + int(text[i + size])) % mod
    return found

find_digits("357127466", "274")  # -&gt; [4]</code></pre>
<p>For a text of letters, write <code>ord</code> instead of <code>int</code> and 256 instead of 10. In real code, <code>mod</code> is a large prime number such as 1,000,000,007. Then false alarms are rare.</p>`],
["6. Cost, and the cases to test", `<p>Each window costs the same few calculations. Comparing the digits costs O(m), but only when the remainders are equal. With a large <code>mod</code> that is rare, so a text of n digits and a pattern of m digits need O(n + m) on average. In the worst case the remainders are equal everywhere, for example for 111 in a long row of ones. Then it is O(n · m) again.</p>
<p>Test a pattern at the very start and one at the very end. Test finds that overlap (11 in 111 gives <code>[0, 1]</code>), and a pattern longer than the text (<code>[]</code>). Ask what an empty pattern should give.</p>`]]},
faq:[
["How do I work out the failure table by hand?", `<p>Take each beginning of the pattern and ask: what is the longest piece that it both starts and ends with? (This piece is called a border.) The whole beginning doesn't count. For <code>abcab</code>: <code>a</code>, <code>ab</code> and <code>abc</code> have no such piece, so 0, 0, 0. <code>abca</code> starts and ends with <code>a</code>: 1. <code>abcab</code> starts and ends with <code>ab</code>: 2. The table is <code>[0, 0, 0, 1, 2]</code>. The two pieces may overlap: <code>aaa</code> starts and ends with <code>aa</code>, so its last entry is 2.</p>`],
["Do I have to know KMP by heart for an interview?", `<p>For a plain search, say that you would use <code>text.find(p)</code>, and ask if that is allowed. Then be ready to explain the idea: what the simple way reads again, and what the table remembers. If you want to practise writing one method, the rolling hash helps with more tasks, for example repeated pieces or many patterns. The KMP table helps with questions about the pattern itself, such as "is it one block, repeated?".</p>`],
["Why is there a <code>$</code> between pattern and text in the Z-function trick?", `<p>z[i] counts how many letters, from place i on, agree with the beginning of the whole string. The <code>$</code> stops this count at the end of the pattern, so every find has exactly <code>z[i] == m</code>. It has to be a character that is in neither of the two. Without it the count can run on. For <code>aa</code> in <code>aaa</code> the whole string is <code>aaaaa</code>, and the first place of the text gets a 3 instead of a 2.</p>`],
["How often does a rolling hash give a false alarm?", `<p>Say you divide by a prime near a billion, and the remainders are spread evenly. For one pattern and a million windows, you expect about 0.001 false alarms: almost never. It is different if you look for <i>any</i> two equal windows. A million windows make about 500 billion pairs, so you must expect around 500 false alarms. So compare the pieces themselves before you say "equal".</p>`],
["I have a whole list of words to find. Do I search for each one?", `<p>That works, but every word reads the whole text again. If all the words have the same length, put their hashes into a set and slide one window. When its hash is in the set, compare the letters. That is one pass for all the words. If the lengths differ, put the words into a trie. Then give each node what the failure table gives KMP: the place where you go on after a mismatch. This is called Aho-Corasick, and it needs only one pass too.</p>`]],
myth:[
["KMP skips letters of the text", `It reads every letter of the text, one after the other. What it saves is going back to letters that it has already seen. There are methods that really leave letters out, such as Boyer-Moore. They compare the pattern from its last letter backwards.`],
["<code>hash(text[i:i + m])</code> is a rolling hash", `It copies the window and reads all its m letters, at every place. So the search is O(n · m) again. A rolling hash is fast because of the update: take one letter out, put one in, and leave the others alone.`],
["In the failure table, the ending is read backwards, as in a palindrome", `Both pieces are read from left to right. <code>abba</code> starts with <code>ab</code> and ends with <code>ba</code>: these are different pieces. Only <code>a</code> stands at both ends, so the last entry is 1, not 2.`],
["The simple way is always slow", `In ordinary text, most places fail at the first letter, so it makes only a little more than n comparisons. The bad case needs letters that repeat, like <code>aaab</code> in a long row of a's. Name the worst case, O(n · m), and say when it happens.`]]});
// ==== dsa.dp2 ====
MORE({id:"dsa.dp2",
wk:{t:"The biggest square pool that fits between the trees",
h:`<p>This is a garden, seen from above and divided into fields. T is a tree, and a dot is free ground. You want to build a square pool, and all the trees stay. How long can the side of the pool be?</p>
<table class="trace"><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
<tr><td>row 1</td><td>.</td><td>.</td><td>T</td><td>.</td><td>.</td></tr>
<tr><td>row 2</td><td>.</td><td>.</td><td>.</td><td>.</td><td>.</td></tr>
<tr><td>row 3</td><td>T</td><td>.</td><td>.</td><td>.</td><td>.</td></tr>
<tr><td>row 4</td><td>.</td><td>.</td><td>.</td><td>.</td><td>T</td></tr></table>`,
steps:[
["1. The slow way first", `<p>Try every square: every place, every size. Look at each field inside, and stop if you find a tree. In a garden of 100 × 100 fields there are 338,350 squares. If there are hardly any trees, you look at about 350 million fields.</p>
<p>What is wasted? A square with side 3 contains four squares with side 2. You have checked all of these before, and now you check them again.</p>`],
["2. What one cell means", `<p>Make a table with one number for each field: <b>how long is the side of the biggest free square that has its bottom right corner exactly here?</b> A field with a tree gets 0.</p>
<p>Every square has one bottom right corner. So no square is forgotten, and none is counted twice. You need two indexes, row and column, because the corner can be anywhere.</p>`],
["3. The rule", `<p>When does a free square with side 3 end here? This field must be free. And three squares with side 2 must be free: they end one step to the left, one step up, and one step up and left. Together with this field, they cover the whole square.</p>
<p>If one of the three is smaller, a tree or the edge of the garden is in the way. So the smallest one decides: <b>1 + the smallest of the three neighbours</b>.</p>`],
["4. Trace it", `<p>Go row by row, from left to right. Then the three neighbours are always filled in already. Outside the garden, everything counts as 0.</p>
<table class="trace"><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
<tr><td>row 1</td><td>1</td><td>1</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>row 2</td><td>1</td><td>2</td><td>1</td><td>1</td><td>2</td></tr>
<tr><td>row 3</td><td>0</td><td>1</td><td>2</td><td>2</td><td>2</td></tr>
<tr><td>row 4</td><td>1</td><td>1</td><td>2</td><td>3</td><td>0</td></tr></table>
<p>Check two of them. Row 3, column 4: the neighbours are 2 (left), 1 (up) and 1 (up and left), so 1 + 1 = 2. Row 4, column 4: the neighbours are 2, 2 and 2, so 1 + 2 = 3.</p>
<p>The answer is 3, the <b>biggest</b> number in the table, not the last one. The pool covers rows 2 to 4 and columns 2 to 4.</p>`],
["5. The code", `<pre><code class="py">def biggest_square(garden):
    rows, cols = len(garden), len(garden[0])
    side = [[0] * (cols + 1) for _ in range(rows + 1)]
    best = 0
    for r in range(1, rows + 1):
        for c in range(1, cols + 1):
            if garden[r - 1][c - 1] == ".":
                side[r][c] = 1 + min(
                    side[r][c - 1],       # left
                    side[r - 1][c],       # up
                    side[r - 1][c - 1])   # up and left
                best = max(best, side[r][c])
    return best

garden = ["..T..",
          ".....",
          "T....",
          "....T"]
biggest_square(garden)  # -&gt; 3</code></pre>
<p>The table has one extra row and one extra column of zeros. They stand for "outside the garden", so the fields at the edge need no special case.</p>`],
["6. Cost, and the cases to test", `<p>Each field looks at three neighbours: O(rows × columns) time. For 100 × 100 fields that is 10,000 short steps instead of 350 million. The table needs O(rows × columns) memory. But each row uses only itself and the row above it. So one row, and one variable for the number up and left, are enough: O(columns).</p>
<p>Test a garden without trees (the answer is its shorter side), one with nothing but trees (0), and one with a single row. If the garden can be empty, check that before you write <code>garden[0]</code>. And read the question twice: some ask for the area, which is 3 × 3 = 9 here.</p>`]]},
faq:[
["How do I know that one index isn't enough?", `<p>Write your sentence with one index and test it: can two situations with the same index still need different answers? Take two words. "I have used 3 letters of the first word" doesn't say how far you are in the second, and the fewest edits depend on that. So the second position belongs to the state. A third index is possible too, for example "with at most k changes". But each index multiplies the size of the table, so add only what the rule really needs.</p>`],
["Why does the table have one more row and column than the words have letters?", `<p>A cell speaks about beginnings, and the empty beginning is one of them. A word of 3 letters has 4 beginnings: with 0, 1, 2 and 3 letters. Row 0 and column 0 hold the easy answers, on which all the others are built. And every other cell then has all its neighbours, so the edge needs no special code. The price is a shift by one: row i belongs to the letter <code>a[i - 1]</code>.</p>`],
["In which order do I fill the table?", `<p>In any order in which the cells that you need are ready. If a cell looks up, left, and up and left, go row by row from the top. A question about a piece of one word is different. The piece from i to j needs the shorter piece from i + 1 to j − 1, and its cell is one row <i>further down</i>. So let i run backwards, or go from short pieces to long ones. If you can't see the order, write the recursion with <code>@cache</code> first. It finds the order itself.</p>`],
["Subsequence or substring: what is the difference?", `<p>A substring is one piece without gaps. A subsequence may leave letters out, but it keeps the order. <code>ace</code> is a subsequence of <code>abcde</code>, but not a substring. In the table, one rule changes. When two letters differ, the longest common <i>subsequence</i> takes the better neighbour. The longest common <i>substring</i> starts again at 0, because the piece is broken. Its answer is the biggest number in the table, not the last one.</p>`],
["If two letters are equal, may I always take the match?", `<p>Yes, in the longest common subsequence. Say both beginnings end with the same letter, and a best solution doesn't pair these two letters. If it uses neither of them, add the pair: now it is longer, so it wasn't the best. If one of them has an earlier partner, pair it with the other last letter instead: the length stays the same. So there is always a best solution with this pair. In edit distance it is similar: a match costs nothing, and avoiding it never pays.</p>`]],
myth:[
["2-D DP is for grids and other flat things", `"2-D" counts the indexes of the state. It says nothing about the shape of the input. Two words need two indexes. So do items and a budget, and so do the start and the end of a piece of one word. None of these is a grid.`],
["With only one row, the algorithm gets faster", `You still work out every cell, so the time stays O(m · n). Only the memory shrinks. What you lose is the way back: you know how long the best answer is, but not which letters it is made of.`],
["Swapping two neighbouring letters is one edit", `Edit distance knows three edits: insert, delete and replace. So from <code>teh</code> to <code>the</code> it counts 2. There is a variant in which a swap counts as 1, because it is such a common typo. Ask which one is meant.`],
["Two words in the question always mean a table", `You need the table when a choice now can spoil a better one later, as in "fewest edits". For "does <code>ace</code> appear in this text, in this order?" one pass with two pointers is enough. For "do both have the same letters?" you just count.`]]});
// ==== dsa.knapsack ====
MORE({id:"dsa.knapsack",
wk:{t:"Can the machine give back exactly 60 cents?",
h:`<p>A drinks machine has to give back 60 cents. Its box holds one coin of 50 cents and three coins of 20 cents: <code>[50, 20, 20, 20]</code>. Can it pay exactly 60 cents, and with which coins?</p>`,
steps:[
["1. The quick way fails", `<p>The quick way: take the biggest coin that still fits, again and again. The machine takes the 50. Now 10 cents are missing, and no coin fits. It says "no change", although three coins of 20 would do.</p>
<p>With euro coins, "biggest first" is right as long as there are enough coins of every kind. This box has only a few. So a coin that looks good can block the way.</p>`],
["2. The slow way is right", `<p>Try every choice. Each coin is in or out, so 4 coins give 2 × 2 × 2 × 2 = 16 choices. That is nothing for a computer. But every further coin doubles the number: with 40 coins in the box, there are more than 1,000 billion choices.</p>`],
["3. What to carry along", `<p>Many of these choices pay the same amount. And for the next coin it doesn't matter how you came to an amount. It only matters <b>which amounts you can pay so far</b>. From 0 to 60 there are 61 amounts, no matter how many coins are in the box.</p>
<p>So keep a list with one place for each amount. If you can pay the amount, write down the coin that completed it. If you can't, the place stays empty.</p>`],
["4. One coin at a time, from the top down", `<p>Now add the coins one by one. With the new coin you can pay an amount if you could pay <i>amount − coin</i> without it.</p>
<p>Go through the amounts from 60 <b>down</b>. Why not up? The first 20 would fill place 20. Then it would come to 40, find 20 filled, and fill 40. Then it would fill 60. The machine would pay with one coin three times! On the way down, you read each place before this coin can change it.</p>`],
["5. Trace it", `<p>Each row shows the list after one more coin. A dot is an empty place. Place 0 is filled from the start: it needs no coin. The other places that you don't see here, such as 10 or 30, stay empty to the end.</p>
<table class="trace"><tr><th>coin</th><th>0</th><th>20</th><th>40</th><th>50</th><th>60</th></tr>
<tr><td>start</td><td>0</td><td>.</td><td>.</td><td>.</td><td>.</td></tr>
<tr><td>50</td><td>0</td><td>.</td><td>.</td><td>50</td><td>.</td></tr>
<tr><td>20</td><td>0</td><td>20</td><td>.</td><td>50</td><td>.</td></tr>
<tr><td>20</td><td>0</td><td>20</td><td>20</td><td>50</td><td>.</td></tr>
<tr><td>20</td><td>0</td><td>20</td><td>20</td><td>50</td><td>20</td></tr></table>
<p>Place 60 is filled, so the machine can pay. Walk back to see how. A 20 completed 60, so 40 was there before. A 20 completed 40, and a 20 completed 20. It pays 20 + 20 + 20.</p>`],
["6. The code", `<pre><code class="py">def give_change(coins, amount):
    last = [None] * (amount + 1)  # the coin that completed it
    last[0] = 0                   # 0 cents need no coin
    for coin in coins:
        for a in range(amount, coin - 1, -1):
            if last[a] is None and last[a - coin] is not None:
                last[a] = coin
    if last[amount] is None:
        return None
    paid = []
    while amount &gt; 0:
        paid.append(last[amount])
        amount -= last[amount]
    return paid

give_change([50, 20, 20, 20], 60)  # -&gt; [20, 20, 20]</code></pre>
<p>Why does the way back never use a coin twice? A place is filled only once, and always from a place that was filled <i>before</i> this coin came.</p>`],
["7. Cost, and the cases to test", `<p>Say there are n coins and the amount is A. Each coin goes through the list once: O(n · A) time and O(A) memory. For 40 coins and 60 cents, that is at most 2,400 small steps instead of 1,000 billion choices.</p>
<p>Test the amount 0 (<code>[]</code>, not <code>None</code>), an amount that can't be paid (30 gives <code>None</code>), and a coin that is bigger than the amount. A usual next question: pay with as few coins as possible. Then write down how many coins each amount needs, and keep the smaller number.</p>`]]},
faq:[
["What changes if the bag has to be exactly full?", `<p>Only the start. If all places start at 0, <code>dp[c]</code> means "room for c, and some of it may stay empty". If the weight must be exactly c, only <code>dp[0]</code> starts at 0. All the others start at minus infinity, which says "not possible yet". A place gets a real number as soon as some choice fits exactly. For "fewest coins" it is plus infinity, because there you take the minimum.</p>`],
["Can I write it with recursion and <code>@cache</code> instead?", `<p>Yes, and there is no loop direction to mix up. <code>best(i, room)</code> is the most you can get from item i and those after it. Skip item i: <code>best(i + 1, room)</code>. Take it, if it fits: its value plus <code>best(i + 1, room - w)</code>. If you may take it again, stay at i: <code>best(i, room - w)</code>. The price is one cache entry for each pair of i and room that comes up, and a recursion that can get deep.</p>`],
["What if the weights aren't whole numbers?", `<p>The capacity is a position in a list, so it has to be a whole number. Change the unit. If you count in half kilos, 2.5 kg becomes 5, and a bag for 10 kg becomes 20. Prices are easy: count in cents. A smaller unit makes the list longer, so take the largest one that is still exact. If no unit fits, use a dict from total weight to best value. It holds only the totals that really occur, but with many items there can be very many.</p>`],
["Do I have to sort the items first?", `<p>No. Every item is offered to every capacity, so the best value is the same in any order. Greedy rules need sorted items, this table doesn't. Don't mix this up with the order of the two <i>loops</i>. That one matters when you count ways: with the coins outside, 1 + 2 and 2 + 1 are one way. With the amounts outside, they are two.</p>`],
["What if there are two limits, such as weight and space?", `<p>Then the state needs both. <code>dp[w][s]</code> is the best value with room for w kilos and s litres. For each item, both loops run downwards. That takes n × W × S steps, so a second limit is expensive, and a third one often makes the table too big. Ask how large the limits are before you promise this solution.</p>`]],
myth:[
["For 0/1, the capacity loop must always run downwards", `Only if you keep a single list. In the full table, each row reads the row above it, so both directions give the same result. If you aren't sure about the direction, write the full table first and shrink it later.`],
["The best choice fills the bag as full as it can", `You want the most value, not the most weight. Say a bag holds 5 kg. One thing with 3 kg and 10 points beats another with 5 kg and 6 points, although 2 kg stay empty.`],
["Every \"choose some of these\" question is a knapsack", `The table is for things of different sizes that share one limit and can't be cut. If all things need the same room, take the most valuable ones. If they can be cut, like flour or cloth, take the best value per kilo or metre first. For both, sorting is enough.`]]});
// ==== dsa.twoheaps ====
MORE({id:"dsa.twoheaps",
wk:{t:"Where should the ice cream van stop?",
h:`<p>Families move into a long street, one after the other. Their houses are at <code>[40, 10, 60, 20, 900]</code> metres from the start of the street. An ice cream van comes every Sunday and stops once. After each new family: where should it stop, so that all the families together walk as little as possible?</p>`,
steps:[
["1. The slow way first", `<p>After each new family, try every house as the stop. (A place between two houses is never better than both of these houses.) Add up the walks of all the families and keep the smallest sum. For n houses that is n × n additions: a million for 1,000 houses. And when the next family comes, it is a million again.</p>
<p>A quick guess is the average of all houses: 206. But then four families walk far because of a single one. All five together walk 1,388 metres. If the van stops at 40, it is only 930.</p>`],
["2. Only the middle counts", `<p>Say there are 2 houses to the left of the van and 3 to the right. Move the van one metre to the right: three families walk a metre less, and two walk a metre more. So it pays to move to the side with more houses, until both sides are equal. <b>The best stop is the middle house.</b></p>
<p>How far away the last house is doesn't matter. If the number of houses is even, every place between the two middle ones is equally good. Here the van takes the left one of the two.</p>`],
["3. What to carry along", `<p>Cut the street into a left half and a right half. If the number of houses is odd, the left half gets one more. Then the van always stops at the <b>last house of the left half</b>. Its neighbour, the first house of the right half, matters too: when a family moves in, houses change sides there.</p>
<p>So you need the largest number of the left half and the smallest number of the right half, again and again. That is a max-heap and a min-heap.</p>`],
["4. A new family moves in", `<p>At first you don't know on which side the new house belongs. Three steps put everything right:</p>
<ol><li>Put the new house into the left half.</li><li>The largest number of the left half goes to the right half.</li><li>If the right half has more houses now, its smallest number comes back.</li></ol>
<p>After step 2, no house in the left half has a larger number than one in the right half. Step 3 repairs the sizes.</p>`],
["5. Trace it", `<p>"40 right" means that house 40 goes from the left half to the right half. "40 back" is the other way.</p>
<table class="trace"><tr><th>new</th><th>what moves</th><th>left half</th><th>right half</th><th>stop</th></tr>
<tr><td>40</td><td>40 right, 40 back</td><td>40</td><td></td><td>40</td></tr>
<tr><td>10</td><td>40 right</td><td>10</td><td>40</td><td>10</td></tr>
<tr><td>60</td><td>60 right, 40 back</td><td>10, 40</td><td>60</td><td>40</td></tr>
<tr><td>20</td><td>40 right</td><td>10, 20</td><td>40, 60</td><td>20</td></tr>
<tr><td>900</td><td>900 right, 40 back</td><td>10, 20, 40</td><td>60, 900</td><td>40</td></tr></table>
<p>Look at the last row. The new house is far away, but the stop only moves from 20 to the next house, 40. A house at 61 would have done the same.</p>
<p>The table shows the halves in the order of the street. The heaps don't keep this order: they only know which number is on top.</p>`],
["6. The code", `<pre><code class="py">import heapq

def van_stops(houses):
    left, right, stops = [], [], []
    for x in houses:
        heapq.heappush(left, -x)
        heapq.heappush(right, -heapq.heappop(left))
        if len(right) &gt; len(left):
            heapq.heappush(left, -heapq.heappop(right))
        stops.append(-left[0])
    return stops

van_stops([40, 10, 60, 20, 900])  # -&gt; [40, 10, 40, 20, 40]</code></pre>
<p>These heaps have the smallest number on top, but the left half needs its largest there. So the left half stores every number with a minus sign. The sign changes each time a number goes in or comes out.</p>`],
["7. Cost, and the cases to test", `<p>A new house needs at most three pushes and two pops: O(log n). Then the stop is on top of the left half: O(1). For n houses that is O(n log n) time and O(n) memory.</p>
<p>Test a single house, two houses with the same number, and an even number of houses. A usual next question: how far do all families walk together? Keep the sum of each half as well. In the last row, the right half walks (60 + 900) − 2 × 40 = 880 metres. The left half walks 3 × 40 − (10 + 20 + 40) = 50. Together that is 930.</p>`]]},
faq:[
["Why isn't one heap enough?", `<p>One heap shows only its smallest number, or only its largest. The median lies somewhere in the loose order below. To reach it, you would have to take out half of all the numbers. That is O(n log n), and afterwards they are missing from the heap. With two heaps, the middle is where the two tops are, so you can read it in one step.</p>`],
["Other solutions compare the new number with a top first. Is that better?", `<p>Both ways are right. If x isn't larger than the top of the lower half, push it there. Otherwise push it into the upper half. Then move one top if the sizes don't fit. That saves some work. But there are more cases to get right: at the start a heap is empty, and either half can become too big. In an interview, take the way that you can write without a mistake.</p>`],
["Can I keep the 90th percentile in the same way?", `<p>Yes, only the sizes change. The lower heap gets 90% of all the numbers, rounded up to a whole number, and the upper heap gets the rest. After each new number, move tops until the sizes are right. The top of the lower heap is the 90th percentile: at least 90% of the numbers aren't larger. Response times are often given as percentiles, because an average hides how slow the slowest requests are.</p>`],
["Why the median, and not the average?", `<p>One extreme value pulls the average away, but it hardly moves the median. For the prices 10, 12, 13, 15 and 500, the average is 110 and the median is 13. So the median says what is typical. The average is right when the total matters, and it is much cheaper. For it you only keep a sum and a count. For the exact median you usually have to keep every number.</p>`]],
myth:[
["Two heaps always mean two halves of one collection", `In problems such as IPO or the single-threaded CPU scheduler, nothing is balanced. One heap is a waiting room, sorted by when an item becomes available. The other holds what you may take now, sorted by how good it is. Items go from the first to the second, and never back.`],
["To read the median, take it out of the heap", `Look at the tops, <code>-left[0]</code> and <code>right[0]</code>, and leave them there. A <code>heappop</code> removes the number from your data, and the medians after that can be wrong.`],
["The median is always one of the numbers", `With an even count, it is usually the average of the two middle ones: the median of 1 and 2 is 1.5. Some tasks want the smaller of the two, like the van above. Ask which one is meant.`]]});
// ==== dsa.segtree ====
MORE({id:"dsa.segtree",
wk:{t:"A live ranking: what is your place now?",
h:`<p>In a game, every player has from 1 to 8 stars. The ten players have <code>[1, 1, 2, 4, 4, 4, 5, 6, 6, 8]</code> stars, and you are the one with 5. Your place is 1 + the number of players with more stars. So you are in place 4. But the stars change all the time. How do you keep the place up to date?</p>`,
steps:[
["1. Two simple ways, and what is wrong with them", `<p>Count how many players have 1 star, 2 stars and so on: <code>[2, 1, 0, 3, 1, 2, 0, 1]</code>. Call them count 1 to count 8. When somebody wins stars, only two counts change. But for your place you have to add up all the counts above yours.</p>
<p>Or keep running totals: <code>[2, 3, 3, 6, 7, 9, 9, 10]</code>. Now your place needs one subtraction: 10 − 7 = 3 players have more. But one change makes many of these totals wrong.</p>
<p>With 8 numbers, both are fine. With a million possible scores, each way has one job that can take a million steps.</p>`],
["2. Totals of different sizes", `<p>So keep totals of different lengths. Box i adds up a <b>block of counts that ends at i</b>. How long is the block? Write i in binary and look at the lowest 1. 6 is 110, and its lowest 1 stands for 2. So box 6 adds up two counts: 5 and 6. Python finds this number with <code>i &amp; -i</code>.</p>
<table class="trace"><tr><th>box i</th><th>binary</th><th>i &amp; -i</th><th>adds up</th><th>total</th></tr>
<tr><td>1</td><td>0001</td><td>1</td><td>1</td><td>2</td></tr>
<tr><td>2</td><td>0010</td><td>2</td><td>1 to 2</td><td>3</td></tr>
<tr><td>3</td><td>0011</td><td>1</td><td>3</td><td>0</td></tr>
<tr><td>4</td><td>0100</td><td>4</td><td>1 to 4</td><td>6</td></tr>
<tr><td>5</td><td>0101</td><td>1</td><td>5</td><td>1</td></tr>
<tr><td>6</td><td>0110</td><td>2</td><td>5 to 6</td><td>3</td></tr>
<tr><td>7</td><td>0111</td><td>1</td><td>7</td><td>0</td></tr>
<tr><td>8</td><td>1000</td><td>8</td><td>1 to 8</td><td>10</td></tr></table>
<p>These boxes are a Fenwick tree.</p>`],
["3. Read a total: jump down", `<p>How many players have at most 5 stars? Box 5 adds up count 5 only. What is still missing ends at 5 − 1 = 4. Box 4 adds up the counts 1 to 4. Then you are at 4 − 4 = 0, and nothing is missing. Together: 1 + 6 = 7. So 3 of the 10 players have more stars than you, and you are in place 4.</p>
<p>The rule: take box i and go on at <code>i - (i &amp; -i)</code>, until you reach 0.</p>`],
["4. Change a count: jump up", `<p>Now somebody goes from 4 stars to 7. Count 4 loses one, and count 7 gets one more. Which boxes contain count 4? Box 4, and then the next bigger block around it: box 4 + 4 = 8. After that comes 16, and there is no such box.</p>
<p>The rule: change box i and go on at <code>i + (i &amp; -i)</code>, as long as the box exists.</p>`],
["5. Trace it", `<p>First the change from 4 to 7, then your place again.</p>
<table class="trace"><tr><th>job</th><th>box</th><th>adds up</th><th>total</th><th>go on at</th></tr>
<tr><td>4 loses one</td><td>4</td><td>1 to 4</td><td>6 → 5</td><td>4 + 4 = 8</td></tr>
<tr><td>4 loses one</td><td>8</td><td>1 to 8</td><td>10 → 9</td><td>8 + 8 = 16: stop</td></tr>
<tr><td>7 gets one</td><td>7</td><td>7</td><td>0 → 1</td><td>7 + 1 = 8</td></tr>
<tr><td>7 gets one</td><td>8</td><td>1 to 8</td><td>9 → 10</td><td>8 + 8 = 16: stop</td></tr>
<tr><td>at most 5?</td><td>5</td><td>5</td><td>1</td><td>5 − 1 = 4</td></tr>
<tr><td>at most 5?</td><td>4</td><td>1 to 4</td><td>5</td><td>4 − 4 = 0: stop</td></tr></table>
<p>Now 1 + 5 = 6 players have at most 5 stars, so 4 have more. You are in place 5. Each job looked at two boxes only.</p>`],
["6. The code", `<pre><code class="py">class Ranking:
    def __init__(self, most):        # stars go from 1 to most
        self.box = [0] * (most + 1)
        self.players = 0

    def add(self, stars, change=1):
        self.players += change
        while stars &lt; len(self.box):
            self.box[stars] += change
            stars += stars &amp; -stars

    def place(self, stars):
        more = self.players
        while stars &gt; 0:
            more -= self.box[stars]
            stars -= stars &amp; -stars
        return more + 1

game = Ranking(8)
for stars in [1, 1, 2, 4, 4, 4, 5, 6, 6, 8]:
    game.add(stars)
before = game.place(5)
game.add(4, -1)
game.add(7)
(before, game.place(5))  # -&gt; (4, 5)</code></pre>
<p><code>place</code> starts with all players and takes away those who don't have more stars than you.</p>`],
["7. Cost, and the cases to test", `<p>Each jump down removes one 1 from the binary number. Each jump up makes its lowest 1 at least twice as big. So both take O(log n) steps for n possible scores: at most 20 jumps for a million. The memory is one number for each possible score.</p>
<p>Test the best player (place 1), the lowest score, and two players with equal stars: they share a place. Can somebody have 0 stars? Then shift all scores by 1. There is no block that ends at 0, and <code>add(0)</code> would never stop, because 0 + 0 is still 0.</p>`]]},
faq:[
["Why does <code>i &amp; -i</code> give the lowest 1?", `<p>To make −i, the computer flips all the bits of i and adds 1. Take 12, which is 1100. Flipped it is 0011, and plus 1 it is 0100. Above the lowest 1, every bit is now the opposite of what it was, so <code>&amp;</code> gives 0 there. Only the lowest 1 itself is 1 in both numbers. The result is 0100, which is 4.</p>`],
["Which of the two should I learn first?", `<p>The short segment tree from this lesson, with its list of 2n places. The same code does sums, minimums and maximums: you only change how two numbers are combined, and the value that a question starts with (0 for a sum, infinity for a minimum). The Fenwick tree is even shorter, but it needs something that you can undo, such as a sum. Both are rare in ordinary interviews. If you have little time, practise prefix sums and heaps first.</p>`],
["Why do some solutions use 4n places, and this one only 2n?", `<p>They number the blocks from the top: the two parts of block i are 2i and 2i + 1. If n isn't a power of two, this numbering has gaps, and the largest index can come close to 4n. The version in this lesson starts at the bottom. The values are at n to 2n − 1, and the parent of i is <code>i // 2</code>. So 2n places are enough for every n.</p>`],
["How do I set a value, if a Fenwick tree can only add?", `<p>Keep the plain list next to the tree. To set position i, work out the difference: new value − old value. Add this difference to the tree, and write the new value into the list. If you add the new value itself, the old one is still in all the totals. In a segment tree it is easier: write the new value into its leaf, and work out the parents again.</p>`],
["Is there something simpler that is fast enough?", `<p>Often, yes. Cut the list into blocks of about √n values and keep one total for each block. A change touches one value and one total. A question adds up the whole blocks in the middle and the single values at both ends. For a million values that is about 3,000 steps at most. A tree needs only about 40, but this way has no tricks with bits, and you can explain it in a minute.</p>`]],
myth:[
["A segment tree is another name for an interval tree", `The names are easy to mix up. In interviews, a segment tree keeps one answer for each block of a list, such as its sum. An interval tree stores intervals, such as meetings, and finds those that overlap a given time.`],
["The number of values has to be a power of two", `Not for the version with 2n places. It gives the right sum, minimum or maximum for every n. With a power of two, the tree is only tidier: then every block is one piece of the list, without a gap.`],
["A Fenwick tree is only for sums", `It works for anything that you can undo, such as counts or XOR. It can even keep the maximum of the first i values, as long as values only grow. What it can't do easily is the minimum or maximum of <i>any</i> range while values go up and down.`],
["O(log n) is always worth the longer code", `It pays when there are many questions and many changes. For a few questions about a thousand values, <code>sum(a[l:r])</code> is fast enough, and there is much less to get wrong. Say that first. Then ask how often values change, and how often somebody asks.`]]});
