// ==== os.linux ====
MORE({id:"os.linux",
wk:{t:"Everybody may read this file. Why is the web server refused?",
h:`<p>Mia has made a web page. It lies in her home folder, and a web server on the same computer should show it. The web server runs as a user of its own, called <code>web</code>. Everybody may read the file, and still the server reports <b>Permission denied</b>.</p>
<p>Here is the path to the file, with every folder on it. On most Linux systems, <code>namei -l /home/mia/site/index.html</code> shows it like this:</p>
<pre><code>drwxr-xr-x root root  /
drwxr-xr-x root root  home
drwx------ mia  users mia
drwxr-xr-x mia  users site
-rw-r--r-- mia  users index.html</code></pre>
<p>Behind the letters you see the owner and the group. Who says no here?</p>`,
steps:[
["1. The obvious way: allow everything", `<p>On the internet you find this advice: <code>chmod -R 777 /home/mia</code>. It gives all rights to everybody, for all her files. After that, the page works.</p>
<p>But now every user and every program on this computer can read Mia's letters, change her page and delete her files. It's like taking all the doors out of a house because one key didn't fit. And you still don't know which door it was.</p>`],
["2. Read the letters", `<p>Take <code>drwxr-xr-x</code>. The first letter says what it is: <code>d</code> is a folder (a directory), and <code>-</code> is a file. Then come three times three letters: for the <b>owner</b>, for the <b>group</b> and for <b>all others</b>. A <code>-</code> in there means "not allowed".</p>
<ul><li><code>r</code>: read the file, or list the names in the folder</li>
<li><code>w</code>: change the file, or add and remove names in the folder</li>
<li><code>x</code>: run the file as a program, or <b>pass through</b> the folder</li></ul>
<p>Only three of the nine letters count for you. Are you the owner? Then it's the first three. If not, are you in the group? Then it's the middle three. If not, it's the last three. The web server isn't Mia, and it isn't in the group <code>users</code> or <code>root</code>. So for the web server, the last three letters count everywhere.</p>`],
["3. Walk along the path", `<p>Linux begins at <code>/</code>, the top folder, and takes one name after the other. In every folder you need an <code>x</code> to get any further. Only at the file itself does it matter what you want to do. Here that's reading, so <code>r</code>. The first "no" ends the walk:</p>
<table class="trace"><tr><th>place</th><th>letters</th><th>needs</th><th>ok?</th></tr>
<tr><td>/</td><td>r-x</td><td>x</td><td>yes</td></tr><tr><td>home</td><td>r-x</td><td>x</td><td>yes</td></tr><tr><td>mia</td><td>---</td><td>x</td><td>no</td></tr></table>
<p>There it is. The rights of the file are fine, but the web server never gets that far. The message names the file, although a folder has said no. That's why this mistake is so hard to find.</p>`],
["4. Open one door, and only a little", `<p>The folder <code>mia</code> needs an <code>x</code> for the others, and nothing else: <code>chmod o+x /home/mia</code>. Here <code>o</code> means the others, and <code>+x</code> adds this one right. Now the last three letters of this folder are <code>--x</code>. Walk again:</p>
<table class="trace"><tr><th>place</th><th>letters</th><th>needs</th><th>ok?</th></tr>
<tr><td>/</td><td>r-x</td><td>x</td><td>yes</td></tr><tr><td>home</td><td>r-x</td><td>x</td><td>yes</td></tr><tr><td>mia</td><td>--x</td><td>x</td><td>yes</td></tr><tr><td>site</td><td>r-x</td><td>x</td><td>yes</td></tr><tr><td>index.html</td><td>r--</td><td>r</td><td>yes</td></tr></table>
<p>The web server may pass through Mia's home, but it can't list what's in there. That would need an <code>r</code>. There's a price: if somebody knows the name of another file in her home, only the letters of that file protect it now. So it's better to put web pages into a folder of their own, such as <code>/srv/www</code>. Then her home can stay closed.</p>`],
["5. The code", `<pre><code class="py">GROUPS = {"mia": ["users"], "web": ["web"]}

PLACES = [
    ("/", "rwxr-xr-x", "root", "root"),
    ("home", "rwxr-xr-x", "root", "root"),
    ("mia", "rwx------", "mia", "users"),
    ("site", "rwxr-xr-x", "mia", "users"),
    ("index.html", "rw-r--r--", "mia", "users"),
]

def letters(user, rights, owner, group):
    if user == owner:
        return rights[0:3]
    if group in GROUPS[user]:
        return rights[3:6]
    return rights[6:9]

def who_says_no(user, want):
    for place in PLACES:
        name, rights, owner, group = place
        needs = want if place == PLACES[-1] else "x"
        if needs not in letters(user, rights, owner, group):
            return name

who_says_no("web", "r"), who_says_no("mia", "r")  # -&gt; ('mia', None)</code></pre>
<p>The folder <code>mia</code> stops the web server. Nobody stops the user Mia, so her answer is <code>None</code>.</p>`],
["6. Cost, and the cases to test", `<p>Linux looks once at each name in the path, and only when the file is opened. A program that has the file open already can go on reading, even if you take all the rights away now.</p>
<p><b>Test an owner who has fewer rights than the others.</b> With <code>---r--r--</code>, Mia can't read her own file, although everybody else can. She's the owner, so only the first three letters count for her.</p>
<p><b>Test as the right user.</b> When it comes to reading and writing, these letters don't stop the administrator, <code>root</code>. So if it works for you with <code>sudo</code>, that says nothing about the web server. Try it as the web server: <code>sudo -u web cat /home/mia/site/index.html</code></p>
<p><b>All the letters are right, and it's still refused?</b> In <code>ls -l</code>, a <code>+</code> behind the letters means that there are extra rules for single users or groups, and <code>getfacl</code> shows them. Or a second guard is at work, such as SELinux.</p>`]]},
faq:[
["Linux, Ubuntu, Android: what is what?", `<p>Linux itself is only the kernel: the part that shares out the CPU and the memory and talks to the devices. Ubuntu, Debian and Fedora are distributions: the kernel together with the commands, a way to install programs, and often a desktop. The commands of this lesson work on all three. What differs is mostly the installing: <code>apt</code> on Ubuntu and Debian, <code>dnf</code> on Fedora. Android has a Linux kernel with other programs around it. macOS isn't Linux, but many of the commands work there too.</p>`],
["I log out of the server, and my program stops. How do I keep it running?", `<p>Its terminal is gone, so the program gets a signal, and normally that ends it. For a job that takes hours, start <code>tmux</code> first. It's a terminal that stays on the server. Press Ctrl+B and then D to leave it, and come back tomorrow with <code>tmux attach</code>. A program that should always run, such as a web server, is better off as a service. Then <code>systemd</code> can start it again after a crash or a restart, and <code>journalctl</code> shows you what it has printed.</p>`],
["<code>top</code> says that a program uses 350% of the CPU. How can that be?", `<p>In <code>top</code>, 100% is one whole core. A program with several threads can keep several cores busy, and 350% means three and a half of them. With 8 cores, the most is 800%. Press 1, and you see each core on a line of its own. The Task Manager in Windows counts differently: there, 100% means all the cores together. So first find out how many cores there are: <code>nproc</code> tells you. (If a core can take two threads at a time, Linux counts it as two.)</p>`],
["<code>2&gt;&amp;1</code> looks like magic. What is the <code>&amp;</code> for?", `<p>A program has two outputs: number 1 for results and number 2 for errors. <code>2&gt;1</code> would write the errors into a file with the name 1. The <code>&amp;</code> says that you mean an output, not a file: send number 2 to where number 1 is going right now. And why not write the name twice, <code>&gt; log 2&gt; log</code>? Then the file is opened twice, and both outputs begin at the start of it. They write over each other, and you find pieces of both.</p>`],
["Do I have to know all these options by heart?", `<p>No. Know which tool answers which question, and how to read its answer. You can look up the options: <code>man ls</code> shows them all (type / and a word to search, and q to leave), and most programs print a short help with <code>--help</code>. Ctrl+R finds a line that you typed before. It's the same in an interview. "I'd take <code>ss</code> to see who is listening, and I'd look up the options" is a good answer.</p>`]],
myth:[
["When you read <i>Permission denied</i>, put <code>sudo</code> in front", `It often works, and it often leads to the next problem: new files then belong to root, and you can't change them without <code>sudo</code> either. First find out what says no. And a script from the internet shouldn't get all the rights only because it asks for them.`],
["What I delete with <code>rm</code> goes into the bin", `The bin belongs to the desktop. On the command line, <code>rm</code> deletes at once, and normally it doesn't ask. After that, usually only a backup helps. So try the pattern with <code>ls</code> first: <code>ls *.log</code> shows you what <code>rm *.log</code> would delete.`],
["An exit code other than 0 means that something is broken", `Often it's only an answer. <code>grep</code> gives 1 when it finds no line, and <code>diff</code> gives 1 when two files differ. For real errors, both give 2. That's a trap in scripts: with <code>set -e</code>, a <code>grep</code> that finds nothing can end the whole script, although nothing is broken.`]]});
// ==== os.containers ====
MORE({id:"os.containers",
wk:{t:"6% busy, and still too slow. Where does the time go?",
h:`<p>A small web server runs in a container that may use <b>half a core</b>. For the cgroup, that means: 50 ms of CPU time in every 100 ms.</p>
<p>Once a second, somebody asks for a page. The program calculates for <b>60 ms</b>. On your laptop, the answer is there after 60 ms. In the container, some answers take 110 ms. But the monitor says that the core is only 6% busy. Where do the other 50 ms come from?</p>`,
steps:[
["1. The obvious way: look at the average", `<p>60 ms of work in every second is 6% of a core, and 50% is allowed. So the limit can't be the reason, and you start to search in the network and in the code.</p>
<p>But the kernel doesn't count in seconds. It counts in periods of 100 ms, and the average over a second hides what happens inside them. It's like a fever: in the average of the whole year, nobody can see it.</p>`],
["2. What the kernel carries along", `<p>The container has a <b>quota</b>: 50 ms of CPU time for each period. The kernel carries along one number: how much of it is left. While the program runs, this number goes down. At 0, the kernel <b>pauses all the threads of the container</b>, even if the cores have nothing else to do.</p>
<p>When the next period begins, the number is back at 50. What you didn't use is gone. Normally you can't save it for later.</p>`],
["3. Trace one request", `<p>It comes in just when a period begins:</p>
<table class="trace"><tr><th>until ms</th><th>program</th><th>quota left</th><th>work left</th></tr>
<tr><td>50</td><td>runs</td><td>0</td><td>10</td></tr><tr><td>100</td><td>paused</td><td>0</td><td>10</td></tr><tr><td>110</td><td>runs</td><td>40</td><td>0</td></tr></table>
<p>Only 10 ms of work were missing, but the program had to wait for the next period. That's where the 50 ms go. If a request comes in at another moment, the pause is usually shorter, or there's none at all. So some answers are quick and others are late, and you can't see why.</p>`],
["4. Do more threads help?", `<p>Share the work between five threads, each on a core of its own. Now they use up the quota together: 50 ms of CPU time are gone after only 10 ms. Then all five are paused. How long does an answer take, in ms?</p>
<table class="trace"><tr><th>threads</th><th>without a limit</th><th>with the limit</th></tr>
<tr><td>1</td><td>60</td><td>110</td></tr><tr><td>2</td><td>30</td><td>105</td></tr><tr><td>5</td><td>12</td><td>102</td></tr></table>
<p>With the limit, more threads hardly help. They only reach the pause sooner. This happens quite often: many programs start one thread for each core that they see, and in a container they may see all the cores of a big machine.</p>`],
["5. The code", `<pre><code class="py">PERIOD = 100  # ms

def done_at(work, threads, quota):
    now = 0
    while True:
        # a new period, a full quota
        most = threads * PERIOD
        part = min(work, quota, most)
        work -= part
        if work == 0:
            return now + part / threads
        # paused until the next period
        now += PERIOD

[done_at(60, n, 50) for n in (1, 2, 5)]  # -&gt; [110.0, 105.0, 102.0]</code></pre>
<p>In each period, the program gets through as much as the work, the quota and the number of threads allow. The smallest of the three decides. A real kernel hands the quota to the cores in small portions, so real numbers differ a little.</p>`],
["6. What helps, and the cases to test", `<p>In the container, look into the file <code>/sys/fs/cgroup/cpu.stat</code>. <code>nr_throttled</code> counts the periods with a pause. If this number grows, the limit slows you down, whatever the average says. Then raise the limit, and choose a number of threads that fits it.</p>
<p><b>Test 50 ms of work, and then 51 ms.</b> The first is finished after 50 ms, the second after 101 ms. One more ms of work, and you wait 51 ms longer.</p>
<p><b>Test a long job, such as 230 ms.</b> It takes 430 ms, about twice as long. That's what you expect from half a core. The surprise is only in the short ones.</p>`]]},
faq:[
["My app runs in the container. Why can't my browser reach it?", `<p>There are two usual reasons. First, the app listens only on <code>127.0.0.1</code>. That means "only from here", and here is the container. Let it listen on <code>0.0.0.0</code>, that is on all its addresses. Second, the port isn't published. <code>docker run -p 127.0.0.1:8080:80</code> takes what arrives at port 8080 of your computer and hands it to port 80 in the container. If you leave out the <code>127.0.0.1:</code>, other computers in your network can reach it too.</p>`],
["How can Docker run on Windows or a Mac, if a container needs a Linux kernel?", `<p>It starts a small virtual machine with Linux in the background, and all your containers run in there. So there is a virtual machine after all, but one for all of them. An image needs no kernel of its own. An Ubuntu image has the files and commands of Ubuntu, and that's all. Type <code>uname -r</code> in the container, and you see the version of the kernel that it shares.</p>`],
["Why does <code>free</code> in a container show the memory of the whole machine?", `<p>It reads <code>/proc/meminfo</code>, and this file describes the whole machine. The limit is written somewhere else: in <code>/sys/fs/cgroup/memory.max</code>. That's a trap for programs that plan with a part of all the memory. On a machine with 64 GB, a quarter is 16 GB. If the limit is 1 GB, such a program can get killed. Newer versions of Java read the limit, and so do some others. For the rest, set the size yourself.</p>`],
["I'm root in the container. Am I root on the computer too?", `<p>With the usual settings of Docker on Linux, yes. It's the same user, number 0, only with fewer rights and with walls around. You notice it when you share a folder with the container: new files in there belong to root, and you can't change them. Start the program as a normal user instead, with <code>USER</code> in the Dockerfile. Or use a user namespace, as Podman does when you start it as a normal user. Then root inside is only a normal user outside.</p>`],
["Docker, containerd, runc: who does what?", `<p><code>docker</code> is what you type: it builds images and passes your orders on. <code>containerd</code> looks after the images and the running containers. <code>runc</code> starts each one: it sets up the namespaces and the cgroup, starts your program in there, and then it's gone. There are common rules for images and for starting them, called OCI, so you can exchange the parts. Kubernetes can talk to containerd directly. It doesn't need Docker.</p>`]],
myth:[
["What I install in a running container is part of the image from then on", `It goes into the writable layer of this one container. The image stays as it was, and the next container starts without it. Write the step into the Dockerfile and build a new image. Then everybody gets the same, and later you can still read how it was made.`],
["If something doesn't work in a container, start it with <code>--privileged</code>", `That takes nearly all the walls away. The container gets every right that root can have, and it reaches the devices of the machine, even its drives. Find out which right is missing, and give only this one, with <code>--cap-add</code> or <code>--device</code>.`],
["Containers start fast because they are small", `An image can have several GB, and its container still starts fast. The reason is that no computer has to start: the kernel is running already, and it only starts one more process. For the start, the size matters only once: when the image is downloaded.`],
["Containers on the same machine can't reach each other", `In Docker's default network they can, by their IP addresses and on every port. You need <code>-p</code> only for visitors from outside. So put containers that have nothing to do with each other into different networks.`]]});
// ==== os.scheduling ====
MORE({id:"os.scheduling",
wk:{t:"Two big jobs never stop. Why does your letter appear at once?",
h:`<p>Say your computer has one core. It's turning a film into a smaller file, and it's packing a big backup. Both only calculate, so each of them would keep the core for hours. The editor sleeps until you press a key. Then it needs the core for <b>1 ms</b> (a thousandth of a second) to draw the letter, and it sleeps again.</p>
<p>Nobody may stay on the core for longer than <b>4 ms</b> at a time: that's the time slice. Then the scheduler chooses who goes next. Which rule makes sure that your letters never come late?</p>`,
steps:[
["1. The obvious way: stand in line", `<p>Everybody who wants the core stands in one line. After a turn, you go to the back. That's round robin. You press a key at ms 1, when the film has just begun its turn:</p>
<table class="trace"><tr><th>until ms</th><th>on the core</th></tr><tr><td>4</td><td>film</td></tr><tr><td>8</td><td>backup</td></tr><tr><td>9</td><td>editor</td></tr></table>
<p>Your letter is there after 8 ms, and you don't notice that. But with 30 big jobs, the editor waits for 30 turns. That's 120 ms, and now you see every letter come late. The editor wants hardly anything, but it waits as long as a program that wants everything.</p>`],
["2. Carry along how much each one has had", `<p>Write down for each program how many ms it has had on the core so far. The new rule: <b>whoever has had the least goes next.</b></p>
<p>The big jobs use every turn to the end, so their numbers grow fast. The editor sleeps most of the time, so its number stays small. Nobody has to say "the editor is important". The numbers show who needs only a little.</p>`],
["3. Trace it", `<p>At the start, the film and the backup have had 100 ms each, and the editor 5. Again you press the key at ms 1. Each row shows when a turn ends, and the numbers after it. If two numbers are equal, the film goes before the backup, and the backup before the editor:</p>
<table class="trace"><tr><th>ms</th><th>runs</th><th>film</th><th>backup</th><th>editor</th></tr>
<tr><td>4</td><td>film</td><td>104</td><td>100</td><td>5</td></tr><tr><td>5</td><td>editor</td><td>104</td><td>100</td><td>6</td></tr>
<tr><td>9</td><td>backup</td><td>104</td><td>104</td><td>6</td></tr><tr><td>13</td><td>film</td><td>108</td><td>104</td><td>6</td></tr></table>
<p>Now the letter is there after 4 ms. With 30 big jobs it's still 4 ms, because the editor doesn't stand in line behind them. At ms 5 its number is still the smallest. But now it's asleep, and only those who want the core are compared.</p>`],
["4. The trap: sleeping saves up time", `<p>An hour later, the film and the backup have had half an hour each, and the editor 5 seconds. Now you tell the editor to turn a thick book into a PDF. This time it doesn't sleep. It calculates, and its number is the smallest, turn after turn, until it has caught up. <b>If it has enough to do, the other two get nothing for almost half an hour.</b></p>
<p>The repair: when a program wakes up, its number is lifted. It may be at most one turn behind the smallest number of the others. So it still goes first, but nobody can save up time by sleeping:</p>
<table class="trace"><tr><th>turn</th><th>not lifted</th><th>lifted</th></tr>
<tr><td>1</td><td>editor</td><td>editor</td></tr><tr><td>2</td><td>editor</td><td>film</td></tr><tr><td>3</td><td>editor</td><td>backup</td></tr><tr><td>4</td><td>editor</td><td>editor</td></tr><tr><td>5</td><td>editor</td><td>film</td></tr></table>`],
["5. The code", `<pre><code class="py">TURN = 4  # ms at most

class Core:
    def __init__(self):
        # only those who want the core
        self.had = {}
        # their smallest number:
        # it never goes down
        self.least = 0

    def wake(self, name, so_far):
        lifted = self.least - TURN
        self.had[name] = max(so_far, lifted)

    def turn(self):
        had = self.had
        who = min(had, key=had.get)
        had[who] += TURN
        smallest = min(had.values())
        self.least = max(self.least, smallest)
        return who

core = Core()
# half an hour each
core.wake("film", 1_800_000)
core.wake("backup", 1_800_000)
# both have one more turn
core.turn(), core.turn()
# 5 seconds
core.wake("editor", 5_000)
[core.turn() for _ in range(3)]  # -&gt; ['editor', 'film', 'backup']</code></pre>
<p>A program that goes to sleep is taken out of <code>had</code>, and its number is kept for later. Without the <code>max</code> in <code>wake</code>, the answer would be three times <code>'editor'</code>.</p>`],
["6. Cost, and the cases to test", `<p>For every turn, the scheduler looks for the smallest number. In this code it asks everybody. Linux keeps them sorted in a tree, so with a thousand of them it takes only a few steps.</p>
<p><b>Test a program that is new.</b> It has had nothing yet. With a 0 it would fall into the same trap, so it is lifted too.</p>
<p><b>Test a program that wakes up when all the others happen to be asleep.</b> There's nobody to compare it with. That's why the code remembers <code>least</code>.</p>
<p>In Linux, this number is called <b>virtual runtime</b>, and CFS chooses by this rule. EEVDF, which came after it, also gives each turn a deadline. If a program is important, its number grows more slowly, and so it gets more turns. And when somebody wakes up with a much smaller number, Linux can even end the running turn early.</p>`]]},
faq:[
["What does <code>nice</code> do?", `<p>It makes a program let others go first. On Linux, <code>nice -n 19 ./backup</code> starts a backup that hardly slows you down: if it has to share a core with one normal program, it may get only about 1% of the time. When nobody else wants the core, it runs at full speed. The number goes from -20 (pushes ahead) to 19 (very polite). Normally only the administrator may choose a number below 0. And it's only about the CPU: the backup can still keep your drive busy.</p>`],
["Who gets the turns, processes or threads?", `<p>Threads. Without further rules, it doesn't matter which process a thread belongs to. Say two programs fight for one core. One has three busy threads, the other only one. Then the first gets three quarters of the time. If you don't want that, put the programs into groups. Then the groups share the core first, and the threads share what their group gets. Linux calls them control groups, and containers use them too.</p>`],
["How does it work with several cores?", `<p>On Linux, each core has a line of its own. With one line for all, the cores would often have to wait for each other just to read it. When a core has nothing left to do, it takes a thread from a core with a longer line. But a thread that wakes up usually goes back to its old core, because part of its data may still be in the cache there.</p>`],
["If nobody knows how long a job takes, what is SJF good for?", `<p>It shows you what's possible: if all the jobs are there from the start, no other order has a shorter average wait. And you can guess, because programs often repeat themselves. A usual guess is the middle between the last guess and the time that was really needed. Say the guess is 10 ms, and then the program needs 2 ms three times. The guess goes down to 6, 4 and 3. Sometimes you even know: a web server can see how big a file is before it sends it.</p>`],
["My CPU is at 100%. Is that bad?", `<p>Not by itself. Time on a core can't be saved for later, so a big job should take all it can get. It gets bad when others have to wait for too long. On Linux, <code>uptime</code> shows the <b>load average</b>: how many threads are running or want to run, on average. (Those that wait for the drive count too.) With 8 cores, 8 means one for each core. With 16, somebody is waiting behind each one that runs.</p>`]],
myth:[
["A high priority makes a program faster", `Only if somebody else wants the core at the same moment. A priority decides who goes first. It doesn't make the core any quicker. If there are cores with nothing to do, or if the program is waiting for the network, you won't notice any difference.`],
["If everybody takes turns, everybody is finished sooner", `Take three jobs of 10 seconds. One after the other, they're finished after 10, 20 and 30 seconds: 20 on average. With turns of 1 second, it's 28, 29 and 30: 29 on average. What gets better is the first reaction, because nobody waits long for the first turn.`],
["A thread that waits for a key press collects waiting time", `The word has two meanings here. A thread that waits for a key or a file is blocked: it doesn't want the core at all. The waiting time of a scheduler counts only the time when a thread could run, and somebody else has the core.`]]});
// ==== os.deadlock ====
MORE({id:"os.deadlock",
wk:{t:"Can these two threads freeze? Look at every possible moment",
h:`<p>A photo app has two locks: <b>P</b> for the photos and <b>S</b> for the search list. Thread 1 deletes a photo. It takes P, then S, changes both, and gives both locks back. Thread 2 tidies up the search list. It takes S, then P, and gives both back. Two people wrote this, and each part is right on its own. Can the two threads freeze each other?</p>`,
steps:[
["1. The obvious way: run it a thousand times", `<p>You start both threads, and all is well. You do it a thousand times, and all is still well. So is it safe? You don't know. In nearly every run, one thread is done with its locks before the other one needs them. The bad moment is very short, and a thousand good runs may only mean that you missed it a thousand times.</p>
<p>So don't ask "did it go wrong?". Ask "<b>can</b> it go wrong?".</p>`],
["2. Two numbers describe every moment", `<p>Each thread takes only three steps: first lock, second lock, give both back. So two numbers are enough to describe any moment: how many steps thread 1 has done, and how many thread 2 has done. They also tell you who holds what. After one step, thread 1 holds P. After two, it holds P and S. After three, nothing.</p>
<p>Each number goes from 0 to 3. That makes 4 × 4 = 16 moments, few enough to look at every one. And each time you ask the same question: <b>who can take the next step?</b></p>`],
["3. Look at all 16", `<p>Read the table like a board game. You start at the top left. A step of thread 1 (T1) goes one row down, a step of thread 2 (T2) goes one column to the right. In brackets you see what the thread holds then. Each cell says who can move next.</p>
<table class="trace"><tr><th>steps</th><th>T2: 0</th><th>1 (S)</th><th>2 (S, P)</th><th>3</th></tr>
<tr><td>T1: 0</td><td>both</td><td>both</td><td>T2</td><td>T1</td></tr>
<tr><td>1 (P)</td><td>both</td><td><b>nobody</b></td><td>-</td><td>T1</td></tr>
<tr><td>2 (P, S)</td><td>T1</td><td>-</td><td>-</td><td>T1</td></tr>
<tr><td>3</td><td>T2</td><td>T2</td><td>T2</td><td>end</td></tr></table>
<p>A dash is a moment that can't happen: both would hold the same lock. If only one can move, the other one is waiting or already done. That's normal. The first goes on, gives its locks back, and then the second gets its turn.</p>
<p>But one cell says <b>nobody</b>. Each thread has done one step. T1 holds P and waits for S, T2 holds S and waits for P. Two ways lead into this cell, and none leads out. That's the deadlock.</p>`],
["4. What keeps them there", `<p>In this one cell, you find all four conditions:</p>
<ul><li>A lock belongs to one thread at a time (<b>mutual exclusion</b>).</li>
<li>Each thread keeps its first lock while it waits for the second (<b>hold and wait</b>).</li>
<li>Nobody can take a lock away from a thread (<b>no preemption</b>).</li>
<li>T1 waits for T2, and T2 waits for T1 (<b>circular wait</b>).</li></ul>
<p>Take away any one of them, and there's a way out. The last one is the cheapest to take away: you only change the order of two lines.</p>`],
["5. The repair: the same order for both", `<p>Now T2 takes P first and then S, just like T1.</p>
<table class="trace"><tr><th>steps</th><th>T2: 0</th><th>1 (P)</th><th>2 (P, S)</th><th>3</th></tr>
<tr><td>T1: 0</td><td>both</td><td>T2</td><td>T2</td><td>T1</td></tr>
<tr><td>1 (P)</td><td>T1</td><td>-</td><td>-</td><td>T1</td></tr>
<tr><td>2 (P, S)</td><td>T1</td><td>-</td><td>-</td><td>T1</td></tr>
<tr><td>3</td><td>T2</td><td>T2</td><td>T2</td><td>end</td></tr></table>
<p>No cell says "nobody" any more. The old trap has become a dash, because both threads now begin with P. The slower one waits before it holds anything, so it's in nobody's way.</p>
<p>This works for any number of locks and threads, as long as everybody keeps to the order, and nobody waits for something else while holding a lock. Of all the locks that are taken right now, look at the one that comes last in the order. Its owner can only want a lock that comes even later, and those are all free. So there's always somebody who can go on.</p>`],
["6. The code", `<p>The program walks over the board and collects every cell where nobody can move, except the end.</p>
<pre><code class="py">def freezes(one, two):
    end = len(one) + 1, len(two) + 1    # both are done

    def held(plan, done):
        return set(plan[:done]) if done &lt;= len(plan) else set()

    def possible(i, j):                 # no lock has two owners
        return (i &lt;= end[0] and j &lt;= end[1]
                and not held(one, i) &amp; held(two, j))

    stuck, seen, todo = [], set(), [(0, 0)]
    while todo:
        i, j = todo.pop()
        if (i, j) in seen:
            continue
        seen.add((i, j))
        moves = [m for m in [(i + 1, j), (i, j + 1)]
                 if possible(*m)]
        if not moves and (i, j) != end:
            stuck.append((i, j))
        todo += moves
    return stuck

freezes("PS", "SP"), freezes("PS", "PS")  # -&gt; ([(1, 1)], [])</code></pre>
<p><code>held</code> says which locks a thread has after some steps. A moment is possible if the two threads have no lock in common. With opposite orders, there is one dead end, <code>(1, 1)</code>: each thread has done one step. With the same order, there is none.</p>`],
["7. Cost, and the cases to test", `<p>Every further thread with three steps makes the board 4 times as big. Two threads have 16 moments, ten already have 4<sup>10</sup> = 1,048,576, and real threads take far more than three steps. Tools called <b>model checkers</b> look at every moment of a small model. For a whole program that's too much, so you want a rule that is right without looking: one order for all locks, everywhere.</p>
<p>Test a single lock, <code>freezes("P", "P")</code>, and two that have nothing in common, <code>freezes("P", "S")</code>. Both lists are empty. And here is a surprise: <code>freezes("GPS", "GSP")</code> is empty as well, although P and S are taken in opposite orders. Both threads need G first, so only one of them can get as far as P and S.</p>`]]},
faq:[
["Can a thread freeze all by itself?", `<p>Yes. Python's normal <code>threading.Lock</code> doesn't look at who holds it. If a thread takes the same lock a second time before giving it back, it waits for itself, for ever. This happens when a function with a lock calls another one that takes the same lock. Or when somebody sends money from an account to the same account. An <code>RLock</code> lets its own thread in again, and it's free for others once the thread has given it back as often as it took it.</p>`],
["Can it happen without any locks?", `<p>Yes, with anything that you keep while you wait for more. Say a server has 10 database connections, and each request needs two at the same time. Ten requests come at once, each takes one, and all ten wait for a second one. With 11 connections, somebody gets a second one, finishes, and gives both back. The smallest safe number is (requests at the same time) × (connections for each − 1) + 1. It's even better if a request takes all it needs at once, or needs only one.</p>`],
["Why can a database end a deadlock, but Java or Python can't?", `<p>Because a database can undo. Most databases pick one transaction from the ring, take back everything that it changed, and free its locks. Nothing is left half done, so the program can send that transaction again. A thread has no such way back. If somebody took its lock away in the middle of a change, the others would find half-changed data. So Java and Python don't step in, and you have to prevent the ring.</p>`],
["Must I give the locks back in the reverse order?", `<p>Not to avoid a deadlock. Giving a lock back never waits, so it can't close a ring. The reverse order is a good habit, and nested <code>with</code> blocks do it for you. What counts is the order in which you <b>take</b> them. But be careful if you give one lock back and want it again later, while you still hold another one. That is taking, so the common order counts again.</p>`],
["What if I find out too late which lock I need?", `<p>Say you lock a photo and read which album it's in. Now you need the album's lock, but albums come before photos in your order. Don't take it now. Give the photo's lock back, take both locks in the right order, and <b>look again</b>: meanwhile, somebody may have moved the photo. If so, start again. Another way is to ask for the album without waiting, with <code>acquire(blocking=False)</code>. If you don't get it, give the photo's lock back and try again after a short, random time.</p>`]],
myth:[
["In Python, the GIL prevents deadlocks", `The GIL only decides which thread runs Python code right now. A thread that waits for one of your locks lets go of the GIL and sleeps. So two threads can each hold one of your locks and wait for the other one, with the GIL or without it.`],
["A deadlock shows up as a busy processor", `It's the other way round. A thread that waits for a normal lock sleeps, and uses no processor time. The server looks calm, and only the answers stop coming. So watch for requests that never finish, and not just the load. High load without progress looks more like an endless loop or a livelock.`],
["Two threads that share only one lock can't freeze each other", `With a plain lock, and nothing else to wait for, that's right. With a reader-writer lock, it isn't. Two threads may read at the same time, and then both want to write. Each waits until the other one stops reading, and neither does. If you may have to write, take the write lock from the start.`],
["Async code has only one thread, so it can't deadlock", `Its tasks can wait for each other too. One holds lock A, pauses at an <code>await</code>, and then wants B. The other holds B and wants A. Both sleep for ever, while the event loop goes on and serves all the other tasks. That makes it even harder to notice.`]]});
// ==== os.vm ====
MORE({id:"os.vm",
wk:{t:"How to save a running game without stopping it",
h:`<p>A game server keeps everything in memory. Once an hour it writes it all to disk, and that takes a minute. Meanwhile the players play on, and the scores change. But the saved copy must show one single moment. Otherwise it could hold Ana's score from the beginning of the minute, and Ben's from the end. How can the server save everything without stopping the game? (To keep it small, the memory has only four pages here: 0 for the players, 1 for the map, 2 for the scores, 3 for the chat.)</p>`,
steps:[
["1. The obvious ways: stop, or copy it all", `<p>You could <b>stop the game</b> until everything is on disk. Then everybody waits for a minute. Or you <b>copy the memory first</b>, let the game go on, and save the copy. But if the data takes 20 GB, the copy takes another 20 GB, and the game stands still while you make it.</p>
<p>Most of that work is for nothing. In one minute, usually only a small part of the data changes, and the map stays as it is. It would be better to share what stays the same, and to copy only what changes. But who notices in time that something is about to change?</p>`],
["2. Copy the list, not the memory", `<p>The game doesn't use real addresses. It says "page 2", and its page table says in which frame page 2 lies. So a second process can have the same data without any copying: it only needs a page table that leads to the same frames. That's what <code>fork</code> does. Let's call the new process the saver. Four lines have been copied for it, not four pages.</p>
<p>But now the saver would see every change that the game makes. So the kernel does two more things. It marks each page as <b>read-only</b>, in both page tables. And for each frame, it counts how many page tables lead there. At the moment, that's two.</p>`],
["3. A page fault that isn't a mistake", `<p>The game wants to write a new score into page 2. But the page is read-only, so the processor stops the game and calls the kernel: a page fault. The kernel looks at the count for this frame.</p>
<ul><li><b>Two page tables lead there:</b> it copies this one page into a free frame, and lets the game's page table lead to the copy.</li>
<li><b>Only one leads there:</b> nobody else needs the old content, so there's nothing to copy.</li></ul>
<p>Now the game may write into this page, and the kernel lets it try again. The game doesn't notice any of this. The trick is called <b>copy-on-write</b>.</p>`],
["4. Trace it", `<p>The four digits are the frames of page 0, 1, 2 and 3. So 0143 means: page 2 lies in frame 4. The last column counts the frames in use.</p>
<table class="trace"><tr><th>what happens</th><th>game</th><th>saver</th><th>in use</th></tr>
<tr><td>start</td><td>0123</td><td></td><td>4</td></tr>
<tr><td>fork</td><td>0123</td><td>0123</td><td>4</td></tr>
<tr><td>game writes page 2</td><td>0143</td><td>0123</td><td>5</td></tr>
<tr><td>game writes page 2</td><td>0143</td><td>0123</td><td>5</td></tr>
<tr><td>game writes page 3</td><td>0145</td><td>0123</td><td>6</td></tr>
<tr><td>saver is done</td><td>0145</td><td></td><td>4</td></tr></table>
<p>Look at page 2 after the first write. Both processes say "page 2", but the game's lies in frame 4 now, and the saver's still lies in frame 2. So the game sees the new score, and the saver sees the old one, exactly as it was at the fork.</p>
<p>The second write to page 2 needs no copy, because the game already has a page of its own there. When the saver is done, nobody needs frames 2 and 3 any more, and they are free again.</p>`],
["5. The code", `<p>This is a small model. <code>ram</code> holds the frames, and each write names a page, a place in that page, and the new value.</p>
<pre><code class="py">def save(pages, writes):
    ram = [page[:] for page in pages]  # the frames
    users = [1] * len(ram)         # page tables per frame
    game = list(range(len(ram)))   # page -&gt; frame

    saver = game[:]                # fork: copy only the table
    for frame in saver:
        users[frame] += 1

    for page, place, value in writes:
        frame = game[page]
        if users[frame] &gt; 1:       # shared: copy this page
            users[frame] -= 1
            ram.append(ram[frame][:])
            users.append(1)
            frame = game[page] = len(ram) - 1
        ram[frame][place] = value

    return [ram[frame] for frame in saver], len(ram)

pages = [[1, 2], [5, 5], [40, 10], [0, 0]]
writes = [(2, 0, 55), (2, 1, 12), (3, 0, 7)]
save(pages, writes)  # -&gt; ([[1, 2], [5, 5], [40, 10], [0, 0]], 6)</code></pre>
<p>In the saved copy, the scores are still 40 and 10, although the game has changed both in the meantime. It took six frames. With a full copy, it would have been eight.</p>`],
["6. Cost, and the cases to test", `<p>Only the <b>first</b> write to a page costs something: one page fault, one copied page, one more frame. So don't count the writes. Count the pages that change. 20 GB are 5,242,880 pages of 4 KB. If 2% of them change within the minute, the server needs 0.4 GB more, not 20.</p>
<p>Two things are easy to overlook. The page table itself is copied at the fork. With 8 bytes for each page, that's 40 MB, and for this short time the game does stand still. And if the game writes a little into nearly every page, nearly every page is copied, and you need the 20 GB after all. So keep some memory free. The database Redis really saves its data in this way.</p>
<p>Test it without any writes: nothing is copied. Then with a hundred writes to one page: one copy. Then with a write to every page: twice as many frames. And what if the saver writes first? The same rule holds, so the saver gets the copy, and the game doesn't see the change.</p>`]]},
faq:[
["What if all programs really use the memory they were promised?", `<p>Then it gets tight. First the system makes room. If there's swap space on the disk, it moves pages there that nobody has used for a while. And it drops pages that it can read again from a file. If that isn't enough, Linux ends a process to save the rest, usually one that takes a lot of memory. Windows is stricter from the start: it promises only as much as the RAM and its page file can hold together. After that, a program that asks for more gets a "no".</p>`],
["Why is a page 4 KB, and not one byte or one megabyte?", `<p>The page table needs a line for each page in use. If a page were one byte, the list would be longer than the data. Big pages keep the list short, but they waste memory: whoever needs one byte gets a whole megabyte. And after a fork, one changed byte means that a whole megabyte is copied. 4 KB lies in between, and most computers have used it for decades. Some choose differently: Macs with Apple's own chips use 16 KB.</p>`],
["Where is the page table, and why can't my program change it?", `<p>It lies in RAM like everything else, but no address that your program may use leads there. The processor has a register that says where the current table begins. When the system switches to another process, the kernel writes a new value into this register, and from then on the same virtual addresses lead to other frames. Only the kernel may do that. If a program could change its own table, it could reach the memory of all the others.</p>`],
["Why does the page table have several levels?", `<p>Because one long list would be far too big. With addresses of 48 bits and pages of 4 KB, there are 2<sup>36</sup> possible pages. At 8 bytes a line, that's 512 GB for each process. But a program only uses a few areas of this huge range. So the first part of the page number chooses a chapter, the next part a section in it, and so on. A chapter that nobody uses doesn't exist. The price: after a TLB miss, the processor may have to read several lines instead of one.</p>`],
["Can two programs use the same memory on purpose?", `<p>Yes. The system lets a line in both page tables lead to the same frame. That's <b>shared memory</b>, and it saves copying when two processes work on the same data. But each of them may see it at a different virtual address. So don't write addresses into it. Write "the item at place 40 of the shared part". The code of common libraries is shared in the same way: it lies in RAM once, and many programs run it.</p>`]],
myth:[
["The address that my program prints is the place in RAM", `It's a virtual address, so it only means something inside this process. The data can lie anywhere in RAM. It can even move: a page that was on disk for a while often comes back to another frame, and the address in your program stays the same.`],
["A program with 20 GB of virtual memory needs 20 GB of RAM", `This number counts everything that the process <i>may</i> use: areas that it has reserved but never touched, and files that it has mapped. A page needs a frame only when it is used. To see how much is in RAM right now, look at the resident memory, for example <code>RES</code> in <code>top</code>.`],
["Every page fault means waiting for the disk", `Only if the content has to come from there. If a program uses a new page for the first time, it gets an empty frame. After a fork, the first write to a page only copies this page inside the RAM. Both are far quicker than a disk, and a busy program causes them all the time.`],
["Swap makes a computer slow, so switch it off", `What makes it slow is that the programs need more memory at the same time than there is. Swap lets the system put away pages that nobody uses, and keep the RAM for the others. Without it, the system has to end a process sooner. If the disk never comes to rest, get more RAM or close something.`]]});
// ==== os.syscalls ====
MORE({id:"os.syscalls",
wk:{t:"Why does a program hand over a number, and not just call the kernel?",
h:`<p>Three processes are running. Numbers 10 and 11 belong to Ana, and number 12 belongs to Ben. The rule is: you may end your own processes, but not those of others. (Only the administrator may do that.) Process 10 ends process 11, and that's fine. Then it tries to end 12. How does the system make sure that this fails, even if somebody has written process 10 on purpose to break the rule?</p>`,
steps:[
["1. The obvious way: a function that checks first", `<pre><code class="py">owner = {10: "Ana", 11: "Ana", 12: "Ben"}

def end(caller, target):
    if owner[target] != owner[caller]:  # check
        return "not allowed"
    del owner[target]                   # do it
    return "done"

end(10, 12)  # -&gt; 'not allowed'</code></pre>
<p>As long as everybody calls this function properly, the rule holds. But a program in machine code can cheat in three ways. It can jump straight to the line "do it", so that the check never runs. It can lie, and say that it is process 12. Or it leaves the function alone, and changes the table <code>owner</code> itself.</p>`],
["2. The way out: one door", `<p>So the table has to be out of reach, and no path may lead around the check. The processor helps with both. It has at least two modes. In <b>user mode</b>, the memory of the kernel is closed. In <b>kernel mode</b>, it's open. Programs run in user mode.</p>
<p>And there's a special instruction, the <b>trap</b>. It does two things in one step: it switches to kernel mode, and it jumps to one fixed place in the kernel. The kernel chose this place when the computer started, and a program can't change it. So nobody gets the power without standing at the door. And right behind the door comes the check.</p>`],
["3. Why a number, and not an address", `<p>There's only one door, so the kernel has to be told what you want. Before the trap, the program puts a <b>number</b> into a register. For 64-bit programs on Linux with an Intel or AMD processor, 39 means "what's my process number?", and 62 means <code>kill</code>, which can end a process. The kernel has a list of its own, and looks the number up there.</p>
<p>If the program gave an address instead, it would decide where the kernel goes on. Then it could pick the line after the check, just as in step 1. With a number, it can only choose from the list.</p>
<p>And who is asking? The kernel doesn't ask the program. It was the kernel that let this process run, so it knows.</p>`],
["4. Trace it", `<p>Process 10 asks five times. There's no process 13, and no call with the number 999.</p>
<table class="trace"><tr><th>number</th><th>target</th><th>check</th><th>answer</th></tr>
<tr><td>39</td><td></td><td>not needed</td><td>10</td></tr>
<tr><td>62</td><td>11</td><td>same owner</td><td>0</td></tr>
<tr><td>62</td><td>12</td><td>another owner</td><td>-1</td></tr>
<tr><td>62</td><td>13</td><td>no such process</td><td>-3</td></tr>
<tr><td>999</td><td></td><td>no such call</td><td>-38</td></tr></table>
<p>The first answer is the process number. For <code>kill</code>, 0 means "done". A negative number means "no", and it also says why: 1 is <code>EPERM</code> (not permitted), 3 is <code>ESRCH</code> (no such process), and 38 is <code>ENOSYS</code> (no such call). Python turns such an answer into an exception. For process 12, you'd see a <code>PermissionError</code>.</p>`],
["5. The code", `<pre><code class="py">EPERM, ESRCH, ENOSYS = 1, 3, 38    # Linux's error numbers

class Kernel:
    def __init__(self, owner):
        self.owner = owner         # process -&gt; user
        self.running = None        # who has the core now?
        self.calls = {39: self.getpid, 62: self.kill}

    def trap(self, number, *args):     # the only door
        if number not in self.calls:
            return -ENOSYS
        return self.calls[number](*args)

    def getpid(self):
        return self.running

    def kill(self, target):
        if target not in self.owner:
            return -ESRCH
        if self.owner[target] != self.owner[self.running]:
            return -EPERM
        del self.owner[target]
        return 0

kernel = Kernel({10: "Ana", 11: "Ana", 12: "Ben"})
kernel.running = 10
wishes = [(39,), (62, 11), (62, 12), (62, 13), (999,)]
[kernel.trap(*w) for w in wishes]  # -&gt; [10, 0, -1, -3, -38]</code></pre>
<p>Look at <code>trap</code>: the program can't say who it is. The kernel takes that from its own memory, from <code>running</code>. (This model only shows the idea. The real <code>kill</code> also gets the number of a signal. And in Python everybody can still reach everything. In a real computer, the mode of the processor is the wall.)</p>`],
["6. Cost, and the cases to test", `<p>A normal call is a jump there and a jump back. Here, the processor also changes its mode twice, and the kernel puts the program's registers away and checks every argument. So even <code>getpid</code>, which has almost nothing to do, takes many times longer than a normal call. That's why it's better to ask once for a lot than often for a little.</p>
<p>Test what a nasty program would try: a number that isn't in the list, a negative one, a process that doesn't exist, and somebody else's process. The rule behind it is that <b>the kernel trusts nothing that comes through the door</b>. Suppose a program says: "Read this file, and put it at that address." Then the kernel first checks whether the address belongs to the program. Otherwise the program could get the kernel to write over the table <code>owner</code>.</p>`]]},
faq:[
["What is the difference between a system call and an interrupt?", `<p>Both take the processor into the kernel, but for different reasons. A system call comes from your program, at a line where it wants something. An <b>interrupt</b> comes from outside: a key was pressed, data has arrived, or the timer rings. It can hit any program at any line, even one that has nothing to do with it. And there's a third way, the <b>exception</b> (not the kind that you know from Python): an instruction can't go on, for example because its page isn't in memory, or because its address isn't allowed.</p>`],
["How can I tell whether a line of my code makes a system call?", `<p>Ask: does it need something from outside the program's own memory? A file, the network, another process, a pause? Then the kernel has to help. Calculating, sorting and looking up a key can do without it. Two things blur the picture. With a buffer, one call can fetch the data for many lines. And Python gets memory from the kernel in large pieces, so a small new list rarely needs a call of its own. If you want to know for sure, count with <code>strace -c</code>.</p>`],
["<code>strace</code> shows hundreds of calls for a single <code>print</code>. Why?", `<p>Nearly all of them come before your line runs. The system loads Python and its libraries, and then Python looks for its own modules, in one folder after another. Each look is a call, and many end with <code>ENOENT</code>, "no such file". That's normal: it goes on with the next folder. Your own <code>write</code> stands near the end. If you only care about files, use a filter: <code>strace -e trace=openat,read,write python3 a.py</code>.</p>`],
["What do <code>user</code> and <code>sys</code> mean when I measure with <code>time</code>?", `<p><code>user</code> is the processor time in your program's own code. <code>sys</code> is the time that the kernel worked for your program, mostly in system calls. <code>real</code> is the time on the clock. If <code>sys</code> is high, the program asks very often, or for heavy work. If <code>real</code> is much larger than the other two together, the program has mostly been waiting: for the disk, for the network, or for its turn.</p>`],
["Do the system calls have the same numbers on every computer?", `<p>No. On Linux they depend on the processor. In 64-bit programs, <code>kill</code> is 62 on Intel and AMD, and 129 on ARM. But Linux doesn't change a number once it's in use, so old programs keep working. Windows and macOS don't promise that, and on Windows the numbers really do change between versions. That's why you don't use them yourself. You call a function such as <code>os.kill</code>, and the library behind it knows the right number.</p>`]],
myth:[
["A system call hands the work over to another process", `The kernel isn't a process that waits for orders. Your own thread goes on, only in kernel mode, and with the kernel's code. So a system call isn't a context switch. One can follow, for example if the call has to wait for the disk. Then the kernel lets another thread run in the meantime.`],
["A buffer of 64 MB is much faster than one of 64 KB", `From one byte to 64 KB, the gain is huge. After that, there's hardly anything left to save. With 64 KB, you need 16,384 reads for 1 GB. Even if each one costs a microsecond extra, that's 0.016 seconds, and moving the data takes longer. A much bigger buffer mostly costs memory.`],
["If read() brings less than I asked for, the file is over", `Only 0 bytes mean the end. A network connection or a pipe gives you what has arrived so far, and that can be half a message. So go on reading until you have the whole message, or until you get 0 bytes.`],
["The kernel checks every call, so a bad program can't do any harm", `It checks what <b>you</b> may do, and not what you want. On most computers, a program that you start may do nearly everything that you may: read your photos, or delete your documents. Phones are stricter and give each app rights of its own.`]]});
// ==== os.io ====
MORE({id:"os.io",
wk:{t:"Three players, one thread: who answered first?",
h:`<p>Ana, Ben and Cho play a quiz over the network. The server asks a question, and whoever answers first gets the point. Ben answers after 2 seconds, Cho after 3, and Ana after 8. But the server can't know that before. It has one thread and three connections. How does it notice that Ben was first?</p>`,
steps:[
["1. The obvious way: one after the other", `<pre><code>for player in (ana, ben, cho):
    answer = player.recv(100)</code></pre>
<p><code>recv</code> is blocking: the thread sleeps until <b>this</b> player has sent something. The server begins with Ana, so it sleeps for 8 seconds. Ben's answer has been there for a long time, but nobody looks.</p>
<table class="trace"><tr><th>player</th><th>answers at</th><th>is read at</th></tr>
<tr><td>Ana</td><td>8</td><td>8</td></tr><tr><td>Ben</td><td>2</td><td>8</td></tr><tr><td>Cho</td><td>3</td><td>8</td></tr></table>
<p>The server sees all three answers in second 8, and Ana's comes first. So the slowest player gets the point.</p>`],
["2. The second try: keep asking", `<p>You can set the connections to non-blocking. Then <code>recv</code> comes back at once. If nothing is there, you get an error that means "not yet" (EAGAIN, in Python <code>BlockingIOError</code>). So the server goes round: Ana? Not yet. Ben? Not yet. Cho? Not yet. Ana? And so on.</p>
<p>Now Ben is first, as he should be. But the thread never rests. If each question takes a microsecond, it asks about 8 million times until Ana answers, and three times it was worth it. A whole core is busy with that.</p>`],
["3. Put the two good halves together", `<p>The first try sleeps, but only for one player. The second one watches all the players, but never sleeps. What we want is this: <b>sleep until any of them has sent something.</b></p>
<p>The program can't do that alone, because it doesn't notice anything while it sleeps. But the kernel can. All data from the network passes through its hands, so it knows at once which connection has something. So the server gives it a list of the three connections, once. After that, it asks one single question, "who is ready?", and sleeps until there's an answer.</p>
<p>On Linux, that's epoll, and on macOS, it's kqueue. In Python, the module <code>selectors</code> takes the best one that the system has.</p>`],
["4. Trace it", `<table class="trace"><tr><th>wakes up at</th><th>ready</th><th>seen so far</th></tr>
<tr><td>2</td><td>Ben</td><td>Ben</td></tr><tr><td>3</td><td>Cho</td><td>Ben, Cho</td></tr><tr><td>8</td><td>Ana</td><td>Ben, Cho, Ana</td></tr></table>
<p>The thread wakes up three times, and each time there's something to do. In between it sleeps and needs no processor time at all. And Ben gets his point.</p>`],
["5. The code", `<p>This code uses real sockets. A second thread plays the part of the players, with 0.1 seconds between the answers. <code>socketpair</code> makes a connection with two ends: one for the server, one for the player. (Run it on your own computer: the editor on this page has no threads and no sockets.)</p>
<pre><code class="py">import selectors, socket, threading, time

def quiz(players, order):
    watch = selectors.DefaultSelector()  # epoll on Linux
    phones = {}
    for name in players:
        server, phones[name] = socket.socketpair()
        watch.register(server, selectors.EVENT_READ, name)

    def play():                        # the players, far away
        for name in order:
            time.sleep(0.1)
            phones[name].send(b"Paris")

    threading.Thread(target=play).start()
    seen = []
    while len(seen) &lt; len(players):
        for key, _ in watch.select():  # sleeps until one is ready
            key.fileobj.recv(100)      # it's there: no waiting
            seen.append(key.data)
    return seen

players = ["Ana", "Ben", "Cho"]
quiz(players, ["Ben", "Cho", "Ana"])  # -&gt; ['Ben', 'Cho', 'Ana']</code></pre>
<p><code>register</code> puts a connection on the list, together with whatever belongs to it, here the name. <code>select</code> sleeps, and returns the ones that are ready. (Don't let the name confuse you: on Linux, this method uses epoll, not the old <code>select</code> call.) The loop around it is an <b>event loop</b>. Node.js and Python's asyncio are built around such a loop.</p>`],
["6. Cost, and the cases to test", `<p>For each answer, there are two calls: one <code>select</code> that wakes up, and one <code>recv</code>. It doesn't matter how many others are silent. With 10,000 players on the list and three answers, the work is the same.</p>
<p>Test these cases:</p>
<ul><li><b>Two answers at the same moment.</b> <code>select</code> returns both in one list, and you can't tell from the list who was faster.</li>
<li><b>A player leaves.</b> Then the connection counts as ready, and <code>recv</code> returns <code>b""</code>. Take it off the list with <code>unregister</code>. Otherwise it's ready again at once, every time, and the loop runs in circles at full speed.</li>
<li><b>A false alarm.</b> It's rare, but a connection can count as ready although there's nothing to read. Then a blocking <code>recv</code> would stop the whole loop. So a real server sets its connections to non-blocking as well, and goes on if it gets EAGAIN.</li>
<li><b>One job takes long.</b> If the server needs 3 seconds to show Ben's answer, it notices Cho's only after that.</li></ul>`]]},
faq:[
["Is \"non-blocking\" the same as \"asynchronous\"?", `<p>Not quite. A <b>non-blocking</b> call comes back at once, and may say "not yet". Then you have to come again and read the data yourself. With an <b>asynchronous</b> call, you hand over the whole job. The kernel does it and tells you when it's finished, and the data is in your memory already. epoll stands in between: the kernel tells you when to come, and you still read yourself. In everyday talk, all of this is called "async". Python's asyncio, for example, works with epoll on Linux and with kqueue on macOS.</p>`],
["Should every server have an event loop?", `<p>No. With a few hundred connections, a thread for each is fine, and the code is easier: it reads from top to bottom, and it may wait wherever it likes. An event loop pays off with thousands of connections that are mostly silent. Some languages give you both. With goroutines in Go or virtual threads in Java, your code looks as if it were blocking. Underneath, a few threads do the work, and on Linux, epoll does the waiting.</p>`],
["How many connections can one thread look after?", `<p>Don't count the connections, count the messages. If each message needs 0.1 ms of work, one thread can handle up to 10,000 messages in a second. It hardly matters whether they come from 10,000 connections or from 100,000. Silent connections only cost memory. But there's a limit that surprises people: each connection needs a file descriptor, and many systems allow a process only about a thousand at first. <code>ulimit -n</code> shows the number, and you can raise it.</p>`],
["What if the other side reads more slowly than I write?", `<p>Then the buffers between you fill up. A blocking <code>send</code> sleeps until there's room again. A non-blocking one takes only a part of your data, or raises EAGAIN. So keep the rest, and ask epoll to tell you when the connection has room (<code>EVENT_WRITE</code>). And set a limit for what you keep. Otherwise a few slow readers can fill your whole memory. That's called <b>backpressure</b>: the slow side has to be able to slow down the fast one.</p>`],
["If epoll works so well, what is io_uring for?", `<p>epoll only tells you where data is. You still need a call for each connection to fetch it. With io_uring, the program writes its wishes into a list in memory that it shares with the kernel, and finds the results in a second list. So one call can start many jobs. It works for files too, which epoll can't help with. It pays off when there are very many small jobs. For an ordinary web server, epoll is usually fast enough. And some systems switch io_uring off, because it has had security holes.</p>`]],
myth:[
["A blocking call keeps the processor busy", `It's the other way round. The thread sleeps, and the core works on something else. Blocking is only a problem for this one thread, because it can't do anything else in the meantime. What keeps a core busy is a loop that asks a non-blocking socket again and again.`],
["epoll makes the network faster", `It doesn't move a single byte. It only saves you from looking in vain, and from having thousands of sleeping threads. With a few connections that always have data, there's nothing to save. Then plain blocking threads are just as fast, and sometimes faster.`],
["If a connection is ready, the whole message is there", `Ready usually means that at least one byte has arrived, or that the other side has hung up. <code>recv</code> can bring half a message, or one and a half. So keep a buffer for each connection, and add to it until a message is complete.`],
["An event loop uses all the cores", `One loop is one thread, so it uses one core at most, even on a computer with 64. That's why servers start several loops, often one for each core. nginx does that with worker processes, and each new connection goes to one of them.`]]});
// ==== os.boot ====
MORE({id:"os.boot",
wk:{t:"The kernel came from this disk. Why can't it find the disk?",
h:`<p>Ana's computer has broken down, but its disk is fine. On it is a Linux with all her work. She puts the disk into a small box with a USB plug, and starts another computer from it. It begins well: the logo, the boot menu, lines of text from the kernel. Then it stops, because it can't find the root disk, the one with the system and her files.</p>
<p>But the menu and the kernel come from the very same disk. They were read a few seconds ago. How can it be missing now?</p>`,
steps:[
["1. The obvious guess: the disk is broken", `<p>Then Ana would need a new disk, and her work would be gone. But look at what has been read from it already: the bootloader with its menu, the kernel, and the initramfs. All of that worked. So the disk is fine, and so are the box and the cable.</p>
<p>"Can this disk be read?" is the wrong question. Ask this instead: <b>who has read it so far, and who is trying now?</b></p>`],
["2. Who reads, and with whose driver?", `<p>To read a disk, a program needs a <b>driver</b> for the way it's connected. A driver for SATA, a plug inside many computers, is no help with USB. So go through the relay again, and ask each time who reads.</p>
<ul><li><b>The firmware</b> reads the bootloader. It has its own drivers for that. In this computer, it knows SATA and USB.</li>
<li><b>The bootloader</b> needs the kernel and the initramfs. Usually it doesn't use disk drivers of its own. It asks the firmware to read them.</li>
<li><b>The kernel</b> takes over the hardware itself. From then on, the firmware's disk drivers are no longer there, so it needs its own. Some are built in. The others are files on the root disk, and that's exactly the disk it can't read yet. So copies of them come along in the initramfs.</li></ul>`],
["3. What did the old computer pack?", `<p>The initramfs was built on Ana's old computer. Some Linux systems pack the drivers for nearly everything. Others pack only what this one computer needs, because a small file is loaded faster. Ana's Linux is of the second kind. In the old computer, her disk was connected by SATA. So her initramfs has a driver for SATA, and none for USB. And in her kernel, neither is built in.</p>
<p>Nobody has made a mistake. The file fits the old computer, but not the new one.</p>`],
["4. Trace it", `<table class="trace"><tr><th>has to be read</th><th>who reads</th><th>driver for USB?</th></tr>
<tr><td>bootloader</td><td>firmware</td><td>yes</td></tr>
<tr><td>kernel</td><td>firmware</td><td>yes</td></tr>
<tr><td>initramfs</td><td>firmware</td><td>yes</td></tr>
<tr><td>root disk</td><td>kernel</td><td>no</td></tr></table>
<p>The firmware reads the first three, and it knows USB. Then the kernel takes over, and it only has the driver from the initramfs, the one for SATA. With the old plug, all four lines would say yes.</p>
<p>So both things are true: the disk can be read, and the kernel can't read it.</p>`],
["5. The code", `<p>The rule behind the table: a stage can only read a disk if it has a driver for the plug.</p>
<pre><code class="py">def boot(plug, in_firmware, in_initramfs):
    # what has to be read, who reads it, and with which drivers
    relay = [("bootloader", "firmware", in_firmware),
             ("kernel", "firmware", in_firmware),
             ("initramfs", "firmware", in_firmware),
             ("root disk", "kernel", in_initramfs)]
    for what, who, drivers in relay:
        if plug not in drivers:
            return f"{who}: no {what}"
    return "login"

pc = {"SATA", "USB"}               # what the firmware knows
old = boot("SATA", pc, {"SATA"})
moved = boot("USB", pc, {"SATA"})
fixed = boot("USB", pc, {"SATA", "USB"})
old, moved, fixed  # -&gt; ('login', 'kernel: no root disk', 'login')</code></pre>
<p>The disk is the same in all three calls. Only the plug and the packed drivers are different.</p>`],
["6. The repair, what it costs, and what to test", `<p><b>The repair.</b> Ana needs one start with the right driver. Some of these systems keep a second line in the boot menu for that, called "rescue" or "fallback". Its initramfs contains nearly all drivers. If there's no such line, she can start a small Linux from a USB stick instead. Then she has the normal initramfs built again. This time the root disk is connected by USB, so the driver for USB is packed too.</p>
<p><b>The cost.</b> With all the drivers, the file is bigger, and every start takes a little longer. In return, the disk can move to another computer.</p>
<p>Test these cases too:</p>
<ul><li><b>The firmware doesn't know the plug.</b> Then the first line of the table says no already, and there's no menu at all. That's why old computers often can't start from a modern NVMe disk. One way out is to put the bootloader, the kernel and the initramfs on a USB stick. Then only the kernel has to read the NVMe disk.</li>
<li><b>There's no initramfs</b>, for example because an update found no space for it. Then the kernel has to find the root disk on its own, with its built-in drivers. If it finds nothing, you get the kernel panic from the beginning of this lesson. If only a driver is missing in the initramfs, you usually land in a small emergency shell instead.</li></ul>`]]},
faq:[
["Is shutting down and switching on the same as a restart?", `<p>Usually yes, but not on many Windows computers. When you shut down there, Windows closes your programs, but saves the kernel and its drivers to a file on the disk. At the next start, it reads this file instead of starting the kernel afresh. That's called <b>fast startup</b>. It saves time, but a driver that was stuck may come back stuck. A restart goes through the whole relay. So if something behaves strangely, choose "Restart". Sleep is different again: the memory keeps its power, so nothing has to boot.</p>`],
["Why do some updates need a restart, and others don't?", `<p>An update changes files on the disk, but a running program is in memory. It only changes when it's started again. For a browser, that's quickly done. But everything else runs on top of the kernel, so a new kernel usually has to wait for the next boot. This has a nasty side: an update goes wrong today, and you notice it weeks later, when the server restarts. So restart soon after a kernel update, while you still know what has changed.</p>`],
["How can a phone or a router survive a broken update?", `<p>Many have room for two systems, A and B. If A is running, the update goes into B. At the next start, the bootloader tries B, and notes that this is only a trial. If B comes up, it reports "all good" and stays. If this report is still missing after a few tries, the bootloader goes back to A. It matters who reports: B has to say that it works, because a system that doesn't start can't complain. The price is the space for a second copy.</p>`],
["Does a virtual machine go through all this too?", `<p>Usually yes. It gets a firmware made of software, and a disk that is often just a big file. Then the same relay runs. That's one reason why a new cloud server doesn't answer at once. And it can fail like Ana's disk: you move the machine to another cloud, its disk is connected in another way there, and the initramfs has no driver for it. An ordinary container doesn't boot at all. It uses the kernel that is running already.</p>`],
["My service needs the database. Is <code>Requires=</code> enough?", `<p>No. <code>Requires=</code> says that the database has to be started too. But it says nothing about the order, so both start at the same moment. The order is a second line: <code>After=</code>. And even then, "started" often only means that the process exists, not that it answers already. That depends on the <code>Type=</code> of the database's unit. So let your service try again for a while if nobody answers. The network has the same trap: <code>network.target</code> doesn't promise a connection. <code>network-online.target</code> is meant for that.</p>`]],
myth:[
["If the computer doesn't start, my files are gone", `Often only one stage is broken, and your files lie untouched on the disk. Start the computer from a USB stick with a small Linux on it, and have a look. You can often repair it from there too. What can really delete your files is a new installation in a hurry.`],
["Secure Boot protects my files", `Secure Boot checks who has signed the programs at the start: the bootloader, the kernel, the drivers. It doesn't lock the disk. A thief can take the disk out and read it in another computer. Against that, you have to encrypt it. And a bad program that you start later yourself isn't its business either.`],
["A faster processor makes the computer start much faster", `Often it doesn't help much. A large part of the start is waiting: for devices to wake up, for files from the disk, for one service that another one needs. That's why an SSD instead of an old hard disk often helps far more. On Linux, <code>systemd-analyze critical-chain</code> shows which services the start had to wait for.`],
["When the login screen is there, everything is running", `The login screen is one service among many. It comes as soon as its own needs are met. Others may still be starting, or have failed. So a server that lets you log in can have a dead database. <code>systemctl --failed</code> lists the units that have failed.`]]});
