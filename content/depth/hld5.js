// ==== hld.payment ====
MORE({id:"hld.payment",
wk:{t:"Pull the plug after every step: is the money still right?",
h:`<p>Ana orders a lamp for 30 euros. The shop's program has two things to do: let the card company (the payment provider) charge her card, and write into its own database that order 7 is paid. The power can fail at any moment. After the restart, the program goes on with what it finds in the database.</p>
<p>In the end, exactly 30 euros must be taken, and the database must say "paid". What do you do first, and what second?</p>`,
steps:[
["1. The obvious way: charge first, then write it down", `<p>If nothing fails, this works. Now pull the plug between the two steps. The card is charged, but the shop's database knows nothing about it. Ana sees an error and presses Pay again, and now 60 euros are gone. If she gives up instead, she has paid for a lamp that will never come.</p>
<p>The mistake: for a moment, only the card company knew about the payment.</p>`],
["2. First write down what you are going to do", `<p>So turn it round. First write "order 7: pending" into the database. Then let the card be charged. Then change the row to "paid". Now nothing is forgotten. After a restart, the program looks for rows that are still pending, and it knows that something is unfinished. But what exactly?</p>`],
["3. The same row, but two different worlds", `<p>Pull the plug after each step, and look at both sides:</p>
<table class="trace"><tr><th>power fails after</th><th>our database</th><th>taken so far</th></tr>
<tr><td>nothing</td><td>no row</td><td>0 euros</td></tr>
<tr><td>"pending" written</td><td>pending</td><td>0 euros</td></tr>
<tr><td>card charged</td><td>pending</td><td>30 euros</td></tr>
<tr><td>"paid" written</td><td>paid</td><td>30 euros</td></tr></table>
<p>Look at the two rows in the middle. Our database says "pending" both times. But in the first case nothing has been taken yet, and in the second case 30 euros have. From the inside you can't tell the two apart. If the program charges now, Ana may pay twice. If it doesn't, the shop may get nothing.</p>`],
["4. Give the payment a name", `<p>So the program needs a way to try again that does no harm. With the charge, it sends a <b>name for this payment</b>: the idempotency key. Here the order number will do. The card company remembers the keys. If one comes a second time, it takes no money and only repeats its old answer.</p>
<p>After the restart, the program charges every pending order once more. If there is no row at all, Ana has to press Pay again. This is what she has paid in the end:</p>
<table class="trace"><tr><th>power fails after</th><th>without a key</th><th>with a key</th></tr>
<tr><td>nothing</td><td>30 euros</td><td>30 euros</td></tr>
<tr><td>"pending" written</td><td>30 euros</td><td>30 euros</td></tr>
<tr><td>card charged</td><td>60 euros</td><td>30 euros</td></tr>
<tr><td>"paid" written</td><td>30 euros</td><td>30 euros</td></tr></table>`],
["5. The code", `<pre><code class="py">class Card:                              # the card company
    def __init__(self):
        self.taken, self.known = 0, set()
    def charge(self, cents, key):
        if key not in self.known:        # a known key: take nothing
            self.known.add(key)
            self.taken += cents

def pay(rows, card, order, cents):
    if order not in rows:
        rows[order] = "pending"
        yield                            # here the power can fail
    if rows[order] == "pending":
        card.charge(cents, key=order)
        yield                            # and here
        rows[order] = "paid"
        yield                            # and here

def plug_out_after(n):
    rows, card = {}, Card()
    first = pay(rows, card, "order 7", 3000)
    for step in range(n):
        next(first)                      # n steps, then it is dark
    for step in pay(rows, card, "order 7", 3000):
        pass                             # after the restart: to the end
    return card.taken, rows["order 7"]

{plug_out_after(n) for n in range(4)}  # -&gt; {(3000, 'paid')}</code></pre>
<p>At each <code>yield</code> the function stops, and the test decides that it never goes on. The result is a set with only one entry: all four cases end in the same way. Test every payment like this. Don't hope that nothing fails. Make it fail after every step.</p>`],
["6. The gaps that are left", `<ul><li>The key belongs to the payment, not to the single call. A program that makes up a new key for every call has no protection at all. So save the key before you call.</li>
<li>Ana presses Pay twice, and two programs start at the same time. Both find no row. So the database must allow each order only once (a unique constraint). The second one fails, and reads the row of the first.</li>
<li>Card companies don't keep the keys forever. Some may forget them after a day. So if a row has been pending for long, ask for the state of the payment before you charge again.</li>
<li>"Paid" and the two lines in the ledger are written in one transaction. So there is never one without the other.</li></ul>`],
["7. Cost, and the cases to test", `<p>The safety costs one more write to your database, and the call to the card company takes far longer than that.</p>
<p>Test two crashes in a row. Test a call that gets no answer: for the program this is the same as a crash, so the row stays pending, and it tries again with the same key. Test the answer "declined": the row must become "failed", and no money is taken. And test a known key with a different amount. That isn't a repetition but a mistake in the program, so it must be refused.</p>`]]},
faq:[
["The card was declined, and the customer takes another one. Same key or a new one?", `<p>A new one. The key says "this is the same payment as before", so with the old key you get the old answer again, or an error, because the card is a different one. The rule is: if you don't know what happened, use the same key. If you have a clear answer and want to try something else, take a new one, such as "order 7, try 2". But start try 2 only when try 1 has a clear end. Otherwise both may go through.</p>`],
["What is the difference between authorised and captured?", `<p>Authorised means that the bank has agreed and puts the amount aside. It still belongs to the customer, but it can't be spent on something else. Captured means that the shop has said: "Now take it." Many shops capture only when the parcel leaves, and a hotel when you check out, because only then is the right amount known. If nobody captures, the bank lets the amount go after a while. So an order that is cancelled early often needs no refund at all.</p>`],
["The payment is captured. Is the money now in the shop's bank account?", `<p>Not yet. The card company collects the payments, keeps its fee and sends the rest later, many payments in one sum. So your ledger needs one more account: "the card company owes us". A captured payment goes in there. When the big sum arrives at the bank, these payments go out again. Reconciliation checks that the two match. If a payment stays in this account for weeks, something is wrong.</p>`],
["Three sellers share 10 euros. Who gets the last cent?", `<p>1,000 cents divided by 3 is 333, and one cent is left. If you round every share on its own, the three get 999 together, and the ledger no longer adds up to zero. So divide whole cents and give away the rest by a fixed rule: 334, 333, 333. The rule must always give the same result, because a refund has to take back exactly these amounts. With a fee it's the same: work out the fee, and the seller gets the rest, not a second rounded number.</p>`],
["The webhook comes before the answer to my own call. Is that a problem?", `<p>Not if both lead to the same place. The answer and the webhook say the same thing: order 7 is captured. Whoever comes first changes the row to "paid" and writes the lines in the ledger, in one transaction. The other one finds "paid" and does nothing. So send both through the same function. Then a webhook can even repair something: if your program crashed before the answer came, it finishes the payment.</p>`]],
myth:[
["I put a transaction around the call. If something fails, the rollback undoes it all", `It undoes your own rows, but not the charge: the card company isn't part of your transaction. It even does harm, because it also deletes the note that you had called. So save "pending" and commit. Then call. Then save the result in a second transaction.`],
["The customer is on the \"Thank you\" page, so the money has arrived", `Anybody can type in the address of that page. And a customer who has paid may close the window before it opens. So this page decides nothing. Send the goods only when your server knows it from the card company itself: from a signed webhook, or because it has asked.`],
["In the ledger I only add lines, so two payments can't get in each other's way", `They can. A customer has 50 euros on her account in the app, and buys two things for 40 euros each at the same moment. Both payments look, both see 50, and both add their line. Now the account is at minus 30. So looking and writing must be one step, for example with a lock on this one account.`],
["To store the smallest unit, I multiply by 100", `Not in every currency. The Japanese yen has no smaller unit in use, so 500 yen are stored as 500. The Kuwaiti dinar has 1,000 parts, so one dinar is stored as 1,000. Store the currency with every amount, and take the number of decimal places from a table.`]]});
// ==== hld.leaderboard ====
MORE({id:"hld.leaderboard",
wk:{t:"What place am I? Ten numbers instead of 100,000 players",
h:`<p>A game has 100,000 players with 0 to 999 points each. Most have few points, only some have many. After every match, the app wants to show the player's place in the world.</p>
<p>A sorted set gives the exact place, but it has to hold every player. Suppose the board is too big for that. (We take 100,000 players here so that you can check the numbers. Think of a billion.) How close do you get with ten numbers? Ben has 20 points. What is his place?</p>`,
steps:[
["1. The slow way: count everybody who has more", `<p>Go through all players and count those with more than 20 points. There are 72,410 of them, so Ben is in place 72,411. That is exact. But for one answer you have looked at 100,000 numbers. If 1,000 players ask every second, that makes 100 million comparisons a second.</p>
<p>And Ben only wants to know roughly where he stands. Whether it is place 72,411 or 73,000 makes no difference to him.</p>`],
["2. What to carry along: how many, not who", `<p>Keep ten counters, one for each group of 100 scores (a score bucket). The first one counts the players with 0 to 99 points, the next one those with 100 to 199, and so on. If a player goes from 90 to 130 points, one counter goes down by 1 and the next one goes up by 1. That is all.</p>
<table class="trace"><tr><th>points</th><th>players</th><th>ahead of this group</th></tr>
<tr><td>0 to 99</td><td>46,416</td><td>53,584</td></tr>
<tr><td>100 to 199</td><td>12,065</td><td>41,519</td></tr>
<tr><td>200 to 299</td><td>8,463</td><td>33,056</td></tr>
<tr><td>300 to 399</td><td>6,737</td><td>26,319</td></tr>
<tr><td>400 to 499</td><td>5,690</td><td>20,629</td></tr>
<tr><td>500 to 599</td><td>4,973</td><td>15,656</td></tr>
<tr><td>600 to 699</td><td>4,447</td><td>11,209</td></tr>
<tr><td>700 to 799</td><td>4,041</td><td>7,168</td></tr>
<tr><td>800 to 899</td><td>3,717</td><td>3,451</td></tr>
<tr><td>900 to 999</td><td>3,451</td><td>0</td></tr></table>`],
["3. The first estimate", `<p>Ben is in the first group. So the 53,584 players of the nine higher groups are ahead of him. And in his own group? Suppose that the players are spread evenly over the 100 scores from 0 to 99. Of these scores, 79 are higher than 20 (21 to 99), so 79% of the 46,416 players are ahead of him too. Together that makes place 90,254.</p>
<p>But he is in place 72,411. The app would put him almost 18,000 places too far back. What went wrong?</p>`],
["4. Cut the players, not the points", `<p>Nearly half of all players are in the first group, and most of them have hardly any points. There "spread evenly" is wrong. And because the group is so big, the mistake is big too.</p>
<p>So don't cut the points into ten equal parts. Cut the <b>players</b>: every group gets 10,000 of them. Sort all players once, or a sample of them, and note the points at every tenth of the way. Here that gives the borders 0, 1, 8, 27, 64, 125, 216, 343, 512 and 729. Where many players stand close together, the groups are now narrow.</p>
<table class="trace"><tr><th>points</th><th>exact place</th><th>points cut</th><th>players cut</th></tr>
<tr><td>3</td><td>84,126</td><td>98,144</td><td>85,715</td></tr>
<tr><td>20</td><td>72,411</td><td>90,254</td><td>73,159</td></tr>
<tr><td>90</td><td>55,021</td><td>57,762</td><td>55,575</td></tr>
<tr><td>300</td><td>32,983</td><td>32,990</td><td>33,308</td></tr>
<tr><td>980</td><td>638</td><td>657</td><td>702</td></tr></table>
<p>Ben is now in the group from 8 to 26. The seven groups above it have 70,000 players. In his own group, 6 of the 19 scores are higher than 20, so about 3,158 of its 10,000 players are ahead of him too. That makes place 73,159, only 748 off. An answer can never be wrong by more than one group. With more groups, it gets closer still.</p>`],
["5. The code", `<pre><code class="py">from bisect import bisect_right

N = 100_000
points = [1000 * i ** 3 // N ** 3 for i in range(N)]     # 0 to 999

def count(borders):                  # how many players in each group
    size = [0] * len(borders)
    for p in points:
        size[bisect_right(borders, p) - 1] += 1
    return size

def place(p, borders):
    size = count(borders)            # real systems keep the counters
    g = bisect_right(borders, p) - 1              # my group
    end = [*borders, 1000][g + 1]
    share = (end - 1 - p) / (end - borders[g])    # ahead of me in it
    return round(sum(size[g + 1:]) + share * size[g]) + 1

by_points = list(range(0, 1000, 100))
ranked = sorted(points)
by_players = [ranked[i] for i in range(0, N, N // 10)]
place(20, by_points), place(20, by_players)  # -&gt; (90254, 73159)</code></pre>`],
["6. The top has to be exact", `<p>Look at the last row of the table. Place 702 instead of 638 is a small mistake, but at the top people know who is just ahead of them. They would notice at once. So use both. The best 10,000 players are in a sorted set, with their exact places. All the others are only counted.</p>
<p>That is a good answer when a board gets too big: <b>exact at the top, roughly right for the rest</b>. For the rest you can also write "better than 27% of all players". That says more than a long number, and it doesn't jump with every match.</p>`],
["7. Cost, and the cases to test", `<p>One answer adds up ten numbers. A new score changes at most two counters. And ten counters need the same memory, however many players there are. (Each player's own points are in the database anyway.) But with time people collect points, and the groups become uneven. So work out the borders again from time to time, for example every night.</p>
<p>Test a score exactly on a border, the lowest and the highest one. Test that the place never gets worse when somebody gets more points. Test many players with the same score: then two borders can be equal, and a group stays empty. And compare some hundred players with the slow way from step 1.</p>`]]},
faq:[
["How does a sorted set know my place without counting everybody?", `<p>It is built like a railway with several lines. On the lowest line, the train stops at every player. On the line above, it stops only at some of them, and on the next one at even fewer. At every stretch it is written how many players it passes. On the way to you, the set takes the fastest line as far as it can, then changes to a slower one, and adds up these numbers. Even with a million players, that takes only a few dozen steps. (The name for it is skip list.)</p>`],
["The answer to \"50 more points for Ana\" is lost. May I send it again?", `<p>Not just like that. If the first message has arrived, Ana gets 100 points. "Add 50" does something new every time. There are two ways out. Give every match a number, and remember which numbers have been counted already. Or work out the new total in your database and send "Ana has 1,250 points". You can repeat that as often as you like, because the same total twice changes nothing. And if points only ever go up, keep the higher of two totals. Then a late message does no harm either.</p>`],
["Do I need a board of its own for the friends of every player?", `<p>No. Somebody has perhaps 200 friends. Get the scores of these 200 in one request and sort them in your program: that is done in a moment. If every player had a stored board of friends, each match would have to be written into 200 boards, and most of them nobody would look at. So the rule is: store a sorted list if many people ask for the same one. If it is short and only one person wants it, make it when it is needed.</p>`],
["A match starts on Sunday at 23:58 and ends on Monday. Which week does it count for?", `<p>That is up to you, but decide it before the first week ends, and write it into the rules. A simple rule: the end of the match counts, by the clock of the server and not of the phone. The week begins at the same moment for all players on one board, for example at midnight UTC. Every week has its own key, so a score that comes in late still goes to the old board. That is why you announce the winners a little later.</p>`],
["The phone knows the score. Why can't it just tell the server?", `<p>Because the phone belongs to the player. Anybody can send your server the message "I have 999,999 points", without playing at all. So the server works out the points itself, from what happened in the match. If that isn't possible, it checks at least what can be true: how many points are possible in three minutes? A score that looks strange stays off the board until somebody has checked it.</p>`]],
myth:[
["The top 10 is the most expensive part, because everybody looks at it", `It is the cheapest, because everybody gets the same answer. Work it out once a second and keep it in a cache. Then 10,000 questions in that second cost the board no more than one. The expensive part is "What place am I?", because the answer is different for every player.`],
["A normal database is always too slow for a leaderboard", `With an index on the points, the top 10 is quick: these rows stand at one end of the index. What takes long is a player's place, because the database counts everybody who is ahead. With a few thousand players, even that is no problem. So for a small game, or for only a top 10, a table with an index is enough.`],
["The scores are in Redis, so they are safe", `Redis keeps them in memory. After a crash, the last changes may be missing, and with some settings everything is gone. So the matches are also written to a database, and the board can be built again from there. The board is a fast copy, not the original.`],
["A Count-Min sketch knows which items are the top 10", `It can only answer one question: "About how often did X come?" It has no list of names. So keep a short list of the best so far next to it. Whenever an item comes by, ask the sketch for its count, and see whether it belongs on the list.`]]});
// ==== hld.ratelimiter ====
MORE({id:"hld.ratelimiter",
wk:{t:"One trip to Redis for every request? Fetch permits in batches",
h:`<p>A customer may send 6 requests a minute. They arrive at three gateways, A, B and C, and the counter is in Redis. Every question to Redis is a trip over the network. With a million requests a second, that would be a million trips a second. Can the gateways ask less often, and still keep to the limit?</p>
<p>(6 is a small number, so that you can follow every step. Real numbers come in step 6.)</p>`,
steps:[
["1. The two simple ways", `<p><b>Ask every time.</b> Then the limit is exact. But 7 requests need 7 trips, and every request has to wait for its answer.</p>
<p><b>Never ask.</b> Then each gateway counts alone up to 6, and the customer can get 18 requests through, three times as many as allowed.</p>
<p>The first way is right but needs many trips. The second one needs none but is wrong. So look for something in between.</p>`],
["2. Fetch a few permits in advance", `<p>Think of a strip of tickets. A gateway that has no permit left fetches <b>two at once</b>, and Redis notes that they are given out. One is for this request. The other one waits for the next request, which then needs no trip. So every gateway carries one number along: <b>how many permits do I have left?</b></p>
<p>Redis never gives out more than 6 permits for one minute. So the customer never gets more than 6 requests through, however they are spread.</p>`],
["3. Trace it: the requests are spread evenly", `<table class="trace"><tr><th>request</th><th>at</th><th>trip</th><th>left there</th><th>let in?</th></tr>
<tr><td>1</td><td>A</td><td>gets 2</td><td>1</td><td>yes</td></tr>
<tr><td>2</td><td>B</td><td>gets 2</td><td>1</td><td>yes</td></tr>
<tr><td>3</td><td>C</td><td>gets 2</td><td>1</td><td>yes</td></tr>
<tr><td>4</td><td>A</td><td>none</td><td>0</td><td>yes</td></tr>
<tr><td>5</td><td>B</td><td>none</td><td>0</td><td>yes</td></tr>
<tr><td>6</td><td>C</td><td>none</td><td>0</td><td>yes</td></tr>
<tr><td>7</td><td>A</td><td>gets 0</td><td>0</td><td>no</td></tr></table>
<p>6 requests got in and the 7th was refused, just as it should be. And 4 trips were enough instead of 7.</p>`],
["4. The same limit, but most requests go to A", `<table class="trace"><tr><th>request</th><th>at</th><th>trip</th><th>left there</th><th>let in?</th></tr>
<tr><td>1</td><td>A</td><td>gets 2</td><td>1</td><td>yes</td></tr>
<tr><td>2</td><td>B</td><td>gets 2</td><td>1</td><td>yes</td></tr>
<tr><td>3</td><td>C</td><td>gets 2</td><td>1</td><td>yes</td></tr>
<tr><td>4</td><td>A</td><td>none</td><td>0</td><td>yes</td></tr>
<tr><td>5</td><td>A</td><td>gets 0</td><td>0</td><td>no</td></tr></table>
<p>The 5th request is refused, although only 4 got in and 6 are allowed. What happened? B and C still have one permit each. They are given out, but nobody uses them, and A can't know that. So the limit is never broken, but sometimes the "no" comes too early.</p>`],
["5. The code", `<pre><code class="py">def run(requests, limit, batch):
    given, trips, passed, left = 0, 0, 0, {}
    for gateway in requests:
        if not left.get(gateway):         # no permit left: ask Redis
            trips += 1
            left[gateway] = min(batch, limit - given)
            given += left[gateway]
        if left[gateway]:
            left[gateway] -= 1
            passed += 1
    return passed, trips

run("ABCABCA", 6, 2), run("ABCAA", 6, 2)  # -&gt; ((6, 4), (4, 4))</code></pre>
<p>Looking at <code>given</code> and raising it must be one single step in Redis, for example a small script. Otherwise two gateways could fetch the same last permits.</p>
<p>And when nothing is left, this code still asks again for every request. A real gateway remembers the 0 until the minute is over. Otherwise a customer who sends far too much causes a trip each time.</p>`],
["6. How big may a batch be?", `<p>Now take 40 gateways. How many trips does it take to give out the whole limit? And how many permits can get stuck? The worst case: 39 gateways have fetched a batch and used only one permit of it, and all other requests go to the last one.</p>
<table class="trace"><tr><th>limit</th><th>batch</th><th>trips</th><th>stuck at most</th></tr>
<tr><td>100</td><td>1</td><td>100</td><td>0</td></tr>
<tr><td>100</td><td>10</td><td>10</td><td>90</td></tr>
<tr><td>60,000</td><td>1</td><td>60,000</td><td>0</td></tr>
<tr><td>60,000</td><td>100</td><td>600</td><td>3,861</td></tr>
<tr><td>60,000</td><td>1,000</td><td>60</td><td>38,961</td></tr></table>
<p>With a limit of 100 and batches of 10, ten gateways take everything, and the other 30 refuse immediately. In the worst case only 10 requests get in. But with a limit of 60,000 and batches of 100, at most about 6% gets stuck, and 600 trips do the work of 60,000.</p>
<p>A simple rule: keep gateways × batch below a tenth of the limit. Then less than a tenth can get stuck. A small limit gets no batches, and it needs none: 100 trips a minute are little work, and many small counters can be spread over several Redis servers.</p>`],
["7. The other direction, and the cases to test", `<p>It also works the other way round: let the requests in, count them in the gateway, and tell Redis afterwards. Then nobody is refused too early. But a few too many get in (the overshoot), because no gateway knows what the others have just counted. So ask which mistake is worse. A customer who pays for 60,000 must not be stopped at 56,000. A password check should rather stop too early.</p>
<p>Test the start of a new minute: old permits must be thrown away, or they come on top of the new ones. Test a gateway that crashes: its permits are lost, but nothing else happens. And test a limit that is smaller than one batch.</p>`]]},
faq:[
["INCR and EXPIRE are two commands. What if the gateway crashes in between?", `<p>EXPIRE is usually sent only after the first INCR. If it gets lost, the key never expires. If the minute is part of the name, such as "user 42, minute 1031", that is only rubbish: nobody asks for this minute again, but the key stays in memory. If the name is just "user 42", it is worse. The counter never goes back to 0, so after 100 requests the customer is locked out forever. So put both commands into one script. Redis runs a script as a whole, and nothing can get in between.</p>`],
["Every gateway has its own clock. Whose minute counts?", `<p>The minute of the shared store. Suppose the clock of gateway A is 3 seconds fast. Then A counts under "minute 1032" while the others still count under 1031. For these 3 seconds the customer has two counters, and can get more than the limit. So leave the minute out of the name, and let the key end 60 seconds after the first request: then only Redis measures the time. If a script needs the time itself, as for a token bucket, it should ask Redis for it, not the gateway.</p>`],
["What if Redis isn't dead, only slow?", `<p>That is worse. If it has crashed, the gateway usually gets an error immediately and can decide. If it is slow, every request waits for it, and soon your whole API is slow because of a helper. So give the question a time limit, for example 10 milliseconds. After that, the gateway decides alone. It can let the request in, but with a rough limit of its own, so that a program gone wild is still stopped. And if many questions fail, it stops asking for a few seconds.</p>`],
["I have one limit per second and one per minute. In which order do I check them?", `<p>Read both first, and count only if both say yes. Otherwise this happens: the counter for the second says yes and goes up. Then the one for the minute says no. The request is refused and has still used something up. So one script does it all: read, decide, count. In a Redis cluster, the keys of one script must belong together: they need the same <b>hash slot</b>. So put the customer in braces: <code>{42}:second</code> and <code>{42}:minute</code>. The cluster works out the slot only from the part in braces.</p>`],
["Why not send each customer to the same gateway every time? Then it could count alone.", `<p>You can, and it saves the trip. But the load balancer must know the customer before it chooses a gateway, so it has to read the API key. When a gateway restarts, its counters are gone. When one is added, some customers move and start again at 0. For a limit per minute, that may be all right. The bigger problem is a very big customer. All the requests land on one gateway, and the other 39 can't help.</p>`]],
myth:[
["If every customer keeps to the limit, my servers can't be overloaded", `They can. If 10,000 customers may send 100 requests a minute each, that is up to a million a minute together. Such a limit shares things out fairly, but it doesn't know how much your servers can bear. For that you also need one limit for all of them together, or a server that refuses work when it is too busy.`],
["I divide the limit by the number of gateways. Then nobody has to share", `Only if the requests are spread evenly. But many clients keep one connection open, and some load balancers then send all their requests to the same gateway. If 40 gateways share a limit of 100 like this, that client is stopped after 2 or 3 requests.`],
["With more Redis servers, every counter gets faster", `They help if you have many customers, because the counters are spread over them. But the counter of one customer is one key, and it lives on one server. If this customer is huge, the other servers can't help. Then fetch permits in batches, or split this counter into several.`],
["The same counter is good enough for the monthly bill", `A limit may be a little wrong. Its counter may even get lost when Redis restarts, and a minute later all is well again. A bill must be right. So count for the bill separately, from a list of all requests that is stored safely.`]]});
// ==== hld.llmapp ====
MORE({id:"hld.llmapp",
wk:{t:"The model reads the whole chat again every time: what does that cost?",
h:`<p>A model remembers nothing between two requests. So with every question it has to read the whole chat again: first the instructions, then all old questions and answers, then the new question. What does a long chat cost, and how can you make it cheaper?</p>
<p>Example numbers: the instructions have 1,000 tokens, each question 100 and each answer 400. A question with its answer is one <b>turn</b>, so a turn has 500 tokens.</p>`,
steps:[
["1. The obvious way: send everything", `<table class="trace"><tr><th>turn</th><th>sent</th><th>sum so far</th></tr>
<tr><td>1</td><td>1,100</td><td>1,100</td></tr>
<tr><td>2</td><td>1,600</td><td>2,700</td></tr>
<tr><td>3</td><td>2,100</td><td>4,800</td></tr>
<tr><td>10</td><td>5,600</td><td>33,500</td></tr>
<tr><td>100</td><td>50,600</td><td>2,585,000</td></tr></table>
<p>Every request is 500 tokens longer than the one before, because the last answer and the new question are added. So the sum grows much faster than the chat: 10 times as many turns need 77 times as many tokens. The chat itself has only 51,000 tokens in the end. But the model has read 2.6 million. (Some services can keep the chat for you. Then you send less, but the model still reads all of it, and you pay for that.)</p>`],
["2. Two ways to save, and what to carry along", `<p><b>Send less.</b> Leave out the oldest turns. What was said long ago often doesn't matter any more.</p>
<p><b>Use the cache.</b> Many services keep their work on a request for a while (prompt caching). If the next request begins with exactly the same text, that part costs much less. But they compare from the front, and they stop at the first difference. So carry one number along: <b>how many tokens at the front are the same as in the last request?</b> Only these get the lower price.</p>`],
["3. Trace it: always send the last two turns", `<table class="trace"><tr><th>turn</th><th>old turns</th><th>sent</th><th>same</th><th>new</th></tr>
<tr><td>1</td><td>none</td><td>1,100</td><td>0</td><td>1,100</td></tr>
<tr><td>2</td><td>1</td><td>1,600</td><td>1,100</td><td>500</td></tr>
<tr><td>3</td><td>1, 2</td><td>2,100</td><td>1,600</td><td>500</td></tr>
<tr><td>4</td><td>2, 3</td><td>2,100</td><td>1,000</td><td>1,100</td></tr>
<tr><td>5</td><td>3, 4</td><td>2,100</td><td>1,000</td><td>1,100</td></tr>
<tr><td>6</td><td>4, 5</td><td>2,100</td><td>1,000</td><td>1,100</td></tr></table>
<p>Now no request has more than 2,100 tokens. But look at turn 4. Turn 1 has been dropped, so after the instructions comes turn 2, where turn 1 was before. That is the first difference, and everything behind it counts as new. From now on this happens every time.</p>`],
["4. Trace it: cut rarely, but more at once", `<p>Let the chat grow to four old turns. Only when there are more, cut it back to two.</p>
<table class="trace"><tr><th>turn</th><th>old turns</th><th>sent</th><th>same</th><th>new</th></tr>
<tr><td>1</td><td>none</td><td>1,100</td><td>0</td><td>1,100</td></tr>
<tr><td>2</td><td>1</td><td>1,600</td><td>1,100</td><td>500</td></tr>
<tr><td>3</td><td>1, 2</td><td>2,100</td><td>1,600</td><td>500</td></tr>
<tr><td>4</td><td>1, 2, 3</td><td>2,600</td><td>2,100</td><td>500</td></tr>
<tr><td>5</td><td>1, 2, 3, 4</td><td>3,100</td><td>2,600</td><td>500</td></tr>
<tr><td>6</td><td>4, 5</td><td>2,100</td><td>1,000</td><td>1,100</td></tr>
<tr><td>7</td><td>4, 5, 6</td><td>2,600</td><td>2,100</td><td>500</td></tr>
<tr><td>8</td><td>4, 5, 6, 7</td><td>3,100</td><td>2,600</td><td>500</td></tr>
<tr><td>9</td><td>7, 8</td><td>2,100</td><td>1,000</td><td>1,100</td></tr></table>
<p>Turn 6 pays for the cut. But in turns 7 and 8 the front stays the same, so only 500 tokens are new. And the last two turns are always there, just as before.</p>`],
["5. The code", `<pre><code class="py">def chat(keep, most, turns=100):
    start, sent, cost = 1, 0, 0
    for turn in range(1, turns + 1):
        same = sent                # the whole last request
        if turn - start &gt; most:    # too many old turns: cut
            start = turn - keep
            same = 1000            # only the instructions
        sent = 1000 + 500 * (turn - start) + 100
        cost += (sent - same) + same // 10
    return cost

chat(99, 99), chat(10, 10), chat(10, 20)  # -&gt; (304040, 472250, 158960)</code></pre>
<p>Here a reused token costs a tenth of a new one. That is an example too: look at the price list of your service. Some services also charge a little extra for storing, and some store only if you ask for it.</p>`],
["6. Which way is the cheapest?", `<p>The same three ways, for a chat with 100 turns. The cost is given in tokens at the full price:</p>
<table class="trace"><tr><th>old turns</th><th>sent</th><th>cost</th></tr>
<tr><td>all turns</td><td>2,585,000</td><td>304,040</td></tr>
<tr><td>last 10</td><td>582,500</td><td>472,250</td></tr>
<tr><td>10 to 20</td><td>803,000</td><td>158,960</td></tr></table>
<p>"Always the last 10" sends the fewest tokens, and yet it costs the most, because it spoils the cache in almost every turn. The third way costs only a third of that, and the model even knows more of the chat. So <b>cut rarely, and then cut a lot</b>.</p>
<p>Without a cache, the second way would be the cheapest. So calculate with the numbers of your own service. Writing the answers costs the same in all three ways, so it is left out here.</p>`],
["7. What else to test", `<p>Test a user who comes back after a break. Many caches forget a chat after some minutes without a new question, and then everything counts as new once. Test what happens when the time of day stands at the top of the instructions: then the front is different in every request, and nothing is ever reused. Put such things at the end. And a beginning that is too short isn't stored at all: the manual says how long it must be.</p>
<p>What you cut is forgotten. So put a short summary in its place. A model has to write that summary too: one more reason to cut rarely.</p>`]]},
faq:[
["I stream the answer, but the text still appears all at once. Why?", `<p>Something on the way collects the pieces first. Often it is a proxy in front of your server: nginx, for example, buffers answers unless you tell it not to. A step that compresses the answer can do the same. So switch buffering off for this address. For nginx, your server can send the header <code>X-Accel-Buffering: no</code>. Then check your own code: does it really send each piece as soon as it has it? <code>curl -N</code> shows you the pieces as they arrive.</p>`],
["The user closes the page in the middle of an answer. Does the model go on writing?", `<p>Yes, as long as your server keeps its own request to the model open, and you pay for it. If the user pressed "Stop", cancel that request immediately. But a closed page looks to your server just like a phone that lost the connection in a tunnel, and that user will come back. So let the answer finish and save it. If you also give each piece a number, the page can say which one it got last, and receive the rest.</p>`],
["The answer stops in the middle of a sentence. What went wrong?", `<p>It probably ran out of room. There are two limits: the longest answer that your request allows, and the context window, which the prompt and the answer share. If the prompt nearly fills the window, little is left for the answer. The service tells you the reason at the end, in a field such as <code>stop_reason</code> or <code>finish_reason</code>. So don't only show the text, read this field too. Then your page can offer a "Continue" button. And keep some room free when you build the prompt.</p>`],
["Is prompt caching the same as saving finished answers?", `<p>No. Prompt caching saves the reading. The service has already worked through this beginning and needn't do it again. But the model still writes a new answer, at the full price. If you save finished answers yourself, the model isn't asked at all. That is far cheaper, but the question must be the same, and the answer must not depend on the user or on the chat before. "How do I change my password?" is fine. "Where is my parcel?" is not.</p>`],
["When it gets busy, why not just start more servers?", `<p>You do, but it takes longer than with a normal web server. A model server first has to load the model into the memory of its graphics cards, and that is often many gigabytes. This can take minutes, and sometimes there is no free machine to rent. So plan for these minutes: keep a few spare machines, let requests wait in a queue with an upper limit, send easy questions to a smaller model, and tell people honestly that it is busy.</p>`]],
myth:[
["It knew my name in a new chat, so the model has learned it", `No, the app has written it down. It keeps notes about you in its own database and puts them into the prompt when a new chat starts. The model is the same for everybody, and your chat doesn't change it. That is good for you as the developer: you can show such notes, correct them and delete them.`],
["The window holds a million tokens, so I can always send everything", `The window says what fits, not what is wise. The model has to read it all for every question. That costs money, and the first word comes later. And in a very long text, a model misses a detail more easily. So send what this question needs.`],
["I tell the model to keep other customers' data secret. That is enough", `An instruction is a request, not a lock. A clever question, or a sentence hidden in a document, can get the model to tell what is in its prompt. So such data must not be in there. Your own code first checks what this user may see, and looks up only that.`],
["I can test it like any other function: same question, same answer", `A model picks many of its words partly at random. Even where you can turn that off, small differences can remain, and the next version of the model answers differently again. So don't compare the text word for word. Check what must be true: is the right price in it? Is it in the user's language?`]]});
// ==== hld.datamodel ====
MORE({id:"hld.datamodel",
wk:{t:"The small number next to each chat: what do you store?",
h:`<p>A chat app opens with the list of your chats. Next to each one is a small number: how many messages you haven't read. People open this screen more often than any other. What do you store, so that the number is there at once?</p>
<p>Begin with the access patterns: what is asked, and how often. Take one group with 200 members, on one day (the numbers are made up):</p>
<ul><li>240 messages are written.</li><li>Every member opens the list 40 times. So this group's small number is needed 8,000 times.</li><li>Every member opens the group itself 4 times and reads what is new.</li></ul>`,
steps:[
["1. The obvious way: count when somebody looks", `<p>Store everything once. Each message has the time when it was written. Each member has a <b>mark</b>: the time up to which they have read. When the list opens, the database counts the messages after the mark, with <code>COUNT(*)</code>.</p>
<p>Nothing is stored twice, so nothing can contradict itself. But 60 unread messages are 60 rows to go through. Five minutes later you look again, and the database goes through the same 60 rows again. After a holiday it's thousands of rows, at every look.</p>`],
["2. The obvious copy: a counter for every member", `<p>So store the answer. Each member gets a counter, and the list reads only this one row. That's <b>denormalising</b>: the counter repeats something that the messages already say.</p>
<p>But now somebody has to keep the counters right. Each new message must add 1 for 199 people. The work hasn't disappeared, it has moved from reading to writing. And much of it is for nothing: a counter goes up about six times before its owner looks at it once.</p>`],
["3. What to carry along: two numbers", `<p>When a message arrives, 199 counters go up by 1. That's one piece of news, written down 199 times. So write it down once, for the whole group. Number its messages 1, 2, 3 and so on, and keep the number of the <b>newest</b> one. A member's mark is now a number too: the last message they have read.</p>
<p>With times, the database has to count the messages after the mark. With numbers, it can subtract: <b>unread = newest − mark</b>. A new message changes two rows: the newest number, and the mark of the person who wrote it. (To write, they had the group open. So they have seen everything up to their own message.) Nobody else's row is touched.</p>`],
["4. Trace it", `<p>Two members are enough to see it. The columns Ana and Ben are their marks, and what changes is bold.</p>
<table class="trace"><tr><th>what happens</th><th>newest</th><th>Ana</th><th>Ben</th><th>Ben sees</th></tr>
<tr><td>Ana writes</td><td><b>1</b></td><td><b>1</b></td><td>0</td><td>1</td></tr>
<tr><td>Ana writes</td><td><b>2</b></td><td><b>2</b></td><td>0</td><td>2</td></tr>
<tr><td>Ben opens it</td><td>2</td><td>2</td><td><b>2</b></td><td>0</td></tr>
<tr><td>Ana writes</td><td><b>3</b></td><td><b>3</b></td><td>2</td><td>1</td></tr>
<tr><td>Ben writes</td><td><b>4</b></td><td>3</td><td><b>4</b></td><td>0</td></tr></table>
<p>A message changes two numbers, and never the mark of anybody else. So it costs the same in a group with 1,000 members. The last column isn't stored anywhere. It's worked out when Ben looks: newest − Ben's mark.</p>`],
["5. The code", `<pre><code class="py">class Group:
    def __init__(self, members):
        self.newest = 0
        self.mark = {m: 0 for m in members}

    def write(self, who):
        self.newest += 1
        self.mark[who] = self.newest

    def read(self, who):
        self.mark[who] = self.newest

    def unread(self, who):
        return self.newest - self.mark[who]

g = Group(["Ana", "Ben"])
g.write("Ana")
g.write("Ana")
g.read("Ben")
g.write("Ana")
before = g.unread("Ben")
g.write("Ben")
before, g.unread("Ben")  # -&gt; (1, 0)</code></pre>
<p>That's what Ben sees in the last two rows of the table. In a database, the newest number and the marks are two tables:</p>
<pre><code>chats:   chat, name, newest
  key:   chat
members: who, chat, mark
  key:   who, chat</code></pre>
<p>The second key begins with <code>who</code>, because the screen asks for all chats of one person. With this key, they lie next to each other.</p>`],
["6. Count the whole day", `<p>All three designs show the same numbers. This is what they cost for the group with 200 members:</p>
<table class="trace"><tr><th>design</th><th>rows read</th><th>rows written</th></tr>
<tr><td>count each time</td><td>243,620</td><td>1,040</td></tr>
<tr><td>a counter each</td><td>8,000</td><td>48,796</td></tr>
<tr><td>two numbers</td><td>16,000</td><td>1,280</td></tr></table>
<p>The first design pays when people look. The second pays when people write: 240 times, 199 counters go up. The third pays little on both sides. (The message itself is stored in all three, so it isn't counted here.)</p>
<p>Rows are only a rough measure: rows that lie together are read in one go, and writing one costs more than reading one. But the direction is clear. With 2,000 members, each message costs the second design 1,999 writes. The third still needs two.</p>`],
["7. The cases to test", `<ul><li><b>Somebody joins later.</b> Their mark has to start at the newest number. With 0, they would see thousands of unread messages from before their time.</li>
<li><b>Two messages in the same moment.</b> They must not both become number 5. So don't read the number in your program and write back a larger one. Let the database add the 1 itself, in the transaction that stores the message.</li>
<li><b>Two devices.</b> Your phone has read up to 40. Then your old laptop wakes up and reports 35. A mark may only go up.</li>
<li><b>A deleted message.</b> Its number still counts. Leave a line "message deleted" in its place, and the number is right again.</li></ul>`]]},
faq:[
["When is an index enough, and when do I need a copy?", `<p>An index helps you <b>find</b> rows, but then they still have to be read. "The newest 50 messages of this chat" finds 50 rows and reads 50, so an index is enough. "How many likes does this post have?" finds two million entries and has to count them all. So ask: from how many rows is the answer made? From a few: index. From very many, again and again: store the answer.</p>`],
["How can I tell whether a partition key is good?", `<p>Ask three things. Does the most common question know its value? If not, every machine has to be asked. Are there many different values? With <code>status</code> there are perhaps four, so most stores can spread the work over four partitions at most. And does no value get far more than the others? With <code>country</code>, one big country can keep a single machine busy. For "the messages of this chat", the chat ID usually passes all three.</p>`],
["What if I don't know the questions yet?", `<p>Then store every fact once, in a relational database. A new question is then a new query, and perhaps a new index. In a store that is built around its keys, a new question often needs a new table or a new index, and all the old data has to be copied into it. The less you know about the questions, the more it pays to stay flexible.</p>`],
["Which IDs should I use: 1, 2, 3, or random ones?", `<p>Counting up is fine while one database gives out the numbers. But anybody can read them: a customer who gets order 1,024 today and 1,100 tomorrow can work out how many orders you get. Random IDs (UUID version 4) can be made on any machine without asking, but they are in no order. IDs that begin with the time (UUID version 7) can be made anywhere too, and they sort by time, as far as the clocks of the machines agree. That fits "newest first".</p>`],
["How much of the model do I show in an interview?", `<p>Three to five tables are usually enough. For each one, write the key, the few columns that matter, and the question that it answers: "messages, key: chat and time, for the newest 50". Leave out columns that decide nothing, such as a phone number. Then say which question comes most often, and what you'd copy if it got too slow.</p>`]],
myth:[
["With <code>like_count</code> on the post, I don't need the likes table any more", `The counter says how many, but not who. Without the table, you can't show people which posts they have liked, and you can't stop a second like. And if the counter is wrong one day, there's nothing left to count again. The copy makes reading fast. The original keeps it right.`],
["More indexes make a database faster", `An index helps only the questions it was made for. And a new row normally has to go into every index of the table, so each one makes inserting slower. Have one for each common question, and delete those that nobody uses.`],
["A partition key has to be unique", `If the table has a sort key too, it's the other way round. Many rows share one partition key so that they stay together, for example all messages of one chat. Only the two parts together have to be unique.`],
["A counter column costs almost nothing", `For most posts that's true. But when a post goes viral, all the likes want to change the same row, and they have to wait for each other. Then collect the likes and add them in bundles. Or split the counter into ten parts, and add them up when somebody reads.`]]});
// ==== hld.cap ====
MORE({id:"hld.cap",
wk:{t:"Two doors, one party: may both stay open when the Wi-Fi is down?",
h:`<p>A party in a sports hall has two doors, East and West. At each door somebody counts the guests with a tablet, and the tablets tell each other about every guest over Wi-Fi. So each tablet has a copy of the total. For safety, only 150 people may be inside.</p>
<p>At eight o'clock both tablets say 100. Then the Wi-Fi between the doors breaks down. In the next ten minutes, 20 guests come to East and 50 to West. Nobody goes home yet.</p>
<p>That's a network partition, with two very small servers. Two questions: how many people are inside afterwards? And may both doors stay open?</p>`,
steps:[
["1. The obvious way: one number on each tablet", `<p>Both doors let people in and go on counting. When the Wi-Fi is back, East says 120 and West says 150. The truth is 100 + 20 + 50 = 170. What could a program do with the two numbers?</p>
<table class="trace"><tr><th>rule</th><th>total</th><th>mistake</th></tr>
<tr><td>the newest number wins</td><td>120 or 150</td><td>50 or 20 too few</td></tr>
<tr><td>the larger number wins</td><td>150</td><td>20 too few</td></tr>
<tr><td>add them</td><td>270</td><td>100 too many</td></tr></table>
<p>None of them is right. With the first rule (<b>last-write-wins</b>), the number comes from the door with the last guest, and the guests of the other door are missing. One number can't tell you who counted which guests.</p>
<p>The tablets could also send each other only what's new: +20 and +50. That's right as long as each message arrives exactly once. But on a bad line a reply can get lost, and then the message is sent again. Now the 20 count twice.</p>`],
["2. What to carry along: one number for each door", `<p>Split the total: how many came in at East, and how many at West? Each tablet keeps both numbers, but it only ever raises <b>its own</b>. The other one is what it heard last.</p>
<p>So no number ever goes down, and for each door only one tablet can raise it. If the two tablets have different numbers for East, the larger one must be the newer one. That makes it easy to put them together: take the larger number for East, take the larger number for West, and add the two.</p>`],
["3. Trace it", `<p>The first number is always East, the second is always West.</p>
<table class="trace"><tr><th>what happens</th><th>East's tablet</th><th>West's tablet</th></tr>
<tr><td>before the cut</td><td>70 + 30</td><td>70 + 30</td></tr>
<tr><td>20 come to East</td><td><b>90</b> + 30</td><td>70 + 30</td></tr>
<tr><td>50 come to West</td><td>90 + 30</td><td>70 + <b>80</b></td></tr>
<tr><td>Wi-Fi is back</td><td>90 + <b>80</b></td><td><b>90</b> + 80</td></tr>
<tr><td>message again</td><td>90 + 80</td><td>90 + 80</td></tr></table>
<p>At the end both tablets say 170, and that's the truth. The last row matters too: a message that comes twice changes nothing.</p>`],
["4. The code", `<pre><code class="py">def merge(a, b):
    return {door: max(a[door], b[door]) for door in a}

east = {"East": 90, "West": 30}
west = {"East": 70, "West": 80}
both = merge(east, west)
both = merge(both, west)   # the same message again
sum(both.values())  # -&gt; 170</code></pre>
<p>If you can merge data in any order and as often as you like, and the result is always the same, it's called a CRDT (conflict-free replicated data type). This counter is one of the simplest. The price: one number for each door instead of one for all. And during the cut, both tablets show a total that's too low.</p>`],
["5. The same idea for the limit, and it fails", `<p>Now the second question. When the Wi-Fi breaks down, 50 places are free. East lets in 20 guests and sees 120: fine. West lets in 50 and sees 150: fine too. Both have kept to the rule. But together, 170 people are inside, and that's 20 too many.</p>
<p>The count is perfect. What's broken is the promise "never more than 150". To keep it, each door must know how many guests the other one has let in, and that's exactly what it can't know during a cut.</p>`],
["6. What does each rule cost?", `<p>So it's all about the 50 free places. Each rule hands them out in a different way. 70 guests want to come in:</p>
<table class="trace"><tr><th>who goes on</th><th>places: East + West</th><th>sent away</th><th>too many</th></tr>
<tr><td>both doors (AP)</td><td>50 + 50</td><td>0</td><td><b>20</b></td></tr>
<tr><td>only East (CP)</td><td>50 + 0</td><td><b>50</b></td><td>0</td></tr>
<tr><td>only West (CP)</td><td>0 + 50</td><td><b>20</b></td><td>0</td></tr>
<tr><td>both, half each</td><td>25 + 25</td><td><b>25</b></td><td>0</td></tr></table>
<p>With AP, each door thinks that all 50 places are its own. With CP, only one door goes on, and which one must be clear before the cut. (With more servers, it's the side with the majority.) The last rule shares out the places early, so that each door can decide alone. Its price: West is full, while East still has 5 places.</p>
<p>So ask for each feature: can each side decide alone, and is everything still fine when you put the two together? Likes and shopping carts work like the count, so both sides may go on. Seats, stock and balances work like the limit.</p>
<p>While the Wi-Fi works, the same question comes up in a smaller form. Ask the other door first, and each guest has to wait a moment. Or let the guest in and tell the other door afterwards. That's the second half of PACELC.</p>`],
["7. The cases to test", `<ul><li><b>People go home.</b> Now a number goes down, and the larger one isn't always the newer one. So count two things at each door: came in, and went out. Both only grow.</li>
<li><b>A quiet evening.</b> 10 guests come to East and 15 to West. AP makes no mistake at all, so this test finds nothing. Test with a full hall.</li>
<li><b>A tablet breaks during the cut.</b> The other door has never heard of its new guests, so the total stays too low. What only one side knows isn't safe yet.</li>
<li><b>A third door.</b> It gets a number of its own. It still doesn't matter who hears from whom first.</li></ul>`]]},
faq:[
["\"Eventually consistent\": how long does that take?", `<p>While the line works and no copy is overloaded, usually less than a second. That's how long a change needs to reach the others. During a cut, it takes as long as the cut, and then a little more to catch up. The word itself promises no time. It only says: when the copies can talk again and no new changes come, they all end up the same. So measure how far behind they are, and set an alarm. DNS is slow on purpose: caches may keep an old address for hours.</p>`],
["How does a server know that the line is cut?", `<p>It doesn't. It only notices that no answer comes. The other server could be broken, very slow or cut off, and from outside all three look the same. That's why such a system has a time limit, the timeout. When it runs out, the server has to decide: go on alone (AP) or refuse (CP)? If the timeout is short, every small delay counts as a cut. If it's long, the users wait before anything happens.</p>`],
["On a plane I can pay by card without a connection. Isn't money always CP?", `<p>Many card machines can store a payment and send it when there's a connection again: on a plane, that's after landing. If the bank then says no, the sandwich has been eaten, and usually the seller has the loss. Sellers accept that, because the amounts are small, and selling nothing would cost more. So "money is CP" is a good start, but it isn't a law. Ask what a mistake costs, how often it will happen, and whether you can repair it.</p>`],
["What should people see on the side that refuses?", `<p>Not an empty error page. Switch off only what needs the other side, such as the button "Book", and say so: "You can't book at the moment. Please try again in a few minutes." Whatever may be a little old goes on, for example the photos and the programme, with a note like "as of 10:42". You can also write down a wish and decide later. But then the page must say "requested", not "booked".</p>`],
["Where do I make this choice: in the database or in my code?", `<p>In both. Many databases let you choose for each request. In DynamoDB you can ask for a strongly consistent read, otherwise the answer may be a little old. In Cassandra you say for each read and write how many copies must answer. So one database can serve both kinds of features. Your code decides which request needs what, and what to do if the database says no: try again, show an old value, or tell the user.</p>`]],
myth:[
["In the end, the data is always right again", `"Eventually consistent" only means that all copies say the same in the end. With a bad rule for merging, they all say the same wrong number. And a seat that was sold twice is still sold twice. So plan the merge before the first cut comes, and decide what happens to the second buyer.`],
["During a cut, a CP system is down", `Only the side without a majority refuses. The other side goes on reading and writing. If 1 of 5 servers is cut off, most users notice a short pause at most. So a CP system can answer nearly all the time. It just isn't "available" in the strict sense of CAP, where <b>every</b> working server has to answer.`],
["AP is for data that isn't important", `A shopping cart is very important to a shop: if nobody can add anything, nothing is sold. That's exactly why many shops make it AP. Don't ask how important the data is. Ask which mistake is worse: no answer, or an answer that you have to correct later.`],
["With a really good network, I can have both", `A good network makes cuts rare, but one digger or one wrong setting is enough. And even a perfect line needs time: from London to New York, light in a glass fibre takes more than 25 ms. So a write that waits for an answer from the other side takes more than 50 ms, every single time.`]]});
// ==== hld.queues ====
MORE({id:"hld.queues",
wk:{t:"Tickets at noon: how many workers do you need?",
h:`<p>At noon, the tickets for a concert go on sale. For each order, the shop makes a PDF with the tickets and sends it by email. That takes 4 seconds. The web server can work on 40 requests at the same time. This many orders come in (the numbers are made up):</p>
<ul><li>in the first minute: 900</li><li>in the next three minutes: 1,200, then 600, then 300</li><li>after that: none</li></ul>
<p>What do the customers notice, and what do you build?</p>`,
steps:[
["1. The obvious way: do everything in the request", `<p>A customer presses "Buy". The web server stores the order, makes the PDF, sends the email, and then says "Thank you". So each order keeps one of the 40 places busy for 4 seconds. That's 10 orders a second, or 600 a minute.</p>
<p>In the first minute 900 orders come, but only 600 get done. So 300 people are still waiting for a free place. After the second minute it's 900 people who are looking at a spinning wheel, and the last of them has to wait another minute and a half. Some give up. Others press "Buy" again, and then their order is there twice. And because all 40 places are taken, even somebody who only opens the home page has to join the same line. A PDF that nobody needs this second has closed the whole shop.</p>`],
["2. Split the work: what has to happen now?", `<p>The customer wants to know only one thing at once: "Has my order arrived?" The PDF can come later. So the web server stores the order and puts a message into a queue: "make the tickets for order 12". Say that takes 0.05 seconds. Now the 40 places can take 800 orders a second.</p>
<p>The slow part is done by other programs, the <b>workers</b>. Each one takes a message, works on it for 4 seconds, and takes the next. So one worker manages 15 orders a minute. Begin with 40 workers: together 600 a minute, just like before.</p>`],
["3. What to carry along: how many are waiting", `<p>Go through the time minute by minute, and carry one number along: how many messages are still <b>waiting</b>.</p>
<ul><li>waiting = waiting before + new orders − 600, but never less than 0</li><li>the newest one waits for: waiting ÷ 600 minutes</li></ul>
<p>The second line is the one that people feel. "900 messages are waiting" says nothing, until you know how fast the workers are.</p>`],
["4. Trace it", `<table class="trace"><tr><th>minute</th><th>new orders</th><th>waiting</th><th>the newest waits</th></tr>
<tr><td>1</td><td>900</td><td>300</td><td>30 s</td></tr><tr><td>2</td><td>1,200</td><td>900</td><td>90 s</td></tr>
<tr><td>3</td><td>600</td><td>900</td><td>90 s</td></tr><tr><td>4</td><td>300</td><td>600</td><td>60 s</td></tr>
<tr><td>5</td><td>0</td><td>0</td><td>0 s</td></tr></table>
<p>It's the same work as in step 1, done by just as many hands, and the longest wait is the same: 90 seconds. But now <b>a message is waiting, and not a person</b>. Everybody has read "Thank you" long ago. The home page opens, and nobody has a reason to order twice.</p>`],
["5. The code", `<pre><code class="py">def waits(orders, workers):
    speed = workers * 15         # PDFs a minute
    waiting, log = 0, []
    for new in orders:
        waiting = max(0, waiting + new - speed)
        log.append(waiting * 60 // speed)
    return log                   # in seconds

noon = [900, 1200, 600, 300, 0]
waits(noon, 40)  # -&gt; [30, 90, 90, 60, 0]</code></pre>
<p>That's the last column of the table. Now you can try other numbers of workers before you pay for them.</p>`],
["6. How many workers?", `<table class="trace"><tr><th>workers</th><th>longest wait</th><th>all sent after</th></tr>
<tr><td>20</td><td>360 s</td><td>10 min</td></tr><tr><td>40</td><td>90 s</td><td>5 min</td></tr>
<tr><td>60</td><td>20 s</td><td>4 min</td></tr><tr><td>80</td><td>0 s</td><td>4 min</td></tr></table>
<p>Without a queue you'd have to buy for the busiest minute: 80 places. With a queue you can buy fewer workers and pay with waiting time. Which number is right? That's a question about people, not about machines: how late may this email be? For a concert next month, six minutes are fine, so take 20. For the code that somebody needs to log in, they aren't.</p>`],
["7. The cases to test", `<ul><li><b>Too many orders, all day.</b> With 700 a minute and 40 workers, the queue grows by 100 each minute. After an hour the newest one waits 10 minutes, after two hours 20. A queue carries you over a peak. It doesn't replace workers.</li>
<li><b>Something urgent in the same queue.</b> A login code would stand behind 900 tickets. Give urgent work its own queue and its own workers.</li>
<li><b>A worker dies right after sending the email.</b> It hasn't reported "done" yet. So the message comes back, and the customer gets a second email. That's harmless here, but it wouldn't be with a payment.</li>
<li><b>Nobody is looking.</b> Set an alarm on the age of the oldest message. Their number alone doesn't tell you enough: 900 messages are 90 seconds with 40 workers, and three minutes with 20.</li></ul>`]]},
faq:[
["What if a worker crashes after the job, but before it has noted the ID?", `<p>Then the list of IDs doesn't help: the job is done, and the list doesn't know. If the job only changes your own database, store the change and the ID in <b>one transaction</b>: both or neither. If it calls another service, send the ID along. Many payment providers recognise a repeated ID (an idempotency key) and don't charge again. For an email there's often no such help. Then a rare double is better than none.</p>`],
["How long should the visibility timeout be?", `<p>Longer than the slowest job normally takes. If a job needs 40 seconds and the timeout is 30, a second worker starts the same job, although nobody has crashed. But don't choose hours, just to be safe: after a real crash, the message would lie there all that time. If some jobs take much longer than others, let the worker ask for more time while it's still busy.</p>`],
["How does the user find out that the work is done?", `<p>Write down the state of each job, for example in a table: waiting, running, done or failed. The first answer (202 Accepted) only says "we've got it", with the number of the job. Then the page asks for the state every few seconds, or the server reports it over an open connection. If it takes hours, send an email. And show "failed" as well, or somebody will wait for ever.</p>`],
["Can't I just start a thread in the web server?", `<p>For work that may get lost, yes. But the thread and its list of jobs live in the memory of one server. When that server restarts, perhaps only because of a new version, the open jobs are gone and nobody notices. A queue keeps them outside. If you don't want one more system for that, a table of open jobs in your database can do it, as long as there aren't too many.</p>`],
["What do I put into a message?", `<p>Little: what has to be done, and the ID of the thing. For example: "make small pictures of photo 812". The photo itself belongs in object storage, because queues are made for small messages. The worker looks up the rest when it starts, so it sees the newest state. And add a version number: when you change the format, old messages may still be waiting.</p>`]],
myth:[
["First in, first out, so the jobs are finished in that order", `At best, they are <b>handed out</b> in that order. With three workers, job 2 can be done before job 1, and a job that failed comes back later still. If the order matters, for example for two changes to one account, let one worker do them, one after the other.`],
["Once a message is in the queue, the job is as good as done", `It has only been written down. It can still fail at every try, or wait for hours because all workers are down. So tell people "we've got your order", and not "your ticket has been sent".`],
["More workers always empty the queue faster", `Only until something behind them is full. If 200 workers write to the same database, it can get slower for all of them, and for the web server too. And if the email provider takes 10 emails a second, more workers only produce more errors.`],
["What lands in the dead-letter queue is broken", `Sometimes the message is fine, and the service behind it was down for longer than all the tries together. So read the error first. If the service works again, put these messages back into the queue. Only the really broken ones need a person.`]]});
// ==== hld.api ====
MORE({id:"hld.api",
wk:{t:"From the buttons of an app to its API: a city lends out bikes",
h:`<p>A city lends out bikes, and you design the API for its app. The app has four buttons:</p>
<ol><li>Show the bikes.</li><li>Rent a bike.</li><li>Give it back.</li><li>Show my ride.</li></ol>
<p>Which addresses does your server offer, and what does it answer?</p>`,
steps:[
["1. The obvious way: one address for each button", `<p>Four buttons, four addresses: <code>/getBikes</code>, <code>/rentBike</code>, <code>/returnBike</code> and <code>/getMyRide</code>. The app calls them all with POST. That works.</p>
<p>But an app with 40 buttons then has 40 names, and you have to look up what each of them does. And the programs in between, such as a browser or a cache, can't help you. Say the connection breaks during <code>POST /getBikes</code>. May the browser ask again by itself? May the cache keep the answer for a minute? You can guess it from the name. They only see "POST", and that means: careful, this may change something.</p>`],
["2. Look for the things, not for the actions", `<p>What is this app about? Bikes and rides. So these get the addresses. The HTTP method says what happens to them, and there are only a few methods, each with a fixed meaning.</p>
<p>The hard one is "rent", because that's an action and not a thing. Ask: <b>what is there afterwards that wasn't there before?</b> A ride! So renting a bike means creating a ride. And giving it back means changing this ride: now it has an end, for example at the park.</p>
<table><tr><th>button</th><th>request</th></tr>
<tr><td>show the bikes</td><td><code>GET /bikes</code></td></tr>
<tr><td>rent bike 2</td><td><code>POST /rides</code><br>with <code>{"bike": 2}</code></td></tr>
<tr><td>give it back</td><td><code>PATCH /rides/1</code><br>with <code>{"end": "park"}</code></td></tr>
<tr><td>show my ride</td><td><code>GET /rides/1</code></td></tr></table>`],
["3. What to carry along: three questions", `<p>Ask them about every line of your list.</p>
<ul><li><b>Does it change anything?</b> If not, it's normally a GET. Then every program in between knows that asking again does no harm.</li>
<li><b>What if it arrives twice?</b> This happens, because a connection can break after the server has done its work.</li>
<li><b>What can go wrong, and who has to act?</b> 4xx means: you, the caller, have to do something differently. 5xx means: the people who run the server have to. You can only try again later.</li></ul>`],
["4. Trace it", `<table class="trace"><tr><th>request</th><th>answer</th><th>changed</th></tr>
<tr><td>GET /bikes</td><td>200: 1 free, 2 free</td><td>no</td></tr>
<tr><td>POST /rides bike 2</td><td>201: ride 1</td><td><b>yes</b></td></tr>
<tr><td>POST /rides bike 2</td><td>409: taken</td><td>no</td></tr>
<tr><td>GET /bikes</td><td>200: 1 free, 2 taken</td><td>no</td></tr>
<tr><td>GET /rides/8</td><td>404: no such ride</td><td>no</td></tr>
<tr><td>PATCH /rides/1 end park</td><td>200: bike 2, end park</td><td><b>yes</b></td></tr>
<tr><td>PATCH /rides/1 end park</td><td>200: bike 2, end park</td><td>no</td></tr></table>
<p>The third request comes from somebody else. 409 says exactly what's wrong: your request is fine, but it doesn't fit the way things are at the moment. In the last row, the app gives the bike back a second time. Nothing changes, because the request names a result ("this ride has an end") and not one more action.</p>`],
["5. The code", `<pre><code class="py">bikes = {1: "free", 2: "free"}
rides = {}

def api(method, path, **body):
    kind, _, number = path[1:].partition("/")
    if kind == "bikes":
        return 200, bikes
    if method == "POST":                  # a new ride
        if bikes[body["bike"]] == "taken":
            return 409, "taken"
        bikes[body["bike"]] = "taken"
        rides[len(rides) + 1] = body
        return 201, len(rides)
    ride = rides.get(int(number))
    if ride is None:
        return 404, "no such ride"
    if method == "PATCH" and "end" not in ride:
        ride["end"] = body["end"]         # given back
        bikes[ride["bike"]] = "free"
    return 200, ride

first = api("POST", "/rides", bike=2)
second = api("POST", "/rides", bike=2)
first, second  # -&gt; ((201, 1), (409, 'taken'))</code></pre>
<p><code>partition</code> cuts <code>/rides/1</code> into <code>rides</code> and <code>1</code>. That's all an API is: a method, an address and some data go in, a status and an answer come out.</p>`],
["6. The cases to test", `<ul><li><b>Your own retry.</b> You rent bike 2 in a tunnel. The ride is created, but the answer gets lost. Your app sends the request again, and the server says "taken". Taken by you! With an idempotency key, the server recognises the second request and repeats its first answer: 201, ride 1.</li>
<li><b>"Give it back" arrives late, for the second time.</b> By then, somebody else may have rented bike 2. It must not become free while they are riding it. That's why the code looks first whether this ride has an end already.</li>
<li><b>A bike that doesn't exist.</b> With <code>{"bike": 9}</code>, the code above crashes, and the caller gets a 500. But the mistake is in the request. So check it first, and answer 400.</li>
<li><b>Somebody else's ride.</b> The number in <code>/rides/1</code> is easy to guess. So check for every request whether this ride belongs to the person who asks. If not, answer 404, as if it didn't exist.</li>
<li><b>No bike is free.</b> Say you offer <code>GET /bikes?state=free</code> too. Then the right answer is 200 with an empty list. The question was fine, and the answer is "none". That's not an error.</li></ul>`]]},
faq:[
["What's the difference between 401 and 403?", `<p>401 means: I don't know who you are. Log in, then try again. 403 means: I know who you are, and you're not allowed to do this. Logging in again doesn't help. If even the fact that something exists is a secret, answer 404. So 401 is about who you are, 403 is about what you may do.</p>`],
["POST, PUT or PATCH: which one do I take?", `<p>POST to a list creates something new, and the server chooses its address: <code>POST /rides</code> makes <code>/rides/1</code>. PUT goes to one fixed address and replaces everything there. PATCH changes only the fields that you send. Be careful with PUT: if a profile has five fields and you send two, the other three are gone. For "change my phone number", take PATCH.</p>`],
["What if two people change the same thing at the same time?", `<p>Ana and Ben both open version 7 of a recipe. Ana saves, then Ben saves, and Ana's change is gone. So the server sends the version along with each answer, as an ETag. Whoever saves sends it back in the header <code>If-Match</code>: "only if it's still version 7". For Ana it is. Ben gets 412, loads the new version, and adds his change to that.</p>`],
["How can REST be stateless if I'm logged in?", `<p>"Stateless" doesn't mean that nothing is stored. It means: each request brings along everything that's needed to understand it, for example your token. The server doesn't have to remember your last request. Your data is in the database anyway. That's why any of ten servers can answer you, and why it does no harm when one of them restarts.</p>`],
["If gRPC is faster, why don't we use it everywhere?", `<p>Because the caller isn't always yours. A web page can't speak plain gRPC. It needs a variant, gRPC-Web, and usually a translator in front of your server. You can't read the messages with your eyes or try them out in a browser. And everybody who calls you usually needs your <code>.proto</code> file. Between your own services, none of this hurts much. For strangers, REST with JSON is the easier door.</p>`]],
myth:[
["Idempotent means that I get the same answer every time", `It's about what happens on the server, not about the answer. Delete ride 1, and you get 204. Delete it again, and you may get 404. Two answers, but the result is the same: the ride is gone. So DELETE is idempotent.`],
["Adding something to an API never breaks anybody", `A new field in the answer is safe if the clients ignore what they don't know. But a new <b>required</b> field in the request breaks every old app. And so can a new value: an app that knows only "free" and "taken" doesn't know what to do with "broken".`],
["GraphQL is faster than REST", `It saves trips: a phone gets with one request what would have taken five. But the server still has to collect the same data, and one careless query can ask for thousands of rows. For one small thing, a GET that a cache can answer is usually quicker.`],
["If it sends JSON over HTTP, it's REST", `REST is about how you use HTTP: each thing has an address, and the methods keep their meaning. An API that wants a POST to <code>/api</code> for everything isn't REST, even if it sends JSON. And one that sends a picture for <code>GET /photos/7</code> can be.`]]});
