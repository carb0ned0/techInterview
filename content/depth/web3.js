// ==== web.perf ====
MORE({id:"web.perf",
wk:{t:"Four ideas for a slow photo: which one is worth the work?",
h:`<p>The website of a zoo shows a big photo of the new penguin. People come for this photo, and with a weak signal they wait 2 seconds for it, that's 2,000 ms. The page is made of four files:</p>
<ul><li><code>html</code>, 300 ms: the page itself. It tells the browser about the next two files.</li>
<li><code>style</code>, 200 ms: the CSS, with colours and sizes.</li>
<li><code>script</code>, 900 ms: a slideshow. As soon as it's there, it puts the photo into the page.</li>
<li><code>photo</code>, 800 ms.</li></ul>
<p>There are four ideas. Make the style file half as big, or the script, or the photo. Or name the photo in the HTML itself, with an <code>&lt;img&gt;</code>. Which one comes first?</p>`,
steps:[
["1. The obvious way: make every file smaller", `<p>Smaller files arrive sooner. So the team halves all three: fewer style rules, less code, a better format for the photo. That's a lot of work. With it, people see the photo after 1,150 ms instead of 2,000.</p>
<p>That's better, but nobody can say which part of the work has helped. One of the three parts did nothing at all. And one line in the HTML would have done more than all of them together. <b>The size of a file doesn't tell you whether anybody is waiting for it.</b></p>`],
["2. What to carry along", `<p>A browser can't load a file that it doesn't know about. While it reads the HTML, it finds the style file and the script. It doesn't find the photo, because only the script knows about that. So first the script has to load and run.</p>
<p>So write down for each file <b>what it waits for</b>. It starts when the last of these is done. Add its own time, and you know when it's done itself.</p>
<p>The table gets one more row that is no file: the moment when people <b>see</b> the photo. For that, the browser needs the photo and also the style file, because it doesn't draw the page without its style. The photo is the biggest thing on the screen, so this moment is the LCP.</p>`],
["3. Trace it", `<table class="trace"><tr><th>file</th><th>waits for</th><th>start</th><th>done</th></tr>
<tr><td>html</td><td>nothing</td><td>0</td><td>300</td></tr>
<tr><td>style</td><td>html</td><td>300</td><td>500</td></tr>
<tr><td>script</td><td>html</td><td>300</td><td>1,200</td></tr>
<tr><td>photo</td><td>script</td><td>1,200</td><td>2,000</td></tr>
<tr><td>seen</td><td>style, photo</td><td>2,000</td><td>2,000</td></tr></table>
<p>Here is the same as a picture. One <code>=</code> is 100 ms. The Network panel of your browser's developer tools draws it too. It's called a waterfall.</p>
<pre><code>html   ===
style     ==
script    =========
photo              ========</code></pre>
<p>Now walk backwards from the photo. It waited for the script, and the script waited for the HTML: 300 + 900 + 800 = 2,000. That's the longest chain, and it decides. The style file has to be there too before anybody sees something, so it belongs to the critical rendering path. But it isn't on the longest chain: it was ready 1,500 ms before the photo.</p>`],
["4. Try each idea on paper", `<p>Change one thing, and work out the table again. Half the size counts as half the time. The last two rows start from the page that has the photo in its HTML already.</p>
<table class="trace"><tr><th>change</th><th>seen at</th><th>saves</th></tr>
<tr><td>style half</td><td>2,000</td><td>0</td></tr>
<tr><td>photo half</td><td>1,600</td><td>400</td></tr>
<tr><td>script half</td><td>1,550</td><td>450</td></tr>
<tr><td>all three half</td><td>1,150</td><td>850</td></tr>
<tr><td>photo in the HTML</td><td>1,100</td><td>900</td></tr>
<tr><td>then script half</td><td>1,100</td><td>0</td></tr>
<tr><td>then photo half</td><td>700</td><td>400</td></tr></table>
<p>The best idea makes no file smaller. It takes the script out of the chain, so the photo no longer has to wait for it.</p>
<p>Now look at the script. At first, halving it saved 450 ms. Afterwards it saves nothing, because the photo doesn't wait for the script any more. <b>A repair can change the longest chain. So measure again before you choose the next one.</b></p>`],
["5. The code", `<pre><code class="py">def times(files):
    done = {}
    for name, (ms, after) in files.items():
        start = max([done[f] for f in after], default=0)
        done[name] = start + ms
    return done

page = {
    "html": (300, []),
    "style": (200, ["html"]),
    "script": (900, ["html"]),
    "photo": (800, ["script"]),
    "seen": (0, ["style", "photo"]),
}
better = {**page, "photo": (800, ["html"])}
[times(page)["seen"], times(better)["seen"]]  # -&gt; [2000, 1100]</code></pre>
<p>Each turn of the loop is one row of the first table. A file has to stand below the files that it waits for. The HTML waits for nothing, so <code>default=0</code> lets it start at 0.</p>`],
["6. What it costs, and what it leaves out", `<p>The sum is cheap: for each file, you look once at everything that it waits for. And you don't have to guess the times. The Network panel shows for each file when it started and how long it took to load. How long a script runs, you see in the Performance panel.</p>
<p>But the sum leaves two things out. Files that load at the same time share the line, so each of them takes longer. And while a script runs, the browser can't draw. This slideshow runs only for a moment. But if a script is busy for 300 ms when the photo arrives, people see the photo only after that. A tap has to wait as well: that's INP, a different number.</p>
<p>So the sum tells you what to try first. Whether it has helped, you only know when you measure again, best with real visitors.</p>`],
["7. The cases to test", `<ul><li><b>The style file takes 1,500 ms.</b> With the photo in the HTML, the photo is there at 1,100 ms, but nobody sees it before 1,800. Now the style file is on the longest chain.</li>
<li><b>The script stands in the head, without <code>defer</code>.</b> Then the browser stops building the page until the script has run. It does look ahead in the HTML and loads the photo meanwhile, but it shows nothing. So "seen" waits for the script too: 1,200 ms instead of 1,100.</li>
<li><b>The second visit.</b> Files that lie in the browser's cache cost almost no time. So measure with an empty cache as well. That's what a new visitor has.</li></ul>`]]},
faq:[
["What's the difference between preload, preconnect and prefetch?", `<p><code>preload</code> loads a file that this page needs soon, but that the browser would find late, for example a font that's only named in the CSS. <code>preconnect</code> loads nothing. It only opens the connection to another server, so that the first file from there comes sooner. <code>prefetch</code> loads something for the <b>next</b> page, when there's nothing more urgent to do. You can write each of them as a <code>&lt;link&gt;</code> in the head of the page.</p>`],
["What is TTFB, and why isn't it one of the Core Web Vitals?", `<p>It's the time to first byte: how long it takes until the first byte of the HTML arrives. Nobody can see a byte, so it isn't one of the three. But nothing can appear before it. If the first byte needs 3 seconds, LCP takes more than 3 seconds, however small your photo is. Then the problem lies before your page: in the server, in a redirect, or in the long way to the server.</p>`],
["What is a long task, and how do I break it up?", `<p>A task is a piece of work that the main thread does without a break. If it takes more than 50 ms, it's called long. A tap in that time has to wait until the task is finished. So take a break after each small piece, for example after 100 rows: with <code>await scheduler.yield()</code>, or with <code>setTimeout</code> where a browser doesn't have that. In the break, the browser can answer the tap.</p>`],
["My site has only a few visitors. Where do I get field data?", `<p>Google's public data (CrUX) only covers pages with enough visitors. But you can measure for yourself: a small script reads the numbers in the visitor's browser and sends them to your server. Google's free library <code>web-vitals</code> does the reading for you. Not every browser reports all three numbers, and with few visits a single slow phone changes the result a lot. So also try your page on a real, cheap phone, over mobile data.</p>`],
["Should the server compress my photos with gzip too?", `<p>No. JPEG, WebP and AVIF are compressed already. gzip finds hardly anything to save there, and only costs time. gzip and Brotli are for text: HTML, CSS, JavaScript, JSON and SVG. You make a photo smaller when you send it in the size that the screen needs, and in a newer format.</p>`]],
myth:[
["A script of 200 KB costs as much as a photo of 200 KB", `Only on the way. When a photo has arrived, the browser unpacks it, usually on another thread, and draws it. A script has to be read, translated and run. While it runs, the page can't answer a tap. On a cheap phone, that can take longer than the download.`],
["If I preload every important file, the page gets faster", `Preload doesn't make the line any wider. It changes who goes first. If ten files go first, they share the line, and the one that people wait for arrives later. Use it for the one or two files that the browser would otherwise find too late.`],
["When the loading circle in the tab stops, the page is ready", `It stops when the files are there that the page itself asked for. A script may still be waiting for the list of products, or be so busy that a tap gets no answer. That's why LCP, INP and CLS look at what people see and feel.`],
["My page is slow, so I need a faster server", `A faster server shortens the wait for the first byte. But much of the time can pass on the phone: a script that works for two seconds, or a late banner that pushes the text down. The server can't repair that. So first find out where the time goes.`]]});
