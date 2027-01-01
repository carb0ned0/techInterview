// ==== hw.binary ====
MORE({id:"hw.binary",
wk:{t:"A friend sends you a number with a torch",
h:`<p>Your friend at the window across the street tells you with a torch which bus to take. A long flash is a 1, a short flash is a 0, and the first flash is the leftmost digit. You see long, short, long, long, short, long: <code>101101</code>. Which bus is it?</p>
<p>You don't know how many flashes will come. So after <b>every</b> flash you want to know the number so far, in case it was the last one.</p>`,
steps:[
["1. The obvious way: a value for every place", `<p>Write down all the digits. Then write the place values above them, beginning on the right: 1, 2, 4, 8, 16, 32. Add up those that stand above a 1: 32 + 8 + 4 + 1 = 45.</p>
<p>The answer is right, but the method begins at the wrong end. The first flash is worth 32 only because five more came after it. When there were two flashes, it was worth 2. So with each new flash all the place values change, and you add up everything again: for 6 flashes you look at 1 + 2 + 3 + 4 + 5 + 6 = 21 digits, and for n flashes at about n²/2.</p>`],
["2. What does one more digit do?", `<p>Say you have seen <code>101</code>, which is 5. Now a 1 follows: <code>1011</code>. What happened to the old digits? Each of them moved one place to the left, where it is worth twice as much. So together they are now worth 10. The new digit stands at the right end, where a 1 is worth 1. That makes 10 + 1 = 11.</p>
<p>So you don't need the old digits any more. Carry along one number, <b>the value so far</b>. When a new digit comes, double the value and add the digit.</p>
<p>You do the same with ordinary numbers. Somebody says "four", then "five": 4 × 10 + 5 = 45.</p>`],
["3. Trace it", `<table class="trace"><tr><th>row so far</th><th>before</th><th>doubled</th><th>after</th></tr>
<tr><td>1</td><td>0</td><td>0</td><td>1</td></tr>
<tr><td>10</td><td>1</td><td>2</td><td>2</td></tr>
<tr><td>101</td><td>2</td><td>4</td><td>5</td></tr>
<tr><td>1011</td><td>5</td><td>10</td><td>11</td></tr>
<tr><td>10110</td><td>11</td><td>22</td><td>22</td></tr>
<tr><td>101101</td><td>22</td><td>44</td><td>45</td></tr></table>
<p>Each line is one flash. <b>Before</b> and <b>after</b> are the values before and after its digit is added. It's bus 45.</p>
<p>The last column holds the correct number after every flash, not only at the end. That is a good test for any loop of this kind: stop it somewhere in the middle, and ask whether the number is correct for what you have seen so far.</p>`],
["4. The code", `<pre><code class="py">def read_bits(bits):
    value = 0
    for b in bits:
        value = 2 * value + int(b)
    return value

read_bits("101101")  # -&gt; 45</code></pre>
<p>In other people's code you will also meet <code>value &lt;&lt; 1 | b</code>, where <code>b</code> is the number 0 or 1. It does the same. <code>&lt;&lt; 1</code> moves all bits one place to the left, which doubles the number, and <code>| b</code> puts the new bit into the free place.</p>`],
["5. One loop for every base", `<p>Only the 2 in this loop belongs to binary. In hex, a digit that moves one place to the left is worth 16 times as much, so you multiply by 16. In decimal you multiply by 10.</p>
<pre><code class="py">DIGITS = "0123456789abcdef"

def read(text, base):
    value = 0
    for ch in text.lower():
        digit = DIGITS.index(ch)
        if digit &gt;= base:
            raise ValueError(f"no digit {ch} in base {base}")
        value = base * value + digit
    return value

read("101101", 2), read("2D", 16), read("45", 10)  # -&gt; (45, 45, 45)</code></pre>
<p>That's one number, written in three ways. The last case happens when somebody types their age into a form. The program gets two characters, a 4 and a 5, and a loop like this one makes the number 45 from them.</p>`],
["6. Cost, and the cases to test", `<p>One step for each digit, and one number to remember: O(n) time and O(1) extra space, as long as the number fits into 64 bits. And n is small: 20 binary digits are enough for a million.</p>
<ul><li><b>Zeros at the front.</b> <code>000101</code> must give 5. It does, because twice 0 is still 0.</li>
<li><b>A digit that the base doesn't have.</b> For <code>"102"</code> the first version returns 6 and says nothing. The second version raises an error.</li>
<li><b>An empty text.</b> Both versions return 0, but Python's own <code>int("", 2)</code> raises a ValueError. Ask which one is wanted.</li></ul>
<p>In an interview, say first that <code>int(text, base)</code> does this job. Then write the loop: it shows that you know why it works.</p>`]]},
faq:[
["Why does a computer use only 0 and 1, and not ten digits?", `<p>With ten digits the rows would be shorter, but easier to misread. The voltage on a wire is never exact: heat and the wires next to it disturb it all the time. With two levels far apart, a small push does no harm, because low is still clearly low. Ten levels would lie close together, and the same push could turn a 6 into a 7. Some parts do use more levels. Many SSDs keep 8 or 16 of them in one memory cell, and they pay for it: writing is slower, and they need more extra bits to repair errors.</p>`],
["Where is it written what the bytes mean?", `<p>Usually in one of three places. In the program: the type of a variable decides how its bits are used. At the start of the file: a PNG picture begins with the byte <code>0x89</code> and then the letters PNG. Or next to the data: a web server sends a line such as <code>Content-Type: text/html; charset=utf-8</code>. A plain text file often has none of these. Then the program that opens it has to guess, or you have to tell it.</p>`],
["Why do I see <code>Ã©</code> where an <code>é</code> should be?", `<p>The text was written by one agreement and read by another. In UTF-8, é is two bytes: <code>C3 A9</code>. A program that expects one byte per character, as in the older Latin-1 encoding, shows them as two characters: Ã and ©. The bytes are still right, only the reading is wrong. So don't correct the letters by hand and save the file: that makes the damage real. Find the place where the text is read and name the encoding there: <code>open(path, encoding="utf-8")</code>.</p>`],
["I pay for 100 Mbit/s. Why do I download only 12 MB per second?", `<p>The two numbers have different units. The speed of a connection is given in <b>bits</b> per second, with a small b. Programs show the size of files in <b>bytes</b>, with a big B. A byte is 8 bits, so 100 Mbit/s is 12.5 MB/s at most, and some of that goes to the addresses and checks that travel with the data. When you estimate something in an interview, write the unit next to every number. A lost factor of 8 is a common mistake.</p>`],
["Is <code>00000101</code> the same number as <code>101</code>?", `<p>Yes, both are 5. Zeros at the front add nothing, just as 007 is 7. But a byte in memory always has eight bits, and a bit can't be empty: it is 0 or 1. So a 5 in one byte is <code>00000101</code>. Write the zeros when you show what is in memory, or when you compare two rows place by place. In Python, <code>format(5, "08b")</code> adds them for you.</p>`]],
myth:[
["16 bits hold twice as many values as 8 bits", `Each single bit doubles the number of values, and here eight bits are added. 8 bits hold 256 values, 16 bits hold 65,536. That's 256 times as many, not twice.`],
["With 8 bits you can count up to 256", `There are 256 different values, but the first of them is 0, so the largest is 255. If you count from 0, n bits reach 2ⁿ − 1. The same slip happens with lists: ten items end at position 9.`],
["<code>0x10</code> is the number ten", `<code>0x</code> says that the number is written in hex, and there the second place counts sixteens: <code>0x10</code> is 16. In binary, <code>0b10</code> is 2. A 1 followed by one 0 always means "the base, once".`],
["Hex makes data smaller", `Hex is only a shorter way to write bits for people. Saved as text it takes twice the space, because every byte becomes two characters: an id of 16 bytes turns into 32 characters. With millions of rows it pays to store the bytes themselves.`]]});
// ==== hw.numbers ====
MORE({id:"hw.numbers",
wk:{t:"Write 0.1 in binary, and see why it never ends",
h:`<p>Behind the point of a binary number, the places are worth 1/2, 1/4, 1/8, 1/16 and so on, each half of the one before. Write 0.1 in this way. How many digits do you need?</p>`,
steps:[
["1. The obvious way: try every piece", `<p>Does 1/2 fit into 0.1? No, so write 0. The same for 1/4 and 1/8. But 1/16 is 0.0625, and that fits: write 1, and 0.0375 is left. 1/32 is 0.03125 and fits too: write 1, and 0.00625 is left.</p>
<p>This works, but the numbers get longer with every step: 0.0625, 0.03125, 0.015625. And after ten digits you still don't know whether you are nearly done or will never be done.</p>`],
["2. Make the rest larger, not the pieces smaller", `<p>"Does 1/2 fit into the rest?" is the same question as "is <b>twice</b> the rest at least 1?" So double the rest and compare it with 1. After that, the next place is worth 1/2 again, and you can ask the same question once more.</p>
<p>Now count in tenths, and there are no decimals any more. 0.1 is 1 tenth, and a whole 1 is 10 tenths. In each step, double the tenths. If you have 10 or more, write 1 and take 10 away. If not, write 0.</p>
<p>So all you carry along is one small whole number: <b>the tenths that are left</b>. This is the long division you know from school, with "times 2" where you are used to "times 10".</p>`],
["3. Trace it", `<table class="trace"><tr><th>place</th><th>rest</th><th>doubled</th><th>digit</th><th>new rest</th></tr>
<tr><td>1/2</td><td>1</td><td>2</td><td>0</td><td>2</td></tr>
<tr><td>1/4</td><td>2</td><td>4</td><td>0</td><td>4</td></tr>
<tr><td>1/8</td><td>4</td><td>8</td><td>0</td><td>8</td></tr>
<tr><td>1/16</td><td>8</td><td>16</td><td>1</td><td>6</td></tr>
<tr><td>1/32</td><td>6</td><td>12</td><td>1</td><td>2</td></tr>
<tr><td>1/64</td><td>2</td><td>4</td><td>0</td><td>4</td></tr></table>
<p>Look at the last line. It starts with a rest of 2, just like the line for 1/4. From the same rest, the same digits must follow. So 0, 0, 1, 1 comes again and again: 0.1 is 0.0 0011 0011 0011 … without an end.</p>
<p>And you know now that such a search always finishes. A rest is a number from 0 to 9, so after ten steps at the latest one of them comes back, or the rest is 0 and the number ends.</p>`],
["4. The code: remember every rest", `<pre><code class="py">def in_binary(top, bottom):          # for top / bottom below 1
    digits, seen, rest = [], {}, top
    while rest and rest not in seen:
        seen[rest] = len(digits)     # where its digits begin
        rest *= 2
        digits.append(str(rest // bottom))
        rest %= bottom
    text = "".join(digits) or "0"
    if rest == 0:
        return "0." + text
    start = seen[rest]
    return f"0.{text[:start]}({text[start:]})"

in_binary(1, 10), in_binary(3, 8)  # -&gt; ('0.0(0011)', '0.011')</code></pre>
<p>The digits in brackets repeat for ever. 3/8 has an end, because its rest reaches 0. With <code>rest *= 10</code> the same code writes fractions in decimal, for example 1/6 as 0.1(6), and that is a popular interview task.</p>`],
["5. So what does the computer store?", `<p>A float64 has room for 53 digits, counted from the first 1. It cuts the row off there and rounds the last digit. <code>Decimal</code> shows you the number that is left:</p>
<pre><code class="py">from decimal import Decimal

str(Decimal(0.1))[:24]  # -&gt; '0.1000000000000000055511'</code></pre>
<p>That is 0.10000000000000000555…, a tiny bit too large. The number stored for 0.2 is too large as well. Add the two, and the sum is rounded once more. It lands on the float just above the one that stands for 0.3, and that is the famous 0.30000000000000004.</p>`],
["6. Which numbers fit exactly?", `<p>Shorten the fraction as far as you can. The rest reaches 0 only if the number at the bottom is then a power of 2: 1/2, 3/4, 5/8. Take the prices from 0.00 to 0.99. Only four of these hundred are exact as a float: 0.00, 0.25, 0.50 and 0.75. That's why money belongs in whole cents, or in a <code>Decimal</code>.</p>
<p><b>Cost:</b> no rest is used twice, so there are at most <code>bottom</code> steps, and as many entries in <code>seen</code>. <b>Test</b> a fraction that ends (1/2), one that repeats from the first digit (1/3 gives 0.(01)), one that repeats later (1/10), and 0. If the number can be 1 or more, take the whole part off first.</p>`]]},
faq:[
["Why does Python print <code>0.1</code> if the stored number is a bit different?", `<p>Python prints the shortest decimal number that leads back to the same float. For the float nearest to 0.1, the text "0.1" is enough to find it again, so you never see the difference. <code>0.1 + 0.2</code> ends on another float than 0.3, so there Python has to write more digits. To see what is really stored, use <code>Decimal(0.1)</code>.</p>`],
["Is <code>Decimal</code> exact, then?", `<p>For prices, yes. It counts in tenths and hundredths as you do, with up to 28 digits unless you change that. But a third never ends in decimal, so <code>Decimal(1) / 3</code> is rounded too. Two things to know: write <code>Decimal("0.1")</code> with quotes, because <code>Decimal(0.1)</code> makes the float first and copies its error. And Decimal is slower, so measurements, graphics and machine learning stay with floats.</p>`],
["How does the CPU know whether <code>11111111</code> is 255 or −1?", `<p>It doesn't. The bits are the same, and so is the adder. But to find the larger of two numbers, to divide, or to copy a number into more bits, the CPU has separate instructions for signed and for unsigned numbers. The compiler chooses by the type in your code. That's why it's dangerous to mix the two in C: if you compare −1 with an <code>unsigned int</code>, the −1 counts as the largest <code>unsigned int</code> there is.</p>`],
["Why does a long id get other last digits in the browser?", `<p>The normal number in JavaScript is a float64. It holds every whole number up to 2⁵³, which is about 9 × 10¹⁵. Above that there are gaps, so the id 9007199254740993 turns into 9007199254740992 when the page reads it as a number. Ids in a database often have 64 bits and can be about a thousand times larger. So send them as text, with quotes around them, and the browser leaves them alone.</p>`],
["How large should the tolerance be when I compare floats?", `<p><code>math.isclose(a, b)</code> allows a difference of one billionth of the larger number. That's fine for two results that should be the same. Close to 0 it doesn't help: a billionth of almost nothing is even less, so <code>math.isclose(1e-12, 0)</code> is False. Give it a fixed limit there: <code>abs_tol=1e-9</code>. To choose the limit, ask how exact the answer has to be. For lengths in metres, 0.001 may be enough.</p>`]],
myth:[
["With floats, nothing is ever exact", `Whole numbers up to 2⁵³ are exact, and so are halves, quarters and eighths: <code>0.5 + 0.25 == 0.75</code> is True. Errors begin when a number never ends in binary, or when a result needs more than 53 binary digits.`],
["A float64 holds every whole number that an int64 holds, because its range is larger", `Both have 64 bits, so both have the same number of patterns, 2⁶⁴. A float spreads them over a huge range and leaves gaps: above 2⁵³ it skips whole numbers. An int64 has no gaps, up to about 9.2 × 10¹⁸.`],
["<code>int(price * 100)</code> turns a price into cents", `<code>0.29 * 100</code> gives 28.999999999999996, and <code>int</code> cuts that down to 28. Of the 10,000 prices from 0.00 to 99.99, 573 lose a cent in this way. Use <code>round(price * 100)</code>, or better, never make a float: give the text "0.29" to <code>Decimal</code>.`],
["The first bit is just a minus sign", `In a float it is. But in a signed whole number of 8 bits, the first bit counts −128, and the other bits still add to it. So <code>10000101</code> isn't −5 but −128 + 5 = −123. And −5 is <code>11111011</code>.`]]});
// ==== hw.logic ====
MORE({id:"hw.logic",
wk:{t:"How can three gates remember that you pressed a button?",
h:`<p>In a bus you press the stop button, and a sign at the front lights up. You let go of the button, and the sign stays on until the doors open. So something in the bus <b>remembers</b> your press. Build it from gates.</p>
<p>The wire <code>press</code> is 1 while somebody holds the button down. The wire <code>door</code> is 1 while the doors are open. The sign is on while its own wire, <code>sign</code>, is 1.</p>`,
steps:[
["1. The obvious way: join the button to the sign", `<p>That is <code>sign = press</code>. You press, and the sign goes on. You let go, and it goes off again. A second later the driver looks up and sees nothing.</p>
<p>Every circuit that only looks at its inputs has this problem, even a big adder. Its output shows what the inputs are <b>now</b>. When the press is over, there is no trace of it left.</p>`],
["2. Let the sign keep itself on", `<p>At the moment you let go, one thing in the bus still shows that you pressed: the sign, because it's on. So use its own wire as a second input: <code>sign = press OR sign</code>. While you press, that is 1 OR 0, so 1. After you let go, it is 0 OR 1, still 1. The sign keeps itself on.</p>
<p>The output of the gate goes back to its input. This is called <b>feedback</b>, and it is how gates remember. But one thing is wrong: 0 OR 1 is 1 for ever. After the first press this sign can never go off again.</p>`],
["3. Add a way to forget", `<p>Put a gate into the loop that can cut it: <code>sign = press OR (sign AND NOT door)</code>.</p>
<p>While the doors are closed, <code>NOT door</code> is 1, so the AND lets the old value through and the loop holds. When the doors open, <code>NOT door</code> is 0. Now the AND gives 0, whatever the sign was, and the sign goes off. That makes three gates: a NOT, an AND and an OR.</p>`],
["4. Trace it", `<table class="trace"><tr><th>when</th><th>press</th><th>door</th><th>sign before</th><th>sign after</th></tr>
<tr><td>start</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>you press</td><td>1</td><td>0</td><td>0</td><td>1</td></tr>
<tr><td>you let go</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>doors open</td><td>0</td><td>1</td><td>1</td><td>0</td></tr>
<tr><td>doors close</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></table>
<p>Compare the lines "start" and "you let go". Both times the inputs are 0 and 0. But the first time the sign is off, and the second time it is on. A truth table with only <code>press</code> and <code>door</code> can't describe that. You also have to know what the sign was before. That's its <b>state</b>.</p>
<p>So here is the difference between the two kinds of logic. In combinational logic, the inputs alone decide. In sequential logic, the inputs and the state decide together.</p>`],
["5. The code", `<pre><code class="py">def bus_sign(moments):
    sign, shown = 0, []
    for press, door in moments:
        sign = press | (sign &amp; (1 - door))
        shown.append(sign)
    return shown

bus_sign([(0, 0), (1, 0), (0, 0), (0, 1), (0, 0)])  # -&gt; [0, 1, 1, 0, 0]</code></pre>
<p>In the program, the variable <code>sign</code> carries the old value to the next round. In the bus there is no variable. The sign's wire stays at 1 because the gates feed that 1 back to themselves again and again. The loop is the memory, and when the power goes off, the bit is gone.</p>`],
["6. From the bus to the CPU", `<p>Such a circuit is called a <b>latch</b>. In books you'll mostly see it drawn with two NOR or two NAND gates that feed each other. The idea is the same: one wire sets the bit, another one clears it.</p>
<p>A CPU has a wire with a new bit, <code>data</code>, and a wire that says "store it now", <code>store</code>. So put three more gates in front: <code>press = data AND store</code> and <code>door = (NOT data) AND store</code>. While <code>store</code> is 0, both are 0, and the latch holds what it has. When <code>store</code> is 1, it takes over <code>data</code>.</p>
<p>Two latches one behind the other, where one opens when the other closes, make a flip-flop. It takes over a bit only at the tick of the clock. And 64 flip-flops side by side are a register for a 64-bit number.</p>`],
["7. Cost, and the cases to test", `<p>A few gates for each bit are fine for registers, but too much for billions of bits. That's why main memory works in another way, with a tiny store of charge for each bit.</p>
<ul><li><b>Press and door are 1 at the same time.</b> Here the press wins, because 1 OR anything is 1. Is that what you want while the doors are open? Decide it before you build.</li>
<li><b>The power has just come on.</b> The loop can hold a 0 or a 1, and nobody knows which. So chips have a reset signal that puts every important register into a known state.</li>
<li><b>A very short press.</b> The 1 has to go once round the loop, through the OR and the AND, before the sign holds itself. A shorter press can get lost. For the same reason, data must stay still for a moment when a flip-flop takes it over.</li></ul>`]]},
faq:[
["Do gates work one after the other, like the lines of a program?", `<p>No, all of them work at the same time, all the time. When an input changes, the change runs through the circuit like a wave, and every gate needs a tiny moment to pass it on. Until the wave is through, some outputs can be wrong. That is what the clock is for: the registers take over the result only at the next tick, when everything has come to rest. So the slowest way through the gates decides how fast the clock can be.</p>`],
["Why do chips use NAND, when AND is easier to understand?", `<p>Because of the transistors. In CMOS, a gate that is built in one step normally turns the answer round. A NAND needs 4 transistors. An AND is a NAND with a NOT behind it, so it needs 6 and is a little slower. People still think in AND and OR. A program then translates their design into the gates that are cheap to build.</p>`],
["Is <code>&amp;</code> in Python the same as <code>and</code>?", `<p>No. <code>&amp;</code> works like a row of AND gates, one for each bit: <code>6 &amp; 3</code> is <code>110</code> and <code>011</code>, which gives <code>010</code>, so 2. <code>and</code> looks at whole values. If the first one counts as false, that is the answer, otherwise the second one is: <code>6 and 3</code> gives 3. And if the first one decides, Python doesn't even look at the second. That's why <code>a and a[0]</code> is safe for an empty list.</p>`],
["How many gates does it take to add two 64-bit numbers?", `<p>The simple adder has 5 gates for each bit: two XOR, two AND and one OR. For 64 bits that makes 320 gates. Fast adders need a few times as many, because they work out the carries ahead of time. On a chip with billions of transistors, that is almost nothing. A large part of those transistors is memory: the caches, which keep data close at hand.</p>`],
["I want to write software. What do I need this for?", `<p>You won't wire gates at work, but three things come back. Masks and flags in code are gates that work on many bits at once. State is the same problem in software: a function that only looks at its inputs is easy to test, and an object that remembers is harder. And interviewers like to ask how a computer adds. They want to see whether you can explain something from the bottom up.</p>`]],
myth:[
["OR means one or the other, but not both", `In daily life it often does: "tea or coffee?" In logic, OR is also 1 when both inputs are 1. If you mean "one of the two, but not both", the gate is XOR.`],
["A 0 on a wire means that nothing is connected", `A 0 is a signal too: the gate joins its output to ground, which means 0 volts. A wire that is joined to nothing has no fixed value. It picks up disturbances, and the next gate may read a 0 or a 1. That's why inputs that nobody uses are tied to one of the two.`],
["You can test every circuit by trying all inputs", `For 3 inputs that's 8 cases, and each further input doubles them. An adder for two 64-bit numbers has 2¹²⁸ cases. At a billion per second, that takes far longer than the universe has existed. So engineers test chosen cases. For the most important parts, such as adders, they also prove with mathematics that the circuit is right.`]]});
// ==== hw.transistor ====
MORE({id:"hw.transistor",
wk:{t:"Is a toilet free? A lamp worked by six transistors",
h:`<p>In a train, a lamp over the door shows whether a toilet is free. There are two of them, and each lock gives 1 while somebody is inside: <code>a</code> and <code>b</code>. The staff have a switch, <code>c</code>. It gives 1 when both toilets are closed for cleaning. So the lamp has to be off if <b>both</b> toilets are taken, or if the switch is on.</p>
<p>Build this from transistors. The output <code>out</code> is 1 while the lamp is on, and 0 while it is off. You can join it to two wires: the <b>supply</b>, which is a 1, and <b>ground</b>, which is a 0. And you have two kinds of switches: an nMOS transistor conducts when its input is 1, and a pMOS transistor when its input is 0.</p>`,
steps:[
["1. The obvious way: switches that turn the lamp off", `<p>To make <code>out</code> 0, join it to ground. That has to happen if <code>a</code> and <code>b</code> are both 1, or if <code>c</code> is 1. So put two nMOS transistors in a row, one for <code>a</code> and one for <code>b</code>. Current gets through only if both conduct. Put a third one for <code>c</code> beside them, as a second way to ground.</p>
<p>Now <code>out</code> is 0 whenever the lamp has to be off. But what if a toilet is free? Then there is no way to ground, and <code>out</code> is joined to nothing. That is not a 1. The wire keeps a bit of old charge and drifts, and nobody knows what the lamp will do.</p>
<p>You could join <code>out</code> to the supply through a resistor, a part that lets only a little current through. That pulls it up to 1. But whenever <code>out</code> is 0, current now runs through the resistor to ground, all the time. With millions of gates, a chip would get far too hot.</p>`],
["2. A second half for all the other cases", `<p>Better: use switches for the way to the supply too, and let them conduct exactly when the others don't. The lamp has to be on when <code>c</code> is 0 and at least one of <code>a</code> and <code>b</code> is 0. pMOS transistors conduct at 0, so they fit.</p>
<p>Put the ones for <code>a</code> and <code>b</code> side by side, because one of them is enough. Put the one for <code>c</code> in a row with this pair, because it is always needed.</p>
<p>Compare the halves. What stands in a row in one half stands side by side in the other. Most CMOS gates are built like this. To check one, ask two questions for every combination of inputs: <b>is there a way to ground, and is there a way to the supply?</b> Exactly one answer must be yes.</p>`],
["3. Trace it", `<table class="trace"><tr><th>a</th><th>b</th><th>c</th><th>to ground</th><th>to supply</th><th>out</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>no</td><td>yes</td><td>1</td></tr>
<tr><td>0</td><td>0</td><td>1</td><td>yes</td><td>no</td><td>0</td></tr>
<tr><td>0</td><td>1</td><td>0</td><td>no</td><td>yes</td><td>1</td></tr>
<tr><td>0</td><td>1</td><td>1</td><td>yes</td><td>no</td><td>0</td></tr>
<tr><td>1</td><td>0</td><td>0</td><td>no</td><td>yes</td><td>1</td></tr>
<tr><td>1</td><td>0</td><td>1</td><td>yes</td><td>no</td><td>0</td></tr>
<tr><td>1</td><td>1</td><td>0</td><td>yes</td><td>no</td><td>0</td></tr>
<tr><td>1</td><td>1</td><td>1</td><td>yes</td><td>no</td><td>0</td></tr></table>
<p>One taken toilet doesn't turn the lamp off. Two do, and so does the switch. And every line has exactly one yes. So <code>out</code> has a clear value for each input, and for none of them is there a way from the supply straight through to ground.</p>
<p>That's why this gate needs hardly any power while its inputs stand still. When <code>out</code> changes, its wire is charged or emptied once. This is the C·V² in the power formula.</p>`],
["4. The code", `<pre><code class="py">def lamp(a, b, c):
    ground = (a == 1 and b == 1) or c == 1    # nMOS
    supply = (a == 0 or b == 0) and c == 0    # pMOS
    assert ground != supply
    return 1 if supply else 0

[lamp(0, 0, 0), lamp(1, 0, 0), lamp(1, 1, 0)]  # -&gt; [1, 1, 0]</code></pre>
<p>"In a row" has turned into <code>and</code>, "side by side" into <code>or</code>. The <code>assert</code> asks the two questions from step 2.</p>`],
["5. The test that every gate must pass", `<p>Suppose you put the pMOS transistor for <code>c</code> side by side with the other two. It looks right at first: with three zeros, <code>out</code> is 1. So try all eight cases, and look for those where both halves give the same answer.</p>
<pre><code class="py">from itertools import product

def ground(a, b, c):
    return (a == 1 and b == 1) or c == 1

def wrong_supply(a, b, c):
    return a == 0 or b == 0 or c == 0

cases = list(product((0, 1), repeat=3))
bad = [x for x in cases if ground(*x) == wrong_supply(*x)]
bad  # -&gt; [(0, 0, 1), (0, 1, 1), (1, 0, 1), (1, 1, 0)]</code></pre>
<p>In four of eight cases both halves conduct. That is a short circuit: current runs from the supply straight to ground, the gate gets hot, and <code>out</code> is neither a clear 0 nor a clear 1. The other mistake, where neither half conducts, gives you the loose wire from step 1.</p>`],
["6. Cost: why not build it from ready-made gates?", `<p>You can. An AND for the two locks takes 6 transistors, and a NOR behind it takes 4. That makes 10, and the signal has to pass several gates. Built in one piece it takes 6: one nMOS and one pMOS for each input. So chip makers keep a library of many such small circuits, and a program picks the ones that fit.</p>
<p>Why not one huge gate with twenty inputs, then? Every transistor resists the current a little, and in a row these resistances add up. A long row is slow. So there are seldom more than three or four in a row, and a bigger rule is split into several gates.</p>`]]},
faq:[
["Is the gate of a transistor the same as a logic gate?", `<p>No, two things share one name. The gate of a transistor is its input: the voltage there decides whether current can flow. A logic gate is a small circuit made of several transistors, 2 for a NOT and 4 for a NAND. In "gate-all-around" the word means the part of a transistor. In "a gate delay" or "a million gates" it means logic gates.</p>`],
["Does my phone save energy if its chip runs at half speed?", `<p>For the same work, only if the voltage goes down too. At half the clock, the flips need half the power, but for twice the time. So together they cost the same energy as before, and the leakage runs for longer. The gain comes from the voltage: a slower clock can do with less of it, and the energy of each flip grows with the voltage squared. With 0.7 V in place of 1 V, a flip costs about half, because 0.7² is 0.49. So chips lower both together.</p>`],
["Why not cool the chip better and run it at 10 GHz?", `<p>Better cooling helps a little, but power rises much faster than the clock, because a faster clock also needs more voltage. And there is a second limit. Within one tick, a signal has to get through a chain of gates and along the wires between them. At 10 GHz a tick lasts 0.1 nanoseconds. Even light travels only 3 cm in that time, and signals on a chip are much slower.</p>`],
["In physics a transistor is an amplifier. Is that something else?", `<p>It is the same part, used in another way. Between fully off and fully on there is a range where a small change at the gate makes a large change in the current. Radios and audio amplifiers work in this range. Digital circuits want only a clear off or a clear on, and pass through the middle as fast as they can. But the steep range helps them too. It makes a gate jump from one side to the other, so a small disturbance at the input doesn't show at the output.</p>`],
["Why does current leak through a transistor that is off?", `<p>An off transistor isn't a cut wire. It is a barrier, and a very short one, so a few charges always get across. Designers have a choice here. A transistor that turns on at a low voltage is fast, but it leaks more. So they use the fast kind mainly where every picosecond counts, and the tight kind elsewhere. A block that has nothing to do can also be cut off from the supply.</p>`]],
myth:[
["Something tiny moves back and forth inside a transistor", `Only electric charge moves. The voltage at the gate draws charges into a thin layer of silicon, and then this layer conducts. No contacts have to touch, so a transistor can switch billions of times per second, for years.`],
["After many gates in a row the signal gets weak", `Each gate joins its output to the supply or to ground again. So a slightly weak 1 goes in, and a full 0 or 1 comes out. That's why thousands of gates can follow each other without an error.`],
["One transistor stores one bit", `An ordinary one remembers nothing. In a cache, a bit usually takes 6 transistors, four of them in a loop that feeds itself. In main memory it takes one transistor and a tiny capacitor that holds the charge. Only special transistors, such as those in an SSD or a memory card, can hold charge themselves.`],
["Twice as many transistors make a program twice as fast", `A single program can use the extra ones only in part, for example as a larger cache. A second core helps only if the work can be split. So the number of transistors has grown far more than the speed of a single program.`]]});
// ==== hw.cpu ====
MORE({id:"hw.cpu",
wk:{t:"How does the CPU find its way back from a function?",
h:`<p>This program takes the number 3, multiplies it by four and prints the result. "Times four" is a function. It uses another function, "double", twice. The CPU has one register for numbers, <code>a</code>.</p>
<table class="trace"><tr><th>line</th><th>instruction</th><th>meaning</th></tr>
<tr><td>0</td><td>LOAD 3</td><td>put 3 into a</td></tr>
<tr><td>1</td><td>CALL 4</td><td>do "times four"</td></tr>
<tr><td>2</td><td>PRINT</td><td>print a</td></tr>
<tr><td>3</td><td>HALT</td><td>stop</td></tr>
<tr><td>4</td><td>CALL 7</td><td>"times four": double</td></tr>
<tr><td>5</td><td>CALL 7</td><td>double again</td></tr>
<tr><td>6</td><td>RET</td><td>go back</td></tr>
<tr><td>7</td><td>DOUBLE</td><td>"double": a = 2 · a</td></tr>
<tr><td>8</td><td>RET</td><td>go back</td></tr></table>
<p>Line 8 runs twice. The first time, the program must go on at line 5, the second time at line 6. How does the CPU know?</p>`,
steps:[
["1. The obvious way: jump there and jump back", `<p>A call is a jump. The CPU writes 7 into the program counter, and the next fetch takes line 7. So why not make line 8 a jump too: "go to line 5"?</p>
<p>The first time that is right. Then line 5 calls "double" again, and line 8 says once more: go to line 5. It should be line 6 now. The program never ends, and <code>a</code> grows for ever: 6, 12, 24, 48.</p>
<p>The way back depends on where the call came from. So it can't be written into the function. It has to be written down at the moment of the call.</p>`],
["2. What to carry along: the way back", `<p>At the call, the CPU knows where to go on. The program counter moves on right after the fetch, so it already points to the line after the call. <b>CALL does two things:</b> it puts this number away, and then it writes the function's line into the program counter. <b>RET</b> takes the number and writes it back.</p>
<p>Is one place enough for that number? Line 1 calls "times four", and the way back is 2. Before the 2 is used, line 4 calls "double", and the way back is 5. In a single place the 5 would wipe out the 2, and the program would never get back to line 2.</p>
<p>So use a pile. Every call puts a number on top, and every return takes the top one off. The function that was called last ends first, so the right number is on top each time. This pile is the <b>stack</b>.</p>`],
["3. Trace it", `<table class="trace"><tr><th>line</th><th>instruction</th><th>a</th><th>stack after</th></tr>
<tr><td>0</td><td>LOAD 3</td><td>3</td><td>empty</td></tr>
<tr><td>1</td><td>CALL 4</td><td>3</td><td>2</td></tr>
<tr><td>4</td><td>CALL 7</td><td>3</td><td>2 5</td></tr>
<tr><td>7</td><td>DOUBLE</td><td>6</td><td>2 5</td></tr>
<tr><td>8</td><td>RET</td><td>6</td><td>2</td></tr>
<tr><td>5</td><td>CALL 7</td><td>6</td><td>2 6</td></tr>
<tr><td>7</td><td>DOUBLE</td><td>12</td><td>2 6</td></tr>
<tr><td>8</td><td>RET</td><td>12</td><td>2</td></tr>
<tr><td>6</td><td>RET</td><td>12</td><td>empty</td></tr>
<tr><td>2</td><td>PRINT</td><td>12</td><td>empty</td></tr>
<tr><td>3</td><td>HALT</td><td>12</td><td>empty</td></tr></table>
<p>The newest number is on the right. Look at the two lines with an 8, and each time at the stack in the line above. It is the same instruction, but first it finds a 5 on top, and later a 6. So it goes to two different places. And below them the 2 waits for its turn.</p>`],
["4. The code", `<pre><code class="py">def run(program):
    pc, a, stack, shown = 0, 0, [], []
    while True:
        op, *arg = program[pc]   # fetch and decode
        pc += 1                  # the line after this one
        if op == "LOAD":
            a = arg[0]
        elif op == "DOUBLE":
            a *= 2
        elif op == "CALL":
            stack.append(pc)     # put the way back on top
            pc = arg[0]
        elif op == "RET":
            pc = stack.pop()     # take it off again
        elif op == "PRINT":
            shown.append(a)
        else:                    # HALT
            return shown

program = [("LOAD", 3), ("CALL", 4), ("PRINT",), ("HALT",),
           ("CALL", 7), ("CALL", 7), ("RET",),
           ("DOUBLE",), ("RET",)]
run(program)  # -&gt; [12]</code></pre>
<p>A loop, a call and a return are all the same thing for the CPU: a new number in <code>pc</code>. What differs is where it comes from. Here the call finds it in the instruction, and a loop would too. The return finds it on the stack.</p>`],
["5. Cost", `<p>A call costs a few ticks: put a number away, jump, and later fetch the number and jump back. For a function that only doubles a number, that can be more than the work itself. So compilers often copy a tiny function to the place where it is called. This is called inlining.</p>
<p>In a real CPU the stack lies in normal memory, and a register, the stack pointer, says where its top is. ARM chips save a trip: the call puts the way back into a register first. Only a function that calls another one has to move it to the stack, for the reason you saw in step 2.</p>`],
["6. The cases to test", `<ul><li><b>A function that calls itself and never stops.</b> Every call puts a number on the stack, and none comes off. When the space for the stack is used up, the program crashes. That is a stack overflow. Python stops earlier, with a <code>RecursionError</code> after about 1,000 calls, unless you raise the limit.</li>
<li><b>RET with an empty stack.</b> This code raises an IndexError. A real CPU takes whatever number lies there and jumps to it.</li>
<li><b>Somebody changes a number on the stack.</b> The CPU goes wherever it says. A classic attack does just that: it sends an input that is longer than the space kept for it on the stack, and the rest overwrites the way back. So compilers can put a test value in between and check it before the return, and many newer CPUs can keep a protected second copy.</li></ul>
<p>An interviewer who asks "what happens when a function is called?" wants to hear this: the way back goes on the stack, the program counter gets a new address, and at the end the old one comes back. If they ask for more: in a language such as C, the function's own variables lie in registers or on the same stack, so they are gone after the return.</p>`]]},
faq:[
["I write Python. Where do the instructions for the CPU come from?", `<p>From another program. In C or Rust, a compiler turns your text into CPU instructions before the program starts. The usual Python works in another way. It is a program made of CPU instructions itself: the interpreter. It turns your code into small steps, called bytecode, and carries them out one by one. In this way a plain <code>x + y</code> can cost more than a hundred instructions. In C it is often a single one. That's why a long loop is slow in Python, and why NumPy, which runs ready compiled code, is fast.</p>`],
["Does twice the clock speed mean half the time?", `<p>Only for the work inside the CPU. The memory doesn't get any faster. Say a value from RAM takes 80 nanoseconds. At 3 GHz the core waits 240 ticks for it, and at 6 GHz it waits 480. So if a program calculates for 1 second and waits for memory for 1 second, twice the clock brings it from 2 seconds to 1.5, not to 1.</p>`],
["What does the CPU do when no program is running?", `<p>It sleeps, often for a tiny moment only. When no program has work, the operating system gives the core an instruction that stops it, for example <code>HLT</code> on x86. The next key press, network packet or timer wakes it up. The "System Idle Process" with 99% on Windows isn't a busy program. It shows how much of the time the CPU had nothing to do.</p>`],
["How can one core run a browser, music and a chat at the same time?", `<p>They take turns, so quickly that you don't notice. A timer interrupts the running program many times per second. Then the operating system can write down all its registers, with the program counter among them, and load those of another program. That one goes on exactly where it had stopped. Such a change is called a context switch. It costs a little time. And at first the caches still hold the data of the other program, so the start is slow.</p>`],
["What do 32 and 64 bits mean for a CPU?", `<p>The width of its registers, so how large a number it can handle in one step. It matters most for addresses. With 32-bit addresses a program can reach 2³² bytes, which is 4 GiB, and no more. With 64 bits that limit is far away. It doesn't make everything twice as fast. Small numbers gain nothing, and a stored address usually takes twice the space.</p>`]],
myth:[
["<code>x = x + 1</code> is a single step for the CPU", `If x lies in memory, it is three: load x into a register, add 1, store it back. Some CPUs can pack them into one instruction, but they are still three steps. If two threads do this at the same moment, both may load the same old value, and one of the additions is lost. So shared counters need a lock or an atomic instruction.`],
["Every instruction takes one tick", `The result of an addition is usually ready after one. But a division often takes ten or more, and a value that has to come from RAM can take hundreds. On the other hand, a modern core works on many instructions at once. So the average can be less than one tick for each.`],
["The CPU calculates with the numbers in RAM", `It calculates in its registers. A value from RAM has to be loaded first, and the result has to be stored again. A core has only a few dozen registers that a program can name, so compilers work hard to keep the most used values there.`]]});
// ==== hw.chips ====
MORE({id:"hw.chips",
wk:{t:"100 specks of dust fall on 100 chips. How many stay clean?",
h:`<p>A wafer carries 100 chips of the same size. Before a chip gets its package, it is called a die. While the dies are made, 100 specks of dust land on them, each in a random place. One speck is enough to ruin a die. How many dies still work at the end?</p>`,
steps:[
["1. The obvious answer: none", `<p>100 specks and 100 dies make one speck for each, so all are ruined. That would be right if every speck looked for a die of its own. But dust doesn't look. Some dies are hit twice or three times, and then others are not hit at all.</p>
<p>You could write a program that throws the specks and counts. It says 34 clean dies, the next time 32, then 37. So the answer isn't 0. But you don't see why, and for another size of die you have to throw everything again.</p>`],
["2. What to carry along: the chance of one die", `<p>Don't watch the dust. Watch <b>one die</b>. A speck can land on any of the 100 dies, so it misses yours in 99 of 100 cases. That's a chance of 0.99.</p>
<p>The second speck misses it with the same chance. To stay clean, your die needs luck both times, so multiply: 0.99 × 0.99 = 0.9801. The third speck multiplies once more by 0.99, and so on.</p>
<p>So carry along one number: the chance that your die is still clean. All the dies are in the same position. If each has a chance of 0.9, then about 90 of the 100 are clean.</p>`],
["3. Trace it", `<table class="trace"><tr><th>specks so far</th><th>chance still clean</th><th>clean dies</th></tr>
<tr><td>0</td><td>1.000</td><td>100.0</td></tr>
<tr><td>1</td><td>0.990</td><td>99.0</td></tr>
<tr><td>2</td><td>0.980</td><td>98.0</td></tr>
<tr><td>10</td><td>0.904</td><td>90.4</td></tr>
<tr><td>50</td><td>0.605</td><td>60.5</td></tr>
<tr><td>100</td><td>0.366</td><td>36.6</td></tr>
<tr><td>200</td><td>0.134</td><td>13.4</td></tr></table>
<p>So about 37 dies survive. The first specks nearly always ruin a fresh die. The later ones often hit a die that is ruined already, and do no more harm. In the end about 37 dies are clean, 37 were hit once, and 26 more than once.</p>
<p>These are averages. On a single wafer it can be 33 or 40.</p>`],
["4. The same dust, but other sizes", `<p>Now the question that decides the price. The wafer costs 17,000 dollars and catches 100 specks again, but this time it is cut into smaller or larger dies. With 400 dies, one speck misses yours in 399 of 400 cases, and with 50 dies in 49 of 50. The costs are calculated with the exact numbers, not with the rounded ones that you see.</p>
<table class="trace"><tr><th>dies</th><th>all 100 miss</th><th>good dies</th><th>cost of a good one</th></tr>
<tr><td>400</td><td>0.779</td><td>311.4</td><td>$55</td></tr>
<tr><td>200</td><td>0.606</td><td>121.2</td><td>$140</td></tr>
<tr><td>100</td><td>0.366</td><td>36.6</td><td>$464</td></tr>
<tr><td>50</td><td>0.133</td><td>6.6</td><td>$2,564</td></tr></table>
<p>With every line down, the dies are twice as large. Look at 200 and 100: the chance goes from 0.606 to 0.366, and that is almost exactly 0.606 × 0.606. There is a simple reason: a die of twice the size is two halves, and both must be clean. <b>Twice the area squares the chance.</b></p>`],
["5. The code", `<pre><code class="py">def good_dies(dies, specks):
    clean = 1.0
    for _ in range(specks):
        clean *= 1 - 1 / dies     # this speck missed it
    return dies * clean

[round(good_dies(n, 100)) for n in (400, 200, 100)]  # -&gt; [311, 121, 37]</code></pre>
<p>The loop is the same as <code>(1 - 1 / dies) ** specks</code>. And the formula in this lesson, e<sup>−D·A</sup>, says nearly the same in a shorter way. D·A is the number of specks that a die gets on average. With 100 dies that is 1, and e<sup>−1</sup> is 0.368. The more dies there are, the better it fits.</p>`],
["6. Make one large chip from two halves", `<p>A good die with twice the area costs more than three times as much: 464 dollars and not 140. So build the large chip from two halves, as <b>chiplets</b>. Two good halves cost 280 dollars. Joining them costs money too, but up to about 184 dollars it is worth it.</p>
<p>Where does the gain come from? Not from less dust. That both halves of one chip are clean is as rare as before: 0.606 × 0.606. It comes from the <b>test before the joining</b>. A speck now ruins only one half. The bad half is thrown away, and the good one gets another good partner. If you join first and test later, you have gained nothing.</p>`],
["7. Cases to test, and what is left out", `<ul><li><b>The two ends.</b> Without dust, all dies must be good. With one die on the whole wafer and one speck, the answer must be 0. The code gets both right.</li>
<li><b>Dust comes in groups.</b> A scratch or a dirty tool hits the same few dies again and again, and the others are spared. So for large dies the real result is often better than this one.</li>
<li><b>Not every hit is the end.</b> A broken row in a cache can be replaced by a spare one, and a die with a dead core can be sold as a cheaper model.</li>
<li><b>The edge.</b> The wafer is round and the dies are not, so some of it is always wasted, and with large dies more of it. That makes them more expensive still.</li></ul>`]]},
faq:[
["Why are wafers round when the dies are rectangles?", `<p>Because of the way the silicon is made. A small crystal is dipped into melted silicon and slowly pulled up again while it turns. So it grows into a long, round bar, and this bar is sawn into thin discs. The round shape also helps later: the light-sensitive liquid is poured onto the middle, and the disc spins until it is spread evenly. To cut the disc square first would only waste good silicon.</p>`],
["Why silicon, and not some other material?", `<p>Pure silicon hardly conducts. Add a tiny share of foreign atoms, and it does. That is called doping, and it lets you decide place by place where current can flow. Silicon also forms a thin layer of oxide when you heat it in oxygen, and that is a very good insulator. And it is cheap: it is made from quartz, the main part of most sand. Other materials are better for some jobs, for example gallium nitride in small, fast chargers.</p>`],
["Why does a wafer need about three months if the machines are so fast?", `<p>Because it goes through hundreds of steps, one after the other, and often waits until a machine is free. But thousands of wafers are on their way at the same time, so finished ones come out every day. This is the difference between latency and throughput: a factory can deliver a lot each day, and a new order still takes three months. It is also why a shortage of chips can't be ended in a few weeks.</p>`],
["How do you test a chip with billions of transistors?", `<p>The chip helps. Designers add wiring that can link its flip-flops into long chains. A machine touches the contacts of a die with fine needles, pushes a pattern of bits into the chains, gives a tick of the clock, and reads what comes out. Memories often have a small circuit that tests them from inside. In this way most faults are found, die by die, before anybody pays for a package.</p>`],
["How did they draw such fine lines before EUV?", `<p>With light that has a wavelength of 193 nm, much more than the width of the lines. It is like writing tiny letters with a thick pen. Two tricks helped most. A film of water between lens and wafer makes the picture sharper. And a layer is printed in several rounds: first every second line, then the lines in between. Every round costs time and has to fit exactly on the one before. EUV light has only 13.5 nm, so it needs fewer rounds.</p>`]],
myth:[
["A good factory makes wafers without any defects", `Even the best one has some on almost every wafer. With 0.1 defects per cm², as in this lesson's example, a wafer of 300 mm has about 70. So designers plan for them, with small dies, spare rows in memories, and cheaper models for dies with a dead core.`],
["A bug in a chip is fixed with an update, as in an app", `Once a chip is sold, nobody can change its wires. Sometimes a driver or the chip's microcode can work around the bug. If not, the chip needs new masks and new wafers. That can cost millions, and it takes months. So checking a design often takes longer than drawing it.`],
["The newest process is the best one for every chip", `For the main chip of a phone or for an AI chip, it often is. But a chip in a washing machine or a car door gains almost nothing from it. An older process is far cheaper, and it copes better with high voltages. By number, most chips are still made in older processes.`],
["Chips are expensive because silicon is expensive", `The bare disc is only a small part of the price. You pay for the machines, for hundreds of steps, for the dies that end up as waste, and for years of design work that all sold chips have to share.`]]});
// ==== hw.cache ====
MORE({id:"hw.cache",
wk:{t:"The same eight numbers, with four trips to memory or with one",
h:`<p>A game has 8 players, numbered 0 to 7. For each player it stores four numbers of 8 bytes: an id, the place on the map (x and y), and the points. Now you want the highest score, so you have to look at all the points once. A cache line has 64 bytes, and the cache is empty. How often does the processor have to go to main memory?</p>`,
steps:[
["1. The obvious way: one record for each player", `<p>The four numbers of a player belong together, so you store them together: 32 bytes for player 0, then 32 bytes for player 1, and so on. To find the highest score, you walk through the records and look at the points in each one. 8 players, 8 looks: O(n). You can't do it with fewer.</p>
<p>That's true for the looks, but nobody has counted the trips to memory yet. One line brings 64 bytes, and that's two records. You need only 8 bytes of each record. The other 24 bytes come along, and nobody looks at them. It's like buying mixed bags of sweets when you only eat the red ones.</p>`],
["2. What to carry along: the number of the line", `<p>Between main memory and the cache, data only travels in whole lines. So ask for every address: <b>in which line is it?</b> That's <code>address // 64</code>: divide by 64 and round down. Remember the line numbers that you have seen. A new number means a trip to main memory, a <b>cache miss</b>. A number that you know is a <b>hit</b>. It costs almost nothing, because that line is in the cache already.</p>
<p>Now try a second way to store the same data. Don't keep each player together. Keep each <b>kind of number</b> together: one list with all the ids, then one with all the x, one with all the y, and one with all the points.</p>`],
["3. Trace it", `<p>The data starts at byte 0. In the records, the points of player 2 are at 2 × 32 + 24 = 88. In the lists, three other lists of 64 bytes come first, so the points start at byte 192.</p>
<table class="trace"><tr><th>player</th><th>records: byte</th><th>line</th><th>lists: byte</th><th>line</th></tr>
<tr><td>0</td><td>24</td><td><b>0, new</b></td><td>192</td><td><b>3, new</b></td></tr><tr><td>1</td><td>56</td><td>0</td><td>200</td><td>3</td></tr>
<tr><td>2</td><td>88</td><td><b>1, new</b></td><td>208</td><td>3</td></tr><tr><td>3</td><td>120</td><td>1</td><td>216</td><td>3</td></tr>
<tr><td>4</td><td>152</td><td><b>2, new</b></td><td>224</td><td>3</td></tr><tr><td>5</td><td>184</td><td>2</td><td>232</td><td>3</td></tr>
<tr><td>6</td><td>216</td><td><b>3, new</b></td><td>240</td><td>3</td></tr><tr><td>7</td><td>248</td><td>3</td><td>248</td><td>3</td></tr></table>
<p>The records cost 4 trips, the lists only 1. Both times you looked at the same 8 numbers, in the same order.</p>`],
["4. The code", `<pre><code class="py">LINE = 64

def trips(addresses):
    return len({a // LINE for a in addresses})

def in_records(n):      # id x y points | id x y points | ...
    return [i * 32 + 24 for i in range(n)]

def in_lists(n):        # all ids | all x | all y | all points
    return [n * 24 + i * 8 for i in range(n)]

trips(in_records(8)), trips(in_lists(8))  # -&gt; (4, 1)</code></pre>
<p><code>trips</code> only counts how many different lines there are. That's right even for a tiny cache: you finish each line before you go on to the next, so no line is needed twice.</p>`],
["5. The same with a million players", `<p>Now it adds up: 500,000 trips with the records, 125,000 with the lists. The processor helps where it can. When you walk through memory in equal steps, it notices, and it fetches the next lines early. But all those bytes still have to travel: 32 MB instead of 8.</p>
<p>How much time does that cost? It depends on your loop. If it mostly waits for memory, the records take about 4 times as long. If it calculates a lot for each player, you hardly notice.</p>
<p>Real records are often bigger. When a record has 64 bytes or more, every look needs a line of its own. Then the lists need only an eighth of the trips.</p>`],
["6. When the records are better", `<p>Now ask for something else: everything about player 5.</p>
<table class="trace"><tr><th>number</th><th>records: byte</th><th>line</th><th>lists: byte</th><th>line</th></tr>
<tr><td>id</td><td>160</td><td><b>2, new</b></td><td>40</td><td><b>0, new</b></td></tr><tr><td>x</td><td>168</td><td>2</td><td>104</td><td><b>1, new</b></td></tr>
<tr><td>y</td><td>176</td><td>2</td><td>168</td><td><b>2, new</b></td></tr><tr><td>points</td><td>184</td><td>2</td><td>232</td><td><b>3, new</b></td></tr></table>
<p>This time the records win: 1 trip instead of 4. So neither way is always the best. Ask <b>"which data do I use together?"</b>, and store that side by side.</p>
<p>Databases have the same choice. Many keep each row together, which is good for "show me this order". For reports, such as the average price of all orders, there are column stores. They keep each column together.</p>`],
["7. Cost, names, and the cases to test", `<p>Both ways take O(n) steps and the same amount of memory. What changes is how many bytes have to travel for each player: 32 or 8. In an interview, use the names: <b>array of structures</b> for the records, <b>structure of arrays</b> for the lists.</p>
<p>In languages such as C, the data really lies in memory like this. A Python list is different: it holds only addresses, and the numbers themselves can lie anywhere. If you want them side by side in Python, take an array from NumPy.</p>
<p>Test it with a single player: 1 trip each way. Test a record that is as big as a line. And test data that doesn't start at the beginning of a line: then one record can lie in two lines.</p>`]]},
faq:[
["Is this the same cache as the one in my browser, or as Redis?", `<p>The idea is the same: keep a copy close by. But the cache of the processor is hardware. It stores lines of memory by their address, it fills itself, and the chip keeps the copies of all cores the same. A browser cache or Redis is software. It stores whole answers under a name, and somebody has to decide what goes in and how long it stays valid.</p>`],
["Can my program decide what stays in the cache?", `<p>Not directly. The processor decides that by itself, and normal code doesn't notice it. What you control is how your data is laid out, and in which order you touch it. That's usually enough: use neighbours together, use the same data again soon, and the right things are in the cache on their own. There are special instructions that fetch a line early, but few programs need them.</p>`],
["Does Big O say anything about the cache?", `<p>No. Big O counts steps and treats them all as equally long. But one step can take about 1 ns (a billionth of a second) when the data is in the first cache, or about 80 ns when it comes from main memory. So walking through an array and through a linked list are both O(n), and the array can still be many times faster. Compare the Big O first. If it's the same, ask which one touches memory in order.</p>`],
["When I change a value, does it go to main memory straight away?", `<p>Usually not. The processor changes the line in the cache and marks it as changed. Main memory gets it later, for example when the line has to make room. This is called <b>write-back</b>. It saves many trips when the same value changes again and again. The other way, <b>write-through</b>, passes on every change at once: simpler, but slower. With write-back, main memory can be out of date for a while. That's one reason why several cores need a protocol such as MESI.</p>`],
["Why are there several caches, and how big are they?", `<p>Small and fast go together: the bigger a memory is, the longer the way to the data. So a core first looks in its tiny, very quick L1 (tens of kilobytes), then in a bigger and slower L2. Most PC processors also have an L3 that several cores share, often with tens of megabytes. On Linux, <code>lscpu</code> shows your sizes. On Windows, look in the Task Manager under Performance, CPU. For L1 and L2, the number can be the sum of all cores. The caches are part of the processor, so buying more RAM doesn't change them.</p>`]],
myth:[
["97% or 99% hits: that's almost the same", `Look at the misses: 3 in 100 or 1 in 100, so three times as many trips. Say a hit takes 1 ns, and a miss costs 80 ns more. Then a read takes 1.8 ns on average with 99% hits, and 3.4 ns with 97%. That's nearly twice as long.`],
["Threads that only read the same data slow each other down", `Reading together is fine. Every core may keep its own copy of the line, and nobody has to wait for the others. It gets slow when one of them <i>writes</i> to that line, because then all the other copies become invalid.`],
["Two short loops over the same list cost as much as one long loop", `Only if the list fits into the cache. If it doesn't, the second loop has to fetch everything from main memory again. If you can, do both jobs in one loop. Or work in pieces: take as much as fits, do both jobs with it, then take the next piece.`],
["In Java, a <code>volatile</code> variable is read from main memory, past the cache", `The caches of all cores agree anyway: the hardware takes care of that. <code>volatile</code> means that no thread goes on using an old value from a register, and that the order with other reads and writes is kept. The read itself can still be answered by the cache.`]]});
// ==== hw.memory ====
MORE({id:"hw.memory",
wk:{t:"A million numbers: side by side, or each one leading to the next",
h:`<p>Two programs each read a million numbers of 8 bytes from main memory. None of these numbers is in a cache yet.</p>
<ul><li><b>Program A</b> reads an array. The numbers lie side by side.</li><li><b>Program B</b> follows a linked list. With each number comes the address of the next one, and that can be anywhere in memory.</li></ul>
<p>The memory in this example needs 80 ns until the first bytes arrive. (1 ns is a billionth of a second.) After that, it sends 50 GB a second. How long does each program wait for its data?</p>`,
steps:[
["1. The obvious way: divide by the speed on the box", `<p>A million numbers of 8 bytes are 8 MB. At 50 GB a second, that takes 0.16 ms. Both programs read a million numbers, so it should be 0.16 ms for both.</p>
<p>For A, that's right. For B, it's wrong by a factor of about 500. Memory can send 50 GB a second only when it knows what to send. B can't tell it yet: the address of number 2 comes together with number 1, and number 1 is still on its way.</p>`],
["2. What to carry along: the waits and the bytes", `<p>Two different things take time:</p>
<ul><li><b>Latency:</b> how long it takes until the first bytes arrive. You pay it each time you need an answer before you can ask the next question.</li><li><b>Bandwidth:</b> how many bytes a second follow after that. You pay it for every byte that travels.</li></ul>
<p>So count both: <b>time = waits × latency + bytes ÷ bandwidth</b>. A waits only once. After that the numbers come in a stream, because the processor sees the pattern and asks for the next lines early. B waits a million times. And each time a whole cache line of 64 bytes travels, although B needs only 16 of them: the number and the address.</p>`],
["3. Trace it", `<p>When does each program have its numbers? (1 ms is 1,000 µs, and 1 µs is 1,000 ns.)</p>
<table class="trace"><tr><th>number</th><th>A: array</th><th>B: linked list</th></tr>
<tr><td>1</td><td>80.2 ns</td><td>81.3 ns</td></tr><tr><td>2</td><td>80.3 ns</td><td>163 ns</td></tr><tr><td>3</td><td>80.5 ns</td><td>244 ns</td></tr>
<tr><td>1,000</td><td>240 ns</td><td>81.3 µs</td></tr><tr><td>1,000,000</td><td>160 µs</td><td>81.3 ms</td></tr></table>
<p>Look at the third number. B gets it after 244 ns, and at that moment A has already read a thousand. In the end, A needs 0.16 ms and B needs 81 ms. That's about 500 times as long, for just as many numbers.</p>`],
["4. The code", `<pre><code class="py">LATENCY = 80          # ns until the first bytes arrive
SPEED = 50            # 50 GB a second is 50 bytes a ns

def ns(waits, moved, latency=LATENCY, speed=SPEED):
    return waits * latency + moved / speed

n = 1_000_000
array = ns(waits=1, moved=n * 8)
linked = ns(waits=n, moved=n * 64)

round(array), round(linked)  # -&gt; (160080, 81280000)</code></pre>
<p>In <code>array</code>, nearly all the time goes to the bytes. In <code>linked</code>, nearly all of it goes to the waits. The two programs hit two different limits.</p>`],
["5. Which memory would help?", `<p>Say you may buy better memory. Which one do you take?</p>
<table class="trace"><tr><th>memory</th><th>A: array</th><th>B: linked list</th></tr>
<tr><td>as it is</td><td>0.16 ms</td><td>81.3 ms</td></tr><tr><td>twice the bandwidth</td><td>0.08 ms</td><td>80.6 ms</td></tr><tr><td>half the latency</td><td>0.16 ms</td><td>41.3 ms</td></tr></table>
<p>More bandwidth halves the time of A and does almost nothing for B. With less latency, it's the other way round. But you can hardly buy that. Over the years, memory has learned to send many times more bytes a second. The wait for the first byte has become only a little shorter. So B doesn't need other memory. It needs another layout.</p>`],
["6. What helps a program like B", `<ul><li><b>Put side by side what you use one after the other.</b> In an array, the next number is already on its way.</li>
<li><b>Get more out of every wait.</b> A binary tree with a million keys is about 20 steps deep, and each step can be a wait. If a node holds 100 keys side by side, 3 steps are enough. That's the idea of the B-trees in databases, where a step can even be a read from the drive.</li>
<li><b>Wait for several things at once.</b> Ten searches that don't need each other can all be on their way at the same time.</li></ul>
<p>Hash tables, trees and graphs are full of such chains: one address leads to the next. That's where to look first.</p>`],
["7. Cost, and the cases to test", `<p>Both programs take O(n) steps. What differs is how long one step waits. In an interview, say it like this: A is limited by bandwidth, B is limited by latency.</p>
<p>Test with much more data than fits into the cache. With 1,000 numbers, everything soon comes from the cache, and B looks far better than it is. And test the list after many inserts and deletes. In a list that was built in one go, the nodes often happen to lie side by side, and again B looks too good.</p>`]]},
faq:[
["People say \"memory\" for RAM and for storage. What's the difference?", `<p>RAM is where the work happens. It's quick, but it loses everything when the power goes off. Storage (an SSD or a hard disk) is much bigger and slower, and it keeps everything. When you start a program, it's copied from storage into RAM. When you save a file, it's copied back. If an advert says "16 GB and 512 GB", the small number is the RAM and the big one is the storage.</p>`],
["What happens when the RAM is full?", `<p>The operating system makes room. It takes data that nobody has used for a while and compresses it, or moves it to the drive (<b>swapping</b>). When a program needs that data again, it has to come back. From an SSD, that takes hundreds of times longer than a normal read. So the computer gets slow, but it keeps working. If even that isn't enough, programs crash, or the system stops one of them.</p>`],
["What do the numbers in DDR5-6400 CL32 mean?", `<p>DDR5 is the generation. 6400 stands for 6,400 million transfers a second. Each one carries 8 bytes, so one module sends up to 51.2 GB a second: the bandwidth. CL32 is a part of the latency: 32 ticks of the memory's clock until the data comes. This clock ticks half as often as the transfers come, 3,200 million times a second, so 32 ticks are 10 ns. Older DDR4-3200 with CL16 needs 10 ns too. A whole read takes about 80 ns: first the request passes all the caches, often a row has to be opened, and in the end the data travels to the core.</p>`],
["The processor shows 100% load. How can it be waiting for memory?", `<p>Because waiting counts as working. The operating system only sees that a program has the core. It doesn't see that the core stands still for 80 ns, again and again. Try this: run the program with half of the cores. If it takes just as long, the cores weren't the limit, and memory is the first suspect. On Linux, <code>perf stat</code> also shows the instructions per clock cycle. A modern core can do several. If you see far less than 1, it's probably waiting a lot.</p>`]],
myth:[
["More RAM always makes a computer faster", `Only if the RAM was full before, so that data had to go to the drive and back. If there was still room, every read takes just as long as before. One exception: a second module can open a second channel, and then more bytes arrive per second.`],
["Hardly any RAM is free, so I need to buy more", `The system fills spare RAM on purpose. It keeps files there that were read before, in case somebody needs them again. When a program needs the space, it gets it straight away. So look at how much is <i>available</i>, not at how much is free.`],
["A laptop that sleeps uses no power", `Its RAM does. The charge in the memory cells leaks away, so they have to be refreshed many times a second, also while the laptop sleeps. Otherwise your open programs would be gone. Hibernation is different: it writes the content of the RAM to the drive, and then the power can go off completely.`]]});
