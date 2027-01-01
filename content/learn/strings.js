// Guided lesson: Strings (immutable → build with join → count & compare → two ends → expert)
LESSON({id:"strings",intro:`Strings are just lists of characters, with one big twist: <b>you can't change them</b>. Once you understand that twist, every string problem becomes a list problem.`,
steps:[
{type:"level",n:0,t:"Like you're 5",short:"Like you're 5",sub:"Beads glued on a string."},
{type:"story",html:`<p>A string is like a <b>necklace of letter beads that's been glued shut</b>. You can look at any bead: the first, the last, the fifth. You can count them. But you <b>can't swap a bead</b>.</p>
<p>So how do you "change" a word? You make a <b>new necklace</b>: copy the beads you want, add the new one, and glue it up again. The old necklace is still there, unchanged.</p>
<p>If you add one bead at a time by making a whole new necklace each time, you copy the same beads again and again. It's much faster to collect the beads in a <b>bowl</b> (a list) and thread them all at once at the end. That's <code>"".join(list)</code>.</p>`},
{type:"problem",html:`<p>Turn <code>"hello"</code> into <code>"Hello"</code>. Then: clean up <code>"  PYTHON is FUN "</code> into <code>"Python Is Fun"</code>.</p>`},
{type:"try",t:"Try to change a letter",html:`<p>Run it. Python refuses to change a string in place.</p>`,
code:R`s = "hello"
try:
    s[0] = "H"
except TypeError as e:
    print("Not allowed:", e)

t = "H" + s[1:]            # build a NEW string
print(t, "| old one is still", s)
print(s[0], s[-1], s[1:4], len(s))   # reading is fine`},

{type:"level",n:1,t:"Build new strings the smart way",short:"Build with join",sub:"Collect pieces in a list, glue once."},
{type:"ask",q:"Every “change” makes a brand-new string. If you build a 10,000-letter result one letter at a time with result = result + ch, roughly how much copying happens?",
a:`<p>Each step copies everything built so far: 1 + 2 + 3 + … + 10,000 ≈ 50 million letters, which is <b>O(n²)</b>. Instead, <code>append</code> each piece to a list (cheap) and call <code>"".join(pieces)</code> once at the end: <b>O(n)</b>. (CPython sometimes optimises <code>+=</code>, but don't count on it, and say this in interviews.)</p>`},
{type:"idea",t:"The string toolbox",html:`<div class="scroll"><table><tr><th>You want</th><th>Write</th></tr>
<tr><td>words → list</td><td><code>s.split()</code> (any spaces) · <code>s.split(",")</code></td></tr>
<tr><td>list → string</td><td><code>" ".join(words)</code> · <code>"".join(chars)</code></td></tr>
<tr><td>case</td><td><code>s.lower()</code> · <code>s.upper()</code></td></tr>
<tr><td>what kind of char?</td><td><code>ch.isalnum()</code> · <code>ch.isdigit()</code> · <code>ch.isalpha()</code></td></tr>
<tr><td>slices</td><td><code>s[a:b]</code> (b not included) · <code>s[::-1]</code> reversed · <code>s[-1]</code> last</td></tr>
<tr><td>letter ↔ number</td><td><code>ord("a")</code> = 97 · <code>chr(97)</code> = "a" · <code>ord(ch) - ord("a")</code> → 0..25</td></tr>
<tr><td>find</td><td><code>"ab" in s</code> · <code>s.find("ab")</code> (−1 if missing)</td></tr></table></div>`},
{type:"viz",t:"Compress “aaabcc” → “a3b1c2”",strName:"pieces joined",frames:[
{arr:["a","a","a","b","c","c"],str:"",vars:{run:0},note:"Walk the letters, counting the current run."},
{arr:["a","a","a","b","c","c"],ptr:{i:0},hi:[0],str:"",vars:{run:1},note:"Start a run of 'a'."},
{arr:["a","a","a","b","c","c"],ptr:{i:2},win:[0,2],str:"",vars:{run:3},note:"Same letter twice more: run = 3."},
{arr:["a","a","a","b","c","c"],ptr:{i:3},hi:[3],str:"a3",vars:{run:1},note:"'b' is different → write <code>'a3'</code> into the pieces list, start a new run."},
{arr:["a","a","a","b","c","c"],ptr:{i:4},hi:[4],str:"a3b1",vars:{run:1},note:"'c' is different → write <code>'b1'</code>."},
{arr:["a","a","a","b","c","c"],ptr:{i:5},win:[4,5],str:"a3b1",vars:{run:2},note:"Another c: run = 2."},
{arr:["a","a","a","b","c","c"],str:"a3b1c2",note:"End of string → write the last run, then <code>''.join(pieces)</code> once: <b>a3b1c2</b>."}]},
{type:"code",t:"Compress with a pieces list",code:R`def compress(s):
    if not s:
        return ""
    pieces = []
    run_ch, run = s[0], 0
    for ch in s:
        if ch == run_ch:
            run += 1
        else:
            pieces.append(run_ch + str(run))   # close the old run
            run_ch, run = ch, 1
    pieces.append(run_ch + str(run))           # don't forget the last run!
    return "".join(pieces)

print(compress("aaabcc"))   # a3b1c2`,
notes:[`The most common bug: forgetting the <b>last</b> run after the loop.`,`<code>str(run)</code> turns the number into text so it can be glued.`,`Pieces + one join = O(n).`]},
{type:"check",qs:[
{q:"What does this print?",c:`s = "abc"
t = s.upper()
print(s, t)`,o:["ABC ABC","abc ABC","abc abc","Error"],a:1,w:"upper() returns a NEW string. s is unchanged."},
{q:"' a  b '.split() gives…",o:["['', 'a', '', 'b', '']","['a', 'b']","['a  b']","[' a  b ']"],a:1,w:"split() with no argument drops all the extra spaces."},
{q:"ord('d') - ord('a') is…",o:["3","4","'d'","100"],a:0,w:"a=0, b=1, c=2, d=3."},
{q:"Fastest way to build a long string from many pieces?",o:["s += piece in a loop","''.join(list_of_pieces)","str(list)","format()"],a:1,w:"join copies each piece once."}]},
{type:"practice",lv:1,t:"Warm-up set",ids:["ls1","st12","ls2","st9","ls3","st6","ls4"]},

{type:"level",n:2,t:"Compare without copying",short:"Count & compare",sub:"Counting letters, and reading from both ends."},
{type:"ask",q:"To check “A man, a plan, a canal: Panama”, we built a cleaned copy and reversed it: two extra copies of the text. Could you check it while reading the original, with no copies at all?",
a:`<p>Yes. Put one finger at the <b>start</b> and one at the <b>end</b>. Skip anything that isn't a letter or digit, compare the two letters (ignoring case), then move both fingers inward. If they ever differ, it's not a palindrome. That's O(1) extra space: the <b>two pointers</b> idea, which gets its own topic next.</p>`},
{type:"viz",t:"Two fingers on “a-b, a”",html:`<p>The characters are <code>a - b , ␣ a</code>. L and R skip the junk.</p>`,frames:[
{arr:["a","-","b",","," ","a"],ptr:{L:0,R:5},hi:[0,5],note:"L = 'a', R = 'a'. Same → move both inward."},
{arr:["a","-","b",","," ","a"],ptr:{L:1,R:4},ok:[0,5],dim:[1,4],note:"L is on '-', not alphanumeric → skip. R is on a space → skip."},
{arr:["a","-","b",","," ","a"],ptr:{L:2,R:3},ok:[0,5],dim:[1,4,3],note:"R is on ',' → skip again."},
{arr:["a","-","b",","," ","a"],ptr:{L:2,R:2},ok:[0,5,2],dim:[1,3,4],note:"L and R meet at 'b'. Every pair matched → <b>True</b>. No copies made."}]},
{type:"code",t:"Palindrome with two pointers, and anagram counts",code:R`from collections import Counter

def is_palindrome(s):
    L, R = 0, len(s) - 1
    while L < R:
        if not s[L].isalnum():
            L += 1
        elif not s[R].isalnum():
            R -= 1
        elif s[L].lower() != s[R].lower():
            return False
        else:
            L += 1
            R -= 1
    return True

def can_build(note, magazine):        # ransom-note style
    need, have = Counter(note), Counter(magazine)
    return all(have[ch] >= n for ch, n in need.items())

print(is_palindrome("A man, a plan, a canal: Panama"), can_build("aab", "baa"))`,
notes:[`Only one pointer moves per skip. That keeps the logic simple.`,`A missing key in a Counter is 0, not an error.`]},
{type:"check",qs:[
{q:"Extra space used by the two-pointer palindrome check?",o:["O(n)","O(1)","O(n²)","O(log n)"],a:1,w:"Just two indexes."},
{q:"Counter('aab') - Counter('ab') gives…",o:["Counter({'a': 1})","Counter({'a': 2})","Counter()","Error"],a:0,w:"Subtracting counters removes counts and drops anything at or below 0."},
{q:"Is 'ace' a subsequence of 'abcde' (same order, gaps allowed)?",o:["Yes","No"],a:0,w:"a, c, e appear in that order. Walk one pointer over each string."}]},
{type:"practice",lv:2,t:"Core set",ids:["st1","st2","st3","st5","st7","st10","st4","st13","st11"]},

{type:"level",n:3,t:"Expert",short:"Expert",sub:"Hidden costs and interview-grade answers."},
{type:"expert",t:"What experts know about strings",html:`<ul>
<li><b>Hidden O(k) costs.</b> Slicing <code>s[a:b]</code> copies b − a characters. Comparing two strings and hashing a string are O(length). A "simple" loop that slices on every step can quietly be O(n²).</li>
<li><b>Substring search.</b> <code>needle in hay</code> is fast in practice, but the naive worst case is O(n·m). KMP and Rabin–Karp (a rolling hash) find a substring in O(n + m). Knowing the names and the idea is enough for most interviews.</li>
<li><b>Unicode.</b> <code>len("é")</code> may be 1 or 2 depending on how it's encoded. <code>isalpha()</code> is true for many alphabets. Ask: "Is the input ASCII only?" That also lets you use a fixed array of 26 or 128 counts instead of a dict.</li>
<li><b>Parsing problems</b> (atoi, decode, roman numerals) are about <b>edge cases</b>: empty input, signs, spaces, overflow, separators inside the data. List them before you code.</li>
<li><b>Say it:</b> "Strings are immutable, so I'll collect pieces in a list and join once: O(n). For the palindrome I'll use two pointers to avoid copies: O(1) extra space."</li></ul>`},
{type:"practice",lv:3,t:"Challenge set",ids:["st8","st14","ls5","ls6"]},
{type:"recap"},
{type:"next",html:`<p>You just used <b>two fingers</b> moving toward each other, and it saved all the copying. That trick goes much further. On a <b>sorted</b> list, two fingers can find pairs, remove duplicates and squeeze out answers in one walk, with no dictionary at all.</p>`,to:"t-two"}
]});
