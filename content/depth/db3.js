// ==== db.lsm ====
MORE({id:"db.lsm",
wk:{t:"A new file every hour: when should the files be merged?",
h:`<p>A game saves every move of its players in an LSM tree. New moves are collected in memory. Once an hour the memory is full, and they go to the disk as one sorted file of 1 GB. (These are example numbers.)</p>
<p>So every hour there's one file more. When should the database merge them? Never? After every new file? Or is there something in between? Two numbers decide: how many files a search has to look into, and how many GB the disk has to write.</p>`,
steps:[
["1. Never merge", `<p>Then every move is written to a file exactly once, and the disk has little to do: 1 GB an hour. (The log comes on top, but it's the same in every case. So we leave it out.)</p>
<p>After 729 hours, which is about a month, there are 729 files. Now you want to see all moves of Ana. Any of these files can have some of them. So one single question means 729 files to look into, and next month it's twice as many.</p>`],
["2. Merge after every new file", `<p>Now there's always only one file, and a search is quick. But look at the disk. In hour 2 it writes the new file (1 GB), and then the merged one (2 GB). In hour 9 it's 1 + 9 GB. And in hour 729 it's 1 + 729 = 730 GB, just to put away 1 GB of new moves. That's about 200 MB every second, for the whole hour.</p>
<p>Where does all this work come from? In that hour, 728 old GB are copied, and nothing in them has changed.</p>`],
["3. The idea: only files of the same size", `<p>To copy a big file because of a small one is a waste. So wait until there are <b>three files of the same size</b>, and merge only these three. Three files of 1 GB become one of 3 GB. Three of 3 GB become one of 9 GB, and so on. Perhaps you know games in which three equal tiles melt into a bigger one. It's the same here.</p>
<p>All you have to carry along is the list of the sizes, with the newest file at the end. (Every move is new, so no key comes twice. That's why the merged file is as big as the three together.)</p>`],
["4. Trace it", `<p>All sizes are in GB.</p>
<table class="trace"><tr><th>hour</th><th>files after it</th><th>written</th><th>so far</th></tr>
<tr><td>1</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>2</td><td>1, 1</td><td>1</td><td>2</td></tr>
<tr><td>3</td><td>3</td><td>4</td><td>6</td></tr>
<tr><td>4</td><td>3, 1</td><td>1</td><td>7</td></tr>
<tr><td>5</td><td>3, 1, 1</td><td>1</td><td>8</td></tr>
<tr><td>6</td><td>3, 3</td><td>4</td><td>12</td></tr>
<tr><td>7</td><td>3, 3, 1</td><td>1</td><td>13</td></tr>
<tr><td>8</td><td>3, 3, 1, 1</td><td>1</td><td>14</td></tr>
<tr><td>9</td><td>9</td><td>13</td><td>27</td></tr></table>
<p>In most hours, the disk writes only 1 GB. But look at hour 9. The new file is the third one with 1 GB, so these three become one with 3 GB. That is now the third one with 3 GB, so again three become one. This makes 1 + 3 + 9 = 13 GB in one hour.</p>`],
["5. The whole month", `<p>Four rules, 729 hours each. The files are counted when the merging is done.</p>
<table class="trace"><tr><th>when to merge</th><th>most files</th><th>GB written</th></tr>
<tr><td>never</td><td>729</td><td>729</td></tr>
<tr><td>after every file</td><td>1</td><td>266,813</td></tr>
<tr><td>three equal files</td><td>12</td><td>5,103</td></tr>
<tr><td>nine equal files</td><td>24</td><td>2,916</td></tr></table>
<p>Look at the third line. Why is it so little? A move is written when it comes in, and again each time its file grows: 1, 3, 9, 27, 81, 243, 729. So in the whole month, each move is written only seven times. And there are never more than two files of one size, because the third one starts a merge. That's the 12 in the table: six sizes, from 1 to 243, and two files of each.</p>
<p>The last line shows that you can choose. If you wait for nine equal files instead of three, the disk writes less, but a search has to look into more files.</p>`],
["6. The code", `<pre><code class="py">def run(hours, rule):
    files, written, most = [], 0, 0
    for _ in range(hours):
        files.append(1)               # the new file, 1 GB
        written += 1
        n = rule(files)               # merge how many?
        while n:
            size = sum(files[-n:])
            files[-n:] = [size]       # n files become one
            written += size
            n = rule(files)
        most = max(most, len(files))
    return most, written

def never(files):
    return 0

def always(files):
    return 2 if len(files) &gt; 1 else 0

def equal(files):
    return 3 if files[-3:] == 3 * files[-1:] else 0

ways = (never, always, equal)
[run(729, w) for w in ways]  # -&gt; [(729, 729), (1, 266813), (12, 5103)]</code></pre>
<p>A rule looks at the sizes and says how many files to merge, counted from the end. 0 means that there's nothing to do. In the rule <code>equal</code>, <code>3 * files[-1:]</code> is a list with the last size three times. So this rule says 3 if the last three files have the same size.</p>`],
["7. What it costs, and what to test", `<ul><li><b>Space.</b> The old files can go only when the merged one is complete. When three files of 243 GB become one, all the data is on the disk twice for a while. So keep half of the disk free.</li>
<li><b>Big merges.</b> 5,103 GB in a month is 7 GB an hour, but only on average. The last merge alone writes 729 GB. A real database does that in the background, and it can take hours. In a test that runs for one day, you never see it.</li>
<li><b>Keys that come again.</b> Then a merge keeps only the newest value, and the new file is smaller. So test with keys like your real ones.</li></ul>
<p>This way is called <b>size-tiered compaction</b>. Real databases look for files of similar size, not of exactly the same. Cassandra, for example, waits for four of them if you don't change the setting. The other well-known way, leveled compaction, writes more, so that a search has to look into fewer files.</p>`]]},
faq:[
["The log is there for a crash. Can I still lose data when the power fails?", `<p>Yes, that depends on a setting. After a crash, the database reads the log and puts the values back into memory. But when the power fails, only the entries that are really on the disk are left. To wait for the disk after every write is safe, but slower. So Cassandra, for example, says "saved" at once, and by default it makes sure only every ten seconds that the log is on the disk. A power failure can cost it the last seconds. For that case, it usually has copies on other machines.</p>`],
["Why not go into the file and correct the old value?", `<p>Then each write would have to find its place first, and the disk would jump from one place to the next. That's exactly what an LSM tree wants to avoid. The files are also packed without gaps, like a printed dictionary. If a new value is longer, everything behind it has to move. And a file that never changes has advantages: many can read it at the same time without a lock, it can be compressed well, and for a backup you just copy it.</p>`],
["If Bloom filters skip the files, why merge at all?", `<p>There are three reasons. First, a filter normally answers only for one exact key. If you want all names from Sa to Sm, it can't help, and almost every file has to be looked at. Second, a filter sometimes says "maybe" by mistake. With 1% mistakes and 700 files, each search reads about 7 files for nothing. And third, without merging, old and deleted values would never go away, and the disk would fill up.</p>`],
["My server has an SSD. Does the choice still matter?", `<p>Less than with a hard disk, because an SSD can jump around quickly. But writing wears it out, and a B-tree writes whole pages. If only 100 bytes in a page of 8 KB are new, it writes about 80 times what it has to. An LSM tree also writes each value several times, but usually not that often. And its files can be packed more tightly. For most apps, both are fast enough. Then choose the database by what you want to ask it, not by its engine.</p>`],
["What if new data comes in faster than the database can merge?", `<p>Then the files pile up, and every search gets slower. Some databases, such as RocksDB, then slow down the writers on purpose, or stop them for a while. You can work out the limit beforehand. Say that each value is written ten times in all, and the disk manages 500 MB a second. Then your app can save at most 50 MB a second in the long run. A test of five minutes looks much better, because the big merges haven't started yet.</p>`]],
myth:[
["The files never change, so every value is written only once", `Each merge writes it again, into a new file. In the worked example, each move is written seven times in a month. That's still quick, because the disk writes big pieces, one after the other, and not one page here and one page there.`],
["SQL databases use B-trees, NoSQL databases use LSM trees", `How you ask and how the data lies on the disk are two different things. MongoDB counts as NoSQL, and it uses B-trees. CockroachDB and TiDB speak SQL, and they keep their data in LSM trees. So look up which storage engine is inside.`],
["Reading from an LSM tree is always slow", `One single key is usually found quickly. New values are still in memory, and the filters skip nearly all files that don't have the key. So often only one file is read. What costs more is a range, such as all words that start with "ba". There, many files can have a part of the answer.`],
["A B-tree always writes all over the disk", `That depends on the keys. Random ids land everywhere in the tree. But if every new row gets the next number, the new rows go side by side into the last page. And a B-tree collects changes in memory too, so ten changes in one page are often written in one go.`]]});
