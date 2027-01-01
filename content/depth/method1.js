// ==== method.framework ====
MORE({id:"method.framework",
wk:{t:"What's my streak? From an unclear question to tested code",
h:`<p>An app writes down for each day whether you practised: 1 for yes, 0 for no. The interviewer shows you six days, <code>[1, 1, 1, 0, 1, 1]</code>, and says: "Write a function that returns the streak." That's all you get.</p>`,
steps:[
["1. Understand: what does the word mean?", `<p>The obvious way is to start typing. A streak means: days in a row, without a gap. But which streak? The longest one lasted 3 days. The one that's still going has 2 days so far. Both fit the sentence, and each needs a different program.</p><p>So you ask: "Do you mean the longest streak, or the one up to today? And what do I return if there was no practice at all?" The answers: the longest, and 0. The first question has just saved you from solving the wrong problem.</p>`],
["2. Examples: one normal, one tricky, one empty", `<p>Write each one down <b>with its answer</b>, before there is any code:</p><ul><li><code>[1, 1, 1, 0, 1, 1]</code> gives 3. That's the normal case.</li><li><code>[0, 1, 1]</code> gives 2. Here the longest streak runs up to the last day.</li><li><code>[]</code> gives 0. There are no days yet.</li></ul><p>Leave them on the screen. You need them again in step 6.</p>`],
["3. Brute force: right, but slow", `<p>Say it in one sentence: "From every day I walk on until a day without practice, and I keep the longest walk." That is correct. How slow is it? If you practised on all n days, the first walk is n days long, the next one n − 1, then n − 2, down to 1. Together that's about n²/2 steps, so O(n²).</p>`],
["4. Optimise: what do you do twice?", `<p>From day 1 you walk over days 1, 2 and 3. From day 2 you walk over days 2 and 3 <i>again</i>. That's the waste.</p><p>You don't need a new walk for each day. <b>Carry one number along: how long is the streak that ends today?</b> After a day with practice it's one longer. After a day without, it's 0. A second number keeps the biggest value so far. At the end, that's the answer.</p><p>Now check in: "One pass, two numbers: O(n) time and O(1) extra space. Does that sound good?"</p>`],
["5. Code: the plan becomes comments", `<p>Write the plan down as comments first, then the code under each one. At a gap a streak is over, so that seems the right place to compare it with the best one:</p><pre><code class="py">def longest_streak(days):
    best = run = 0
    for d in days:
        if d == 1:
            # one day longer
            run += 1
        else:
            # the best so far?
            best = max(best, run)
            run = 0
    return best

longest_streak([1, 1, 1, 0, 1, 1])  # -&gt; 3</code></pre><p>The normal example gives 3, as it should. Many people say "done" at this point.</p>`],
["6. Test: the tricky example finds a bug", `<p>Go through the code line by line with <code>[0, 1, 1]</code>, and write the values down after each day:</p><table class="trace"><tr><th>day</th><th>practised</th><th>run</th><th>best</th></tr>
<tr><td>1</td><td>0</td><td>0</td><td>0</td></tr><tr><td>2</td><td>1</td><td>1</td><td>0</td></tr><tr><td>3</td><td>1</td><td>2</td><td>0</td></tr></table>
<p>The code returns <code>best</code>, so 0. Your example from step 2 says 2. The reason: <code>best</code> only changes at a gap, and after the last streak no gap comes. So move that line, and compare on every day:</p><pre><code class="py">def longest_streak(days):
    best = run = 0
    for d in days:
        if d == 1:
            run += 1
        else:
            run = 0
        # moved: now every day
        best = max(best, run)
    return best

longest_streak([0, 1, 1])  # -&gt; 2</code></pre><p>Now the three examples give 3, 2 and 0. Finish with the cost: O(n) time, O(1) extra space.</p>`]]},
faq:[
["How many questions should I ask before I start?", `<p>Ask what could change your code. How big can the input get? Can it be empty? Can there be duplicates or negative numbers? What do I return if there's no answer? You rarely need all of them. You can stop when you know two things: how big the input gets, and the right answer for any small input they could show you.</p>`],
["What if the simple way is already the best one?", `<p>Then say so, with a reason. To find the largest number in an unsorted list, you have to look at every number at least once, so nothing can beat O(n). One sentence like that is a complete step 4. Two signs that there may be something to gain: a loop inside a loop, or the same thing worked out twice.</p>`],
["I know this problem from practice. Do I say so?", `<p>Yes. It's honest, and the interviewer decides whether to go on or to switch. If you go on, still take all six steps. Often one detail is different from the version you know, and step 1 finds it. And an answer without reasons sounds learned by heart.</p>`],
["If I can run the code, do I still have to go through it by hand?", `<p>Yes, with one small example. A run tells you <i>that</i> a result is wrong. Going through the code line by line tells you <i>where</i> it goes wrong. Say the result you expect before you press Run: then you notice a wrong one at once. And a run only checks the inputs you give it, so you need the tricky examples from step 2 either way.</p>`],
["In an online test nobody answers my questions. What happens to step 1?", `<p>The text has to answer them. Look for the same things: the largest input, empty input, duplicates, what to return. The limits tell you which cost is fast enough, and the examples often show a special case. The other steps stay the same, only without the talking. Write your own tricky examples too: the hidden tests usually have some.</p>`]],
myth:[
["Once a step is done, I can't go back to it", `You can, and good candidates do. If a test shows that the plan is wrong, go back to step 4. If a new question comes up while you code, ask it. Say that you're going back, and why.`],
["The shorter the code, the faster it runs", `<code>[c for c in s if s.count(c) == 1]</code> is one line, but <code>count</code> reads the whole string again for every character: O(n²). Step 4 is about less work, not about fewer lines.`],
["A brute force is a wrong answer", `It's a right answer that takes too long for big inputs. It tries every possibility, so it's easy to trust. It's also a good check: on small inputs, your faster version has to give the same results.`],
["There are exactly six steps, and interviewers tick them off", `There's no official list. Other people cut it into four steps or seven. What counts is what each step leaves behind: a clear task, examples with their answers, a plan with its cost, and tested code.`]]});
// ==== method.thinkaloud ====
MORE({id:"method.thinkaloud",
wk:{t:"Days when you're both free: what you say, sentence by sentence",
h:`<p>You and a friend want to meet this month. Each of you wrote down your free days, in order: <code>mine = [2, 5, 8, 12]</code> and <code>theirs = [3, 5, 9, 12, 14]</code>. On which days can you meet? Here is what you could say in an interview, and what each sentence is good for.</p>`,
steps:[
["1. Say the task back, and ask one question", `<blockquote>"I get two lists of days, both sorted. I return the days that are in both. Can the same day be in one list twice?"</blockquote><p>The interviewer says no. The first two sentences show that you understood the task. The question shows that you think about difficult input before it breaks your code. And you said "both sorted" out loud. Keep that in mind: it's about to help you.</p>`],
["2. Say the slow way, and its price", `<blockquote>"The simple way: for each of my days, I search their whole list. With n and m days that's O(n · m)."</blockquote><p>It's slow, and you say so yourself. Now there's a solution that works, and nobody has to wonder whether you noticed the price. If you typed this version in silence, it would look as if you knew no better one.</p>`],
["3. Say the waste, the idea and the reason", `<blockquote>"Each search starts at the front again, although the list is sorted. So I'll keep one finger on each list. The earlier of the two days can't be in the other list, because everything left there is later. So I drop it and move that finger on. Does that sound right?"</blockquote><p>The "because" matters most. It shows that the idea is right, not only fast. And the question at the end takes two seconds. If there's a mistake in the plan, now is the cheapest moment to hear it.</p>`],
["4. Say why you leave the other tool", `<blockquote>"I could also put one list into a set. That's about as fast, but it needs extra memory. The lists are sorted already, so I take the two fingers."</blockquote><p>The code shows only the tool you took. That you knew a second one, and why you left it, is only in your words.</p>`],
["5. One sentence for each block of code", `<pre><code class="py">def both_free(mine, theirs):
    i = j = 0
    days = []
    while i &lt; len(mine) and j &lt; len(theirs):
        if mine[i] == theirs[j]:
            days.append(mine[i])
            i += 1
            j += 1
        elif mine[i] &lt; theirs[j]:
            i += 1
        else:
            j += 1
    return days

both_free([2, 5, 8, 12], [3, 5, 9, 12, 14])  # -&gt; [5, 12]</code></pre><p>Three sentences are enough. "Both fingers start at the front." "I go on while both lists have a day left." "If it's the same day, I keep it, and if not, the finger on the earlier day moves on." Nobody needs to hear "i plus equals one": they can see that.</p>`],
["6. Say the test as well", `<table class="trace"><tr><th>mine</th><th>theirs</th><th>what you say</th><th>days so far</th></tr>
<tr><td>2</td><td>3</td><td>2 is earlier, so I drop it</td><td>none</td></tr><tr><td>5</td><td>3</td><td>3 is earlier, so I drop it</td><td>none</td></tr>
<tr><td>5</td><td>5</td><td>the same day, so I keep it</td><td>5</td></tr><tr><td>8</td><td>9</td><td>8 is earlier, so I drop it</td><td>5</td></tr>
<tr><td>12</td><td>9</td><td>9 is earlier, so I drop it</td><td>5</td></tr><tr><td>12</td><td>12</td><td>the same day, so I keep it</td><td>5, 12</td></tr></table>
<p>"My list is at its end, so nothing more can match. Every round moves at least one finger, so there are at most n + m rounds: O(n + m) time, and no extra memory besides the result." Then name the tricky cases: an empty list, no common day, two equal lists.</p>`],
["7. What is in the interviewer's notes now?", `<ul><li>Asked about repeated days before coding.</li><li>Saw what the slow way wastes, without help.</li><li>Can say why the idea is right.</li><li>Knew a second way, and chose for a reason.</li><li>Tested the code without being asked.</li></ul><p>The same code, written in silence, leaves one line in the notes: "The code works."</p>`]]},
faq:[
["I can't think and talk at the same time. What can I do?", `<p>Take turns. Think for a moment, then say the result. Type a block, then say what it does. You never have to do both in the same second. It also gets easier with practice: explain every exercise out loud at home, even if nobody is there. After a while the sentences come by themselves.</p>`],
["What if I say something wrong?", `<p>Then correct it out loud: "No, wait. That fails when two numbers are equal." Testing your own idea and dropping it is a normal part of the work, and it looks good. The wrong idea that hurts you is the one you keep to yourself: nobody can stop you, and you build your code on it.</p>`],
["They ask \"Are you sure?\" Does that mean I'm wrong?", `<p>Not always. Some ask it to see how you check yourself. So don't change your code out of fear, and don't only say "yes". Take a small example that goes through the part they mean, and follow it out loud. If the result is right, add the reason why it always works. If it's wrong, you've found the mistake yourself.</p>`],
["English isn't my first language. How do I manage?", `<p>Short sentences are enough, and everybody can follow them better. Learn the beginnings of a few sentences by heart: "The slow part is …", "I use X because …", "Let me test it with …". If a word is missing, point at the code or write a small example. If you don't understand a question, say: "Could you put that another way?"</p>`],
["They interrupt me while I'm talking. What do I do?", `<p>Stop and listen. It's usually a hint or a question, and both help you. Answer first, and say if it changes your plan. Then go back to where you were: "So, I was at the empty list." If you're in the middle of the code, type a short comment before you answer, such as "to do: empty list". It shows you the way back.</p>`]],
myth:[
["Good code speaks for itself", `It shows what you built. It doesn't show which other ways you thought of, why you left them, or whether you know why it works. In the notes there's only what you said and what you typed.`],
["I should only speak when I'm sure", `Say how sure you are instead: "I think sorting helps here, but I haven't checked equal numbers yet." Now the other person knows where you are, and can help while a change is still cheap.`],
["You have to be a good speaker for this", `One plain sentence with a reason beats a fine speech: "I sort first, because then equal numbers stand next to each other." What counts is whether they could follow you, not how nicely you said it.`],
["They keep typing and don't look at me, so they've lost interest", `Usually they're writing down what you say, because they have to hand in notes afterwards. Go on talking, and make a short pause after each thought, so that they can keep up.`]]});
// ==== method.bigo ====
MORE({id:"method.bigo",
wk:{t:"The two closest heights: count the steps of two solutions",
h:`<p>Six people measured how tall they are, in centimetres: <code>[160, 171, 149, 158, 180, 166]</code>. What is the smallest difference between two of them? You write two solutions, and read the Big-O off each one.</p>`,
steps:[
["1. Say what n is, and write the slow way", `<p>n is the number of people, so here it's 6. The slow way compares everybody with everybody:</p><pre><code class="py">def closest_slow(heights):
    best = abs(heights[0] - heights[1])
    for i in range(len(heights)):
        for j in range(i + 1, len(heights)):
            best = min(best, abs(heights[i] - heights[j]))
    return best

closest_slow([160, 171, 149, 158, 180, 166])  # -&gt; 2</code></pre><p>The answer is right: 158 and 160 are 2 apart.</p>`],
["2. How often does the innermost line run?", `<p>That line does the work, so it's the only one you count. The first person is compared with 5 others, the next with 4, then 3, 2 and 1. Together that's 15. With n people it's (n − 1) + (n − 2) + … + 1, and that adds up to <b>n²/2 − n/2</b>.</p><p>Now drop what doesn't matter when n grows. For 1,000 people, n²/2 is 500,000, and n/2 is only 500: the small part goes. The "/2" goes too, because it's the same factor at every size. What stays is <b>O(n²)</b>.</p>`],
["3. What is wasted?", `<p>The smallest person is compared with the tallest, although those two differ the most. If they all stand in order of height, the closest two stand <b>next to each other</b>. If somebody stood between them, that person would be at least as close to both. So sort first, and then compare only neighbours.</p>`],
["4. Write the cost above each line", `<pre><code class="py">def closest(heights):
    # O(n log n)
    s = sorted(heights)
    # O(1)
    best = s[1] - s[0]
    # about n rounds, O(1) each
    for i in range(2, len(s)):
        best = min(best, s[i] - s[i - 1])
    return best

closest([160, 171, 149, 158, 180, 166])  # -&gt; 2</code></pre><p>These parts come one after the other, so you add them: O(n log n) + O(1) + O(n). Only the biggest one counts: <b>O(n log n)</b>. Look at <code>sorted</code> again: it's one short call, but it's the part that grows fastest.</p>`],
["5. Trace it", `<table class="trace"><tr><th>neighbours</th><th>difference</th><th>best so far</th></tr>
<tr><td>149, 158</td><td>9</td><td>9</td></tr><tr><td>158, 160</td><td>2</td><td>2</td></tr><tr><td>160, 166</td><td>6</td><td>2</td></tr>
<tr><td>166, 171</td><td>5</td><td>2</td></tr><tr><td>171, 180</td><td>9</td><td>2</td></tr></table>
<p>Five differences instead of 15, and the same answer.</p>`],
["6. What does that mean for a big n?", `<p>For the slow way, count the pairs. For the fast way, take n · log₂ n for sorting, plus n for the loop. That's an estimate, but it's good enough to compare the two. The large numbers are rounded.</p><table class="trace"><tr><th>people</th><th>slow way</th><th>fast way</th></tr>
<tr><td>6</td><td>15</td><td>22</td></tr><tr><td>1,000</td><td>499,500</td><td>11,000</td></tr><tr><td>100,000</td><td>5 billion</td><td>1.8 million</td></tr></table>
<p>With 6 people it hardly matters which way you take: Big-O is about large n. With 100,000 people it does. Python does roughly ten million simple steps a second. By that rule of thumb, the slow way takes about 500 seconds: you wait for minutes. The fast way takes less than one second.</p>`],
["7. The memory, and the cases to test", `<p><code>sorted</code> builds a new list of n items, so the fast way needs O(n) extra space. The slow way needs O(1). Always say both, time and space: "O(n log n) time, O(n) extra space."</p><p>Test two people of the same height: the answer has to be 0. And ask what to return for fewer than two people, because then <code>s[1]</code> fails.</p>`]]},
faq:[
["What if there are two inputs?", `<p>Give each one its own letter: n items in list a, m items in list b. A loop over a, and after it a loop over b: O(n + m). A loop over b <i>inside</i> a loop over a: O(n · m). Write n² only if both have the same length. It's similar with words: n words of k letters each are n · k letters to read.</p>`],
["How do I find the Big-O of a <code>while</code> loop?", `<p>Ask what changes in each round, and how often it can change. With <code>i += 1</code> up to n, there are n rounds. With <code>n //= 2</code> down to 1, there are about log n. Now take two pointers in a list of n items. If each round moves one of them forward, and none ever goes back, there are at most 2n rounds: O(n).</p>`],
["Why does nobody write the base of the logarithm?", `<p>Because another base only changes the result by a constant factor, and constant factors are dropped. To get from a million down to 1, you halve about 20 times, or divide by ten 6 times. The first number is always about 3.3 times the second. In code the base is usually 2, because you halve.</p>`],
["Does the list that I return count as extra space?", `<p>Often it doesn't, because every solution has to build it. But not everybody counts the same way, so say what you mean: "O(n) for the result, and O(1) besides that." What always counts is what you build on the way: a set, a dict, a copy, and the call stack of a recursion.</p>`],
["My code has the right Big-O. Why is it still slower than somebody else's?", `<p>Big-O leaves out the constant factor, and that can be large. Add up a list with your own loop, or with the built-in <code>sum</code>: both are O(n). But in standard Python <code>sum</code> is clearly faster, because its loop doesn't run as Python code. So get the Big-O right first, then use built-ins where they fit.</p>`]],
myth:[
["Big-O is another word for the worst case", `They answer two different questions. Best, average or worst says <i>which inputs</i> you mean. Big-O says how fast the steps grow for them. That's why "O(1) on average, O(n) in the worst case" makes sense for a dict. If you don't say which one, people think of the worst case.`],
["A loop inside a loop is always O(n²)", `Count how often the inner line runs. With <code>for j in range(5)</code> inside a loop over n, it's 5n times: O(n). In a sliding window, the inner <code>while</code> moves a pointer that never goes back. That's at most n moves in total, so it's O(n) as well.`],
["I only look at half of the list, so it's O(log n)", `Half of n still grows with n: twice the list, twice the work. That's O(n). You get log n if you halve <i>again and again</i> until one item is left. For a million items that takes about 20 rounds.`],
["O(1) means fast", `It means "the same for every n". A step that always takes a full second is O(1) too. For a small input, a short loop can beat it.`]]});
// ==== method.process ====
MORE({id:"method.process",
wk:{t:"The recruiter answered: what to practise, and in which order",
h:`<p>The email says: "You're through to an online test, then a virtual onsite." The onsite is the main set of interviews, and "virtual" means by video. You ask what exactly is coming. The answer: the test has to be done within 6 days. The onsite is in 16 days, with four interviews: coding, system design, fixing a bug in a project you don't know, and a talk about your experience. You're free every evening. What do you practise, in which order, and is the time enough?</p>`,
steps:[
["1. The plan that feels right", `<p>Sixteen evenings of hard coding problems. It feels right, because it's hard work. But only the test and one of the four interviews look at that. For the other three, you'd arrive with nothing.</p>`],
["2. Each round gets its own practice", `<p>Before you count evenings, say what a good evening looks like for each round:</p><ul>
<li><b>Online test:</b> two problems with a timer. A program checks the result, and the clock runs.</li>
<li><b>Coding:</b> one problem, solved while you talk. They want to hear how you get there.</li>
<li><b>System design:</b> one system on paper, in 45 minutes. They watch how you plan something big.</li>
<li><b>Fixing a bug:</b> change one thing in a project you don't know. They see how you read other people's code.</li>
<li><b>Your experience:</b> write one true story down, then tell it. They want to know what you did.</li></ul>`],
["3. How many evenings, and by which day?", `<p>Try one small task of each kind, and you'll see how much is missing. Then estimate the evenings. Your numbers will be different. In this example it's 5 for coding, 4 for design, 3 for fixing bugs and 2 for the talk. The test itself takes an evening too.</p><p>Now write the date next to each one. That changes the plan: coding practice after day 6 comes too late for the test.</p>`],
["4. Add up, the earliest date first", `<p>You can use each evening only once. So go through the tasks by date, <b>carry the sum of the evenings along</b>, and compare it with the day. The difference is what you have to spare.</p><table class="trace"><tr><th>task</th><th>takes</th><th>sum</th><th>by day</th><th>spare</th></tr>
<tr><td>coding</td><td>5</td><td>5</td><td>6</td><td>1</td></tr><tr><td>the test</td><td>1</td><td>6</td><td>6</td><td>0</td></tr>
<tr><td>the talk</td><td>2</td><td>8</td><td>16</td><td>8</td></tr><tr><td>bugs</td><td>3</td><td>11</td><td>16</td><td>5</td></tr>
<tr><td>design</td><td>4</td><td>15</td><td>16</td><td>1</td></tr></table>
<p>Nothing in the last column is below 0, so the plan fits. The 0 says: there's no evening to lose before the test, so start tonight. The 1 at the end is your reserve, for a practice interview or for an evening when something comes up.</p><p>The last three have the same date, so their order is up to you. Start with the one you know least about: surprises are better early.</p>`],
["5. The same as code", `<p>Each task is a pair: how many evenings it takes, and by which day.</p><pre><code class="py">def spare(tasks):
    total, left = 0, []
    for evenings, day in sorted(tasks, key=lambda t: t[1]):
        total += evenings
        left.append(day - total)
    return left

tasks = [(2, 16), (5, 6), (3, 16), (1, 6), (4, 16)]
spare(tasks)  # -&gt; [1, 0, 8, 5, 1]</code></pre><p>The result is the last column of the table. The tasks may come in any order, because <code>sorted</code> puts the earliest date first. That's the main idea: what is due first can't wait, and everything else can. If the plan doesn't fit in this order, it doesn't fit in any order. The cost for n tasks is one sort and one pass: O(n log n).</p>`],
["6. What if it doesn't fit?", `<p>Suppose the onsite is in 14 days, not in 16. Then the last number is −1: one evening is missing. The good thing is that you know it today, and not the evening before.</p><p>Now you can ask for a later date. Or you make the biggest part smaller: with 4 evenings for coding instead of 5, the plan fits. But don't cut any part down to nothing: a round that you never practised is the one most likely to go wrong.</p>`]]},
faq:[
["What's the difference between LLD and HLD?", `<p>The size of what you design. Low-level design (LLD) is one program: classes and methods, for example for a parking lot, often as code that has to run. High-level design (HLD, mostly called "system design") is many machines: services, databases, and what happens with a million users. You draw it as boxes and arrows. So ask: "Will I write classes, or draw a system?"</p>`],
["Can I ask for a later date?", `<p>Yes, that's normal. Ask as early as you can, give the reason in one sentence, and suggest a day: "I'd like to prepare well. Would the 20th work for you?" With an online test, ask until when the link works. Often you can choose the day yourself, up to that date.</p>`],
["Does one bad round mean it's over?", `<p>It depends on where it happens. The first stages are gates: if you don't pass the test, there's no onsite. The onsite interviews are usually looked at together, and at many companies a strong day can carry one weak round. You can't tell from outside. So don't go over it in your head all day: the next interviewer often doesn't know how the last round went.</p>`],
["May I use an AI assistant?", `<p>Only if they say so. Some companies have rounds in which you're meant to use one, others forbid it, and it can change from round to round. Ask the recruiter before the day. If nobody said anything, treat that as a no. Using one in secret can end the process, and it shows quickly when you can't explain your own code.</p>`],
["I haven't heard back. What does that mean?", `<p>Often nothing bad: somebody is on holiday, or another candidate still has an interview. At the end of every stage, ask when you'll hear from them. If that day has passed, wait one or two working days and then write two friendly lines. Go on with your other applications in the meantime.</p>`]],
myth:[
["The behavioural round is only a friendly chat", `It's scored like the others, and somebody takes notes. "We worked well together" gives them nothing to write down. A true story does: what the problem was, what you did, and how it ended.`],
["Somebody online wrote what they ask, so I know my rounds", `That report may come from another team, another level or another year. Use it for practice. For your plan, only the recruiter's answer counts.`],
["With years of experience, I won't have to write code any more", `Most companies still ask you to, often in fewer rounds than a beginner gets. Design rounds and questions about leading a team take their place. Ask which rounds you'll have.`],
["An onsite means that I have to travel", `It's the name for the main set of interviews, wherever they happen. Many are video calls, and then it's often called a "virtual onsite". If the email doesn't say which, ask.`]]});
// ==== method.learn ====
MORE({id:"method.learn",
wk:{t:"How many new problems a day can you keep up with?",
h:`<p>You have two months. Your plan is two new problems every day, and each one again after 2, 7 and 30 days. Suppose a new problem takes you 40 minutes, and solving it again takes 10. How much time do you need per day?</p>`,
steps:[
["1. The obvious answer", `<p>Two new problems, 40 minutes each: 80 minutes a day. That's right on day 1, and still right on day 2. After that it's wrong every day, because the old problems start to come back, and nobody counted them.</p>`],
["2. Look back from today", `<p>You don't need a calendar with every problem in it. On any day, ask three questions: <b>What did I solve 2 days ago? 7 days ago? 30 days ago?</b> Those problems are due today.</p><p>On day 10, that's the problems from day 8 and the ones from day 3. Thirty days ago, you hadn't started yet.</p>`],
["3. Trace it", `<p>These are the four days on which something changes. The middle columns count the problems that come back:</p><table class="trace"><tr><th>day</th><th>2 days ago</th><th>7 days ago</th><th>30 days ago</th><th>minutes</th></tr>
<tr><td>1</td><td>0</td><td>0</td><td>0</td><td>80</td></tr><tr><td>3</td><td>2</td><td>0</td><td>0</td><td>100</td></tr>
<tr><td>8</td><td>2</td><td>2</td><td>0</td><td>120</td></tr><tr><td>31</td><td>2</td><td>2</td><td>2</td><td>140</td></tr></table>
<p>Each day has the same two new problems, but the time grows from 80 minutes to 140. The first week feels easy, and that's the trap: you only see the full price after a month.</p>`],
["4. The code", `<pre><code class="py">def minutes(day, new, gaps=(2, 7, 30)):
    again = sum(new for g in gaps if day - g &gt;= 1)
    return new * 40 + again * 10

[minutes(day, 2) for day in (1, 3, 8, 31)]  # -&gt; [80, 100, 120, 140]</code></pre><p><code>day - g &gt;= 1</code> asks whether you had already started on that day. Check the edge: on day 2 nothing is due yet, on day 3 the first two problems are. And the cost? However many problems you've solved, one day takes three questions: O(1).</p>`],
["5. Turn the question round", `<p>You have 90 minutes a day. How many new problems fit in? Look at the <b>whole price of one problem</b>: 40 minutes now, and 3 × 10 minutes later. That's 70 minutes, spread over a month. After the first month, a plan with one new problem a day takes 70 minutes every day. So 90 minutes are enough for one, and 20 minutes are left for the reviews that go wrong.</p>`],
["6. Isn't one a day too little?", `<p>It's 60 problems in two months. That sounds small if somebody else says 200. But you've met yours up to four times, so you should still be able to solve most of them. If you want more problems, start earlier or take more time per day. Just don't save on the reviews.</p><p>On a day that is too full, drop the new problem and keep the reviews. A new problem doesn't run away. What you learned last week does.</p>`]]},
faq:[
["If I solve a problem several times, don't I only memorise it?", `<p>You do if you can write it down but can't explain it. So change the problem a little and see what happens. The list isn't sorted any more. Or you need all the answers, not only one. What changes in the code, and why? If you can say that, you've learned the idea and not only the text.</p>`],
["What if I can't solve it when it comes back?", `<p>Then the review did its job: it found the hole while there's still time. Trying to remember helps even when it fails, as long as you look at the answer afterwards. Find the one step that was missing, and write it in your log. Solve the problem again tomorrow, and let the gaps start from the beginning.</p>`],
["I only have half an hour a day. Is that enough?", `<p>Yes, but it takes more weeks, so start early. In the example above, one problem costs 70 minutes with its reviews. Seven half hours are 210 minutes: enough for three new problems a week. Do the reviews that are due first. A new problem can be split: try it today, and study the solution and write it yourself tomorrow. And don't save the time up for Sunday: the days in between do part of the work.</p>`],
["When should I start to mix topics?", `<p>As soon as you know two or three. For a new topic, solve a few problems of that kind in a row until the idea is clear. Then mix. As long as they come in a row, you know beforehand which tool fits. In an interview nobody tells you, and choosing the tool is what mixing trains.</p>`],
["I missed a whole week. Do I have to start again?", `<p>No. Take the reviews that have waited longest first, a few per day, and no new problems until you've caught up. Some will still work after the long break. That's good news: they passed a harder test than you had planned, so their next gap can be longer.</p>`]],
myth:[
["The gaps have to be exactly 2, 7 and 30 days", `The exact numbers matter little. You'll also see 3, 10 and 30, or 1, 2, 4 and 8. What matters is that you come back several times, with days in between. Growing gaps save you time, because each time it lasts longer. If you often fail, make them shorter. If it's always easy, make them longer.`],
["I'm a visual type, so I learn best from videos", `This has been tested many times, and teaching to somebody's "type" brought little or nothing. Pictures help nearly everybody, and so does doing it yourself. Let the topic decide: a drawing for a tree, an empty editor for code.`],
["It's best to learn the evening before, while it's still fresh", `That can get you through the next morning, but much of it is gone a week later. And an application usually has several rounds, spread over weeks. So use the last evening to read your log, and then sleep.`],
["If it feels hard, I'm doing it wrong", `Remembering with effort is what makes it stick. "Hard, but I got there" is the right feeling. "No idea at all, every time" is something else: then go back to the basics of that topic first.`]]});
// ==== method.stuck ====
MORE({id:"method.stuck",
wk:{t:"A hundred lockers: how many doors are open at the end?",
h:`<p>A school has 100 lockers in a row: narrow cupboards, each with one door. All the doors are closed. To "turn" a door means: open it if it's closed, close it if it's open. Student 1 turns every door. Student 2 turns every second door: 2, 4, 6 and so on. Student 3 turns every third door, and so it goes on, up to student 100. How many doors are open at the end?</p>`,
steps:[
["1. Stuck. What now?", `<p>The obvious way is to picture all 100 doors and wait for an idea. It doesn't come, because 100 doors and 100 students are too much for anybody's head. So take the first move on this lesson's list, and say it: "I can't see a rule for 100. Let me try it with six doors."</p>`],
["2. Six doors, by hand", `<p>For each student, write down which doors get turned, and which are open afterwards:</p><table class="trace"><tr><th>student</th><th>turns</th><th>open now</th></tr>
<tr><td>1</td><td>1, 2, 3, 4, 5, 6</td><td>1, 2, 3, 4, 5, 6</td></tr><tr><td>2</td><td>2, 4, 6</td><td>1, 3, 5</td></tr>
<tr><td>3</td><td>3, 6</td><td>1, 5, 6</td></tr><tr><td>4</td><td>4</td><td>1, 4, 5, 6</td></tr>
<tr><td>5</td><td>5</td><td>1, 4, 6</td></tr><tr><td>6</td><td>6</td><td>1, 4</td></tr></table>
<p>Doors 1 and 4 stay open. That's too little to see a pattern. But something else has happened: <b>your hand knew what to do</b>. Write that down as code, and it can do the bigger cases for you.</p>`],
["3. What your hand did is the brute force", `<pre><code class="py">def open_doors(n):
    # door 0 isn't used
    is_open = [False] * (n + 1)
    for student in range(1, n + 1):
        for door in range(student, n + 1, student):
            is_open[door] = not is_open[door]
    return [d for d in range(1, n + 1) if is_open[d]]

open_doors(30)  # -&gt; [1, 4, 9, 16, 25]</code></pre><p>Now look at the answers in a row: 1, 4, 9, 16, 25. That's 1×1, 2×2, 3×3, 4×4 and 5×5. It looks as if only the square numbers stay open. If you can't run code, go on by hand up to door 10: then the 9 shows up as well.</p>`],
["4. A pattern is a guess, so look for the reason", `<p>Make it smaller again, and look at <b>one single door</b>. Who turns door 12? Every student whose number divides 12 without a remainder. A door is open at the end if it was turned an odd number of times.</p><table class="trace"><tr><th>door</th><th>turned by</th><th>times</th><th>at the end</th></tr>
<tr><td>6</td><td>1, 2, 3, 6</td><td>4</td><td>closed</td></tr><tr><td>9</td><td>1, 3, 9</td><td>3</td><td>open</td></tr>
<tr><td>12</td><td>1, 2, 3, 4, 6, 12</td><td>6</td><td>closed</td></tr><tr><td>16</td><td>1, 2, 4, 8, 16</td><td>5</td><td>open</td></tr></table>
<p>The students come in pairs: 12 is 1×12, 2×6 and 3×4. Pairs make an even count. Only a square has a number that is its own partner: 9 is 3×3. Its count is odd, and the door stays open. So the pattern isn't luck: it holds for every door.</p>`],
["5. The fast answer, checked by the slow one", `<p>Up to 100 the squares are 1×1 to 10×10, so <b>10 doors</b> are open. For n doors, it's the square root of n, rounded down:</p><pre><code class="py">from math import isqrt

def count_open(n):
    return isqrt(n)

count_open(100)  # -&gt; 10</code></pre><p>The slow version now gets a second job. Compare <code>count_open(n)</code> with <code>len(open_doors(n))</code> for every n from 0 to 50. They agree each time.</p>`],
["6. The cost, and what they heard", `<p>In the slow version, student 1 turns n doors, student 2 half of them, student 3 a third: n + n/2 + n/3 + … That's O(n log n), because the sum 1 + 1/2 + 1/3 + … only grows like log n. The fast one is a single calculation. Test no doors at all, one door, and the numbers around a square: 99 gives 9, and 100 gives 10.</p><p>And you were never silent: "Let me try six doors. The code does thirty. I see squares. Here's the reason." That's how it sounds when somebody is stuck and finds the way out.</p>`]]},
faq:[
["How small should my small example be?", `<p>So small that you can finish it by hand in a minute or two, but big enough for something to happen. Three to six items are often right. With none or one, there's usually nothing to see: keep those for testing. And don't make it too neat. If all the numbers are equal, or in order by chance, a wrong idea can look right. If you still see no pattern, make it a little bigger.</p>`],
["What if I can't even find a slow way?", `<p>Turn the question round. If somebody gave you an answer, could you check it? Then you have a slow way: go through all possible answers, check each one, and keep the right one, or the best one. "Is there a pair with the sum 10?" becomes "take every pair and add it up". If you couldn't check an answer either, the task isn't clear yet. Ask about it.</p>`],
["The idea is clear, but the code doesn't work. Is that the same?", `<p>No, and it needs another move. Don't look for a new idea. Take the smallest input that gives a wrong result. After each line, write down what each variable should be, and what it is. The first line where the two differ leads you to the bug. If you've only forgotten the name of a function, say what it should do, and go on.</p>`],
["I see a pattern in the small cases. May I use it?", `<p>Yes, but call it a guess. Test it on a case that you didn't use to find it, and look for the reason. If the time is short, say how far you are: "It fits up to n = 6, but I haven't shown why." That's honest, and it invites the other person to help you with the last part.</p>`],
["When should I give up an idea?", `<p>When you can say what is wrong with it: an example that breaks it, or a step that you can't make faster. Then say so and change: "This fails for two equal numbers, so I'll drop it." If you can't name the problem, follow the idea to the end of one small example first. Otherwise you may leave a good idea for a worse one.</p>`]],
myth:[
["If it fits the first five cases, it's always true", `Draw points on a circle, join each one with every other, and count the areas inside. With one to five points, you get at most 1, 2, 4, 8 and 16 areas. With six it's 31, not 32. A pattern is a good guess, and only a reason makes it safe.`],
["Going back to the slow way is a step backwards", `It's often the quickest way forward. It gives you right answers for small cases, and there you can see the pattern. Later it checks your fast version. And if the time runs out, you have something that works.`],
["With enough practice, I'll never get stuck again", `People with many years of experience get stuck too, on problems that are new to them. Practice gives you something else: you notice sooner that you're going in circles, and you know what to try next.`],
["Solving an easier version doesn't count", `It's part of the solution, if you say which rule you left out, and put it back afterwards. "First without the blocked cells" is a plan. Often the easy version stays as the core of the final code.`]]});
// ==== method.testing ====
MORE({id:"method.testing",
wk:{t:"The result is right, and the code is still wrong",
h:`<p>A shoe shop writes down the size of every pair on the shelf, from small to large: <code>[36, 36, 38, 41, 41]</code>. Which sizes does it have? The answer should name each size once. The code is already written. Is it right?</p>`,
steps:[
["1. The quick check: run the example", `<p>The idea is good: walk along the shelf, and keep a size if it's different from the one before.</p><pre><code class="py">def sizes(shelf):
    found = []
    for i in range(len(shelf)):
        if shelf[i] != shelf[i - 1]:
            found.append(shelf[i])
    return found

sizes([36, 36, 38, 41, 41])  # -&gt; [36, 38, 41]</code></pre><p>The result is 36, 38 and 41. That's right, and many people stop here. But the code was written with this very example in mind. So you only know that this one list works.</p>`],
["2. Now be the computer", `<p>Write down what you expect: 36, 38 and 41. Then go through the loop, and write down the two values that are <b>really</b> compared in each round:</p><table class="trace"><tr><th>i</th><th>size</th><th>compared with</th><th>differs?</th><th>found</th></tr>
<tr><td>0</td><td>36</td><td>41</td><td>yes</td><td>36</td></tr><tr><td>1</td><td>36</td><td>36</td><td>no</td><td>36</td></tr>
<tr><td>2</td><td>38</td><td>36</td><td>yes</td><td>36, 38</td></tr><tr><td>3</td><td>41</td><td>38</td><td>yes</td><td>36, 38, 41</td></tr>
<tr><td>4</td><td>41</td><td>41</td><td>no</td><td>36, 38, 41</td></tr></table>
<p>The result is right again. But look at the first row. Nothing comes before the first pair, so where does the 41 come from? <code>i - 1</code> is −1, and in Python <code>shelf[-1]</code> is the <b>last</b> item. The first 36 was kept only because the last pair has another size. That was luck. The right result hid it, and the table shows it.</p>`],
["3. Look for the input that breaks it", `<p>The luck ends when the first and the last size are the same. The list is sorted, so then all its sizes are the same. The shortest list like that is one single pair, and "one item" is on your checklist anyway. For <code>[40]</code> you expect 40:</p><table class="trace"><tr><th>i</th><th>size</th><th>compared with</th><th>differs?</th><th>found</th></tr>
<tr><td>0</td><td>40</td><td>40</td><td>no</td><td>none</td></tr></table>
<p>The only pair is compared with itself. There's one pair left in the shop, and your code says that the shelf is empty.</p>`],
["4. Repair the cause, not the case", `<p>You could add <code>if len(shelf) == 1: return shelf</code>. Then this test passes. But two pairs of one size, <code>[40, 40]</code>, still give nothing. The new line knows your test, not the reason.</p><p>So ask what you meant: "Keep a size if it's the first one, <b>or</b> if it's different from the one before." The first half was only in your head. Write it down:</p><p><code>if i == 0 or shelf[i] != shelf[i - 1]:</code></p><p>For the first pair, Python stops at the <code>or</code>, because the answer is already yes. The −1 is never used.</p>`],
["5. If you can run code, try every small list", `<p>There's a second way to get the sizes: put them all into a set, and sort it. It needs an extra set and a sort, but you can see at once that it's right. So let it check your code, on <b>every</b> sorted list with up to four numbers from 1 to 3. The tool in the first line makes those lists:</p><pre><code class="py">from itertools import combinations_with_replacement as sorted_lists

def sizes(shelf):
    found = []
    for i in range(len(shelf)):
        if i == 0 or shelf[i] != shelf[i - 1]:
            found.append(shelf[i])
    return found

# (), (1,), (2,), (3,), (1, 1), (1, 2), (1, 3), (2, 2) ...
tries = [t for n in range(5) for t in sorted_lists([1, 2, 3], n)]
[t for t in tries if sizes(t) != sorted(set(t))]  # -&gt; []</code></pre><p>The result is empty: on all 35 lists, the two ways agree. And this is how the first version would have done:</p><table class="trace"><tr><th>kind of list</th><th>how many</th><th>first version right</th><th>repaired version right</th></tr>
<tr><td>empty</td><td>1</td><td>1</td><td>1</td></tr><tr><td>all the same</td><td>12</td><td>0</td><td>12</td></tr><tr><td>all others</td><td>22</td><td>22</td><td>22</td></tr></table>
<p>So ten more ordinary examples would all have passed. One single item finds the bug.</p>`],
["6. The cost, and what you say", `<p>The code walks along the list once: O(n) time, and no extra space besides the answer. The table took you two minutes. In an interview it sounds like this:</p><blockquote>"The result is right. But in the first round I compare with index −1, and that's the last item. So it goes wrong when all sizes are the same, for example with one pair. I'll add: or if it's the first one."</blockquote><p>Then finish the checklist, and say each time what you expect. An empty shelf gives an empty list, because the loop never starts. If all sizes are different, all of them stay.</p>`]]},
faq:[
["Which example do I trace: theirs or my own?", `<p>Theirs first, to show that you understood the task. Then one or two small ones of your own, because the bugs hide where nobody has looked yet. Choose them so that every <code>if</code> is true at least once and false at least once. A line that never ran hasn't been tested.</p>`],
["A dry run takes so long. Can I shorten it?", `<p>Yes, but not by going faster. Take a smaller example: three items often show as much as six. Write down only the variables that change. Do the first two rounds of the loop and the last one, because mistakes in loops usually sit at the start or at the end. And say what you leave out: "The rounds in the middle work the same way."</p>`],
["My table says it's right, but the program gives a wrong result. How can that be?", `<p>Most likely, one row says what you meant, not what the line does. Let the computer show you: put a <code>print</code> into the loop, and compare it with your table row by row. The first row that is different is the place. Often it's something small: <code>/</code> instead of <code>//</code>, a range that stops one earlier, or two names for the same list.</p>`],
["How do I check a result if I don't know the right answer?", `<p>Look for something that is true for every right answer. After sorting, no number is smaller than the one before it, and no number has been lost or added. Or go there and back: if you zip a file and unzip it again, you must get the same file. Rules like these also work for random inputs whose answer nobody has worked out.</p>`],
["I've found a bug, but there are only two minutes left. What now?", `<p>Say it before you touch the code: which input goes wrong, why, and which line you'd change. If it's a small change, make it. If it isn't, leave the code alone and explain the repair. A bug that you can explain is better than a hurried change that breaks the part that worked.</p>`]],
myth:[
["The line in the error message is the line with the bug", `It's the line where Python couldn't go on. The wrong value often comes from further up: <code>a[i]</code> crashes, but <code>i</code> was worked out wrongly three lines before. Go backwards until you find the first value that isn't what you expected.`],
["The bigger the random tests, the more they find", `Small ones usually find more wrong results. Many bugs only show when two numbers are equal. Among ten random numbers from 1 to a million, that happens about once in 22,000 tries. From 1 to 10, it happens nearly every time. And a short list that fails can be traced by hand. Take big inputs to measure the speed.`],
["It works now, so the bug is gone", `You only know that if you can say why it was there. A change that helps by accident has often just moved the bug to another input. Before you go on, finish this sentence: "It failed because …"`],
["I can only test when the whole program is finished", `A small function can be tested as soon as it's written, while you still know exactly what it should do. If you wait for the whole program and then it fails, every part of it could be the reason.`]]});
// ==== method.edgecases ====
MORE({id:"method.edgecases",
wk:{t:"Where does the empty last page come from?",
h:`<p>A photo album gets two photos per page. Each letter is one photo, so <code>pages("abcde", 2)</code> should give <code>["ab", "cd", "e"]</code>. Which inputs could go wrong, and what should come out for each of them?</p>`,
steps:[
["1. Code that fits the example", `<p>Five photos, two per page: two pages are full, and one more is needed for the rest. So divide, and add 1.</p><pre><code class="py">def pages(photos, size):
    # full pages, and one for the rest
    count = len(photos) // size + 1
    result = []
    for p in range(count):
        start = p * size
        result.append(photos[start:start + size])
    return result

pages("abcde", 2)  # -&gt; ['ab', 'cd', 'e']</code></pre><p>The pages are ab, cd and e, as they should be. With seven photos it's right as well. You could stop here and hope. Go down the checklist instead.</p>`],
["2. One checklist for each input", `<p>The function gets two inputs, so go down two checklists. Then ask about both together:</p><ul><li><b>The photos</b> are a row of items. What if there are none? What if there's only one?</li><li><b>The page size</b> is a number. What if it's 1, or 0, or negative?</li><li><b>Both together:</b> what if the photos fill the pages exactly? What if one page has room for all of them?</li></ul><p>The last line is easily forgotten. Four photos are normal, and two per page are normal. Only together are they special.</p>`],
["3. Decide first, then run", `<p>Write down what should come out <b>before</b> you run anything. Two things need a decision. If there are no photos, is there no page, or one empty page? Both make sense, so ask. Here the answer is: no page. And a page with room for 0 photos, or for −1, makes no sense, so that should be an error.</p><table class="trace"><tr><th>case</th><th>input</th><th>should be</th><th>first version</th></tr>
<tr><td>no photos</td><td>none, 2</td><td>no pages</td><td><b>empty</b></td></tr><tr><td>one photo</td><td>a, 2</td><td>a</td><td>a</td></tr>
<tr><td>one per page</td><td>ab, 1</td><td>a, b</td><td><b>a, b, empty</b></td></tr><tr><td>size 0</td><td>ab, 0</td><td>error</td><td>error</td></tr>
<tr><td>size −1</td><td>ab, −1</td><td>error</td><td><b>no pages</b></td></tr><tr><td>full pages</td><td>abcd, 2</td><td>ab, cd</td><td><b>ab, cd, empty</b></td></tr>
<tr><td>big page</td><td>ab, 5</td><td>ab</td><td>ab</td></tr></table>
<p>"Empty" is a page with nothing on it. Four of the seven results are wrong, the ones in bold.</p>`],
["4. Three failures, one cause", `<p>No photos, one per page, full pages: each time there's one empty page too many. Those aren't three bugs. The <code>+ 1</code> was meant for the rest, and here nothing is left over. With two photos per page, that happens for every even number of photos. So it isn't rare at all.</p><p>Don't count the pages, then. Ask <b>where each page starts</b>: at photo 0, 2, 4 and so on, as long as there's a photo. For <code>"abcd"</code>:</p><table class="trace"><tr><th>start</th><th>photo there</th><th>page</th></tr>
<tr><td>0</td><td>a</td><td>ab</td></tr><tr><td>2</td><td>c</td><td>cd</td></tr><tr><td>4</td><td>none</td><td>stop</td></tr></table>
<p>A page that starts with a photo can't be empty. That puts all three cases right, without a single new <code>if</code>.</p>`],
["5. One case does need a check", `<p>The page size −1 is still wrong. The loop never starts, so the result is an empty list: two photos go in, nothing comes out, and nobody gets a message. That's worse than a crash, because you may only notice it much later. So refuse it right at the start:</p><pre><code class="py">def pages(photos, size):
    if size &lt; 1:
        raise ValueError("size must be at least 1")
    result = []
    for start in range(0, len(photos), size):
        result.append(photos[start:start + size])
    return result

pages("abcd", 2), pages("", 2)  # -&gt; (['ab', 'cd'], [])</code></pre><p><code>range(0, len(photos), size)</code> counts in steps of <code>size</code>: 0, 2, 4 and so on. It stops before it reaches the number of photos.</p><p>The check catches size 0 as well. Before, that was an error only because Python can't divide by 0, not because you had decided it.</p>`],
["6. The cost, and what you say", `<p>Every photo is copied once: O(n) time and O(n) space. Going down the list takes about a minute. In an interview, do it before you type:</p><blockquote>"First the special inputs. No photos: no pages. Exactly full: no empty page at the end. A size below 1: an error. Is that what you want?"</blockquote><p>Afterwards, the seven cases are your tests. You have them already, with their answers.</p>`]]},
faq:[
["Do I go through the list before I code, or after?", `<p>Both, and the second time is quick. Before, you decide what should come out. That can change your whole plan. If the same number can come twice, for example, a set may not be enough, because it forgets how often each one was there. Afterwards, you run the same cases through the finished code.</p>`],
["Do I have to handle every case on the list?", `<p>Only the ones that can happen. Look at the limits in the task. If n is the length, "1 ≤ n" means that the list is never empty. "0 ≤ x" means that no number is negative. Say so, and write no check for it. If the task says nothing about it, ask. A check for something impossible isn't wrong, but it costs time and makes the code harder to read.</p>`],
["All the examples pass, but a hidden test fails. How do I find the reason?", `<p>The kind of failure is your best clue. <b>An error:</b> look for an index, a division or a <code>max()</code> that meets an empty list. <b>A wrong answer:</b> try equal numbers, negative numbers, and an answer at the very start or end. <b>Too slow:</b> either a loop never ends, or the input is big and you need a faster method. If nothing helps, compare your code with a slow, simple version on many small random inputs.</p>`],
["Why does the list say \"two items\"? Isn't that the same as many?", `<p>No. Two items make the smallest list in which something can be compared or swapped. It has a first and a last item, but no middle. Some loops get stuck right there. A binary search that sets <code>lo = mid</code> can run for ever with two items: <code>(0 + 1) // 2</code> is 0, so <code>lo</code> stays where it is.</p>`],
["What's the difference between an edge case and a corner case?", `<p>In an edge case, one thing is at its limit: the list is empty. In a corner case, several things are, at the same time: the list is empty <i>and</i> the page size is 1. Think of a table: an edge is one side, and a corner is where two sides meet. Many people use both words for the same thing, and that's fine.</p>`]],
myth:[
["Edge cases are rare, so they can wait", `Often they come first. On the day an online shop opens, it has no orders, no customers and no reviews. Every list is empty, and every average is a division by zero. The normal case comes later.`],
["In Python, big numbers are never a problem", `Whole numbers can be as large as you like. But <code>/</code> gives a number with a decimal point (a float), and that is exact to about 16 digits only. <code>int((10**17 + 2) / 2)</code> is one too small. With <code>//</code> it's right.`],
["If the task doesn't mention it, it can't happen", `Often it's left out on purpose, to see if you ask. "A list of numbers" doesn't tell you whether it can be empty, or whether a number can be negative or come twice. Ask, or say what you assume.`],
["Good code checks every input for the wrong type", `In an interview, the task usually promises the type. One sentence is enough: "I assume that these are whole numbers." In a real program, check where the data comes in, for example from a form or a file. The code behind that can rely on it.`]]});
