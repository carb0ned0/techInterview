// ==== lld.tictactoe ====
MORE({id:"lld.tictactoe",
wk:{t:"Two threats at once, and still the wrong square",
h:`<p>You play O, and it's your turn. Every free square shows its number, counted from 0 at the top left:</p>
<pre>X  X  O
3  O  5
X  7  8</pre>
<p>Which square should you take? And how can a program find it?</p>`,
steps:[
["1. The obvious way: count the games you win", `<p>Only four squares are free. So a program can play every possible game to its end, and count how it turns out for you:</p>
<table class="trace"><tr><th>you play</th><th>games</th><th>won</th><th>drawn</th><th>lost</th></tr>
<tr><td>3</td><td>6</td><td>2</td><td>4</td><td>0</td></tr>
<tr><td>5</td><td>5</td><td>3</td><td>0</td><td>2</td></tr>
<tr><td>7</td><td>5</td><td>0</td><td>2</td><td>3</td></tr>
<tr><td>8</td><td>5</td><td>1</td><td>2</td><td>2</td></tr></table>
<p>Square 5 has the most wins. It even makes two threats at once: next, you could win on 3 or on 8. So you play 5. Then X plays 3, the left column is full, and you have lost.</p>`],
["2. What went wrong, and what to note instead", `<p>Counting treats all games alike, as if nobody chose between them. But X does choose, and looks for the answer that hurts you most. One bad answer is enough. So ask something else: <b>what do I get if X always finds the best answer?</b></p>
<p>Note one number for each position: 1 if you win, 0 for a draw, −1 if you lose. At the end of a game, the number is clear. Before that, it comes from the positions one move later. On your turn, take the largest of their numbers. On X's turn, take the smallest. Max for you, min for X: that's why it's called <b>minimax</b>.</p>`],
["3. One number, worked out by hand", `<p>Say you play 3, and X answers on 5. Now 7 and 8 are left. If you take 7, X gets 8. If you take 8, X gets 7. Nobody completes a line either way. So both choices are worth 0, and this position is worth 0 as well.</p>
<p>If X answers on 7 instead, you take 5 and have the whole middle row. That's a 1. And when X completes a line with the answer, it's −1 at once.</p>`],
["4. All the answers in one table", `<p>Do the same for each of your squares and each answer. A field is empty where you have taken the square yourself.</p>
<table class="trace"><tr><th>you play</th><th>X on 3</th><th>X on 5</th><th>X on 7</th><th>X on 8</th><th>worst</th></tr>
<tr><td>3</td><td></td><td>0</td><td>1</td><td>1</td><td>0</td></tr>
<tr><td>5</td><td>−1</td><td></td><td>1</td><td>1</td><td>−1</td></tr>
<tr><td>7</td><td>−1</td><td>0</td><td></td><td>0</td><td>−1</td></tr>
<tr><td>8</td><td>−1</td><td>0</td><td>1</td><td></td><td>−1</td></tr></table>
<p>X chooses the answer. So each square is only worth the smallest number in its row. From this last column, you take the largest: <b>square 3</b>. It blocks the left column and holds the draw.</p>
<p>You can save work, too. In the row for 5, the first number is −1 already. It can't get worse, so you needn't look at the rest. Alpha-beta pruning builds on this thought.</p>`],
["5. The code", `<pre><code class="py">LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]

def value(board, turn, me):
    for a, b, c in LINES:
        if board[a] == board[b] == board[c] != ".":
            return 1 if board[a] == me else -1
    if "." not in board:
        return 0
    results = after(board, turn, me).values()
    return max(results) if turn == me else min(results)

def after(board, turn, me):
    """What is each free square worth to me?"""
    other = "X" if turn == "O" else "O"
    worth = {}
    for i in range(9):
        if board[i] == ".":
            then = board[:i] + turn + board[i + 1:]
            worth[i] = value(then, other, me)
    return worth

after("XXO.O.X..", "O", "O")  # -&gt; {3: 0, 5: -1, 7: -1, 8: -1}</code></pre>
<p>The two functions call each other, one move deeper each time, until a line is complete or the board is full. The square to play is <code>max(worth, key=worth.get)</code>.</p>
<p>Here, <code>value</code> looks at all eight lines, not only at those through the last move. With nine squares, that's fine, and it keeps the code short.</p>`],
["6. What the number promises", `<p>The 0 of square 3 is a promise: whatever X does, you can get at least a draw. If X makes a mistake, you can only do better. Look at the first row: after an answer on 7 or 8, you win.</p>
<p>The count from step 1 promises nothing. It says how many games go well, but not who decides which of them you will see.</p>`],
["7. Cost, and the cases to test", `<p>From the empty board, this code looks at about 550,000 positions, and only 5,478 of them are different. So keep the results: <code>@cache</code> from <code>functools</code>, written above <code>value</code>, does that for you. On 4 × 4, that matters even more: there are up to 16! orders of play, more than 20 million million, but at most 3<sup>16</sup> boards, about 43 million. In bigger games, even the boards are too many. There, a program looks a few moves ahead and estimates the rest.</p>
<p>Test a win in one move, and a line that you must block. On the empty board, all nine squares are worth 0. Then let the program play against every possible opponent, as X and as O. With this code, that's only 782 games, and it must not lose a single one.</p>`]]},
faq:[
["My unbeatable player sees a win and doesn't take it. Is that a bug?", `<p>No, it has found another win that is just as sure. Take the board <code>XO..X.O..</code>, with X to move. Square 8 wins at once. But 3 is worth 1 as well: it threatens 5 and 8, and O can block only one of them. The program takes the first 1 that it finds, so it plays 3 and wins one move later. If you want quick wins, make them worth more, for example 10 minus the number of moves until then.</p>`],
["All nine first squares are worth 0. So does it matter where I start?", `<p>Against a perfect player, no. Against somebody who makes mistakes, it does. If you start in a corner, only one of the eight answers saves your opponent: the centre. If you start in the centre, four of them do. Minimax doesn't see that difference, because it expects the best answer anyway. If you want to set traps, count for each move how many of your opponent's answers lose. Use that to choose between moves that are worth the same.</p>`],
["What changes if three people play?", `<p>The trick with +1 and −1 works for two players only. With three, everybody gets their own counters, such as <code>rows[player][r]</code>. A move adds 1 to the counters of the one who moves, and when one of them reaches n, that player has won. It's still O(1) for each move, and only needs more memory. And the turn goes round a list of players, instead of jumping back and forth between two.</p>`],
["Who checks a move: the player, the board or the game?", `<p>Ask who knows the answer. The game knows whose turn it is, and whether it's over. The board knows whether a square exists and is free. The player only says where they want to go. Never rely on that being allowed: one day, a player may sit at another phone, and what comes over the network can be anything. So first the game asks its questions, then the board, and only then does something change.</p>`],
["Why is there a class WinStrategy? Isn't one method enough?", `<p>For a single game, a method in <code>Game</code> is enough. The class pays off when several games share the same frame. Tic-tac-toe and Connect Four both have a grid, turns and moves that can be refused. But each of them finds out in its own way if a move has won: one keeps counters, the other counts outward. Put that into an object of its own, and hand it to <code>Game</code> at the start. Then no <code>if</code> has to ask which game it is.</p>`]],
myth:[
["All squares are taken, so it's a draw", `The last mark can still complete a line. So look for a win first, and only then for a full board. That isn't rare: of all the ways to play tic-tac-toe, 127,872 fill the board, and in 81,792 of them, the ninth mark wins.`],
["Centre first, then the corners: with this rule, you never lose", `This trap beats it: X takes a corner, you take the centre, and X takes the opposite corner. If you take a corner now, X has to block you, and that very move makes two threats at once. You can only stop one. Here, a square in the middle of a side holds the draw.`],
["Four directions means up, down, left and right", `It means four lines: across, down and the two slopes. You walk along each of them both ways, and add both counts to the new piece. If you judge each side alone, you miss a piece that lands in the gap: in <code>XX_XX</code>, each side has only two, but together with the new one, it's five.`],
["The computer player gets better with every game", `Minimax learns nothing. It knows only the rules, and works out its answer from them. That's why it plays perfectly in its very first game, and never better after that. There are programs that learn from games, but they are built in another way.`]]});
// ==== lld.chess ====
MORE({id:"lld.chess",
wk:{t:"A pawn attacks a square that it can't go to",
h:`<p>White wants to <b>castle</b>: in one move, the king goes from e1 to g1, and the rook from h1 to f1. Neither of them has moved yet, and the squares in between are empty. One condition is left: the king must not be attacked where it stands, where it passes or where it lands.</p>
<pre>    a b c d e f g h
 3  . . . . . . . .
 2  r . . . p . . .
 1  . . . . K . . R</pre>
<p>Capital letters are White. Black has a rook on a2 and a pawn on e2. The black king is far away and left out. May White castle?</p>`,
steps:[
["1. The usual test says yes", `<p>For most moves, the rule of the lesson is enough: try the move, and look if your own king is attacked. Here, the king would stand on g1. Nobody attacks g1, so the answer is: allowed.</p>
<p>But this test only sees the end of the way. In between, the king passes f1, and f1 has to be safe as well.</p>`],
["2. Ask about f1 as well: still yes", `<p>So ask again, for f1: does a black piece have a move to it? The rook doesn't: from a2, it only reaches squares in row 2 and in column a. The pawn doesn't either: straight ahead stands the king. And a pawn steps diagonally only when there is something to take, but f1 is empty. So nobody can go to f1, and the program lets White castle.</p>
<p>That's wrong. If the king stood on f1, the pawn could take it. So the pawn <b>attacks</b> f1, even though it can't go there now.</p>`],
["3. Two questions that sound alike", `<p>"Where can you go?" and "what do you attack?" are two different questions. A pawn goes straight ahead, but it takes diagonally. So it gives different answers:</p>
<table class="trace"><tr><th>next square</th><th>go there?</th><th>attack it?</th></tr>
<tr><td>ahead, empty</td><td>yes</td><td>no</td></tr>
<tr><td>ahead, blocked</td><td>no</td><td>no</td></tr>
<tr><td>diagonal, empty</td><td>no</td><td>yes</td></tr>
<tr><td>diagonal, enemy</td><td>yes</td><td>yes</td></tr>
<tr><td>diagonal, own</td><td>no</td><td>yes</td></tr></table>
<p>The lesson's example asks <code>moves</code> if the king is attacked, and that works: where a king stands, there is something to take, so both answers are the same (row four). On an empty square like f1, they differ.</p>
<p>The last row is true for every kind of piece. You can't take your own piece, but you protect it. The rook on a2 does that for its pawn: if the white king took the pawn, the rook could take the king.</p>
<p>So each piece needs a second method, <code>attacks</code>. Every question about safety asks this one.</p>`],
["4. Trace the king's way", `<table class="trace"><tr><th>square</th><th>can go there</th><th>attacks it</th></tr>
<tr><td>e1</td><td>nobody</td><td>nobody</td></tr>
<tr><td>f1</td><td>nobody</td><td>pawn e2</td></tr>
<tr><td>g1</td><td>nobody</td><td>nobody</td></tr></table>
<p>The middle column finds nothing. The right column finds the pawn. So the answer is no: White may not castle now. The king is safe before the move and safe after it, but not on the way.</p>`],
["5. The code", `<pre><code class="py">class Piece:
    def __init__(self, colour):
        self.colour = colour
    def moves(self, board, r, c):
        return [s for s in self.attacks(board, r, c)
                if s not in board
                or board[s].colour != self.colour]

class King(Piece):
    pass    # nobody asks the white king here

class Rook(Piece):
    def attacks(self, board, r, c):
        for dr, dc in (0, 1), (0, -1), (1, 0), (-1, 0):
            y, x = r + dr, c + dc
            while 0 &lt;= y &lt; 8 and 0 &lt;= x &lt; 8:
                yield y, x
                if (y, x) in board:
                    break
                y, x = y + dr, x + dc

class Pawn(Piece):
    def attacks(self, board, r, c):
        r += 1 if self.colour == "B" else -1
        return [(r, c - 1), (r, c + 1)]
    def moves(self, board, r, c):
        out = [s for s in super().moves(board, r, c)
               if s in board]
        r += 1 if self.colour == "B" else -1
        if (r, c) not in board:
            out.append((r, c))
        return out

def attacked(board, square, by):
    return any(square in p.attacks(board, *at)
               for at, p in board.items() if p.colour == by)

def safe_to_castle(board):
    way = [(7, 4), (7, 5), (7, 6)]    # e1, f1, g1
    return not any(attacked(board, s, "B") for s in way)

board = {(7, 4): King("W"), (7, 7): Rook("W"),
         (6, 0): Rook("B"), (6, 4): Pawn("B")}
safe_to_castle(board)  # -&gt; False</code></pre>
<p>As in the lesson, rows and columns count from the top left, so e1 is <code>(7, 4)</code>. A pawn's double step and en passant are left out.</p>`],
["6. One rule for five kinds, one exception", `<p>For king, queen, rook, bishop and knight, the two answers are nearly the same. So <code>Piece</code> has one <code>moves</code> for all of them: the attacked squares, without those where a piece of the same colour stands. Only the pawn brings its own version. And <code>attacked</code> never asks what kind of piece it's talking to.</p>
<p>Castling itself belongs in the <code>Game</code>. Two pieces move at once, and the board alone doesn't show whether one of them has moved before.</p>`],
["7. Cost, and the cases to test", `<p>Black has 16 pieces at most, and none of them attacks more than 27 squares. So one test takes a few hundred small steps at most, whatever the board looks like.</p>
<p>Take the pawn off the board: allowed. Then put a black rook on f8, with nothing in between: not allowed. Put a white pawn on f2, in the way of that rook: allowed again. Put a black pawn on d2: not allowed, because the king is in check already.</p>`]]},
faq:[
["Can't I collect all attacked squares once, and forbid them to the king?", `<p>Nearly. But the king itself gets in the way. Say a black rook stands on a5, and your king on e5. The rook attacks every square up to e5, but not f5, because the king blocks the line. If the king steps back to f5, it's still on that line, and now nothing stands in between. So take the king off the board before you collect. And count squares with Black's own pieces too, or your king will take a piece that is protected.</p>`],
["Why doesn't a piece know where it stands?", `<p>It could, but then the place would be written down twice: on the board and in the piece. Every move, also every trial move, would have to change both. Forget one, and they contradict each other. With the place only on the board, that can't happen. And a piece that holds nothing but its colour never changes, so copies of the board can share it. The price: to find the king, you have to search, or note its square separately.</p>`],
["A pawn reaches the last row. How does a Pawn become a Queen?", `<p>It doesn't. The pawn leaves the board, and a new object takes its square: <code>board[to] = Queen("W")</code>. That works as long as everybody asks the board what stands there. The player may also choose a rook, a bishop or a knight, so the move has to carry the choice. For undo, it has to remember that there was a pawn. And test for check only after the exchange, because the new queen may attack the enemy king at once.</p>`],
["Is a picture of the board enough to save a game?", `<p>No. Two boards can look the same and still allow different moves. Whose turn is it? Has the king moved and come back? Then castling is gone for ever. Has a pawn just made its double step? Then an enemy pawn right next to it may take it en passant, but only with the very next move. That's why a FEN text has six parts: the board, the side to move, the castling rights, the en passant square, and two counters for the moves.</p>`],
["There are so many rules. How do I test that none of them is wrong?", `<p>Let the program count. From the start of a game, there are 20 ways to make the first move, 400 to make the first two, 8,902 for three and 197,281 for four. These numbers are well known. If your program gets another one, there's a mistake in a rule. Castling, en passant and promotion don't come up that early. For them, start from other positions, whose numbers are published as well. This kind of test is called "perft".</p>`]],
myth:[
["A pinned piece can't give check", `It can. It may not leave its line, but its squares are still attacked: a king that steps there could be taken first, and the game would be over. So the test for check asks what a piece attacks, not which moves are legal. With legal moves, it would also go round in circles, because "legal" asks for check again.`],
["The rook is attacked, so I can't castle", `When it comes to attacks, only the king counts. It must not stand on an attacked square, pass one or land on one. The rook may be attacked. On the queen's side, it may even pass an attacked square: b1, because the king never goes there. That square only has to be empty.`],
["I try moves on a copy, so nothing can happen to the real game", `<code>dict(board)</code> copies the squares, but not the pieces. Both boards then hold the same objects. If a trial move sets <code>king.has_moved = True</code>, the real king has moved as well, and can never castle again. So if you work with copies, keep such notes next to the board, and never change a piece.`],
["A draw by repetition needs the same moves three times in a row", `It needs the same position three times: the same player to move, and the same rights to castle or to take en passant. Between them, other moves may be played. So the game keeps a count for each position, in a dict whose key is the board, the turn and these rights.`]]});
// ==== lld.observer ====
MORE({id:"lld.observer",
wk:{t:"One coin, three clinks: who is still listening?",
h:`<p>In a small game you run through a level and pick up coins. For each coin, the number at the top of the screen goes up, and you hear a clink. The tenth coin brings a medal. You lose, and you start the level again. You lose once more, and start again. Now a single coin clinks three times. How do you build this game, and where do the extra clinks come from?</p>`,
steps:[
["1. The obvious way: the player calls them all", `<pre><code class="py">class Screen:
    def show(self, coins):
        print("coins:", coins)

class Speaker:
    def play(self, sound):
        print(sound)

class Player:
    def __init__(self):
        self.coins = 0
        self.screen = Screen()
        self.speaker = Speaker()

    def pick_up(self):
        self.coins += 1
        self.screen.show(self.coins)
        self.speaker.play("clink")

player = Player()
player.pick_up()
player.coins  # -&gt; 1</code></pre>
<p>It works. But why should a player know about loudspeakers? Next comes the medal. Then the phone should shake, and then there is a ranking on the internet. Each time you have to change <code>Player</code>, although nothing about picking up a coin is new. And you can't even test the counting without a screen and a loudspeaker.</p>`],
["2. Turn it round: say what has happened", `<p>The player should only say: "That was a coin, and now I have 3." Whoever wants to hear that leaves a function with the player. For each coin, the player calls all of them.</p>
<p>So the player has to carry only one thing along: <b>a list of functions</b>. It doesn't know what they do, and it never asks. With this list, the player is a <b>publisher</b>. The functions on it are the <b>observers</b>. People also call them subscribers or listeners.</p>`],
["3. The code", `<p>The list gets a small class of its own, <code>Event</code>. So a player can have several of them: one for coins, and later perhaps one for lost lives.</p>
<pre><code class="py">class Event:
    def __init__(self):
        self.listeners = []

    def subscribe(self, fn):
        self.listeners.append(fn)

    def publish(self, news):
        for fn in list(self.listeners):
            fn(news)

class Player:
    def __init__(self):
        self.coins = 0
        self.got_coin = Event()

    def pick_up(self):
        self.coins += 1
        self.got_coin.publish(self.coins)

seen = []
def show(coins):
    seen.append(f"coins: {coins}")
def clink(coins):
    seen.append("clink")
def medal(coins):
    if coins == 10:
        seen.append("medal!")

player = Player()
for fn in (show, clink, medal):
    player.got_coin.subscribe(fn)
for _ in range(10):
    player.pick_up()
seen[-3:]  # -&gt; ['coins: 10', 'clink', 'medal!']</code></pre>
<p>The medal is a new function and one more <code>subscribe</code>. Nobody had to open <code>Player</code>. And this program needs no screen and no loudspeaker: its listeners only write down what they hear.</p>`],
["4. The level starts again, and again", `<p>The number and the clink belong to the level. So each level signs up with the player when it starts: <code>subscribe(self.on_coin)</code>. The player object stays the same all the time, because it keeps your coins. Now play three tries, with one coin in each:</p>
<table class="trace"><tr><th>what happens</th><th>on the list</th><th>clinks</th></tr>
<tr><td>start</td><td>try 1</td><td>-</td></tr>
<tr><td>a coin</td><td>try 1</td><td>1</td></tr>
<tr><td>start</td><td>try 1, try 2</td><td>-</td></tr>
<tr><td>a coin</td><td>try 1, try 2</td><td>2</td></tr>
<tr><td>start</td><td>try 1, try 2, try 3</td><td>-</td></tr>
<tr><td>a coin</td><td>try 1, try 2, try 3</td><td>3</td></tr></table>
<p>Each start makes a new level object, and nobody takes the old ones off the list. You can't see them any more, but they still hear every coin, and each of them clinks. The list also keeps them in memory. This is a <b>lapsed listener</b>: it has left, but it never signed off.</p>`],
["5. Signing up gives you a way to sign off", `<pre><code class="py">class Event:
    def __init__(self):
        self.listeners = []
    def subscribe(self, fn):
        self.listeners.append(fn)
        return lambda: self.listeners.remove(fn)
    def publish(self, news):
        for fn in list(self.listeners):
            fn(news)

class Player:
    def __init__(self):
        self.coins, self.got_coin = 0, Event()
    def pick_up(self):
        self.coins += 1
        self.got_coin.publish(self.coins)

class Level:
    def __init__(self, player, sounds):
        self.sounds = sounds
        self.sign_off = player.got_coin.subscribe(self.on_coin)
    def on_coin(self, coins):
        self.sounds.append("clink")
    def close(self):
        self.sign_off()

player, sounds = Player(), []
for _ in range(3):               # three tries, one coin in each
    level = Level(player, sounds)
    player.pick_up()
    level.close()
sounds  # -&gt; ['clink', 'clink', 'clink']</code></pre>
<p><code>subscribe</code> now gives something back: a function that takes exactly this listener off the list. The level keeps it, and calls it when it ends.</p>`],
["6. The same three tries once more", `<table class="trace"><tr><th>what happens</th><th>on the list</th><th>clinks</th></tr>
<tr><td>start</td><td>try 1</td><td>-</td></tr>
<tr><td>a coin</td><td>try 1</td><td>1</td></tr>
<tr><td>the end</td><td>nobody</td><td>-</td></tr>
<tr><td>start</td><td>try 2</td><td>-</td></tr>
<tr><td>a coin</td><td>try 2</td><td>1</td></tr>
<tr><td>the end</td><td>nobody</td><td>-</td></tr>
<tr><td>start</td><td>try 3</td><td>-</td></tr>
<tr><td>a coin</td><td>try 3</td><td>1</td></tr>
<tr><td>the end</td><td>nobody</td><td>-</td></tr></table>
<p>One coin, one clink, however often you start. The same mistake is common on web pages and in apps: a window signs up each time it opens, and never signs off. Open it five times, and one click does the same thing five times.</p>`],
["7. What it costs, and what to test", `<p>For each coin, <code>publish</code> makes one call per listener, one after the other. With three quick ones, nobody notices. A slow one, such as the ranking on the internet, would make the game stop for a moment at every coin. Such work belongs in a queue, where another thread picks it up.</p>
<p>The other price: <code>pick_up</code> doesn't show any more what a coin sets off. To find out, you have to search the program for <code>got_coin.subscribe</code>.</p>
<p>Test a coin while nobody is listening: it must still count. Test that the medal comes with coin 10, and not again with coin 11. Test what went wrong here: start the level three times, and check during the third try that only <b>one</b> level is on the list.</p>
<p>And close a level twice. The second <code>close()</code> ends in a ValueError, because its function is no longer on the list. Decide if you want that, or if it should just do nothing.</p>`]]},
faq:[
["Observer, publish-subscribe, event bus: is it all the same?", `<p>The idea is the same: one tells, many react. The difference is who knows whom. In the Observer pattern, the listener signs up with the very object that it wants to hear from. In publish-subscribe, taken strictly, something stands between them, such as an event bus: both sides know the bus and the name of the topic, but not each other. If they run on different machines, the thing in the middle is usually a program of its own, a message broker. Many people mix these words, so say which one you mean.</p>`],
["Why can't I unsubscribe my lambda?", `<p>Because you wrote it twice. Each time Python runs a <code>lambda</code>, it makes a new function, even if the text is the same. The list holds the first one, you ask it to remove another one, and you get a ValueError. So keep the function in a variable and use that both times. Or let <code>subscribe</code> give back a function that removes exactly this listener. A method such as <code>self.on_price</code> is no problem: Python sees that it is the same method of the same object.</p>`],
["Why not just look every second if there is something new?", `<p>That is called polling. It is simple, and sometimes it is the only way, because the other side can't call you. But say a price changes five times a day. Then you ask 86,400 times a day to hear five things, and each of them still comes up to a second late. With Observer nobody has to ask, and you hear it at once.</p>`],
["When is a normal function call better?", `<p>When the next step <b>has to</b> happen, or when you need its answer. "Has the card been charged?" is a question, so call <code>pay()</code> and look at the result. An announcement isn't made for answers, and it works just as well when nobody is listening. So use Observer for things that merely follow from the news, such as a mail or a counter. And if there is only one receiver, with no second one in sight, a plain call is easier to read.</p>`],
["What is a good name for an event?", `<p>Say what has happened, in the past: <code>order_placed</code>. A name like <code>send_email</code> is a command to one certain listener. Then the publisher knows again who is there and what they do, and that is what you wanted to get rid of. With <code>order_placed</code>, the mail, the storeroom and the statistics each decide for themselves what follows from it.</p>`]],
myth:[
["An observer must be a class with a method <code>update()</code>", `Many books draw it like that. But the publisher only needs something that it can call. In Python, a plain function will do. If the listener has to remember something between two events, sign up a method of an object, such as <code>level.on_coin</code>.`],
["If I get the name of a topic wrong, I'll see an error", `<code>publish("prise", 9)</code> looks for listeners of "prise", finds none, and is done. Nobody gets the news, and nothing crashes. So write each name only once, as a constant such as <code>PRICE = "price"</code>. If you then type <code>PRISE</code>, you get a NameError.`],
["Everybody hears the news in the order in which it happened", `Not if a listener publishes something itself. That second news goes out at once, in the middle of the first round. So whoever stands further down the list hears it before the first one. A queue helps: write new events down, and send them when the round is over.`],
["Both sides are decoupled, so I can change the event as I like", `They don't know each other, but both rely on the event. Rename its field <code>total</code> to <code>amount</code>, and every listener that reads <code>total</code> breaks. The publisher can't even tell you who they are. So before you rename or remove something, find everybody who uses it.`]]});
// ==== lld.approach ====
MORE({id:"lld.approach",
wk:{t:"\"Design the game Pairs\": from two sentences to code that runs",
h:`<p>The interviewer says: "Design the game Pairs. The cards lie face down, you turn over two of them, and if they show the same picture, you keep them." That is all you get, and you have 45 minutes. What do you do first, and what comes after that?</p>`,
steps:[
["1. The obvious way: type what you can see", `<pre><code class="py">class Card:
    def __init__(self, picture, colour, width, height):
        self.picture, self.colour = picture, colour
        self.width, self.height = width, height

class Player:
    def __init__(self, name, age, photo):
        self.name, self.age, self.photo = name, age, photo

class Table:
    def __init__(self, cards):
        self.cards = cards

table = Table([Card("sun", "yellow", 6, 6), Card("cat", "grey", 6, 6)])
len(table.cards)  # -&gt; 2</code></pre>
<p>Three classes after ten minutes, and nobody can make a single move. Then the interviewer asks: "Ada has found a pair. Whose turn is it now?" You don't know, and there is no place in your code for the answer.</p>
<p>Things are easy to see, so people start with them. But a program is made of what <b>happens</b>.</p>`],
["2. Ask what would change your code", `<table><tr><th>You ask</th><th>The answer</th><th>What it changes</th></tr>
<tr><td>How many people play?</td><td>Two to four, at one screen.</td><td>A list of players, no network.</td></tr>
<tr><td>Who goes on after a pair?</td><td>The same player.</td><td>The turn moves on only after a miss.</td></tr>
<tr><td>When is it over?</td><td>When no card is left. Whoever has the most pairs wins.</td><td>Count the pairs of each player.</td></tr>
<tr><td>Does the computer play too?</td><td>Not now.</td><td>Leave it out, and say so.</td></tr></table>
<p>A question is worth a minute if another answer would give you other code. What the pictures look like isn't worth one.</p>
<p>Then say the <b>scope</b> in one sentence: "Two to four people at one screen, no computer player, nothing is saved." When the interviewer nods, you both mean the same game.</p>`],
["3. Nouns and verbs", `<p>Collect the nouns, and ask of each one: does it hold several things that belong together, or a rule? Or is it only one value?</p>
<table><tr><th>Noun</th><th>What you find</th><th>So it is</th></tr>
<tr><td>card</td><td>its picture, and whether it is hidden, open or taken</td><td>a class</td></tr>
<tr><td>player</td><td>a name and a number of pairs</td><td>a class</td></tr>
<tr><td>game</td><td>the rules, and whose turn it is</td><td>a class</td></tr>
<tr><td>picture</td><td>one value, it never changes</td><td>a text in the card</td></tr>
<tr><td>turn</td><td>one value: which player it is</td><td>a number in the game</td></tr>
<tr><td>pair</td><td>is only counted</td><td>a number in the player</td></tr></table>
<p>How do they belong together? One game has many cards and two to four players. And the verb is "turn over": it becomes the method <code>flip(place)</code>.</p>
<p>Card and Player were there in step 1 too, but with other fields. A state and a number of pairs come from what happens in the game. A width and a photo come from looking at the table.</p>`],
["4. Play one round on paper", `<p>Six cards lie on places 1 to 6: sun, cat, sun, fox, cat, fox. Ada begins. The last column counts the pairs, first Ada's, then Ben's.</p>
<table class="trace"><tr><th>who</th><th>turns over</th><th>sees</th><th>what follows</th><th>pairs</th></tr>
<tr><td>Ada</td><td>1, 4</td><td>sun, fox</td><td>Ben is next</td><td>0:0</td></tr>
<tr><td>Ben</td><td>2, 3</td><td>cat, sun</td><td>Ada is next</td><td>0:0</td></tr>
<tr><td>Ada</td><td>3, 1</td><td>sun, sun</td><td>Ada again</td><td>1:0</td></tr>
<tr><td>Ada</td><td>2, 6</td><td>cat, fox</td><td>Ben is next</td><td>1:0</td></tr>
<tr><td>Ben</td><td>4, 6</td><td>fox, fox</td><td>Ben again</td><td>1:1</td></tr>
<tr><td>Ben</td><td>2, 5</td><td>cat, cat</td><td>the end</td><td>1:2</td></tr></table>
<p>This walk through the <b>key flow</b> shows a hole. In the first row, Ada turns over the fox, and her turn is over. If both cards went back at once, nobody would ever see the fox. So a miss stays open until the next player begins.</p>
<p>And in the third row, Ada takes card 3, which is still open from Ben's miss. That must be allowed. On paper, such a discovery costs one sentence. In finished code, it costs a long search.</p>`],
["5. Now write the core", `<pre><code class="py">class Card:
    def __init__(self, picture):
        self.picture, self.state = picture, "hidden"

class Player:
    def __init__(self, name):
        self.name, self.pairs = name, 0

class Game:
    def __init__(self, pictures, names):
        self.cards = {n: Card(p) for n, p in enumerate(pictures, 1)}
        self.players = [Player(n) for n in names]
        self.turn, self.open = 0, []

    def flip(self, place):
        if len(self.open) == 2:       # the last miss goes back
            for card in self.open:
                card.state = "hidden"
            self.open = []
        card = self.cards[place]
        if card.state != "hidden":
            raise ValueError("choose a hidden card")
        card.state = "open"
        self.open.append(card)
        if len(self.open) == 2:
            self.compare()
        return card.picture

    def compare(self):
        a, b = self.open
        if a.picture == b.picture:    # the same player goes on
            a.state = b.state = "taken"
            self.players[self.turn].pairs += 1
            self.open = []
        else:
            self.turn = (self.turn + 1) % len(self.players)

    def over(self):
        return all(c.state == "taken" for c in self.cards.values())

game = Game(["sun", "cat", "sun", "fox", "cat", "fox"], ["Ada", "Ben"])
for place in (1, 4, 2, 3, 3, 1, 2, 6, 4, 6, 2, 5):
    game.flip(place)
game.over(), [p.pairs for p in game.players]  # -&gt; (True, [1, 2])</code></pre>
<p>The screen calls one method, and all the rules are behind it. The result is the one from the paper.</p>`],
["6. \"And now the computer should play too\"", `<p>You left this out in step 2, and you said so. Now show where it goes. What does a computer player do? It chooses a place and calls <code>flip</code>, just as the screen does for a person. So <code>Game</code> stays as it is. You write one new class with two methods: <code>see(place, picture)</code> is told about every card that is turned over, and <code>choose()</code> says the next place. A strong player remembers all it has seen, a weak one forgets most of it. These are two ways to do one job, so this is a case for <b>Strategy</b>.</p>
<p>Not every wish is that cheap. For "three equal cards instead of two" you'd have to change <code>flip</code> and <code>compare</code>, because the 2 is written there. That's fine. Say which lines would change and why, and don't prepare for everything in advance.</p>`],
["7. The clock, the tests and the end", `<p>As a rough plan: 5 minutes for the questions, 5 for nouns and verbs, 5 for the round on paper, 15 for the code. That makes 30 of 45. The rest is for tests, for "now add this", and for your own questions.</p>
<p>Test the same card twice in one turn and a card that is already taken: both are refused. Test a card from the last miss: it is allowed. Such tests are easy, because the game doesn't shuffle. It gets the pictures in a fixed order, so you always know where the sun lies. Whoever starts a real game shuffles first.</p>
<p>At the end, say what is missing before somebody else does: the shuffling, the screen, saving a game. "I left that out to get the rules right" is a good last sentence.</p>`]]},
faq:[
["What do I do if the interviewer only says: \"You decide\"?", `<p>Then decide, say it aloud, and write it down: "I'll take two to four players, and no computer player. Stop me if you want something else." That isn't rude. It is what they hope to see. An assumption that stands on the board can still be corrected. One that is only in your head comes out when the code is finished, and then it is expensive.</p>`],
["LLD or system design: how do I know what they want?", `<p>LLD is about the inside of one program: classes, methods, who knows whom. You write code. System design is about many machines: servers, databases, queues, and how many users they can take. You draw boxes and calculate. "Design a parking lot" is usually LLD, "Design YouTube" is system design. If it could be both, such as "Design a chat", ask in the first minute: "Do you want the classes, or the whole system with its servers?"</p>`],
["Which class gets a method that needs two of them?", `<p>Take "a member borrows a copy". You must know how many loans the member has, and if the copy is free. If one class had all of that, the method would go there. Here neither has. So give it to a third one that knows both: <code>library.borrow(member, copy)</code>. It asks <code>member.loan_count()</code> and <code>copy.is_free()</code>. Each of them answers for its own data. The library knows how many loans are allowed, and the order of the steps.</p>`],
["What if I notice halfway that my design is wrong?", `<p>Say it, and say what you will change: "The state belongs to the card, not to the table. That costs me two minutes." This happens in real work all the time, and interviewers like to see how you handle it. But change it only if the main flow doesn't work without it. If it just isn't pretty, write it down, go on, and name it at the end.</p>`],
["How much do I have to draw?", `<p>Boxes with names, lines between them, and at each line how many there are: one game, many cards. That takes two or three minutes. The sketch is there to talk about. It doesn't have to be perfect UML. In an online round without a whiteboard, write the classes and their methods as a list of comments at the top of the file. That does the same job, and you type the code right below it.</p>`]],
myth:[
["Asking questions shows that I don't know enough", `The task is vague on purpose. If you ask nothing, you show that you would build the wrong thing at work too. But ask what changes your code, such as "Can a book have several copies?". The colour of a button doesn't.`],
["There is one right design, and I have to find it", `There are many good ones. Yours is good if it does what you both agreed on, and if you can say why it looks like this. "Why not a dict?" doesn't have to mean that you are wrong. Compare the two aloud, then keep yours or change it.`],
["Without a design pattern I can't pass", `A pattern without a reason looks worse than none, because the next question is "Why?". Write the core without one. Bring in a pattern where the task says that something will vary: prices, kinds of players, ways to pay.`],
["The more classes, the better the design", `Each class is one more place to look. If it holds a single value and has no rule, it is only a field: a picture is a text, and a turn is a number. Make a class for data that changes together, or for a rule that needs a home.`]]});
// ==== lld.parking ====
MORE({id:"lld.parking",
wk:{t:"Three boats, three berths: why is the last one sent away?",
h:`<p>A small harbour has three berths. A berth is a parking spot for a boat. Number 1 is 12 metres long, number 2 is 6 metres, and number 3 is 9 metres. In the evening three boats arrive: first Otter (5 m), then Gull (8 m), then Whale (11 m). There is a berth for each of them. But Whale is sent away into the night. What went wrong, and how do you build it better?</p>`,
steps:[
["1. The obvious way: the first berth that is long enough", `<pre><code class="py">def first_that_fits(berths, boats):
    free, places = dict(berths), {}
    for boat, length in boats:
        places[boat] = None
        for num in free:
            if free[num] &gt;= length:
                places[boat] = num
                del free[num]
                break
    return places

boats = [("Otter", 5), ("Gull", 8), ("Whale", 11)]
places = first_that_fits({1: 12, 2: 6, 3: 9}, boats)
places  # -&gt; {'Otter': 1, 'Gull': 3, 'Whale': None}</code></pre>
<p>Otter comes first, and berth 1 is long enough. So a boat of 5 metres lies in a berth of 12. When Whale arrives, only berth 2 is left, and that is far too short.</p>
<p>The rule is quickly written, but it wastes the long berths. And for every boat, it looks at one berth after the other.</p>`],
["2. You know this problem: it is a parking lot", `<table><tr><th>Parking lot</th><th>Harbour</th><th>What it knows</th></tr>
<tr><td>spot</td><td>berth</td><td>its number and its length</td></tr>
<tr><td>vehicle</td><td>boat</td><td>its name and its length</td></tr>
<tr><td>ticket</td><td>stay</td><td>which boat, which berth, since when</td></tr>
<tr><td>pricing strategy</td><td>price rule</td><td>what a stay costs</td></tr></table>
<p>An interviewer may ask for a hotel, for lockers or for tables in a restaurant. The parts stay the same: things of different sizes, somebody who needs one for a while, a note that ties the two together, and two rules. Who gets what? And what does it cost?</p>`],
["3. What to carry along", `<p>Only the free berths, <b>sorted by length</b>: 6, 9, 12. All that are too short for a boat stand on the left. The first one that isn't too short is also the shortest that fits. So you don't have to compare all of them. You look for one border, and binary search finds it: among 1,000 free berths, that takes at most 10 looks.</p>
<p>A parking lot usually has only a few sizes. There you keep the free spots in one set or heap per size, as in the lesson. Boats come in every length, so here one sorted list is the better tool. The idea is the same: keep only what is free, in an order that gives you the answer quickly.</p>`],
["4. The code", `<pre><code class="py">from bisect import bisect_left, insort
from collections import namedtuple

Stay = namedtuple("Stay", "length size berth since")

class Harbour:
    def __init__(self, berths, price):
        self.free = sorted((size, num) for num, size in berths.items())
        self.stays = {}                 # boat -&gt; Stay
        self.price = price              # a function: the rule

    def arrive(self, boat, length, day):
        if boat in self.stays:
            raise ValueError(f"{boat} is here already")
        i = bisect_left(self.free, (length, 0))
        if i == len(self.free):
            return None                 # nothing is long enough
        size, num = self.free.pop(i)    # found and taken
        self.stays[boat] = Stay(length, size, num, day)
        return num

    def leave(self, boat, day):
        stay = self.stays.pop(boat)
        insort(self.free, (stay.size, stay.berth))
        return self.price(stay, day - stay.since)

def by_boat(stay, nights):              # 1 per metre and night
    return stay.length * nights

harbour = Harbour({1: 12, 2: 6, 3: 9}, by_boat)
boats = [("Otter", 5), ("Gull", 8), ("Whale", 11)]
[harbour.arrive(name, m, day=1) for name, m in boats]  # -&gt; [2, 3, 1]</code></pre>
<p><code>bisect_left</code> gives the first place in the list with a berth that is long enough. Each entry is a pair: the length of a berth and its number. So you search with a pair, too. The 0 is smaller than every number, so a berth of exactly the boat's length still counts. <code>pop(i)</code> takes this berth off the list at once, so the next boat can't get it too.</p>`],
["5. Trace it", `<p>The numbers in brackets and in the column "free before" are lengths in metres.</p>
<table class="trace"><tr><th>day</th><th>what happens</th><th>free before</th><th>result</th></tr>
<tr><td>1</td><td>Otter (5) arrives</td><td>6, 9, 12</td><td>berth 2</td></tr>
<tr><td>1</td><td>Gull (8) arrives</td><td>9, 12</td><td>berth 3</td></tr>
<tr><td>1</td><td>Whale (11) arrives</td><td>12</td><td>berth 1</td></tr>
<tr><td>2</td><td>Swift (4) arrives</td><td>none</td><td>sent away</td></tr>
<tr><td>3</td><td>Gull leaves</td><td>none</td><td>pays 16</td></tr>
<tr><td>3</td><td>Swift (4) arrives</td><td>9</td><td>berth 3</td></tr></table>
<p>This time Whale has a berth. On day 2 the harbour really is full. On day 3 Gull pays for 2 nights and 8 metres, and its berth goes back to its place in the sorted list.</p>
<p>Then the smallest boat gets 9 metres. That looks like waste again. But nothing shorter is free, and at this moment nobody else needs the berth.</p>`],
["6. What does Swift have to pay?", `<p>Swift is 4 metres long and lies in a berth of 9 metres, because nothing else was free. Does it pay for 4 metres or for 9? A programmer can't know that, so ask. And build it so that the answer may change. <code>Harbour</code> gets the rule from outside, as a function. A second rule, <code>by_berth</code>, returns <code>stay.size * nights</code>:</p>
<table class="trace"><tr><th>rule</th><th>Gull, 2 nights</th><th>Swift, 3 nights</th></tr>
<tr><td>by_boat</td><td>16</td><td>12</td></tr>
<tr><td>by_berth</td><td>18</td><td>27</td></tr></table>
<p>Each rule gets the whole stay, not only the number of nights. So a new one, such as "the first night is half price" or "more in summer", finds what it needs, and <code>Harbour</code> stays as it is. That is the <b>pricing strategy</b> of the lesson.</p>`],
["7. What it costs, and what to test", `<p>Finding a berth takes O(log n) steps. Then <code>pop(i)</code> and <code>insort</code> move all the entries behind it, and that is O(n). It is a quick copy in memory, so with a few thousand berths nobody notices. For a lot with a few fixed sizes, one set per size is faster: O(1).</p>
<p>Test a boat that is exactly as long as the berth. Here it fits, but ask if there should be some room to spare. Test two berths of the same length, and a boat that is longer than all of them. And test a boat that arrives twice. Without the check at the top of <code>arrive</code>, the second stay would replace the first one, and the first berth would never be free again.</p>
<p>If two people give out berths at the same time, put a lock around finding and taking. Otherwise both can find the same berth before one of them takes it.</p>`]]},
faq:[
["In real car parks nobody tells me where to park. Do I need single spots?", `<p>A good question for your interviewer. If drivers choose for themselves, a single counter is enough: one less at the entrance, one more at the exit, and "full" at 0. You need single spots when the system sends you to one or shows which ones are free, or when the spot itself matters, because it has a charger or a price of its own. The interview task usually means this second kind.</p>`],
["Should Car, Bike and Truck be subclasses of Vehicle?", `<p>Only if they behave differently. In most versions of this task they differ in one thing: the size that they need. That is a value, so one class <code>Vehicle</code> with a field for its type is enough. A subclass is worth it when a type brings a rule of its own, such as a bus that takes five spots in a row. Three empty classes look like a habit, not like a decision.</p>`],
["Does the spot know its vehicle, or the vehicle its spot?", `<p>Neither has to. The ticket knows both, and that is what it is for. If the spot and the vehicle also point to each other, every arrival has to change three places, and one day somebody forgets one of them. Add a link only when a question needs it. For "who is on spot 17?", the spot can get a link to its ticket.</p>`],
["The price goes up at noon. What does a car pay that came at ten?", `<p>That is for the business to decide, so ask. Your classes should allow both answers. If the old price counts for the whole stay, the ticket must remember which price list was valid at the entrance. If each hour costs what it costs at that time, the pricing rule must know from when until when the car was there. So hand it the ticket and the time of exit, not just a number of hours.</p>`],
["What if the driver has lost the ticket?", `<p>The number on the ticket is only the quickest way to the stay. You gave out the spot, so you can also search by the spot. The driver says where the car stands, and somebody checks it: people could name a car that has just come in. If a camera has read the number plate, it is even easier. Many car parks don't search at all. They ask for a fixed price, for example that of a whole day. In your design, this is one more pricing rule. But the spot must become free all the same.</p>`]],
myth:[
["The smallest spot that fits: no other rule lets in more vehicles", `Not over a whole day. When the small spots are taken, a car gets the last large one. If it stays until the evening, it keeps out three buses that would have stood there one after the other. If buses matter to you, keep a large spot for them only, even if you then have to send a car away.`],
["If a spot is free and big enough, any vehicle may have it", `Some spots are kept for certain people or cars: for disabled drivers, for residents, for cars that are charging. Size is only one of several conditions. So put the question into one method, such as <code>spot.fits(vehicle)</code>. Then a new condition has a place to go.`],
["To be safe, I mark a spot as taken and also keep a list of free spots", `Two notes about one fact will disagree one day, because some code changes one and forgets the other. Decide which one is the truth. If you need both for speed, let one single method change both.`],
["Exit time minus entry time is the length of the stay", `Not in the nights when the clocks change. Then it is 5 or 7 hours from midnight to 6 o'clock, but the difference between the two local times is still 6. Store both times in UTC, the world time that has no summer time, and turn them into local time only for the receipt.`]]});
// ==== lld.library ====
MORE({id:"lld.library",
wk:{t:"Three tents, and one has a hole: who had it?",
h:`<p>A town lends things in the way a library lends books: drills, ladders, tents. It has three equal tents, and you may keep one for 7 days. Ana takes one on day 1, and Ben on day 2. On day 8 a tent comes back, and it has a hole. On day 9 Cho takes one. On day 10 Dev would like one, too. What does the program have to know, so that Dev doesn't get wet?</p>`,
steps:[
["1. The obvious way: count the tents", `<pre><code class="py">class Depot:
    def __init__(self, tents):
        self.free = tents

    def lend(self):
        if self.free == 0:
            return "none left"
        self.free -= 1
        return "take one"

    def take_back(self):
        self.free += 1

depot = Depot(3)
depot.lend()       # Ana
depot.lend()       # Ben
depot.take_back()  # a hole
depot.lend()       # Cho
depot.lend()  # -&gt; 'take one'</code></pre>
<p>The last line is Dev. The program says "take one", but only one is left on the shelf: the tent with the hole. Cho was lucky and picked the good one.</p>
<p>A counter knows how many there are. It doesn't know which. So it can't keep back this one tent, and it can't tell you who had it.</p>`],
["2. Is it true for all three?", `<p>Write down what you know about the tents, and ask this question for each line:</p>
<table><tr><th>What you know</th><th>True for all?</th><th>So it belongs to</th></tr>
<tr><td>three people can sleep in it</td><td>yes</td><td>the kind "tent"</td></tr>
<tr><td>how you put it up</td><td>yes</td><td>the kind "tent"</td></tr>
<tr><td>it has a hole</td><td>no</td><td>one single tent</td></tr>
<tr><td>Ana has it until day 8</td><td>no</td><td>see step 3</td></tr></table>
<p>To tell the tents apart, each one gets a label: T1, T2, T3. In the words of the lesson, "tent" is the title, and T1, T2 and T3 are its copies.</p>`],
["3. What to carry along: every loan, even the old ones", `<p>Where do you write down that Ana has T1 until day 8? If the tent has one field for a name, the next name replaces it, and the question "who had it before?" has no answer any more. So a loan is an object of its own. It knows which tent, who, and until when.</p>
<p>When the tent comes back, don't throw the loan away. Write into it on which day that was. As long as this field is empty, the tent is still out.</p>`],
["4. The code", `<pre><code class="py">class Loan:
    def __init__(self, copy, member, due):
        self.copy, self.member, self.due = copy, member, due
        self.back = None                # the day it came back

class Depot:
    DAYS = 7

    def __init__(self, copies):
        self.state = {copy: "in" for copy in copies}
        self.loans = []                 # the old ones stay

    def lend(self, member, day):
        for copy, state in self.state.items():
            if state == "in":
                self.state[copy] = "out"
                due = day + self.DAYS
                self.loans.append(Loan(copy, member, due))
                return copy
        return None

    def last_loan(self, copy):
        return [n for n in self.loans if n.copy == copy][-1]

    def take_back(self, copy, day, state="in"):
        if self.state[copy] != "out":
            raise ValueError(f"{copy} isn't out")
        self.last_loan(copy).back = day
        self.state[copy] = state

depot = Depot(["T1", "T2", "T3"])
depot.lend("Ana", day=1)
depot.lend("Ben", day=2)
depot.take_back("T2", day=8, state="repair")
depot.lend("Cho", day=9)
depot.lend("Dev", day=10)  # -&gt; None</code></pre>
<p>Whoever takes the tent back scans its label and looks at it. If it is fine, it goes back on the shelf. If not, its state is "repair", and <code>lend</code> walks past it, until somebody has mended it and sets the state back to "in".</p>`],
["5. Trace it", `<table class="trace"><tr><th>day: event</th><th>T1</th><th>T2</th><th>T3</th><th>count</th></tr>
<tr><td>1: Ana takes one</td><td>Ana</td><td>in</td><td>in</td><td>2</td></tr>
<tr><td>2: Ben takes one</td><td>Ana</td><td>Ben</td><td>in</td><td>1</td></tr>
<tr><td>8: T2 comes back</td><td>Ana</td><td>repair</td><td>in</td><td>2</td></tr>
<tr><td>9: Cho takes one</td><td>Ana</td><td>repair</td><td>Cho</td><td>1</td></tr>
<tr><td>10: Dev gets none</td><td>Ana</td><td>repair</td><td>Cho</td><td>1</td></tr></table>
<p>The last column shows what a counter like the one in step 1 would say. On day 10 it says 1, and that isn't even wrong: one tent is in the house. But there is none that you could lend.</p>`],
["6. What the loans can tell you", `<p>This is the list of loans on day 10:</p>
<table class="trace"><tr><th>tent</th><th>who</th><th>due</th><th>back</th></tr>
<tr><td>T1</td><td>Ana</td><td>day 8</td><td>still out</td></tr>
<tr><td>T2</td><td>Ben</td><td>day 9</td><td>day 8</td></tr>
<tr><td>T3</td><td>Cho</td><td>day 16</td><td>still out</td></tr></table>
<p>Who had T2 last? Ben. That is no proof that he made the hole. Perhaps it was there before, and nobody looked. But now you know whom to ask.</p>
<p>Is anybody late? Look for loans with an empty field and a due day that is over: <code>n.back is None and n.due &lt; 10</code>. That is true for Ana, who is two days late, so give her a call.</p>
<p>But don't reserve T1 for Dev. Dev doesn't wait for T1, but for any tent, and perhaps Cho is quicker. A loan is about one copy. A reservation is about the title.</p>`],
["7. What it costs, and what to test", `<p><code>lend</code> looks at one copy after the other, and <code>last_loan</code> at every loan there has ever been. For three tents that is fine. A big library keeps a set of the free copies for each title, and for each copy a note of its latest loan. Then both take O(1).</p>
<p>Test a tent that comes back on the last day: it isn't late. Test the same tent with two people, one after the other: both loans must still be there. And scan T2 once more on day 12, when it comes back from the repair. Without the check in <code>take_back</code>, day 12 would replace day 8 in Ben's loan, and he would have to pay for 3 days on which he didn't have the tent.</p>
<p>Is a counter always wrong? No. For cans of lemonade it is just right: they don't come back, and one is as good as the other. Give things a label if they come back, if they can break, or if somebody has to answer for them. And ask how long you may keep the names in old loans, because what people borrow is private.</p>`]]},
faq:[
["Every book has a barcode already. Can I use that one?", `<p>No. The barcode on the back cover is usually the ISBN, and that is the same on every copy of this edition. If three copies of "Dune" lie on the desk, the scanner reads the same number three times. It can't tell which one Ana brings back. So a library sticks a label of its own on each copy. The ISBN says what it is. The label says which one it is.</p>`],
["How do I add \"keep it for longer\"?", `<p>Renewing changes the due day of a loan that is there already. It isn't a return and a new loan. First come the questions: is somebody waiting for this title? Is it late already? How often has it been renewed? They belong to the same policy as the other rules. Then ask from when the new 14 days count. If they start today, whoever renews early loses days. If they start on the old due day, nobody does.</p>`],
["Can the app tell me when it will be my turn?", `<p>Only as a guess. Say there are two copies, due on day 4 and day 10, and a loan takes 14 days. Then the first in the queue gets one on day 4, the second on day 10, and the third on day 18, when the first copy is back again. But some people are late, and others bring their book back after two days. So show the place in the queue, because that is a fact, and write "about" in front of the day.</p>`],
["A copy is lost. Do I delete it?", `<p>No, give it the state "lost". Its loan still says who had it, and perhaps this person has to pay for it. If you delete the copy, the loan points to nothing. The title stays as well, because there may be other copies. But look at the queue: if this was the last copy, people are waiting for something that never comes. Somebody has to buy a new one or tell them.</p>`],
["Is a fine a class of its own, or only a number?", `<p>First a number, later a record. As long as a late book is out, the fine can grow every day. Don't store it: let the policy work it out when somebody asks. On the day the book comes back, the amount is final, and somebody owes it. From then on you need a record: who, for which loan, how much, and if it is paid. The rule may change next year, but this amount must not change with it.</p>`]],
myth:[
["At midnight, a program must mark all late loans as overdue", `You don't have to store that at all. A loan is late if the copy isn't back and the due day is over. Work it out when you need it, and it is always right. A stored word is wrong as soon as the nightly program doesn't run. You only need that program to send reminders.`],
["Title and copy: two levels are always enough", `"Emma" exists as a hardback, as a paperback and in large print, and each of them has its own ISBN. If you only want to read the story, you take any of them. If you need large print, you don't. So big libraries work with three levels or more, such as work, edition and copy. Ask which ones yours needs.`],
["A loan of 14 days lasts 14 times 24 hours", `Then a book that you took home at 3 o'clock would be late at 4 o'clock two weeks later. People count days, not hours. So store the day on which it is due, without a time: in Python, that is a <code>date</code>, not a <code>datetime</code>. And ask what should happen if the library is closed on that day.`]]});
// ==== lld.vending ====
MORE({id:"lld.vending",
wk:{t:"Three angry notes on a snack machine: what went wrong inside?",
h:`<p>A machine sells crisps for 60 cents and nuts for 50. In the morning it has 5 packets of crisps, no nuts, and two coins of 50 in its coin box. Four people come. Mia pays 50 and 10 for crisps. Leo pays 50 for nuts. Ida pays 50 for crisps. Sam pays 100 for crisps. In the evening, three angry notes hang on the machine, and the numbers inside don't fit together. What happened?</p>`,
steps:[
["1. The obvious way: do it like at a market stall", `<pre><code class="py">PRICES = {"crisps": 60, "nuts": 50}

def pick(amount, coins):                # biggest coins first
    taken = []
    for coin in sorted(coins, reverse=True):
        if coin &lt;= amount:
            taken.append(coin)
            amount -= coin
    return taken if amount == 0 else None

class Machine:
    def __init__(self, stock, coins):
        self.stock, self.coins = stock, coins

    def buy(self, item, paid):
        self.coins += paid              # take the money
        if self.stock[item] == 0:
            return "sold out"
        if sum(paid) &lt; PRICES[item]:
            return "not enough"
        self.stock[item] -= 1           # take a packet
        change = pick(sum(paid) - PRICES[item], self.coins)
        if change is None:
            return "no change"
        for coin in change:
            self.coins.remove(coin)
        return "here you are"

m = Machine({"crisps": 5, "nuts": 0}, [50, 50])
m.buy("crisps", [50, 10])               # Mia
m.buy("nuts", [50])                     # Leo
m.buy("crisps", [50])                   # Ida
m.buy("crisps", [100])                  # Sam
m.stock["crisps"], sum(m.coins)  # -&gt; (3, 360)</code></pre>
<p>Take the money, look at the shelf, take a packet, look for change. It reads like a normal sale. But only Mia got her crisps. So there should be 4 packets and 160 cents, not 3 and 360.</p>`],
["2. Trace it: what moves before the \"no\"", `<table class="trace"><tr><th>who pays what</th><th>answer</th><th>crisps</th><th>box</th></tr>
<tr><td>Mia: 50, 10 for crisps</td><td>here you are</td><td>4</td><td>160</td></tr>
<tr><td>Leo: 50 for nuts</td><td>sold out</td><td>4</td><td>210</td></tr>
<tr><td>Ida: 50 for crisps</td><td>not enough</td><td>4</td><td>260</td></tr>
<tr><td>Sam: 100 for crisps</td><td>no change</td><td>3</td><td>360</td></tr></table>
<p>All four answers are right. The mistake is the moment. Leo hears "sold out" when his coin is in the box already. With Sam it is even worse: his money is gone, and the program has crossed out a packet that never fell.</p>
<p>So the notes on the machine say "It took my money!", and the three of them are right.</p>`],
["3. Two heaps: lines that look and lines that change", `<table><tr><th>Only looks</th><th>Changes something</th></tr>
<tr><td>Is a packet left?</td><td>the coins go into the box</td></tr>
<tr><td>Is it enough money?</td><td>one packet less</td></tr>
<tr><td>Is there change?</td><td>the change goes out</td></tr></table>
<p>All the lines that only look come first. The changes start when no "no" can come any more.</p>
<p>One question is tricky. The change may come from the coins that were paid just now. So you have to look for it in the box and these coins together, before they are in the box. The way out is a <b>copy</b>: <code>self.coins + paid</code> makes a new list. On this list you can try out what you like. The real box doesn't notice.</p>`],
["4. The code", `<pre><code class="py">PRICES = {"crisps": 60, "nuts": 50}

def pick(amount, coins):                # biggest coins first
    taken = []
    for coin in sorted(coins, reverse=True):
        if coin &lt;= amount:
            taken.append(coin)
            amount -= coin
    return taken if amount == 0 else None

class Machine:
    def __init__(self, stock, coins):
        self.stock, self.coins = stock, coins

    def buy(self, item, paid):
        coins = self.coins + paid       # a copy to try things out
        if self.stock[item] == 0:
            return "sold out"
        if sum(paid) &lt; PRICES[item]:
            return "not enough"
        change = pick(sum(paid) - PRICES[item], coins)
        if change is None:
            return "no change"
        for coin in change:
            coins.remove(coin)
        # from here on, nothing can say no
        self.coins = coins
        self.stock[item] -= 1
        return "here you are"

m = Machine({"crisps": 5, "nuts": 0}, [50, 50])
for item, paid in [("crisps", [50, 10]), ("nuts", [50]),
                   ("crisps", [50]), ("crisps", [100])]:
    m.buy(item, paid)
m.stock["crisps"], sum(m.coins)  # -&gt; (4, 160)</code></pre>
<p>Before, the machine changed in three places, with questions in between. Now it changes in two lines, side by side, at the very end.</p>`],
["5. Trace it again, with one more customer", `<table class="trace"><tr><th>who pays what</th><th>answer</th><th>crisps</th><th>box</th></tr>
<tr><td>Mia: 50, 10 for crisps</td><td>here you are</td><td>4</td><td>160</td></tr>
<tr><td>Leo: 50 for nuts</td><td>sold out</td><td>4</td><td>160</td></tr>
<tr><td>Ida: 50 for crisps</td><td>not enough</td><td>4</td><td>160</td></tr>
<tr><td>Sam: 100 for crisps</td><td>no change</td><td>4</td><td>160</td></tr>
<tr><td>Zoe: 50, 20 for crisps</td><td>here you are</td><td>3</td><td>220</td></tr></table>
<p>The answers are the same as before. But now every "no" leaves the last two columns as they were, and every "here you are" means one packet less and 60 cents more. Zoe pays 70 and gets 10 back: Mia's coin.</p>
<p>And the coins of Leo, Ida and Sam? They never got into the box. The machine only holds them, and its state is still "has money". These people can choose something else, or press cancel and get back exactly what they put in.</p>`],
["6. What you can't look up beforehand", `<p>The motor turns, and the packet gets stuck behind the glass. No question at the start could have told you that.</p>
<p>For such cases you need a way back. Keep the paid coins apart from the box until a sensor has seen the packet fall. If nothing falls, give back the coins, and switch this shelf off until somebody has looked at it.</p>
<p>So you have two tools. What you can find out before, you check before. What can still go wrong later needs a way back.</p>`],
["7. What it costs, and what to test", `<p>Each sale copies and sorts the coins. With a few hundred coins, nobody notices. If you only count how many you have of each kind, as in the lesson, the copy is tiny.</p>
<p>Write one test for each "no". Note what is there before with <code>before = dict(m.stock), list(m.coins)</code>, call <code>buy</code>, and compare: nothing may have changed. Make real copies for that. After <code>before = m.coins</code>, both names stand for the same list, and a list is always equal to itself.</p>
<p>Test an empty box, too. Somebody pays 50, 10 and 10, and gets one of these 10s back.</p>
<p>And know the weak spot. If the change is 60 and there are the coins 50, 20, 20 and 20, <code>pick</code> finds nothing, because it takes the 50 first. The machine then refuses a sale that would be possible. That is a pity, but nobody loses any money.</p>`]]},
faq:[
["Do I have to write a class for each state?", `<p>No. With three states, one field <code>state</code> and a check at the top of each method are enough, and they are easier to read. A class for each state pays off when every state has a lot of code of its own, or when new states keep coming. In an interview, name both: begin with the field, and say when you would change over. The lesson on the State pattern shows how.</p>`],
["DISPENSING lasts only for a few lines of code. Why have it at all?", `<p>Because in the code nothing takes any time. In a real machine, the motor turns for a few seconds, and people don't wait. Somebody presses another button, or cancel, or puts in one more coin. The state says what to do with all that: ignore the buttons, and give back the coin. Without it, a cancel at this moment would return the money while the crisps are falling.</p>`],
["Is \"sold out\" a state of the machine?", `<p>That depends on what is sold out. If only the nuts are gone, it is a fact about one shelf, and the machine still sells crisps. So look it up when somebody presses the button. If everything is gone, the whole machine has to behave in another way: it shouldn't take any money. Then it is a state of the machine, just like "out of order".</p>`],
["Why do the examples count in cents?", `<p>Because Python stores a number like 0.10 as a float, and a float can't hold most of these numbers exactly. A machine that adds coin after coin gets 0.7999999999999999 for 0.50 + 0.20 + 0.10. That is less than 0.80, so it says "not enough" to somebody who has paid the exact price. In another order, 0.10 + 0.20 + 0.50 gives 0.8, so the bug comes and goes. With whole cents, 50 + 20 + 10 is always 80.</p>`],
["How do I test this without a real machine?", `<p>Put the parts that move behind small classes of their own: one for the motor, one that gives out coins. The machine only tells them what to do. In a test, you hand in stand-ins: a motor that just writes down which shelf it should turn, or one that reports "nothing fell". So you can test a stuck packet as often as you like. With the real machine, you would have to wait for bad luck.</p>`]],
myth:[
["A normal sale works, so the machine is nearly finished", `A normal sale is only one way through. Three states (idle, has money, dispensing) and four events (coin, choice, cancel, refill) make 12 pairs, and each of them needs an answer. Draw a table with the states on the left and the events at the top. Every empty cell is a question that you have found before a customer does.`],
["If there is enough money in the box, there is change", `It depends on the coins. A hundred coins of 50 are 5,000 cents, and still they can't give back 20. That is why many machines show "exact money only" when the small coins run out. Tell people before they pay, not after.`],
["All or nothing: that is something for databases", `You need it wherever two numbers have to fit together, such as packets and coins. A database can take back half a job for you. Your own objects can't, unless you write that yourself. So look first, and put all the changes at the end, close together.`],
["The program knows what is in the machine", `It only knows what it has counted. A packet gets stuck, or somebody puts in 9 instead of 10, and the number is wrong without any bug. So there must be a way to count again and correct it. Write down every correction: if the same shelf is short again and again, somebody should have a look at it.`]]});
// ==== lld.lru ====
MORE({id:"lld.lru",
wk:{t:"Room for three open apps: which one does the phone close?",
h:`<p>A small phone can keep three apps open. If you tap on an open app, it is there at once: quick. If it isn't open, it has to start first: slow. When there is no room for one more, the phone closes the app that you haven't used for the longest time. You tap on: mail, notes, chat, mail, camera, mail, notes. Which taps are quick? And how does the phone know which app to close, without searching?</p>`,
steps:[
["1. The obvious way: write down the time", `<pre><code class="py">class Phone:
    def __init__(self, room):
        self.room, self.clock = room, 0
        self.used = {}                  # app -&gt; time of last use

    def tap(self, name):
        self.clock += 1
        quick = name in self.used
        if not quick and len(self.used) == self.room:
            oldest = min(self.used, key=self.used.get)
            del self.used[oldest]
        self.used[name] = self.clock
        return "quick" if quick else "slow"

phone = Phone(3)
taps = ["mail", "notes", "chat", "mail", "camera", "mail", "notes"]
out = [phone.tap(name) for name in taps]
out  # -&gt; ['slow', 'slow', 'slow', 'quick', 'slow', 'quick', 'slow']</code></pre>
<p>The clock goes up by one with every tap. <code>min</code> finds the app with the smallest time. The answers are right, but <code>min</code> looks at every app each time one has to go. With three apps, nobody notices. In a full cache with 100,000 pictures, each new picture means 100,000 looks.</p>`],
["2. What to carry along: only the order", `<p>You don't need the times. You only need to know who is next to go. So let the apps stand in a row: on the left the one that you haven't used for the longest time, on the right the one that you used last. Then there are only three moves:</p>
<ul><li>You tap on an open app: it goes to the right end.</li>
<li>You tap on another app: it comes in at the right end.</li>
<li>There is no room: the app at the left end has to go.</li></ul>
<p>Nobody has to search for the oldest any more. But how does an app get out of the middle, without all the others having to move?</p>`],
["3. Hold hands in a ring", `<p>Think of children who stand in a ring and hold hands. One of them wants to leave. The child lets go, and the two neighbours take each other's hand. All the others don't even notice, and it doesn't matter how big the ring is.</p>
<p>So each app knows two others: its left and its right neighbour. A post stands in the ring as well. It is no app, it only marks where the row begins and ends. To its right stands the app that has to go next, to its left the one that you used last.</p>
<pre class="plain">before you tap on mail:
post - mail - notes - chat -
after it:
post - notes - chat - mail -</pre>
<p>Each dash stands for two hands. At the last dash, the app on the right holds hands with the post again, so the ring is closed.</p>
<p>The lesson has a line with two posts, <code>head</code> and <code>tail</code>. If you close the line to a ring, one is enough. Python's own source code has such a ring, too: in the version of <code>OrderedDict</code> that is written in Python.</p>
<p>And who finds "mail" in the ring? That is the job of the dict. It leads from the name directly to the app. The dict finds, and the ring keeps the order.</p>`],
["4. The code", `<pre><code class="py">class App:
    def __init__(self, name=None):
        self.name = name
        self.left = self.right = self

class Phone:
    def __init__(self, room):
        self.room, self.open = room, {}     # name -&gt; App
        self.post = App()

    def leave(self, app):
        app.left.right, app.right.left = app.right, app.left

    def join(self, app):                    # left of the post
        app.left, app.right = self.post.left, self.post
        app.left.right = app.right.left = app

    def tap(self, name):
        quick = name in self.open
        if quick:
            app = self.open[name]
            self.leave(app)
        else:
            if len(self.open) == self.room:
                oldest = self.post.right
                self.leave(oldest)
                del self.open[oldest.name]
            app = self.open[name] = App(name)
        self.join(app)
        return "quick" if quick else "slow"

phone = Phone(3)
taps = ["mail", "notes", "chat", "mail", "camera", "mail", "notes"]
out = [phone.tap(name) for name in taps]
out  # -&gt; ['slow', 'slow', 'slow', 'quick', 'slow', 'quick', 'slow']</code></pre>
<p>In <code>leave</code>, the two neighbours take each other's hand. In <code>join</code>, the app goes between the newest one and the post. The answers are the same as before, but nobody searches.</p>
<p>In the lesson, a node also holds a value, and <code>get</code> and <code>put</code> are two methods. Here the open app is the value, and <code>tap</code> does both.</p>`],
["5. Trace it", `<table class="trace"><tr><th>tap</th><th>answer</th><th>closes</th><th>the row, next to go first</th></tr>
<tr><td>mail</td><td>slow</td><td>-</td><td>mail</td></tr>
<tr><td>notes</td><td>slow</td><td>-</td><td>mail, notes</td></tr>
<tr><td>chat</td><td>slow</td><td>-</td><td>mail, notes, chat</td></tr>
<tr><td>mail</td><td>quick</td><td>-</td><td>notes, chat, mail</td></tr>
<tr><td>camera</td><td>slow</td><td>notes</td><td>chat, mail, camera</td></tr>
<tr><td>mail</td><td>quick</td><td>-</td><td>chat, camera, mail</td></tr>
<tr><td>notes</td><td>slow</td><td>chat</td><td>camera, mail, notes</td></tr></table>
<p>Follow the mail app. It came first, and it is still open at the end, because every tap took it back to the right end of the row. If the phone closed the app that was opened first, the mail would have been gone as soon as the camera came.</p>`],
["6. How much does more room help?", `<p>Play the same seven taps with phones of different sizes:</p>
<table class="trace"><tr><th>room for</th><th>quick</th><th>slow</th></tr>
<tr><td>1</td><td>0</td><td>7</td></tr>
<tr><td>2</td><td>1</td><td>6</td></tr>
<tr><td>3</td><td>2</td><td>5</td></tr>
<tr><td>4</td><td>3</td><td>4</td></tr>
<tr><td>5</td><td>3</td><td>4</td></tr></table>
<p>With room for four, the last tap on the notes would have been quick as well. A fifth place brings nothing. There are only four different apps, and each of them has to start once.</p>
<p>LRU doesn't know what you will tap on next. It guesses: what you used a moment ago, you will soon use again. That is often true, but not always.</p>`],
["7. What it costs, and what to test", `<p>A tap looks into the dict and changes at most six hands: two when an app leaves, four when one joins. That is O(1). The price is memory, because each app has two links and an entry in the dict.</p>
<p>Test a phone with room for one. Test a tap on the app that is at the right end already: the row must stay as it is. Ask what should happen with room for none: this code would try to close the post, and then <code>del</code> fails.</p>
<p>The best test walks once round the ring to the right, and once to the left. Both walks must find the same names, one of them backwards, and exactly those that are in the dict. If you have forgotten a hand somewhere, this test finds it.</p>`]]},
faq:[
["The dict has the key already. Why does the node store it, too?", `<p>For the way back. When the cache is full, you stand at the end of the list and hold a node in your hand. Its entry in the dict has to go as well, and for that you need the key. The dict leads from the key to the node, but not from the node to the key. If the node doesn't know its key, you have to search through the whole dict, and removing is no longer O(1).</p>`],
["A normal dict keeps its order, too. Why OrderedDict?", `<p>It also works with a normal dict. Take an entry out and put it in again, and it is the newest. The oldest one is <code>next(iter(d))</code>. For a small cache that is fine. But in standard Python, every entry that you remove at the front leaves a gap, and the next search for the first entry has to step over all these gaps. In a big cache that gets slow. <code>OrderedDict</code> is made for moving entries, and it stays quick.</p>`],
["Is the newest at the front or at the back?", `<p>You can choose, and the lesson shows both. With <code>OrderedDict</code>, the newest is at the end. In the list with <code>head</code> and <code>tail</code>, it is next to the head. What counts is that used entries go to one end, and that entries leave at the other. Write down which end is which before you begin. If you mix them up, the cache throws out what it has just stored.</p>`],
["How big should a cache be?", `<p>Nobody can know that in advance, but you can try it out. Let your program write down for a day which keys are asked for. Then play this list with caches of different sizes and count the hits. At first, more room often helps a lot. Later it hardly helps, because everything that is needed often is inside already. Stop there, and leave enough memory for the rest of the program.</p>`],
["Do real caches do it exactly like this?", `<p>Some do, and some only nearly. The links need memory for each entry, and even a read has to change them. Redis, for example, does without such a list. If you choose its LRU rule, it looks at a few entries, picked at random, and removes the one of them that hasn't been used for the longest time. That isn't always the oldest of all. But the rule is only a guess anyway, so close is good enough.</p>`]],
myth:[
["The dict and the list store every value twice", `There is only one node for each entry. The dict points to it, and so do its neighbours in the list. That is the trick: when the dict has found the node, you are at the right place in the list at the same moment, and you can take it out without a walk.`],
["With room for 1,000 entries, the cache can't fill the memory", `The limit counts entries, not their size. A thousand short names are nothing. A thousand videos can fill the whole memory. If the sizes are very different, count bytes. Then one big new entry can push out several old ones, so the <code>if</code> before removing becomes a <code>while</code>.`],
["What is read all the time is always up to date", `LRU can do the opposite. An entry that is read often enough never gets to the end of the row, so it is never thrown out. If the value changes in the database, the cache may hand out the old one for months. Against that you need a TTL, or you delete the entry when the data changes.`],
["What the cache throws out is lost", `The cache only has a copy. The original is in the database, or can be worked out again. So the next read is slower, but nothing is gone. Take care if your program writes into the cache first and into the database later: then an entry must be saved before it may go.`]]});
