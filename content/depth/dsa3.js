// ==== dsa.graph ====
MORE({id:"dsa.graph",
wk:{t:"Which route to the Lake uses the fewest roads?",
h:`<p>Here are seven places in a town. After each name you see where its roads lead. Every road goes both ways:</p>
<pre><code>Home:   Park, Shop
Park:   Home, Pool
Shop:   Home, School
Pool:   Park, School, Zoo
School: Pool, Lake, Shop
Zoo:    Pool, Lake
Lake:   School, Zoo</code></pre>
<p>You cycle from Home to the Lake. Which route uses the fewest roads? Return the route itself, not only a number.</p>`,
steps:[
["1. Follow the first road and see", `<p>Always go on to the first new place in the list, until you are at the Lake. That gives Home, Park, Pool, School, Lake: 4 roads. It is a route, but is it the shortest? Going deep first (DFS) can't tell you.</p>
<p>To be sure, you would have to try all routes. Here there are only 4. But if you pass 20 blocks of houses and can go left or right around each one, there are more than a million.</p>`],
["2. Go out in rings", `<p>Visit all places that are 1 road away, then all that are 2 roads away, and so on. When you meet the Lake for the first time, there can't be a shorter route: you would have met it in an earlier ring.</p>
<p>A <b>queue</b> gives you this order by itself. The places that were found first are taken out first.</p>`],
["3. What to carry along", `<p>Keep a note for each place: <b>where did you come from?</b> Put it into a dict when you see the place for the first time, and never change it.</p>
<p>This one dict does two jobs. "Is the place in the dict?" tells you if you have seen it, so you need no extra visited set. And at the end the notes lead you back to the start.</p>`],
["4. Trace it", `<table class="trace"><tr><th>take out</th><th>new from here</th><th>queue after</th></tr>
<tr><td>Home</td><td>Park, Shop</td><td>Park, Shop</td></tr>
<tr><td>Park</td><td>Pool</td><td>Shop, Pool</td></tr>
<tr><td>Shop</td><td>School</td><td>Pool, School</td></tr>
<tr><td>Pool</td><td>Zoo</td><td>School, Zoo</td></tr>
<tr><td>School</td><td>Lake</td><td>Zoo, Lake</td></tr>
<tr><td>Zoo</td><td>none</td><td>Lake</td></tr>
<tr><td>Lake</td><td>goal: stop</td><td>empty</td></tr></table>
<p>At Pool there is also a road to School. But School was seen from Shop already, so its note stays.</p>
<p>Now walk back. You came to the Lake from School, to School from Shop, and to Shop from Home. Turn this round: <b>Home, Shop, School, Lake</b>. That is 3 roads.</p>`],
["5. The code", `<pre><code class="py">from collections import deque

def route(roads, start, goal):
    came_from, queue = {start: None}, deque([start])
    while queue:
        place = queue.popleft()
        if place == goal:
            path = []
            while place is not None:
                path.append(place)
                place = came_from[place]
            return path[::-1]
        for nxt in roads[place]:
            if nxt not in came_from:
                came_from[nxt] = place
                queue.append(nxt)
    return None

roads = {"Home": ["Park", "Shop"], "Park": ["Home", "Pool"],
         "Shop": ["Home", "School"],
         "Pool": ["Park", "School", "Zoo"],
         "School": ["Pool", "Lake", "Shop"],
         "Zoo": ["Pool", "Lake"], "Lake": ["School", "Zoo"]}
route(roads, "Home", "Lake")  # -&gt; ['Home', 'Shop', 'School', 'Lake']</code></pre>`],
["6. Cost, and the cases to test", `<p>Each place enters the queue at most once, and each road is looked at twice at most, once from each end. With V places and E roads that is O(V + E) time, and O(V) extra space for the notes and the queue.</p>
<p>Test a start that is also the goal (the route is just <code>['Home']</code>), a goal that can't be reached (<code>None</code>), and two routes of the same length. Both are right then, so ask if you may return either one.</p>`]]},
faq:[
["Can I keep the whole route in the queue instead?", `<p>Yes, and it is easy to write: put <code>path + [nxt]</code> into the queue. But each <code>+</code> copies the route so far. With many places and long routes, that is a lot of copying and memory. A note "I came from here" is one small entry for each place, and you build the route only once, at the end. If you start with the simple version, say what it costs.</p>`],
["My input is a list of edges. What do I do with it?", `<p>Turn it into an adjacency list first. For each edge (a, b), add b to the list of a. If the edge goes both ways, add a to the list of b too. Careful: a node without any edge doesn't appear in the input at all. If you know that there are n nodes, start with n empty lists. Otherwise the lonely nodes are missing when you count groups.</p>`],
["Why is it O(V + E) and not O(V · E)?", `<p>V is the number of nodes, E the number of edges. One loop stands inside the other, so multiplying looks right. But when you take out a node, you only look at <b>its own</b> edges, not at all edges of the graph. Over the whole search, each edge is looked at twice at most, once from each end. So you add: V nodes, plus at most 2E looks.</p>`],
["The question doesn't mention a graph. How do I see that it is one?", `<p>Look for <b>situations</b> and <b>moves</b>. A situation is a node: a square on a board, a word, how much water is in two jugs. A move is an edge, because it leads from one situation to another. "The fewest moves" then means BFS. You don't have to build the graph first: a function that returns the next situations is enough.</p>`],
["Do I stop when I first see the goal, or when I take it out?", `<p>With BFS both are right. The first time you see a place, you have found a shortest way to it, so stopping at once only saves some work. With Dijkstra's algorithm it is different. There the roads have different lengths, and a better way can still turn up while the place is waiting. So there you stop only when you take the goal out.</p>`]],
myth:[
["On a road map, BFS finds the shortest way", `It finds the way with the <b>fewest roads</b>. One long road can be worse than three short ones. If the roads have different lengths, take Dijkstra's algorithm.`],
["A visited set is only needed if the graph has a cycle", `Take one-way edges and no cycle. You can't run in circles, but two ways can still meet at one node, and then you search everything behind it twice. Behind a second such node it is four times, and behind 20 of them more than a million times.`],
["One search visits the whole graph", `It visits only what can be reached from the start. Other parts may have no connection to it. To see everything, go through all nodes, and start a new search from each one that isn't visited yet.`],
["If I can get from A to B, I can also get back", `That is certain only if the edges go both ways. With one-way edges you can reach a node and be stuck there. So ask early: is the graph directed or undirected?`]]});
// ==== dsa.topo ====
MORE({id:"dsa.topo",
wk:{t:"In which order does a spreadsheet work out its cells?",
h:`<p>Six friends plan a day at the zoo. Their sheet has six cells, and some of them need others. The first one, <code>share</code>, is what each friend pays:</p>
<pre><code>share  = total / people
total  = bus + entry
entry  = people * ticket
bus    = 90
people = 6
ticket = 12</code></pre>
<p>From top to bottom it doesn't work: the first cell needs "total", and that isn't known yet. Find an order in which every formula has its numbers ready.</p>`,
steps:[
["1. The slow way first", `<p>Go from top to bottom and work out what you can. Skip a cell if one of its numbers is missing. Then start again from the top, until every cell has a value. Here that takes 4 rounds of 6 cells: 24 looks.</p>
<p>If every cell waits for the one below it, each round finishes only one cell. Then n cells need n rounds, and that is n² looks. Most of them are wasted: you ask the same cells again and again, "Can you go now?"</p>`],
["2. What to carry along", `<p>For each cell, count <b>how many of its numbers are still missing</b>. "share" uses two cells, so it starts at 2. "bus" uses none, so it starts at 0. A cell at 0 is ready. This count is the in-degree.</p>
<p>And when a cell is done, you must know who was waiting for it. The sheet says what a cell needs. Turn that round once, and note for each cell <b>who uses it</b>.</p>`],
["3. One step", `<p>Take a ready cell and work it out. Then lower the count of every cell that uses it. A cell that falls to 0 is ready now, so it joins the queue.</p>
<p>Nobody has to ask "Can you go now?" any more. A cell is told when its time has come.</p>`],
["4. Trace it", `<p>The queue starts with the three cells at 0: bus, people and ticket.</p>
<table class="trace"><tr><th>take</th><th>value</th><th>counts down</th><th>ready after</th></tr>
<tr><td>bus</td><td>90</td><td>total→1</td><td>people, ticket</td></tr>
<tr><td>people</td><td>6</td><td>share→1<br>entry→1</td><td>ticket</td></tr>
<tr><td>ticket</td><td>12</td><td>entry→0</td><td>entry</td></tr>
<tr><td>entry</td><td>72</td><td>total→0</td><td>total</td></tr>
<tr><td>total</td><td>162</td><td>share→0</td><td>share</td></tr>
<tr><td>share</td><td>27</td><td>none</td><td>empty</td></tr></table>
<p>"total→1" means: total now waits for only 1 more cell. Look at any row: the numbers for its formula stand in the rows above it. Entry is 6 · 12 = 72, total is 90 + 72 = 162, and the share of each friend is 162 / 6 = 27.</p>`],
["5. The code", `<pre><code class="py">from collections import deque

def plan(needs):
    missing = {cell: len(needs[cell]) for cell in needs}
    used_by = {cell: [] for cell in needs}
    for cell in needs:
        for other in needs[cell]:
            used_by[other].append(cell)
    ready = deque(cell for cell in needs if missing[cell] == 0)
    done = []
    while ready:
        cell = ready.popleft()
        done.append(cell)
        for user in used_by[cell]:
            missing[user] -= 1
            if missing[user] == 0:
                ready.append(user)
    return done if len(done) == len(needs) else None

needs = {"share": ["total", "people"], "total": ["bus", "entry"],
         "entry": ["people", "ticket"],
         "bus": [], "people": [], "ticket": []}
plan(needs)  # -&gt; ['bus', 'people', 'ticket', 'entry', 'total', 'share']</code></pre>`],
["6. Cost, and a sheet that can't work", `<p>Each cell is taken once, and each use of a cell is counted down once. With V cells and E uses, that is O(V + E) time. The lists of who uses what need O(V + E) space as well.</p>
<p>Now change one cell: <code>bus = share * 2</code>. Then bus waits for share, share waits for total, and total waits for bus. That is a circle. Only people, ticket and entry come out, 3 cells of 6, so the function returns <code>None</code>. A spreadsheet program reports a circular reference in this case.</p>
<p>Test this circle, a sheet with nothing but numbers, and an empty sheet.</p>`]]},
faq:[
["Must the ready tasks wait in a queue?", `<p>No. Any ready task may go next, so a stack or a set works too. You just get another valid order. Let the question decide: take a queue if you also want to count rounds, such as semesters, and a heap if the smallest number or name should come first. With a heap the cost is O(E + V log V).</p>`],
["Kahn's algorithm or DFS: which one should I learn?", `<p>Kahn's first. It is easy to explain, it needs no recursion, and a cycle shows by itself, because some tasks don't come out. The DFS version needs no counts: add a task to a list when everything that depends on it is finished, and turn the list round at the end. But to notice a cycle there, you need the three colours: new, in progress, finished. Both cost O(V + E).</p>`],
["How do I find the tasks that form the cycle?", `<p>Start at any task that didn't come out. It still waits for another one that didn't come out either: go there. Do the same again. There are only so many tasks, so sooner or later you meet one for the second time. The steps between its first and its second visit are a cycle. You walked against the arrows, so turn the list round.</p>`],
["How do I test my answer when many orders are right?", `<p>Don't compare it with one expected list. Check the rules. Every task must be there exactly once, and for each rule "a before b", a must have the smaller position. Sometimes the question is if there is only <b>one</b> valid order. That is so exactly when there are never two tasks ready at the same time.</p>`],
["How long does everything take if there are enough people?", `<p>Go through the tasks in topological order and carry one more number along: when is each task finished? A task can start when all the tasks that it needs are finished. So its start is the largest of their finishing times, or 0 if it needs none. Add its own time, and you have its finish. The largest finish of all is the answer. The chain of tasks that leads to it is called the critical path.</p>`]],
myth:[
["If a stands before b in the order, b needs a", `Only the arrows say that. A list has to put one task before the other, even if they have nothing to do with each other. Then another order, with b before a, is just as valid, and the two could even run at the same time.`],
["Every task that is left over is part of the cycle", `Some only wait behind it. Say a and b need each other, and c needs b. Then all three are left over, but only a and b form the cycle.`],
["I can use a normal sort and give it the rules", `A normal sort needs an answer for every pair, and here many pairs have no rule. If "a before b" is the only one, Python's <code>sorted</code> leaves <code>["b", "c", "a"]</code> as it is, because it never compares a with b.`],
["It does no harm if the same rule comes twice", `It can do harm. If you keep the neighbours in a set, the second copy disappears there, but the count goes up twice. It is lowered only once and never reaches 0, so you report a cycle that isn't there. Use lists, or count only new pairs.`]]});
// ==== dsa.back ====
MORE({id:"dsa.back",
wk:{t:"Two suitcases, five things: does everything fit?",
h:`<p>You fly with two suitcases, A and B. Each may weigh 10 kg at most. The things that you want to take weigh <code>[5, 4, 6, 3, 2]</code> kg. Can everything come along, and what goes where?</p>`,
steps:[
["1. Two obvious ways", `<p><b>Put each thing into the first suitcase with enough room.</b> That is quick. Here 5 and 4 go into A, then 6 and 3 into B. Now both weigh 9 kg, and the last thing, 2 kg, fits nowhere. But this doesn't prove that it can't be done.</p>
<p><b>Write down every way to share the things out, and weigh each one.</b> That is certain. But each thing has 2 places: 32 ways for 5 things, and more than a billion for 30. And much of this work is for nothing. With 5 and 6 in the same suitcase it weighs 11 kg already, wherever the rest goes. That alone rules out half of all the ways.</p>`],
["2. Take one thing out again", `<p>Begin like the quick way. When a thing fits nowhere, don't give up, and don't start again from nothing. <b>Go back one step, take the last thing out, and try its next place.</b> If it has no other place, go back one more step.</p>`],
["3. The rule for one thing", `<p>Say what the function does: <b><code>place(i)</code> puts in thing i and everything after it, and tells you if that worked</b>.</p>
<p>For each suitcase with enough room: put thing i in, and let <code>place(i + 1)</code> do the rest. If the rest worked, answer <code>True</code>. If not, take thing i out again and try the next suitcase. No suitcase left? Then answer <code>False</code>, and an earlier thing has to move.</p>`],
["4. Trace it", `<table class="trace"><tr><th>thing</th><th>kg in A</th><th>kg in B</th><th>what happens</th></tr>
<tr><td>5</td><td>5</td><td>0</td><td>into A</td></tr>
<tr><td>4</td><td>9</td><td>0</td><td>into A</td></tr>
<tr><td>6</td><td>9</td><td>6</td><td>into B</td></tr>
<tr><td>3</td><td>9</td><td>9</td><td>into B</td></tr>
<tr><td>2</td><td>9</td><td>9</td><td>fits nowhere</td></tr>
<tr><td>3</td><td>9</td><td>6</td><td>out of B</td></tr>
<tr><td>6</td><td>9</td><td>0</td><td>out of B</td></tr>
<tr><td>4</td><td>5</td><td>0</td><td>out of A</td></tr>
<tr><td>4</td><td>5</td><td>4</td><td>into B</td></tr>
<tr><td>6</td><td>5</td><td>10</td><td>into B</td></tr>
<tr><td>3</td><td>8</td><td>10</td><td>into A</td></tr>
<tr><td>2</td><td>10</td><td>10</td><td>into A</td></tr></table>
<p>The 2 fits nowhere, so the 3 comes out. It has no other place, because A would weigh 12. So the 6 comes out, and it has no other place either. Then the 4 comes out, and this one can still go into B. From there everything fits: 5, 3 and 2 in A, 4 and 6 in B.</p>`],
["5. The code", `<pre><code class="py">def pack(things, limit):
    cases = [[], []]

    def place(i):
        if i == len(things):
            return True
        for case in cases:
            if sum(case) + things[i] &lt;= limit:
                case.append(things[i])
                if place(i + 1):
                    return True
                case.pop()
        return False

    return cases if place(0) else None

pack([5, 4, 6, 3, 2], 10)  # -&gt; [[5, 3, 2], [4, 6]]</code></pre>
<p>Look at <code>return True</code> inside the loop. Every waiting call passes it on to the one before, so the whole search stops at the first answer.</p>`],
["6. Cost, and how to get there faster", `<p>In the worst case each thing is tried in both suitcases: O(2ⁿ) calls. The check <code>&lt;= limit</code> cuts off whole branches at once. That is pruning. At most n + 1 calls are open at the same time, so the extra space is O(n).</p>
<p>Each call also adds up the suitcases again with <code>sum</code>. For long lists, carry the two weights along instead.</p>
<p>The order of the things helps too. Take the heaviest first: they have the fewest places, so a dead end shows early. With <code>[6, 5, 4, 3, 2]</code> the same code never has to take anything out.</p>
<p>Test an empty list, one thing that is too heavy (<code>[11]</code>), and <code>[9, 9, 2]</code>. The last one weighs only 20 kg in all, and still the answer is <code>None</code>.</p>`]]},
faq:[
["What is the difference between backtracking and DFS?", `<p>Backtracking is a DFS over <b>choices</b>. What differs is the mark "already used". A DFS on a graph leaves it, because one visit to each node is enough. Backtracking takes it away on the way back, because another path may need the same thing. So for "is there a way out of this maze?", leave the marks. Take an open field of 5 by 5 cells without an exit, with steps up, down, left and right. A search from a corner makes 25 calls. If it wipes its marks on the way back, it makes 153,745.</p>`],
["Why undo? Can't each call get a list of its own?", `<p>It can. Write <code>bt(path + [x])</code>, and there is nothing to undo, because every call gets a new list. That is easy to get right, and fine for small inputs. The price is a copy at every step. With one shared list, you add one item and take it off again. Undo everything else that the calls share too: a board, a set of used items, a total in an outer variable.</p>`],
["I've seen two ways to write subsets. Which one is right?", `<p>Both. In the first, each call decides about one item: in or out. An answer is complete after the last item, so you save it only there. In the second, a loop chooses which item comes next. There every path is a subset already, so you save it at every call. Both give the same 2ⁿ subsets in a different order. Don't mix them: if the first version saves at every call, you get repeats.</p>`],
["How large may the input be?", `<p>Multiply the choices of all the steps. Two choices for each of 20 items make about a million ways, and for 30 items about a billion. Orders grow even faster: 10 items have 3,628,800 orders, and 12 items 479 million. So a limit like n ≤ 20 in the task is a hint that 2ⁿ is fine, and n ≤ 10 that you may go through all orders.</p>`],
["How do I know that I may cut off a branch?", `<p>You need a reason why <b>no</b> complete answer can come from it. "The total is too big already" is a good reason if all numbers are positive. With negative numbers it is wrong, because the total can still come down. If you aren't sure, run your program on small inputs with the cut and without it. Both must give the same answers.</p>`]],
myth:[
["Backtracking just tries everything", `It tries everything that can still work. One early "no" removes all the answers behind it. For 8 queens, one in each row, there are 16,777,216 boards. The program in this lesson makes 2,057 calls.`],
["I only have to undo a choice that failed", `That is enough if you stop at the first answer. If you want all answers, undo after a success too. Otherwise the next try starts with the old choice still in the path.`],
["With good pruning it is no longer exponential", `In the worst case it still is. Pruning makes many inputs fast, but it promises nothing. In an interview say both: the worst case, and what the pruning saves.`]]});
// ==== dsa.greedy ====
MORE({id:"dsa.greedy",
wk:{t:"One printer, four jobs: who goes first?",
h:`<p>Four people stand in line at the only printer. From first to last, their jobs take <code>[4, 1, 3, 2]</code> minutes. The printer does one job after another, and each person waits until their own job is done. Which order makes the four waiting times together as small as possible?</p>`,
steps:[
["1. The slow way first", `<p>In the order of the line, the jobs are done after 4, 5, 8 and 10 minutes. That is 27 minutes of waiting in total.</p>
<p>To find the best order you could try them all. Four jobs have 24 orders. Ten jobs have 3,628,800, and an eleventh job makes it 11 times as many. The answer would be right, but for a long list you would never get it. You want a rule that gives you the best order directly.</p>`],
["2. Guess a rule, then try to break it", `<p>Three rules sound sensible. First come, first served. Longest first, so that the big job is out of the way. Shortest first. Try them on a tiny input: a job of 3 minutes, and after it a job of 1 minute.</p>
<table class="trace"><tr><th>rule</th><th>order</th><th>done after</th><th>total</th></tr>
<tr><td>first come</td><td>3 1</td><td>3 4</td><td>7</td></tr>
<tr><td>longest</td><td>3 1</td><td>3 4</td><td>7</td></tr>
<tr><td>shortest</td><td>1 3</td><td>1 4</td><td>5</td></tr></table>
<p>One small example, and two rules are out. The third is still standing, but that is no proof. It needs a reason.</p>`],
["3. The reason: swap two neighbours", `<p>Take two jobs that stand next to each other, the longer one first: 4, then 1. Swap them. The short job is done 4 minutes earlier, the long one 1 minute later. For everybody else nothing changes, because the two jobs together still take 5 minutes. So the total falls by 4 − 1 = 3. Go on swapping:</p>
<table class="trace"><tr><th>swap</th><th>order after</th><th>done after</th><th>total</th></tr>
<tr><td>none</td><td>4 1 3 2</td><td>4 5 8 10</td><td>27</td></tr>
<tr><td>4, 1</td><td>1 4 3 2</td><td>1 5 8 10</td><td>24</td></tr>
<tr><td>4, 3</td><td>1 3 4 2</td><td>1 4 8 10</td><td>23</td></tr>
<tr><td>4, 2</td><td>1 3 2 4</td><td>1 4 6 10</td><td>21</td></tr>
<tr><td>3, 2</td><td>1 2 3 4</td><td>1 3 6 10</td><td>20</td></tr></table>
<p>Every swap helps. So an order in which a longer job stands right before a shorter one is never the best. Only one order has no such place: from short to long. This is an <b>exchange argument</b>. In an interview, three sentences are enough: "If a longer job stands right before a shorter one, I swap the two. The short one gains more than the long one loses, and nobody else notices. So the best order has no such pair, and only the sorted order has none."</p>`],
["4. What to carry along", `<p>Now the greedy choice is clear: whenever the printer is free, start the shortest job that is left. Sorting puts the jobs into that order. Then one pass is enough, with two numbers: <b>the clock</b>, which says when the printer is free again, and <b>the total</b> of all waiting so far. Each job moves the clock on by its length. Then the clock shows how long this person has waited.</p>
<table class="trace"><tr><th>job</th><th>clock before</th><th>clock after</th><th>total</th></tr>
<tr><td>1</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>2</td><td>1</td><td>3</td><td>4</td></tr>
<tr><td>3</td><td>3</td><td>6</td><td>10</td></tr>
<tr><td>4</td><td>6</td><td>10</td><td>20</td></tr></table>
<p>The answer is 20, instead of 27. No choice was ever taken back.</p>`],
["5. The code", `<pre><code class="py">def least_waiting(jobs):
    clock = total = 0
    for minutes in sorted(jobs):
        clock += minutes
        total += clock
    return total

least_waiting([4, 1, 3, 2])  # -&gt; 20</code></pre>`],
["6. Cost, and the cases to test", `<p>Sorting costs O(n log n) and the pass O(n), so together it is O(n log n). <code>sorted</code> makes a new list: O(n) extra space. Test no jobs at all (the answer is 0), a single job, and two jobs of the same length.</p>
<p>Then change the question a little. Ten people wait for a job of 3 minutes, and one person waits for a job of 1 minute. Shortest first: the one person waits 1 minute and the ten wait 4 minutes each, 41 in total. The other way round, the ten wait 3 minutes each and the one waits 4: only 34. The old rule is broken, because a swap now moves ten people at once. The new rule sorts by minutes divided by people: 3 / 10 is less than 1 / 1, so the long job goes first. A greedy rule fits one exact question, not its neighbours.</p>`]]},
faq:[
["Greedy or dynamic programming: how do I decide?", `<p>Look at two things: what a choice gives you now, and what it leaves for later. If your choice is at least as good as every other one in both, greedy is safe. Each film counts as one film, and the one that ends first leaves the most time. Coins of 1, 3 and 4 are different. To pay 6, every choice costs one coin. But after the 4 you need two more coins (1 + 1), and after the 3 only one (3). When that can happen, compare all choices, and note the answers for the smaller amounts: that is dynamic programming.</p>`],
["How do I find out what to sort by?", `<p>If the task asks for an order, take two neighbours and ask when it helps to swap them. If the answer depends only on these two, you have your sort key. At the printer a swap helps when the first job is longer, so sort by length. If the task asks you to choose some items, write down the candidates, such as start, end and length, and try each one on three items. The wrong ones usually fail quickly.</p>`],
["How do I find a counterexample quickly?", `<p>Build one item that the rule loves and that spoils two others. Take the rule "shortest meeting first" and the meetings (1, 5), (4, 7) and (6, 10). The rule picks (4, 7), and that blocks both others: one meeting instead of two. At a computer, also write the slow solution that tries everything, and compare the two on many small inputs.</p>`],
["In the jump game I never choose anything. Why is it greedy?", `<p>You do choose: you keep only the farthest place you can reach, and forget everything else. That is safe. A jump may always be shorter than allowed, so whoever can reach place 7 can also stop at every place before it. A shorter reach can never help you later. Keeping the one best value and dropping the rest is the greedy step.</p>`],
["Is a greedy rule useless when it isn't always right?", `<p>No. For some tasks nobody knows a method that is always right and also fast. Packing parcels into as few vans as possible is one of them. There a greedy rule (biggest parcel first, into the first van with room) is quick and often close to the best. Just say clearly what you offer: "always the best answer", or "a good answer, quickly".</p>`]],
myth:[
["Greedy means: take the biggest", `The rule decides what "best" means: the film that ends first, the shortest job, the lowest price per kilo. Often the small thing is right, because it leaves the most room for everything that comes after it.`],
["A greedy answer is only roughly right", `If you can show that the rule is safe, the answer is exactly the best one. No order of the four print jobs beats 20 minutes. Only a rule without a reason is a guess.`],
["If the question changes only a little, the rule still works", `To see the most films, take the one that ends first. Now give each film a score and ask for the highest total. One long film with 9 points beats two short ones in the same hours with 2 points each, and the old rule misses it. That version needs dynamic programming.`],
["Every greedy algorithm begins with a sort", `A sort has one purpose: the best choice comes next. The jump game and the gas station don't need that. They go through the list as it is: O(n). And when new choices turn up while you work, sorting once isn't enough: a heap gives you the best one each time.`]]});
// ==== dsa.intervals ====
MORE({id:"dsa.intervals",
wk:{t:"When are all three friends free?",
h:`<p>Mia, Tom and Ana want to play music together, some time between 9:00 and 18:00. Their calendars say when each of them is busy, in full hours. Mia: <code>(9, 10), (12, 15)</code>. Tom: <code>(13, 14), (16, 17)</code>. Ana: <code>(10, 11)</code>. When are all three free?</p>`,
steps:[
["1. The slow way first", `<p>Go through the day hour by hour, and for each hour look at all the busy times. Here that is 9 hours × 5 busy times = 45 checks. It works as long as everything begins and ends on the hour. If one of them is busy until 10:45, you need smaller steps. Minute by minute, that is 540 × 5 = 2,700 checks for a single day.</p>
<p>The work grows with the length of the day. But the answer depends on five pairs of numbers only. So work with the pairs.</p>`],
["2. One list for everybody, sorted by start", `<p>It doesn't matter who is busy. As soon as one of them is busy, the three can't play together. So forget the names, put all the busy times into one list, and sort it by start:</p>
<p><code>(9, 10), (10, 11), (12, 15), (13, 14), (16, 17)</code></p>`],
["3. What to carry along", `<p>Walk through the list as in merging. But you don't have to keep the merged blocks. One number is enough: <b>busy until</b>, the latest end so far. At first it is 9, when the day begins. For each busy time ask: <b>does it start after "busy until"?</b> If yes, everybody is free in between.</p>
<p>You can trust this gap at once. The list is sorted, so nothing that is still to come starts earlier than this one. Then move "busy until" on to the new end, but never back.</p>`],
["4. Trace it", `<p>In each row, compare "busy until" with the start. The last column is the new "busy until", for the next row.</p>
<table class="trace"><tr><th>busy until</th><th>start</th><th>end</th><th>free</th><th>new</th></tr>
<tr><td>9</td><td>9</td><td>10</td><td>no</td><td>10</td></tr>
<tr><td>10</td><td>10</td><td>11</td><td>no</td><td>11</td></tr>
<tr><td>11</td><td>12</td><td>15</td><td>11 to 12</td><td>15</td></tr>
<tr><td>15</td><td>13</td><td>14</td><td>no</td><td>15</td></tr>
<tr><td>15</td><td>16</td><td>17</td><td>15 to 16</td><td>17</td></tr>
<tr><td>17</td><td>18</td><td></td><td>17 to 18</td><td></td></tr></table>
<p>Look at the busy time from 13 to 14. It ends at 14, but Mia is busy until 15, so the number stays 15. If it went back to 14, the next row would offer 14 to 16, and Mia would be missing for the first hour.</p>
<p>The last row is easy to forget. The end of the day works like one more busy time that starts at 18.</p>`],
["5. The code", `<pre><code class="py">def free_gaps(busy, day_start, day_end):
    gaps, busy_until = [], day_start
    for start, end in sorted(busy):
        if start &gt; busy_until:
            gaps.append((busy_until, start))
        busy_until = max(busy_until, end)
    if busy_until &lt; day_end:
        gaps.append((busy_until, day_end))
    return gaps

busy = [(9, 10), (12, 15), (13, 14), (16, 17), (10, 11)]
free_gaps(busy, 9, 18)  # -&gt; [(11, 12), (15, 16), (17, 18)]</code></pre>`],
["6. Cost, and the cases to test", `<p>Sorting n busy times costs O(n log n), and the walk costs O(n). The length of the day doesn't matter any more: with minutes instead of hours the work stays the same.</p>
<p>Test a day with no busy time (the whole day is free), one busy time that fills the day (no gap), two that only touch, and one inside another. Then ask what the input may contain. With a busy time after the end of the day, such as (19, 20), this code would offer 17 to 19, although the day ends at 18. Cut such times off first, or agree with the interviewer that there are none.</p>`]]},
faq:[
["Sort by start or by end?", `<p>By start, when all the intervals stay and you want to see how they lie: merging, gaps, clashes. You then meet them in the order in which they begin. By end, when you may drop some and want to keep as many as possible. The one that ends first leaves the most room for the others, so you take it first.</p>`],
["Why is it enough to look at the last interval I kept?", `<p>In the list you keep, each interval ends before the next one starts. So the last one has the latest end of all. If the new one starts after that, it starts after all the others have ended too. And it can't belong in front of them, because the input is sorted by start. Without the sort, this reason is gone, and so is the short code.</p>`],
["How do I remember the test for an overlap?", `<p>Think of the opposite. Two intervals are apart when one ends before the other starts. There are only two ways: <code>a_end &lt; b_start</code> or <code>b_end &lt; a_start</code>. In all other cases they overlap: <code>a_start &lt;= b_end and b_start &lt;= a_end</code>. If touching doesn't count in your task, write <code>&lt;</code> there. The part they share runs from the later start to the earlier end.</p>`],
["Counting rooms: a heap, or +1 and −1 events?", `<p>Both cost O(n log n). The events give you the number of rooms with very little code. The heap knows more: it holds one end time for each room, and the room that is free first is on top. So take the heap when you also have to say <i>which</i> room each meeting gets, and put pairs of (end, room number) into it.</p>`],
["Bookings arrive one by one. Do I have to sort again each time?", `<p>No. Keep the list sorted and find the place for the new booking by binary search, with <code>bisect</code>. If the bookings you accepted never overlap, it is enough to check the two neighbours of that place. A new booking that reaches one farther away runs into a neighbour first. Finding the place takes O(log n) steps. Putting the booking into a Python list then moves all later ones along: O(n), but a quick one.</p>`]],
myth:[
["Merging also tells me how many rooms I need", `Merging shows when at least one meeting is running, not how many. (9, 12), (10, 11) and (10, 11) become one block, but they need three rooms. Count the rooms on the original list, before you merge anything.`],
["If A overlaps B and B overlaps C, then A overlaps C", `Take (1, 4), (3, 7) and (6, 9). The first and the last don't even touch. Merging still makes one block of all three, (1, 9), and two rooms are enough for them.`],
["B overlaps A only if B starts or ends inside A", `That misses a B that sticks out on both sides: A = (3, 5) and B = (1, 10). Ask the opposite instead: they are apart only when one of them ends before the other one starts.`],
["Intervals are only about calendars", `Everything with a "from" and a "to" is an interval: pages 10 to 20 of a book, marked words in a text, a stretch of road that is closed. When you see such pairs in a task, think of sorting them by start.`]]});
// ==== dsa.dp ====
MORE({id:"dsa.dp",
wk:{t:"Paint a row of houses for the lowest price",
h:`<p>Four houses stand in a row. Each one becomes red, blue or green, and neighbours must have different colours. The price depends on the house and on the colour:</p>
<table class="trace"><tr><th>house</th><th>red</th><th>blue</th><th>green</th></tr>
<tr><td>1</td><td>2</td><td>3</td><td>9</td></tr>
<tr><td>2</td><td>1</td><td>8</td><td>7</td></tr>
<tr><td>3</td><td>1</td><td>2</td><td>4</td></tr>
<tr><td>4</td><td>5</td><td>1</td><td>4</td></tr></table>
<p>What is the lowest price for the whole row?</p>`,
steps:[
["1. The slow way first", `<p>Try every way. House 1 can have 3 colours. Each further house can have 2, because its neighbour has taken one: 3 × 2 × 2 × 2 = 24 ways. For four houses that is fine. But every further house doubles the number, and 20 houses have 1,572,864 ways.</p>
<p>Most of this is the same work again. Whenever house 2 is red, the question "how do I paint houses 3 and 4?" has the same answer, whatever happened before.</p>`],
["2. The shortcut that fails", `<p>Why not always take the cheapest colour that is allowed? House 1 gets red for 2. Then house 2 can't be red, so it gets green for 7. Then come red for 1 and blue for 1. Together: 11.</p>
<p>The mistake is the first house. Blue costs 1 more there, but then house 2 can be red for 1 instead of green for 7. A cheap choice now can make the next choice expensive. A greedy rule doesn't see that.</p>`],
["3. What to carry along", `<p>Somebody has painted the first houses, and now you take over. What do you need to know? Not all the colours. The next house only looks at its neighbour. So three numbers are enough:</p>
<p><b><code>red</code> is the lowest price for all the houses so far, if the last one is red.</b> <code>blue</code> and <code>green</code> mean the same for their colours. This sentence is the <b>state</b>.</p>
<p>Now the rule, called the <b>recurrence</b>. If the next house becomes red, the one before it was blue or green. So the new <code>red</code> is the red price of this house plus the smaller of the old <code>blue</code> and the old <code>green</code>. And the start, called the <b>base case</b>: before the first house nothing is painted, so all three are 0.</p>`],
["4. Trace it", `<p>In each cell: the price of this house, plus the smaller of the two numbers in the row above that belong to <i>other</i> colours.</p>
<table class="trace"><tr><th>house</th><th>red</th><th>blue</th><th>green</th></tr>
<tr><td>1</td><td>2+0=2</td><td>3+0=3</td><td>9+0=9</td></tr>
<tr><td>2</td><td>1+3=4</td><td>8+2=10</td><td>7+2=9</td></tr>
<tr><td>3</td><td>1+9=10</td><td>2+4=6</td><td>4+4=8</td></tr>
<tr><td>4</td><td>5+6=11</td><td>1+8=9</td><td>4+6=10</td></tr></table>
<p>The answer is the smallest number in the last row: 9. To find the colours, walk back. The 9 is blue and was made from an 8: green. The 8 was made from a 4: red. The 4 was made from a 3: blue. So from house 1 to house 4: blue, red, green, blue.</p>
<p>Would one number per row be enough, the smallest? No. For three houses that is 6, and it ends in blue. Then house 4 can't be blue, and you get 10 at best.</p>`],
["5. The code", `<pre><code class="py">def cheapest_paint(prices):
    red = blue = green = 0
    for r, b, g in prices:
        red, blue, green = (
            r + min(blue, green),
            b + min(red, green),
            g + min(red, blue))
    return min(red, blue, green)

prices = [(2, 3, 9), (1, 8, 7), (1, 2, 4), (5, 1, 4)]
cheapest_paint(prices)  # -&gt; 9</code></pre>
<p>All three new values are set at the same moment, from the old ones. With three separate lines, the line for <code>blue</code> would already see the new <code>red</code>. For this input the result would be 17.</p>`],
["6. Cost, and the cases to test", `<p>Each house takes the same small amount of work: O(n) time for n houses. A row only needs the row above it, so three variables are enough: O(1) extra space. If you must also say the colours, keep all the rows: O(n).</p>
<p>Test no house (0), one house (its cheapest colour), and prices where the cheapest colour is always the same one. A usual next question: what if there are k colours? Then there are k numbers per row, and each looks at the k − 1 others: O(n · k²). But nearly all of them find the same smallest number in the row above. Only the colour that it belongs to needs the second smallest. Look for these two once per row, and it is O(n · k).</p>`]]},
faq:[
["How do I find the state?", `<p>Imagine that somebody made the first choices, and you take over. What do they have to tell you, so that you can finish as well as possible? That is the state, and nothing else belongs in it. When you pay with coins, it is the amount that is left. When you paint houses, it is how many are done and the last colour. If you get stuck while writing the rule, the state is probably missing something.</p>`],
["Merge sort solves smaller problems too. Why isn't that DP?", `<p>Its two halves have nothing in common, so no smaller problem ever comes back. There is nothing worth writing down. DP helps when the same smaller question is asked again and again. The ways to stair 5, for example, are needed for stair 6 and for stair 7. This is what "overlapping subproblems" means.</p>`],
["Is the answer the last entry of the table, or the biggest one?", `<p>Read your own sentence again. "The best total from the first i houses" covers everything up to i, so the last entry is the answer. "The longest increasing subsequence that <i>ends</i> at item i" is different. The best one can end anywhere, so take the maximum of all entries. Test it with an input where the best part is in the middle.</p>`],
["Why does <code>@cache</code> complain about an <code>unhashable type: 'list'</code>?", `<p>The cache is a dict, and the arguments of the call are the key. A list can change, so it can't be a key. Pass the position instead of the list: <code>best(i)</code>, not <code>best(nums[i:])</code>, and let the function read <code>nums</code> from outside. That is faster as well, because every slice copies a part of the list. If you really have to pass several values, use a tuple.</p>`],
["Is coin change fast for every amount?", `<p>No. The table has one entry for each cent, so the work grows with the <i>value</i> of the amount, not with its number of digits. For 1,000,000,000 cents it needs as many entries, although the input is one short number. The name for this is pseudo-polynomial. In an interview, say that O(amount × coins) is fine as long as the amount is moderate.</p>`]],
myth:[
["<code>@cache</code> makes every slow recursion fast", `It only helps when the same arguments come again. If each call also carries the total so far, or a tuple of all your choices, most calls are new. The cache grows and saves little. Pass only the state, and let the function return its result.`],
["The best answer for the whole begins with the best answer for a part", `Only if the state remembers enough. In the example above, the cheapest way to paint three houses ends in blue. The cheapest way to paint four has house 3 in green. That is why there is one number for each colour, not one for all.`],
["DP is always right, so I never need a greedy rule", `DP answers every smaller question, and that costs time and memory. Where a greedy rule is proven to be safe, it is shorter and faster. With plenty of euro coins of every kind, "biggest first" needs one division for each kind, and no table at all.`]]});
// ==== dsa.bits ====
MORE({id:"dsa.bits",
wk:{t:"Which dishes can everybody eat?",
h:`<p>A small canteen has four dishes. The pancakes contain milk, egg and wheat. The noodles contain egg and wheat. The fish soup contains fish and milk. The omelette contains only egg. One guest can't have milk. Another guest can't have nuts or fish. Which dishes are fine for both?</p>`,
steps:[
["1. The slow way first", `<p>Take each thing in each dish, and look for it on the list of each guest. The dishes contain 8 things, the lists have 3 entries: 8 × 3 = 24 comparisons of words. With 40 dishes and 500 guests it becomes a lot, and it is always the same kind of question: "Is there milk in it?"</p>
<p>Yes or no, for a small and fixed number of things: that is where bits help.</p>`],
["2. One switch for each thing", `<p>Give each thing its own place in a row of five switches. Place 0 is on the far right. <code>1 &lt;&lt; k</code> is the number in which only the switch at place k is on.</p>
<table class="trace"><tr><th>thing</th><th>k</th><th>1 &lt;&lt; k</th><th>as switches</th></tr>
<tr><td>nuts</td><td>0</td><td>1</td><td>00001</td></tr>
<tr><td>milk</td><td>1</td><td>2</td><td>00010</td></tr>
<tr><td>egg</td><td>2</td><td>4</td><td>00100</td></tr>
<tr><td>fish</td><td>3</td><td>8</td><td>01000</td></tr>
<tr><td>wheat</td><td>4</td><td>16</td><td>10000</td></tr></table>
<p>The pancakes have milk, egg and wheat, so three switches are on: 10110. As a normal number that is 2 + 4 + 16 = 22.</p>`],
["3. What to carry along", `<p>Don't go through the guests again for every dish. Put everything that anybody avoids into <b>one row, called <code>avoid</code></b>. The sign <code>|</code> switches on whatever is on in at least one of two rows.</p>
<table class="trace"><tr><th>thing</th><th>avoid before</th><th>its switch</th><th>avoid after</th></tr>
<tr><td>milk</td><td>00000</td><td>00010</td><td>00010</td></tr>
<tr><td>nuts</td><td>00010</td><td>00001</td><td>00011</td></tr>
<tr><td>fish</td><td>00011</td><td>01000</td><td>01011</td></tr></table>
<p>Why not <code>+</code>? Because a second guest may avoid milk too. With <code>|</code> the switch just stays on. But 2 + 2 is 4, and that is the switch for egg.</p>`],
["4. One comparison for each dish", `<p>The sign <code>&amp;</code> keeps only the switches that are on in both rows: things that are in the dish <i>and</i> that somebody avoids. So <code>avoid</code> is a <b>mask</b>: it says which places you look at. If no switch is left, everybody can eat it.</p>
<table class="trace"><tr><th>dish</th><th>its row</th><th>&amp; 01011</th><th>fine?</th></tr>
<tr><td>pancakes</td><td>10110</td><td>00010</td><td>no: milk</td></tr>
<tr><td>noodles</td><td>10100</td><td>00000</td><td>yes</td></tr>
<tr><td>fish soup</td><td>01010</td><td>01010</td><td>no: milk, fish</td></tr>
<tr><td>omelette</td><td>00100</td><td>00000</td><td>yes</td></tr></table>
<p>One <code>&amp;</code> looks at all five things at once. And the switches that are left even tell you why a dish is out.</p>`],
["5. The code", `<pre><code class="py">NAMES = ["nuts", "milk", "egg", "fish", "wheat"]
BIT = {name: 1 &lt;&lt; k for k, name in enumerate(NAMES)}

def row(things):
    bits = 0
    for name in things:
        bits |= BIT[name]
    return bits

def fine_for_all(menu, guests):
    avoid = 0
    for things in guests:
        avoid |= row(things)
    return [dish for dish, things in menu.items()
            if (row(things) &amp; avoid) == 0]

menu = {"pancakes": ["milk", "egg", "wheat"],
        "noodles": ["egg", "wheat"],
        "fish soup": ["fish", "milk"],
        "omelette": ["egg"]}
guests = [["milk"], ["nuts", "fish"]]
fine_for_all(menu, guests)  # -&gt; ['noodles', 'omelette']</code></pre>`],
["6. Cost, and the cases to test", `<p>Turning a dish into a row takes one step for each thing in it, and you can keep the rows. Building <code>avoid</code> takes one step for each entry on the lists. After that, a question about a dish is a single <code>&amp;</code>, whether there are 2 guests or 500. Test an empty guest list (<code>avoid</code> is 0, so every dish is fine), a dish that contains none of the five things, and two guests who avoid the same thing. Then try a thing that has no switch, such as celery. The code stops with a KeyError. That is better than a wrong "fine".</p>
<p>The same test helps in other tasks. "Do two words share a letter?" is the heart of a well-known interview question: take 26 switches, one for each letter. "Does this person have a right that they shouldn't have?" works with one switch for each right.</p>`]]},
faq:[
["Why is <code>~5</code> equal to −6?", `<p><code>~</code> flips every switch, also the endless zeros to the left of the 5. So if you add 5 and <code>~5</code>, every switch is on. Such an endless row of ones is −1: add 1 more, and everything turns over to 0, as a counter goes from 999 to 000. So <code>~5</code> is −1 − 5 = −6, and <code>~x</code> is always <code>-x - 1</code>. To flip only the last three switches, use a mask of three ones: <code>5 ^ 0b111</code> is 2, and so is <code>~5 &amp; 0b111</code>.</p>`],
["Why not use a set, or a list of True and False?", `<p>For a few items in Python, do that: it is easier to read. A number wins when space counts, for example with 30 yes or no answers for each of a million users. They fit into one integer and one database column per user. A number can also be a key in a dict or an argument of a cached function, and a normal set can't.</p>`],
["How can I see the bits of a number?", `<p><code>bin(10)</code> gives the text <code>'0b1010'</code>, and <code>format(10, "08b")</code> gives <code>'00001010'</code>, filled up to 8 places. The way back is <code>int("1010", 2)</code>. For a negative number Python shows a minus sign: <code>bin(-6)</code> is <code>'-0b110'</code>. To see the pattern that a computer stores in 8 bits, write <code>bin(-6 &amp; 0xFF)</code>: that gives <code>'0b11111010'</code>.</p>`],
["How can XOR find a missing number, if nothing appears twice?", `<p>You make the pairs yourself. The list holds the numbers from 0 to n, but one is missing. XOR everything in the list, and then also every number from 0 to n. Each number that is in the list has now come twice and cancels. The missing one came only once, so it is left. For the list <code>[3, 0, 1]</code>, <code>3 ^ 0 ^ 1 ^ 0 ^ 1 ^ 2 ^ 3</code> is 2.</p>`],
["Why does <code>x &amp; -x</code> leave only the lowest 1?", `<p><code>-x</code> is the same as <code>~x + 1</code>. Take 12, which is 01100. Flip every switch: 10011. Add 1: 10100. Now everything to the left of the lowest 1 is the opposite of before. The lowest 1 itself is on again, and to its right are only zeros. So <code>&amp;</code> keeps just this one switch: 00100, which is 4.</p>`]],
myth:[
["I have to turn a number into binary before I can use <code>&amp;</code>", `Every number is stored as bits already. <code>bin(5)</code> only makes a text for you to look at, and <code>&amp;</code> between two texts raises a TypeError. Write <code>5 &amp; 3</code> directly.`],
["If <code>rights &amp; need</code> is true, all the needed rights are there", `It is true as soon as <i>one</i> of them is there. Somebody has read and write (1 + 2 = 3) and needs write and export (2 + 4 = 6). Then <code>3 &amp; 6</code> is 2, and that counts as true. Ask for all of them with <code>(rights &amp; need) == need</code>.`],
["XOR always finds the number that appears only once", `You can only be sure of it if all the others appear an even number of times. Three copies don't cancel: <code>5 ^ 5 ^ 5</code> is 5. If the others appear three times, count for each bit how many numbers have it, and take each count modulo 3.`],
["<code>x &gt;&gt; 1</code> is faster than <code>x // 2</code>", `In Python you won't notice a difference, and compilers for other languages pick the fast way by themselves. Write <code>// 2</code> when you mean half of a number, and <code>&gt;&gt; 1</code> when you think of a row of switches.`]]});
// ==== dsa.matrix ====
MORE({id:"dsa.matrix",
wk:{t:"How far is it to the nearest exit?",
h:`<p>An exhibition hall, drawn as a grid. <code>E</code> is an exit, <code>#</code> is a wall, and a dot is a free place. You can step up, down, left or right.</p>
<pre><code>E . # .
. . # E
. . . .</code></pre>
<p>How many steps is it from each place to its nearest exit? And which place is the farthest away?</p>`,
steps:[
["1. The slow way first", `<p>Take each free place and search from there until you meet an exit. That is right, but it repeats itself: 8 free places start 8 searches over the same floor. With n places it can be n searches of n steps each: O(n²). For a hall of 100 × 100 places that is up to 100 million steps.</p>`],
["2. Turn the question around", `<p>Don't ask every place for its exit. Start at the exits, at <b>all of them at the same time</b>, and let the numbers spread like water. The exits get 0. Their free neighbours get 1, the free neighbours of those get 2, and so on. The first number that reaches a place is the length of its shortest way, because the water moves on by one step everywhere at once.</p>
<p>Carry two things along. <b><code>dist</code></b> holds the number of each place. No number yet means that nobody has been there. <b><code>queue</code></b> holds the places whose neighbours you still have to look at, the oldest first.</p>`],
["3. One place, four moves", `<p>A move is a pair: how the row changes, and how the column changes. Right is (0, 1), down is (1, 0), left is (0, −1) and up is (−1, 0). Take the place in row 0, column 1. It has a 1 already. Now look at its four neighbours:</p>
<table class="trace"><tr><th>move</th><th>place</th><th>what is there</th><th>so</th></tr>
<tr><td>right</td><td>(0, 2)</td><td>wall</td><td>skip</td></tr>
<tr><td>down</td><td>(1, 1)</td><td>free, no number</td><td>write 2</td></tr>
<tr><td>left</td><td>(0, 0)</td><td>has a number</td><td>skip</td></tr>
<tr><td>up</td><td>(-1, 1)</td><td>off the grid</td><td>skip</td></tr></table>
<p>The check for the edge must come first. Without <code>0 &lt;=</code>, Python reads row −1 as the last row, and the numbers jump from the top of the hall to the bottom. Then (2, 1) gets a 2 instead of a 3. In this hall you see no error, only a wrong answer.</p>`],
["4. Let it spread", `<p>At the start the two exits have a 0. After each round the water is one step further:</p>
<table class="trace"><tr><th>1 step</th><th>2 steps</th><th>3 steps</th></tr>
<tr><td>0 1 # 1</td><td>0 1 # 1</td><td>0 1 # 1</td></tr>
<tr><td>1 . # 0</td><td>1 2 # 0</td><td>1 2 # 0</td></tr>
<tr><td>. . . 1</td><td>2 . 2 1</td><td>2 3 2 1</td></tr></table>
<p>The farthest place is (2, 1), in the last row. It is 3 steps from either exit: there the two waves meet.</p>`],
["5. The code", `<pre><code class="py">from collections import deque

MOVES = [(0, 1), (1, 0), (0, -1), (-1, 0)]

def to_exit(hall):
    R, C = len(hall), len(hall[0])
    dist = [[None] * C for _ in range(R)]
    queue = deque()
    for r in range(R):
        for c in range(C):
            if hall[r][c] == "E":
                dist[r][c] = 0
                queue.append((r, c))
    while queue:
        r, c = queue.popleft()
        for dr, dc in MOVES:
            nr, nc = r + dr, c + dc
            if (0 &lt;= nr &lt; R and 0 &lt;= nc &lt; C
                    and hall[nr][nc] != "#"
                    and dist[nr][nc] is None):
                dist[nr][nc] = dist[r][c] + 1
                queue.append((nr, nc))
    return dist

hall = ["E.#.",
        "..#E",
        "...."]
to_exit(hall)  # -&gt; [[0, 1, None, 1], [1, 2, None, 0], [2, 3, 2, 1]]</code></pre>
<p>Compared with a normal BFS, only the start is different: all the exits go into the queue, not just one place. This is called multi-source BFS.</p>`],
["6. Cost, and the cases to test", `<p>Each place enters the queue at most once, and then you look at its four neighbours. So it costs O(R × C) for R rows and C columns, in time and in space. The number of exits makes no difference.</p>
<p>Test a hall without an exit (no place gets a number), a hall with a single place, and a place behind walls that no way leads to. Such a place keeps None, so agree on what to return for it. "How many minutes until the last orange is rotten?" is the same code: the answer is the biggest number, if no fresh orange is left without one.</p>`]]},
faq:[
["Why <code>grid[r][c]</code> and not <code>grid[x][y]</code>?", `<p>The outer list holds the rows. So the first index picks a row (how far down), and the second one picks a place in that row (how far along). With coordinates (x, y), x comes first and means "along". So with x and y you would have to write <code>grid[y][x]</code>, and that is easy to mix up. Call the two r and c, and the order is the same as in the words "row, column".</p>`],
["What changes if diagonal steps are allowed?", `<p>Only the list of moves. Add the four pairs (1, 1), (1, −1), (−1, 1) and (−1, −1), so that each cell has up to 8 neighbours. The check for the edge and the search stay the same. Read the task carefully here: two islands that touch only at a corner are two islands with 4 neighbours, but one island with 8.</p>`],
["My solution is O(n²). Isn't that slow for a grid?", `<p>Ask what n is. If n is the side of a square grid, there are n² cells, and most tasks have to look at each cell at least once. Then O(n²) is as good as it gets. If n is the length of a list, O(n²) often means comparing all pairs, and for a long list that is too slow. For grids, say O(R × C). Then nobody can misunderstand you.</p>`],
["Why mark a cell when it goes into the queue, not when it comes out?", `<p>While a cell is waiting, its other neighbours find it too. If it isn't marked yet, each of them puts it in again, and every copy later puts in its own neighbours again. On an empty grid of 10 × 10 cells, a search from a corner then makes 184,755 entries in the queue instead of 100, unless you check each cell again when it comes out. Mark it at once, and each cell is in there only once.</p>`],
["What is <code>r * C + c</code> good for?", `<p>It turns a cell into one single number: count the cells row by row, starting at 0. With C = 4 columns, the cell (2, 1) has the number 2 × 4 + 1 = 9. The way back is <code>r, c = divmod(9, 4)</code>. You need it when one list or one number per cell is easier: for a binary search over a grid that is sorted row after row, or for union-find.</p>`]],
myth:[
["<code>copy = grid[:]</code> gives me a grid of my own", `Only the outer list is new. It holds the same rows as before, so <code>copy[0][0] = 9</code> changes the original too. Copy every row: <code>[row[:] for row in grid]</code>.`],
["A grid is a graph, so I have to build the graph first", `You need no lists of neighbours. Four moves and one check give you the neighbours of (r, c) at the moment when you need them. Building a graph first only costs time and memory.`],
["BFS finds the cheapest way through every grid", `It finds the way with the fewest <i>steps</i>. If a step through mud costs 5 and a step on the road costs 1, the way with fewer steps can cost more. Then you need Dijkstra's algorithm, which comes in the next chapter.`],
["<code>t = list(zip(*m))</code> is a grid that I can change", `It is a list of tuples, and a tuple can't be changed: <code>t[0][0] = 5</code> raises a TypeError. If you want to change cells later, write <code>[list(row) for row in zip(*m)]</code>.`]]});
