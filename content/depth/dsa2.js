// ==== dsa.ll ====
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
// ==== dsa.recursion ====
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
// ==== dsa.sort ====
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
// ==== dsa.bsearch ====
MORE({id:"dsa.bsearch",
wk:{t:"The smallest truck that ships everything in 3 days",
h:`<p>Parcels weigh <code>[3, 2, 2, 4, 1, 4]</code> and must go in this order. Each day the truck takes as many of the next parcels as fit. What is the smallest capacity that gets everything out in 3 days? There is no sorted list here: you search among the possible <i>answers</i>.</p>`,
steps:[
["1. A question with a yes or no answer", `<p>Don't ask "what is the capacity?". Ask <b>"is capacity c enough?"</b>. That is easy to check: load parcels until the next one doesn't fit, start a new day, and count the days.</p>`],
["2. Why binary search is allowed", `<p>If a capacity is enough, every bigger one is enough too. So along the capacities the answers read no, no, no, yes, yes, yes: they flip once. You want the first yes, and that is what the template finds.</p>`],
["3. The smallest and biggest sensible answers", `<p>The truck must carry the heaviest parcel: at least 4. A truck that takes everything in one day needs 3 + 2 + 2 + 4 + 1 + 4 = 16. So the answer lies from 4 to 16.</p>`],
["4. Trace it", `<table class="trace"><tr><th>lo</th><th>hi</th><th>mid</th><th>days</th><th>enough?</th><th>so</th></tr>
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
["My list goes from big to small. Can I still use <code>bisect</code>?", `<p>Yes, with a key (since Python 3.10): <code>bisect_left(a, -x, key=lambda v: -v)</code>. Now it looks at −9, −7, −4 instead of 9, 7, 4, and these go up. The key isn't used on <code>x</code> itself, so you have to write <code>-x</code>. You get the first place whose value is at most x. In a loop of your own, only turn the comparison round: <code>a[mid] &lt;= x</code> instead of <code>a[mid] &gt;= x</code>.</p>`]],
myth:[
["Binary search only finds a value in a list", `It finds a boundary: the first place where something becomes true. That covers "where would x go?", "how many are smaller?" and "what is the smallest answer that works?".`],
["It says by itself when the value isn't there", `The template gives the place where the value would stand. Check <code>i &lt; len(a) and a[i] == x</code> yourself.`],
["It's O(log n), so sorting first costs nothing", `Sorting is O(n log n), far more than one search. Sort only when many searches follow, or use a set for plain "is it there?".`]]});
// ==== dsa.monostack ====
MORE({id:"dsa.monostack",
wk:{t:"A price promise: who gets money back?",
h:`<p>A shop sells one tent a day and makes a promise: "On the first later day on which the price is lower than yours, we pay you the difference." On days 0 to 5 the prices are <code>[30, 26, 34, 29, 26, 20]</code>. How much does each buyer get back?</p>`,
steps:[
["1. The slow way first", `<p>For each buyer, look at the later days one by one until the price is lower. That is correct. But think of a price that goes up every day: nobody ever finds a lower one, so every buyer reads all the later prices. For n days that is about n²/2 looks: 66,430 for a single year.</p>`],
["2. Turn the question round", `<p>Don't let every buyer search ahead. Let each <b>new price</b> ask: "Who gets money today?"</p>
<p>For that, carry along a list of the buyers who are <b>still waiting</b>. Everybody on it who paid more than today's price gets the money now, and leaves the list for good. Then today's buyer joins it.</p>`],
["3. Why you start with the newest buyer", `<p>Must you ask everybody on the list, every day? No. Whoever paid more than today's price leaves today. So everybody who is left has paid today's price or less, and today's buyer comes after them. This keeps the list in order: <b>from the oldest buyer to the newest, the prices never fall</b>.</p>
<p>So nobody on the list paid more than the newest buyer. Start there. As soon as somebody didn't pay more than today's price, stop: the older ones didn't either. You add and take away at one end only, and that is a stack.</p>`],
["4. Trace it", `<table class="trace"><tr><th>day</th><th>price</th><th>who gets money</th><th>still waiting: day (price)</th></tr>
<tr><td>0</td><td>30</td><td>nobody</td><td>0 (30)</td></tr>
<tr><td>1</td><td>26</td><td>day 0 gets 4</td><td>1 (26)</td></tr>
<tr><td>2</td><td>34</td><td>nobody</td><td>1 (26), 2 (34)</td></tr>
<tr><td>3</td><td>29</td><td>day 2 gets 5</td><td>1 (26), 3 (29)</td></tr>
<tr><td>4</td><td>26</td><td>day 3 gets 3</td><td>1 (26), 4 (26)</td></tr>
<tr><td>5</td><td>20</td><td>day 4 gets 6, day 1 gets 6</td><td>5 (20)</td></tr></table>
<p>On day 4 the price is 26, and the buyer of day 1 paid 26 as well. Equal isn't lower, so this buyer goes on waiting. On day 5 one low price pays two people, the newest first. The buyer of day 5 is still on the list at the end and gets nothing.</p>`],
["5. The code", `<pre><code class="py">def money_back(prices):
    back, waiting = [0] * len(prices), []
    for today, price in enumerate(prices):
        while waiting and prices[waiting[-1]] &gt; price:
            day = waiting.pop()
            back[day] = prices[day] - price
        waiting.append(today)
    return back

money_back([30, 26, 34, 29, 26, 20])  # -&gt; [4, 6, 5, 3, 6, 0]</code></pre>
<p>The list <code>waiting</code> holds day numbers, not prices. The number says where the answer belongs in <code>back</code>, and <code>prices[day]</code> still gives you the price.</p>`],
["6. Cost, and the cases to test", `<p>Each buyer joins the list once and leaves it at most once. So the <code>while</code> loop pops at most n times in the whole run, not n times per day: O(n) time. If the price goes up every day, nobody leaves and the list grows to n: O(n) extra space.</p>
<p>Test a price that only rises: <code>[1, 2, 3]</code> gives only zeros. One that only falls: <code>[9, 7, 4]</code> gives <code>[2, 3, 0]</code>. Equal prices: <code>[5, 5, 4]</code> gives <code>[1, 1, 0]</code>. And an empty list.</p>`]]},
faq:[
["Must the stack rise or fall?", `<p>Don't learn it by heart. Ask who answers whom. For "next greater", a bigger newcomer is the answer for the smaller ones, so those leave, and what stays never rises from bottom to top. For "next smaller" it is the other way round. Write the condition of the <code>while</code> loop first: "the newcomer is the answer for the top". The direction then follows by itself.</p>`],
["I've seen solutions that loop from the right. Are they wrong?", `<p>No. From the left, the stack holds items that <b>wait</b> for an answer, and an item gets it when it is popped. From the right, the stack holds <b>possible answers</b>. For "next greater", pop everything that isn't bigger than the new item. What is then on top is its answer, and an empty stack means that it has none. Then push the new item. Both ways are O(n). Choose one and practise it.</p>`],
["Can the same pass find the nearest bigger item on the left?", `<p>Yes. After the smaller items are popped, look at the top before you push: it is the nearest earlier item that is at least as big. So an item finds its left answer when it is pushed, and its right answer when it is popped. Watch out for equal values. If you pop with <code>&lt;</code>, "at least as big" is on the left and "bigger" on the right. Popping with <code>&lt;=</code> swaps the two.</p>`],
["What do I return for items that never get an answer?", `<p>Ask the interviewer. For "next greater value" it is often −1, for "how many days" often 0. Fill the result list with that value at the start. Then what is left on the stack at the end needs no extra work. Careful: if −1 can also be a real value in the list, nobody can tell the two apart. <code>None</code> is safer there.</p>`],
["Is this the same as the deque for a sliding window maximum?", `<p>Nearly. Both throw out items at the back that a newcomer makes useless, so both stay in order. But a window moves on: its oldest item has to leave at the front when it is too old. A stack is open at one end only, so for a window you take a deque. If nothing in the question gets too old, the stack is enough.</p>`]],
myth:[
["The next greater item is the greatest item that comes later", `It is the <b>first</b> later item that is bigger. In <code>[2, 5, 9]</code> the answer for 2 is 5, not 9. The greatest later item is an easier question: walk from the right and carry the maximum along.`],
["At the end, the stack holds the whole list, sorted", `It holds only the items that never got an answer. After "next greater" on <code>[4, 9, 2, 7]</code>, 9 and 7 are left. The 4 and the 2 were popped on the way.`],
["A popped item could still be needed later", `Take "next greater". The popped item has its own answer already. And a later item that looks back to the left meets the newcomer first, which is closer and bigger. So the popped item can never be anybody's answer again.`]]});
// ==== dsa.tree ====
MORE({id:"dsa.tree",
wk:{t:"How big is every folder?",
h:`<p>Each folder has files of its own (the number, in MB) and can hold up to two more folders. The first one listed is its left child, the second its right child.</p>
<pre><code>Home 2
  Photos 5
    Summer 40
    Winter 25
  Work 1
    Old 8</code></pre>
<p>How much space does each folder take, with everything inside it?</p>`,
steps:[
["1. The slow way first", `<p>Start at each folder, walk through everything inside it, and add it up. The walk from Home visits 6 folders, the one from Photos 3, the one from Work 2, and those from Summer, Winter and Old 1 each. That makes 14 visits for 6 folders, because Home adds up again what Photos has added up already.</p>
<p>It gets worse when folders lie inside each other in one long line. Then n folders need about n²/2 visits.</p>`],
["2. Say what the function gives back", `<p>One sentence, before any code: <b><code>total(folder)</code> is the size of a folder with everything inside it</b>.</p>
<p>The smallest case comes next. Where there is no folder (<code>None</code>), the size is 0.</p>`],
["3. Suppose the smaller answers are there", `<p>Stand at Photos and suppose that its two folders have answered: 40 and 25. What is left to do? Add your own files, 5 + 40 + 25 = 70, and pass the 70 up.</p>
<p>Home never looks inside Photos. It needs only this one number, so nothing is added up twice.</p>`],
["4. Trace it", `<table class="trace"><tr><th>folder</th><th>own files</th><th>left says</th><th>right says</th><th>gives back</th></tr>
<tr><td>Summer</td><td>40</td><td>0</td><td>0</td><td>40</td></tr>
<tr><td>Winter</td><td>25</td><td>0</td><td>0</td><td>25</td></tr>
<tr><td>Photos</td><td>5</td><td>40</td><td>25</td><td>70</td></tr>
<tr><td>Old</td><td>8</td><td>0</td><td>0</td><td>8</td></tr>
<tr><td>Work</td><td>1</td><td>8</td><td>0</td><td>9</td></tr>
<tr><td>Home</td><td>2</td><td>70</td><td>9</td><td>81</td></tr></table>
<p>The rows stand in the order in which the calls <b>finish</b>. Home is asked first and answers last, because it waits for everything inside it: postorder. Work holds only one folder. Its empty side answers 0, so this case needs no extra code.</p>`],
["5. The code", `<pre><code class="py">class Folder:
    def __init__(self, own, left=None, right=None):
        self.own, self.left, self.right = own, left, right

def total(folder):
    if folder is None:
        return 0
    left, right = total(folder.left), total(folder.right)
    folder.size = folder.own + left + right
    return folder.size

photos = Folder(5, Folder(40), Folder(25))
work = Folder(1, Folder(8))
home = Folder(2, photos, work)
[total(home), photos.size, work.size]  # -&gt; [81, 70, 9]</code></pre>
<p>One call for Home is enough. On the way back, every folder has written down its own size.</p>`],
["6. Cost, and what else this shape can do", `<p>Each folder is asked once: O(n) time. The sizes are the answer, one number for each folder. Apart from them, only the calls that wait for an answer take space: at most h at the same time, where h is the height. So the extra space is O(h).</p>
<p>Test no folder at all (0), a single folder, and folders in one long line.</p>
<p>Change only the line that combines, and the same function answers other questions. <code>1 + left + right</code> counts the folders. <code>1 + max(left, right)</code> is the height. If a folder can hold more than two others, loop over a list of children instead of left and right.</p>`]]},
faq:[
["Does the height count nodes or edges?", `<p>Both are in use, so say which one you mean. This course counts nodes: a single node has height 1, an empty tree 0. Many books count edges: then a single node has height 0, and an empty tree −1. Only the answer for <code>None</code> changes. And don't mix it up with depth. Depth is measured from the root down to a node, height from a node down to its deepest leaf.</p>`],
["How does Python know where to go on after the left side?", `<p>The call for the parent isn't over yet. It waits on the call stack, with its own variables and the place where it stopped. When the left side has returned its answer, Python goes on exactly there and calls the right side. Every call has its own <code>node</code>, although the name is always the same.</p>`],
["Full, complete, perfect, balanced: what is the difference?", `<p><b>Full</b>: every node has two children or none. <b>Complete</b>: every level has all the nodes it can hold. Only the last one may stop early, and it is filled from the left. A heap looks like this. <b>Perfect</b>: every level has all the nodes it can hold, the last one too. <b>Balanced</b>, in most interviews: at every node, the heights of the two sides differ by at most 1. Careful: a full tree can still be one long chain, with an extra leaf at every step.</p>`],
["How do I walk through a tree without recursion?", `<p>Keep a stack yourself, and put the root on it. Then repeat until the stack is empty: take the top node off, handle it, put its right child on, then its left child (if it has them). The left one is now on top and comes next: that is preorder. In Python you need this for very deep trees: by default the program stops with a RecursionError after about 1,000 calls inside each other.</p>`],
["Why don't I need a visited set here?", `<p>In a tree there is exactly one way from the root to each node, and the links only lead down. So you can't meet the same node twice. In a graph there can be several ways to a node, and ways back, so there you need the set. If your tree nodes also have a link to their parent and you follow it, you need protection again: remember where you came from.</p>`]],
myth:[
["In a binary tree, the smaller values are on the left", `Only a binary <b>search</b> tree promises that. "Binary" just says: at most two children. In a plain binary tree a value can stand anywhere, so to find it you may have to look at all n nodes.`],
["The minimum depth is the maximum depth with <code>min</code> in place of <code>max</code>", `A node with one child breaks this. Its missing side answers 0, and <code>min</code> takes that, although no leaf is there. For three nodes in a line you get 1 instead of 3. If one side is missing, take the other one.`],
["The longest path between two nodes goes through the root", `It can lie completely on one side, if that side has two deep branches and the other is short. So add up left height and right height at <b>every</b> node, and keep the best.`],
["A tree is balanced if both sides of the root are equally high", `Each side can be one long line. Then the root looks fine, and the height is still about n/2. The rule must hold at every node, not only at the root.`]]});
// ==== dsa.bst ====
MORE({id:"dsa.bst",
wk:{t:"The most expensive bike you can afford",
h:`<p>A shop keeps its bikes in a search tree, ordered by price:</p>
<pre><code>            60
         /      \\
       30        90
      /  \\      /  \\
    20    45  75   120
         /  \\
       40    50</code></pre>
<p>You have 48 to spend. Which is the most expensive bike that you can pay for?</p>`,
steps:[
["1. The slow way, and a wrong shortcut", `<p>Look at all nine prices and keep the largest that isn't above 48. That is correct, but it is O(n), and it doesn't use the order at all.</p>
<p>A shortcut that looks right: search for 48, and if it isn't there, take the bike where the search ended. Here the search ends at 50, and that is too much. So the last stop isn't always the answer.</p>`],
["2. What one look at a bike tells you", `<p><b>It costs more than 48.</b> Everything on its right costs even more. That whole side is out, so go left.</p>
<p><b>It costs 48 or less.</b> You can buy it. Everything on its left is cheaper, so nothing there is better. Only the right side can have a better one, so go right.</p>`],
["3. What to carry along", `<p>One thing: <b>the last bike that you could pay for</b>. You don't even have to compare it with the one before. After a step to the right you only meet higher prices, so each new bike that fits is a better one.</p>`],
["4. Trace it", `<table class="trace"><tr><th>price here</th><th>48 is enough?</th><th>best so far</th><th>go</th></tr>
<tr><td>60</td><td>no</td><td>none</td><td>left</td></tr>
<tr><td>30</td><td>yes</td><td>30</td><td>right</td></tr>
<tr><td>45</td><td>yes</td><td>45</td><td>right</td></tr>
<tr><td>50</td><td>no</td><td>45</td><td>left</td></tr></table>
<p>There is nothing on the left of 50, so the walk is over. The answer is 45. You looked at 4 bikes of 9. The prices 20, 40, 75, 90 and 120 were never touched.</p>`],
["5. The code", `<pre><code class="py">class Node:
    def __init__(self, price, left=None, right=None):
        self.price, self.left, self.right = price, left, right

def best_bike(node, budget):
    best = None
    while node:
        if node.price &gt; budget:
            node = node.left
        else:
            best = node.price
            node = node.right
    return best

cheap = Node(30, Node(20), Node(45, Node(40), Node(50)))
shop = Node(60, cheap, Node(90, Node(75), Node(120)))
budgets = [48, 60, 10, 500]
[best_bike(shop, b) for b in budgets]  # -&gt; [45, 60, None, 120]</code></pre>`],
["6. Cost, the cases to test, and the other direction", `<p>Each step goes down one level: O(h) time, and O(1) extra space, because there is no recursion.</p>
<p>The list <code>budgets</code> tests the special cases: exactly a price (60), below all prices (10, so the answer is <code>None</code>), and above all prices (500). Test an empty shop too.</p>
<p>The largest value that isn't above x is called the <b>floor</b> of x. The smallest value that isn't below x is the <b>ceiling</b>. For the ceiling, swap the sides: carry the node along when you go left.</p>`]]},
faq:[
["When do I take a hash map, and when a search tree?", `<p>Ask if the <b>order</b> matters. A dict finds, adds and removes in O(1) on average, but its keys don't stand in order of size. A balanced search tree needs O(log n) for each of these, and it can do more: the smallest value, the next bigger one, everything from 20 to 50, or all values from small to large. For "is it there?" alone, take the hash map.</p>`],
["Why is the height of a balanced tree about log n?", `<p>Each level has room for twice as many nodes as the level above it: 1, 2, 4, 8 and so on. Add them up, and 10 levels have room for 1,023 nodes, 20 levels for more than a million. Turn it round: a million values fit into 20 levels, and a search looks at one node per level at most. The usual balanced trees (AVL, red-black) aren't filled so perfectly, but they are never more than about twice as high.</p>`],
["Why does the inorder successor replace a deleted node?", `<p>This is about a node with two children. The new value there must be bigger than everything that stays on the left, and smaller than everything that stays on the right. Only two values in the tree can do that: the largest one on the left side, and the smallest one on the right side. The second one is the inorder successor. Both are fine. And neither can have two children itself, so it is easy to take out of its old place.</p>`],
["What do I do with equal values?", `<p>First ask if they can occur. The simplest rule: give each node a counter, and add 1 when the value comes again. Then all nodes stay different, and search and delete stay almost the same. Or always send equal values to the right. Then "right" means "bigger or equal", and your check of the tree has to allow that. In a tree that balances itself, a rotation can move an equal value to the left side after all, so there the counter is safer.</p>`],
["How does a balanced tree stay balanced?", `<p>With rotations. An AVL tree, for example, checks the nodes on the way back up after adding or removing a value. Where one side is more than 1 level higher than the other, it rotates. Take 10, 20, 30 in one line to the right: 20 moves up, and 10 moves down to its left. If 20 had a left child, that child now hangs on the right of 10. The order from left to right stays the same, and only a few links change. You seldom have to write this in an interview. Be ready to explain it.</p>`]],
myth:[
["A search tree finds values faster than a sorted list", `Both throw away about half of the rest with each comparison, if the tree is balanced. The tree wins when values come and go, because nothing has to move over. If the data never changes, a sorted list is simpler and needs less memory.`],
["The smallest value is always a leaf", `Go left until there is no left child: that node is the smallest. It can still have a right child. If you insert 1 and then 2, the smallest value is the root.`],
["I can just change a value inside the tree", `The new value may be on the wrong side of a node above or below it. Later searches then walk past it. Take the old value out and insert the new one.`]]});
// ==== dsa.heap ====
MORE({id:"dsa.heap",
wk:{t:"One queue, three checkouts: when is everybody served?",
h:`<p>A shop closes its doors. Seven people still stand in one queue, and three checkouts are open. Whoever is next in the queue goes to the checkout that is free first. They need <code>[5, 3, 8, 2, 4, 6, 1]</code> minutes, in this order. After how many minutes is everybody served?</p>`,
steps:[
["1. A quick guess, and the slow way", `<p>The guess: add up the minutes and share them between the checkouts. 29 / 3 is a bit less than 10. But nobody can be split between two checkouts, so it can take longer than that.</p>
<p>The slow way: write down for each checkout when it is free. For each person, look at all of them and choose the earliest. That is correct, and for 3 checkouts it is good enough. But think of 500 servers and a million jobs: that takes 500 million looks.</p>`],
["2. What to carry along", `<p>For each checkout only one number: <b>the minute at which it is free</b>. The next person takes the smallest of these numbers. Then this number grows, and you need the smallest one again.</p>
<p>"The smallest, again and again, while the numbers change": that is the sign for a heap.</p>`],
["3. One step for each person", `<p>Take the smallest number out of the heap. This is the minute when the person starts. Add the minutes that the person needs: now you know when the checkout is free again. Put this number into the heap.</p>
<p>So the heap always holds three numbers, one for each checkout. Which checkout it is doesn't matter for the answer.</p>`],
["4. Trace it", `<p>At the start all checkouts are free, and the heap is <code>[0, 0, 0]</code>.</p>
<table class="trace"><tr><th>needs</th><th>starts</th><th>done</th><th>heap after</th></tr>
<tr><td>5</td><td>0</td><td>5</td><td>[0, 0, 5]</td></tr>
<tr><td>3</td><td>0</td><td>3</td><td>[0, 5, 3]</td></tr>
<tr><td>8</td><td>0</td><td>8</td><td>[3, 5, 8]</td></tr>
<tr><td>2</td><td>3</td><td>5</td><td>[5, 8, 5]</td></tr>
<tr><td>4</td><td>5</td><td>9</td><td>[5, 8, 9]</td></tr>
<tr><td>6</td><td>5</td><td>11</td><td>[8, 9, 11]</td></tr>
<tr><td>1</td><td>8</td><td>9</td><td>[9, 11, 9]</td></tr></table>
<p>Look at <code>[0, 5, 3]</code>: it isn't sorted, and it doesn't have to be. Only the first number is sure to be the smallest.</p>
<p>The answer is 11, the <b>largest</b> number in the last row. The last person in the queue is done after 9 minutes, but the one before needs until minute 11.</p>`],
["5. The code", `<pre><code class="py">import heapq

def all_served(minutes, checkouts):
    free_at = [0] * checkouts
    for m in minutes:
        start = heapq.heappop(free_at)
        heapq.heappush(free_at, start + m)
    return max(free_at)

all_served([5, 3, 8, 2, 4, 6, 1], 3)  # -&gt; 11</code></pre>
<p><code>[0] * checkouts</code> is a heap already, because all its numbers are equal. If you start with different numbers, call <code>heapq.heapify</code> first.</p>`],
["6. Cost, and the cases to test", `<p>Each person costs one pop and one push. For n people and k checkouts that is O(n log k) time and O(k) extra space. With 500 servers, a pop or a push walks through at most 9 levels, not through 500 numbers.</p>
<p>At the end you need the largest number, and a min-heap doesn't have that on top. <code>max</code> looks at all k numbers, but only once.</p>
<p>Test one checkout (29, the plain sum), more checkouts than people (8, the longest one), and an empty queue (0).</p>`]]},
faq:[
["Is a heap a kind of search tree?", `<p>No. Both are trees with a rule, but the rules look in different directions. In a heap the rule goes from top to bottom: no parent is bigger than its children. Left and right mean nothing. In a search tree it goes from left to right: smaller, node, bigger. So a heap has the smallest value ready, but for any other value you may have to look at every item. A search tree finds each value on one path.</p>`],
["How can a plain list be a tree?", `<p>Because the shape is always the same: level by level, from left to right, without gaps. So the position alone says who belongs to whom. The children of the item at index i are at <code>2 * i + 1</code> and <code>2 * i + 2</code>: for index 1 these are 3 and 4. You need no nodes and no links. A new item goes to the end of the list, and then climbs to its place.</p>`],
["Can I take out or change an item in the middle?", `<p>Not quickly. A heap isn't made for searching, so finding the item takes O(n). The usual trick: leave the old entry where it is, and push a new one. Keep the valid values in a dict. When an entry comes to the top and doesn't match the dict, it is out of date: throw it away. This is called lazy deletion. Dijkstra's algorithm is often written like this.</p>`],
["Is there really no max-heap in Python?", `<p>Since Python 3.14 there is one: <code>heapq</code> has <code>heapify_max</code>, <code>heappush_max</code> and <code>heappop_max</code>. An interview site may run an older version, so know the trick with the minus sign as well: push <code>-x</code>, and turn the sign round again when you take it out.</p>`],
["<code>heappushpop</code> or <code>heapreplace</code>: what is the difference?", `<p>Both do a push and a pop in one step. That is faster than two calls, but the order differs. <code>heappushpop(h, x)</code> puts x in first, so x itself can come straight back. That fits "keep the k largest". <code>heapreplace(h, x)</code> takes out the smallest first and then puts x in, even if x is smaller. So for the k largest, check <code>x &gt; h[0]</code> before you call it. For the checkouts it fits as it is: one number leaves, and its new value comes in.</p>`]],
myth:[
["<code>h[1]</code> is the second smallest item", `The second smallest is a child of the top one, so it is at <code>h[1]</code> <b>or</b> <code>h[2]</code>. In the heap <code>[1, 5, 2]</code> it is at <code>h[2]</code>. And the last item doesn't have to be the largest.`],
["Pushing all items one by one is as good as <code>heapify</code>", `n pushes cost O(n log n) in the worst case, for example when each new item is the smallest so far. <code>heapify</code> on the whole list is O(n). If you have all items at the start, use it.`],
["Taking everything out of a heap is a faster way to sort", `n pops cost O(n log n), the same as sorting. A heap pays off when you need only the first few items, or when new ones keep coming in between.`],
["The heap where a program keeps its objects is this heap", `Only the name is the same. In "stack and heap", the heap is a part of the memory. It has nothing to do with parents, children or the smallest item.`]]});
