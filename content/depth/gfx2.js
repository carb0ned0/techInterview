// ==== gfx.raytracing ====
MORE({id:"gfx.raytracing",
wk:{t:"Eight houses, one ray: which house do you see?",
h:`<p>The map shows a village from above. Every field is 1 wide and 1 high, and the same letters together are one house. You stand in the bottom left corner, at (0, 0), and look along the slashes: every step takes you one to the right and one up. Which house do you see?</p>
<pre>11 . . . . . . . . . . . h
10 . . b b . . . . g g / h
 9 . . b b . . . . g g . .
 8 . . . . . . . . / . . .
 7 . a a . . . . e e . . .
 6 . a a . . . / e e . f f
 5 . . . . . / . . . . f f
 4 . . . . d d . . . . . .
 3 . . . / d d . . . . . .
 2 . . / . . . . . . . . .
 1 . / . c c . . . . . . .
 0 / . . c c . . . . . . .
   0         5         10</pre>
<p>You find it at once: d. But a program can't look at a map. It only has numbers. House d, for example, fills two fields in each direction: it goes from 4 to 6 in x and from 3 to 5 in y.</p>`,
steps:[
["1. The obvious way: ask every house", `<p>For each house, work out after how many steps the ray gets into it. Four of the eight are hit: d after 4 steps, e after 7, g after 9 and h after 11. The smallest number wins, so you see d.</p>
<p>That is right, but every ray asks every house. A picture in full HD needs about 2 million rays, and a big scene can have a million triangles. That makes 2,000,000,000,000 tests for one picture, and not a single shadow yet.</p>`],
["2. One box: when is the ray inside?", `<p>After t steps you are at (t, t). So you are between the left and the right wall of d from 4 to 6, and between its lower and its upper wall from 3 to 5. <b>You are inside while both are true</b>: from 4 to 5. The ray gets in at the later of the two starts, and out at the earlier of the two ends.</p>
<p>House c goes from 3 to 5 in x, and from 0 to 2 in y. That would be in at 3 and out at 2. Out before in means: the ray misses.</p>`],
["3. Boxes around boxes", `<p>Put a box around a and b, just big enough for both. Do the same with c and d. Put a box around these two boxes, and go on until one box holds the whole village. This tree of boxes is a <b>bounding volume hierarchy</b>, or BVH.</p>
<p>You test a box in the same way as a house. And <b>a ray that misses a box misses everything in it</b>. One test can rule out two houses, or a million.</p>
<p>Here the letters are in a good order already. In a real scene you sort first, for example along the longer side of the box, and then cut in the middle. Better programs try several cuts and keep the best one.</p>`],
["4. What to carry along", `<p>Two things: a <b>pile of boxes</b> that you still have to look at, with the nearer one on top, and the <b>nearest hit so far</b>. Take the top box from the pile, again and again:</p>
<ul><li>Does the ray miss it, or does it begin behind the nearest hit? Then skip it, with everything inside.</li>
<li>Is it a house? Then this is the new nearest hit.</li>
<li>Otherwise open it: test its two parts, and put them on the pile.</li></ul>`],
["5. Trace it", `<p>These boxes get tested, in this order:</p>
<table class="trace"><tr><th>box</th><th>x</th><th>y</th><th>in</th><th>out</th></tr>
<tr><td>abcdefgh</td><td>1-12</td><td>0-12</td><td>1</td><td>12</td></tr>
<tr><td>abcd</td><td>1-6</td><td>0-11</td><td>1</td><td>6</td></tr>
<tr><td>efgh</td><td>7-12</td><td>5-12</td><td>7</td><td>12</td></tr>
<tr><td>ab</td><td>1-4</td><td>6-11</td><td>6</td><td>4</td></tr>
<tr><td>cd</td><td>3-6</td><td>0-5</td><td>3</td><td>5</td></tr>
<tr><td>c</td><td>3-5</td><td>0-2</td><td>3</td><td>2</td></tr>
<tr><td>d</td><td>4-6</td><td>3-5</td><td>4</td><td>5</td></tr></table>
<p>The ray misses ab and c, because there out comes before in. And this is what happens with the pile. The column <b>nearest</b> shows the nearest hit before each row:</p>
<table class="trace"><tr><th>take</th><th>in</th><th>nearest</th><th>then</th></tr>
<tr><td>abcdefgh</td><td>1</td><td>none</td><td>open</td></tr>
<tr><td>abcd</td><td>1</td><td>none</td><td>open</td></tr>
<tr><td>cd</td><td>3</td><td>none</td><td>open</td></tr>
<tr><td>d</td><td>4</td><td>none</td><td>hit</td></tr>
<tr><td>c</td><td>missed</td><td>4</td><td>skip</td></tr>
<tr><td>ab</td><td>missed</td><td>4</td><td>skip</td></tr>
<tr><td>efgh</td><td>7</td><td>4</td><td>skip</td></tr></table>
<p>Look at the last row. The box efgh begins at step 7, but the ray has already hit d at step 4. So four houses are skipped without a single look.</p>`],
["6. The code", `<pre><code class="py">houses = {                     # from-to in x, from-to in y
    "a": ((1, 3), (6, 8)), "b": ((2, 4), (9, 11)),
    "c": ((3, 5), (0, 2)), "d": ((4, 6), (3, 5)),
    "e": ((7, 9), (6, 8)), "f": ((10, 12), (5, 7)),
    "g": ((8, 10), (9, 11)), "h": ((11, 12), (10, 12))}
MISSED = float("inf")

def build(names):
    sides = zip(*(houses[n] for n in names))
    box = [(min(a for a, _ in s), max(b for _, b in s))
           for s in sides]
    m = len(names) // 2
    parts = [build(names[:m]), build(names[m:])] if m else []
    return box, names, parts

def enter(box):                # from (0, 0), one right, one up
    (left, right), (low, high) = box
    t, out = max(left, low), min(right, high)
    return t if t &lt;= out else MISSED

def first_hit(tree):
    nearest, house = MISSED, None
    pile = [(enter(tree[0]), tree)]
    while pile:
        t, (_, names, parts) = pile.pop()
        if t &gt;= nearest:
            continue           # missed, or behind the nearest hit
        if not parts:
            nearest, house = t, names
        tests = [(enter(p[0]), p) for p in parts]
        pile += sorted(tests, key=lambda p: -p[0])   # near on top
    return nearest, house

first_hit(build("abcdefgh"))  # -&gt; (4, 'd')</code></pre>
<p>For any other ray, first work out when it reaches each wall: (wall − start) / step, for x and for y. The smaller time of each pair is the start. If the box ends before time 0, it lies behind you: missed. The rest stays the same. In 3-D there is a third pair of walls.</p>`],
["7. Does it pay? And the cases to test", `<p>With eight houses, hardly: 7 tests instead of 8. But look at bigger villages, with random houses and random rays. The last column is the average for one ray:</p>
<table class="trace"><tr><th>houses</th><th>ask all</th><th>boxes</th></tr>
<tr><td>8</td><td>8</td><td>6</td></tr>
<tr><td>64</td><td>64</td><td>16</td></tr>
<tr><td>512</td><td>512</td><td>24</td></tr>
<tr><td>4,096</td><td>4,096</td><td>33</td></tr></table>
<p>Eight times as many houses cost only about nine more tests per ray. So the tests grow roughly with the logarithm of the number of houses.</p>
<ul><li><b>Boxes that overlap.</b> The nearest house can be in the box that begins later. So don't stop at the first hit: only skip what begins behind it. (A shadow ray may stop there. For a shadow, any hit between spot and lamp will do.)</li>
<li><b>The farther box on top of the pile.</b> The answer stays right, but far hits come first, and you skip less. With 4,096 houses it's 161 tests instead of 33.</li>
<li><b>A ray exactly sideways.</b> Its step in y is 0, and you can't divide by 0. Such a ray is between the lower and the upper wall all the time, or never.</li>
<li><b>A long, slanted fence.</b> Its box is big and almost empty, so many rays open it for nothing. Cut it into short pieces.</li></ul>`]]},
faq:[
["Real models are made of triangles. How does a ray hit one?", `<p>Ask two questions. A triangle lies in a flat plane, like a drawing on an endless sheet of paper. First: where does the ray meet the sheet? That takes one division. Second: is this point inside the drawing? It is, if it lies on the same side of all three edges. Good formulas answer both at once, and the best known one is called Möller-Trumbore. Thanks to the BVH, a ray does this only for the few triangles in the boxes that it has opened.</p>`],
["Why are the shadows in my ray tracer so hard, and in a film so soft?", `<p>Your lamp is probably a single point. A spot on the floor sees it or doesn't, so the shadow has a sharp edge. A real lamp has a size, and from the edge of the shadow you see only a part of it. So send several shadow rays to random points on the lamp. If 5 of 10 get through, the spot gets about half the light. With few rays the soft edge looks grainy, with many it gets smooth.</p>`],
["When does a ray stop bouncing?", `<p>By itself, maybe never: think of two mirrors that face each other. The simple way is a limit, for example 5 bounces, but then a little light is missing. Path tracers often let chance decide: a ray that hardly carries any light is dropped with a certain probability, and the ones that survive count a little more. So on average no light is lost. This trick is called Russian roulette.</p>`],
["Why don't I move the ray in small steps until it's inside something?", `<p>That's slow, and a step can jump over a thin wall, just as a fast ball does in game physics. A formula gives the exact point at once. Small steps are useful where there is no clear surface, as in fog or clouds: at each step the ray collects a bit of light. That is called ray marching.</p>`],
["Ray casting, ray tracing, path tracing: what's the difference?", `<p>With ray casting, the ray stops at the first thing that it hits. Classic ray tracing goes on from there, with rays to the lamps and along mirrors and glass. In path tracing, a ray flies on in a random direction after each hit, and a pixel is the average of many such paths. In everyday language, people say "ray tracing" for all of them. In the settings of a game it often means: drawn the usual way, with rays for some shadows and reflections.</p>`]],
myth:[
["A scene with 1,000 times as many triangles takes 1,000 times as long", `Not with a BVH. A thousand times as many triangles make the tree about ten levels deeper, so each ray needs a few dozen more tests, not a thousand times as many. What does grow with the number of different triangles is the memory, and the time to build the tree.`],
["Only a graphics card with ray tracing units can trace rays", `Ray tracing is just maths, so every processor can do it. Films have been rendered on normal processors for many years. The special units only test boxes and triangles much faster. Games need that, because they have just a few milliseconds for each picture.`],
["A rasterised game has no real shadows or reflections, so it looks worse", `It uses tricks, and often you can't tell. For shadows, it first draws the scene as the lamp sees it. For reflections, it often reuses what is already on the screen. That fails when something is missing there: a puddle can't show what is just outside the picture.`],
["The denoiser finds the picture that more rays would have given", `It makes a good guess, from the pixels around and from the pictures before. What no ray has seen, it can't know. So a fine pattern may get blurred, and a fast shadow may drag a faint trail behind it.`]]});
// ==== gfx.bezier ====
MORE({id:"gfx.bezier",
wk:{t:"A camera flight at the same speed all the way",
h:`<p>In your game, a camera flies along a quadratic curve. It starts at (0, 0), the control point is (0, 8), and the end is (32, 8), all in metres. The flight takes four seconds. Where must the camera be after each second, so that it flies at the same speed all the way?</p>`,
steps:[
["1. The obvious way: equal steps of t", `<p>Four seconds, so let t grow by 0.25 per second. To find a point of the curve, you go a part of the way, three times. For t = 0.25:</p>
<ul><li>a quarter of the way from (0, 0) to (0, 8) is (0, 2). This is a point on line 1.</li>
<li>a quarter of the way from (0, 8) to (32, 8) is (8, 8). This is a point on line 2.</li>
<li>a quarter of the way between these two is (2, 3.5). There is the camera.</li></ul>
<table class="trace"><tr><th>t</th><th>line 1</th><th>line 2</th><th>camera</th></tr>
<tr><td>0</td><td>0, 0</td><td>0, 8</td><td>0, 0</td></tr>
<tr><td>0.25</td><td>0, 2</td><td>8, 8</td><td>2, 3.5</td></tr>
<tr><td>0.5</td><td>0, 4</td><td>16, 8</td><td>8, 6</td></tr>
<tr><td>0.75</td><td>0, 6</td><td>24, 8</td><td>18, 7.5</td></tr>
<tr><td>1</td><td>0, 8</td><td>32, 8</td><td>32, 8</td></tr></table>
<p>In the first second the camera flies 4.2 m, then 6.5 m, then 10.1 m, and in the last second 14.0 m. It creeps off, and then it races.</p>`],
["2. Why equal steps aren't equal distances", `<p>Line 1 is 8 m long, line 2 is 32 m long. In the same time, the point on line 2 goes four times as far. At its start the curve follows line 1, and at its end it follows line 2. So at the end the camera is four times as fast as at the start.</p>
<p><b>t is not a distance.</b> It is a share of the way, on two lines of different length.</p>`],
["3. What to carry along: the metres so far", `<p>Walk along the curve once before the flight, in 100 small steps of t. Each piece is so short that it's almost straight, so its length is easy to work out (Pythagoras). After each piece, note how many metres you have come. That gives a table with 101 rows. At t = 0.43 it says 8.56 m, at t = 0.44 it says 8.85 m, and at the end 34.87 m.</p>`],
["4. Read the table backwards", `<p>After one second, the camera should have a quarter of the way behind it: 34.87 / 4 = 8.72 m. That is the goal. Look for 8.72 among the metres in your table. It lies about halfway between the rows for 0.43 and 0.44, so t is about 0.435. Put this t into the curve, just as in step 1. Do the same for the other seconds (s):</p>
<table class="trace"><tr><th>s</th><th>goal</th><th>t</th><th>camera</th><th>m/s</th></tr>
<tr><td>1</td><td>8.7</td><td>0.435</td><td>6.1, 5.4</td><td>8.7</td></tr>
<tr><td>2</td><td>17.4</td><td>0.675</td><td>14.6, 7.2</td><td>8.7</td></tr>
<tr><td>3</td><td>26.1</td><td>0.853</td><td>23.3, 7.8</td><td>8.7</td></tr>
<tr><td>4</td><td>34.9</td><td>1.000</td><td>32.0, 8.0</td><td>8.7</td></tr></table>
<p>Now the camera flies 8.7 m in every second: that's the column <b>m/s</b>. At the slow start of the curve, t has to hurry: after one second it is already at 0.435, not at 0.25.</p>`],
["5. The code", `<pre><code class="py">from bisect import bisect_left
from math import dist

def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))

def curve(t, p0=(0, 0), p1=(0, 8), p2=(32, 8)):
    return lerp(lerp(p0, p1, t), lerp(p1, p2, t), t)

def metres_table(pieces=100):
    spots = [curve(i / pieces) for i in range(pieces + 1)]
    far = [0.0]
    for a, b in zip(spots, spots[1:]):
        far.append(far[-1] + dist(a, b))
    return far

def find_t(far, metres):
    i = max(1, bisect_left(far, metres))
    share = (metres - far[i - 1]) / (far[i] - far[i - 1])
    return (i - 1 + share) / (len(far) - 1)

far = metres_table()
flight = [find_t(far, far[-1] * s / 4) for s in range(5)]
[round(t, 3) for t in flight]  # -&gt; [0.0, 0.435, 0.675, 0.853, 1.0]</code></pre>`],
["6. Cost, and the cases to test", `<p>You build the table once per curve: 101 points. During the flight, each question is a binary search in 101 numbers, so 7 comparisons at most, plus a few lerps. You may search like this because the metres only ever grow.</p>
<ul><li><b>The two ends.</b> 0 m must give exactly t = 0, and the full length exactly t = 1.</li>
<li><b>Too few pieces.</b> With only 4 pieces, the camera flies 8.5, 8.6, 8.6 and 9.1 m. Double the pieces: if the total length hardly changes, you have enough.</li>
<li><b>All points in the same place.</b> The length is 0, and <code>find_t</code> divides by 0. Return t = 0 at once.</li>
<li><b>Somebody drags a control point.</b> The old table is wrong now. Build it again.</li></ul>
<p>And if the camera should start gently? Now you can choose that, too: put an easing curve in front that says how many metres are done at each moment.</p>`]]},
faq:[
["Why do most programs use cubic curves, and not one curve with ten points?", `<p>A cubic is the simplest one that can bend both ways, like an S, and you can choose its direction at each end freely. Ten points on one curve sound like more control. But each of them pulls on the whole curve, so a change at one end disturbs the other, and it takes more work to draw. So programs put many short cubics in a row. If you change one, at most its neighbours have to follow.</p>`],
["Can a Bézier curve draw a perfect circle?", `<p>No, this kind can't. But it comes very close. With four cubics, one for each quarter, the radius is wrong by less than 0.03%. If the radius is 1,000 pixels, that's about a quarter of a pixel, and nobody sees it. Many drawing programs do just that. Programs for engineers need exact circles, so there each control point has a weight as well. Such curves are called rational. The best known ones are NURBS.</p>`],
["A curve is drawn as many short straight lines. Why don't I see corners?", `<p>Because the lines are so short that they miss the real curve by less than you can see, for example by a quarter of a pixel. You need fewer of them than you might think: twice as many lines make the error about four times smaller. When you zoom in, the program works out new lines for the new size. So a big letter gets more lines than a small one.</p>`],
["Can the curve leave the area of its control points?", `<p>No. Each point of the curve is an average of the control points, and an average can't lie outside of them. So the curve stays inside the shape that a tight string around all the control points would make. Programs use that to save work. If the box around the control points isn't on the screen, the curve isn't either, and it can be skipped. That box may be bigger than the curve, but not smaller.</p>`],
["Bézier, Catmull-Rom, B-spline: which one do I take?", `<p>Ask what you have. You draw a shape and want to pull it into form: Bézier, because its handles show the direction. You have a list of places that a camera must pass: Catmull-Rom, because it goes through all of them. You want a very smooth movement that may miss the points a little: a B-spline. The usual kinds of all three are made of cubic pieces, so a program can turn each of them into Bézier curves without any loss.</p>`]],
myth:[
["Vector graphics have no pixels", `The file has none, but your screen has nothing else. So the program turns the shapes into pixels each time it draws them, at exactly the size that you need now. That keeps them sharp. It also means work: a map with a million points can be slower to show than a photo.`],
["To enlarge or turn a curve, a program has to move every point on it", `It moves the control points, so four and not hundreds. The curve that belongs to the moved control points is exactly the moved curve. This works for moving, turning and stretching. For a view in perspective it isn't exact any more.`],
["If two curves meet without a corner, the join is perfectly smooth", `The direction fits, but the bend can still jump, for example from a straight line to a tight arc. On a shiny car you see that in the reflections, and in a train you would feel a jerk. There the curvature has to match, too. This is called G2.`],
["For the edges of a thick line, I just move the control points to both sides", `That's only roughly right. The edge of a thick Bézier curve is usually not a Bézier curve itself, and in a tight bend the line would get thinner or thicker. So programs build the edge from several short pieces that come close enough.`]]});
// ==== gfx.cuda ====
MORE({id:"gfx.cuda",
wk:{t:"Eight clouds of smoke, four are gone: who writes where?",
h:`<p>A campfire in a game has eight small clouds of smoke. Each number says how thick a cloud still is, and 0 means that it has gone:</p>
<p><code>[5, 0, 3, 0, 0, 9, 4, 0]</code></p>
<p>Only the clouds that are left go on, side by side: <code>[5, 3, 9, 4]</code>. You can see through smoke, so a game draws it from far to near. The list is sorted like that, and the order must stay. On the GPU each cloud has its own thread. Thread 5 sees the 9. But at which place should it write it?</p>`,
steps:[
["1. The obvious way: one shared counter", `<p>For a single worker it's easy. Go through the list and keep a counter k for the next free place: <code>if v &gt; 0: out[k] = v; k += 1</code>.</p>
<p>Now eight threads do that at the same moment. Threads 0, 2, 5 and 6 can all read k = 0, and then all of them write to place 0. One value is left, three are lost, and there's no error message. This is called a <b>race</b>.</p>
<p>An atomic counter lets only one thread at a time read and add. Then no place is given out twice. But the threads come in any order, so the result can be <code>[9, 5, 4, 3]</code>, and at this one counter thousands of threads have to queue. If the order didn't matter, that would often be good enough. But here it matters.</p>`],
["2. What does each thread have to know?", `<p>The 9 belongs at place 2, because two clouds before it are still there. The same is true for every thread: <b>my place is the number of clouds before me that are still there.</b> A thread that knows this number can write at once and needs nobody else.</p>
<p>So don't ask "which place is free next?". There all threads have to wait for each other. Ask "how many are before me?". That can be counted for all of them together.</p>`],
["3. What to carry along: a count with a growing reach", `<p>Each thread starts with 1 if its cloud is still there, and with 0 if it has gone. Then come the rounds. In round 1, each thread adds the number that stands 1 place to the left. In round 2 it adds the one 2 places to the left, in round 3 the one 4 places to the left:</p>
<table class="trace"><tr><th>round</th><th>reach</th><th>count of thread 0 to 7</th></tr>
<tr><td>start</td><td>1</td><td>1 0 1 0 0 1 1 0</td></tr>
<tr><td>1</td><td>2</td><td>1 1 1 1 0 1 2 1</td></tr>
<tr><td>2</td><td>4</td><td>1 1 2 2 1 2 2 2</td></tr>
<tr><td>3</td><td>8</td><td>1 1 2 2 2 3 4 4</td></tr></table>
<p><b>reach</b> says how many clouds a number covers: its own and the ones to the left. It doubles in every round, because each thread adds a number that covers just as many clouds as its own. After three rounds, every count covers everything from thread 0 up to itself. This is called a <b>scan</b>, or prefix sum.</p>`],
["4. Now everybody knows their place", `<p>The count includes the cloud itself, and places start at 0. So the place is count − 1:</p>
<table class="trace"><tr><th>thread</th><th>value</th><th>count</th><th>place</th></tr>
<tr><td>0</td><td>5</td><td>1</td><td>0</td></tr>
<tr><td>1</td><td>0</td><td>1</td><td>none</td></tr>
<tr><td>2</td><td>3</td><td>2</td><td>1</td></tr>
<tr><td>3</td><td>0</td><td>2</td><td>none</td></tr>
<tr><td>4</td><td>0</td><td>2</td><td>none</td></tr>
<tr><td>5</td><td>9</td><td>3</td><td>2</td></tr>
<tr><td>6</td><td>4</td><td>4</td><td>3</td></tr>
<tr><td>7</td><td>0</td><td>4</td><td>none</td></tr></table>
<p>Now all of them can write at the same moment. No place comes up twice, and the order is right. The last count, 4, is also the length of the new list.</p>`],
["5. The code", `<pre><code class="py">def compact(values):
    count = [1 if v &gt; 0 else 0 for v in values]    # kernel 1
    reach = 1
    while reach &lt; len(count):
        count = [c + (count[i - reach] if i &gt;= reach else 0)
                 for i, c in enumerate(count)]      # kernel 2
        reach *= 2
    out = [None] * count[-1]
    for i, v in enumerate(values):                  # kernel 3
        if v &gt; 0:
            out[count[i] - 1] = v
    return out

compact([5, 0, 3, 0, 0, 9, 4, 0])  # -&gt; [5, 3, 9, 4]</code></pre>
<p>Python goes through each list one by one. A GPU would start one thread per element, and kernel 2 runs once per round. Note that every round reads the old list and writes a <b>new</b> one. If all of them changed the same list, threads would read numbers that are already changed. In Python, from left to right, the last count would be 13, not 4. On a GPU it could even be different each time.</p>`],
["6. Cost, and the cases to test", `<p>A single worker needs a million steps for a million clouds. The scan needs 20 rounds, because 2<sup>20</sup> is about a million. But it isn't free: all rounds together make nearly 20 million additions. That only pays because thousands of threads share them. Better versions of the scan get by with about 2 million. So in real life, call <code>copy_if</code> from the library Thrust.</p>
<ul><li><b>All clouds are gone.</b> The last count is 0, and the result is an empty list.</li>
<li><b>No clouds from the start.</b> There is no last count, so <code>count[-1]</code> fails. Return an empty list at once.</li>
<li><b>Five clouds, or seven.</b> The number needn't be a power of two. The check <code>i &gt;= reach</code> takes care of the left edge.</li>
<li><b>Random lists.</b> Compare with the simple loop from step 1.</li></ul>`]]},
faq:[
["I start a million threads, but the chip has only a few thousand cores. How can that work?", `<p>Block by block. The chip is made of parts that work on their own, the streaming multiprocessors. Each one takes as many blocks as fit into it, and when a block is finished, the next one moves in. So you can't know in which order the blocks run. It's even good to have more threads than cores: while one warp waits for its data, another one calculates, and the switch costs hardly anything. How full a multiprocessor is with warps is called its occupancy.</p>`],
["How many threads should one block have?", `<p>A multiple of 32, because threads run in warps of 32. With 40 threads, the second warp has only 8 of them, and its other 24 lanes do nothing. 128 or 256 is a good start. Then try half as many and twice as many, and measure. The best number also depends on how much shared memory each block needs, because all the blocks that run at the same time on one part of the chip have to share it.</p>`],
["Why is my loop over the rows of a tensor slow, although it runs on the GPU?", `<p>Because each row starts its own small kernel. Every start costs some time, however small the job is, and with 10,000 rows you pay it 10,000 times. And each kernel has so little to do that most of the chip is idle. One operation on the whole tensor starts one kernel, and all threads have work. In PyTorch, write <code>x.sum(dim=1)</code>, and not a loop over <code>x[i].sum()</code>.</p>`],
["How can many threads count how often each value occurs?", `<p>This is called a histogram, and many threads want to add 1 to the same counter. With a plain <code>count[v] += 1</code> some of these additions get lost. An atomic add is right, and it's fast enough while the values are spread over many counters. If nearly all threads hit the same one, they queue. Then let each block count for itself in shared memory, where atomic adds are faster, and add up the small tables at the end. That is a reduction again.</p>`],
["CUDA, ROCm, compute shaders: which one do I need?", `<p>That depends on the chip and on the job. CUDA is for NVIDIA chips, and it comes with very many libraries for AI and science. ROCm is AMD's counterpart, and its language HIP looks almost like CUDA. Compute shaders belong to graphics systems such as Vulkan, Metal or WebGPU. They fit when the result is drawn right away, as in a game, and WebGPU works in a browser. If you use PyTorch, you hardly notice the difference: it brings ready kernels for NVIDIA, AMD and some other chips.</p>`]],
myth:[
["To add two lists element by element, the kernel needs a loop", `Then every thread does the whole job, and a thousand threads do the same thing a thousand times. The launch is the loop: it starts one thread for each element, and each thread works only on its own index. With fewer threads than elements, each one works on several: it jumps on by the number of threads, so that they share the work.`],
["<code>__syncthreads()</code> makes all threads of the kernel wait for each other", `Only the threads of its own block. Other blocks may not have started yet, because there's no room for them. If your block waited for them, it would never make room. When everything has to be finished first, end the kernel and start the next one. That's why each round of the scan in the example starts the kernel again.`],
["Shared memory is memory that the CPU and the GPU share", `In CUDA it is a small, fast memory on the GPU, and the threads of one block share it. The CPU can't see it. Memory that CPU and GPU both use is called unified memory. And in Windows, "shared GPU memory" is something else again: a part of the normal RAM that the GPU may borrow.`],
["With unified memory, nothing has to be copied any more", `You don't have to write the copy yourself any more. But if the graphics card has its own memory, the data still travels there, at the latest when a thread touches it. Many small trips can take longer than one big copy. The trip is only gone where CPU and GPU really use the same memory chips.`]]});
// ==== gfx.ar ====
MORE({id:"gfx.ar",
wk:{t:"You turn your head: how far does the room slip?",
h:`<p>You're wearing a headset. In the game, a candle stands on a table straight ahead of you. Now you turn your head 40 degrees to the right. The candle must stay where it is.</p>
<p>Your head speeds up evenly for 100 ms (a tenth of a second), turns at 200 degrees per second for 100 ms, and slows down evenly for 100 ms. The headset measures the angle of your head, draws the picture for this angle, and shows it. All of this together takes 20 ms: that's the motion-to-photon latency. How far off is the candle when you see it?</p>`,
steps:[
["1. The obvious way: draw for the last measurement", `<p>Take the newest angle, draw, show. But while the headset is drawing, your head goes on turning. So you see a picture that was made for an old angle (all angles in degrees):</p>
<table class="trace"><tr><th>ms</th><th>your head</th><th>picture for</th><th>off by</th></tr>
<tr><td>50</td><td>2.5</td><td>0.9</td><td>1.6</td></tr>
<tr><td>100</td><td>10.0</td><td>6.4</td><td>3.6</td></tr>
<tr><td>150</td><td>20.0</td><td>16.0</td><td>4.0</td></tr>
<tr><td>200</td><td>30.0</td><td>26.0</td><td>4.0</td></tr>
<tr><td>250</td><td>37.5</td><td>35.1</td><td>2.4</td></tr>
<tr><td>300</td><td>40.0</td><td>39.6</td><td>0.4</td></tr></table>
<p>In the middle of the turn, the whole room is 4 degrees off. That's about two thumbs side by side at the end of your outstretched arm. The candle is dragged along to the right, and when you stop, it slides back. Your eyes say that the room is moving, and your body says that it isn't. That can make you feel sick.</p>`],
["2. Why not just be faster?", `<p>Half the delay makes half the error: with 10 ms it would be 2 degrees. So faster is better. But when is it fast enough? Say your headset shows 20 pixels per degree. Then 4 degrees are 80 pixels. To stay below one pixel, the headset would have only 0.25 ms to measure, draw and show. No headset that you can buy is that fast.</p>
<p>So you have to live with a delay. But you know how long it is: the picture that you start now will be seen in 20 ms. You can use that.</p>`],
["3. What to carry along: the angle and the speed", `<p>A sensor in the headset measures how fast your head is turning. So don't draw for the angle that your head has now. <b>Draw for the angle that it will have in 20 ms:</b></p>
<p><code>guess = angle + speed × time</code></p>
<p>Take the picture that you see at 150 ms. It was started 20 ms earlier. At that moment your head was at 16 degrees and turned at 200 degrees per second. In 20 ms that makes 200 × 0.02 = 4 more degrees. So the headset draws for 20 degrees, and that's just where your head is by then:</p>
<table class="trace"><tr><th>ms</th><th>20 ms ago</th><th>speed</th><th>guess</th><th>off by</th></tr>
<tr><td>50</td><td>0.9</td><td>60</td><td>2.1</td><td>0.4</td></tr>
<tr><td>100</td><td>6.4</td><td>160</td><td>9.6</td><td>0.4</td></tr>
<tr><td>150</td><td>16.0</td><td>200</td><td>20.0</td><td>0.0</td></tr>
<tr><td>200</td><td>26.0</td><td>200</td><td>30.0</td><td>0.0</td></tr>
<tr><td>250</td><td>35.1</td><td>140</td><td>37.9</td><td>−0.4</td></tr>
<tr><td>300</td><td>39.6</td><td>40</td><td>40.4</td><td>−0.4</td></tr></table>
<p>While the speed stays the same, the guess is exact. When your head speeds up, the guess falls a little short. When it slows down, the guess goes too far: that's the minus. But instead of 4 degrees, it's now 0.4 at most.</p>`],
["4. Look once more, just before the light", `<p>0.4 degrees are still 8 pixels. But it's the drawing that takes long. Measuring takes hardly any time. So when the picture is finished, say 3 ms before you see it, the headset measures <b>again</b>. It makes a new guess for these 3 ms, and shifts the finished picture by the difference. This is <b>reprojection</b>.</p>
<p>Why does it help so much? With half the delay, your head changes its speed only half as much, and this has only half the time to do harm. That leaves a quarter of the error. With 3 ms instead of 20, only about 0.01 degrees are left. That's less than a pixel.</p>`],
["5. The code", `<pre><code class="py">def speed(ms):                       # degrees per second
    return max(0, min(2 * ms, 200, 2 * (300 - ms)))

head = [0.0]                         # degrees, one value for each ms
for ms in range(400):
    head.append(head[-1] + (speed(ms) + speed(ms + 1)) / 2 / 1000)

def slip(delay, guess):              # the largest error
    off = 0
    for now in range(delay, 400):
        then = now - delay           # the last measurement
        drawn = head[then]
        if guess:
            drawn += speed(then) * delay / 1000
        off = max(off, abs(head[now] - drawn))
    return round(off, 2)

[slip(20, False), slip(20, True), slip(3, True)]  # -&gt; [4.0, 0.4, 0.01]</code></pre>
<p><code>speed</code> is the head turn from the task. <code>head</code> adds it up, one ms after the other. <code>slip</code> goes through the whole turn and keeps the largest error. The three results are the old way, the guess, and the guess with a last look 3 ms before the light. A real sensor makes small mistakes of its own, so a real headset doesn't get quite that close.</p>`],
["6. Cost, and the cases to test", `<p>The guess is one multiplication and one addition. The shift goes over all pixels once, and that takes the same time for a simple room and for a full one. That's why it can be left to the last 3 ms.</p>
<p>Here the angle is one number. A real head can turn in every direction, so there it's a quaternion. The idea stays the same.</p>
<ul><li><b>Your head keeps still.</b> Then the speed is 0, and the guess is the measured angle. If the room trembles now, small mistakes of the sensor have got into the guess. The longer the delay, the bigger they get.</li>
<li><b>Your head stops suddenly.</b> For a moment the guess goes too far. The longer the delay, the further.</li>
<li><b>You step to the side.</b> Near things have to move more than far ones, so one shift for the whole picture isn't enough. The headset also needs the distance of each pixel. And next to the candle a gap opens, because nobody has drawn what was hidden there.</li>
<li><b>A picture isn't ready in time.</b> Then the last one is shown again, shifted to the new angle. The room stays in its place, but a cat that walks through it stands still for a moment. And at the edge a dark strip can show up, because the old picture ends there.</li></ul>`]]},
faq:[
["Why does an AR app ask me to move my phone around first?", `<p>Because one picture isn't enough. A small table near you and a large one far away can look the same. When you move the phone to the side, near points shift more in the picture than far ones. And the motion sensors tell how many centimetres the phone has moved. From both, the app works out how far away each point is, and finds flat places like the table top. If you only turn the phone, it learns almost nothing about distances. A phone with a depth sensor needs less of this.</p>`],
["Why does a headset need motion sensors if it already has cameras?", `<p>Because each is good at what the other can't do. The motion sensors report hundreds of times a second, with hardly any delay. But they feel how you move, not where you are, and their small errors add up: after some seconds, the position is clearly wrong. The cameras see fixed points in the room, so they can correct this. But they are slower, and in the dark or at a white wall they find little to hold on to. So the sensors fill the time between two camera pictures, and the cameras put them right.</p>`],
["My level is bigger than the player's room. How do they get around without feeling sick?", `<p>Don't slide them through the level: they would see a movement that their body doesn't feel. Let them point to a place and be there in the next moment. This is called teleporting, and there's no movement to see. If they turn with the controller, turn them in steps, say 30 degrees at once. Some players still like to glide. Then darken the edge of the picture while they move: the less they see of the moving world, the less it usually troubles them. And let everyone choose.</p>`],
["Why do my eyes get tired, even when there's no delay?", `<p>When you look at something near, your eyes do two things: they turn inwards, and their lenses focus on it. In real life both fit together. In nearly all headsets they don't. Your eyes turn as if the thing were near, but they have to focus on the picture, and the optics keep it at one fixed distance, often one to two metres. That can be tiring. So put menus and text about that far away, and don't keep things close to the face for long.</p>`],
["Glasses that I look through, or a headset with cameras: what's the difference in AR?", `<p>Glasses add light to what you see. The real room is sharp and has no delay. But most of them can't take light away: what should be black stays see-through, and in bright sun the pictures turn pale. And as the table has no delay, you notice each small slip of the lamp. A headset with cameras films the room and shows you the film. There the computer can change every pixel, so a virtual box can hide a real one. But then you see the room itself a little late, and less sharp.</p>`]],
myth:[
["A headset with a 4K screen is as sharp as a 4K TV", `A TV fills perhaps 30 degrees of your view, so each degree gets 128 pixels. A headset spreads the same 3,840 pixels over about 100 degrees, and only about 38 are left for each. So small letters look coarse. Make text in VR larger than on a monitor.`],
["VR draws two pictures, so everything takes twice as long", `Much of the work is done once for both eyes: the movement, the physics, and what lies in the shadow of the lamp. The shapes can be sent to both pictures in one go, too. What doubles is mostly the colouring of the pixels, and that depends on how many pixels both pictures have together.`],
["You only see depth in VR because each eye gets its own picture", `Close one eye, and the room still looks deep. Near things hide far ones, look bigger, and shift more when you move your head. Two eyes help most with things close to you. Far away, both see nearly the same, so a game can draw distant mountains once for both eyes.`],
["AR, MR and XR are three different techniques", `XR is the word for all of it, VR included. AR adds things to your real room. MR usually means that they also react to it: a ball bounces off your real table or rolls behind the sofa. But there's no sharp border, and adverts use the words as they like.`]]});
