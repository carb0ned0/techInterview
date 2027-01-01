// ==== mobile.sd ====
MORE({id:"mobile.sd",
wk:{t:"One shopping list, two phones, no signal",
h:`<p>Kim and Sol share a shopping list in an app. This morning it said: <b>milk, bread, tea</b>. Then both phones lose the signal, and both people go on using the app:</p>
<ul><li>Kim still has bread, deletes it from the list, and adds rice.</li>
<li>A little later, Sol adds jam.</li></ul>
<p>In the evening both phones are online again. What should the list say?</p>`,
steps:[
["1. The obvious way: the newest list wins", `<p>Sol was the last to change something. So the app keeps Sol's list and throws Kim's away: <b>milk, bread, tea, jam</b>. That's last-writer-wins for the whole list.</p>
<p>The rice is gone, and the bread is back. Everything that Kim did today is lost, and nobody gets an error.</p>`],
["2. The second try: put both lists together", `<p>Then keep everything that stands on at least one of the two lists: <b>milk, bread, tea, jam, rice</b>. Now the rice is there. But so is the bread, although Kim deleted it. And if Kim deletes it again, it comes back with the next sync.</p>
<p>Look at the bread closely. It's on Sol's list, but not on Kim's. That can mean two things: Kim deleted it, or Sol added it. <b>Two lists can't tell you which.</b></p>`],
["3. What to carry along: the list from this morning", `<p>A third list can tell you: the one that both phones started from. It's called the <b>base</b>. The bread was on it, so Sol can't have added it: Kim deleted it. The rice wasn't on it, so Kim added it.</p>
<p>Now you can ask a better question. Not "which list is right?", but <b>"what has each phone changed since the base?"</b> For that, each phone keeps two lists: the one that you see, and a copy of the last one that came from the server.</p>`],
["4. Trace it", `<table class="trace"><tr><th>item</th><th>base</th><th>Kim</th><th>Sol</th><th>result</th></tr>
<tr><td>bread</td><td>yes</td><td>no</td><td>yes</td><td>deleted by Kim</td></tr>
<tr><td>jam</td><td>no</td><td>no</td><td>yes</td><td>added by Sol</td></tr>
<tr><td>milk</td><td>yes</td><td>yes</td><td>yes</td><td>no change</td></tr>
<tr><td>rice</td><td>no</td><td>yes</td><td>no</td><td>added by Kim</td></tr>
<tr><td>tea</td><td>yes</td><td>yes</td><td>yes</td><td>no change</td></tr></table>
<p>What was added goes in, what was deleted goes out, and the rest stays. So in the evening the list says: jam, milk, rice, tea. All three changes are in it. Whoever has left an item alone has no say about it.</p>`],
["5. The code", `<pre><code class="py">def merge(base, kim, sol):
    added = (kim - base) | (sol - base)
    deleted = (base - kim) | (base - sol)
    return (base | added) - deleted

base = {"milk", "bread", "tea"}
kim = {"milk", "tea", "rice"}
sol = {"milk", "bread", "tea", "jam"}
sorted(merge(base, kim, sol))  # -&gt; ['jam', 'milk', 'rice', 'tea']</code></pre>
<p>These are Python sets. <code>kim - base</code> means: what is in Kim's list, but not in the base. The sign <code>|</code> puts two sets together. The method is called a <b>three-way merge</b>, because it looks at three versions. Git does the same with the lines of a file.</p>`],
["6. In a real app: send what you did, not what you have", `<p>Each phone already writes its changes down, in the outbox. Kim's outbox says "delete bread, add rice", and Sol's says "add jam". That's exactly the difference from the base. So the phones send these entries, and the server carries them out one by one. Each entry has its idempotency key, so a repeated request does no harm.</p>
<p>The server has to pass on deletions as well. A third phone was off all day and asks: "What is new since this morning?" If the answer is only "jam and rice", the bread stays on that phone. So "bread: deleted" must be a part of the answer. Such an entry is called a <b>tombstone</b>.</p>`],
["7. The cost, the tests, and where you need a rule", `<p>n items cost O(n), and the base needs as much space as the list. Test these cases:</p>
<ul><li><b>Both add jam.</b> It should be there once. With a set, that happens by itself. If each entry has an ID of its own, you get two.</li>
<li><b>The next day.</b> The merged list must become the new base on both phones. With the old base, it goes wrong as soon as Kim adds bread again: it looks as if Sol had deleted it.</li>
<li><b>Both change the same thing.</b> The list says 1 milk. Kim makes it 2, and Sol makes it 3. No base can decide that. Here you need a rule: the later change wins, or the app asks.</li></ul>`]]},
faq:[
["A cache and a local database are both data on the phone. What's the difference?", `<p>Ask what happens if you delete it. Everything in a cache can be loaded again, so it may go at any time. The phone's system may throw it away too, when space gets short. The database of an offline-first app is different: a change that hasn't been sent yet exists nowhere else in the world. So never put the outbox into the cache folder, and don't let a "clear cache" button delete it.</p>`],
["How can a new note have an ID before the server has seen it?", `<p>The phone makes one up: a UUID, a random number so long that two phones practically never pick the same one. So the note has its final name from the first second. A photo can point to it while both are still waiting in the outbox. And if the request is sent twice, the server sees the same ID and stores only one note. With numbers from the server, you'd need a temporary name first and would have to replace it everywhere later.</p>`],
["What if the server refuses a change that I made offline?", `<p>It can happen: somebody has closed the project, or you may no longer edit it. But you've seen the change on your screen for hours. So a good app shows small signs: waiting, sent, refused. If the server says no, the app tells you why, and it keeps your text so that you can use it elsewhere. The entry must leave the outbox, or it can block everything behind it. And some things shouldn't be possible offline at all, such as booking the last seat.</p>`],
["Should the app check first whether there's a network?", `<p>Don't rely on it. A phone can be in a hotel's Wi-Fi and still not reach your server. And one second after the check, the train is in a tunnel. So send the request, set a time limit, and treat a failure as something normal: the change stays in the outbox. The system can tell your app when the network is back. That's a good moment to try again, but it's no promise.</p>`],
["How is this interview different from a normal system design interview?", `<p>The steps are the same: ask, estimate, draw, go deeper. But most of the boxes are inside the phone: the screen, a layer that hands out data (often called a repository), the local database, the outbox, the sync engine. The backend can stay one box with an API. Good first questions: must it work offline? How fresh must the data be? Which old versions are still in use? Think of three days without a network, not of a million requests a second.</p>`]],
myth:[
["With a staged rollout, I can take a bad version back", `You can stop the rollout. But whoever has the new version keeps it: the stores don't put the old one back on people's phones. You have to ship a repaired one, and that takes time. So put a risky part behind a flag that you can switch off from the server.`],
["Offline-first means that all the data is on the phone", `Only what this person will need soon: the latest notes, the first pages of a feed, today's tickets. The rest stays on the server until somebody asks for it. So decide what may be missing offline, and say it on the screen. An empty page looks like a mistake.`],
["If I order a sync every 15 minutes, I get one every 15 minutes", `It's a wish. The system collects the work of many apps, waits for a good moment, and lets an app that you rarely open wait longer. On an iPhone you can only say "not before this time". So sync when the app opens, too.`],
["When the new version is in the store, I can switch off the old API", `Many people update weeks later, and some never do. Count which versions still call the old API. And build one check into the very first version: "This app is too old, please update." You can't add it later to an app that people already have.`]]});
