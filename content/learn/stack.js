// Guided lesson: Stacks & queues (plates → matching → monotonic stack → queues → expert)
LESSON({id:"stack",intro:`Some problems care about the <b>most recent</b> thing that hasn't been dealt with yet: the last opened bracket, the last action to undo, the days still waiting for a warmer one. A <b>stack</b> keeps exactly that on top. Its partner, the <b>queue</b>, serves things in arrival order.`,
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
{type:"practice",lv:1,t:"Warm-up set",ids:["lk1","s1","lk2","s2","s3","sk7","lk3"]},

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
{type:"practice",lv:2,t:"Core set",ids:["sk3","lk4","sk1","s4","lk5","sk2","sk4","sk5"]},

{type:"level",n:3,t:"Queues",short:"Queues",sub:"First in, first out, and the doorway to BFS."},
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
print(q.popleft(), q.popleft())    # Ann Bo: first in, first out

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
{type:"practice",lv:2,t:"Queue set",ids:["sk6","lk6","lk7"]},

{type:"level",n:4,t:"Expert",short:"Expert",sub:"Patterns, proofs and harder tricks."},
{type:"expert",t:"Expert notes",html:`<ul>
<li><b>Recursion is a stack.</b> Each call pauses and waits on the call stack. Any recursive DFS can be rewritten with your own stack, which avoids Python's ~1000-deep recursion limit.</li>
<li><b>Saving state on "(":</b> calculators and "decode string" push <i>what you were doing</i> before a bracket, then combine it on ")". That's a hand-made call stack.</li>
<li><b>Monotonic stack, both sides:</b> popping bar j when a shorter bar i arrives tells you j's nearest shorter bar on the right (i) <i>and</i> on the left (the new top). That gives "largest rectangle" in O(n).</li>
<li><b>Min stack:</b> store <code>(value, min_so_far)</code> pairs so the minimum is always at the top: O(1) getMin.</li>
<li><b>Monotonic deque</b> = stack at the back + queue at the front. It gives the sliding-window maximum (previous topic).</li>
<li><b>Say it:</b> "I need the most recent unmatched item, so I'll use a stack. Each element is pushed and popped once: O(n) time, O(n) space in the worst case."</li></ul>`},
{type:"practice",lv:3,t:"Challenge set",ids:["lk8","lk9"]},
{type:"recap"},
{type:"next",html:`<p>Stacks and queues look at items in the order they arrive. But some questions want items in <b>sorted</b> order, or want to merge overlapping time slots. Next: <b>sorting & intervals</b>, where sorting first makes hard problems easy.</p>`,to:"t-sort"}
]});
