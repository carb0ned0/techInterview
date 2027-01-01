// ==== llm.rag ====
MORE({id:"llm.rag",
wk:{t:"The bot says nine o'clock. Why do you miss the train?",
h:`<p>Your class goes on a trip. A small bot answers questions about it, and this is the page that it can use:</p>
<p><b>Wednesday</b><br>We meet at 9 at school.<br>Bring a raincoat.</p>
<p><b>Thursday</b><br>We meet at 8 at the lake.<br>Bring a towel.</p>
<p><b>Friday</b><br>We meet at 7 at the station.<br>Bring your ticket.</p>
<p>You ask: "When do we meet on Friday?" The right answer is 7. Find out why the bot says 9, and repair it.</p>`,
steps:[
["1. The obvious way: every line is a chunk", `<p>Cut the page into its lines. Then search: a chunk gets one point for each word that it shares with the question. The best chunk goes into the prompt. If several are equal, the first of them wins.</p>
<table class="trace"><tr><th>chunk</th><th>shared words</th><th>points</th></tr>
<tr><td>Wednesday</td><td>none</td><td>0</td></tr><tr><td>We meet at 9 at school.</td><td>we, meet</td><td>2</td></tr><tr><td>Bring a raincoat.</td><td>none</td><td>0</td></tr>
<tr><td>Thursday</td><td>none</td><td>0</td></tr><tr><td>We meet at 8 at the lake.</td><td>we, meet</td><td>2</td></tr><tr><td>Bring a towel.</td><td>none</td><td>0</td></tr>
<tr><td>Friday</td><td>friday</td><td>1</td></tr><tr><td>We meet at 7 at the station.</td><td>we, meet</td><td>2</td></tr><tr><td>Bring your ticket.</td><td>none</td><td>0</td></tr></table>
<p>Three chunks have 2 points, so the first of the three wins: "We meet at 9 at school."</p>`],
["2. What the model gets, and what it says", `<p>This is the prompt:</p>
<blockquote>Answer only from the text below, and name the source. If the answer isn't there, say so.<br>[1] We meet at 9 at school.<br>Question: When do we meet on Friday?</blockquote>
<p>The model says: "At 9, at school [1]." That sounds good, and it even has a source. A very careful model might notice that the text doesn't name a day. But no model can find out from this prompt that the answer is 7.</p>
<p>Would a cleverer search help? No. The chunk with the 7 doesn't say "Friday", and the chunk that says "Friday" has no time in it. Vectors don't change that: a vector is usually made from the text of its chunk alone, and what isn't in there can't be in the vector.</p>
<p>Would three chunks help instead of one? No. Then the model reads 9, 8 and 7, and still no day.</p>
<p>With this one page, you could put everything into the prompt. With all the documents of a company, you can't.</p>`],
["3. What to carry along: the heading", `<p>On the page, you see both at once: the line, and the heading above it. Cutting has torn them apart. So go through the page from top to bottom, <b>remember the last heading</b>, and put it in front of every line that you store. The lesson calls these contextual chunk headers.</p>
<p>Here, you could also keep each day together as one chunk. But in real documents, a section is often too long for that. As soon as you cut it, each piece needs its heading.</p>
<p>There's an easy test for any chunk. Read it to somebody who has never seen the page. If they ask "on which day?", something is missing.</p>`],
["4. Search again", `<table class="trace"><tr><th>chunk</th><th>shared words</th><th>points</th></tr>
<tr><td>Wednesday: We meet at 9 at school.</td><td>we, meet</td><td>2</td></tr><tr><td>Wednesday: Bring a raincoat.</td><td>none</td><td>0</td></tr>
<tr><td>Thursday: We meet at 8 at the lake.</td><td>we, meet</td><td>2</td></tr><tr><td>Thursday: Bring a towel.</td><td>none</td><td>0</td></tr>
<tr><td>Friday: We meet at 7 at the station.</td><td>friday, we, meet</td><td>3</td></tr><tr><td>Friday: Bring your ticket.</td><td>friday</td><td>1</td></tr></table>
<p>Now one chunk is ahead, and it has all that you need: the day, the time and the place. The question, the search and the model are the same as before. Only the cutting has changed.</p>`],
["5. The code", `<pre><code class="py">import re

PAGE = """# Wednesday
We meet at 9 at school.
Bring a raincoat.
# Thursday
We meet at 8 at the lake.
Bring a towel.
# Friday
We meet at 7 at the station.
Bring your ticket."""

def lines(page):
    return [line.strip("# ") for line in page.splitlines()]

def with_heading(page):
    chunks, heading = [], ""
    for line in page.splitlines():
        if line.startswith("#"):
            heading = line.strip("# ")
        else:
            chunks.append(f"{heading}: {line}")
    return chunks

def words(text):
    return set(re.findall(r"\\w+", text.lower()))

def answer(question, cut):
    def points(chunk):
        return len(words(question) &amp; words(chunk))
    best = max(cut(PAGE), key=points)     # the first one, if equal
    return re.search(r"\\d+", best)[0]     # stands in for the model

ask = "When do we meet on Friday?"
answer(ask, lines), answer(ask, with_heading)  # -&gt; ('9', '7')</code></pre>`],
["6. The cost, and the cases to test", `<p>Every chunk gets a few tokens longer. With 100,000 chunks and 10 tokens each, that's 1 million tokens more to embed, once. Later, it's only a few more in each prompt.</p>
<ul><li><b>"When do we meet on Sunday?"</b> The search brings "Wednesday: We meet at 9 at school." It always brings its best chunk, even if none fits. So the prompt must allow the answer "that isn't there".</li>
<li><b>"What should I pack for Thursday?"</b> Both Thursday chunks get 1 point, and the wrong one comes first. "Pack" and "bring" mean the same here, but they are different words. This is where vectors help.</li>
<li><b>The plan changes.</b> On Friday you meet at 6, not at 7. Replace the old chunk. If both stay in the index, the bot can still find the 7.</li></ul>`]]},
faq:[
["Does the language model get to see the vectors?", `<p>No. The vectors are only there for finding. Next to each vector, the index keeps the text of the chunk, or the place where the text is. What goes into the prompt is this text. That's why the model that makes the vectors and the model that writes the answer can be two different ones. Only the question and the chunks must be embedded with the same model, or with two that were trained as a pair.</p>`],
["Models can read very long prompts now. Why not put everything in?", `<p>With a few documents, do exactly that. It's easier, and no search can miss anything. If there are very many, they don't fit. And even if they did: every token costs money and time with every question, and models often use a very long prompt less well than a short one with the right pages. RAG also lets you leave out what this person isn't allowed to read.</p>`],
["Why does my bot fail as soon as somebody asks a second question?", `<p>Most likely, the search sees only the last message. First somebody asks "How much is the swimming course?", then "And for children?" You know what is meant, but a search for "and for children" knows nothing of a swimming course. So let a model first turn the conversation into one complete question: "How much is the swimming course for children?" Then search with that. This is query rewriting.</p>`],
["Where do I get the questions for a test set?", `<p>From real people: support emails, the search box of your website, or colleagues who hear the same questions every week. Note for each one which passage answers it. A few dozen are enough to begin with. A model can write more questions for you, but they often repeat the words of the text, and that makes the search look better than it is. Add some questions that your documents don't answer. There, "not found" is right.</p>`],
["Is RAG the same as giving the model a search tool?", `<p>It's close. In the basic form of RAG, your program searches once, before the model starts, and it does so for every question. With a search tool, the model decides for itself whether to search and for what, and it can search again if the first result isn't enough (agentic retrieval). That helps with questions that need several steps. But it takes longer, costs more, and is harder to test.</p>`]],
myth:[
["With RAG, the model can't make things up any more", `It happens less often, but it still happens. The model can misread a chunk, mix up two of them, or fill a gap from memory when none of them fits. So check whether every statement in the answer is in the sources.`],
["RAG teaches the model my documents", `Nothing in the model changes. The text is in the prompt for this one question, and then it's gone. Take a document out of the index, and the next answer won't know it any more. That's an advantage: to correct a mistake, you change a text, and you don't have to train anything.`],
["RAG needs a vector database", `RAG only means: look something up, then answer. That can be a keyword search, a query to a normal database, or a call to another system. For the opening hours of one shop, reading them from a table is even better: it's exact, and no old copy is left behind in an index.`]]});
// ==== llm.vectordb ====
MORE({id:"llm.vectordb",
wk:{t:"The nearest pizza is just around the corner. Why does the app miss it?",
h:`<p>An app knows 12 pizza places, A to L. You stand at the X. One step on this map is 100 m:</p>
<pre>. . . . . . . . L . . .
. . . . K . . . . . . .
. . . . . . . . . . . .
. . . I . . . . . . . .
. . . . . J . . . . . .
. . . . . . . . . . . .
. . . . . . . . . . . H
. . . . . X G . . . . .
C . . . . . . . . . . .
. . . B D . . . . . . F
. A . . . . . . E . . .
. . . . . . . . . . . .</pre>
<p>Which one is nearest? You see it at once: G. A computer has to calculate distances. A vector database does the same: your position is the query, and the pizza places are the stored vectors.</p>`,
steps:[
["1. The obvious way: compare with all of them", `<p>Give every point two numbers: steps to the right and steps up, counted from the bottom left corner. You are at (5, 4). Calculate the distance to each of the 12 places and keep the smallest. The answer is always right: G at (6, 4), 1 step away. This is exact search.</p>
<p>For 12 places, that's perfect. With 200 million vectors, as in the opening problem, one search takes minutes. And each of these vectors has hundreds of numbers, not only two.</p>`],
["2. What to carry along: a list for each district", `<p>Do a part of the work in advance, and only once. Give the town three centres. Then write every place on the list of the centre that is nearest to it:</p>
<table class="trace"><tr><th>district</th><th>centre</th><th>its list</th></tr>
<tr><td>Harbour</td><td>(2, 2)</td><td>A, B, C, D</td></tr><tr><td>Market</td><td>(9, 3)</td><td>E, F, G, H</td></tr><tr><td>Hill</td><td>(5, 9)</td><td>I, J, K, L</td></tr></table>
<p>Such an index is called IVF, and the districts are called clusters. In a real one, a program finds good centres first, usually with k-means.</p>`],
["3. Search in one district", `<p>First compare your position with the three centres. To the Harbour, it's 3 steps left and 2 down: √(3² + 2²) = 3.6. That's the nearest one. Then compare your position only with the four places on that list:</p>
<table class="trace"><tr><th>what</th><th>where</th><th>distance</th></tr>
<tr><td>Harbour</td><td>(2, 2)</td><td>3.6</td></tr><tr><td>Market</td><td>(9, 3)</td><td>4.1</td></tr><tr><td>Hill</td><td>(5, 9)</td><td>5.0</td></tr>
<tr><td>A</td><td>(1, 1)</td><td>5.0</td></tr><tr><td>B</td><td>(3, 2)</td><td>2.8</td></tr><tr><td>C</td><td>(0, 3)</td><td>5.1</td></tr><tr><td>D</td><td>(4, 2)</td><td>2.2</td></tr></table>
<p>D wins, after 3 + 4 = 7 distances instead of 12. But D is wrong: G is only 1.0 away. You stand near a border, and G is on the list of the Market, where nobody looked.</p>
<p>The app can't notice this. On the list that it has read, D really is the nearest.</p>`],
["4. Look in more districts, and measure", `<p>Search the two nearest districts, not only one. Then the list of the Market is read too, and G is found. The number of lists that a search reads is called <code>nprobe</code>.</p>
<p>So is 1 enough, or do you need 2? Don't guess. Put yourself on each of the 144 points of the map, one after the other, and compare the quick answer with the exact one:</p>
<table class="trace"><tr><th>nprobe</th><th>right</th><th>distances</th></tr>
<tr><td>1</td><td>137 of 144</td><td>7</td></tr><tr><td>2</td><td>143 of 144</td><td>11</td></tr><tr><td>3</td><td>144 of 144</td><td>15</td></tr></table>
<p>The share of right answers is the <b>recall</b>: 95%, 99% and 100%. (More exactly recall@1, because you look for one place only.) All the mistakes happen close to a border. And look at the last row: if you read all the lists, you calculate more than without an index.</p>`],
["5. The code", `<pre><code class="py">from math import dist

CENTRES = [(2, 2), (9, 3), (5, 9)]      # Harbour, Market, Hill
PLACES = [(1, 1), (3, 2), (0, 3), (4, 2), (8, 1), (11, 2),
          (6, 4), (11, 5), (3, 8), (5, 7), (4, 10), (8, 11)]

def nearest(q, points):
    return min(points, key=lambda p: dist(q, p))

lists = {c: [] for c in CENTRES}        # once, in advance
for p in PLACES:
    lists[nearest(p, CENTRES)].append(p)

def search(q, nprobe):
    near = sorted(CENTRES, key=lambda c: dist(q, c))[:nprobe]
    return nearest(q, [p for c in near for p in lists[c]])

def right(nprobe):
    count = 0
    for q in [(x, y) for x in range(12) for y in range(12)]:
        found, best = search(q, nprobe), nearest(q, PLACES)
        count += dist(q, found) == dist(q, best)
    return count

[right(n) for n in (1, 2, 3)]  # -&gt; [137, 143, 144]</code></pre>`],
["6. The cost, and the cases to test", `<p>With 12 places, the index saves next to nothing. Take 1 million vectors and 1,000 lists: about 1,000 vectors on each. With <code>nprobe</code> 10, a search needs about 1,000 + 10 × 1,000 = 11,000 distances. That's about 1% of an exact search. With more lists, each one is shorter, but there are more centres to compare with first.</p>
<ul><li><b>Real vectors.</b> With hundreds of numbers instead of two, usually far more points lie close to a border. So reading one list is rarely enough.</li>
<li><b>A new place opens.</b> It goes on the list of the nearest centre, and the centres stay where they are. If many open in one corner of the town, one list gets very long. Then new centres are needed.</li>
<li><b>Only places that are open now.</b> If all of them on the searched list are closed, the app finds nothing, although G is open. So the filter and <code>nprobe</code> must be tested together.</li></ul>`]]},
faq:[
["Is a vector index the same as a vector database?", `<p>No. The index is the part that finds neighbours quickly, for example an HNSW graph. The database is everything around it: it keeps the texts and their details, takes in changes, filters by rights or by date, and makes backups. FAISS is a library: it has the indexes, but no database around them. pgvector goes the other way. It adds vector indexes to a database that you may already have.</p>`],
["How many vectors can I have before I need an index?", `<p>There's no fixed number. Measure the exact search first. In the opening problem, it takes 30 ms for 20,000 vectors, and for many programs that's fast enough. It never misses anything, and there's nothing to set up. Add an index when the exact search is too slow for you. Often a filter helps first: if one customer has only 5,000 vectors, compare only with those.</p>`],
["HNSW or IVF: which one should I start with?", `<p>Usually HNSW, if it fits into memory. In the same time, it tends to miss fewer of the nearest vectors, and you can add vectors one by one from the start. The price: it needs more memory, and building it takes longer. IVF is smaller and quicker to build. But it needs vectors to find good centres, so load your data first. It's often the better choice when memory is short, above all with compressed vectors. Then measure both with your own data.</p>`],
["Quantisation rounds the numbers. Why are the right ones still found?", `<p>Because only the order counts: which one is nearer? A small error in each number rarely changes that, and many of the errors cancel out. What you gain is memory. With 1 byte for each number instead of 4, four times as many vectors fit. If two hits are nearly equally far away, they can still change places. So many systems fetch more than they need, for example 100 for the best 10, and compare these 100 again with the exact vectors.</p>`]],
myth:[
["If nothing fits, the search finds nothing", `It returns the k nearest ones, however far away they are. Ask a collection of cake recipes about car tyres, and you get k recipes. If "nothing fits" must be a possible answer, set a limit for the score, or let a model read the hits and reject them.`],
["The vector database understands my texts", `It only compares numbers. What these numbers say about a text comes from the embedding model. If that model doesn't know the words of your subject, even the best database often finds the wrong texts, only faster.`],
["With a recall of 99%, 99% of the answers are right", `It means that the index finds 99% of what an exact search would find. Whether these texts answer the question is another matter, and that depends on the embeddings. So measure twice: the index against an exact search, and the hits against questions whose answers you know. Both numbers are called recall.`],
["The more texts I put in, the better the search", `Only if somebody needs the new ones. Old versions and copies take part in every search too, and each of them can push the right text out of the first k hits. So tidy up before you fill the index, and take out what is no longer true.`]]});
// ==== llm.agents ====
MORE({id:"llm.agents",
wk:{t:"The agent reads 8 pages. Why do you pay for 36?",
h:`<p>An agent has to find the cheapest bike lamp. It has one tool, <code>open_page(shop)</code>, and there are 8 shops. The instructions have 500 tokens, and every page has 2,000. You pay for each token that the model reads. How many tokens is that in the end? (The few words that it writes are left out here.)</p>`,
steps:[
["1. What happens in one round", `<p>Your program sends the instructions to the model. The model answers with a request: <code>open_page(1)</code>. Your program opens the page. Now the model must see it, so your program calls the model again.</p>
<p>This is the part that's easy to miss: <b>between two calls, the model remembers nothing.</b> So every call contains the whole story again: the instructions, and all pages so far. This is the history.</p>`],
["2. The obvious estimate, and what's wrong with it", `<p>8 pages with 2,000 tokens each, plus the instructions: 16,500 tokens. That would be right if every page were read only once.</p>
<p>But page 1 is sent with every later call, 8 times in all. Page 2 is sent 7 times, and so on, down to page 8, which is sent once. Together: 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 36 pages. The instructions go along with all 9 calls. That makes 36 × 2,000 + 9 × 500 = 76,500 tokens.</p>`],
["3. What to carry along: a note, not the page", `<p>When the model has read a page, only one thing on it still matters: the price. So let it write a short note, such as "Shop 3: 19 euros". It can do that in the same answer in which it asks for the next page, so there's no extra call. We allow 20 tokens for each note. From then on, your program sends the note and leaves out the page.</p>
<p>So each page is read once in full, and after that it's only a line in a list.</p>`],
["4. Trace both ways", `<p>The tokens in each call, first with all the pages, then with notes. Call 3 with notes, for example: the instructions (500), the note about shop 1 (20) and page 2 (2,000).</p>
<table class="trace"><tr><th>call</th><th>with pages</th><th>with notes</th></tr>
<tr><td>1</td><td>500</td><td>500</td></tr><tr><td>2</td><td>2,500</td><td>2,500</td></tr><tr><td>3</td><td>4,500</td><td>2,520</td></tr>
<tr><td>4</td><td>6,500</td><td>2,540</td></tr><tr><td>5</td><td>8,500</td><td>2,560</td></tr><tr><td>6</td><td>10,500</td><td>2,580</td></tr>
<tr><td>7</td><td>12,500</td><td>2,600</td></tr><tr><td>8</td><td>14,500</td><td>2,620</td></tr><tr><td>9</td><td>16,500</td><td>2,640</td></tr>
<tr><td>all</td><td>76,500</td><td>21,060</td></tr></table>
<p>In the middle column, every call is bigger than the one before. In the right one, they stay nearly the same from call 2 on. In the end, the notes save more than two thirds.</p>`],
["5. The code", `<pre><code class="py">GOAL, PAGE, NOTE = 500, 2000, 20         # tokens

def tokens_read(shops, keep_pages):
    history, total = [GOAL], 0
    for shop in range(1, shops + 1):
        total += sum(history)            # the model reads it all
        if shop &gt; 1 and not keep_pages:
            history[-1] = NOTE           # the last page shrinks
        history.append(PAGE)             # the tool brings a new one
    return total + sum(history)          # one more call: the answer

tokens_read(8, True), tokens_read(8, False)  # -&gt; (76500, 21060)</code></pre>`],
["6. The cost, and the cases to test", `<p>Try <code>tokens_read(40, True)</code>. With 5 times as many pages, you pay not 5 times as much but about 22 times: 1,660,500 tokens. With notes, it's 116,100. If the rounds double and all pages stay in, the cost goes up about fourfold. That's why an agent that runs in circles gets so expensive, and why it needs a limit on its steps.</p>
<ul><li><b>A new question at the end:</b> "Which of the lamps is waterproof?" The notes don't say. So keep the number of the shop in every note. Then the page can be opened again.</li>
<li><b>A page that doesn't open.</b> The tool has to say so: "Shop 5 doesn't answer." If it returns nothing, the model may invent a price.</li>
<li><b>Prompt caching.</b> Many providers charge less for the beginning of a prompt if it's the same as last time. Then the old pages cost much less, and the notes save less money. But the pages still fill the context window. And only an unchanged beginning gets cheaper: if you change something in the middle, everything after it costs the full price again.</li></ul>`]]},
faq:[
["How does an agent know that it's finished?", `<p>The loop ends when the model gives an answer and asks for no more tools. But that's only the model's opinion. It can stop too early, or say that something is done when it isn't. So let your program check what can be checked: do the tests pass, is the file there, has the order arrived? If not, that goes back to the model as the next message. And for the case that it never stops, there is the step limit.</p>`],
["How do I make sure that an agent doesn't pay twice?", `<p>Not with a sentence in the prompt. Say the refund works, but the reply gets lost on the way. The model sees an error and tries again. So the tool itself must notice it. Give every refund a key, for example the order number, and store the keys that are done. If a key comes a second time, the tool answers "already refunded" and pays nothing. This is called idempotency.</p>`],
["Should I build one agent or several?", `<p>Start with one. With several, each sees only a part, so they have to explain things to each other, and something gets lost on the way. Together they usually also use more tokens. Several are worth it when the parts don't depend on each other, such as five topics to look up at the same time. Or when a part would fill the context: then a sub-agent reads the long texts and hands back only the result.</p>`],
["Why does my agent do the same thing again and again?", `<p>Often because the last result told it nothing new. A search finds nothing, so the most likely next step is the same search again. Read the trace: what did the tool give back? An empty list doesn't show the model what to change. "No city called Pariss. Did you mean Paris?" does. Your program can help too: if the same call comes a third time, it says so and doesn't run it. And if you have shortened the history, the model may not know that it has tried this before.</p>`]],
myth:[
["An agent learns from its mistakes and gets better every day", `The model stays as it is. What it found out today is gone when the conversation ends. It can use it tomorrow only if your program saves notes and puts them into the next prompt.`],
["The more tools an agent has, the more it can do", `Usually the description of every tool is in the prompt of every call, so each one costs tokens. And the more tools look alike, the more often the model takes the wrong one. A few clear tools usually do better than fifty.`],
["An agent is a special, smarter kind of model", `Often it's the very same model as in an ordinary chat. The program around it makes the difference: it offers the tools, does what the model asks for, and calls it again until the job is done. So if an agent fails, look at the tools and the loop as well, not only at the model.`]]});
// ==== llm.hallucination ====
MORE({id:"llm.hallucination",
wk:{t:"Guess, or say \"I don't know\"? The points decide",
h:`<p>You are in a quiz with 8 questions. For each one, you feel how sure you are of your answer: 95%, 90%, 80%, 60%, 50%, 40%, 30% and 20%. (80% sure means: out of ten such answers, eight are right.) A right answer gives 1 point. "I don't know" gives 0. Which questions do you answer? It depends on one more rule: what a wrong answer costs.</p>`,
steps:[
["1. The obvious way: always answer", `<p>Say that a wrong answer costs nothing. Then there's no reason to pass. Even the last question, with only 20%, brings you 0.2 points on average, and "I don't know" brings 0. So you answer all eight. On average, 0.95 + 0.9 + 0.8 + 0.6 + 0.5 + 0.4 + 0.3 + 0.2 = 4.65 of them are right.</p>
<p>And 3.35 are wrong. The points don't show that. Many well-known tests for language models count in just this way: only right answers give points. So a model that always guesses looks better than one that admits a gap.</p>`],
["2. What to carry along: what an answer is worth", `<p>In real life, a wrong answer can do harm. Somebody takes the wrong bus, or the wrong medicine. So let it cost points. Then ask before each answer what it's worth on average:</p>
<p><b>how sure × 1 − how unsure × cost</b></p>
<p>Say you are 60% sure. If a mistake costs 1 point, the answer is worth 0.6 − 0.4 × 1 = 0.2. That's more than 0, so answer. If it costs 3 points, it's worth 0.6 − 0.4 × 3 = −0.6. Now "I don't know" is better.</p>`],
["3. Trace it", `<p>What each answer is worth if a mistake costs 0, 1 or 3 points:</p>
<table class="trace"><tr><th>how sure</th><th>costs 0</th><th>costs 1</th><th>costs 3</th></tr>
<tr><td>95%</td><td>0.95</td><td>0.90</td><td>0.80</td></tr><tr><td>90%</td><td>0.90</td><td>0.80</td><td>0.60</td></tr>
<tr><td>80%</td><td>0.80</td><td>0.60</td><td>0.20</td></tr><tr><td>60%</td><td>0.60</td><td>0.20</td><td>−0.60</td></tr>
<tr><td>50%</td><td>0.50</td><td>0.00</td><td>−1.00</td></tr><tr><td>40%</td><td>0.40</td><td>−0.20</td><td>−1.40</td></tr>
<tr><td>30%</td><td>0.30</td><td>−0.40</td><td>−1.80</td></tr><tr><td>20%</td><td>0.20</td><td>−0.60</td><td>−2.20</td></tr></table>
<p>Answer only where the number is above 0. The more a mistake costs, the sooner you stop. You know the same as before. Only the rule has changed.</p>`],
["4. Count the right and the wrong ones", `<table class="trace"><tr><th>a mistake costs</th><th>answered</th><th>right</th><th>wrong</th></tr>
<tr><td>0</td><td>8</td><td>4.65</td><td>3.35</td></tr><tr><td>1</td><td>4</td><td>3.25</td><td>0.75</td></tr><tr><td>3</td><td>3</td><td>2.65</td><td>0.35</td></tr>
<tr><td>3, with a book</td><td>8</td><td>7.40</td><td>0.60</td></tr></table>
<p>With a cost of 3, there are far fewer mistakes, but also fewer right answers. That's the price of "I don't know".</p>
<p>The last row shows what helps more: looking things up. Say that makes you 95% sure in the five questions where you were at 60% or less. Then you can answer all eight again, and only 0.60 are wrong, not 3.35. In a product, the book is the source text that you give to the model: grounding.</p>`],
["5. The code", `<pre><code class="py">SURE = [0.95, 0.9, 0.8, 0.6, 0.5, 0.4, 0.3, 0.2]

def worth(p, cost):                  # of an answer, on average
    return p - (1 - p) * cost

def play(cost):                      # answered, and wrong
    said = [p for p in SURE if worth(p, cost) &gt; 0]
    return len(said), round(sum(1 - p for p in said), 2)

[play(c) for c in (0, 1, 3)]  # -&gt; [(8, 3.35), (4, 0.75), (3, 0.35)]</code></pre>`],
["6. The rule, and the cases to test", `<p>There's a short form: answer only if you are surer than cost / (cost + 1). With a cost of 1, that's more than 50%. With 3, more than 75%. With 9, more than 90%. So first ask what a mistake costs in your product. A bad film tip costs little. A wrong dose costs very much.</p>
<ul><li><b>A model that feels too sure.</b> It says 90%, but only 60% of such answers are right. With a cost of 3, it answers, although it should pass. So first count how often it's right when it says 90%. How well the two match is called calibration.</li>
<li><b>A very high cost.</b> With 99, you'd have to be more than 99% sure. In this quiz, you wouldn't answer anything any more. That makes no mistakes, and it's useless.</li></ul>
<p>So always look at two numbers: how many questions are answered (coverage), and how many of these answers are right (accuracy).</p>`]]},
faq:[
["Can't I just ask the model how sure it is?", `<p>You can, but the number that it writes is text like everything else. Many models are right less often than they say. So test it before you use it: collect all the answers with "90%" and count how many are true. Two other signs often say more. Ask the same question several times: do the answers agree? And is there a source that says the same?</p>`],
["Why doesn't the model notice that it doesn't know something?", `<p>It has no list of the things it knows. It calculates a probability for every possible next token, and some token is always the most likely one. There are signs of doubt inside: the probabilities are often more spread out. But words like "certainly" often have little to do with that. They come from the way people write. Training can teach a model to say "I don't know" more often, but not reliably.</p>`],
["Is every mistake of a model a hallucination?", `<p>Many people use the word for all of them. For the repair, it helps to look at the cause. If the model repeats something that used to be true, it needs fresh sources. If it calculates wrongly, it needs a calculator. If it misreads your text, give it a shorter one, with only the part that matters. And if it fills a gap with an invention, it needs a source, or permission to say "I don't know".</p>`],
["Can a second model check the first one?", `<p>Yes, and it finds a lot, above all if it gets the source and one small question: is this sentence supported by this text? Without a source, it's only a second opinion. If both models have read the same mistake in their training, the second one will probably agree with the first. So check against a source, not against another opinion. And look at some of the answers yourself, to see what the checker misses.</p>`]],
myth:[
["At temperature 0, it no longer makes things up", `Temperature 0 only means that the model takes the most likely token each time. So you get nearly the same answer again and again. If the most likely answer is wrong, it's now wrong nearly every time. A low temperature helps against odd slips, but not against a gap in what the model knows.`],
["Write \"don't hallucinate\" in the prompt, and it stops", `Usually the model doesn't notice when it invents something, so this request has little to hold on to. Say what it should do instead: "Answer only from the text below. If the answer isn't there, write: not found."`],
["The next, bigger model won't do it any more", `Bigger models usually know more and make fewer mistakes with well-known things. But everywhere there are facts that hardly any text mentions. And the better a model writes, the harder it is to notice when it's wrong.`],
["Making things up is always a fault", `When you ask for a story or for ten names for a cat, you want exactly that. It's a fault only where facts are needed. So tell the model which of the two you want: invent something, or stick to the source.`]]});
// ==== llm.gpt ====
MORE({id:"llm.gpt",
wk:{t:"Boom, boom, clap: how far back does the model have to look?",
h:`<p>A drummer plays the same rhythm 100 times in a row: <code>boom boom clap boom boom clap …</code> A small model hears these 300 beats and has to say which beat comes next. What does it need for that?</p>`,
steps:[
["1. The obvious way: look at the last beat", `<p>This is the bigram model from the lesson. For each beat, count what came after it:</p>
<table class="trace"><tr><th>last beat</th><th>next</th><th>count</th><th>chance</th></tr>
<tr><td>boom</td><td>boom</td><td>100</td><td>50%</td></tr><tr><td>boom</td><td>clap</td><td>100</td><td>50%</td></tr><tr><td>clap</td><td>boom</td><td>99</td><td>100%</td></tr></table>
<p>After a clap, the model is sure. After a boom, it can only toss a coin. It can't know if that was the first boom or the second. So it plays something like "boom clap boom boom boom clap": the right sounds, but no rhythm.</p>`],
["2. What to carry along: one more beat", `<p>Now let it look at the last two beats:</p>
<table class="trace"><tr><th>last two</th><th>next</th><th>count</th><th>chance</th></tr>
<tr><td>boom boom</td><td>clap</td><td>100</td><td>100%</td></tr><tr><td>boom clap</td><td>boom</td><td>99</td><td>100%</td></tr><tr><td>clap boom</td><td>boom</td><td>99</td><td>100%</td></tr></table>
<p>There's no doubt left. After "boom boom" comes the clap. After "clap boom", one boom is still missing.</p>`],
["3. One number for each model: the loss", `<p>How do you compare such models? At every beat, ask: which chance did the model give to the beat that really came? Take the logarithm of it (the key <code>ln</code> on a calculator) without the minus sign, and then the average over all beats. This is the cross-entropy loss. Sure and right costs 0. A chance of 50% costs 0.69.</p>
<table class="trace"><tr><th>what the model knows</th><th>loss</th></tr>
<tr><td>nothing yet, it tosses a coin</td><td>0.69</td></tr><tr><td>how often each beat comes</td><td>0.64</td></tr><tr><td>the last beat</td><td>0.46</td></tr><tr><td>the last two beats</td><td>0.00</td></tr></table>
<p>For the bigram model, two of three beats come after a boom, and each of them costs 0.69. The third costs nothing. That makes 0.46 on average.</p>
<p>You build a GPT in the same way: add one part, and look if the loss goes down.</p>`],
["4. Why not count with the last 100 characters?", `<p>Because the table explodes. With 65 different characters, a model that looks at one of them needs 65 rows. For two it's 4,225, for three 274,625, and for ten more than a billion billion. The Shakespeare file has only about 1 million characters. So with ten, nearly all the rows would stay empty, and for a new context the table has no answer.</p>
<p>A GPT has no row for each context. With <b>attention</b>, it picks out the earlier characters that matter. And its vectors look alike for things that are used alike. So it can use what it has learned in places that it has never seen exactly like this. That is what the Transformer blocks add to the bigram model.</p>`],
["5. The code", `<pre><code class="py">from collections import Counter, defaultdict
from math import log

beats = ["boom", "boom", "clap"] * 100

def loss(text, back):                 # back: how many it looks at
    seen = defaultdict(Counter)
    for i in range(back, len(text)):
        seen[tuple(text[i - back:i])][text[i]] += 1
    total = 0
    for nexts in seen.values():
        for n in nexts.values():
            total -= n * log(n / sum(nexts.values()))
    return round(total / (len(text) - back), 2)

[loss(beats, back) for back in (0, 1, 2)]  # -&gt; [0.64, 0.46, 0.0]</code></pre>`],
["6. The cost, and the cases to test", `<p>Counting reads the text once, so the time grows with its length. The table gets one row for each context that really occurs.</p>
<ul><li><b>Another rhythm:</b> boom boom boom clap. Now two beats are not enough: after "boom boom" comes a boom or a clap. With three, the loss is 0 again. What lies further back than the model can look doesn't exist for it. In a GPT, this limit is the block size.</li>
<li><b>A new text.</b> A loss of 0 on the text that it learned from proves little: with a context that is long enough, a table knows every text by heart. So measure on text that it has never read.</li></ul>`]]},
faq:[
["Why single characters, and not words or tokens?", `<p>It keeps the model small. There are only about 65 different characters in the Shakespeare file, and you need no tokenizer that has to be trained first. The price: the text gets long, and the model must first learn how words are spelled. And 256 characters of context are only about 50 words. Large models use tokens instead, so that the same context holds much more text.</p>`],
["My loss is 1.5. Is that good?", `<p>Calculate e to the power of 1.5: about 4.5. The model is as unsure as if it had to choose between 4 or 5 equally likely characters. At the start it was 65. For a tiny model that reads characters, that's fine. But compare a loss only with models that use the same tokens and the same text. A token is usually longer than a character and harder to guess, so its loss is higher, even if the model is better.</p>`],
["May I take random pieces of the text for validation?", `<p>Better not. The training windows start at random places. A piece from the middle would overlap with many of them, so the model has already read it, or most of it. The validation loss would look too good. Cut off the last 10% of the text as one block, and never train on it. For many separate texts, keep whole texts back, and remove copies first.</p>`],
["Why does my GPT write the same line again and again?", `<p>Probably it always takes the most likely character. After "and the", that leads to the same words as last time, and then it's back at "and the": a circle. So let it draw by chance, with the probabilities as weights. A temperature a little below 1 keeps the text tidy, and top-k leaves out the very unlikely characters. If it still repeats itself, it may have trained too little.</p>`],
["What is my own GPT good for afterwards?", `<p>For understanding, not for use. It has learned the sound of one text, but no facts, and it can't answer questions. If you need a model for a task, take a finished one, and fine-tune it if you must. But after this exercise, you know what is behind words like context length, logits, temperature and overfitting. And you'll find faults faster, because you have seen each part alone.</p>`]],
myth:[
["The secret of a big model is in its code", `The basic building plan has been published, and a small version fits into a few hundred lines. The hard parts lie elsewhere: collecting and cleaning a huge amount of text, paying for the computing time, keeping thousands of chips busy at once, and the training that comes after.`],
["A loss that falls very fast is a good sign", `Be careful. Perhaps the mask is missing, and the model can see the character that it has to guess. Then it only copies it, and the loss falls to nearly 0, even on new text. But when it writes, there's nothing to copy yet, and out comes nonsense. With the mask, a tiny GPT that reads Shakespeare character by character gets to about 1.5 on new text, not to 0.`],
["A perfect model would have a loss of 0", `Only if the text can be foreseen completely, like the rhythm in the example. After "I like", many words are possible, and even a perfect model can't know which one comes. So on new text, the loss stops falling somewhere above 0.`],
["Without an expensive graphics card, you can't try it", `For a first try, a normal laptop is enough if you make everything smaller: fewer blocks, shorter vectors, and 64 characters of context instead of 256. After a few minutes, it writes something that looks a little like Shakespeare. With a graphics card, the text gets better, but the code stays the same.`]]});
// ==== llm.training ====
MORE({id:"llm.training",
wk:{t:"How does a model get from more quiz questions to \"Paris\"?",
h:`<p>Take the model from the opening problem. It has only been pretrained, and you ask: "What's the capital of France?" It could go on in many ways. Here are four, with the chance of each:</p>
<ul><li>A: "Paris." 20%</li><li>B: "What's the capital of Italy?" 70%</li><li>C: "What a clever question! It's Paris." 1%</li><li>D: "Lyon." 9%</li></ul>
<p>Then people compare such answers, and a reward model turns this into points: 3 for A, −2 for B, 4 for C and −3 for D. What will the model say after the training?</p>`,
steps:[
["1. The obvious idea: teach it the right answer", `<p>You could show it "The capital of France is Paris" a thousand times more. But look at the list: it knows that already. "Paris" is there, and it's more than twice as likely as "Lyon". It prefers B because in its texts, a quiz question is often followed by the next one.</p>
<p>So it doesn't lack a fact. It lacks the habit of answering.</p>`],
["2. What to carry along: the old chance and the points", `<p>Training with feedback wants two things at once: answers with many points, and a model that stays close to what it was. The best balance between the two can be calculated. Take the old chance of each answer and multiply it by the same factor, once for every point. For every minus point, divide by it instead.</p>
<p>Here the factor is 2. So 3 points make a chance 2 × 2 × 2 = 8 times as big, and −2 points make it 4 times smaller. Then divide by the sum, so that everything together is 100% again.</p>`],
["3. Trace it", `<table class="trace"><tr><th>answer</th><th>old chance × factors</th><th>new chance</th></tr>
<tr><td>A</td><td>20 × 8 = 160</td><td>82%</td></tr><tr><td>B</td><td>70 × 0.25 = 17.5</td><td>9%</td></tr><tr><td>C</td><td>1 × 16 = 16</td><td>8%</td></tr>
<tr><td>D</td><td>9 × 0.125 = 1.125</td><td>1%</td></tr><tr><td>sum</td><td>194.625</td><td>100%</td></tr></table>
<p>"Paris" goes from 20% to 82% (160 / 194.625), and the next quiz question from 70% to 9%. And the model hasn't learned a single new fact. It only says more often what it could say before. That's why so little training at the end changes its behaviour so much.</p>`],
["4. What if a point counts more?", `<p>The factor decides how much one point counts. A factor of 1 means no training at all. Now try bigger ones, with the results rounded:</p>
<table class="trace"><tr><th>factor</th><th>A</th><th>B</th><th>C</th><th>D</th></tr>
<tr><td>1</td><td>20%</td><td>70%</td><td>1%</td><td>9%</td></tr><tr><td>2</td><td>82%</td><td>9%</td><td>8%</td><td>1%</td></tr>
<tr><td>10</td><td>67%</td><td>0%</td><td>33%</td><td>0%</td></tr><tr><td>100</td><td>17%</td><td>0%</td><td>83%</td><td>0%</td></tr></table>
<p>First A wins, and then C takes over. C has one point more, because people liked the compliment a little better. If the points count too much, this small difference decides everything, and the model flatters all the time. That's reward hacking: it has found what brings the most points, not what helps most.</p>
<p>The brake is the KL penalty, the price for moving away from the old model. The higher it is, the smaller the factor.</p>`],
["5. The code", `<pre><code class="py">before = {"A": 20, "B": 70, "C": 1, "D": 9}      # percent
points = {"A": 3, "B": -2, "C": 4, "D": -3}

def after(factor):                 # how much one point counts
    raw = {a: before[a] * factor ** points[a] for a in before}
    total = sum(raw.values())
    return {a: round(100 * raw[a] / total) for a in raw}

[after(f)["A"] for f in (1, 2, 10, 100)]  # -&gt; [20, 82, 67, 17]</code></pre>`],
["6. The limits, and the cases to test", `<ul><li><b>Every answer gets the same points.</b> Then nothing changes, because only the differences count. That's why it's enough to ask people which of two answers is better.</li>
<li><b>The right answer has nearly no chance.</b> Ask for the mayor of a village that is in hardly any text. The right name has a chance of nearly 0, and 8 times nearly 0 is still nearly 0. So knowledge must come from pretraining, or from a source in the prompt.</li>
<li><b>A real model.</b> Nobody can list all possible answers with their chances. So methods like PPO and DPO change the weights in small steps, towards this balance. How close they get depends on the data and the settings.</li></ul>`]]},
faq:[
["SFT shows good answers. Why do you need preferences as well?", `<p>In SFT, the model copies: here is a question, here is a good answer, write like this. With preferences, it learns which of two answers is better. That's easier to get from people, because judging is easier than writing. Nearly everybody can say which of two poems is nicer, but few can write a good one. So first comes SFT, until the answers are usable, and then the preferences for the finer points.</p>`],
["Which one do I download, \"base\" or \"instruct\"?", `<p>"Base" means only pretrained: it continues a text. "Instruct" or "chat" means that it has had the post-training as well: it answers. For a chat or a task, take the second. A base model is for people who want to do the whole post-training themselves, or who really only want to continue texts. If it answers your question with three more questions, it isn't broken.</p>`],
["Why isn't a model trained with the news every day?", `<p>Every training changes the weights, and that can spoil something that worked before. So all the tests would have to run again each time. And a fact that the model has read only once or twice often doesn't stick. It's cheaper and safer to put the news into the prompt, from a search or a database. Then you also see where an answer comes from.</p>`],
["Why is there a reward model? People could give the points themselves.", `<p>There are far too many answers. In this training, the model keeps writing new ones, and each needs its points at once. People can't keep up with that. So they compare a limited number of pairs, and the reward model learns their taste from these. Then it can score any new answer in a moment. The price: it's only a copy of their taste, and no copy is perfect. Where it gives too many points, the model finds that out and does more of it. DPO needs no reward model: it learns from the pairs directly.</p>`],
["Who decides which answer is better?", `<p>Often people who are paid for it and get written rules. They still disagree quite often, because many questions have more than one good answer. So the model learns the taste of these people, and of those who wrote the rules. Part of the judging is done by other models that follow written principles (AI feedback). And where a program can check the result, as with maths or code, nobody has to judge.</p>`]],
myth:[
["Somebody has labelled all that text by hand", `In pretraining, nobody has to: the next token is the right answer, and it's already in the text. People choose the sources, and programs do most of the cleaning. Only after that do people write and judge answers, and that's a tiny part of all the text.`],
["If the weights are public, the model is open source", `You can run it and fine-tune it, as far as the licence allows. But the weights are only the result. Without the training data and the recipe, you can't check what went in, and you can't build it again. Many people therefore say "open weights".`],
["Post-training only teaches the model good manners", `Tone and helpfulness are a big part of it. But a model also practises tasks with a result that a program can check, such as maths or code. What leads to a right result is rewarded, so it gets better at solving them. That's how reasoning models came about.`],
["Ask the model how it was trained, it must know", `It can't look into its own training. It repeats what its texts and instructions say about it, and fills the gaps with something likely. The documentation of the provider is the better source.`]]});
// ==== llm.finetune ====
MORE({id:"llm.finetune",
wk:{t:"A new habit for a finished model, without touching it",
h:`<p>A shop lets a finished model answer its messages. Here is one small table from inside it, a <b>weight matrix</b>. It turns two signs in a message into two scores for the reply: how much it says sorry, and how much it jokes.</p>
<table class="trace"><tr><th></th><th>angry</th><th>thanks</th></tr><tr><td>sorry</td><td>1</td><td>0</td></tr><tr><td>jokes</td><td>1</td><td>2</td></tr></table>
<p>So an angry message gets 1 for sorry and 1 for jokes. The shop wants a new habit: <b>an angry customer gets 3 for sorry, and 0 for jokes.</b> Everything else should stay as it is. (The numbers are invented.)</p>`,
steps:[
["1. The obvious way: change the table", `<p>In this small table you could write the 3 and the 0 by hand. But a real model has billions of such numbers, and nobody knows which of them make up a habit. So it has to find the changes itself, by practising with examples.</p>
<p>If every number may change, that's <b>full fine-tuning</b>. It takes several times the memory of the model, because the training also has to remember for each number where it should go and how it moved before. And for each new habit you store one more copy of the whole model.</p>`],
["2. What to carry along: when, and what", `<p>Leave the table as it is: it's <b>frozen</b>. Put two thin strips next to it. The strip <b>when</b> has one number for each sign in the message. The strip <b>what</b> has one number for each score of the reply.</p>
<p>Together they add something to every field of the table: the number from <b>what</b> times the number from <b>when</b>. So one pair of strips is one rule: <i>when</i> this comes in, change <i>what</i> goes out. These are the two small matrices of <b>LoRA</b>.</p>
<p>At the start, <b>what</b> is 0 and 0, so nothing changes yet. <b>When</b> starts with small random numbers. Take 1 and 1 here, so that you can follow the sums.</p>
<p>Now practise: show an example, compare the reply with the one you want, and move the strips a little, so that the difference gets smaller. In each round, a strip moves by a quarter of this: <b>what is missing, times the other strip.</b></p>`],
["3. Trace it", `<p>There is one example: an angry message, and the reply should get 3 and 0.</p>
<ul><li><b>Round 1.</b> The strips add nothing yet, so the reply gets 1 and 1. Sorry lacks 2. Jokes has 1 too many, so there it's −1. Multiply both by the 1 for angry in <b>when</b>, and take a quarter: <b>what</b> moves to 0.5 and −0.25. <b>When</b> stays as it is, because <b>what</b> was still 0.</li>
<li><b>Round 2.</b> The reply gets 1.5 and 0.75, so 1.5 and −0.75 are missing. Now <b>when</b> moves too: 1.5 × 0.5 plus −0.75 × −0.25 is 0.94, and a quarter of that is 0.23. So the number for angry goes from 1 to 1.23.</li></ul>
<p>Each line shows both strips after a round, and line 0 is the start. Sorry and jokes are the strip <b>what</b>, angry and thanks are the strip <b>when</b>:</p>
<table class="trace"><tr><th>no.</th><th>sorry</th><th>jokes</th><th>angry</th><th>thanks</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>1</td><td>0.5</td><td>−0.25</td><td>1</td><td>1</td></tr>
<tr><td>2</td><td>0.88</td><td>−0.44</td><td>1.23</td><td>1</td></tr>
<tr><td>3</td><td>1.16</td><td>−0.58</td><td>1.49</td><td>1</td></tr>
<tr><td>4</td><td>1.26</td><td>−0.63</td><td>1.59</td><td>1</td></tr></table>
<p>After four rounds, an angry message gets 1 + 1.26 × 1.59 = 3 for sorry, and 1 − 0.63 × 1.59 = 0 for jokes (rounded). There is the new habit.</p>
<p>But look at the last column. It never moved. No example said thanks, so nothing told this number what it should be.</p>`],
["4. Then a happy customer writes", `<p>"Thank you, it fits!" The sign is now thanks, and the table still says: 0 for sorry, 2 for jokes. But the strips have their say too, because <b>when</b> has a 1 for thanks. They add 1.26 to sorry and take 0.63 away from the jokes.</p>
<p>So a happy customer gets an apology. Nobody has touched the old table, and still the model behaves differently in a case that was never practised. This is <b>catastrophic forgetting</b> on a small scale: you test the new habit, it works, and you don't notice what got worse next to it.</p>`],
["5. Show it what should stay the same", `<p>So in each round, practise a second example: a thank-you, with the reply of the old model, 0 and 2. Start again from the beginning, and look at every second round:</p>
<table class="trace"><tr><th>no.</th><th>sorry</th><th>jokes</th><th>angry</th><th>thanks</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>2</td><td>0.62</td><td>−0.31</td><td>1.19</td><td>0.75</td></tr>
<tr><td>4</td><td>1.06</td><td>−0.53</td><td>1.64</td><td>0.31</td></tr>
<tr><td>6</td><td>1.14</td><td>−0.57</td><td>1.74</td><td>0.1</td></tr>
<tr><td>8</td><td>1.14</td><td>−0.57</td><td>1.75</td><td>0.04</td></tr>
<tr><td>10</td><td>1.15</td><td>−0.57</td><td>1.75</td><td>0.01</td></tr></table>
<p>Now the number for thanks sinks towards 0. The rule also learns when to keep quiet. After ten rounds an angry message gets 3 and 0, and a thank-you gets 0 and 2 as before (rounded).</p>`],
["6. The code", `<pre><code class="py">TABLE = [[1, 0],   # sorry: for angry, for thanks
         [1, 2]]   # jokes: for angry, for thanks

def reply(signs, what, when):
    match = sum(w * s for w, s in zip(when, signs))
    return [sum(t * s for t, s in zip(row, signs)) + w * match
            for row, w in zip(TABLE, what)]

def practise(examples, rounds=20, speed=0.25):
    what, when = [0, 0], [1, 1]
    for _ in range(rounds):
        for signs, wanted in examples:
            match = sum(w * s for w, s in zip(when, signs))
            now = reply(signs, what, when)
            miss = [a - b for a, b in zip(wanted, now)]
            pull = sum(w * m for w, m in zip(what, miss))
            what = [w + speed * m * match for w, m in zip(what, miss)]
            when = [w + speed * s * pull for w, s in zip(when, signs)]
    return what, when

angry, thanks = [1, 0], [0, 1]
new, old = [(angry, [3, 0])], [(thanks, [0, 2])]

def thank_you(examples):
    return [round(p, 1) for p in reply(thanks, *practise(examples))]

thank_you(new), thank_you(new + old)  # -&gt; ([1.3, 1.4], [0.0, 2.0])</code></pre>
<p><code>match</code> says how well the message fits the strip <b>when</b>, and <code>miss</code> what the reply still lacks. These two move <b>what</b>. <code>pull</code> says whether more of this rule would help here (above 0) or less of it (below 0). It moves <b>when</b>, but only for the signs that are in the message.</p>
<p>The last line shows the reply to a thank-you: with the new example alone, and with the old one next to it.</p>`],
["7. Cost, and the cases to test", `<p>A pair of strips has one number for each row and one for each column. Here that's 4, as many as in the table, so nothing is saved. With 4,096 rows and 4,096 columns it's 8,192 numbers in place of 16.8 million.</p>
<ul><li><b>Take the strips off.</b> The old replies must come back exactly. That's why one model can have many adapters.</li>
<li><b>Start both strips at 0.</b> Then nothing ever moves. Each strip is corrected with the help of the other one, and times 0 is 0. So only one of them may start at 0.</li>
<li><b>Two habits at once.</b> Angry should get 3 and 0, and a thank-you 0 and 3. One pair can't do both. Even after 1,000 rounds it gives 2.9 and −0.2 for angry, and −0.4 and 2.3 for thanks. It has only one <b>what</b>, and can only make it stronger or weaker, or turn it round. With a second pair, which starts from other random numbers, both are right. The number of pairs is the <b>rank</b>.</li></ul>`]]},
faq:[
["How do I find out whether I have enough examples?", `<p>Train three times: with a quarter of them, with half, and with all. Test each result on the same examples, which none of the three has seen. If the score still climbs from half to all, more examples will probably help. If it hardly moves, more of the same won't do much. Then read the wrong answers. Often one kind of request is missing, or two people have solved the same case in two different ways.</p>`],
["What do rank and alpha do, and which one do I set first?", `<p>The rank is the number of strip pairs from the worked example: how many separate rules the adapter can learn for each table it's added to. For a tone or a format, a small rank is often enough. Alpha is like a volume knob. What the adapter says is multiplied by alpha / rank before it's added, so with alpha 16 and rank 8 it counts double. Choose the rank first. Many people then leave alpha alone and only try different learning rates, because with the usual optimiser both do nearly the same.</p>`],
["How many times should the model go through my examples?", `<p>Often only a few times. In the worked example, a round was only one or two small corrections. With a thousand examples, one round makes far more. Put some examples aside before you start, and test the model on them after each round. If it gets better there, go on. If it gets worse there, but still better with the practised ones, it has begun to learn those by heart (<b>overfitting</b>). Then stop, and take the version from before. For the final test you need other examples again, because these have already helped you to choose.</p>`],
["The new model was good in my test and is bad in the app. Why?", `<p>First check whether both get the same text. Print the complete input in both places: the system prompt, the order of the parts, the special tokens between the messages, even the blank lines. The model has practised with one format, and a different one can throw it off. If the inputs match, look at the requests. Real customers probably ask for something that your examples don't cover.</p>`],
["When does a shorter prompt pay for the fine-tuning?", `<p>Divide what it costs once by what you save with each call. Say that it saves 3,000 tokens per call, and a million tokens cost $1, before and after (example prices). Then a call gets 0.3 cents cheaper. If the examples, the training and the tests cost $3,000, you need a million calls to get that back. It takes longer if your own model costs more per token, or if prompt caching already makes the long prompt cheap. And when you change to a newer model, you have to train and test again.</p>`]],
myth:[
["With LoRA a model can't forget anything, because its weights are frozen", `The old weights are still there. But while the adapter is on, every answer goes through it, so it can also spoil answers that it wasn't made for. LoRA often forgets less than full fine-tuning, but it can forget. So test the old abilities too.`],
["The more facts there are in the examples, the more the model knows", `Say that an answer names a delivery date that isn't in the question. From many such examples the model can learn something else: to name dates that it can't know. So put every fact that the answer needs into the input of the example.`],
["QLoRA gives me a small and fast model", `QLoRA saves memory <b>during the training</b>: the frozen part is stored in 4 bits. What comes out is an adapter, as with LoRA. How many bits the model has later, when people use it, is a second decision, and it needs its own test.`],
["What was in the training examples can't come out again", `A model can repeat pieces of its examples word for word, above all those that came up often. And you can't just delete one of them later: to be sure, you have to train again without it. So take out names and passwords before the training.`]]});
// ==== llm.inference ====
MORE({id:"llm.inference",
wk:{t:"Six questions, three seats: when does everybody have an answer?",
h:`<p>Six people write to a chatbot at the same moment: A, B, C, D, E and F. The GPU has three <b>seats</b>. In one step it goes through the whole model once, and writes one token for each answer that has a seat. The answers will be this long:</p>
<table class="trace"><tr><th>answer</th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th><th>F</th></tr><tr><td>tokens</td><td>8</td><td>2</td><td>3</td><td>2</td><td>4</td><td>3</td></tr></table>
<p>The server doesn't know these numbers. It only notices that an answer is finished when its last token comes. How many steps does it take until everybody is served? And how long does D wait for the first token?</p>`,
steps:[
["1. The obvious way: groups of three", `<p>Take A, B and C. When all three are finished, take D, E and F. This is called <b>static batching</b>.</p>
<table class="trace"><tr><th>group</th><th>steps</th><th>tokens</th><th>empty</th></tr>
<tr><td>A B C</td><td>8</td><td>13</td><td>11</td></tr>
<tr><td>D E F</td><td>4</td><td>9</td><td>3</td></tr></table>
<p>B is finished after 2 steps. But its seat stays empty until A is finished too, and that takes 6 more steps. Together the groups need 12 steps. With 3 seats that makes 36 places, and 14 of them stay empty. D gets its first token in step 9.</p>
<p>And an empty seat is expensive. A step takes nearly as long with one answer as with three, because the GPU has to fetch all the weights anyway.</p>`],
["2. What to carry along: who is finished?", `<p>Don't ask "is the group finished?" After <b>every step</b>, ask "is somebody finished?" If so, a seat is free, and the next one in the queue can take it at once.</p>
<p>So you carry two things along: who has which seat, and who is still in the queue. This is <b>continuous batching</b>.</p>`],
["3. Trace it", `<p>The columns 1 to 3 are the seats. The last column shows who is still waiting:</p>
<table class="trace"><tr><th>step</th><th>1</th><th>2</th><th>3</th><th>queue</th></tr>
<tr><td>1</td><td>A</td><td>B</td><td>C</td><td>D E F</td></tr>
<tr><td>2</td><td>A</td><td>B</td><td>C</td><td>D E F</td></tr>
<tr><td>3</td><td>A</td><td>D</td><td>C</td><td>E F</td></tr>
<tr><td>4</td><td>A</td><td>D</td><td>E</td><td>F</td></tr>
<tr><td>5</td><td>A</td><td>F</td><td>E</td><td>-</td></tr>
<tr><td>6</td><td>A</td><td>F</td><td>E</td><td>-</td></tr>
<tr><td>7</td><td>A</td><td>F</td><td>E</td><td>-</td></tr>
<tr><td>8</td><td>A</td><td>-</td><td>-</td><td>-</td></tr></table>
<p>Now it takes 8 steps and not 12. Only 2 of 24 places stay empty. And D gets its first token in step 3, not in step 9.</p>
<p>Look at A: it still needs 8 steps. No answer is written faster than before. What saves the time is that a free seat doesn't stay empty.</p>`],
["4. The code", `<pre><code class="py">def in_groups(lengths, seats):
    steps, first = 0, []
    for i in range(0, len(lengths), seats):
        group = lengths[i:i + seats]
        first += [steps + 1] * len(group)
        steps += max(group)
    return steps, first

def continuous(lengths, seats):
    queue, busy = list(lengths), []
    steps, first = 0, []
    while queue or busy:
        while queue and len(busy) &lt; seats:
            busy.append(queue.pop(0))
            first.append(steps + 1)
        steps += 1
        busy = [left - 1 for left in busy if left &gt; 1]
    return steps, first

answers = [8, 2, 3, 2, 4, 3]
assert in_groups(answers, 3) == (12, [1, 1, 1, 9, 9, 9])
continuous(answers, 3)  # -&gt; (8, [1, 1, 1, 3, 4, 5])</code></pre>
<p>Both return the number of steps, and for each answer the step in which its first token comes. <code>max(group)</code> is the whole problem of the first way: the longest answer decides for everybody.</p>`],
["5. From steps to seconds", `<p>Real answers are often a hundred times longer. So let A write 800 tokens, B 200, and so on, and let one step take 20 ms (an example value). Then D waits 16 seconds for the first word in the first way, and 4 seconds in the second. It's the same GPU and the same model.</p>
<p>That's one of the things the colleague did in the story at the start of this lesson. The GPU was busy all the time, but many of its seats were empty.</p>`],
["6. Then why not 300 seats?", `<p>Because every answer needs room. The GPU keeps notes about the text so far, the <b>KV cache</b>, and with every token they get longer. When the memory is full, nobody else can sit down, however fast the GPU is.</p>
<p>A simple server reserves enough room at each seat for the longest answer that is allowed. Most of it is never used. <b>PagedAttention</b> hands out the memory in small pages, and only when they are needed, so more seats fit in. If the pages run out all the same, the server can stop one answer and continue it later.</p>`],
["7. Cost, and the cases to test", `<p>Both ways write the same 22 tokens. What changes is how many steps they need for that.</p>
<ul><li><b>All answers have the same length.</b> Then nobody finishes early, and both ways take equally long. For six answers with 4 tokens each, that's 8 steps.</li>
<li><b>One seat.</b> Both ways take 22 steps, one for each token.</li>
<li><b>Somebody comes with a long prompt.</b> The GPU has to read it first (prefill), and this example leaves that out. While it reads, the others wait for their next token. So many servers cut a long prompt into pieces, and read one piece per step.</li></ul>`]]},
faq:[
["My GPU shows 100%. Is it working at full power?", `<p>Not necessarily. This number, for example in <code>nvidia-smi</code>, says how much of the time <b>something</b> was running on the GPU. It doesn't say how much of the GPU was used. A single user can bring it to 100%, although there's room for many more. So look at the tokens per second for all users together, while you slowly add requests. As long as this number grows, the GPU wasn't full.</p>`],
["KV cache, prompt cache, answer cache: what is the difference?", `<p>The <b>KV cache</b> holds the model's notes about the text so far, while one answer is being written. A <b>prompt cache</b> keeps such notes for longer, so that the next request with the same beginning can use them. The answer is still written anew. An <b>answer cache</b> keeps the finished text. If the same question comes again, the model isn't asked at all. That's the cheapest way, but only where the same answer is right for everybody.</p>`],
["Why can the model read my prompt at once, but not write the answer at once?", `<p>All the words of the prompt are there already. So the model can work on them side by side, and fetches its weights once for many tokens. With the answer, each word depends on the one before. The second can't begin until the first is chosen, so normally every token needs its own pass. That's why 1,000 tokens are usually read much faster than they are written.</p>`],
["How can checking five guessed tokens be faster than writing them?", `<p>The guesses of the small model are there already. So the big model can check them side by side, like a prompt: one pass and not five. At the first wrong guess it puts its own token, and the guesses after that are thrown away. So a bad guess costs time, but it doesn't make the answer worse. When the GPU is already full of requests, there is less to gain, because the checking then takes computing power away from the others.</p>`],
["How can a model still be good when its numbers have only 4 bits?", `<p>Each weight is rounded a little, up or down. In a layer, thousands of weights work together, and many of these small errors cancel out. Good methods also choose the steps of the rounding anew for each small group of weights. Still, something gets lost. Hard tasks such as maths can suffer more than an easy chat, and so can languages that aren't written in Latin letters, such as Japanese. So test your own tasks before and after.</p>`]],
myth:[
["With twice as many GPUs, every answer is written twice as fast", `A second copy of the model serves twice as many people, so the queue gets shorter. But a single answer is written about as slowly as before. That only changes if the GPUs share the work on each token, and then part of the time goes into exchanging results.`],
["Streaming makes the model faster", `The last word comes at the same moment as before. But you can start reading after the first one, so the wait feels much shorter. If a program needs the whole answer, for example as JSON, streaming usually brings nothing.`],
["At temperature 0, the same question always gets the same answer", `Usually, but it isn't guaranteed. The server works on your request together with others, and in a group of another size the sums can be rounded a little differently. If two tokens are almost equally likely, that can decide which one wins. From there on, the text goes another way.`],
["A long prompt costs time only until the first word", `Its notes stay in the KV cache until the answer is finished. They take up room that others could use. And the model usually looks at all of them for every new token, so with a very long prompt the writing gets slower too.`]]});
