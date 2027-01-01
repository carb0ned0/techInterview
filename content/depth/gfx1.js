// ==== gfx.color ====
MORE({id:"gfx.color",
wk:{t:"Shrink a night photo without losing its lamps",
h:`<p>A tiny night photo, 4 by 4 pixels, grey only: 0 is black and 255 is white. The 255s are lamps, the 60s are a wall.</p>
<pre> 60  60 |   0 255
 60  60 |   0   0
--------+--------
255   0 |  60  60
  0 255 |  60 255</pre>
<p>Make a small version with half the width and half the height. Each block of 2 by 2 pixels becomes one pixel.</p>`,
steps:[
["1. The obvious way: average the numbers", `<p>Add up the four numbers of a block and divide by 4. Many programs do just that. It's fast, and the wall comes out right: four times 60 gives 60.</p>
<p>Now the upper right block, one lamp and three dark pixels: (0 + 255 + 0 + 0) / 4 is about 64. That's hardly brighter than the wall with its 60, so the lamp is nearly gone. But step back from the big photo until the four pixels melt into one, and you still see a clear spot of light. Something is wrong.</p>`],
["2. What the numbers mean", `<p>A stored number isn't an amount of light. It's a position on a curve: <b>light = (number / 255)<sup>2.2</sup></b>. 255 is full light, 1. But 128 is only 0.22, and 64 is just 0.05.</p>
<p>One lamp among four pixels gives a quarter of the light that four lamps would give. So the small pixel should send out 0.25. The average gave us 64, and that is 0.05. About four fifths of the lamp's light got lost.</p>
<p>On the wall you can't see the mistake, because the average of four equal numbers is the same number again. That's why it is easy to miss.</p>`],
["3. What to carry along: light", `<p>Average the light (the lesson calls it <b>linear light</b>), not the stored numbers. For each block:</p>
<ul><li>turn each of the four numbers into light,</li><li>take the average of the four amounts,</li><li>turn that back into a number: 255 · light<sup>1/2.2</sup>.</li></ul>`],
["4. Trace it", `<table class="trace"><tr><th>block</th><th>stored</th><th>step<br>1</th><th>light</th><th>back</th></tr>
<tr><td>upper<br>left</td><td>60 60<br>60 60</td><td>60</td><td>0.04</td><td>60</td></tr>
<tr><td>upper<br>right</td><td>0 255<br>0 0</td><td>64</td><td>0.25</td><td>136</td></tr>
<tr><td>lower<br>left</td><td>255 0<br>0 255</td><td>128</td><td>0.50</td><td>186</td></tr>
<tr><td>lower<br>right</td><td>60 60<br>60 255</td><td>109</td><td>0.28</td><td>143</td></tr></table>
<p><b>step 1</b> is the obvious way. <b>light</b> is the average of the four amounts of light, and <b>back</b> is the number to store. The wall stays the same either way. Every block with a lamp gets brighter, and the single lamp in the dark gains most: 136 instead of 64.</p>`],
["5. The code", `<pre><code class="py">GAMMA = 2.2
LIGHT = [(v / 255) ** GAMMA for v in range(256)]

def half(photo):
    small = []
    for y in range(0, len(photo), 2):
        row = []
        for x in range(0, len(photo[0]), 2):
            four = [photo[y][x], photo[y][x + 1],
                    photo[y + 1][x], photo[y + 1][x + 1]]
            light = sum(LIGHT[v] for v in four) / 4
            row.append(round(255 * light ** (1 / GAMMA)))
        small.append(row)
    return small

photo = [[60, 60, 0, 255], [60, 60, 0, 0],
         [255, 0, 60, 60], [0, 255, 60, 255]]
half(photo)  # -&gt; [[60, 136], [186, 143]]</code></pre>`],
["6. Cost, and the cases to test", `<p>Each pixel is read once, so the time grows with width × height. A power is slow to work out, but there are only 256 different numbers. So the code works out the light of each number once, and then only looks it up. The way back still takes one power for each small pixel.</p>
<ul><li><b>A plain wall.</b> It must keep its number. If 60 turns into 61, the way there and the way back don't fit together.</li>
<li><b>Colour.</b> Do the same for red, green and blue, each on its own.</li>
<li><b>An odd width.</b> With 5 pixels in a row, one is left over, and this code stops with an error. Decide first what should happen to it.</li>
<li><b>The exact curve.</b> A power of 2.2 is the short form. The real sRGB curve is a little different and has a small straight piece near black. With the real curve, the single lamp gets 137 instead of 136.</li></ul>`]]},
faq:[
["Why doesn't the file store the amount of light?", `<p>Because 8 bits give only 256 values, and your eyes don't need them evenly. In dark places you see tiny differences, in bright ones you don't. The curve spends the values where you notice them: everything from 0 to 1% of full light gets about 30 of them. Stored as plain light, that part would get 3, and dark skies would show stripes. OpenEXR, a format for film effects, has more bits for each channel and usually stores plain light.</p>`],
["Paint gets darker when I mix it. Why does a screen get brighter?", `<p>A screen adds light. Each lamp that you turn on makes the spot brighter, and red, green and blue together look white. Paint and ink take light away: each colour swallows a part of the light that falls on the paper, so the more colours you mix, the less comes back. Red ink swallows green and blue. Print green ink over it, and hardly anything is left. So printers usually take cyan, magenta and yellow, which swallow only one of the three each, and add black.</p>`],
["HSL and HSV: isn't that the same thing?", `<p>No, and the main difference is the last number. In HSL, lightness runs from black through the pure colour to white: pure red has 50%, and 100% is always white. In HSV, value runs from black to the full colour: pure red has 100%, and white also needs a saturation of 0. The two saturations are worked out differently as well. So don't copy numbers from one model into the other.</p>`],
["A picture is a grid, but memory is one long line. How does it fit?", `<p>Row after row, usually from the top. Count rows and columns from 0. Then y full rows and x pixels come before the pixel in column x of row y. With 4 bytes per pixel, it starts at byte <code>(y * width + x) * 4</code>. In a picture 100 pixels wide, pixel (3, 2) starts at byte 812. Some formats add empty bytes at the end of each row. Then count with the real length of a row in bytes, often called the stride.</p>`],
["Do I have to turn the numbers into light myself?", `<p>That depends on the tool, so test it: mix pure red and pure green. If the middle is a dark olive, the tool averages stored numbers. Many image libraries do. A graphics card converts for you if the picture and the buffer it draws into are marked as sRGB. A CSS gradient from <code>red</code> to <code>lime</code> also goes through olive, unless you name another colour space: <code>linear-gradient(in srgb-linear, red, lime)</code>.</p>`]],
myth:[
["10-bit colour is stronger than 8-bit colour", `Bits say how many steps there are between nothing and full: 1,024 instead of 256. So a sky gets smoother, with fewer stripes. How strong a red can get depends on the <b>gamut</b>, the range of colours: Display P3 has a wider one than sRGB. More bits mean finer steps, a wider gamut means stronger colours.`],
["Setting a photo to 300 dpi gives it more detail", `The number alone adds no pixels. It only says how large to print: 3,000 pixels make 10 inches at 300 dots per inch, and 20 inches at 150. For a large print that is sharp from close up, you need more pixels, not another number.`],
["A fully transparent pixel has no colour", `It still stores red, green and blue, often 0, 0, 0, and that's black. If you shrink or blur each channel on its own, this hidden black leaks into the edges as a dark line. So weight each colour by its alpha before you average (premultiplied alpha).`],
["Two colours with the same lightness in HSL look equally bright", `Pure yellow and pure blue both have 50%, but the yellow looks far brighter. HSL only rearranges the RGB numbers. It knows nothing about eyes. For steps that look even, use a perceptual space such as OKLCH.`]]});
// ==== gfx.jpeg ====
MORE({id:"gfx.jpeg",
wk:{t:"Eight pixels of sky, eight pixels of a letter",
h:`<p>Two rows of eight pixels, each pixel with its brightness from 0 to 255:</p>
<pre>90  93  95  98 100 103 105 108
250 250 250 20 250 250 250 250</pre>
<p>The first row is a piece of sky that slowly gets brighter. The second is white paper with one thin, dark stroke of a letter. Store both rows with less data, the way JPEG does it.</p>`,
steps:[
["1. The obvious way: round the pixels", `<p>Allow only 16 values: 0, 17, 34 and so on, up to 255. Then 4 bits for each pixel are enough instead of 8.</p>
<p>The sky turns into 85 85 102 102 102 102 102 102. Where it slowly got brighter, there's now a hard edge, and a whole photo would show stripes. And half the size isn't much: the photo at the start of this lesson shrank to a twelfth.</p>`],
["2. Describe the row with waves", `<p>JPEG asks another question: which waves do I have to add up to get this row? There are eight. Wave 0 is flat. Wave 1 falls once, from bright on the left to dark on the right. Each further wave has one more turn, and wave 7 goes up and down from pixel to pixel.</p>
<p>First take 128 away from each pixel, so that a middle grey is 0. Then the DCT works out <b>how much of each wave</b> is in the row: multiply each pixel by the height of the wave at that place, and add up. The better the two fit, the larger the sum. If the row does the opposite of the wave, the sum gets a minus.</p>
<p>So far nothing is lost. Eight numbers go in, and eight numbers come out.</p>`],
["3. What to carry along", `<p>Two numbers for each wave: its <b>amount</b>, also called coefficient, and its <b>step</b>. JPEG keeps only round(amount / step). That is the <b>quantisation</b>, and here the loss happens.</p>
<p>Slow waves get small steps, because you would see a mistake there. Fast waves get large steps, because fine ripples are hard to see. In this example the steps go from 10 to 60. The steps themselves are stored only once for the whole picture.</p>`],
["4. Trace it", `<table class="trace"><tr><th>wave</th><th>step</th><th>sky</th><th>letter</th></tr>
<tr><td>0</td><td>10</td><td>−82 → −8</td><td>264 → 26</td></tr><tr><td>1</td><td>10</td><td>−16 → −2</td><td>−22 → −2</td></tr>
<tr><td>2</td><td>12</td><td>0 → 0</td><td>106 → 9</td></tr><tr><td>3</td><td>16</td><td>−2 → 0</td><td>64 → 4</td></tr>
<tr><td>4</td><td>24</td><td>0 → 0</td><td>−81 → −3</td></tr><tr><td>5</td><td>40</td><td>−1 → 0</td><td>−96 → −2</td></tr>
<tr><td>6</td><td>50</td><td>0 → 0</td><td>44 → 1</td></tr><tr><td>7</td><td>60</td><td>−1 → 0</td><td>113 → 2</td></tr></table>
<p>Before the arrow stands the amount, after it what is kept. You can check the first one by hand. Wave 0 has the same height everywhere, 0.354. The pixels of the sky, each minus 128, add up to −232, and −232 × 0.354 is −82. Divided by the step 10 and rounded, that is −8. Wave 1 has a minus because it falls, and the sky gets brighter.</p>
<p>For the sky, two numbers are enough, and then "the rest is 0". The letter needs all eight, because a sharp edge is made of slow and fast waves together. So the letter takes more space.</p>`],
["5. And back to pixels", `<p>To show the picture, multiply the kept numbers by their steps, and add up the waves.</p>
<table class="trace"><tr><th>pixel</th><th>sky</th><th>back</th><th>letter</th><th>back</th></tr>
<tr><td>1</td><td>90</td><td>90</td><td>250</td><td>255</td></tr><tr><td>2</td><td>93</td><td>91</td><td>250</td><td>234</td></tr>
<tr><td>3</td><td>95</td><td>94</td><td>250</td><td>253</td></tr><tr><td>4</td><td>98</td><td>98</td><td>20</td><td>23</td></tr>
<tr><td>5</td><td>100</td><td>102</td><td>250</td><td>247</td></tr><tr><td>6</td><td>103</td><td>105</td><td>250</td><td>243</td></tr>
<tr><td>7</td><td>105</td><td>108</td><td>250</td><td>252</td></tr><tr><td>8</td><td>108</td><td>110</td><td>250</td><td>248</td></tr></table>
<p>The sky is wrong by 3 at most, and nobody sees that. But the white paper now has 234 and 243 in places, so there are grey specks near the letter. That is <b>ringing</b>.</p>
<p>Compare this with step 1. Rounding pixels spoils the sky, but not the letter: 250 becomes 255, 20 becomes 17, and the edge stays sharp. Rounding waves is kind to the sky and spoils the letter. That's why photos and text need different formats.</p>`],
["6. The code", `<pre><code class="py">import math

STEPS = [10, 10, 12, 16, 24, 40, 50, 60]

def wave(k, i):
    size = math.sqrt((1 if k == 0 else 2) / 8)
    return size * math.cos(math.pi * (2 * i + 1) * k / 16)

def shrink(row):
    kept = []
    for k, step in enumerate(STEPS):
        amount = sum((v - 128) * wave(k, i) for i, v in enumerate(row))
        kept.append(round(amount / step))
    return kept

def restore(kept):
    row = []
    for i in range(8):
        v = sum(n * step * wave(k, i)
                for k, (n, step) in enumerate(zip(kept, STEPS)))
        row.append(min(255, max(0, round(v + 128))))
    return row

letter = [250, 250, 250, 20, 250, 250, 250, 250]
restore(shrink(letter))  # -&gt; [255, 234, 253, 23, 247, 243, 252, 248]</code></pre>
<p>The factor <code>size</code> is chosen so that the same waves work in both directions.</p>`],
["7. Cost, and the cases to test", `<p>Every row of eight takes the same work, so the time grows with the number of pixels. Real JPEG uses blocks of 8 by 8 and does this along the rows and along the columns.</p>
<ul><li><b>A flat row, eight times 200.</b> Only the first number isn't 0.</li>
<li><b>An edge from 250 to 20, exactly where one row of eight ends and the next begins.</b> Both rows are flat, so the edge costs nothing extra. Move it one pixel to the left, and the first row needs seven numbers.</li>
<li><b>A sum above 255.</b> The first pixel of the letter row comes to 260. A pixel can't be that bright, so the code cuts it to 255.</li>
<li><b>Saving twice.</b> With the same steps, nothing more gets lost here, because each amount is already close to a whole number of steps. Cut one pixel off the left side first, and all waves are rounded anew. That's how the loss grows with each edit.</li></ul>`]]},
faq:[
["What does \"frequency\" mean in a picture?", `<p>How often the brightness changes as you walk along the pixels. A clear sky changes slowly: that is a low frequency. A striped shirt or small print changes every few pixels: that is a high one. It has nothing to do with the colour of the light. So "JPEG drops high frequencies" means that it drops fine, quick changes and keeps the broad, slow ones.</p>`],
["Why blocks of 8 by 8, and not the whole picture at once?", `<p>So that a mistake stays local. The ripples of a hard edge can't leave their own block, and a clear sky next to it stays clean. A small block is also quick to work out and needs little memory. Even smaller blocks would save less, because each one has to store its own basic brightness. Newer formats choose: AVIF takes large blocks for a sky and small ones for fine detail.</p>`],
["Is quality 80 the same in every program?", `<p>No. The number isn't part of the format, and it isn't a percentage. Programs turn it into step sizes in different ways, and 80 means something else again for WebP and AVIF. So compare pictures, not numbers. Take the smallest file in which you see no faults, at the size in which people will see it.</p>`],
["Is WebP lossy or lossless?", `<p>It can be either, and so can AVIF. The name of the file doesn't tell you. A photo is usually saved lossy, and a logo lossless. JPEG as you meet it on the web is always lossy, and PNG is always lossless. But some tools for small PNGs cut down the number of colours first. Then something is lost before PNG even starts.</p>`],
["How can PNG get smaller if nothing is lost?", `<p>It looks for order. First it guesses each pixel from its neighbours and stores only the difference: 100, 101, 102, 103 becomes 100, 1, 1, 1. Then it writes repeated pieces once, with notes such as "the same 200 bytes as before". Flat areas shrink to almost nothing. In a photo, nearly every guess is a little wrong, each time differently, so there's not much to gain.</p>`]],
myth:[
["JPEG with quality 100 loses nothing", `It still rounds, only in finer steps, and some programs still keep colour at half the width and height. The file gets much bigger, and the picture looks almost the same as with quality 90. If nothing may be lost, take PNG or lossless WebP.`],
["A smaller file also needs less memory when you show it", `To show a picture, the device usually unpacks every pixel, to 4 bytes each. 12 million pixels then take about 48 MB, no matter if the file was a JPEG of 3 MB or an AVIF of 1 MB. To save memory, load a picture with fewer pixels.`],
["A JPEG gets worse each time you open or copy it", `Opening and copying change nothing. The loss comes when you edit the picture and save it as JPEG again, because then it is rounded once more. So keep the original, make your changes from it, and save as JPEG only at the very end.`],
["JPEG saves space by storing fewer pixels", `The picture keeps its width and height. JPEG stores a shorter description of each block. Only the two colour channels usually get fewer values, one for each 2 by 2 pixels, and they are stretched again before you see them.`]]});
// ==== gfx.video ====
MORE({id:"gfx.video",
wk:{t:"A car drives past, and one frame gets lost",
h:`<p>A tiny video: eight frames, and each frame is a road of eight pixels. <code>C</code> is a car, a dot is empty road. The car moves one pixel to the right in every frame:</p>
<pre>frame 1   C.......
frame 2   .C......
frame 3   ..C.....
...
frame 8   .......C</pre>
<p>Send it with as little data as you can. But the line isn't perfect: sometimes a frame gets lost.</p>`,
steps:[
["1. The obvious way: send every frame whole", `<p>Eight frames of eight pixels make 64 pixels. That is safe: each frame stands on its own, so a lost one spoils nothing else.</p>
<p>But nearly all of it is sent again and again. From one frame to the next only two pixels change: the car leaves one place and turns up in the next.</p>`],
["2. Send only what has changed", `<p>Send frame 1 whole. After that, send only the changes: "place 1 is road now, place 2 is the car". That makes 8 + 7 × 2 = 22 pixels instead of 64. The numbers of the places cost a little too, but we don't count them here.</p>
<p>The price: each frame now needs the one before it. If one gets lost, all the later ones are built on a wrong picture. And whoever wants to jump to frame 8 has to work through seven other frames first.</p>`],
["3. What to carry along", `<p>The viewer's device keeps <b>the last picture</b>. A whole frame replaces it. That's an <b>I-frame</b>, also called keyframe. A frame of changes only repaints some of its pixels. That's a <b>P-frame</b>.</p>
<p>So that a mistake can't live for ever, send a whole frame from time to time. Here, every fourth frame is whole: frame 1 and frame 5.</p>`],
["4. Trace it: frame 2 gets lost", `<table class="trace"><tr><th>#</th><th>kind</th><th>sent</th><th>seen</th><th>ok?</th></tr>
<tr><td>1</td><td>I</td><td>8</td><td>C.......</td><td>yes</td></tr><tr><td>2</td><td>lost</td><td>2</td><td>C.......</td><td>no</td></tr>
<tr><td>3</td><td>P</td><td>2</td><td>C.C.....</td><td>no</td></tr><tr><td>4</td><td>P</td><td>2</td><td>C..C....</td><td>no</td></tr>
<tr><td>5</td><td>I</td><td>8</td><td>....C...</td><td>yes</td></tr><tr><td>6</td><td>P</td><td>2</td><td>.....C..</td><td>yes</td></tr>
<tr><td>7</td><td>P</td><td>2</td><td>......C.</td><td>yes</td></tr><tr><td>8</td><td>P</td><td>2</td><td>.......C</td><td>yes</td></tr></table>
<p>In frame 3 there are two cars. "Place 1 is road now" was in the lost frame, so the old car stays where it was. The later changes are right, but they are painted on a wrong picture. Frame 5 is whole and wipes the mistake away.</p>
<p>You may have seen this on TV or in a video call: parts of an old picture stick to the screen, and suddenly everything is clean again.</p>`],
["5. The code", `<pre><code class="py">def encode(clip, every):
    sent = []
    for i, frame in enumerate(clip):
        if i % every == 0:
            sent.append(("I", frame))
        else:
            before = clip[i - 1]
            sent.append(("P", {k: c for k, c in enumerate(frame)
                               if c != before[k]}))
    return sent

def play(sent, lost):
    picture, seen = [], []
    for number, (kind, data) in enumerate(sent, 1):
        if number == lost:
            pass                       # the last picture stays
        elif kind == "I":
            picture = list(data)
        else:
            for k, c in data.items():
                picture[k] = c
        seen.append("".join(picture))
    return seen

clip = ["." * i + "C" + "." * (7 - i) for i in range(8)]
play(encode(clip, 4), lost=2)[2:4]  # -&gt; ['C.C.....', 'C..C....']</code></pre>
<p>The last line picks out frames 3 and 4, the ones that show two cars.</p>`],
["6. How often should a whole frame come?", `<p>A whole frame and the frames of changes after it are a <b>GOP</b>. Try GOPs of other lengths, and lose frame 2 each time:</p>
<table class="trace"><tr><th>whole frame every</th><th>pixels sent</th><th>wrong pictures</th></tr>
<tr><td>1</td><td>64</td><td>1</td></tr><tr><td>2</td><td>40</td><td>1</td></tr><tr><td>4</td><td>28</td><td>3</td></tr><tr><td>8</td><td>22</td><td>7</td></tr></table>
<p>Fewer whole frames save data, but less and less: from 1 to 2 you save 24 pixels, from 4 to 8 only 6. In return a mistake lives longer, and jumping takes longer too. So streams usually have a keyframe every few seconds. In HLS and DASH each segment normally starts with one, because the player may change the quality there.</p>`],
["7. What real codecs add, and what to test", `<p>A real P-frame doesn't name single pixels. For most blocks it says where the block was in an earlier frame (the <b>motion vector</b>) and what is different now (the <b>residual</b>). Here that would be: "this block was one place further left". What you have seen about lost frames and jumping stays the same.</p>
<ul><li><b>A still picture.</b> The frames of changes are empty.</li>
<li><b>The lost frame is a whole one,</b> say frame 5. Then frames 5 to 8 are wrong, until the next whole one would come.</li>
<li><b>Frame 1 is lost.</b> Then there is no picture yet that could be changed, and this code stops with an error. A real player usually shows nothing until the next keyframe.</li></ul>
<p>With HLS and DASH you rarely see such faults: lost data is sent again, and you wait. A TV with an antenna can't ask for anything again, and in a call there is often no time for it.</p>`]]},
faq:[
["1080p30 with 24 bits per pixel makes 1,500 Mbps. Why does the lesson say 750?", `<p>Because video keeps colour coarser than brightness. Every pixel has its own brightness: 8 bits. The two colour channels have only one value each for 2 by 2 pixels. That's 2 × 8 bits shared by four pixels, so 4 bits for each. 8 + 4 = 12 bits per pixel, half of 24. This is the 4:2:0 from the JPEG lesson, and most video that you stream uses it.</p>`],
["How can a B-frame use a frame that comes later?", `<p>The encoder looks a few frames ahead, so it knows the later one already. It sends the later P-frame first and the B-frame after it. The player puts them back in the right order before you see them. Both sides have to wait a little for this. In a film nobody notices. Video calls usually do without B-frames, because there every delay hurts.</p>`],
["Why is encoding so much slower than decoding?", `<p>The encoder has to search. For each block it tries many places in earlier frames and many ways to cut the block up, and compares what each would cost. The decoder only does what it's told: take this block from there, add this difference. A film is encoded a few times and watched very often, so a slow search pays off. A live stream has no time for it and needs more bits for the same quality.</p>`],
["Why does trimming a clip sometimes take a second and sometimes minutes?", `<p>If you cut at a keyframe, the program can copy the data as it is. That's quick, and nothing is lost. If you cut between two keyframes, the first frames after the cut have lost the picture they build on. Then the program has to unpack that part and encode it again. Simple tools encode the whole clip again, and others quietly move your cut to a keyframe.</p>`],
["Constant quality or constant bitrate: which one do I take?", `<p>For a file that you keep, constant quality. Quiet scenes then take few bits and busy ones many, and you learn the size only at the end. Constant bitrate gives each second the same number of bits, so busy scenes look worse. It fits a line that can't carry more, such as your upload in a live stream. For streaming, a mix is common: constant quality with an upper limit.</p>`]],
myth:[
["The server sees that your line is slow and sends a smaller version", `In HLS and DASH the player decides. The server only hands out files. The player measures how fast the last segments came and asks for the next one in a quality that fits. That's why ordinary web servers and a CDN are enough.`],
["1080p always looks better than 720p", `Only with enough bits. 1080p has 2.25 times as many pixels, so at the same low bitrate each pixel gets less than half as many bits, and you see blocks. Then 720p, scaled up, can look better. That's why a bitrate ladder lowers the resolution together with the bitrate.`],
["When the camera turns, every pixel changes, so nothing can be saved", `A camera that turns evenly costs little. Each block says where it was a moment ago, and only the strip at the edge is really new. What costs many bits is something that no earlier frame shows: confetti, splashing water, or a cut.`],
["Converting a video to a newer codec makes it look better", `At best it looks the same, because what the first codec threw away is gone. The new one gets the picture with all its faults and spends bits on them too. Convert to save space, and start from the original if you still have it.`]]});
// ==== gfx.pipeline ====
MORE({id:"gfx.pipeline",
wk:{t:"Two flags, one near and one far: from the model to the pixel",
h:`<p>A flag is one triangle, 2 metres high and 4 metres long. It hangs in a town twice, and a camera looks at the town:</p>
<pre>              x  y  z
corner 1      0  0  0
corner 2      0  2  0
corner 3      4  1  0   the tip
near flag    -1  2 -3
far flag      3  2 -8
camera        0  3  2</pre>
<p>The corners (vertices) belong to the flag itself. The last three lines are places in the town. The camera looks along −z, so a smaller z is further away. The screen has 200 by 100 pixels. Which pixels show which flag?</p>`,
steps:[
["1. The obvious way: write down the pixels", `<p>Store where the near flag is on the screen: its corners are at pixel (80, 70), (80, 30) and (160, 50). That's right for one picture. If the camera takes one step, these numbers are wrong, and so are those of every other triangle in the town. And the second flag needs numbers of its own.</p>
<p>So store the shape once. For each new picture, work out where its corners land.</p>`],
["2. The way of a corner", `<p>Every corner passes the same stations:</p>
<ul><li><b>Model:</b> the flag on its own. The lower corner at the pole is (0, 0, 0).</li>
<li><b>World:</b> add the place where this flag hangs.</li>
<li><b>Camera</b> (view space): take away the place of the camera. Now the camera is the point (0, 0, 0), and −z is the distance straight ahead. If the camera were turned, you would have to turn the town here as well.</li>
<li><b>Divided:</b> divide x and y by the distance. This is the perspective divide, and it makes far things small.</li>
<li><b>Pixel</b> (screen space): multiply by the zoom (here 100) and start in the middle of the screen, at (100, 50). Pixel rows count from the top, so y changes its sign.</li></ul>`],
["3. What to carry along: the distance", `<p>After the division you have a flat picture, and it no longer tells you which flag is nearer. So keep the distance of each corner. You need it once more at the very end.</p>`],
["4. Trace the tip of both flags", `<table class="trace"><tr><th>station</th><th>near flag</th><th>far flag</th></tr>
<tr><td>model</td><td>4 1 0</td><td>4 1 0</td></tr><tr><td>world</td><td>3 3 −3</td><td>7 3 −8</td></tr>
<tr><td>camera</td><td>3 0 −5</td><td>7 0 −10</td></tr><tr><td>divided</td><td>0.6 0</td><td>0.7 0</td></tr>
<tr><td>pixel</td><td>160 50</td><td>170 50</td></tr></table>
<p>The near tip is 5 metres in front of the camera, the far one 10. The other two corners go the same way. On a graphics card, everything before the division is the job of the vertex shader, once for each corner. It puts the zoom in there too, and its result is in <b>clip space</b>. The card then divides and finds the pixel by itself.</p>`],
["5. Fill in the pixels, and the nearer one wins", `<p>Now take each triangle and check which pixels have their centre inside. For every pixel, remember the distance of what it shows. A new flag may paint a pixel only if it is nearer. This memory is the <b>z-buffer</b>.</p>
<table class="trace"><tr><th>flag</th><th>size</th><th>inside</th><th>seen</th></tr>
<tr><td>near</td><td>80×40</td><td>1600</td><td>1600</td></tr><tr><td>far</td><td>40×20</td><td>400</td><td>176</td></tr></table>
<p>Both flags cost the same three corners. But at twice the distance, a flag is half as wide and half as high, so it covers only a quarter of the pixels. 224 of its 400 pixels are hidden behind the near flag.</p>
<p>The order of drawing doesn't change the picture. It changes the work: if the far flag comes first, these 224 pixels are coloured and then painted over. That is <b>overdraw</b>.</p>`],
["6. The code", `<pre><code class="py">import math
from collections import Counter
from itertools import product

CAMERA, ZOOM, W, H = (0, 3, 2), 100, 200, 100
FLAG = [(0, 0, 0), (0, 2, 0), (4, 1, 0)]

def to_screen(corner, place):
    x, y, z = (c + p - o for c, p, o in zip(corner, place, CAMERA))
    dist = -z
    return W / 2 + ZOOM * x / dist, H / 2 - ZOOM * y / dist, dist

def inside(tri, x, y):
    edges = zip(tri, tri[1:] + tri[:1])
    turns = [(bx - ax) * (y - ay) - (by - ay) * (x - ax)
             for (ax, ay, _), (bx, by, _) in edges]
    return min(turns) &gt;= 0 or max(turns) &lt;= 0

def draw(flags):
    nearest, picture = {}, {}
    for name, place in flags:
        tri = [to_screen(corner, place) for corner in FLAG]
        dist = tri[0][2]       # the flag hangs flat: one distance
        for x, y in product(range(W), range(H)):
            if inside(tri, x + 0.5, y + 0.5):
                if dist &lt; nearest.get((x, y), math.inf):
                    nearest[x, y], picture[x, y] = dist, name
    return Counter(picture.values())

near, far = ("near", (-1, 2, -3)), ("far", (3, 2, -8))
draw([far, near])  # -&gt; Counter({'near': 1600, 'far': 176})</code></pre>
<p>Draw them as <code>[near, far]</code>, and you get the same counts.</p>`],
["7. Cost, and the cases to test", `<p>Corners cost the same, near or far. What the pixels cost depends on the size on the screen. So a detailed statue far away is a waste of corners, and engines swap in a simpler model there (<b>level of detail</b>). In a real game, everything before the division is usually packed into one matrix for each object, and the card checks only pixels close to a triangle, not the whole screen.</p>
<ul><li><b>A corner behind the camera.</b> Its distance is 0 or less. The division fails, or the flag shows up upside down. So the part behind the camera is cut off before the division (<b>clipping</b>).</li>
<li><b>A flag that hangs at an angle.</b> Its corners have different distances. Then the distance has to be worked out for every pixel, not once for the flag.</li>
<li><b>A flag outside the view.</b> No pixel is inside, but its corners were worked out all the same.</li></ul>`]]},
faq:[
["How are glass and smoke drawn, if only the nearest thing stays?", `<p>In two rounds. First the engine draws everything solid, as usual. Then it draws the see-through things, sorted from far to near, and mixes each one with the colour that is already there. They are tested against the z-buffer, so a wall still hides them, but they don't write into it. Sorting fails when two of them cross each other. That's why smoke and glass sometimes show small faults.</p>`],
["Why is everything made of triangles?", `<p>Three points always lie in one plane, so a triangle is never bent, and "is this pixel inside?" has one simple test. With four corners, one of them can stick out, and then nobody can say where the surface runs. Any other shape can be cut into triangles, and with enough small ones it looks round. So the hardware needs to be fast at one thing only.</p>`],
["Why do two surfaces flicker where they are very close together?", `<p>That is called z-fighting. The z-buffer has a limited number of steps, and with the usual perspective most of them lie close to the camera. Far away, a poster and the wall behind it can get the same stored depth. Then rounding decides who wins, pixel by pixel and picture by picture. It helps to move the poster forward a little. Or move the <b>near plane</b>, the place where the view begins, further away from the camera.</p>`],
["Each triangle is drawn on its own. How can one cast a shadow on another?", `<p>It can't know about the others, so the engine makes an extra picture first. It draws the scene from the place of the lamp and keeps only the distances: a <b>shadow map</b>. Later, it asks for each pixel: is there something nearer to the lamp than this? If so, this lamp doesn't light the pixel. If the map has too few pixels, you see stairs at the edge of the shadow.</p>`],
["The depth test comes last. Isn't it a waste to colour hidden pixels first?", `<p>It would be. So graphics cards usually test before the fragment shader runs, and the picture is the same. That gets harder when the shader changes the depth itself or throws pixels away, for example to cut leaves out of a flat picture. And it only saves work if near things are drawn first. So many engines sort solid objects roughly from near to far.</p>`]],
myth:[
["Draw from far to near, and you don't need a z-buffer", `Three planks can overlap in a circle: A lies over B, B over C, and C over A. No order is right then. And of two planks that cross, each one is in front somewhere. The z-buffer decides for every pixel, and it needs no sorting for that.`],
["What the camera can't see costs nothing", `The card throws a triangle away only after its corners have been worked out. And a house behind a wall is inside the view, so its pixels may be coloured too, and then painted over. The engine has to leave such things out before it draws (culling).`],
["Fewer triangles always make a game faster", `Only if the corners are what holds it up. Test it: lower the resolution. If the game gets faster, the pixels were the problem, and fewer triangles will hardly help. If nothing changes, look at the draw calls and the corners.`],
["A mesh of 1,000 triangles has 3,000 corners to work out", `Neighbours share corners. A smooth, closed mesh has only about half as many corners as triangles, here about 500. The mesh stores each corner once, plus a list of which three make a triangle (index buffer), and the card can use most results again.`]]});
// ==== gfx.math ====
MORE({id:"gfx.math",
wk:{t:"Where is the tip of the sword?",
h:`<p>One of the three tasks from the start of this lesson: the sword has to follow the hand while the arm swings and the body walks. Seen from the side, in 2-D:</p>
<ul><li>The feet stand at (10, 0). The shoulder is 3 above them.</li>
<li>The arm is 2 long. Its angle changes: 0° is straight ahead, 90° is straight up.</li>
<li>The sword is 4 long and stands at a right angle to the arm. With the arm straight ahead, it points up.</li></ul>
<p>Find its tip, for any angle of the arm.</p>`,
steps:[
["1. The obvious way: store where everything is", `<p>With the arm straight ahead, the shoulder is at (10, 3), the hand at (12, 3) and the tip at (12, 7). Now the character takes a step, and all three places change. Then the arm swings, and hand and tip run on circles around the shoulder, each with a formula of its own.</p>
<p>A real character has dozens of parts, down to the fingers. Each would have to know every move of everything it hangs on. Forget one, and the sword floats in the air next to the hand.</p>`],
["2. Each part knows only what it hangs on", `<p>The sword knows: "I am at the end of the arm, at a right angle to it." The arm knows: "I am at the shoulder, turned by my own angle." Only the body knows where in the world it stands. If the body walks, one number changes, and everything else follows.</p>`],
["3. What to carry along: one point", `<p>In the sword's own space, its <b>local space</b>, the grip is (0, 0) and the tip is (4, 0), always. Carry the tip out into the world, one move after the other:</p>
<ul><li><code>turn(90)</code>: the sword stands at a right angle to the arm.</li>
<li><code>move(2, 0)</code>: the hand is 2 along the arm.</li>
<li><code>turn(arm)</code>: the arm swings around the shoulder.</li>
<li><code>move(0, 3)</code>: the shoulder is 3 above the feet.</li>
<li><code>move(10, 0)</code>: the feet stand at (10, 0).</li></ul>`],
["4. Trace the tip", `<table class="trace"><tr><th>move</th><th>arm at 0°</th><th>arm at 90°</th></tr>
<tr><td>start</td><td>4 0</td><td>4 0</td></tr><tr><td>turn 90</td><td>0 4</td><td>0 4</td></tr>
<tr><td>move 2 0</td><td>2 4</td><td>2 4</td></tr><tr><td>turn arm</td><td>2 4</td><td>−4 2</td></tr>
<tr><td>move 0 3</td><td>2 7</td><td>−4 5</td></tr><tr><td>move 10 0</td><td>12 7</td><td>6 5</td></tr></table>
<p>With the arm straight ahead, the tip is at (12, 7), as in step 1. With the arm straight up, the hand is at (10, 5) and the sword points backwards, so its tip is at (6, 5). A turn by 90° makes (−4, 2) out of (2, 4): x and y swap places, and the new x gets a minus.</p>`],
["5. One matrix for the whole chain", `<p>These were five moves for one point. A real sword has thousands of points, and all of them take the same five moves. So multiply the five matrices with each other first. With the arm at 90°, they melt into one:</p>
<pre>-1   0  10
 0  -1   5
 0   0   1</pre>
<p>In words: the new x is 10 − x, and the new y is 5 − y. For the tip (4, 0) that gives (6, 5), the same as before. Now each point takes one step instead of five.</p>
<p>In the chain, the first move stands on the right, next to the point: move(10, 0) · move(0, 3) · turn(arm) · move(2, 0) · turn(90) · point.</p>`],
["6. The code", `<pre><code class="py">import math

def move(x, y):
    return [[1, 0, x], [0, 1, y], [0, 0, 1]]

def turn(deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return [[c, -s, 0], [s, c, 0], [0, 0, 1]]

def mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(3))
             for j in range(3)] for i in range(3)]

def put(m, point):
    x, y = point
    return tuple(round(a * x + b * y + c, 2) for a, b, c in m[:2])

def sword(body, arm_angle):
    arm = mul(body, mul(move(0, 3), turn(arm_angle)))
    return mul(arm, mul(move(2, 0), turn(90)))

put(sword(move(10, 0), 90), (4, 0))  # -&gt; (6.0, 5.0)</code></pre>`],
["7. Cost, and the cases to test", `<p>Each part needs a few matrix multiplications per picture, no matter how many points it has. After that, every point costs one matrix times one point. The graphics card does that in the vertex shader.</p>
<ul><li><b>The grip.</b> With the arm straight up, (0, 0) must land in the hand, at (10, 5). Swap <code>move(2, 0)</code> and <code>turn(90)</code>, and it lands at (8, 3): the sword floats in the air.</li>
<li><b>Easy angles first.</b> 0° and 90° can be checked on squared paper. Then try 30°: the tip is at (9.73, 7.46).</li>
<li><b>Let the body walk.</b> Change only <code>move(10, 0)</code> to <code>move(11, 0)</code>. Every point must go exactly 1 to the right.</li></ul>`]]},
faq:[
["Dot product or cross product: which one do I need?", `<p>Ask what you want to know. "How much do two arrows point the same way?" is the dot product. It gives one number: above 0 in front, 0 at a right angle, below 0 behind. "Which arrow stands at a right angle to both?" is the cross product, and in 3-D the result is an arrow. In 2-D only one number of it is left. Its sign tells you on which side something is.</p>`],
["Is (3, 4) a place or an arrow?", `<p>The numbers don't say. It depends on how you use them. A place says where something is, an arrow says how far and in which direction to go. Place minus place is the arrow between them. Place plus arrow is a new place. A classic mistake is to take the enemy's place as the direction to the enemy. That looks right as long as the player stands at (0, 0), so test it somewhere else.</p>`],
["Why does everybody use atan2 for angles, and not atan or acos?", `<p><code>atan(y / x)</code> throws the signs away: (1, 1) and (−1, −1) both give 45°, and x = 0 is a division by zero. <code>acos</code> of a dot product gives 0° to 180°, but no side. <code>atan2(y, x)</code> looks at both signs and covers the full circle, from −180° to 180°. Two traps in most languages: y comes first, and the result is in radians.</p>`],
["In another book the matrices stand the other way round. Who is right?", `<p>Both. This lesson writes a point as a column on the right: T · R · S · p. The matrix next to the point works first, so you read from right to left. Others write the point as a row on the left: p · S · R · T, and read from left to right. The moves are the same, only rows and columns of each matrix are swapped. Look up how your engine does it before you copy a formula.</p>`],
["Do I have to understand quaternions to use them?", `<p>Not from the inside. Take one as a box of four numbers that holds one rotation. Make it from an axis and an angle, multiply two of them to do one turn after the other, and use slerp to go smoothly from one to the next. Don't set the four numbers by hand, because they aren't angles. And after many multiplications, bring its length back to 1.</p>`]],
myth:[
["A dot product of 0.5 means 45° to the side", `It means 60°. For arrows of length 1, the dot product is the cosine of the angle, and that doesn't fall evenly: at 45° it is still 0.71. So for a field of view, compare with <code>cos(half the angle)</code>, not with a share such as 0.5.`],
["<code>x = lerp(x, target, 0.1)</code> in every frame moves at a steady speed", `It goes 10% of the way that is left each time. So it starts fast, gets slower and slower, and depends on the frame rate. For a steady speed, keep the start and the end, and let t grow from 0 to 1 with the time.`],
["It doesn't matter which of two turns comes first", `On a flat screen it doesn't, as long as both turn around the same point. In 3-D there are many axes, and with two different ones it usually matters. Lay a book in front of you. Lift its far edge until it stands, then give it a quarter turn to the left: it stands upright. Turn first, then lift the far edge: now it stands on a long side.`],
["Every arrow can be normalised", `An arrow of length 0 has no direction, and you would divide by 0. That happens when the target stands exactly where you are. In many languages the result is NaN, "not a number". It spreads to the position, and the object vanishes. So check the length first.`]]});
// ==== gfx.gameloop ====
MORE({id:"gfx.gameloop",
wk:{t:"Why does the ball stutter on a fast computer?",
h:`<p>A ball rolls across the screen at a steady speed: 1 pixel per millisecond. The physics runs in fixed steps of 20 ms, so each step moves the ball by 20 pixels. The screen shows a new frame every 15 ms.</p>
<p>The two don't fit together. Where do you draw the ball in each frame?</p>`,
steps:[
["1. The obvious way: one step for every frame", `<p>Then the ball moves 20 pixels every 15 ms. That's a third too fast, and on a screen with more frames per second it rolls faster still. The number of frames must not decide how far the world moves.</p>`],
["2. Let the clock decide", `<p>Collect the real time in an <b>accumulator</b>. Every frame puts 15 ms in. As long as there are at least 20 ms in it, take 20 out and do one step. The rest stays for the next frame.</p>
<p>Now the speed is right. But look where the ball is in the first seven frames: 0, 20, 40, 60, 60, 80, 100. In the fifth frame it stands still, because no step was due. So the ball stutters, although the computer is fast enough.</p>`],
["3. What to carry along", `<p>Three things: the time that is <b>left</b> in the accumulator, the <b>latest</b> state of the world, and the state <b>before</b> it.</p>
<p>The time that is left says how far the clock has gone on since the last step. 10 of 20 ms is half a step, so draw the ball halfway between the two states:</p>
<p>drawn = before + (latest − before) · left / 20</p>
<p>The part left / 20 is often called <b>alpha</b>.</p>`],
["4. Trace it", `<table class="trace"><tr><th>ms</th><th>steps</th><th>left</th><th>latest</th><th>drawn</th></tr>
<tr><td>15</td><td>0</td><td>15</td><td>0</td><td>0</td></tr><tr><td>30</td><td>1</td><td>10</td><td>20</td><td>10</td></tr>
<tr><td>45</td><td>1</td><td>5</td><td>40</td><td>25</td></tr><tr><td>60</td><td>1</td><td>0</td><td>60</td><td>40</td></tr>
<tr><td>75</td><td>0</td><td>15</td><td>60</td><td>55</td></tr><tr><td>90</td><td>1</td><td>10</td><td>80</td><td>70</td></tr>
<tr><td>105</td><td>1</td><td>5</td><td>100</td><td>85</td></tr></table>
<p>"latest" jumps by 20 or doesn't move at all. From the third frame on, "drawn" moves by 15 pixels every time. That's how the ball really rolls.</p>
<p>The price: you see everything one step late. At 105 ms the ball should be at 105, and it is drawn at 85. In an ordinary game, hardly anybody notices 20 ms, but stuttering is easy to see.</p>`],
["5. The code", `<pre><code class="py">STEP = 20  # ms

def positions(frame_times):
    before = latest = left = 0
    drawn = []
    for ms in frame_times:
        left += ms
        while left &gt;= STEP:
            left -= STEP
            before = latest
            latest += STEP  # the ball: 1 pixel per ms
        drawn.append(before + (latest - before) * left / STEP)
    return drawn

positions([15] * 7)  # -&gt; [0.0, 10.0, 25.0, 40.0, 55.0, 70.0, 85.0]</code></pre>`],
["6. Cost, and the cases to test", `<p>You keep two states instead of one, and you blend once for each thing that you draw. That's cheap compared with a physics step. And it pays: 50 steps per second look smooth even on a screen with 144 frames per second.</p>
<ul><li><b>Uneven frames.</b> Frames of 10, 30, 15, 25, 40 and 5 ms give 0, 20, 35, 60, 100 and 105. After the start, the ball is exactly 20 behind the clock each time.</li>
<li><b>A jump to another place.</b> Blending would draw the ball between the old place and the new one, where it never was. So set "before" to the new place as well.</li>
<li><b>Angles.</b> Halfway between 350° and 10° is 0°, not 180°. Blend the short way round.</li>
<li><b>A frame that takes half a second.</b> Then 25 steps are due at once. Set a limit, as the lesson says.</li></ul>`]]},
faq:[
["Isn't it enough to multiply everything by dt?", `<p>For a steady speed it is: 60 short moves and 30 long ones cover the same distance. But with gravity, springs or friction, the speed changes during the step, and then the result depends on how long the step is. And a long dt can carry a bullet through a wall in one go. So take dt for a drifting cloud or a fading light, and fixed steps for the physics.</p>`],
["How long should a physics step be?", `<p>Common values are 1/50 and 1/60 of a second. To check yours, take the fastest thing and the thinnest wall. A ball at 30 metres per second moves half a metre in 1/60 s, so it can land behind a wall of 20 cm without ever touching it (tunnelling). Then you need shorter steps, or a test along the whole way of the ball. Shorter steps also keep springs and piles of boxes steady, but twice as many steps are twice as much work.</p>`],
["What does vsync do, and should it be on?", `<p>With vsync, a finished frame waits until the screen starts its next refresh. Without it, you may see the top of one frame and the bottom of the next: that is called tearing. The price of vsync is some delay, and a frame that comes just too late has to wait for the next refresh. For most games, on is the better choice. Turn it off if you need the shortest delay and can live with tearing. Screens with a variable refresh rate do it the other way round: they wait for the game.</p>`],
["Can the game miss a quick tap on a button?", `<p>Yes, if it only asks once per frame: "is the button down now?" A tap can start and end between two frames. So use the events that the system collects, "pressed" and "released". They arrive even if the tap was short. And if no physics step is due in this frame, keep the press for the next step. Otherwise the jump gets lost, and only now and then, which makes it hard to find.</p>`],
["Do I need an entity-component system for a small game?", `<p>No. With a few hundred things, ordinary classes are fast enough and easier to read. An ECS pays off when many thousands of similar things move in every step. It also helps when you want to mix abilities freely, such as "burns", "flies" and "can be picked up", without a new class for each mix.</p>`]],
myth:[
["60 frames per second on average means that the game runs smoothly", `59 frames of 10 ms and a single one of 410 ms are also 60 frames in one second, and you see the game freeze. So don't look only at the average. Look at the slowest frames too, for example the slowest one in a hundred.`],
["10 frames per second more are always the same gain", `From 30 to 40, each frame gets 8.3 ms shorter. From 100 to 110, it's only 0.9 ms. When you make a game faster, measure in milliseconds per frame. Those you can add up and compare.`],
["With a fixed step, every computer gets exactly the same result", `Fixed steps are the base for that, but they aren't enough. Processors and compilers can round decimal numbers differently. Random numbers and the order of all updates must be the same too. A game that sends only inputs over the network has to take care of all this.`],
["Interpolation guesses where things will be", `It blends two states that have both been worked out already. So the frame is a little late, but close to what really happened. Guessing ahead is called extrapolation. It avoids the delay, but it can show a ball inside a wall that it never enters.`]]});
// ==== gfx.shaders ====
MORE({id:"gfx.shaders",
wk:{t:"Where is the shiny spot on this pillar?",
h:`<p>A pillar of shiny stone stands in your game. To save work, its model has only five flat sides. You stand right in front of one side, with a lamp in your hand. So for this side, the lamp and the camera are both straight ahead. Seven pixels lie in a row from its left edge to its right edge.</p>
<p>The pillar should look round. So each edge has a normal, an arrow that shows which way a round pillar would face there. On the left it's (−0.6, 0.8), on the right it's (0.6, 0.8). The first number means sideways, the second means towards you. How brightly does each pixel shine?</p>`,
steps:[
["1. The obvious way: light first, then mix", `<p>The normals sit at the edges, so do the maths there, in the vertex shader. A place shines most when its normal n points halfway between the lamp and the camera. Call this direction h. Here that's straight ahead: (0, 1). The dot product n·h says how well the two fit: 1 is perfect. A shiny spot is small, so take a high power of that number, for example 20. Then everything that doesn't fit well gets dark.</p>
<p>At both edges, n·h is just the second number of the normal, 0.8. And 0.8<sup>20</sup> is about 0.01, almost nothing. The pixels between the edges get a mix of the two, so 0.01 everywhere. The pillar looks as dull as paper. But the middle of this side faces the lamp exactly, so the spot should be there. <b>A mix is never brighter than its brighter end.</b></p>
<p>When you walk around the pillar, it gets worse: the spot flashes up each time an edge is right in front of you, and then it's gone again. This method is called Gouraud shading. It was common before graphics cards could run a program for every pixel.</p>`],
["2. What to carry along: the normal, not the light", `<p>Swap the two steps: <b>mix first, then light</b>. The vertex shader only passes the normal on. That makes it a varying. The rasteriser mixes the two normals, so each pixel gets an arrow of its own. Then the fragment shader does the light maths for this one pixel. This is called Phong shading.</p>`],
["3. A trap on the way", `<p>Halfway between (−0.6, 0.8) and (0.6, 0.8) lies (0, 0.8). The direction is right: straight ahead. But the arrow is too short, 0.8 instead of 1. Put it into the formula, and 0.8<sup>20</sup> gives 0.01 again. The spot is still missing, now for another reason.</p>
<p>So every pixel first brings its arrow back to length 1. Divide both numbers by the length, and (0, 0.8) becomes (0, 1). This is what <code>normalize</code> does. Now 1<sup>20</sup> is 1: full brightness.</p>`],
["4. Trace it", `<table class="trace"><tr><th>pixel</th><th>x</th><th>length</th><th>n·h</th><th>shine</th></tr>
<tr><td>1</td><td>−0.6</td><td>1.00</td><td>0.80</td><td>0.01</td></tr>
<tr><td>2</td><td>−0.4</td><td>0.89</td><td>0.89</td><td>0.11</td></tr>
<tr><td>3</td><td>−0.2</td><td>0.82</td><td>0.97</td><td>0.55</td></tr>
<tr><td>4</td><td>0.0</td><td>0.80</td><td>1.00</td><td>1.00</td></tr>
<tr><td>5</td><td>0.2</td><td>0.82</td><td>0.97</td><td>0.55</td></tr>
<tr><td>6</td><td>0.4</td><td>0.89</td><td>0.89</td><td>0.11</td></tr>
<tr><td>7</td><td>0.6</td><td>1.00</td><td>0.80</td><td>0.01</td></tr></table>
<p>The mixed normal is (x, 0.8): only the first number changes from pixel to pixel. <b>length</b> is the length of this arrow. <b>n·h</b> is the second number after the repair, so 0.8 divided by the length. <b>shine</b> is n·h to the power of 20.</p>
<p>There it is: a bright spot in the middle that fades to both sides, on a surface that is completely flat.</p>`],
["5. The code", `<pre><code class="py">def mix(a, b, t):
    return a + (b - a) * t

def shine(x, z, power=20):         # h is (0, 1): straight ahead
    length = (x * x + z * z) ** 0.5
    return max(0, z / length) ** power

def light_then_mix(t):             # light in the vertex shader
    return mix(shine(-0.6, 0.8), shine(0.6, 0.8), t)

def mix_then_light(t):             # light in the fragment shader
    return shine(mix(-0.6, 0.6, t), mix(0.8, 0.8, t))

def row(way):
    return [round(way(i / 6), 2) for i in range(7)]

row(mix_then_light)  # -&gt; [0.01, 0.11, 0.55, 1.0, 0.55, 0.11, 0.01]</code></pre>
<p>The two ways differ only in the order of the steps. <code>row(light_then_mix)</code> gives 0.01 seven times.</p>`],
["6. Cost, and the cases to test", `<p>The first way does the light maths once for each corner, the second way once for each covered pixel. That's usually far more work. But no pixel waits for another one, and a GPU is built for that. The first way is still fine when the light hardly changes between the corners, for example when the triangles are tiny.</p>
<ul><li><b>A dull pillar</b>, for example of wood. Take power 1 instead of 20. Then the first way gives 0.8 everywhere, and the right values go from 0.8 to 1. So the mistake is 0.2 at most, not 0.99. The smaller and sharper the spot, the bigger the mistake.</li>
<li><b>A normal that faces away</b>, as on the back of a flag. For (0, −1), n·h is −1, and (−1)<sup>20</sup> is 1: a bright spot on the wrong side. In GLSL, <code>pow</code> isn't even defined for negative numbers. So <code>max(0, …)</code> has to come before the power.</li>
<li><b>Two edges that face opposite ways.</b> The mix of (−1, 0) and (1, 0) is (0, 0) in the middle, and this arrow has no direction. The division fails. The model needs more corners there.</li></ul>`]]},
faq:[
["How do I draw a circle if every pixel only knows itself?", `<p>Turn the question round. Each pixel asks: "How far am I from the centre?" If that is less than the radius, it takes the colour of the circle, otherwise the colour of the background. In GLSL that is one line: <code>colour = distance(p, centre) &lt; r ? red : white;</code> There is no loop and no pen. Does your circle look like an egg? Then x and y both go from 0 to 1, but the picture isn't square. Multiply x by width / height first, for both points.</p>`],
["If a pixel can't see its neighbours, how can a shader blur a picture?", `<p>In two rounds. First the scene is drawn into a texture instead of onto the screen. Then a second shader runs for every pixel of the screen and reads the same spot and its neighbours from this texture. The texture is finished, so nobody has to wait. Glow and sharpening work the same way. A wide blur usually goes sideways first, and then up and down: for 21 × 21 pixels that makes 42 reads instead of 441.</p>`],
["How do I find a mistake in a shader, without print?", `<p>Show the value as a colour. Is a normal wrong? Write <code>colour = normal * 0.5 + 0.5</code>, which turns −1 to 1 into 0 to 1. Now every direction has its own colour, and a wrong one is easy to see. Values above 1 all look the same, so divide large ones first. If that isn't enough, take a frame debugger such as RenderDoc. It records one frame, and you can look at the inputs of a single pixel.</p>`],
["Why do some games say \"Compiling shaders\" at the start?", `<p>Different graphics cards speak different machine languages. So a PC game brings its shaders in a general form, and the driver translates them for your card. If that only happened when the first explosion appears, the picture would freeze for a moment. So the game does it early and keeps the result. After a new driver it often has to do it again. All consoles of one model have the same chip, so there the shaders can come ready to run.</p>`],
["Phong shading and Phong lighting: is that the same?", `<p>No. Phong lighting is a formula: it says how bright a point is, with its shiny spot. Phong shading says where you use such a formula: mix the normals, then light every pixel. You can have one without the other. Blinn-Phong is a variant of the formula. It compares the normal with the direction halfway between light and camera, as in the example above. With the same exponent its spot is wider. For a similar look you need an exponent about four times as big.</p>`]],
myth:[
["Shaders are only there for light and shadow", `The name comes from shading, but the job has grown. Vertex shaders bend grass in the wind and make the skin of a figure follow its bones. Fragment shaders blur, colour and distort whole pictures. Compute shaders work out how sparks or cloth move, without drawing anything.`],
["Replace every <code>if</code> with <code>mix</code>, and the shader gets faster", `<code>mix(a, b, t)</code> needs both values, so both sides are always worked out. With an <code>if</code>, a group of pixels that all go the same way can skip the other side. The trick only pays, if at all, when both sides are short.`],
["To show a picture twice as big, multiply its texture coordinates by 2", `Then it gets half as big. A pixel can't move, it only asks: "Which spot of the picture do I show?" If these numbers grow twice as fast, the picture is over after half the way. So divide by 2. Shifting works backwards, too: add something to x, and the picture moves to the left.`],
["The GPU works out all pixels at the same moment", `A 4K picture has 8.3 million pixels. A GPU has hundreds or thousands of calculating units, not millions. So it works through the picture group by group, in an order that you can't rely on. It's fast because no group waits for the result of another.`]]});
// ==== gfx.physics ====
MORE({id:"gfx.physics",
wk:{t:"Seven things in a level: who touches whom?",
h:`<p>You see a level of your game from the side. Around each thing you have put a box:</p>
<table><tr><th>thing</th><th>left to right</th><th>bottom to top</th></tr>
<tr><td>crate</td><td>0 to 4</td><td>0 to 3</td></tr>
<tr><td>hero</td><td>3 to 6</td><td>0 to 2</td></tr>
<tr><td>bird</td><td>5 to 7</td><td>4 to 5</td></tr>
<tr><td>wagon</td><td>8 to 12</td><td>0 to 4</td></tr>
<tr><td>coin</td><td>9 to 10</td><td>5 to 6</td></tr>
<tr><td>barrel</td><td>11 to 14</td><td>0 to 3</td></tr>
<tr><td>flag</td><td>15 to 17</td><td>0 to 6</td></tr></table>
<p>Which boxes overlap?</p>`,
steps:[
["1. The obvious way: every pair", `<p>Compare each thing with every other one. Seven things make 7 · 6 / 2 = 21 pairs. That is nothing for a computer. But the number of pairs grows with the square of the number of things: 2,000 asteroids make about 2 million pairs, in every single step.</p>
<p>And nearly all of these tests find out the same: far apart. The crate at the left end is compared with the flag at the right end, again and again.</p>`],
["2. Look at the shadows first", `<p>Imagine the sun right above the level. Each thing throws a shadow on the ground: the crate from 0 to 4, the hero from 3 to 6. <b>Two things can only touch if their shadows overlap.</b> And shadows lie on one line, so you can sort them. Then you don't have to compare each one with every other. This is the broad phase.</p>
<p>Overlapping shadows prove nothing yet. The bird's shadow overlaps the hero's, but the bird flies above the hero's head. So the shadows only give you candidates.</p>`],
["3. What to carry along", `<p>Walk along the ground from left to right. Keep a list of the shadows that you are in right now, the <b>active list</b>. Each time a new shadow begins, do three things:</p>
<ul><li>Cross out everything whose shadow has ended.</li>
<li>What is left on the list overlaps with the new shadow. Note these pairs.</li>
<li>Put the new thing on the list.</li></ul>
<p>For this walk you need the things in the order of their left edges, so sort them once. The method is called <b>sweep and prune</b>: walk along, and cut off what can't matter any more.</p>`],
["4. Trace it", `<table class="trace"><tr><th>at</th><th>new</th><th>crossed out</th><th>still active</th></tr>
<tr><td>0</td><td>crate</td><td>none</td><td>none</td></tr>
<tr><td>3</td><td>hero</td><td>none</td><td>crate</td></tr>
<tr><td>5</td><td>bird</td><td>crate</td><td>hero</td></tr>
<tr><td>8</td><td>wagon</td><td>hero, bird</td><td>none</td></tr>
<tr><td>9</td><td>coin</td><td>none</td><td>wagon</td></tr>
<tr><td>11</td><td>barrel</td><td>coin</td><td>wagon</td></tr>
<tr><td>15</td><td>flag</td><td>wagon, barrel</td><td>none</td></tr></table>
<p>Each name in the last column makes a pair with the new thing. That is 4 candidates instead of 21 pairs.</p>
<p>Look at the coin. It began after the wagon, but it ends before the wagon does. So go through the whole active list each time, not only its oldest entry.</p>`],
["5. The exact test, only for the candidates", `<p>Now the narrow phase. These things are plain boxes, so only the heights are left to compare, from bottom to top:</p>
<table class="trace"><tr><th>pair</th><th>first</th><th>second</th><th>touch?</th></tr>
<tr><td>crate, hero</td><td>0 to 3</td><td>0 to 2</td><td>yes</td></tr>
<tr><td>hero, bird</td><td>0 to 2</td><td>4 to 5</td><td>no</td></tr>
<tr><td>wagon, coin</td><td>0 to 4</td><td>5 to 6</td><td>no</td></tr>
<tr><td>wagon, barrel</td><td>0 to 4</td><td>0 to 3</td><td>yes</td></tr></table>
<p>There are two real collisions. The engine pushes these two pairs apart, and the hero stands next to the crate again, not inside it.</p>`],
["6. The code", `<pre><code class="py">def candidates(things):
    active, pairs = [], []
    for new in sorted(things, key=lambda n: things[n][0]):
        left = things[new][0]
        active = [old for old in active if things[old][1] &gt; left]
        pairs += [(old, new) for old in active]
        active.append(new)
    return pairs

def heights_meet(a, b):
    return a[2] &lt; b[3] and b[2] &lt; a[3]

things = {                 # left, right, bottom, top
    "crate": (0, 4, 0, 3), "hero": (3, 6, 0, 2),
    "bird": (5, 7, 4, 5), "wagon": (8, 12, 0, 4),
    "coin": (9, 10, 5, 6), "barrel": (11, 14, 0, 3),
    "flag": (15, 17, 0, 6)}

hits = [(a, b) for a, b in candidates(things)
        if heights_meet(things[a], things[b])]
hits  # -&gt; [('crate', 'hero'), ('wagon', 'barrel')]</code></pre>`],
["7. Cost, and the cases to test", `<p>Sorting takes O(n log n). After that, each thing only meets the ones on the active list. Say 2,000 asteroids, each 10 wide, lie at random places in a level 10,000 wide. That makes about 4,000 candidates instead of 2 million pairs. The next step is even cheaper: the things have hardly moved, so the old order is nearly right, and insertion sort repairs it in almost one pass.</p>
<ul><li><b>A high tower.</b> All shadows lie on top of each other, nobody leaves the list, and you're back at every pair. Then walk from bottom to top instead. Choose the direction in which the things are spread out most.</li>
<li><b>Edges that only meet.</b> One thing ends at 8, the next one begins at 8. This code says that they don't touch. Decide that once, and decide it the same way for both directions.</li>
<li><b>A floor as wide as the level.</b> It makes a pair with everything. That's right, because anything can land on it.</li>
<li><b>Random levels.</b> Compare the result with the slow way from step 1. That finds mistakes that you would never think of.</li></ul>`]]},
faq:[
["At school one formula describes a throw. Why does a game take small steps?", `<p>For one ball without air, the formula is better: it gives the exact place at every moment. Some games use it to draw the dotted line before you throw. But then the player steers, the wind turns, and the ball hits a crate that falls over. Nobody knows all this in advance, and for many things that push each other there is usually no formula. So the game only asks: what happens in the next 1/60 of a second? That stays easy, even when many things push each other at once.</p>`],
["My hero has run into a crate. Which way does the engine push?", `<p>Usually the shortest way out. In the example, the hero could leave the crate in four directions: 1 to the right, 2 down, 3 up or 6 to the left. So the hero goes 1 to the right. With small steps, that's nearly always the side where the hero came in. After a big step it can be wrong: the hero is so deep inside that the top is nearer than the side. That's why many 2-D games move in two halves, first sideways and then up or down, and test after each half.</p>`],
["Does the engine test every triangle of my 3-D model?", `<p>Usually not. For the physics, a thing gets a simple, invisible shape, often called a <b>collider</b>: a ball, a box, or a capsule for a person. Two balls need just one distance. And a smooth capsule glides over a kerb, where a shoe made of a thousand triangles would get caught at every edge. A car is put together from a few boxes. Exact triangles are mostly kept for the ground and for walls, which don't move.</p>`],
["How can my hero pick up a coin without bumping into it?", `<p>Finding a contact and reacting to it are two separate jobs. Mark the shape of the coin as a <b>sensor</b> (many engines say trigger). The engine still tells you "hero and coin overlap", but it pushes nobody away. Your code gets this message, removes the coin and adds a point. Doors that open by themselves, finish lines and the edge of a lake work in the same way.</p>`],
["Why does my tower of boxes shake?", `<p>Each box pushes on its neighbours, and most engines repair the contacts one after another. Every repair disturbs the contact next to it a little. So they go through all of them several times, but they can't go on for ever. In a high tower small errors are left, and you see them as shaking or sinking. More rounds or smaller steps help, and so does putting the heavy boxes at the bottom. Engines also let a box "sleep" when it has hardly moved for a while.</p>`]],
myth:[
["A heavy thing must fall faster in my game", `The Earth pulls harder on a heavy thing, but a heavy thing is also harder to get moving. The two cancel out. That's why <code>vy += g * dt</code> has no mass in it. A feather falls slowly because of the air. If you want that in your game, give the feather some drag.`],
["I set a new position for my hero, and the engine stops the hero at walls", `A new position skips the way: the hero is suddenly there, perhaps in the middle of a wall, and the engine can only push the two apart again. Set the velocity or push with a force instead. Then the engine does the moving, and a wall can stop the hero on the way.`],
["Round things are harder to test than boxes", `Two balls are the easiest case of all: one distance, compared with the sum of the two radii. A box is only easy while it stands straight. Once it's turned, you need a longer test that looks from several directions (the separating axis theorem).`],
["A physics engine shows what would really happen", `It shows something that looks right and is ready in a few milliseconds. Its crates never bend or break unless somebody programs that, and friction is one simple rule. For a bridge or a crash test, engineers use other programs, which can take hours.`]]});
