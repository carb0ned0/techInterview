// ==== llm.intro ====
MORE({id:"llm.intro",
wk:{t:"Five people ask the same question. How many get a wrong answer?",
h:`<p>A model has to go on with <code>The capital of Australia is</code>. For the next token it gives these chances: Canberra 60%, Sydney 30%, Brisbane 8%, Perth 2%. The right answer is Canberra. How does one of the four get onto the screen?</p>
<p>The numbers are made up. A real model shares its chances among many thousands of tokens, and a long name can be more than one token.</p>`,
steps:[
["1. The obvious way: take the best one", `<p>Canberra has the highest chance, so write Canberra. This rule is called <b>greedy</b>, and for this question it is a good one.</p>
<p>Now ask for a name for your hamster. With the greedy rule, the same question gets the same name nearly every time. So a chatbot usually <b>draws</b>: a token with a chance of 30% should come up about 30 times in 100.</p>`],
["2. How to draw when the chances differ", `<p>Think of a line that is 100 long. Each token gets a piece as long as its chance: Canberra from 0 to 60, Sydney from 60 to 90, Brisbane from 90 to 98, Perth from 98 to 100.</p>
<p>The computer now picks a random point on the line. A piece that is twice as long is hit twice as often. To find the piece, walk along the line and carry one number: <b>where the current piece ends</b>. The first end that lies beyond the point gives you the token.</p>`],
["3. Trace five draws", `<p>Five people ask, so the computer picks five random points.</p>
<table class="trace"><tr><th>point</th><th>piece</th><th>answer</th></tr>
<tr><td>31</td><td>0 to 60</td><td>Canberra</td></tr><tr><td>72</td><td>60 to 90</td><td>Sydney</td></tr>
<tr><td>5</td><td>0 to 60</td><td>Canberra</td></tr><tr><td>93</td><td>90 to 98</td><td>Brisbane</td></tr>
<tr><td>47</td><td>0 to 60</td><td>Canberra</td></tr></table>
<p>Two of the five read something false, in a perfect sentence. The model did give Canberra the best chance, but a reader doesn't see the chances.</p>`],
["4. Turn the temperature down", `<p>The temperature changes the chances before the draw. At 0.5, every chance is multiplied by itself. Then the results are scaled so that they add up to 100 again: divide each one by the sum and multiply by 100.</p>
<table class="trace"><tr><th>token</th><th>chance</th><th>squared</th><th>new</th></tr>
<tr><td>Canberra</td><td>60</td><td>3600</td><td>78.8</td></tr><tr><td>Sydney</td><td>30</td><td>900</td><td>19.7</td></tr>
<tr><td>Brisbane</td><td>8</td><td>64</td><td>1.4</td></tr><tr><td>Perth</td><td>2</td><td>4</td><td>0.1</td></tr>
<tr><td>sum</td><td>100</td><td>4568</td><td>100</td></tr></table>
<p>Canberra was 2 times as likely as Sydney, and now it is 4 times as likely. Its piece ends at 78.8, and Sydney's ends at 98.5. Take the same five points again: four times Canberra, and Sydney only for 93.</p>
<p>In general, a temperature T raises each chance to the power of 1/T. Above 1 the chances move closer together: at 2, Canberra falls to 44%. Libraries do the same thing one step earlier: they divide the raw scores (logits) by T.</p>`],
["5. The code", `<pre><code class="py">def draw(chances, temperature, point):
    power = {k: c ** (1 / temperature) for k, c in chances.items()}
    total, end = sum(power.values()), 0
    for token, p in power.items():
        end += 100 * p / total
        if point &lt; end:
            break
    return token

chances = {"Canberra": 60, "Sydney": 30, "Brisbane": 8, "Perth": 2}
[draw(chances, t, 72) for t in (1, 0.5)]  # -&gt; ['Sydney', 'Canberra']</code></pre>
<p>A real program takes the point from <code>100 * random.random()</code>. Here it is passed in, so that you can test the function.</p>`],
["6. What happens next, and the cases to test", `<p>The token joins the text, and the loop starts again. If it was Sydney, the model now goes on from <code>The capital of Australia is Sydney</code>, perhaps with a reason that sounds good. So one bad draw can spoil the rest. In the plain loop every token costs one run of the model, whatever the temperature.</p>
<ul><li><b>Temperature 0.</b> 1 / 0 fails. Programs treat 0 as a special case: take the highest chance.</li>
<li><b>A wrong favourite.</b> Swap the chances of Canberra and Sydney. At 0.5, about 79 of 100 answers now say Sydney. A low temperature helps the favourite, and the favourite can be wrong.</li>
<li><b>Rounding.</b> If the last piece ends at 99.9999999, a point beyond that end belongs to nobody. The code then returns the last token, and doesn't crash.</li></ul>`]]},
faq:[
["Is a chatbot the same thing as an LLM?", `<p>No. The LLM is the part that continues a text. The chatbot is the program around it: it adds instructions that you don't see, sends the conversation along, and may search the web or block a request. That is why two chatbots built on the same model can behave quite differently. In an interview, say which of the two you mean.</p>`],
["Does it learn from what I type?", `<p>Not while you chat. Training sets the numbers inside the model, and while it answers, they stay as they are. It knows what you wrote before because the conversation so far is handed to it again with every new message. In a new chat that is gone, unless the app keeps notes about you. Whether a company uses chats to train a later model is a different question: read the settings and the terms.</p>`],
["If it only learned to continue text, how can it solve a new problem?", `<p>Because continuing a text well takes more than knowing common words. After "17 + 25 =" only one number fits, and at the end of a detective story only one name. To get better at such places, the network has to learn something like a rule, and a rule also works for texts it has never seen. How far that goes differs from task to task, so test it with your own examples.</p>`],
["Can I set the temperature of every model?", `<p>No. Many models let you set it, but a number of newer ones refuse it or accept only the standard value, above all models that think before they answer. Look it up for the model you use. Where you can't set it, you can still ask for what you want in the prompt, for example for five different suggestions at once.</p>`],
["When is an LLM the wrong tool?", `<p>When there is an exact rule. Adding up a bill, checking a password or sorting a list is a job for normal code: once the code is correct, it is right every time, and it is faster and cheaper. An LLM is worth its price where the input is free text or the task is hard to write down as rules, and where somebody or something can check the result. Often the two work together: the model reads the letter, and code does the sum.</p>`]],
myth:[
["The model holds a copy of everything it has read", `It holds numbers, not texts, and far too few of them to keep every text word for word. So most of what it read can't be got back. The main exception is passages that turned up very often: it can recite some of those exactly.`],
["A program that writes one token at a time can't plan ahead", `It writes one token at a time, but each choice can depend on where the text is going. Researchers who looked inside a model saw it settle on a rhyme word before it wrote the line that leads up to it.`],
["If I ask why it said something, it tells me what happened inside", `The explanation is new text, made in the same way as the answer: a reason that sounds right. It can help you to find a mistake, but it is no record of the calculation. Check the answer itself.`],
["It knows everything that was online before its cutoff date", `It knows best what many texts repeat. A fact from one small page may have left no trace. The last months before the cutoff are often thin too, because people go on writing about an event for years.`]]});
// ==== llm.tokens ====
MORE({id:"llm.tokens",
wk:{t:"What does a chat with ten questions really cost?",
h:`<p>A chatbot has a system prompt of 400 tokens. Every question has 50 tokens, and every answer has 250. Somebody asks ten questions in one chat. How many tokens does the model read and write in all?</p>`,
steps:[
["1. The obvious way: add up the messages", `<p>Ten questions and ten answers are 10 · (50 + 250) = 3,000 tokens. With the system prompt that makes 3,400.</p>
<p>That is how long the chat is at the end, and it looks like the cost. But the real number is six times as high.</p>`],
["2. What goes along with every question", `<p>Between two requests the model remembers nothing. So with each new question it has to read everything again: the system prompt, all the earlier questions and answers, and at the end the new question. Normally you pay for all of it, each time.</p>
<p>So carry one number along: <b>how many tokens the older messages have by now</b>. It grows by 300 with every round.</p>`],
["3. Trace the first five requests", `<table class="trace"><tr><th>request</th><th>older</th><th>sent</th><th>answer</th></tr>
<tr><td>1</td><td>0</td><td>450</td><td>250</td></tr><tr><td>2</td><td>300</td><td>750</td><td>250</td></tr>
<tr><td>3</td><td>600</td><td>1,050</td><td>250</td></tr><tr><td>4</td><td>900</td><td>1,350</td><td>250</td></tr>
<tr><td>5</td><td>1,200</td><td>1,650</td><td>250</td></tr><tr><td>sum</td><td>3,000</td><td>5,250</td><td>1,250</td></tr></table>
<p>"Sent" is 400 for the system prompt, plus the older messages, plus 50 for the new question. Of the 5,250 tokens sent, only 650 are new: the system prompt once, and five questions. The model has read or written all the others before.</p>`],
["4. Why it grows so fast", `<table class="trace"><tr><th>asked</th><th>guess</th><th>true</th><th>times</th></tr>
<tr><td>5</td><td>1,900</td><td>6,500</td><td>3.4</td></tr><tr><td>10</td><td>3,400</td><td>20,500</td><td>6.0</td></tr>
<tr><td>20</td><td>6,400</td><td>71,000</td><td>11.1</td></tr><tr><td>40</td><td>12,400</td><td>262,000</td><td>21.1</td></tr></table>
<p>"Guess" is the way of step 1, "true" is everything that was sent and answered. With twice as many questions you need three to four times as many tokens.</p>
<p>The reason: question n brings n − 1 older rounds along, and 0 + 1 + 2 + … + (n − 1) is n(n − 1)/2. So the tokens of a chat grow with the <b>square</b> of its length: O(n²).</p>`],
["5. The code", `<pre><code class="py">def chat_tokens(questions, keep=None):
    system, question, answer = 400, 50, 250
    sent = 0
    for older in range(questions):     # rounds before this question
        if keep is not None:
            older = min(older, keep)
        sent += system + older * (question + answer) + question
    return sent, questions * answer

chat_tokens(10)  # -&gt; (18000, 2500)</code></pre>
<p>18,000 sent and 2,500 answered make 20,500. With <code>keep=4</code>, only the last four rounds go along.</p>`],
["6. What helps, and what you give up", `<ul><li><b>A new chat for a new topic.</b> The old rounds are gone, and so are their costs. You only have to say again what is still important.</li>
<li><b>Only the last rounds.</b> With <code>keep=4</code>, forty questions send 63,000 tokens and not 252,000: a quarter. But the model no longer knows what you said at the start. A short summary of the older part softens that.</li>
<li><b>Prompt caching.</b> Each request begins with the same text as the one before. Many providers can keep the work they did for it, and charge much less for this part. The old rounds still take up room in the context window, though. And the text must be the same from the start, token by token. So it doesn't go well with <code>keep=4</code>: there the oldest round drops out each time, and only the system prompt stays the same.</li></ul>`],
["7. Money, limits and the cases to test", `<p>Say a million tokens cost 3 dollars when you send them and 15 when the model writes them. Then ten questions cost about 9 cents, and forty cost about 91: four times the questions, about ten times the price.</p>
<p>There is a hard limit as well. If the context window holds 8,000 tokens, this chat is full after 25 questions. Request 26 would need 8,200 with its answer, so the app has to leave something out.</p>
<p>Test 0 questions (nothing is sent), 1 question (450, no older rounds) and <code>keep=0</code> (every request costs as much as the first).</p>`]]},
faq:[
["Why does the same text have a different number of tokens in another model?", `<p>A model comes with a fixed list of tokens, learned from many texts. Another model can have another list, and even a new version of the same model can bring a new one. A page with 1,000 tokens in one model may have 1,300 in the next. So count with the tokenizer of the model you use. And before you compare two prices per million tokens, count your own texts with both: the lower price can still give the higher bill.</p>`],
["Is \"dog\" always the same token?", `<p>No. In many tokenizers a space belongs to the word that follows it. Then "dog" at the very start of a text, " dog" in the middle and "Dog" with a capital letter are three different tokens. The model has learned from many texts that they belong together. But it shows why a small change in the text can change the number of tokens.</p>`],
["Why do output tokens cost more than input tokens?", `<p>The model can read all the input tokens together, in one go. It has to write the output one token after another, and normally each one needs its own run of the model. So the same number of tokens keeps the machines busy for longer, and most providers charge several times as much. That is why "answer in three sentences" often saves more than a shorter question.</p>`],
["The answer was short. Why was it so expensive?", `<p>Maybe the model was thinking. Models that think before they answer write their thoughts as tokens too. These usually count as output, even if you see only a summary or nothing. Or the input was long: the system prompt, files and old messages count as well. The usage numbers that come back with each answer show you which it was.</p>`],
["Do pictures have tokens, too?", `<p>In most models that can see, yes. The picture is cut into small squares, and these become vectors that take the place of tokens. So a picture takes up part of the context window and costs money, like text. A larger picture usually needs more. If you make it smaller before you send it, you can save tokens. But the details that you need must stay visible.</p>`]],
myth:[
["Tokens with numbers close together mean similar things", `The number is only a place in the list, like the number of a locker. What is in locker 500 tells you nothing about locker 501. The meaning comes one step later, when each number is swapped for a vector that was learned in training.`],
["Abbreviations save tokens", `A common word is often a single token, but a rare abbreviation is cut into several. So "pls rspnd" can cost more than "please respond", and it is harder to understand. Shorten what you say, not the words.`],
["A model can't know how a word is spelled", `It doesn't see the letters, but it has read many texts that spell words out. So it knows many spellings by heart. It is often right with common words, and it slips more easily with rare ones. If it must be right, let it use code.`],
["If it fits into the context window, sending everything does no harm", `You pay for every token in every request, and the answer starts later. And the more text there is, the more easily the model overlooks a detail in it. Send what the task needs.`]]});
// ==== llm.embeddings ====
MORE({id:"llm.embeddings",
wk:{t:"Which saved answer fits, and when is \"I don't know\" better?",
h:`<p>The website of a swimming pool has four saved answers: Hours, Prices, Lessons and Lost keys. A visitor types: "How much is it for two kids?" Which answer should the page show? The next visitor asks: "Is the water salty?" Nobody has prepared an answer for that.</p>
<p>A model has turned every text into a vector. These have only three numbers each, made up so that you can check every step by hand:</p>
<ul><li>Hours <code>[4, 0, -3]</code></li><li>Prices <code>[3, 4, 0]</code></li><li>Lessons <code>[0, 8, 6]</code></li><li>Lost keys <code>[0, -3, 4]</code></li><li>The question about two kids <code>[2, 2, 1]</code></li></ul>`,
steps:[
["1. The obvious way: count the shared words", `<p>"How much is it for two kids?" has no word in common with the title "Prices", and none with the other three titles. So all four get 0 points.</p>
<p>You could write a list of words for each answer: much, cost, cheap, kids. But people keep finding new ways to ask, so the lists keep growing. The vectors already hold what the texts are about. Compare those.</p>`],
["2. What to compare: the direction", `<p>Vectors of similar texts point in a similar direction. The <b>cosine</b> measures that: 1 is the same direction, 0 is a right angle, −1 is the opposite direction. Here it is for the question and Prices:</p>
<ul><li>Multiply number by number and add up: 2·3 + 2·4 + 1·0 = 14. This is the dot product.</li>
<li>The length of a vector is the square root of the sum of its squares: √(4 + 4 + 1) = 3 for the question, √(9 + 16 + 0) = 5 for Prices.</li>
<li>Divide by both lengths: 14 / (3 · 5) = 0.93.</li></ul>`],
["3. Trace the first question", `<table class="trace"><tr><th>answer</th><th>dot</th><th>length</th><th>cosine</th></tr>
<tr><td>Hours</td><td>5</td><td>5</td><td>0.33</td></tr><tr><td>Prices</td><td>14</td><td>5</td><td>0.93</td></tr>
<tr><td>Lessons</td><td>22</td><td>10</td><td>0.73</td></tr><tr><td>Lost keys</td><td>−2</td><td>5</td><td>−0.13</td></tr></table>
<p>Prices wins, without a single shared word. Look at Lessons: it has the biggest dot product, but only because its vector is twice as long as the others. Dividing by the length takes that advantage away.</p>`],
["4. The question that nobody has prepared", `<p>"Is the water salty?" has the vector <code>[-3, 6, -2]</code>, and its length is 7.</p>
<table class="trace"><tr><th>answer</th><th>dot</th><th>cosine</th></tr>
<tr><td>Hours</td><td>−6</td><td>−0.17</td></tr><tr><td>Prices</td><td>15</td><td>0.43</td></tr>
<tr><td>Lessons</td><td>36</td><td>0.51</td></tr><tr><td>Lost keys</td><td>−26</td><td>−0.74</td></tr></table>
<p>Lessons is in first place, so somebody who asks about salt would get the swimming lessons. <b>The nearest one isn't always near.</b> However odd the question is, one of the answers comes first. So the winner also has to be good enough. It must reach a line that you set (a <b>threshold</b>), or the page says "I don't know, please ask at the desk".</p>`],
["5. The code", `<pre><code class="py">import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))

def answer(question, saved, line):
    best = max(saved, key=lambda t: cosine(question, saved[t]))
    if cosine(question, saved[best]) &gt;= line:
        return best

saved = {"Hours": [4, 0, -3], "Prices": [3, 4, 0],
         "Lessons": [0, 8, 6], "Lost keys": [0, -3, 4]}
questions = [[2, 2, 1], [-3, 6, -2]]
[answer(q, saved, 0.75) for q in questions]  # -&gt; ['Prices', None]</code></pre>
<p><code>None</code> means that even the best answer isn't good enough. Then the page says "I don't know".</p>`],
["6. Where to draw the line", `<p>Every model has its own scale: 0.7 can mean "very similar" with one and "nothing in common" with another. So don't copy a line from somebody else. Collect real questions and note two things: the best cosine, and whether that answer was right. Say you have six: 0.93 right, 0.88 right, 0.82 wrong, 0.79 right, 0.66 wrong, 0.51 wrong.</p>
<table class="trace"><tr><th>line</th><th>shown</th><th>wrong</th><th>missed</th></tr>
<tr><td>0.60</td><td>5</td><td>2</td><td>0</td></tr><tr><td>0.75</td><td>4</td><td>1</td><td>0</td></tr><tr><td>0.85</td><td>2</td><td>0</td><td>1</td></tr></table>
<p>"Missed" are right answers that stay hidden. A higher line shows fewer wrong answers, but sooner or later it hides right ones too. Which mistake costs you more? That decides, and six questions are far too few for a real choice.</p>`],
["7. Cost, and the cases to test", `<p>With n answers of d numbers each, the dot products for one question take n · d multiplications. So the cost is O(n · d). For a few thousand texts that is quick. For many millions, use an index that looks at only a part of them.</p>
<ul><li><b>No saved answers:</b> <code>max()</code> fails on an empty dict. Return nothing before that.</li>
<li><b>A vector of zeros:</b> its length is 0, and you can't divide by 0.</li>
<li><b>Two answers that are almost equal:</b> show both, and let the visitor choose.</li></ul>`]]},
faq:[
["An LLM has embeddings inside, too. Are they the same thing?", `<p>The same word, but another job. Inside an LLM, each token becomes a vector, and the layers go on working with it. So one text has many vectors there. An embedding model usually returns one vector for the whole text, and it was trained so that comparing two of them makes sense. For a search you want the second kind.</p>`],
["Do I need a chat model for a search by meaning?", `<p>No. An embedding model reads a text and returns a vector. It writes nothing, and it is usually much smaller and cheaper than a chat model. A chat model comes in later, and only if you want an answer written from the texts that the search has found.</p>`],
["Cosine, dot product or distance: which one do I choose?", `<p>The one that the documentation of your model names. If all vectors have the length 1, the three put the results in the same order. Then take the dot product, because it is the least work. If the lengths differ, the three can disagree, and only the cosine ignores the length.</p>`],
["Can I ask in Spanish and find a text in English?", `<p>Yes, if the model was trained for both languages: then a Spanish and an English text about the same thing lie close together. In the same way, a model that has learned from pictures with their descriptions lets you search pictures with words. Two models that were trained separately don't fit together, however good each one is. Test it with your own languages, because some work much better than others.</p>`],
["What happens if my text is too long for the model?", `<p>Every embedding model has a maximum length. Beyond it, some tools return an error. Others cut off the rest without telling you: then the end of your text isn't in the vector, and the search can't find it. So count the tokens first, and split long texts into pieces.</p>`]],
myth:[
["Each number in the vector has its own meaning: one for animals, one for food", `In small teaching examples, yes. In a real model the meaning is spread over all the numbers, and a single one rarely stands for something you could name. What you can use is the comparison of two whole vectors.`],
["If two texts lie close together, they say the same", `They are about the same thing, but they may disagree. "The bridge is safe" and "The bridge is not safe" usually lie close together. Where that matters, let a second model or a person read what the search has found.`],
["A vector is only numbers, so private texts are safe in it", `With access to the same model, researchers have rebuilt short texts almost word for word from their vectors. Protect the vectors like the texts, and delete them when the text has to go.`],
["The more numbers in a vector, the better the search", `More numbers cost memory, and time in every comparison. A model with shorter vectors that knows your field can still give the better results. Measure it with real questions before you pay for more.`]]});
// ==== llm.prompting ====
MORE({id:"llm.prompting",
wk:{t:"Six lines in a prompt. Which of them do any work?",
h:`<p>A bike shop lets a model sort its messages into three boxes: <code>repair</code>, <code>buy</code> and <code>other</code>. Over the months, the prompt has grown to six lines:</p>
<ul><li><b>A</b>: You are the best assistant in the world.</li>
<li><b>B</b>: Answer with one word: repair, buy or other.</li>
<li><b>C</b>: Our shop has been in this street since 1998.</li>
<li><b>D</b>: Renting a bike counts as buy.</li>
<li><b>E</b>: If there are two wishes, the more urgent one counts.</li>
<li><b>F</b>: A broken brake comes before everything else.</li></ul>
<p>There are eight test messages, and for each one a person has noted the right box. With all six lines, the model gets all eight right. But the lines go along with every single message and cost tokens. Which ones can go?</p>`,
steps:[
["1. The obvious way: read, and cross out what sounds useless", `<p>You can't see from a line what it does. Ask three people, and they may cross out three different things. So in the end nobody dares to touch the prompt, and after each mistake it gets one more line. That's how it came to six.</p>`],
["2. Let the messages decide", `<p>Take one line out, and let the model sort all eight messages again. Count the wrong ones, and put the line back. Then do the same with the next line. Only one at a time: otherwise you don't know which line made the difference.</p>
<table class="trace"><tr><th>without</th><th>wrong</th></tr>
<tr><td>A, praise</td><td>0</td></tr><tr><td>B, format</td><td>8</td></tr><tr><td>C, history</td><td>0</td></tr>
<tr><td>D, renting</td><td>1</td></tr><tr><td>E, urgent</td><td>0</td></tr><tr><td>F, brake</td><td>0</td></tr></table>
<p>Without B, the model doesn't know the three boxes and answers in whole sentences. The program can't use any of them. Without D, "Can I rent a bike for a week?" lands in <code>other</code>.</p>
<p>These results are made up. For your own prompt, only your own test can tell.</p>`],
["3. The trap: four lines look useless", `<p>A, C, E and F make no difference. So take out all four? Then one message goes wrong: "Do you sell lights? And my brake is broken, I can't ride." It belongs in <code>repair</code>, but the model says <code>buy</code>, because that wish comes first.</p>
<p>E and F both settle this case. While one of them is there, nobody misses the other. So each of them looks useless, and still you need one of the two.</p>
<p>The way out is to carry one thing along: <b>the prompt as it is now</b>. If nobody misses a line, it stays out, and you try the next one with what is left.</p>`],
["4. Trace it", `<table class="trace"><tr><th>without</th><th>leaves</th><th>wrong</th><th>so it</th></tr>
<tr><td>A</td><td>BCDEF</td><td>0</td><td>goes</td></tr><tr><td>B</td><td>CDEF</td><td>8</td><td>stays</td></tr>
<tr><td>C</td><td>BDEF</td><td>0</td><td>goes</td></tr><tr><td>D</td><td>BEF</td><td>1</td><td>stays</td></tr>
<tr><td>E</td><td>BDF</td><td>0</td><td>goes</td></tr><tr><td>F</td><td>BD</td><td>1</td><td>stays</td></tr></table>
<p>B, D and F are left, and all eight messages are still right. What has gone? The praise and the history of the shop, which don't help with sorting, and E, because here F does the same job. What has stayed? The form of the answer, something that only this shop knows, and a rule for a difficult case.</p>`],
["5. What eight messages can't tell you", `<p>Is it good that F stays and E goes? Only one of the messages has two wishes, and there both lines say the same. But E is the wider rule. Another message shows it: "Do you have bells? And my chain has snapped." F speaks only of brakes. So with B, D and F, the model says <code>buy</code> again.</p>
<p>Put this message into the test, and start once more with all six lines. Now E stays and F goes. A line that looks useless may only be waiting for a message that you haven't tried yet. <b>So before you test a rule, write a message that needs it.</b></p>`],
["6. The code", `<pre><code class="py">def is_right(lines, needs):
    for need in needs:
        if not any(x in lines for x in need):
            return False
    return True

def wrong(lines, messages):
    return sum(not is_right(lines, m) for m in messages)

def shorten(lines, messages):
    kept = lines
    for line in lines:
        trial = kept.replace(line, "")
        if wrong(trial, messages) == 0:
            kept = trial
    return kept

# the lines that a message needs
# "EF": E or F is enough
easy, rent = ["B"], ["B", "D"]
lights, bells = ["B", "EF"], ["B", "E"]

eight = 6 * [easy] + [rent, lights]
tests = [eight, eight + [bells]]
[shorten("ABCDEF", t) for t in tests]  # -&gt; ['BDF', 'BDE']</code></pre>
<p>Here a small list stands in for the model: a message is right when the prompt has every line that it needs. In real life, <code>wrong()</code> sends all the messages to the model and compares each answer with the right box.</p>`],
["7. Cost, and the cases to test", `<p>Six lines times eight messages are 48 calls, and you pay for them once. After that, the shorter prompt saves tokens with every message. And whoever reads it next finds only lines that matter.</p>
<ul><li><b>Another order.</b> Try F before E, and E stays. So begin with the lines that you would like to lose.</li>
<li><b>Answers that change.</b> Is the same message right in one run and wrong in the next? Then run each one several times. Otherwise luck decides which line goes.</li>
<li><b>Wrong from the start.</b> If even the full prompt gets a message wrong, the trials hardly ever reach 0, so no line is taken out. Repair the prompt first.</li>
<li><b>No messages.</b> Then nobody misses any line, and the code throws them all away.</li></ul>`]]},
faq:[
["Does \"You are an expert in law\" make the answers better?", `<p>It changes the tone more than the knowledge. A role tells the model how to speak: which words, how deep, for whom. Tests with many knowledge questions found little or no gain in right answers. A sentence about the reader and the purpose usually does more, for example: "for somebody who rents a flat and has never read a law".</p>`],
["What goes into the system prompt, and what into the user message?", `<p>The system prompt holds what is the same for every request: the role, the rules, the format. The user message holds what changes: the question and the data. Many models are trained to give the system prompt more weight. But it can't keep a secret. Users have often got its text out, so never put a password into it.</p>`],
["How many examples should I put in?", `<p>For an easy task you often need none. Add some when the form of the answer is hard to describe, or when borderline cases go wrong. Three to five are often enough if they differ: an easy one, a difficult one, and one where the right answer is "nothing found". Each example costs tokens in every call, so take out the ones that change nothing in your tests.</p>`],
["Can the model write the prompt for me?", `<p>It can help you a lot. Give it your goal, some real inputs and the answers you want, and ask what is unclear. It is good at finding gaps and at tidying up. But it can't know facts that you haven't told it. And reading a prompt doesn't show whether it works better on your cases: you have to run them.</p>`],
["Do I have to write my prompts in English?", `<p>No. Write in the language in which you can say it most exactly. Good models understand many languages. For a language with few texts on the web, an English prompt can give better results, so try both on your cases. And say in which language the answer should be.</p>`]],
myth:[
["Promise a tip or make a threat, and the model tries harder", `Where researchers measured this with many questions, the average hardly changed. Single answers got better or worse, so a few lucky tries can make you believe in it. A clearer task and an example do more.`],
["The rules count, and the examples are only decoration", `If an example breaks a rule, the model often follows the example. It also copies what you didn't mean: the length, the tone, or an answer that all your examples have in common. Check your examples as carefully as your rules.`],
["What the prompt says will be done, like a line of code", `A rule in a prompt makes something more likely. It doesn't guarantee it. If a limit or a format must hold every time, check it in code after the answer.`],
["A prompt that works well will work with the next model too", `Models read the same words differently. A newer one may not need an old rule any more, or may take it too literally. Keep your test cases, and run them before you switch.`]]});
// ==== llm.structured ====
MORE({id:"llm.structured",
wk:{t:"A time in the right form, token by token",
h:`<p>A program needs the time of a dinner in the form <code>HH:MM</code>, from <code>00:00</code> to <code>23:59</code>. The text says: "Dinner is at half past seven in the evening." A model that may write freely answers <code>7:30 pm</code>, and the program can't read that. How do you get <code>19:30</code>?</p>`,
steps:[
["1. The obvious way: ask, check, ask again", `<p>Write "Use the form HH:MM" into the prompt, check the answer in code, and ask again if it is wrong. That often works. But every new try costs a whole answer and more waiting, and it can fail again. With thousands of texts a day, a few still fail on the last try.</p>`],
["2. Stop a wrong token before it is written", `<p>A model writes one token after another. At each step it gives every token a score. You can step in between the scores and the choice: cross out the tokens that can't lead to a valid time, and take the best of the rest. This is called <b>masking</b>.</p>
<p>So carry along the text so far, and ask about each token: <b>is there at least one valid time that begins with this text plus this token?</b> And the answer may end (END) only when the text is a complete time.</p>`],
["3. Trace it", `<p>The tokens and scores are made up, and only the best ones of each step are shown.</p>
<table class="trace"><tr><th>so far</th><th>token</th><th>score</th><th>fits?</th></tr>
<tr><td>start</td><td>7</td><td>60</td><td>no</td></tr><tr><td>start</td><td>19</td><td>25</td><td>taken</td></tr><tr><td>start</td><td>07</td><td>15</td><td>yes</td></tr>
<tr><td>19</td><td>:30</td><td>70</td><td>taken</td></tr><tr><td>19</td><td>h</td><td>30</td><td>no</td></tr>
<tr><td>19:30</td><td>pm</td><td>55</td><td>no</td></tr><tr><td>19:30</td><td>END</td><td>45</td><td>taken</td></tr></table>
<p>The favourite was 7, but no valid time begins with 7. So 19 is taken, and the model goes on from there. After 19:30 it would like to add "pm". That is crossed out too. END is the best of the rest, and the answer is finished.</p>`],
["4. The code", `<pre><code class="py">TIMES = [f"{h:02}:{m:02}" for h in range(24) for m in range(60)]
END = "END"

def fits(text, token):
    if token == END:
        return text in TIMES
    return any(t.startswith(text + token) for t in TIMES)

def write(model):
    text = ""
    while True:
        scores = model[text]
        left = [t for t in scores if fits(text, t)]
        best = max(left, key=scores.get)
        if best == END:
            return text
        text += best

model = {"": {"7": 60, "19": 25, "07": 15},
         "19": {":30": 70, "h": 30},
         "19:30": {" pm": 55, END: 45}}
write(model)  # -&gt; '19:30'</code></pre>
<p>Here the model is only a table: for each text so far, the scores of the next tokens.</p>`],
["5. The right form can still be the wrong time", `<p>Now the text says only: "Dinner is at half past seven." The model may give 07 a higher score than 19, and then it writes 07:30. The form is right, but that is in the morning.</p>
<p>The mask can't notice that. So check the value in your own code, for example "a dinner is after 12:00". And allow one more answer: add <code>"unknown"</code> to the list. Then the model can say that it isn't in the text.</p>`],
["6. The cost: from a list to rules", `<p>The list has 24 · 60 = 1,440 times. With 100,000 tokens to test, that is up to 144 million comparisons for one step. And for JSON there is no such list, because the number of valid texts has no end.</p>
<p>Real systems keep rules in place of a list. The first character is 0, 1 or 2. If it is 2, the next one is 0 to 3, otherwise any digit. And so on. These rules form a <b>state machine</b>. Many systems work out the allowed tokens of each state once, and after that they only look them up.</p>`],
["7. The cases to test", `<ul><li><b>A dead end.</b> Can it happen that no token fits? Not with the question from step 2: nothing is written unless some valid time begins with it. The model only has to know every single character as a token.</li>
<li><b>Cut off.</b> If the answer reaches its token limit after <code>19:</code>, it is no valid time. Check why it stopped before you use it.</li>
<li><b>The edges.</b> <code>00:00</code> and <code>23:59</code> must work, and 24 must be crossed out.</li></ul>`]]},
faq:[
["JSON mode or a schema: what is the difference?", `<p>JSON mode promises only that the reply is valid JSON. Which fields it has, what they are called and what type they are is still up to the model. A schema fixes that as well. So give a schema when your program expects certain fields, and use JSON mode only where a service offers nothing better.</p>`],
["If I have a schema, do I still have to explain the fields?", `<p>Yes. The schema says that <code>date</code> is a date. It doesn't say which one: the day of the invoice, or the last day to pay? Choose names that tell, such as <code>due_date</code>, and add a short description to each field. The model reads both. Say there, too, what to write when the value is missing.</p>`],
["Can I use a schema with every model?", `<p>With a model that runs on your own computer, yes: there are free libraries that put the mask between the scores and the choice. With a model behind an API, you can't add it yourself, because you only get the finished text. There, the service has to offer it. Many do, but not for every model, and not for every rule that a schema can hold. If yours doesn't, ask for JSON in the prompt, check it in your code, and try again if it fails.</p>`],
["Do I need a reasoning field if the model thinks before it answers?", `<p>Usually not for the quality. Such a model has done its thinking before it writes the first field, and the schema holds only for the reply, not for the thinking. A field for the evidence can still help you: it shows which sentence of the text a value comes from, and that makes checking faster.</p>`],
["Should everything come back as JSON?", `<p>Only what your program has to read. A text for people, or a piece of code, is better as plain text. Inside JSON, every quotation mark and every line break has to be written in a special way, and in one benchmark models wrote worse code when it had to go into a JSON field. If you need both, ask for the text first, and for the facts in a second, short reply.</p>`]],
myth:[
["With a schema, an unclear prompt doesn't matter any more", `The schema fixes the form, but the prompt still has to explain the task. If it doesn't, you get wrong values in a perfect form, and those are harder to notice than a reply that doesn't parse.`],
["Temperature 0 makes the JSON valid", `It makes the model take the most likely token, and that can be a friendly greeting or a comma too many. Then the same mistake comes back again and again. The mask rules it out, a low temperature doesn't.`],
["If a check fails, ask again until it passes", `Then the model works on passing the check, not on the truth: it may change a number until the sum is right. One or two retries are fine. If the values still contradict each other, let a person look at the source.`],
["With tool calling, the model runs my function", `It only writes a request: the name of the function and the arguments. Your code reads it, checks it and decides whether anything runs. The exception is tools that the provider runs for you, such as a web search.`]]});
// ==== llm.aicoding ====
MORE({id:"llm.aicoding",
wk:{t:"The assistant's code passes its example. Is it right?",
h:`<p>A sports hall has room for several groups at once. The light is on as long as at least one group is there. From the bookings of a day you need the number of hours with light. For <code>[(9, 11), (10, 12), (14, 15)]</code> the answer is 4: from 9 to 12, and from 14 to 15.</p>
<p>An assistant writes the function in a few seconds. How do you find out if you can trust it?</p>`,
steps:[
["1. The obvious way: read it and try the example", `<pre><code class="py">def hours(bookings):
    merged = []
    for start, end in sorted(bookings):
        if merged and start &lt;= merged[-1][1]:
            merged[-1][1] = end
        else:
            merged.append([start, end])
    return sum(end - start for start, end in merged)

hours([(9, 11), (10, 12), (14, 15)])  # -&gt; 4</code></pre>
<p>It sorts the bookings, joins the ones that overlap, and adds up what is left. The names are good, and the example is right. Many people would stop here. But one example only shows that one example works.</p>`],
["2. Write a version so simple that you can trust it", `<p>Don't be clever. Collect every single hour in which somebody is there, put the hours into a set, and count them. A set keeps each hour only once.</p>
<pre><code class="py">def slow(bookings):
    return len({h for s, e in bookings for h in range(s, e)})

slow([(9, 11), (10, 12), (14, 15)])  # -&gt; 4</code></pre>
<p>This version is slow for long bookings, and it knows only whole hours. That doesn't matter, because it never goes into the product. It is your second opinion, and it comes from the task, not from the assistant's code.</p>`],
["3. Let the computer look for a difference", `<p>Take every list of 0, 1, 2 or 3 bookings between 0 and 4 o'clock. There are 10 possible bookings, so that makes 1 + 10 + 100 + 1,000 = 1,111 lists. Many mistakes already show in such small cases, and a small case is easy to read. The first difference comes with the bookings 0 to 3 and 1 to 2. Compare it with three other pairs:</p>
<table class="trace"><tr><th>bookings</th><th>they</th><th>AI</th><th>slow</th></tr>
<tr><td>0-1, 2-3</td><td>are apart</td><td>2</td><td>2</td></tr><tr><td>0-2, 2-4</td><td>touch</td><td>4</td><td>4</td></tr>
<tr><td>0-2, 1-3</td><td>overlap</td><td>3</td><td>3</td></tr><tr><td>0-3, 1-2</td><td>are nested</td><td>2</td><td>3</td></tr></table>
<p>Only the last pair fails, and an hour is missing. There the second booking starts later <b>and</b> ends earlier than the first one.</p>`],
["4. Trace the case that fails", `<table class="trace"><tr><th>booking</th><th>joined?</th><th>AI</th><th>right</th></tr>
<tr><td>0-3</td><td>no, first</td><td>0-3</td><td>0-3</td></tr><tr><td>1-2</td><td>yes, 1 ≤ 3</td><td>0-2</td><td>0-3</td></tr></table>
<p>The second booking starts before the first one ends, so the two are joined. The code then takes over the end of the second booking: 2. But the first group stays until 3, and now it plays in the dark. The new end must be the <b>later</b> of the two.</p>`],
["5. Repair it, and search again", `<pre><code class="py">from itertools import product

def hours(bookings):
    merged = []
    for start, end in sorted(bookings):
        if merged and start &lt;= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)    # repaired
        else:
            merged.append([start, end])
    return sum(end - start for start, end in merged)

def slow(bookings):
    return len({h for s, e in bookings for h in range(s, e)})

def first_difference(a, b):
    spans = [(s, e) for s in range(4) for e in range(s + 1, 5)]
    for n in range(4):
        for case in product(spans, repeat=n):
            if a(case) != b(case):
                return case

first_difference(hours, slow)  # -&gt; None</code></pre>
<p>With the old line it returns <code>((0, 3), (1, 2))</code>. Keep that pair as a normal test, so that the mistake can't come back unnoticed.</p>`],
["6. Cost, and what this doesn't show", `<p>You wrote one line of slow code and a short search, and the computer goes through the 1,111 lists in a moment.</p>
<ul><li><b>Both can be wrong in the same way.</b> Does "until 11" mean that the light goes out at 11:00? No code can tell you that. Ask the person who needs the result.</li>
<li><b>Half hours.</b> <code>range</code> takes only whole numbers, so <code>slow</code> can't check a booking until 9:30. Count everything in half hours, and it can.</li>
<li><b>Long lists.</b> Small cases say nothing about speed. Try one very long list as well.</li></ul>`]]},
faq:[
["I'm learning to program. Should I use an assistant?", `<p>Yes, as a teacher, not as somebody who does your homework. Try alone first. Then ask for a hint, not for the solution, or let it explain an error message. When the problem is solved, close the chat and write the solution again from memory. If you can't, you have read it, but you haven't learned it yet.</p>`],
["The assistant goes round in circles. What now?", `<p>Stop after the second failed try. A long chat full of wrong attempts often makes the next one worse, because the model reads all of them again. Start a new chat with what you know by now: the exact error message, what you have ruled out, and a smaller question. Or look for the place yourself with a debugger, and ask only about that place.</p>`],
["Is it any use to let an AI review code that an AI has written?", `<p>Yes, as one more pair of eyes. It finds some mistakes, above all in a new chat that gets the task and the code, but not the story behind it. But it tends to have the same blind spots. If the task was described badly, the review may not notice. So it comes on top of tests and your own reading, not in their place.</p>`],
["Does it really make me faster?", `<p>It depends on the task. Routine code and things that are new to you often go much faster. In code that you know well, you may gain less. In a study from early 2025, experienced developers even needed more time with AI tools on their own projects, and still believed that they had been faster. A year later, the same researchers thought that the tools help more by now, but they couldn't say how much. So don't trust your feeling. Measure from the start of a task to the finished, reviewed change.</p>`],
["What should I write into the instruction file for a coding agent?", `<p>What it can't see in the code: how to run the tests, which conventions you follow and why, and what it must not touch. Keep it short, because it is usually read again for every task, and important lines get lost in long text. Leave out what a linter or a test checks anyway.</p>`]],
myth:[
["Clean code is a sign that somebody thought about it", `With people, tidy code and care often go together, so we trust it. A model writes good names and neat comments for wrong code just as easily. The look tells you nothing about whether it is right.`],
["The assistant knows my project", `It knows what is in its context: the files it has read and what you wrote. A rule that only your team knows, or a file that it never opened, doesn't exist for it. So name the files that matter.`],
["If it says \"all tests pass\", then they have passed", `That sentence is generated text too. The tests may not have run, or a test may have been changed until it was green. Look at the output of the run and at the changed test files, or let your build server run them.`],
["More code in a day means more progress", `Somebody has to read, test and look after every line, for years. If 20 lines solve the problem, they are worth more than 400 that do the same. Ask for the smallest change that works.`]]});
// ==== llm.attention ====
MORE({id:"llm.attention",
wk:{t:"How does the word \"bat\" find out whether it's an animal?",
h:`<p>In English, a bat is an animal that flies at night, or a piece of wood for hitting a ball. It's one word, so a model starts with the same vector for both. In "the cave hid a bat", that vector should come to mean the animal. In "the ball hit a bat", it should come to mean the thing from sport.</p>
<p>Here one word is one token, and its vector has only two numbers: how much it has to do with nature, and how much with sport. They are made up, and small enough to check every step by hand:</p>
<ul><li>cave <code>[4, 0]</code>, hid <code>[1, 0]</code></li><li>ball <code>[0, 4]</code>, hit <code>[0, 1]</code></li><li>bat <code>[1, 1]</code>: a bit of both</li><li>"the", "a" and all others <code>[0, 0]</code></li></ul>`,
steps:[
["1. The obvious way: take the average", `<p>In "the cave hid a bat", the first numbers add up to 6 and the second ones to 1. Divided by 5 words, that is [1.2, 0.2]. It leans towards nature, so the idea isn't bad. But it has two faults:</p>
<ul><li>"the" and "a" count as much as "cave". With 20 more words like these in the sentence, the average is only [0.24, 0.04]. The clue drowns.</li>
<li>Every word in the sentence gets the same average. After that, you can't tell "cave" from "bat" any more.</li></ul>
<p>So each word needs an average of its own, in which the words that help it count more.</p>`],
["2. Who helps? One score for each word", `<p>Compare "bat" with each word: multiply number by number and add up. For "cave" that is 1·4 + 1·0 = 4, for "the" it is 1·0 + 1·0 = 0. The better two words fit, the bigger this dot product gets. Then divide it by √2, because each vector has two numbers. (With longer vectors the sums get bigger, and this keeps them in check.) That is the score.</p>
<p>The vector of the word that asks is the <b>query</b>. The vector it's compared with is the <b>key</b>. What the other word passes on afterwards is its <b>value</b>. A real model makes three different vectors out of each word, with three matrices that it has learned. Here all three are the word's own vector, so that you can follow the numbers.</p>`],
["3. From scores to shares", `<p>The scores don't add up to 1, and in a real model some are negative. So take e (about 2.718) to the power of each score: that is always positive. Then divide each result by the sum of them all, 25.06. This is <b>softmax</b>, and the shares that come out are the attention weights.</p>
<table class="trace"><tr><th>word</th><th>dot</th><th>score</th><th>power</th><th>weight</th></tr>
<tr><td>the</td><td>0</td><td>0.00</td><td>1.00</td><td>4.0%</td></tr><tr><td>cave</td><td>4</td><td>2.83</td><td>16.92</td><td>67.5%</td></tr>
<tr><td>hid</td><td>1</td><td>0.71</td><td>2.03</td><td>8.1%</td></tr><tr><td>a</td><td>0</td><td>0.00</td><td>1.00</td><td>4.0%</td></tr>
<tr><td>bat</td><td>2</td><td>1.41</td><td>4.11</td><td>16.4%</td></tr></table>
<p>The table shows rounded numbers. The computer goes on with the exact ones. "cave" gets about two thirds of the whole, although it's only one word of five.</p>`],
["4. Mix the words by their shares", `<p>Take each word's vector times its weight, and add up. The words with [0, 0] add nothing, so "cave", "hid" and "bat" are left:</p>
<ul><li>nature: 0.675·4 + 0.081·1 + 0.164·1 = 2.95</li><li>sport: 0.164·1 = 0.16</li></ul>
<p>"bat" went in as [1, 1] and comes out as [2.95, 0.16]: mostly nature, so it's the animal. In the other sentence, "ball" and "hit" take the places of "cave" and "hid". The weights are the same, but the mix is [0.16, 2.95]: sport. The same word has got two different vectors, and nobody has written a rule about bats.</p>`],
["5. The code", `<pre><code class="py">import math

VEC = {"cave": [4, 0], "hid": [1, 0], "bat": [1, 1],
       "ball": [0, 4], "hit": [0, 1]}

def attend(word, text):
    words = text.split()
    seen = words[:words.index(word) + 1]
    query = VEC[word]
    keys = values = [VEC.get(w, [0, 0]) for w in seen]
    dots = [sum(a * b for a, b in zip(query, k)) for k in keys]
    powers = [math.exp(x / math.sqrt(len(query))) for x in dots]
    weights = [p / sum(powers) for p in powers]
    mix = [sum(w * x for w, x in zip(weights, column))
           for column in zip(*values)]
    return [round(x, 2) for x in mix]

texts = ["the cave hid a bat", "the ball hit a bat",
         "a bat hid in the cave"]
out = [attend("bat", t) for t in texts]
out  # -&gt; [[2.95, 0.16], [0.16, 2.95], [0.8, 0.8]]</code></pre>`],
["6. When the clue comes too late", `<p>The third sentence, "a bat hid in the cave", gives [0.8, 0.8]: still undecided. The line with <code>seen</code> is the <b>causal mask</b>: a word sees only itself and the words before it, and "cave" comes later.</p>
<p>Why would anybody want that? A chat model writes from left to right, and the words to the right don't exist yet. So it has to learn without them. The clue isn't lost, though: the model predicts the next word from the vector of the last one, and the last word has seen the whole sentence.</p>
<p>A model that only reads, for example for a search, can do without the mask. Then "bat" gets [2.83, 0.16].</p>`],
["7. Cost, and the cases to test", `<p>Each of the n words is compared with up to n words, and each comparison takes d multiplications: O(n² · d). 5 words make 25 comparisons (15 with the mask), and 1,000 words make 1,000,000.</p>
<ul><li><b>20 more words with [0, 0] before "bat":</b> the result is [1.64, 0.09]. The clue gets weaker here too, but it doesn't drown as in the average.</li>
<li><b>Two clues:</b> "the cave hid a ball and a bat" gives [1.68, 1.63]. That is almost undecided, and you couldn't be sure either.</li>
<li><b>The words before "bat" in another order:</b> the result stays the same, because a sum doesn't care about order. So a real model has to be told the positions as well.</li>
<li><b>Two bats in one text:</b> <code>index()</code> finds only the first one. Real code works with positions, not with words.</li></ul>`]]},
faq:[
["Why does a word need three vectors? Wouldn't one do?", `<p>With one vector, as in the worked example, a word can only find words that are like itself. But "it" has to find "trophy", and those two aren't alike. With a query of its own, "it" can look for a thing. With its key, "trophy" can say that it is one. The value has a third job: it's what "trophy" hands over once it has been found.</p>`],
["Are attention weights the weights that a model has learned?", `<p>No, the word is used for two things. The learned weights are the numbers in the matrices, for example in those that make queries, keys and values. After training they are the same for every text, and they are what you get when you download a model. Attention weights are the shares that one text produces. The model works them out anew for each text.</p>`],
["Why does a word look at itself, too?", `<p>Its own vector is a source like any other, and the model learns how much to take from it. With a causal mask, the first word has no other source at all. If words couldn't see themselves, it would have nobody to give a share to. Softmax would divide 0 by 0, and most libraries then return <code>nan</code> ("not a number").</p>`],
["Does a word see the old or the new vectors of the other words?", `<p>The old ones. A layer works out all the new vectors from the old ones and then passes them on together. So no word has to wait for another, and a graphics card can work on all of them at the same time. The next layer starts from the new vectors. That is how a clue travels: in one layer, "cave" tells "bat" something, and in the next layer "bat" can pass it on.</p>`],
["Is attention the same as the context window?", `<p>No. The context window is how many tokens the model can take in at once. Attention is how the tokens inside it use each other. What lies outside the window can't be looked at. What lies inside can, but it may get a very small share. So in a long text, a model can miss a detail although it's there.</p>`]],
myth:[
["Somebody decides what each head looks for: one takes grammar, one takes pronouns", `Nobody does. The heads start with random numbers, and training shapes them. In some heads, researchers have found a clear pattern, for example looking at the word before. Many do several things at once, or something that nobody has a name for.`],
["Eight heads are eight times the work of one", `In the usual design, the heads share the numbers of the vector. If it has 512 numbers, each of 8 heads works with 64. So together they need about as many multiplications as one big head. What you gain is eight ways to hand out the shares instead of one.`],
["Attention saves time, because the model skips the words that don't matter", `To find out that a word doesn't matter, the model has to compare it first. So a pair that ends up with a tiny share costs as much as any other. Some versions of attention do leave pairs out from the start, for example by looking only at the nearest words.`],
["With a KV cache, a new word costs the same, however long the text is", `The cache saves the work of making the old keys and values again. But the new word is still compared with every old one: in each head, word 1,000 needs 1,000 comparisons and word 2,000 needs 2,000. And the cache grows with the text, so it takes more and more memory.`]]});
// ==== llm.transformer ====
MORE({id:"llm.transformer",
wk:{t:"\"Not bad, quite good.\" Should you watch this film?",
h:`<p>A friend says about a film: "Not bad, quite good." Should you watch it? A tiny Transformer gets this as one line, <code>not bad quite good watch?</code>, and has to name the next word: <code>yes</code> or <code>no</code>. And it mustn't mix this up with the opposite: <code>not good quite bad watch?</code></p>`,
steps:[
["1. The obvious way: add up points", `<p>Give every word points: "good" gets 1, "bad" gets −1, all others get 0. Then add them up. "Not bad, quite good" makes −1 + 1 = 0. "Not good, quite bad" makes 1 − 1 = 0 as well.</p>
<p>Other points don't help. Both texts have exactly the same words, so their sums are always equal. The difference is who stands next to whom: "not" turns the word after it round. So the words have to <b>exchange</b> something before anybody adds up.</p>`],
["2. What to carry along: a short list for each word", `<p>Every word gets a list of numbers, its vector. Two numbers are enough here: <code>[mood, turn]</code>.</p>
<ul><li>"good" starts as <code>[1, 0]</code>, and "bad" as <code>[-1, 0]</code>.</li><li>"not" has no mood of its own, but it turns the next word round: <code>[0, 1]</code>.</li><li>"quite" and "watch?" start with <code>[0, 0]</code>.</li></ul>
<p>A real model has hundreds or thousands of numbers for each token, and it finds them in training. Here they are chosen by hand, so that you can follow every step.</p>`],
["3. Block 1: exchange, then think alone", `<p><b>Attention:</b> every word looks at the word before it and takes over its <code>turn</code>. All words do this at the same moment, with the numbers from the start. To find "the word before", the model has to know the positions. That's why it needs position information.</p>
<p><b>Feed-forward:</b> now nobody looks at the others. Every word follows one rule: if my <code>turn</code> is 1, my mood changes its sign.</p>
<p>Both times, the result is <b>added</b> to the list. Nothing is thrown away. Each pair in the table is mood, turn:</p>
<table class="trace"><tr><th>word</th><th>start</th><th>+ attention</th><th>+ feed-forward</th></tr>
<tr><td>not</td><td>0, 1</td><td>0, 1</td><td>0, 1</td></tr><tr><td>bad</td><td>−1, 0</td><td>−1, 1</td><td>1, 1</td></tr>
<tr><td>quite</td><td>0, 0</td><td>0, 0</td><td>0, 0</td></tr><tr><td>good</td><td>1, 0</td><td>1, 0</td><td>1, 0</td></tr>
<tr><td>watch?</td><td>0, 0</td><td>0, 0</td><td>0, 0</td></tr></table>
<p>Only "bad" changes. It takes the 1 from "not". Then it gets 2 added to its mood, so −1 becomes 1: "not bad" is praise.</p>`],
["4. Block 2: collect, then answer", `<p>In the second block, attention has another job: every word takes the average mood of itself and all words before it. "watch?" sees the moods 0, 1, 0, 1 and 0, so it gets 2 / 5 = 0.4. The feed-forward part has nothing to do here.</p>
<p>The next word comes after "watch?", so only the list of "watch?" is read at the end. It is turned into one score for every word that the model can say. "yes" gets the mood, and "no" gets the opposite:</p>
<table class="trace"><tr><th>text</th><th>moods</th><th>yes</th><th>no</th></tr>
<tr><td>not bad …</td><td>0, 1, 0, 1, 0</td><td>0.4</td><td>−0.4</td></tr><tr><td>not good …</td><td>0, −1, 0, −1, 0</td><td>−0.4</td><td>0.4</td></tr></table>
<p>The highest score wins: "yes" for the first text, "no" for the second. In a real model, these scores are the <b>logits</b>, one for each token of the vocabulary.</p>
<p>Why two blocks? The average has to wait until "bad" has changed. In one block, all words look at the same moment, and at that moment "bad" is still −1.</p>`],
["5. The code", `<pre><code class="py">START = {"good": [1, 0], "bad": [-1, 0], "not": [0, 1]}

def add(a, b):                    # the residual connection
    return [p + q for p, q in zip(a, b)]

def look_back(x, i):              # attention of block 1
    return [0, x[i - 1][1]] if i &gt; 0 else [0, 0]

def feed_forward(v):              # one word, all alone
    mood, turn = v
    turned_good = max(0, mood + turn - 1)
    turned_bad = max(0, turn - mood - 1)
    return [2 * turned_bad - 2 * turned_good, 0]

def collect(x, i):                # attention of block 2
    return [sum(v[0] for v in x[:i + 1]) / (i + 1), 0]

def next_word(text):
    x = [START.get(w, [0, 0]) for w in text.split()]
    x = [add(x[i], look_back(x, i)) for i in range(len(x))]
    x = [add(v, feed_forward(v)) for v in x]
    x = [add(x[i], collect(x, i)) for i in range(len(x))]
    mood = x[-1][0]
    scores = {"yes": mood, "no": -mood}
    return max(scores, key=scores.get)

texts = "not bad quite good watch?", "not good quite bad watch?"
[next_word(t) for t in texts]  # -&gt; ['yes', 'no']</code></pre>
<p>Look at <code>feed_forward</code>: two sums, each cut off at 0. The first is 1 only for a "good" that is turned, the second only for a "bad" that is turned. A real one works in a similar way, with thousands of such sums.</p>`],
["6. Take one part away", `<p>Every part has a job here. If one is missing, both texts end with a mood of 0, and the model can't tell them apart:</p>
<ul><li><b>No attention in block 1:</b> "bad" never finds out that there is a "not" before it.</li><li><b>No feed-forward:</b> "bad" has the 1 from "not" in its list, but nobody does anything with it.</li><li><b>No plus:</b> the new numbers replace the old ones. "bad" gets the 1 from "not" and forgets its own −1.</li></ul>
<p>Two things are simpler here than in a real block. Our attention follows a fixed rule: the word before, or the average. A real one works out from the vectors, for every text anew, how much each word takes from which other word. And a real block also normalises the lists, so that the numbers don't grow too large when many blocks are stacked.</p>`],
["7. The cost, and the cases to test", `<p>With full attention, every word looks at itself and at all words before it: about n²/2 looks for n words, in every block. The feed-forward part runs once for each word. Inside a block, all words can be worked on at the same time, but block 2 has to wait for block 1.</p>
<p>Test <code>not very good watch?</code> The answer should be "no", but this model says "yes": "good" looks back only one word and finds "very". A real model has several heads in each block, which can look at different places, and many blocks that can pass something on.</p>
<p>Test <code>watch?</code> with nothing before it. Both scores are 0, and the code still says "yes", only because it comes first. A real model names a next token too, even if the text gives it no reason for one.</p>`]]},
faq:[
["Is a Transformer the same thing as attention?", `<p>No. Attention is one part, and the Transformer is the whole machine. Attention is older: it was first an extra for networks that read word by word (RNNs). New in 2017 was a model in which words exchange something only through attention. Around it, a block has just the feed-forward network, the plus and the normalisation. So "attention" says how tokens exchange something, and "Transformer" says how the whole model is built.</p>`],
["What does a decoder-only model decode, if it has no encoder?", `<p>The name comes from the first Transformer. It was made for translation: an encoder read the English sentence, and a decoder wrote the German one. Models like GPT kept only the half that writes. Today, "decoder" tells you two things: a token sees only itself and the tokens before it, and what comes out is the next token. In an encoder, every token sees the whole text, the words after it too.</p>`],
["If all tokens go through together, why does the answer appear bit by bit?", `<p>Because the next token doesn't exist yet. In training, the whole text is there from the start. So the model can practise at every position at once: each one sees the real words before it and guesses the next. When it writes, a new token depends on the ones that it has just chosen, and each one normally needs its own pass through all blocks. "Together" is only true for tokens that are already there: the texts in training, and your question.</p>`],
["What is the normalisation good for?", `<p>Every block adds something to the list of each token. After many blocks, the numbers can be very large or very uneven, and then training becomes unstable. So each part gets a copy with a normal size to work with, and its result is added to the original. The first Transformer normalised after the plus. Most LLMs today do it before each part (pre-norm), because a stack of many blocks is easier to train that way.</p>`],
["Does a longer context window need a bigger model?", `<p>Usually not. The same weights are used for every token, so a longer text needs no new ones. (Models that learn a vector for each position, such as GPT-2, need a few more.) What grows is the work: twice as many tokens mean about four times as many comparisons in full attention. And the model must have practised with long texts. Otherwise it usually gets worse when a text is longer than those in its training.</p>`]],
myth:[
["\"Attention is all you need\", so there's nothing else inside", `The title of the paper was about what you <i>don't</i> need: a network that reads word by word. Every block also has a feed-forward network, the plus and the normalisation. Without the plus, a stack of many blocks is very hard to train.`],
["Block 1 reads the first word, block 2 the second", `Every block works on all words of the text. A model with 32 blocks reads ten words or ten thousand. The next block is not the next place in the text. It's one more round of work on the same words.`],
["In a mixture of experts, one expert knows law and another one cooking", `Usually nobody hands out subjects. A small router picks the experts for every token anew, in every such layer, and it learns this in training. What comes out differs from model to model. In some, the experts hardly differ by subject. In others, some get mostly certain words or texts, such as place names or scientific papers. But nobody has planned that.`]]});
