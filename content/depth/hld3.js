// ==== hld.youtube ====
MORE({id:"hld.youtube",
wk:{t:"Two evenings with a million viewers, and only one hurts",
h:`<p>A video site has 200 edges: CDN servers that stand near the viewers. On Saturday evening, a million people watch the same football final. On Sunday evening, a million people watch a million different videos: a cat, a piano lesson, an uncle's birthday. Say that each video has 1 GB.</p>
<p>How much do your own servers, the origin, have to send on each evening?</p>`,
steps:[
["1. The obvious way: count the viewers", `<p>A million views of 1 GB each make a million GB. That is 1,000 TB, and it is the same on both evenings. Without a CDN this is even right. Your servers send everything, and somebody on the other side of the world waits for every piece.</p>
<p>With a CDN, many people jump to the other extreme: "The edges do the sending, so our servers have nothing to do." That is wrong, too. An edge starts empty. When somebody asks for a video for the first time, the edge has to get it from you.</p>`],
["2. What the origin really sees", `<p>Whatever passes through an edge stays there as a copy. So there is one question for each request: <b>does this edge have the video already?</b> If yes, the edge sends its copy, and you notice nothing. If not, it fetches the video from you once, keeps it, and passes it on.</p>
<p>So your servers don't see viewers. They see how many <b>different</b> videos each edge needs. (In reality this happens for each segment. To keep it short, a video is one piece here.)</p>`],
["3. Trace it, in small", `<p>Two edges, with three viewers each. Saturday:</p>
<table class="trace"><tr><th>edge</th><th>asked for</th><th>has it?</th><th>origin has sent</th></tr>
<tr><td>north</td><td>final</td><td>no</td><td>1</td></tr><tr><td>north</td><td>final</td><td>yes</td><td>1</td></tr>
<tr><td>north</td><td>final</td><td>yes</td><td>1</td></tr><tr><td>south</td><td>final</td><td>no</td><td>2</td></tr>
<tr><td>south</td><td>final</td><td>yes</td><td>2</td></tr><tr><td>south</td><td>final</td><td>yes</td><td>2</td></tr></table>
<p>Sunday:</p>
<table class="trace"><tr><th>edge</th><th>asked for</th><th>has it?</th><th>origin has sent</th></tr>
<tr><td>north</td><td>cat</td><td>no</td><td>1</td></tr><tr><td>north</td><td>piano</td><td>no</td><td>2</td></tr>
<tr><td>north</td><td>chess</td><td>no</td><td>3</td></tr><tr><td>south</td><td>bread</td><td>no</td><td>4</td></tr>
<tr><td>south</td><td>maths</td><td>no</td><td>5</td></tr><tr><td>south</td><td>trains</td><td>no</td><td>6</td></tr></table>
<p>Both evenings have six viewers. On Saturday you send 2 videos, one to each edge, and it would still be 2 with six thousand viewers. On Sunday you send 6, and that number grows with every viewer.</p>`],
["4. The code", `<pre><code class="py">def origin_sends(views):
    edges, sent = {}, 0
    for edge, video in views:
        copies = edges.setdefault(edge, set())
        if video not in copies:
            copies.add(video)      # fetched from you, once
            sent += 1
    return sent

who = ["north"] * 3 + ["south"] * 3
saturday = ["final"] * 6
sunday = ["cat", "piano", "chess", "bread", "maths", "trains"]
evenings = [saturday, sunday]
[origin_sends(zip(who, e)) for e in evenings]  # -&gt; [2, 6]</code></pre>`],
["5. Back to a million", `<p><b>Saturday:</b> one video for each of the 200 edges. That is 200 GB, or 0.2 TB. A single server with a line of 10 Gbit/s sends that in less than three minutes.</p>
<p><b>Sunday:</b> a million different videos, and no edge ever hears the same wish twice. That is 1,000 TB, as if you had no CDN at all.</p>
<p>The same number of viewers, and 5,000 times as much work for you. So for the origin, "how many viewers do we have?" is the wrong question. Ask how many of them want the same thing.</p>`],
["6. A normal evening, and the long tail", `<p>Real evenings lie in between. Say that 900,000 views go to the 1,000 most popular videos, and that people at every edge want all of these. The other 100,000 views go to rare videos that only one person wants. Then you send each popular video 200 times.</p>
<p>You can do better. Put one more cache between the edges and you, an <b>origin shield</b>. The edges ask it first, so you send each video only once.</p>
<table class="trace"><tr><th>you send</th><th>edges only</th><th>with a shield</th></tr>
<tr><td>popular</td><td>200 TB</td><td>1 TB</td></tr>
<tr><td>rare</td><td>100 TB</td><td>100 TB</td></tr>
<tr><td>together</td><td>300 TB</td><td>101 TB</td></tr></table>
<p>Look at what is left. Only one view in ten was for a rare video, and now 99% of your work is for them. That is the <b>long tail</b>. A cache doesn't help here, because nobody asks for these videos twice. You can only make each of them cheaper: with cheap storage, and with fewer versions. Some sites make the extra ones only for the videos that are watched most.</p>`],
["7. Cost, and the cases to test", `<p>An edge can't keep everything. When its disk is full, it usually throws out what nobody has asked for in a long time. So the rare videos go first.</p>
<p>Test the first second of the final. The edges are still empty, and at each of them 5,000 people ask for the same segment at once. An edge must fetch it from you <b>once</b> and let the others wait for it, not ask you 5,000 times. (This is called request collapsing.) A film that is finished can also be brought to the edges in the afternoon. A live match can't.</p>
<p>And test a small video that suddenly becomes famous. At each edge, only the first view is work for you.</p>`]]},
faq:[
["Right after the upload, my video is there only in poor quality. Why?", `<p>Because the small versions are ready first. Each version is a job of its own, and 360p is much less work than 4K. So a site can publish the video as soon as one small version is complete, and add the better ones later. The manifest lists only the versions that exist, so the player never asks for one that is missing. The other way is to wait for all of them. Then the quality is right from the start, but the creator waits longer.</p>`],
["My connection breaks after 18 of 20 GB. Do I have to start again?", `<p>Not with a resumable upload. The file goes up in parts, for example of 10 MB each, and the storage confirms every part. After the break, the app asks: "Which parts do you have?" Then it sends only the rest. At the end it says "that was all", and the storage puts the parts together. Several parts can travel at the same time, which often makes the upload faster. And a break costs you only the parts that were on their way, not the whole evening.</p>`],
["Why does a segment have a few seconds, and not one second or one minute?", `<p>A long segment takes long to load, so the video starts late. And the player changes the quality where a new segment begins, so it reacts slowly when the line gets bad. Very short segments have another price. Each one needs a request of its own. And each has to begin with a complete picture (a keyframe), which takes a lot of data. A few seconds is the middle way.</p>`],
["Why do the neighbours cheer before I see the goal?", `<p>A live stream made of segments is always some seconds behind. It is transcoded, cut into segments and brought to the edges, and normally a segment must be complete before anybody can load it. And your player keeps some segments in reserve, so that a short problem doesn't stop the picture. With segments of 6 seconds and three of them in reserve, that makes 18 seconds already. Shorter segments bring you closer to the game, but then the reserve is smaller, too. The neighbours probably get the picture in another way, for example with an aerial.</p>`],
["A film in 20 languages: does the site store 20 videos?", `<p>No. The picture, the sound and the subtitles can be separate tracks, and each track is cut into segments. The manifest lists them all. The player loads the picture from one track and the sound from another, and plays them together. So a new language costs only one more sound track, and that is small next to the picture. It also helps on a bad line: the player can take a worse picture and still keep the good sound.</p>`]],
myth:[
["Streaming needs special servers that send without a break", `The player loads small files one after the other, with normal HTTPS requests. For the server, a segment is a file like any photo. That is why a normal CDN can keep the pieces. And it is why you can jump to minute 40: the player asks for that file next.`],
["1080p is 1080p: it always looks equally good", `1080 is only the height of the picture in dots. How good it looks depends on the bitrate, too: how much data there is for each second. With too little, even 1080p is full of blocks. A newer codec needs less data for the same picture, but more computing time to make it.`],
["With a fast line, the picture must be sharp from the first second", `The player doesn't know your speed yet. Many players start with a small version, because it arrives quickly and the video can begin. They measure how fast it came, and then take a better version for the next segments.`],
["The more the player loads ahead, the better", `A reserve helps when the line gets bad. But many people stop before the end, and then all that was loaded and not watched was for nothing. The site has paid for sending it, and maybe your data plan has, too. So players usually load only a short way ahead.`]]});
// ==== hld.uber ====
MORE({id:"hld.uber",
wk:{t:"Two drivers at one door: who said yes in time?",
h:`<p>A rider needs a car. The app offers the trip to Dia first, and she has 10 seconds to say yes. If nothing comes, the trip is offered to Eli.</p>
<p>Dia says yes at second 9. But she is in a tunnel, her phone has no signal, and her yes reaches the server only at second 12. Eli says yes at second 14. Who drives?</p>`,
steps:[
["1. The obvious way: whoever says yes gets the trip", `<p>A yes comes in. The server writes this driver into the trip and answers: "It's yours, drive there."</p>
<table class="trace"><tr><th>second</th><th>what happens</th><th>the trip says</th><th>on the way</th></tr>
<tr><td>0</td><td>offer 1 goes to Dia</td><td>offer 1 is open</td><td>nobody</td></tr>
<tr><td>10</td><td>time is over: offer 2 to Eli</td><td>offer 2 is open</td><td>nobody</td></tr>
<tr><td>12</td><td>Dia says yes</td><td>Dia</td><td>Dia</td></tr>
<tr><td>14</td><td>Eli says yes</td><td>Eli</td><td>Dia and Eli</td></tr></table>
<p>Two cars are driving to one rider. The trip belongs to Eli, because his yes came last. Dia drives for nothing, and nobody tells her.</p>
<p>The reservation from the lesson doesn't help here. It makes sure that one <b>driver</b> doesn't get two riders. This is the other way round: one <b>rider</b> gets two drivers.</p>`],
["2. Where does the second driver come from?", `<p>From the time limit. You can't do without it: if Dia's phone were switched off, the rider would wait forever. But when the time is over, the server knows only that it has heard nothing. Did Dia not want the trip? Or is her yes still on its way? It can't tell.</p>
<p>So with a time limit, a yes can always come too late. You can't prevent that. But you can <b>recognise</b> it.</p>`],
["3. What to carry along: the number of the offer", `<p>Each offer gets a number: 1 for Dia, 2 for Eli. The trip remembers which one is open. And each yes says which offer it belongs to. Then the rule is short: <b>only a yes to the open offer counts</b>.</p>
<p>Why not "the first yes wins"? Then the trip would go to Dia at second 12. But her reservation ended at second 10. Since then she may have said yes to another trip, and now she would have two.</p>
<p>And couldn't her phone send the time along, to show that she was in time? That wouldn't help. The clock of a phone can be wrong, and Eli has been asked already. A clear rule is worth more here than a fair one.</p>`],
["4. Trace it again", `<table class="trace"><tr><th>second</th><th>what happens</th><th>the trip says</th><th>on the way</th></tr>
<tr><td>0</td><td>offer 1 goes to Dia</td><td>offer 1 is open</td><td>nobody</td></tr>
<tr><td>10</td><td>time is over: offer 2 to Eli</td><td>offer 2 is open</td><td>nobody</td></tr>
<tr><td>12</td><td>Dia says yes to 1: too late</td><td>offer 2 is open</td><td>nobody</td></tr>
<tr><td>14</td><td>Eli says yes to 2</td><td>Eli</td><td>Eli</td></tr></table>
<p>Dia's app shows "Sorry, your time was over", and she is free for the next trip. Only one car is on the way.</p>`],
["5. The code", `<pre><code class="py">class Trip:
    def __init__(self):
        self.offer, self.driver = 0, None

    def next_offer(self, after):
        if self.offer != after or self.driver is not None:
            return None                  # closed already, or taken
        self.offer += 1
        return self.offer

    def yes(self, driver, number):
        if number != self.offer:
            return "too late"
        if self.driver is None:
            self.driver = driver         # the first yes wins
        return "yours" if self.driver == driver else "too late"

trip = Trip()
trip.next_offer(after=0)                 # to Dia
trip.next_offer(after=1)                 # her time is over: to Eli
answers = [("Dia", 1), ("Eli", 2), ("Eli", 2)]
[trip.yes(*a) for a in answers]  # -&gt; ['too late', 'yours', 'yours']</code></pre>
<p>Eli's app sends its yes twice here, because the first answer got lost on the way back. That does no harm: both times it hears "yours".</p>
<p>And look at <code>next_offer</code>: it asks the same question. If Dia has said yes just before her time is over, it returns <code>None</code>, and nobody else is asked. And if two servers notice at the same moment that her time is over, only one of them gets a new number.</p>`],
["6. One place decides", `<p>A big system has many servers, and two answers can reach two of them at the same moment. So the check must happen where the trip is stored: in the database. There, checking and writing are one step:</p>
<pre><code>UPDATE trips
SET driver = 'Eli'
WHERE id = 7 AND offer = 2
  AND driver IS NULL;</code></pre>
<p>Then look at how many rows have changed. One: the trip is Eli's. None: the offer is closed, or somebody has the trip already, perhaps Eli himself. The database lets only one change at a time into a row, so there can't be two winners. The next offer is opened in the same way, with <code>offer = offer + 1</code>.</p>`],
["7. Cost, and the cases to test", `<p>A yes costs one small write. The waiting costs more: each driver who doesn't answer takes 10 seconds of the rider's time. So some systems ask three drivers at once. All three get the same number, and the first yes wins. The code above can do that already.</p>
<p>Test a yes that comes at the very moment when the time is over. Test three drivers with the same number. Test a night when nobody else is near: after her 10 seconds, Dia's offer has to be closed all the same, because she may have another trip by then. And test a rider who cancels while Eli is still thinking: that has to close the offer, too. Otherwise Eli drives to somebody who doesn't need him any more.</p>`]]},
faq:[
["I can see a car right next to me. Why does another one come?", `<p>Perhaps it is busy, or it has to turn round first. But there is one more reason: many systems collect the requests of a few seconds and plan them together. Say that car A needs 2 minutes to you and 3 to Bo. Car B needs 3 minutes to you and 10 to Bo. If you get A, you two wait 2 + 10 = 12 minutes. If Bo gets A, it is only 3 + 3 = 6. You wait one minute longer, and Bo seven minutes less.</p>`],
["A position can be 4 seconds old. Isn't that too old?", `<p>Mostly not. At 50 km/h, a car drives about 56 metres in 4 seconds, and that hardly changes who is nearest. If every phone sent its position each second, the servers would have four times the work, and the batteries would be empty sooner. A phone that has gone silent is the bigger problem. If you hear nothing for half a minute, for example, take the driver out of the index. Otherwise you offer trips to somebody who isn't there any more.</p>`],
["Five million drivers in memory: does that fit?", `<p>Easily. You keep only the newest position of each driver. Say 100 bytes for each: that is 500 MB, less than the memory of a phone. The space isn't the problem. The 1.25 million writes a second are, and that is why the work is divided over many servers, by region. If one of them crashes, its positions come back by themselves: each phone sends the next one within 4 seconds.</p>`],
["Why isn't the trip offered to all drivers nearby at once?", `<p>Then thirty phones would ring, one driver would get the trip, and 29 people would have been disturbed for nothing. After a few evenings like that, nobody looks any more. And the fastest finger isn't the nearest car. So an offer goes to one driver, or to a few. The price is time: each driver who doesn't want it costs the rider some seconds. Where there are few cars, asking several at once can be the better choice.</p>`],
["I'm at the border of two regions. Which server knows my drivers?", `<p>Each of them knows some. A cell belongs to exactly one server, but the nine cells around you can belong to two. So the search asks both, puts the answers together and sorts them. You notice nothing. But it costs one more request. So good borders run where few people order a car, for example between two towns, and not through the middle of one.</p>`]],
myth:[
["While a driver is thinking, the row in the database is locked", `That would be dangerous: for ten seconds, everybody else who needs this row would have to wait. A reservation is only an entry, such as "asked until 12:00:10". Writing it takes a moment, and then nothing is locked. When the time is over, the entry doesn't count any more.`],
["Only a free driver can get the next trip", `One driver ends a trip round the corner in two minutes. Another one is free, but at the other end of town. The first can be with you sooner. So many systems offer the next trip before the last one is over. For that, they have to know when and where it will end.`],
["The ride can end only when the payment has gone through", `The trip and the payment each have a state of their own. The trip is over when the rider gets out, even if the bank doesn't answer. The payment follows in the background, and is tried again if necessary.`],
["One server for each city divides the work fairly", `On a Friday evening, one very big city can have more to do than a hundred small towns together. So divide by work, not by names on the map: the big city gets several servers, each for some of its cells, and many small towns share one.`]]});
// ==== hld.notification ====
MORE({id:"hld.notification",
wk:{t:"Five times the same message: where do they come from?",
h:`<p>Ida has ordered a book, and the shop asks the notification service to tell her: "Your parcel is on its way." The service is careful. Each request has a key, and a key that it has seen before is refused. A worker calls the push provider and waits up to 10 seconds for an answer. If none comes, it tries again, with 5 calls at most.</p>
<p>Today the provider has a bad day. It takes every message, but its answers need 15 seconds. Ida gets the same message five times. How can that be?</p>`,
steps:[
["1. The obvious rule: no answer means it didn't work", `<p>An answer within 10 seconds is a success. Everything else is a failure, so the worker waits a little (1, 2, 4, then 8 seconds) and calls again.</p>
<table class="trace"><tr><th>call</th><th>at second</th><th>gives up at</th><th>Ida has got</th></tr>
<tr><td>1</td><td>0</td><td>10</td><td>1</td></tr>
<tr><td>2</td><td>11</td><td>21</td><td>2</td></tr>
<tr><td>3</td><td>23</td><td>33</td><td>3</td></tr>
<tr><td>4</td><td>37</td><td>47</td><td>4</td></tr>
<tr><td>5</td><td>55</td><td>65</td><td>5</td></tr></table>
<p>After the fifth call, the worker puts the message into the dead-letter queue. Its report says "not delivered". Ida's phone says the opposite, five times.</p>`],
["2. \"No answer\" is not a no", `<p>If no answer comes, two different things can have happened. Perhaps the call never arrived. Or it did arrive, the message went out, and only the <b>answer</b> is missing. The worker can't tell one from the other. So a timeout doesn't mean "it failed". It means "I don't know".</p>
<p>And the key? It stands at the entrance and stops the shop from handing in the same request twice. But the shop has asked only once. The five calls were made behind the entrance, and for the provider they are five messages.</p>`],
["3. Then don't try again?", `<p>That would help today. But on another bad day, calls really get lost. Then one call isn't enough, and Ida never hears of her parcel.</p>
<p>So with these rules you can only choose between <b>"perhaps twice"</b> and <b>"perhaps never"</b>. For a login code, twice is better than never. For an advert, never is better than twice.</p>`],
["4. What to carry along: one name for all calls", `<p>Give the message a name of its own, such as <code>parcel-7</code>, and send this name with <b>every</b> call. Now the other side can see that the second call isn't a second message. It has dealt with <code>parcel-7</code> already, so it does nothing and answers "done".</p>
<p>This is an idempotency key again, but in another place. The first key protects the entrance. This one travels with the message to the last station.</p>`],
["5. Three rules, three kinds of day", `<p>How many times does Ida get the message?</p>
<table class="trace"><tr><th>the day</th><th>call once</th><th>up to 5 calls</th><th>up to 5, one name</th></tr>
<tr><td>all is well</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>two calls get lost</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>answers come late</td><td>1</td><td>5</td><td>1</td></tr></table>
<p>Only the last column has a 1 on every day.</p>`],
["6. The code", `<pre><code class="py">def times(calls, tries, one_name):
    seen, got = set(), 0
    for n, call in enumerate(calls[:tries]):
        if call != "lost":              # it reaches the provider
            name = "parcel-7" if one_name else n
            if name not in seen:
                seen.add(name)
                got += 1
        if call == "fine":              # an answer in time
            break
    return got

days = [["fine"], ["lost", "lost", "fine"], ["late"] * 5]
rules = [(1, False), (5, False), (5, True)]
table = [[times(day, *rule) for rule in rules] for day in days]
table  # -&gt; [[1, 1, 1], [0, 1, 1], [1, 5, 1]]</code></pre>
<p>Look at <code>break</code>: the worker stops only after an answer in time. A late answer and a lost call look the same to it.</p>`],
["7. Who looks at the name, and what to test", `<ul><li><b>The provider</b>, if it offers this. Some do, many don't, so look it up first.</li>
<li><b>The phone</b>, for push. A new notification with the same name takes the place of the old one. Apple's service calls this name <code>apns-collapse-id</code>, and for Android it is the <code>tag</code>. The phone may still buzz each time, but there is only one message in Ida's list.</li>
<li><b>Nobody</b>, for many SMS and email services. Then make repeats rare: wait longer for the answer, and look for the provider's delivery report before you call again.</li></ul>
<p>Test a provider that is down for an hour. All five calls are over after about a minute, so the breaks have to grow longer. And test an address that doesn't exist. There the answer is a clear no, so don't call again.</p>`]]},
faq:[
["I have switched off adverts, and one still comes. Why?", `<p>Probably it was checked too early. When the advert went into the queue, it was still allowed. An hour later, when it leaves the queue, your choice is newer. So a good notification service checks twice: before the queue, which saves work, and once more right before sending, because a lot can change in between. The same goes for quiet hours: a message that was fine at 21:50 may leave the queue at 23:00. And a code that isn't valid any more shouldn't be sent at all. So give each message an end time.</p>`],
["How long does it take to send 20 million emails?", `<p>The provider's limit decides, not your servers. With 5,000 emails a second it takes 4,000 seconds, a little more than an hour. With 500 a second it takes about 11 hours. So the newsletter for the morning has to start at night. And faster isn't always better. If a new sender suddenly sends millions, it may be taken for spam. And if everybody gets the offer in the same minute, everybody clicks in the same minute, and your shop has to survive that.</p>`],
["How can a message reach my phone when the app is closed?", `<p>The phone itself keeps a connection open to a service of Apple or Google, one for all apps together. Each app gets a <b>device token</b>: an address for this app on this phone. The app sends the token to its own server, and the server stores it with your account. To reach you, the server gives the text and the token to Apple's or Google's service, which passes the message on to your phone. If you have a phone and a tablet, you have two tokens.</p>`],
["There is a mistake in a campaign that is going out. Can I stop it?", `<p>Only if somebody has planned for it. Two things help. The queue shouldn't hold millions of finished texts, but small entries such as "campaign 12, user 42". The worker writes the text at the last moment, so a correction reaches everybody who is still waiting. And before each message, the worker looks at the state of the campaign: if it says "paused", it stops. What has already left can't be called back. So send a campaign to a small group first.</p>`],
["Push, SMS or email: which one should I take?", `<p>A push is quick, and Apple and Google don't charge for it. But people need your app, and they can switch it off. An SMS reaches nearly every phone without any app, but each one costs money. An email is cheap and has room for long texts that people want to keep. But it may end up in the spam folder, and few people look at their mail every minute. So the purpose decides: a code has to be quick, a bill has to last.</p>`]],
myth:[
["A message with the status \"sent\" has reached the person", `It only means that the provider has taken it. Some providers report later whether it has arrived, and even then it may lie in the spam folder. "Opened" is a guess, too: some mail programs load the hidden picture that counts it by themselves, and others never load it.`],
["To be safe, send important messages on all channels at once", `Then people get the same thing three times, and learn to ignore you. Take one channel, and wait for a sign that the message has arrived. If none comes, take the next one.`],
["Every message that fails should be tried again", `Only if that can help. "Too many requests" or "service is down": yes, a little later. "This address doesn't exist": no, it won't exist tomorrow either. Take it off your list. If you keep writing to dead addresses, mailbox providers soon think that you send spam.`],
["A push costs nothing, so send as many as you like", `Sending costs you next to nothing, but it costs people attention. After too many, people switch your notifications off, and then they miss the important ones, too. A limit for each user and day helps, or one summary (a digest) instead of ten messages.`]]});
// ==== hld.scheduler ====
MORE({id:"hld.scheduler",
wk:{t:"The backup ran on Monday, and then never again",
h:`<p>A backup has to run every day at 02:00. A worker does it in four steps:</p>
<ol><li><b>claim:</b> it marks Monday's run as "claimed until 02:30". That is its lease.</li>
<li><b>run:</b> it makes the backup.</li>
<li><b>done:</b> it marks Monday's run as done.</li>
<li><b>next:</b> it writes Tuesday's run into the table.</li></ol>
<p>A machine can die at any moment. After which step does that do the most harm?</p>`,
steps:[
["1. The feeling: in the middle of the backup", `<p>Most people are afraid of a crash during the backup itself. So look at that one first. The worker dies at 02:10. The table says "claimed until 02:30", so nobody touches the job. At 02:30 the lease runs out. Another worker claims the job and makes the backup.</p>
<p>It is half an hour late, and that is all. This is what the lease is for. So the dangerous place must be somewhere else.</p>`],
["2. Let it die after every step", `<p>Don't trust a feeling. Go through the steps, and let the worker die after each of them. Each time, ask two questions: <b>what does the table say now, and who will look at it next?</b></p>
<table class="trace"><tr><th>dies after</th><th>the table says</th><th>what comes next</th><th>made in a week</th></tr>
<tr><td>claim</td><td>Monday claimed until 02:30</td><td>another worker at 02:30</td><td>7</td></tr>
<tr><td>run</td><td>Monday claimed until 02:30</td><td>another worker at 02:30</td><td>8</td></tr>
<tr><td>done</td><td>Monday done</td><td>nothing</td><td>1</td></tr>
<tr><td>next</td><td>Monday done, Tuesday waiting</td><td>Tuesday at 02:00</td><td>7</td></tr></table>
<p>7 backups in a week are right. 8 means that Monday's was made twice. But look at the third row: <b>one</b> backup in the whole week.</p>`],
["3. The quiet crash", `<p>After "done", everything looks fine. No lease runs out, no error is reported, and Monday is ticked off. But nobody has written down Tuesday. Each run plants the next one, so one missing link ends the chain for good. You find out on the day when you need a backup.</p>`],
["4. What belongs together", `<p>"Monday is done" and "Tuesday is waiting" must never be apart. A database can promise that. Put both into one <b>transaction</b>, and either both are stored, or neither is:</p>
<pre><code>BEGIN;
UPDATE runs SET status = 'done'
WHERE job = 'backup' AND day = 'Mon';
INSERT INTO runs (job, day, status)
VALUES ('backup', 'Tue', 'waiting');
COMMIT;</code></pre>
<p>If the worker dies before <code>COMMIT</code>, the database throws both changes away. The table still says "claimed", the lease runs out, and the job is done again. The worst crash has become a harmless one.</p>`],
["5. Trace it again", `<table class="trace"><tr><th>dies after</th><th>the table says</th><th>made in a week</th></tr>
<tr><td>claim</td><td>Monday claimed until 02:30</td><td>7</td></tr>
<tr><td>run</td><td>Monday claimed until 02:30</td><td>8</td></tr>
<tr><td>done + next</td><td>Monday done, Tuesday waiting</td><td>7</td></tr></table>
<p>The 1 is gone, but the 8 stays. Could you write "done" before the backup is made? Then a crash in between gives you 6: Monday's backup is missing, and the table says that all is well. The backup is made outside the database, so no transaction can join it to the note about it. Between the two, there is always a moment to die.</p>
<p>So better one too many than one too few. The job only has to bear a repeat: name the file after the day, and Monday's second backup replaces the first.</p>`],
["6. The code", `<pre><code class="py">def worker(day, table, backups, dies):
    table[day] = "claimed"
    if dies == "claim":
        return
    backups.append(day)
    if dies == "run":
        return
    table[day] = "done"
    if dies == "done":
        return
    table[day + 1] = "waiting"

def week(dies):
    table, backups = {1: "waiting"}, []
    while True:             # a lease that is over: claimed again
        todo = [d for d, s in table.items() if s != "done"]
        if not todo or todo[0] &gt; 7:
            return len(backups)
        worker(todo[0], table, backups, dies)
        dies = None         # it dies only on Monday

[week(d) for d in ("claim", "run", "done", "next")]  # -&gt; [7, 8, 1, 7]</code></pre>
<p>Now write the last two changes in one step, <code>table.update({day: "done", day + 1: "waiting"})</code>, with no <code>return</code> between them. The 1 is gone.</p>`],
["7. Cost, and the cases to test", `<p>Two changes in one transaction cost no more than two changes one by one. And you have a method for every design: <b>let it die after each line, and ask who finds it</b>. In an interview, that is a strong answer to "what if a server crashes?".</p>
<p>Some systems write down the next run already when they claim this one. Then even a job that keeps failing on Monday can't stop Tuesday's. The price: if a run takes longer than a day, two of them overlap.</p>
<p>Test a job that fails every time: Tuesday must still come. And test a slow worker. Its lease runs out, another one takes over, and both get to the end. If both write down Tuesday, there are two backups every day from now on. A unique key made of job and day prevents that: the database refuses the second Tuesday.</p>
<p>And let a small program look once a day for jobs that have no next run.</p>`]]},
faq:[
["When is plain cron on one server good enough?", `<p>When one machine can do all the work, and a late or missed run does no harm. Then use it: there is nothing to build. But know what is missing. If the server is down at 02:00, that run is gone. Nobody repeats a job that has failed, and there is no overview of all jobs. With the same list on a second server, every job runs twice. When one of these begins to hurt, you need a real scheduler, and a ready-made one is often enough.</p>`],
["What if a job takes longer than the time until its next run?", `<p>Say that it runs every 5 minutes, and today it needs 7. Plain cron then starts the second run while the first is still working, and both touch the same data. So decide it for each job: skip the new run, let it wait, or allow both. For a job like "fetch everything new", skipping is right, because the next run does the work anyway. Waiting is dangerous. If the job is always too slow, more and more runs are waiting. For a CronJob in Kubernetes, the setting for this is <code>concurrencyPolicy</code>.</p>`],
["A reminder in three months: does something wait in memory all that time?", `<p>No. It is one row in the database, and it costs next to nothing until it is due. A program that sleeps for three months would forget everything at the next restart. Only the jobs of the next minute or so are loaded into memory, so that they start at the right second. If that machine crashes, the rows are still in the database, and another machine loads them.</p>`],
["Isn't a scheduler the same as a queue?", `<p>They answer different questions. A queue says: "Do this as soon as somebody is free." A scheduler says: "Do this at 02:00." They work together: when the time comes, the scheduler puts the job into a queue, and a free worker takes it. Many queues can hold a message back, but often only for a limited time. And you can hardly find it again to change or cancel it. In a table, that is one small update.</p>`],
["How do I notice that a job did not run at all?", `<p>Not from its error messages: a job that never started doesn't send any. So turn it round. Each run reports "I'm done" to another system, and that one knows that the backup should report by 03:00. If nothing has come by then, it raises the alarm. That also finds the job from the example, which nobody had planned any more. And now and then, try to restore a backup. Only then do you know that it works.</p>`]],
myth:[
["A job for 02:00 starts at 02:00 exactly", `Usually it starts a little later. A poller has to find it, and then it waits for a free worker. For a backup, that doesn't matter. But if an auction ends at 20:00, don't rely on a job to close it. Compare the time of each bid with the end.`],
["All servers have the same time", `Their clocks differ a little, and sometimes by seconds. A poller with a fast clock starts jobs too early, and thinks that a lease has run out when it hasn't. So let one clock decide for all: the clock of the database, with <code>now()</code> in the query.`],
["With jitter, my report comes at a different time every night", `You don't have to throw the dice each time. Work out the offset once, from the ID of the job. Then the report of customer 42 comes at, say, 00:17 every night. For the customer it is punctual, and all the reports together are still spread over the hour.`],
["02:00 is a good time for nightly jobs", `Many people think so, and then a lot starts at the same moment. And in many countries the clocks change at about that time: one night in spring has no 02:30, and in autumn one hour comes twice. Something like 04:17 is better.`]]});
// ==== hld.crawler ====
MORE({id:"hld.crawler",
wk:{t:"The calendar that never ends: why a seen set isn't enough",
h:`<p>A small museum has a website. We want 7 of its pages: the home page, three lists of pictures (art1 to art3), and three pictures (pic1 to pic3). It also has a calendar. Every month links to the next one, and the program behind it makes a page for any month you ask for.</p>
<table class="trace"><tr><th>page</th><th>links to</th></tr>
<tr><td>home</td><td>art1, cal1</td></tr>
<tr><td>art1</td><td>pic1, art2</td></tr>
<tr><td>art2</td><td>pic2, art3</td></tr>
<tr><td>art3</td><td>pic3</td></tr>
<tr><td>cal1</td><td>cal2, and so on</td></tr></table>
<p>Your crawler never visits a page twice. Does it ever finish?</p>`,
steps:[
["1. The obvious way: a seen set", `<p>The crawler takes the first page from its waiting list, the frontier. It writes the links of this page at the end of the list, but only those that it has never seen before.</p>
<table class="trace"><tr><th>step</th><th>fetches</th><th>still waiting</th></tr>
<tr><td>1</td><td>home</td><td>art1, cal1</td></tr>
<tr><td>2</td><td>art1</td><td>cal1, pic1, art2</td></tr>
<tr><td>3</td><td>cal1</td><td>pic1, art2, cal2</td></tr>
<tr><td>4</td><td>pic1</td><td>art2, cal2</td></tr>
<tr><td>5</td><td>art2</td><td>cal2, pic2, art3</td></tr>
<tr><td>6</td><td>cal2</td><td>pic2, art3, cal3</td></tr>
<tr><td>7</td><td>pic2</td><td>art3, cal3</td></tr>
<tr><td>8</td><td>art3</td><td>cal3, pic3</td></tr>
<tr><td>9</td><td>cal3</td><td>pic3, cal4</td></tr>
<tr><td>10</td><td>pic3</td><td>cal4</td></tr>
<tr><td>11</td><td>cal4</td><td>cal5</td></tr>
<tr><td>12</td><td>cal5</td><td>cal6</td></tr></table>
<p>After step 10 we have all 7 pages. But the list never gets empty: one more month is always waiting.</p>
<p>Why doesn't the seen set stop this? It answers one question: "Have I been here before?" For <code>cal6</code> the answer is no, and that's right. A seen set keeps you from walking in circles. But this isn't a circle. It's a road without an end.</p>`],
["2. First limit: not too deep", `<p>Count the clicks from the home page. This number is called the <b>depth</b>. If you stop at depth 3, the last month is <code>cal3</code>, and the crawler finishes.</p>
<p>But <code>pic3</code> is four clicks away: art1, art2, art3, pic3. Now it's missing. And a limit of 4 only helps until the museum adds a fourth list. From outside, "next list" and "next month" look the same, so no depth is right for every site.</p>`],
["3. Second limit: a budget for each site", `<p>So don't ask how deep, ask how many. This site gets, say, 12 pages. Then it's the turn of another site. All you carry along is <b>one counter for each site</b>.</p>
<p>Now no site can keep you forever, whatever it has: a calendar, a new session ID in every link, or a thousand ways to sort the same list.</p>
<p>But are the 12 pages the right ones? That depends on the order in which you take them from the list.</p>`],
["4. The order decides who gets the budget", `<p><b>Oldest first</b> makes the list a queue. The crawler goes outwards ring by ring: first all the pages that are one click away, then two, then three. This is breadth first. Here each ring has only one month in it, so the calendar can't push the others away.</p>
<p><b>Newest first</b> makes it a stack. The newest entry is the link that was found last: after <code>cal1</code> that is <code>cal2</code>, then <code>cal3</code>. This is depth first, and here it never gets back to <code>art1</code>.</p>
<table class="trace"><tr><th>limit</th><th>fetched</th><th>wanted</th><th>months</th></tr>
<tr><td>depth 3</td><td>9</td><td>6 of 7</td><td>3</td></tr>
<tr><td>12 pages, queue</td><td>12</td><td>7 of 7</td><td>5</td></tr>
<tr><td>12 pages, stack</td><td>12</td><td>1 of 7</td><td>11</td></tr></table>
<p>The same site and the same budget: 7 wanted pages, or 1. If the calendar were the first link on the home page, the stack would find all 7 as well. So here the stack needs luck, and the queue doesn't.</p>
<p>A real crawler sorts its list by importance. A page that is many clicks away usually counts as less important, so the 50th month still has to wait.</p>`],
["5. The code", `<pre><code class="py">from collections import deque

SITE = {"home": ["art1", "cal1"], "art1": ["pic1", "art2"],
        "art2": ["pic2", "art3"], "art3": ["pic3"]}

def links(page):
    if page.startswith("cal"):      # there is always a next month
        return [f"cal{int(page[3:]) + 1}"]
    return SITE.get(page, [])

def crawl(budget, newest_first=False):
    todo, seen, got = deque(["home"]), {"home"}, []
    while todo and len(got) &lt; budget:
        page = todo.pop() if newest_first else todo.popleft()
        got.append(page)
        for link in links(page):
            if link not in seen:
                seen.add(link)
                todo.append(link)
    return sum(not page.startswith("cal") for page in got)

[crawl(12), crawl(12, newest_first=True)]  # -&gt; [7, 1]</code></pre>
<p>Only one word is different: <code>popleft()</code> takes the oldest page, and <code>pop()</code> the newest. Without the budget, the loop would never end.</p>`],
["6. Cost, and the cases to test", `<p>The price is 5 pages that nobody needs, and one number for each site. What is over the budget isn't lost: it can wait for the next round. And the budgets needn't be equal. A site gets more if many other sites link to it. A trap can link to itself a million times, but links from other people's sites are much harder to get.</p>
<p>Test a calendar that also links to each day: 30 more pages for every month. Now the rings are full of days, and a budget of 12 finds only 4 of the 7 pages. Then you need a third limit: only a few pages for each kind of address, such as <code>/cal/…</code>.</p>
<p>Test also a trap that invents new host names: <code>a1.example.com</code>, <code>a2.example.com</code>, and so on. If each name gets its own 12 pages, it never ends. So count for the whole domain.</p>`]]},
faq:[
["How many fetchers do I need for 400 pages a second?", `<p>Say that one page takes 2 seconds, and most of that is waiting. Then 400 × 2 = 800 downloads are open at the same time. With asynchronous I/O, one program can hold that many. The harder question is where the pages come from. If each host gives you one page every 2 seconds, you also need 800 hosts that still have pages, at every moment. When only 10 big sites are left, you get 5 pages a second, with any number of machines.</p>`],
["How long should the pause be, if the site doesn't say?", `<p>Let the site show you. A well-known rule: wait ten times as long as the last page took. It came in 0.2 seconds? Then wait 2. The site is busy and needed 3 seconds? Then wait 30. If it answers 429 (too many requests) or 503 (not available), stop for longer, at least as long as <code>Retry-After</code> says. Some sites write <code>Crawl-delay</code> into robots.txt. It isn't part of the standard, and some crawlers ignore it. A polite one obeys.</p>`],
["How does a crawler find a page that nobody links to?", `<p>By walking along links, it can't. That's why many sites have a sitemap, a file that lists their pages. robots.txt can say where to find it. An owner can also report a page to a search engine. The very first addresses, the seeds, don't come from links either: somebody has to choose them. Good seeds are well-known sites with many links to others.</p>`],
["What if a machine crashes in the middle of the crawl?", `<p>A crawl runs for weeks, so that will happen. The waiting list and the seen URLs must not live only in memory: they are saved on disk, with a copy on another machine. A page only counts as done when its text is stored. If the crash comes before that, the page is fetched again. That does no harm, because reading a page normally changes nothing. With a payment, it would be much harder.</p>`],
["Doesn't a giant site overload the machine that owns it?", `<p>In many systems that happens: one machine gets far more work than the others (a hot key). But here politeness helps you. However big the site is, it gives you, say, one page a second, so its machine has little to do. What grows is the list of its waiting pages, and that belongs on disk. The real limit is time: at one page a second, 5 million pages take 58 days. So for a giant site you pick the important pages, or you agree on a faster pace with its owner.</p>`]],
myth:[
["robots.txt protects my private pages", `It's a request, not a lock. Polite crawlers obey it, and nothing stops the others. Everybody can read the file, so a line like <code>Disallow: /secret</code> even shows where to look. What is private needs a login.`],
["One request at a time for each host is always polite", `Hundreds of small sites can share one server. Each of them gets only one request at a time from you, but the server gets hundreds at once. So a careful crawler also counts the requests for each IP address.`],
["The crawler sees the same page as I do", `Not always. Many pages arrive almost empty, and a script puts the text in later. A plain crawler doesn't run scripts, so it finds hardly any text. A headless browser does run them, but it needs far more time and memory. So use it only for the pages that need it.`],
["What comes after the ? in an address doesn't matter", `Often it does: <code>id=7</code> and <code>id=8</code> can be two different articles. Remove only what you know, such as <code>utm_source</code>, which just tells the owner where a visitor came from. If you remove too little, you fetch a page twice. If you remove too much, pages are missing, and nobody notices.`]]});
// ==== hld.intro ====
MORE({id:"hld.intro",
wk:{t:"One sentence, two designs: a recipe site for a school and for a country",
h:`<p>The interviewer says: "Design a site where people share recipes, each with a photo." That's all. You know many boxes that you could draw. Which of them does this site need?</p>`,
steps:[
["1. The obvious way: draw every box you know", `<p>Many people start by drawing what big sites have: a row of servers, a cache, a CDN, a database in five pieces. Then the interviewer points at one box and asks: "Why is that here?"</p>
<p>"Because big sites have one" isn't a reason. Every box costs money, needs somebody who looks after it, and can break. And you can't give a better reason yet, because you don't even know how many people will use the site.</p>`],
["2. Ask: what, how well, how much?", `<p>So put the pen down and ask.</p>
<ul><li><b>What must it do?</b> Post a recipe with a photo, and open a recipe. Nothing else today.</li>
<li><b>How well?</b> A recipe opens quickly, and no recipe gets lost.</li>
<li><b>How much?</b> One interviewer says: "It's for our school, 500 people." Another one says: "It's for the whole country, 5 million people."</li></ul>
<p>The rest you agree on, the same for both: every day, each person opens 5 recipes, and one person in 100 posts a new one. A photo takes up 1 MB.</p>`],
["3. What to carry along: two numbers for each box", `<p>Many boxes are there because <b>one machine can't do the job alone</b>. So write down two numbers for each box: what is needed, and the limit of one machine. The limit is an assumption, so say it out loud. These limits are made up for the example:</p>
<ul><li><b>More app servers</b> (the machines that run your program), with a load balancer that spreads the requests over them: above 1,000 opened recipes a second.</li>
<li><b>A cache</b>, which keeps recipes in memory so that the database has less to read: above 5,000 opened recipes a second.</li>
<li><b>Shards</b>, a database split over several machines: above 1,000 new recipes a second.</li>
<li><b>A CDN</b>, servers near the visitors that keep copies of the photos: above 1,000 Mbit a second.</li>
<li><b>Object storage</b>, a store made for files: above 2 TB of photos after a year.</li></ul>`],
["4. Trace both answers", `<p>The first number for the country, slowly: 5 million people open 5 recipes each, so 25 million a day. A day has 86,400 seconds, which makes about 290 a second. But people cook in the evening. Assume five times as many at the busiest time: about 1,450.</p>
<p>Do the same for each box. A cell shows what is needed, and then the answer to one question: is that above the limit?</p>
<table class="trace"><tr><th>box</th><th>limit</th><th>school</th><th>country</th></tr>
<tr><td>more app servers</td><td>1,000</td><td>0.1 no</td><td>1,447 yes</td></tr>
<tr><td>cache</td><td>5,000</td><td>0.1 no</td><td>1,447 no</td></tr>
<tr><td>shards</td><td>1,000</td><td>0.0003 no</td><td>3 no</td></tr>
<tr><td>CDN (Mbit)</td><td>1,000</td><td>1 no</td><td>11,574 yes</td></tr>
<tr><td>object storage (TB)</td><td>2</td><td>0.002 no</td><td>18 yes</td></tr></table>
<p>The same sentence, two designs. The school needs none of the five boxes: one app server and one database can carry it. The country needs three. And look at the third row: even 5 million people are no reason to split this database.</p>`],
["5. The code", `<pre><code class="py">DAY, PEAK = 86_400, 5     # seconds a day, 5 times as many at the peak

def boxes(people):
    opened = people * 5 / DAY * PEAK      # recipes a second
    posted = people / 100 / DAY * PEAK    # new ones a second
    photos = people / 100 * 365 / 1e6     # TB after a year
    needs = {
        "more app servers": (opened, 1000),
        "cache": (opened, 5000),
        "shards": (posted, 1000),
        "CDN": (opened * 8, 1000),        # 1 MB is 8 Mbit
        "object storage": (photos, 2)}
    return [box for box, (needed, limit) in needs.items()
            if needed &gt; limit]

boxes(5_000_000)  # -&gt; ['more app servers', 'CDN', 'object storage']</code></pre>
<p>For the school, <code>boxes(500)</code> gives an empty list. The code only calculates. What decides is what you put in: the answers to your questions, and the limits that you assumed.</p>`],
["6. Say it with its reason, then change one answer", `<p>Say each decision in one sentence: "I keep one database, because 3 new recipes a second are easy for one machine. Near a thousand I'd think again."</p>
<p>Numbers aren't the only reasons. "No recipe gets lost" is on your list, so both sites need a copy of their data on another machine, however small they are. Now test your design: change one answer and see what moves.</p>
<ul><li>"It must stay open when a machine breaks." Even the school now needs two app servers behind a load balancer, a second database that can take over, and a place for the photos that both servers can reach. The load balancer needs a spare as well. And yet one machine could do all the work.</li>
<li>"Show me what I can cook with leeks and eggs." After a year the school has fewer than 2,000 recipes, and its database can look through all of them. The country has 18 million, and looking through them for every question takes too long. It needs a search index, which knows for each ingredient the recipes that use it. That's often one more box.</li></ul>
<p>So the reason for a box is a number, a quality or a feature. If a box has none of them, rub it out.</p>`]]},
faq:[
["What do I do when the interviewer says \"You decide\"?", `<p>Decide, and write it down where both of you can see it: "I assume 10 million people a day and one photo per post." Take a round number that fits the product. A wrong guess is no problem: the interviewer can correct you, and you can change it later. Waiting for the perfect answer costs more, because the clock is running.</p>`],
["What's the difference between high-level and low-level design?", `<p>High-level design looks at the whole city: which services there are, how they talk to each other, and where the data lives. Low-level design looks into one building: the classes of one program, their methods, and how they work together. "Design Instagram" is usually high-level, "design a parking lot" is usually low-level. If the task could be both, ask.</p>`],
["Should I say \"a cache\" or \"Redis\"?", `<p>First the job, then perhaps the product: "The home page is the same for everybody and is opened all the time. So I keep it in a cache." This is a design decision, even without a name. If you add a name, say why it fits. Expect questions about every product you mention, so only mention those that you can explain.</p>`],
["What if the interviewer disagrees with my choice?", `<p>That doesn't have to mean that you're wrong. Often they want to see what you do with a new argument. Ask what worries them, then compare both ways with the requirements on the board. If their point is better, change the design and say what convinced you. If your choice still fits, keep it, and name its price.</p>`],
["How can I practise this alone?", `<p>Choose an app that you use every day, set a timer for 45 minutes, and talk out loud while you draw. Then check three things. Did you give a reason for every box? Did you get to the hardest part in time? What happens to a request when one box breaks? Do the same task again a week later, and you'll see what has stayed.</p>`]],
myth:[
["Non-functional requirements are the less important ones", `The name sounds like that, but it only means "not a feature". They shape most of the design: opening a recipe is the same feature for 500 people and for 5 million, and still the two systems look different.`],
["More boxes make a system safer", `A spare box does, because it can take over. Boxes in a row do the opposite. If a request needs three of them, and each one works 99.9% of the time and fails on its own, then all three work together only 99.7% of the time.`],
["I have to learn the designs of the big sites by heart", `One changed requirement, and the picture you learned doesn't fit any more. Learn what each part is good for and what it costs. Then you can also design something that you've never seen before.`],
["A good design is ready for a billion users", `A good design fits the size that you agreed on. Say what would break first with ten times as many users, and what you'd do then. That shows that you think ahead, and nobody pays today for machines that have nothing to do.`]]});
// ==== hld.scaling ====
MORE({id:"hld.scaling",
wk:{t:"A shop before a big sale: which part has to grow, and when?",
h:`<p>An online shop runs on one app server and one database. Next week there is a sale, and you expect 1,500 pages a second. What do you add?</p>
<p>You have measured two things. One app server can build 300 pages a second. And for each page it sends 4 queries (questions) to the database, which can answer 2,000 queries a second.</p>`,
steps:[
["1. The obvious way: more and more app servers", `<p>More visitors, so more servers. Five of them should build 5 × 300 = 1,500 pages. This is what really happens:</p>
<table class="trace"><tr><th>app servers</th><th>you expect</th><th>you get</th></tr>
<tr><td>1</td><td>300</td><td>300</td></tr><tr><td>2</td><td>600</td><td>500</td></tr>
<tr><td>3</td><td>900</td><td>500</td></tr><tr><td>5</td><td>1,500</td><td>500</td></tr>
<tr><td>10</td><td>3,000</td><td>500</td></tr></table>
<p>After the second server nothing gets better, however many you pay for.</p>`],
["2. Why it gets stuck", `<p>Every page needs an app server <b>and</b> the database. The database can answer 2,000 queries a second, and each page takes 4 of them. That is enough for 500 pages. It doesn't matter how many servers are asking.</p>
<p>The part that everything has to wait for is called the <b>bottleneck</b>, like the narrow neck of a bottle: a wider belly doesn't let the water out faster. In real life, too many servers can even make it worse, because all of them open connections to a database that already has too much to do.</p>`],
["3. What to carry along: pages a second, for each part", `<p>Write down how many <b>pages</b> a second each part can carry, always in this one unit. The smallest number is what the whole shop can do. Then repeat:</p>
<ol><li>Find the smallest number.</li><li>If it's big enough, stop.</li><li>If not, make this part bigger, and only this one.</li></ol>
<p>An app server is quickly added here. Logins and carts are in the database, not on one of the servers, so any server can build any page.</p>
<p>For the database, begin with a cache. 3 of the 4 queries ask for things that are the same for everybody, such as the name and the description of a product. If the cache answers those, only 1 query per page is left, for the visitor's own cart. Then the database can carry 2,000 pages. (The cache itself could carry far more than this sale needs, so it isn't in the table.)</p>`],
["4. Trace it", `<table class="trace"><tr><th>servers</th><th>app</th><th>database</th><th>next</th></tr>
<tr><td>1</td><td><b>300</b></td><td>500</td><td>add server</td></tr>
<tr><td>2</td><td>600</td><td><b>500</b></td><td>add cache</td></tr>
<tr><td>2</td><td><b>600</b></td><td>2,000</td><td>add server</td></tr>
<tr><td>3</td><td><b>900</b></td><td>2,000</td><td>add server</td></tr>
<tr><td>4</td><td><b>1,200</b></td><td>2,000</td><td>add server</td></tr>
<tr><td>5</td><td><b>1,500</b></td><td>2,000</td><td>stop</td></tr></table>
<p>The smaller number is bold, because it decides. In the second row the bottleneck <b>moves</b> from the app servers to the database. At this point one cache brings more than any number of servers.</p>`],
["5. The code", `<pre><code class="py">def grow(goal):
    servers, databases, queries = 1, 1, 4
    added = []
    while True:
        app = servers * 300                  # pages a second
        data = databases * 2000 / queries    # pages a second
        if min(app, data) &gt;= goal:
            return added
        if app &lt;= data:
            servers += 1
            added.append("server")
        elif queries == 4:
            queries = 1                      # a cache answers 3
            added.append("cache")
        else:
            databases += 1                   # a read replica
            added.append("replica")

grow(1500)  # -&gt; ['server', 'cache', 'server', 'server', 'server']</code></pre>
<p>The line with <code>min</code> is the whole idea: the parts together carry only as much as the weakest one.</p>`],
["6. Leave room, and the cases to test", `<p>Five servers are enough on paper. But then each one is completely full, and when one breaks, only 1,200 pages are left. So plan with 210 pages per server, 70% of what it can do. 1,500 ÷ 210 is 7.1, so take 8. Now one may break, and the other seven still carry the sale.</p>
<p>Test a goal of 200: nothing to add. Test 3,000: after the cache, the database gets stuck again at 2,000 pages. Then a read replica helps, a copy of the database that answers reads. (Writes are harder: see the questions below.) In real life, measure again after every step: the next bottleneck is often one that you didn't expect.</p>`]]},
faq:[
["Isn't the shared session store a new single point of failure?", `<p>With only one copy of it, yes. So you run a second copy that takes over when the first one breaks. The problem has moved, but to a better place: you look after one store that was made for keeping data, and not after ten servers that must never break. If sessions do get lost, people have to log in again. That's annoying, but no order is lost.</p>`],
["Sessions in a store, or signed tokens: which one do I take?", `<p>With a store, the browser holds only a random id, and the server looks up the rest at each request. To end a session, you delete the entry. A signed token carries the data itself, and the server only checks its signature and its expiry time. That saves the lookup. But the token stays valid until it expires, even if you block the user, unless you keep a list of blocked tokens. That's why many tokens live only for minutes. If you have to log people out immediately, take the store.</p>`],
["Why can't I add databases as easily as app servers?", `<p>App servers can stand in for each other because they keep nothing. A database keeps everything. A second one needs the same data, and every change has to reach both. Copies that only answer reads are fairly easy to add, though they can be a moment behind. Writes usually go through one machine, which decides their order. When that isn't enough, you split the data, so that each machine looks after its own part (sharding).</p>`],
["When do I need a second server?", `<p>Often before the first one is full. With a single server, the site is down when it breaks, and in many cases also while you update it. Two servers behind a load balancer solve both. But keep each of them below half of what it can do. Otherwise the one that is left can't carry everything alone.</p>`],
["With serverless functions, do I still have to think about scaling?", `<p>Less about servers, but just as much about what stands behind them. You hand over only your code, and the provider runs it. When more requests come in, it starts more copies, up to a limit. For that, the code has to be stateless. And a thousand copies can ask your one database at the same time. The bottleneck is then the same as with your own servers.</p>`]],
myth:[
["With more servers, each page gets faster", `Only if requests had to wait for a free server before. A page that takes 300 ms on a server with nothing else to do still takes 300 ms when there are ten of them. More servers mean more pages at the same time. To make one page faster, give it less work.`],
["A stateless app stores nothing", `It stores a lot, but not on the app servers: logins, carts and photos are in a database or another shared store. Ask yourself: if I switch off any one of the app servers, does somebody lose a login, a cart or a photo? If not, they are stateless.`],
["In an interview, a bigger machine is the wrong answer", `It's often the right first step: no code changes, and one machine is easy to look after. Many databases stay on one strong machine for a long time. Say the limits too: at some point there's no bigger machine to buy, and when your only one breaks, everything stops.`],
["Only microservices can scale to many servers", `One big program can run on fifty servers behind a load balancer, as long as it's stateless. Splitting it helps when teams get in each other's way, or when one part needs far more machines than the rest. It doesn't make the database behind it any faster.`]]});
// ==== hld.estimation ====
MORE({id:"hld.estimation",
wk:{t:"Six million electricity meters: how big is the system behind them?",
h:`<p>6 million homes have an electricity meter that reports by itself. Every 15 minutes it sends how much was used, in a message of 100 bytes. The readings are kept for a year. How big must the system be that receives them? You have two minutes and no calculator.</p>`,
steps:[
["1. The obvious way: work it out exactly", `<p>A day has 24 × 4 = 96 quarter hours. 6,000,000 × 96 = 576,000,000 readings. Divided by 86,400 seconds, that makes 6,666.67 a second.</p>
<p>This is right, but try it in your head while somebody is watching. And the exact digits don't help you: nobody knows whether there are exactly 6 million homes. You want to know <b>how many zeros</b> the answer has, because that decides what you build.</p>`],
["2. What to carry along: one digit, the zeros, the unit", `<p>Round each number as soon as you meet it, to one digit and zeros: 96 becomes 100, and 365 becomes 400. A day has about 100,000 seconds. Learn that number by heart. And say the unit every time: a day or a second, bytes or bits.</p>
<ul><li>6 million homes × 100 readings: 600 million a day.</li>
<li>÷ 100,000 seconds: take away five zeros. 6,000 a second.</li>
<li>× 100 bytes × 8 bits: 4.8 million bits a second, so about 5 Mbit a second (people also write 5 Mbps).</li>
<li>600 million × 100 bytes: 60 billion bytes, which is 60 GB a day. × 400 days: 24 TB, so about 20 TB a year.</li></ul>`],
["3. Trace: your head against a calculator", `<table class="trace"><tr><th>number</th><th>in your head</th><th>calculator</th></tr>
<tr><td>readings a day</td><td>600 million</td><td>576 million</td></tr>
<tr><td>readings a second</td><td>6,000</td><td>6,667</td></tr>
<tr><td>Mbit a second</td><td>5</td><td>5.3</td></tr>
<tr><td>TB a year</td><td>20</td><td>21</td></tr></table>
<p>No line is wrong by more than a tenth. One reason: you made both 96 and 86,400 bigger. But you multiply by the first and divide by the second, so the two mistakes work against each other. With many roundings, some usually go up and others down.</p>`],
["4. The code", `<pre><code class="py">def head(x):                     # 96 becomes 100, 365 becomes 400
    return float(f"{x:.0e}")     # one digit, then zeros

def estimate(meters, readings, size, cut=head, day=100_000):
    a_day = meters * cut(readings)
    a_second = cut(a_day / day)
    mbit = cut(a_second * size * 8 / 1e6)
    tb = cut(a_day * size * cut(365) / 1e12)
    return a_second, mbit, tb

estimate(6_000_000, 96, 100)  # -&gt; (6000.0, 5.0, 20.0)</code></pre>
<p><code>estimate(6_000_000, 96, 100, float, 86_400)</code> doesn't round anything: that's the calculator column.</p>`],
["5. What do the numbers decide?", `<p>Say what each number means for the design. A number that decides nothing was a waste of time.</p>
<ul><li><b>5 Mbit a second:</b> many homes have a faster connection. In real life each message also travels in an envelope (headers and encryption). But even ten times as much is easy for one machine, so you don't have to think about the network.</li>
<li><b>20 TB a year:</b> that fits on a few disks, even if you keep three copies. Still, ask whether the readings are really needed for so long.</li>
<li><b>6,000 writes a second, day and night:</b> this is the hard part. One database often manages only a few thousand, so you are near its limit. Collect the readings and write 1,000 of them in one go: then it's only 6 bigger writes a second. Or split them by meter over several machines.</li></ul>`],
["6. The trap: when do they arrive?", `<p>6,000 a second is an average. But every meter has a clock, and all of them want to send at 12:00, 12:15 and 12:30. The closer together the 6 million messages arrive, the busier it gets:</p>
<table class="trace"><tr><th>all arrive within</th><th>a second</th><th>times the average</th></tr>
<tr><td>10 seconds</td><td>600,000</td><td>90</td></tr>
<tr><td>60 seconds</td><td>100,000</td><td>15</td></tr>
<tr><td>900 seconds</td><td>6,667</td><td>1</td></tr></table>
<p>You don't have to buy 90 times as many machines. Let each meter wait for a random time of up to 15 minutes before it sends, and the peak is gone. People don't follow the clock so exactly. For them, 2 to 5 times the average is a good guess.</p>
<p>Test every estimate with two questions. When is the busiest moment? And would I decide something else if the number were twice as big?</p>`]]},
faq:[
["How can I multiply such big numbers in my head?", `<p>Multiply the digits, then count the zeros. Take 20 million × 50 KB. The digits: 2 × 5 = 10. The zeros: 20 million is a 2 with 7 zeros, and 50 KB is a 5 with 4 zeros, 50,000 bytes. So write 11 zeros behind the 10. That's a 1 with 12 zeros: 1 TB. KB, MB, GB and TB stand for 3, 6, 9 and 12 zeros.</p>`],
["Is a kilobyte 1,000 or 1,024 bytes?", `<p>People use both. Disks and networks count in thousands. Memory is counted in steps of 1,024, and the exact names for those are KiB, MiB, GiB and TiB. The gap grows with the size: about 2% for a kilobyte, but about 10% for a terabyte. In an estimate, take 1,000. You round much harder than that anyway.</p>`],
["10,000 people are online. How many requests a second is that?", `<p>You can't know yet. Ask how often each of them does something. If everybody clicks about every 10 seconds, it's 10,000 ÷ 10 = 1,000 requests a second. "Users at the same time" and "requests a second" are two different numbers, and they are often mixed up. In a chat app, many people are connected and few are writing.</p>`],
["How do I guess what one server can do?", `<p>Ask how long one request keeps the processor busy. If it's 5 ms, one core (one worker inside the processor) does 200 requests a second, and a machine with 8 cores does 1,600. Then leave some room. Waiting for the database doesn't count, as long as the server works on many requests at the same time: then the core does other work in the meantime. In a real project, don't guess: measure it with a load test.</p>`],
["What if my estimate is wrong by a factor of two?", `<p>Usually nothing changes. Most designs have to change when a number gets ten times as big, not when it doubles. Check it out loud: "With 12,000 writes a second instead of 6,000, I'd still write them in bundles." If a factor of two does change your decision, say so, and plan for the bigger number.</p>`]],
myth:[
["A million users need a huge system", `Divide first. A million people who send 10 requests a day make about 120 a second, and perhaps 600 at the busiest time. One ordinary server can often do that, and a second one is there in case it breaks. What counts is how much each person does, and when.`],
["A request takes 100 ms, so one server manages 10 a second", `Only if it works on one request at a time. Often most of the 100 ms is waiting, for example for the database, and meanwhile the server works on other requests. With 50 of them at the same time, it manages 500 a second.`],
["A lot of data means a lot of requests", `These are two separate numbers. An archive holds a lot, but hardly anybody opens it: think about storage. The football results are tiny, but on Saturday evening everybody reads them: think about requests. Work out both, and see which one is big.`]]});
