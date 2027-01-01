// ==== method.rubric ====
MORE({id:"method.rubric",
wk:{t:"It works. Now fill in the form, box by box",
h:`<p>A guest book lists the visitors in order: <code>["Mia", "Tom", "Mia", "Lea", "Tom", "Mia"]</code>. Who came more than once? The answer should name each of them once. You've written a solution, and the result is right. What can the interviewer write into the five boxes?</p>`,
steps:[
["1. The code works. What can they write down?", `<pre><code class="py">def f(a):
    r = []
    for i in range(len(a)):
        if a[i] in a[:i] and a[i] not in r:
            r.append(a[i])
    return r

f(["Mia", "Tom", "Mia", "Lea", "Tom", "Mia"])  # -&gt; ['Mia', 'Tom']</code></pre><p>The result is Mia and Tom, and that's right. You typed this without a word, and you say "done". Now be the interviewer. You may only write down what you saw and heard:</p><ul><li><b>Problem solving:</b> found a way. Didn't say how, or why this one.</li><li><b>Coding:</b> it works. But what are <code>f</code>, <code>a</code> and <code>r</code>?</li><li><b>Communication:</b> silent. I had to guess what the plan was.</li><li><b>Verification, complexity:</b> nothing.</li></ul><p>Two of the five boxes are empty, and in each of the others there's a doubt. Perhaps you know everything that belongs there. But nobody saw it. So go through the form, one box after the other.</p>`],
["2. Coding: let the names explain it", `<p>Call the function <code>returning_guests</code>, the list <code>names</code> and the result <code>returning</code>. The computer doesn't care. But a reader now knows what the function does before they've read one line of the loop.</p><p>Here is a quick test: could a friend guess the task from your first line alone? From <code>def f(a):</code> nobody could. From <code>def returning_guests(names):</code> most people can.</p>`],
["3. Complexity: say what it costs", `<p>There's only one <code>for</code>, so it looks like O(n). But <code>a[i] in a[:i]</code> looks through everybody who came before, and it does that again for each name. That's a loop inside a loop: O(n²).</p><p>Say so, even if you have no better idea yet: "This is O(n²), because every name searches all the earlier ones." If you know what your slow solution costs, that fills the box. If you call it O(n), it counts against you.</p>`],
["4. Problem solving: remove the waste, and say why", `<p>What does that search want to know? Only whether the name was there before. So don't search. <b>Carry it along:</b> how often has each name come so far? With the second visit, somebody becomes a returning guest. That's the moment to write the name down.</p><pre><code class="py">def returning_guests(names):
    visits = {}
    returning = []
    for name in names:
        visits[name] = visits.get(name, 0) + 1
        # exactly 2: later visits add nothing
        if visits[name] == 2:
            returning.append(name)
    return returning

book = ["Mia", "Tom", "Mia", "Lea", "Tom", "Mia"]
returning_guests(book)  # -&gt; ['Mia', 'Tom']</code></pre><p>Say the new cost as well. It's one pass, with one look into the dict for each name: O(n) time instead of O(n²). The price is O(n) space for the counts.</p>`],
["5. Verification: trace it out loud", `<p>First say what you expect: Mia and Tom. Then go through the book, name by name:</p><table class="trace"><tr><th>name</th><th>visits</th><th>exactly 2?</th><th>returning</th></tr>
<tr><td>Mia</td><td>1</td><td>no</td><td>none</td></tr><tr><td>Tom</td><td>1</td><td>no</td><td>none</td></tr>
<tr><td>Mia</td><td>2</td><td>yes</td><td>Mia</td></tr><tr><td>Lea</td><td>1</td><td>no</td><td>Mia</td></tr>
<tr><td>Tom</td><td>2</td><td>yes</td><td>Mia, Tom</td></tr><tr><td>Mia</td><td>3</td><td>no</td><td>Mia, Tom</td></tr></table>
<p>It's right, and the last row is the interesting one. Mia comes for the third time, and nothing is added. With <code>&gt;= 2</code> she would be in the answer twice.</p><p>Then name the special inputs. An empty book gives an empty list, and so does a book in which nobody comes twice. Somebody who comes every day is named once.</p>`],
["6. Communication, and the form once more", `<p>This box hardly cost you any extra time. You filled it with the sentences in between. Here is what the interviewer can write down now:</p><table><tr><th>Box</th><th>Note</th></tr>
<tr><td>Problem solving</td><td>Saw what the search wastes. Counts instead.</td></tr><tr><td>Coding</td><td>Short. The names explain it.</td></tr>
<tr><td>Verification</td><td>Traced six names. Knew why it has to be exactly 2.</td></tr><tr><td>Communication</td><td>Gave a reason for each change.</td></tr>
<tr><td>Complexity</td><td>First O(n²). Now O(n) time, and O(n) space for the counts.</td></tr></table>
<p>The answer is still Mia and Tom. What has changed is how much of your work somebody else can see.</p>`]]},
faq:[
["What's the difference between problem solving and coding?", `<p>Problem solving is the plan, and you could explain it without a computer. Coding is turning that plan into a program that works and that others can read. You can be strong in one and weak in the other: a clever idea in messy code, or tidy code for a slow idea. That's why they get separate boxes.</p>`],
["I needed two hints. Have I failed?", `<p>Not because of that. Many interviewers expect to give a hint or two on a hard problem. What counts is what you do with it. Say back what you understood, and go on from there by yourself. It costs you more if you ignore the hint, or if they have to explain the whole solution.</p>`],
["Is one weak box enough to fail?", `<p>It depends on the company, and on how weak it is. Often nobody works out an average: people read the notes and talk about them. Strong boxes can make up for one that is a bit weaker. It gets difficult if a box is empty, or if the same weakness shows up in several interviews.</p>`],
["This would be my first job. Do they use the same form for me?", `<p>Often they do, but they expect something different. From a beginner: clear thinking and working code, perhaps with some help. From somebody with many years of experience: that they compare several ways without being asked, and see problems coming. So you don't have to know everything. Show how you get from a question to an answer.</p>`],
["How do I score myself honestly?", `<p>Only count what you can quote. For each box, write down one sentence that you said, or one line that you wrote. "I knew the cost" isn't a quote. "It's O(n), because I look at each name once" is one. If you have no quote, the box is empty, and you know what to practise next.</p>`]],
myth:[
["If they didn't ask about it, it can't count against me", `An empty box doesn't mean "average". It means "we don't know". And if they don't know, many companies say no: for them, hiring the wrong person is worse than missing a good one. So test your code and name its cost without being asked.`],
["The interviewer alone decides whether I get the job", `At many bigger companies, they write a report, and several people read it together with the other reports. Some of them have never met you. They only know what is written there. That's one more reason to say things clearly.`],
["They're waiting for me to make a mistake", `Most of them hope that you'll do well. They need somebody for the job, and a good interview is more pleasant for both sides. That's also why they give hints.`],
["The more comments, the more readable the code", `A good name often does more than a comment. <code>n += 1  # add 1 to n</code> says the same thing twice. Write a comment for what the code can't show: the reason. For example: <code># exactly 2: later visits add nothing</code>.`]]});
// ==== method.mock ====
MORE({id:"method.mock",
wk:{t:"Where did the 45 minutes go?",
h:`<p>Your mock is over. The bell rang just as you typed the last line of code, so there was no time for a test. Your feeling says: "I'm too slow at coding." But you recorded it. You listen again, and write down the minute in which each part began: understanding at 0, the approach at 4, the code at 21. What should you practise next week?</p>`,
steps:[
["1. What the feeling says", `<p>When the time was up, you were at the code. So you'd practise coding faster for a week. It sounds right, because the end is what you remember best. But the feeling only knows where you <b>were</b> when the bell rang. It doesn't know which part had used up the time.</p>`],
["2. What to work out", `<p>Each part lasts until the next one begins. The approach began at 4 and the code at 21, so the approach took 17 minutes. A part that never began took 0.</p><p>Then compare each part with your plan. Here the plan is 5 minutes to understand the task, up to 10 for the approach and up to 20 for the code. The test and the questions get 5 each. Together that's 45.</p>`],
["3. The table", `<p>Do that for all five parts:</p><table class="trace"><tr><th>part</th><th>took</th><th>plan</th><th>over</th></tr>
<tr><td>understand</td><td>4</td><td>5</td><td>−1</td></tr><tr><td>approach</td><td>17</td><td>10</td><td>+7</td></tr>
<tr><td>code</td><td>24</td><td>20</td><td>+4</td></tr><tr><td>test</td><td>0</td><td>5</td><td>−5</td></tr>
<tr><td>questions</td><td>0</td><td>5</td><td>−5</td></tr></table>
<p>The code took a little too long. But the approach is further over the plan: 7 minutes. Now add up the last column: it's 0. No minute was lost. Nearly all the extra minutes were taken away from the test and from the questions, because those come last. The end of an interview pays for its beginning.</p>`],
["4. The same as code", `<pre><code class="py">PARTS = ["understand", "approach", "code", "test", "questions"]
PLAN = [5, 10, 20, 5, 5]

def most_over(began):
    # each part lasts until the next one begins
    took = [b - a for a, b in zip(began, began[1:])]
    over = [t - p for t, p in zip(took, PLAN)]
    return PARTS[over.index(max(over))], max(over)

# the last number is the bell. A part that never began
# gets the minute of the bell as well: 45
most_over([0, 4, 21, 45, 45, 45])  # -&gt; ('approach', 7)</code></pre><p>The result is the approach, 7 minutes over. It's only a few subtractions, so paper is fine too. Check your numbers at the end: all the parts together must take 45 minutes.</p>`],
["5. Listen to that part again", `<p>The table tells you <b>where</b>. The recording tells you <b>why</b>. This is what you hear in those 17 minutes:</p><ul><li>Minute 4: "Let me think." Then nothing.</li><li>Minute 10: "Maybe sort it? No." Then nothing.</li><li>Minute 17: "Ah, a dictionary!" You explain the idea and begin to code at 21.</li></ul><p>That's about 13 minutes of silence. You weren't slow. You were waiting for the perfect idea, and nobody could help, because nobody knew.</p>`],
["6. One thing to fix, and how to practise it", `<p>Write one sentence on your scorecard: <b>"Within the first two minutes of the approach, I say the slow way out loud."</b> Only one, because hardly anybody can change five habits in a week.</p><p>Then practise that part alone. Take a new problem each day, set the timer to 15 minutes (5 to understand, 10 for the approach), and stop when you've said your plan. No code. After a week you've practised your weak part seven times, in less than two hours.</p>`],
["7. Did it help? Ask the next mock", `<p>A week later, you write down the minutes again: 0, 4, 13, 35 and 40.</p><table class="trace"><tr><th>part</th><th>first</th><th>next</th><th>plan</th></tr>
<tr><td>understand</td><td>4</td><td>4</td><td>5</td></tr><tr><td>approach</td><td>17</td><td>9</td><td>10</td></tr>
<tr><td>code</td><td>24</td><td>22</td><td>20</td></tr><tr><td>test</td><td>0</td><td>5</td><td>5</td></tr>
<tr><td>questions</td><td>0</td><td>5</td><td>5</td></tr></table>
<p>There's time for a test now, although you never practised testing. It only had to get its 5 minutes back.</p><p>Look at big minus numbers in the column "over" as well. If you start to code in minute 4, the approach took 0 minutes. That isn't fast. Those minutes usually come back later, as repairs in the code.</p>`]]},
faq:[
["I don't know anybody who can play the interviewer. What can I do?", `<p>Ask somebody who can't program. Give them the problem, a timer and three questions: "Why do you do it like this?", "What if the list is empty?", "How long does that take?" They can't judge your code, but they notice at once when you go quiet. Or use the AI interviewer in this course. Or film yourself, and be your own interviewer the next day.</p>`],
["When should I do my first one?", `<p>Earlier than feels right: as soon as you can solve easy problems and some medium ones by yourself. The first mock isn't an exam. It tells you what to practise, and that's worth most while you still have weeks. Three days before the interview, you'd find the weak spot and have no time to work on it.</p>`],
["My partner only says \"that was good\". How do I get useful feedback?", `<p>Don't ask for an opinion. Ask for facts: "When could you no longer follow me? How long was the longest silence? When did I first say what it costs?" Nobody has to be brave to answer that. And show them the scorecard before you begin, so that they know what to write down.</p>`],
["May I stop a mock if it goes badly?", `<p>Better not. In the real interview you wouldn't stop either. And the minutes after you get stuck are worth the most: say what you know so far, write the slow version, ask one exact question. An interview that begins badly can still end well, but only if you go on.</p>`],
["The last mock was terrible, and the interview is next week. Should I move it?", `<p>One bad mock is no reason. Look at the cause first. Silence or a bad plan for the time can get better within days. A big topic that you don't know at all can't. If your last mocks all showed the same big gap, ask for a later date. It's a normal question. Ask it now, and not the evening before.</p>`]],
myth:[
["If I do enough mocks, I won't be nervous any more", `Most people still are, only less. What changes most is that it no longer stops you. You've said your first sentences so often that they come by themselves, and by then you're already working on the problem.`],
["Watching other people's mock interviews is nearly as good", `It shows you how a good one sounds, and that's useful once or twice. But you're only watching. Nobody gets nervous on the sofa, and nobody learns to swim there. Watch one, then do one.`],
["Interviews at companies that I don't want are the best practice", `They are real, and that helps against nerves. But you rarely hear why they said no, so you don't learn what to practise. And if you like the company after all, you may have to wait for months before you can apply again. Do a few mocks with honest feedback first.`],
["If the AI interviewer says that my code is right, it's right", `An AI is a good partner for talking and for the clock. But it can praise code that is wrong, or find a mistake where there is none. Run your code with your own tests before you believe it.`]]});
// ==== method.recognise ====
MORE({id:"method.recognise",
wk:{t:"No keyword in sight: two films per evening",
h:`<p>You have a list of films that you want to watch, with their length in minutes: <code>[140, 90, 150, 100]</code>. On one evening there's time for one or two films, and for 240 minutes at most. How few evenings are enough? The interviewer adds: "The list can have up to 100,000 films."</p>`,
steps:[
["1. Take the story away", `<p>Nothing here says "sorted", "contiguous" or "top k". That's normal: many problems come as a story. So write down what is left without the films:</p><ul><li><b>You get</b> a list of numbers, and a limit.</li><li><b>You make</b> groups of one or two numbers. No sum may be above the limit.</li><li><b>You want</b> as few groups as possible.</li></ul><p>Now the signals are easy to see: <b>two numbers</b>, <b>a limit for their sum</b>, <b>as few as possible</b>.</p>`],
["2. The slow way, and what the size says", `<p>The slow way is to try every way of sharing out the films, and to keep the best. That's right, but for 4 films there are 10 ways, for 10 films 9,496, and for 20 films about 24 billion. With 100,000 films it's hopeless. Even a loop inside a loop would take 10 billion steps.</p><p>Does that break the rule "up to 20 items, you can try everything"? No: the rule is about picking some of the items, and 2²⁰ is about a million. There are far more ways to make pairs.</p><p>So you need something like O(n log n). That rules out a lot. But it allows one thing: sorting.</p>`],
["3. A shortlist, and what each one needs", `<p>Three techniques fit some of the signals. Ask what each of them needs:</p><ul><li><b>Hash map</b>, because of "two numbers and their sum". It finds one exact partner, such as 240 − x. But here every partner up to 240 − x is fine, so it doesn't help.</li><li><b>Dynamic programming</b>, because of "as few as possible". It would have to remember which films are left, and that's far too many cases.</li><li><b>Two pointers</b>, because of "two numbers and their sum" as well. For a sum, they need a sorted list.</li></ul><p>The list isn't sorted. But ask: <b>does the order matter?</b> You can watch the films in any order, and the answer stays the same. So you may sort them yourself. This signal wasn't in the text. You had to ask for it.</p>`],
["4. Test the idea on four films", `<p>Sorted, they are <code>[90, 100, 140, 150]</code>. But which two go together? Two rules sound good:</p><table class="trace"><tr><th>rule</th><th>evenings</th><th>how many</th></tr>
<tr><td>short with short</td><td>90 + 100, 140, 150</td><td>3</td></tr><tr><td>long with short</td><td>150 + 90, 140 + 100</td><td>2</td></tr></table>
<p>If the short films go together, two long ones are left that don't fit together. So the first rule is wrong, and you found that out with four numbers, before there was any code. The second rule has passed. But one small example doesn't prove it.</p>`],
["5. Say why the rule is right", `<p>The longest film is the hardest one to place. If even the shortest doesn't fit next to it, nothing does. Then it gets an evening of its own. If the shortest does fit, put the two together.</p><p>Could another partner have been better, or none at all? No. Suppose the longest film has another partner. Then swap that partner with the shortest film. The partner fitted next to the longest film, so it fits next to any other, because no film is longer. And if the longest film was alone, the shortest can join it. Either way, you don't need more evenings than before.</p><p>A technique with a reason is a solution. Without one, it's only a guess.</p>`],
["6. Trace it, then write it", `<p>Six films, sorted: <code>[80, 90, 100, 140, 150, 170]</code>. One pointer is on the shortest film that is left, the other one on the longest:</p><table class="trace"><tr><th>shortest</th><th>longest</th><th>sum</th><th>evening</th></tr>
<tr><td>80</td><td>170</td><td>250</td><td>170</td></tr><tr><td>80</td><td>150</td><td>230</td><td>150 + 80</td></tr>
<tr><td>90</td><td>140</td><td>230</td><td>140 + 90</td></tr><tr><td>100</td><td>100</td><td>one left</td><td>100</td></tr></table>
<pre><code class="py">def evenings(films, limit=240):
    films = sorted(films)
    i, j, count = 0, len(films) - 1, 0
    while i &lt;= j:
        # the shortest joins the longest if it fits
        if i &lt; j and films[i] + films[j] &lt;= limit:
            i += 1
        j -= 1
        count += 1
    return count

evenings([150, 90, 170, 100, 140, 80])  # -&gt; 4</code></pre><p>That's 4 evenings, one for each row of the table. The films may come in any order, because the function sorts them first.</p>`],
["7. The cost, and what you say", `<p>Sorting takes O(n log n) time, and the sorted copy takes O(n) space. Then each round takes away one or two films, so the loop is O(n). Test no films, one film, two films that take exactly 240 minutes together, and two that take 241. And ask what should happen if one film alone is longer than 240 minutes: this code gives it an evening all the same.</p><blockquote>"The order doesn't matter, so I may sort. Two per evening with a limit: I'll try two pointers. The longest film is the hardest one to place, so it gets the shortest one, if that fits. A small example showed me that short with short is worse."</blockquote><p>Boats that carry two people up to a certain weight, crates for two parcels: take the story away, and it's the same problem.</p>`]]},
faq:[
["What's the difference between a subarray, a subsequence and a subset?", `<p>It often decides the technique. A <b>subarray</b> (in a text: a substring) is one piece without gaps: think of a window or prefix sums. A <b>subsequence</b> keeps the order but may have gaps: think of dynamic programming. In a <b>subset</b>, the order doesn't matter: think of backtracking, or sort first. In <code>[4, 7, 9]</code>, <code>[7, 9]</code> is a subarray. <code>[4, 9]</code> isn't, but it's a subsequence.</p>`],
["How do I tell greedy from dynamic programming?", `<p>Greedy takes what looks best now, and never goes back. Try to break it with a tiny example. With coins of 1, 3 and 4, how do you pay 6 with the fewest coins? "The largest coin first" gives 4 + 1 + 1, but 3 + 3 is only two. So greedy is out, and dynamic programming compares all the choices. If you can't break it, look for the reason why it's safe, like the swap in the example above. As long as you have none, don't trust it.</p>`],
["Nobody told me how big the input can get. What now?", `<p>Ask: "How many items can there be?" In a live interview the limits are often left out, and it's a good question. If the answer is "What do you think?", suggest something: "Let's say up to 100,000. Then I need O(n log n) or better." If it's a short list, such as the players of one team, say that a simple O(n²) is enough.</p>`],
["I see the pattern, but I can't write the code. What am I missing?", `<p>Practice with the tool itself. To know which tool to take out of the box is one skill, and to use it is another. So practise the basic form of each technique on its own: the window, binary search, BFS with a queue. Write it from memory on an empty page until it comes by itself. Then your head is free for what is special about the problem.</p>`],
["Do I have to learn the whole table by heart?", `<p>No. Begin with a few that you'll meet often: hash map, two pointers, sliding window, binary search, BFS and DFS. After each practice problem, write down one line: the signal, the technique, and the reason. After some weeks you have a table of your own. You'll remember it better than ours, because you know where each line comes from.</p>`]],
myth:[
["\"Minimum\" or \"maximum\" means dynamic programming", `It can mean nearly anything: a window (the longest piece), BFS (the fewest steps), a heap (the k largest), binary search (the smallest speed that works) or a greedy rule. Look at <b>what</b> you choose: a piece without gaps, a path, or a group.`],
["If n is at most 20, I have to try every combination", `It means that you may: 2²⁰ is about a million, and that's fast enough. There can still be a much simpler way. The size tells you what is allowed. It doesn't tell you what is right.`],
["Every problem has exactly one right technique", `Many have several. For the k-th largest number you can sort, use a heap, or use quickselect. And harder problems often need two together, such as sorting and then two pointers. Say what you see, and compare.`],
["Once I've solved enough problems, I'll see it at once", `Practice makes your shortlist shorter. It doesn't replace the test. The more a problem looks like one you know, the easier it is to miss the one word that is different: "exactly", "negative", "in any order".`]]});
