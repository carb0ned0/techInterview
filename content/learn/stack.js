// Guided lesson: Stacks & queues (plates → matching → monotonic stack → queues → expert)
{
P({id:"lk1",tp:"stack",t:"An editor with undo (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Each operation is either <code>"type x"</code> (type one letter) or <code>"undo"</code> (remove the last typed letter, if there is one). Return the final text.`,
sig:"run_editor(ops)",T:[["run_editor(['type a', 'type b', 'undo', 'type c'])","'ac'"],["run_editor(['undo', 'type x'])","'x'"],["run_editor([])","''"],["run_editor(['type a', 'undo', 'undo'])","''"]],
st:R`def run_editor(ops):
    st = []
    for op in ops:
        if op == "undo":
            if ___:              # only undo when there's something to undo
                st.___()
        else:
            st.append(op[-1])    # "type a" → "a"
    return "".join(st)`,
h:[`An empty list is falsy, so <code>if st:</code> means "if the stack isn't empty".`,`Which list method removes the last item?`],
sol:R`def run_editor(ops):
    st = []
    for op in ops:
        if op == "undo":
            if st:
                st.pop()
        else:
            st.append(op[-1])
    return "".join(st)`,why:`Undo always removes the most recent thing: last in, first out. That's a stack.`});
P({id:"lk2",tp:"stack",t:"Fix the bracket checker",d:"E",pr:1,kind:"bug",
p:`Return True if every bracket in <code>s</code> is closed by the right kind, in the right order. This version says <code>"(("</code> is fine. Fix it.`,
sig:"balanced(s)",T:[["balanced('([]{})')","True"],["balanced('((')","False"],["balanced('(]')","False"],["balanced('')","True"],["balanced(')(')","False"],["balanced('{[()]}')","True"]],
st:R`def balanced(s):
    st = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in '([{':
            st.append(ch)
        elif not st or st.pop() != pairs[ch]:
            return False
    return True`,
h:[`After the loop, what if some openers are still waiting on the stack?`],
sol:R`def balanced(s):
    st = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in '([{':
            st.append(ch)
        elif not st or st.pop() != pairs[ch]:
            return False
    return not st`,why:`Two ways to fail: a closer with nothing to match (checked in the loop) and openers never closed (checked at the end).`});
P({id:"lk3",tp:"stack",t:"Predict: the monotonic stack",d:"E",pr:2,kind:"trace",
p:`What does this print?<pre>st = []
for x in [5, 2, 8, 1]:
    while st and st[-1] < x:
        st.pop()
    st.append(x)
print(st)</pre>`,
sig:"answer()",T:[["answer()","[8, 1]"]],
st:R`def answer():
    # write the stack after each number
    return ___`,
h:[`After 5: [5]. After 2: [5, 2]. What happens when 8 arrives?`],
sol:R`def answer():
    return [8, 1]`,why:`8 is bigger than 2 and 5, so both are popped. The stack always stays in decreasing order from bottom to top.`});
P({id:"lk4",tp:"stack",t:"Next greater number (fill the blanks)",d:"M",pr:2,kind:"fill",
p:`For each number, find the first <b>bigger</b> number to its right, or -1 if there isn't one.`,
sig:"next_greater(nums)",T:[["next_greater([2, 1, 2, 4, 3])","[4, 2, 4, -1, -1]"],["next_greater([])","[]"],["next_greater([5, 4, 3])","[-1, -1, -1]"],["next_greater([1, 2, 3])","[2, 3, -1]"]],
st:R`def next_greater(nums):
    ans = [-1] * len(nums)
    st = []                          # indexes still waiting for an answer
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            ans[st.pop()] = ___      # x is the answer they waited for
        st.append(___)               # now i waits too
    return ans`,
h:[`The waiting index just found its bigger number. Which one is it?`,`We store indexes on the stack, not values.`],
sol:R`def next_greater(nums):
    ans = [-1] * len(nums)
    st = []
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            ans[st.pop()] = x
        st.append(i)
    return ans`,why:`Each index is pushed once and popped once: O(n) instead of checking everything to the right, O(n²).`});
P({id:"lk5",tp:"stack",t:"Asteroid collision",d:"M",pr:2,lc:"asteroid-collision",
p:`Each number is an asteroid: its size is the absolute value, and its sign is its direction (+ right, − left). When a right-mover meets a left-mover, the smaller one explodes; equal sizes both explode. Return what's left.`,
sig:"asteroid_collision(rocks)",T:[["asteroid_collision([5, 10, -5])","[5, 10]"],["asteroid_collision([8, -8])","[]"],["asteroid_collision([10, 2, -5])","[10]"],["asteroid_collision([-2, -1, 1, 2])","[-2, -1, 1, 2]"],["asteroid_collision([1, -2, -2, -2])","[-2, -2, -2]"]],
h:[`Only a right-mover on top of the stack can hit a new left-mover.`,`Loop while the top is positive and the new rock is negative: compare sizes, pop or destroy the new rock.`],
sol:R`def asteroid_collision(rocks):
    st = []
    for r in rocks:
        alive = True
        while alive and r < 0 and st and st[-1] > 0:
            if st[-1] < -r:
                st.pop()            # top explodes, keep checking
            elif st[-1] == -r:
                st.pop()            # both explode
                alive = False
            else:
                alive = False       # new rock explodes
        if alive:
            st.append(r)
    return st`,why:`The stack holds survivors so far. Each rock is pushed and popped at most once: O(n).`});
P({id:"lk6",tp:"stack",t:"Recent pings (a queue)",d:"E",pr:2,
p:`<code>times</code> is a list of increasing ping times in milliseconds. For each ping, return how many pings happened in the last 3000 ms, including itself (times from <code>t - 3000</code> to <code>t</code>).`,
sig:"count_recent(times)",T:[["count_recent([1, 100, 3001, 3002])","[1, 2, 3, 3]"],["count_recent([])","[]"],["count_recent([5, 5000, 9000])","[1, 1, 1]"],["count_recent([0, 3000, 3001])","[1, 2, 2]"]],
h:[`Keep a deque of times. Add the new one at the back; drop old ones from the front while they're older than t − 3000.`],
sol:R`from collections import deque

def count_recent(times):
    q, out = deque(), []
    for t in times:
        q.append(t)
        while q[0] < t - 3000:
            q.popleft()
        out.append(len(q))
    return out`,why:`Oldest leaves first: first in, first out. That's a queue (and also a sliding window!).`});
P({id:"lk7",tp:"stack",t:"Fewest steps with +1 and ×2 (BFS)",d:"M",pr:2,
p:`Starting from <code>start</code>, each step you may add 1 or double the number. Return the fewest steps to reach <code>target</code>, or -1 if it can't be reached.`,
sig:"min_ops(start, target)",T:[["min_ops(2, 9)","3"],["min_ops(3, 3)","0"],["min_ops(1, 10)","4"],["min_ops(5, 8)","3"],["min_ops(4, 1)","-1"]],
h:[`Breadth-first search: a queue of (number, steps). The first time you pop the target, that's the fewest steps.`,`Numbers never shrink, so skip anything bigger than target. Keep a "seen" set.`],
sol:R`from collections import deque

def min_ops(start, target):
    q = deque([(start, 0)])
    seen = {start}
    while q:
        x, d = q.popleft()
        if x == target:
            return d
        for nx in (x + 1, x * 2):
            if nx <= target and nx not in seen:
                seen.add(nx)
                q.append((nx, d + 1))
    return -1`,why:`A queue explores everything 1 step away, then 2 steps, … so the first hit is the shortest. This is BFS, and it powers the Graphs topic.`});
P({id:"lk8",tp:"stack",t:"Largest rectangle in a histogram",d:"H",pr:3,lc:"largest-rectangle-in-histogram",
p:`Bars of width 1 have the given heights. Return the area of the largest rectangle that fits inside the bars.`,
sig:"largest_rectangle(heights)",T:[["largest_rectangle([2, 1, 5, 6, 2, 3])","10"],["largest_rectangle([2, 4])","4"],["largest_rectangle([])","0"],["largest_rectangle([1, 1, 1, 1])","4"],["largest_rectangle([6, 2, 5, 4, 5, 1, 6])","12"]],
h:[`For each bar, the rectangle using its full height stretches until a shorter bar on each side.`,`Keep a stack of indexes with increasing heights. When a shorter bar arrives, pop: the popped bar's rectangle ends here, and starts just after the new top of the stack.`,`Add a 0-height bar at the end to flush the stack.`],
sol:R`def largest_rectangle(heights):
    st, best = [], 0
    for i, h in enumerate(heights + [0]):
        while st and heights[st[-1]] >= h:
            top = heights[st.pop()]
            left = st[-1] + 1 if st else 0
            best = max(best, top * (i - left))
        st.append(i)
    return best`,why:`A monotonic increasing stack finds, for every bar, the nearest shorter bar on both sides in one pass: O(n).`});
P({id:"lk9",tp:"stack",t:"Basic calculator",d:"H",pr:3,lc:"basic-calculator",
p:`Evaluate a string with non-negative integers, <code>+</code>, <code>-</code>, brackets and spaces. A <code>-</code> may also appear right before a bracket, e.g. <code>"-(2+3)"</code>. Don't use <code>eval</code>.`,
sig:"calculate(s)",T:[["calculate('1 + 1')","2"],["calculate(' 2-1 + 2 ')","3"],["calculate('(1+(4+5+2)-3)+(6+8)')","23"],["calculate('-(2+3)')","-5"],["calculate('10 - (3 - (2 - 1))')","8"]],
h:[`Keep a running <code>total</code> and the current <code>sign</code>. Build multi-digit numbers digit by digit.`,`On "(", push (total, sign) and start fresh. On ")", finish the inner total, then pop: total = saved_total + saved_sign × inner.`],
sol:R`def calculate(s):
    total, sign, num = 0, 1, 0
    st = []
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch in "+-":
            total += sign * num
            num = 0
            sign = 1 if ch == "+" else -1
        elif ch == "(":
            st.append((total, sign))
            total, sign = 0, 1
        elif ch == ")":
            total += sign * num
            num = 0
            prev_total, prev_sign = st.pop()
            total = prev_total + prev_sign * total
    return total + sign * num`,why:`The stack remembers "what I was in the middle of" before each bracket, exactly like the call stack remembers a paused function.`});

LESSON({id:"stack",hrs:3,intro:`Some problems care about the <b>most recent</b> thing that hasn't been dealt with yet: the last opened bracket, the last action to undo, the days still waiting for a warmer one. A <b>stack</b> keeps exactly that on top. Its partner, the <b>queue</b>, serves things in arrival order.`,
steps:[
{type:"level",n:0,t:"Like you're 5",short:"Like you're 5",sub:"A pile of plates and a line at the shop."},
{type:"story",html:`<p>You wash plates and put each one <b>on top</b> of the pile. When someone needs a plate, they take it <b>from the top</b>. The last plate you put down is the first one used. That's a <b>stack</b>: <i>last in, first out</i>.</p>
<p>Now picture a line at an ice-cream shop. New kids join at the <b>back</b>; the kid at the <b>front</b> is served first. That's a <b>queue</b>: <i>first in, first out</i>.</p>
<p>In Python a stack is just a list: <code>append</code> puts a plate on top, <code>pop()</code> takes it off, and <code>st[-1]</code> peeks at the top. A queue is a <code>deque</code>: <code>append</code> at the back, <code>popleft</code> from the front.</p>`},
{type:"problem",html:`<p>Is <code>"{[()]}"</code> correctly bracketed? What about <code>"([)]"</code>? Every closer must match the <b>most recent opener that is still open</b>.</p>`},
{type:"try",t:"The obvious way: keep deleting matched pairs",code:R`def balanced_slow(s):
    rounds = 0
    while "()" in s or "[]" in s or "{}" in s:
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
        rounds += 1
    print("rounds:", rounds)
    return s == ""

print(balanced_slow("{[()]}"))       # True, 3 rounds
print(balanced_slow("([)]"))         # False
print(balanced_slow("(" * 2000 + ")" * 2000))   # 2000 rounds, each copying the string`,
after:`<p>It works, but each round rebuilds the whole string: up to O(n²). We keep re-scanning text we already looked at.</p>`},

{type:"level",n:1,t:"The stack",short:"Stack",sub:"Remember what's still open, and only look at the most recent."},
{type:"ask",q:"Reading “{[()]}” from left to right, when you see “)”, which opener must it match? Do you need to remember all the openers, or just one of them?",
a:`<p>It must match the <b>most recent opener that hasn't been closed</b>. So keep the open ones on a stack: push each opener; on a closer, pop the top and check it's the right kind. One pass, O(n).</p>`},
{type:"viz",t:"Checking “{[()]}” with a stack",frames:[
{arr:["{","[","(",")","]","}"],ptr:{i:0},hi:[0],stack:["{"],note:"Opener → push it."},
{arr:["{","[","(",")","]","}"],ptr:{i:1},hi:[1],stack:["{","["],note:"Opener → push."},
{arr:["{","[","(",")","]","}"],ptr:{i:2},hi:[2],stack:["{","[","("],note:"Opener → push. The top is the most recent open bracket."},
{arr:["{","[","(",")","]","}"],ptr:{i:3},ok:[2,3],stack:["{","["],note:"“)” → pop the top: “(”. It matches!"},
{arr:["{","[","(",")","]","}"],ptr:{i:4},ok:[1,2,3,4],stack:["{"],note:"“]” → pop “[”. Match."},
{arr:["{","[","(",")","]","}"],ptr:{i:5},ok:[0,1,2,3,4,5],stack:[],note:"“}” → pop “{”. The stack is empty at the end → <b>balanced</b>."}]},
{type:"code",t:"The bracket checker",code:R`def balanced(s):
    st = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in '([{':
            st.append(ch)                       # remember the opener
        elif not st or st.pop() != pairs[ch]:   # nothing open, or wrong kind
            return False
    return not st                               # anything left open?

print(balanced("{[()]}"), balanced("([)]"), balanced("(("))`,
notes:[`Always check <code>if st</code> before <code>pop()</code>: popping an empty list crashes.`,`The same shape solves undo, "remove adjacent duplicates", "backspace" strings and evaluating expressions.`]},
{type:"check",qs:[
{q:"Push 1, push 2, pop, push 3, pop. What's left?",o:["[1]","[2]","[3]","[1, 3]"],a:0,w:"Pop removes 2, then 3."},
{q:"How do you peek at the top of a list-stack st?",o:["st[0]","st[-1]","st.top()","st.peek()"],a:1,w:"The end of the list is the top."},
{q:"Which bracket string is balanced?",o:["([)]","(()","{[]}()",")("],a:2,w:"Each closer matches the most recent open one."}]},
{type:"practice",lv:1,t:"🟢 Warm-up set",ids:["lk1","s1","lk2","s2","s3","sk7","lk3"]},

{type:"level",n:2,t:"The monotonic stack",short:"Monotonic",sub:"Who is waiting for something bigger?"},
{type:"problem",html:`<p>Temperatures <code>[73, 74, 75, 71, 69, 72, 76, 73]</code>. For each day, how many days until a <b>warmer</b> one? Checking every later day for every day is O(n²).</p>`},
{type:"ask",q:"When 72° arrives, which earlier days have just found their answer? And once a day has a warmer day after it, will we ever need it again?",
a:`<p>71° and 69° were <b>still waiting</b>, and 72° is warmer than both: they're done. Keep the waiting days on a stack. Their temperatures go <b>down</b> from bottom to top (a warmer day would have answered them already). Each new day pops everyone it beats, then waits itself. Every day is pushed once and popped once: <b>O(n)</b>.</p>`},
{type:"viz",t:"Daily temperatures with a waiting stack",stackName:"days waiting",strName:"answer",frames:[
{arr:[73,74,75,71,69,72,76,73],ptr:{i:0},stack:["73"],str:"0 0 0 0 0 0 0 0",note:"Day 0 (73°) waits."},
{arr:[73,74,75,71,69,72,76,73],ptr:{i:1},ok:[0],stack:["74"],str:"1 0 0 0 0 0 0 0",note:"74° beats 73° → day 0's answer is 1 − 0 = 1. Then 74° waits."},
{arr:[73,74,75,71,69,72,76,73],ptr:{i:2},ok:[1],stack:["75"],str:"1 1 0 0 0 0 0 0",note:"75° beats 74° → answer 1."},
{arr:[73,74,75,71,69,72,76,73],ptr:{i:4},stack:["75","71","69"],str:"1 1 0 0 0 0 0 0",note:"71° and 69° are colder: nobody is beaten, they just wait. The stack goes down from bottom to top."},
{arr:[73,74,75,71,69,72,76,73],ptr:{i:5},ok:[3,4],stack:["75","72"],str:"1 1 0 2 1 0 0 0",note:"72° pops 69° (answer 1) and 71° (answer 2). It stops at 75°, which is warmer."},
{arr:[73,74,75,71,69,72,76,73],ptr:{i:6},ok:[2,5],stack:["76"],str:"1 1 4 2 1 1 0 0",note:"76° pops 72° (1) and 75° (4)."},
{arr:[73,74,75,71,69,72,76,73],ptr:{i:7},stack:["76","73"],str:"1 1 4 2 1 1 0 0",note:"73° waits. The days left on the stack never get a warmer day: 0. Done in one pass."}]},
{type:"code",t:"The monotonic-stack template",code:R`def daily_temperatures(temps):
    ans = [0] * len(temps)
    st = []                                  # indexes still waiting
    for i, t in enumerate(temps):
        while st and temps[st[-1]] < t:      # t answers everyone colder
            j = st.pop()
            ans[j] = i - j
        st.append(i)
    return ans

print(daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]))`,
notes:[`Store <b>indexes</b> so you can compute distances; read values with <code>temps[j]</code>.`,`"Next greater" → pop while the top is <b>smaller</b> (decreasing stack). "Next smaller" → pop while the top is <b>bigger</b> (increasing stack).`]},
{type:"check",qs:[
{q:"Why is the monotonic stack O(n) despite the inner while?",o:["The while runs once","Each index is pushed once and popped at most once","Python optimises it","It's O(n log n)"],a:1,w:"At most 2n stack operations in total."},
{q:"For next greater element, the waiting stack's values are…",o:["increasing from bottom to top","decreasing from bottom to top","random","sorted ascending"],a:1,w:"A bigger value would already have popped the smaller ones."}]},
{type:"practice",lv:2,t:"🟡 Core set",ids:["sk3","lk4","sk1","s4","lk5","sk2","sk4","sk5"]},

{type:"level",n:3,t:"Queues",short:"Queues",sub:"First in, first out — and the doorway to BFS."},
{type:"ask",q:"Why not use a plain list as a queue with list.pop(0)?",
a:`<p><code>pop(0)</code> has to shift every other item one place left: O(n) each time. <code>collections.deque</code> removes from the front in <b>O(1)</b>. Use <code>deque</code> whenever you take from the front.</p>`},
{type:"viz",t:"BFS: fewest steps from 2 to 9 using +1 or ×2",frames:[
{queue:["2 (0)"],note:"Start: the queue holds 2, reached in 0 steps."},
{queue:["3 (1)","4 (1)"],note:"Take 2 from the front. Add 2+1 = 3 and 2×2 = 4, each 1 step away."},
{queue:["4 (1)","6 (2)"],note:"Take 3. Add 6 (4 is already seen)."},
{queue:["6 (2)","5 (2)","8 (2)"],note:"Take 4. Add 5 and 8. Everything 1 step away is done before anything 2 steps away."},
{queue:["5 (2)","8 (2)","7 (3)"],note:"Take 6. Add 7 (12 is too big)."},
{queue:["8 (2)","7 (3)"],note:"Take 5. Its children 6 and 10 are seen or too big."},
{queue:["7 (3)","9 (3)"],note:"Take 8. Add 9 in 3 steps. When 9 reaches the front we answer <b>3</b>: the queue guarantees it's the shortest."}]},
{type:"code",t:"Queue basics + BFS",code:R`from collections import deque

q = deque()
q.append("Ann"); q.append("Bo"); q.append("Cy")
print(q.popleft(), q.popleft())    # Ann Bo — first in, first out

def min_ops(start, target):
    q = deque([(start, 0)])
    seen = {start}
    while q:
        x, d = q.popleft()
        if x == target:
            return d
        for nx in (x + 1, x * 2):
            if nx <= target and nx not in seen:
                seen.add(nx)
                q.append((nx, d + 1))
    return -1

print(min_ops(2, 9))   # 3`,
notes:[`A queue explores in "rings": all 1-step positions, then all 2-step ones. The first time you reach the goal is the shortest path.`,`A queue with two stacks: push onto <code>inbox</code>; when <code>outbox</code> is empty, pour inbox into it. Each item moves at most twice.`]},
{type:"practice",lv:2,t:"🟡 Queue set",ids:["sk6","lk6","lk7"]},

{type:"level",n:4,t:"Expert",short:"Expert",sub:"Patterns, proofs and harder tricks."},
{type:"expert",t:"Expert notes",html:`<ul>
<li><b>Recursion is a stack.</b> Each call pauses and waits on the call stack. Any recursive DFS can be rewritten with your own stack, which avoids Python's ~1000-deep recursion limit.</li>
<li><b>Saving state on "(":</b> calculators and "decode string" push <i>what you were doing</i> before a bracket, then combine it on ")". That's a hand-made call stack.</li>
<li><b>Monotonic stack, both sides:</b> popping bar j when a shorter bar i arrives tells you j's nearest shorter bar on the right (i) <i>and</i> on the left (the new top). That gives "largest rectangle" in O(n).</li>
<li><b>Min stack:</b> store <code>(value, min_so_far)</code> pairs so the minimum is always at the top: O(1) getMin.</li>
<li><b>Monotonic deque</b> = stack at the back + queue at the front. It gives the sliding-window maximum (previous topic).</li>
<li><b>Say it:</b> "I need the most recent unmatched item, so I'll use a stack. Each element is pushed and popped once: O(n) time, O(n) space in the worst case."</li></ul>`},
{type:"practice",lv:3,t:"🔴 Challenge set",ids:["lk8","lk9"]},
{type:"recap"},
{type:"next",html:`<p>Stacks and queues look at items in the order they arrive. But some questions want items in <b>sorted</b> order, or want to merge overlapping time slots. Next: <b>sorting & intervals</b>, where sorting first makes hard problems easy.</p>`,to:"t-sort"}
]});
}
