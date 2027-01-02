// Constraints for problems, OOP and design patterns (end), Low-level design case studies, How computers work, Operating systems and Computer networks. One line each: "problem id: limit | limit" (see cons-1.js).
CNS(`
lo6: borrow_day ≤ return_day ≤ 10⁶ | loan_days, per_day and cap are ≥ 0
lo38: copies ≥ 0 for every book | day never goes back from one call to the next
blld-library-1: 0 ≤ len(title) ≤ 1000 | the title can have no words at all
blld-library-2: 0 ≤ len(books) ≤ 10⁴ | a word can appear several times in one title
blld-library-3: query can be empty, or have words no title has | upper and lower case count the same
xc15: limit ≥ 1 | n ≥ 1 | several members can wait for the same title
ld17: prices are ≥ 0 | stock is ≥ 0 | code can be one that isn't in the machine
zl14: prices are in whole cents | insert can get a coin that isn't accepted
lo7: paid ≥ 0 | prices are > 0 | item can be one that isn't sold
blld-vending-1: amount ≥ 0 | counts in box are ≥ 0 and can be 0
blld-vending-2: coins are in cents and > 0 | item can be one that isn't sold
blld-vending-3: 0 ≤ len(purchases) ≤ 1000 | every day starts with a fresh machine
xc16: prices are > 0 | counts in coins are ≥ 0 | every item asked for is one that is sold
x2: 1 ≤ capacity ≤ 3000 | up to 2 × 10⁵ calls | get and put must be O(1)
ld29: 0 ≤ capacity ≤ 10⁴ | up to 2 × 10⁵ calls | with capacity 0 nothing is ever stored
lo18: 1 ≤ capacity ≤ 1000 | 0 ≤ len(ops) ≤ 10⁴
blld-lru-1: 0 ≤ len(trace) ≤ 10⁴ | 1 ≤ capacity ≤ 1000
blld-lru-2: 0 ≤ len(trace) ≤ 10⁴ | 1 ≤ capacity ≤ 1000
blld-lru-3: 0 ≤ len(ops) ≤ 10⁴ | 1 ≤ capacity ≤ 1000 | ttl > 0 | times never go back
xc27: 1 ≤ capacity ≤ 3000 | get and put must be O(1)
ld9: a drink can be wrapped any number of times | the same decorator can be used twice
zl6: data is text, in any language | decorators can be stacked in any order
lo32: times ≥ 1 | memo only gets arguments that can be dict keys
blld-decorator-1: text can be empty | wrappers can be stacked
blld-decorator-2: text can have empty lines | wrappers can be stacked in any order
blld-decorator-3: steps can be empty | a step is a name, or a tuple of a name and its arguments | a name can be one that isn't known
xc8: wrappers can be stacked in any order | keys can be dict keys
ld10: an action can come at any time, also when it isn't allowed
zl7: role is "author", "editor" or "admin" | an action can come at any time, also when it isn't allowed
lo3: 0 ≤ len(events) ≤ 1000 | an event can be one that isn't allowed in the current state
blld-state-1: state, action and role are text | the combination can be one that isn't allowed
blld-state-2: 0 ≤ len(actions) ≤ 1000 | an action can be one that isn't allowed
blld-state-3: an action can come at any time, also when it isn't allowed
xc9: an event can come at any time, also when it isn't allowed
ld11: amount_dollars > 0, with at most 2 decimals
zl8: the text of the third vendor always looks like "T=21.5C"
lo24: provider can be one that isn't known | amounts have at most 2 decimals
blld-adapter-1: the reading is a number and can be negative
blld-adapter-2: the XML is always valid | name and age can be missing
blld-adapter-3: every name on the right side is a method of obj
xc10: prefs can be empty | every channel in prefs has an address in the user dict
ld32: ttl > 0 | now is in seconds and never goes back
zl26: a user can be missing from roles | a call can be one the user isn't allowed to make
lo49: ttl > 0 | the clock never goes back | the service can raise an error
blld-proxy-1: loader can be slow, so call it at most once per image
blld-proxy-2: obj can have attributes that aren't methods
blld-proxy-3: writes is a tuple of the first letters of method names that change things
xc30: ttl > 0 | the clock never goes back
ld12: 0 ≤ pos ≤ len(text) | n ≥ 0 | undo and redo can come when there's nothing to do
ld13: 1 ≤ sev ≤ 5 | a chain has at least one handler
lo35: 0 ≤ pos ≤ len(text) | n ≥ 0 | a Macro can have any commands inside
blld-command-1: 0 ≤ level ≤ 100
blld-command-2: slot can be empty | undo can come when there's nothing left to undo
blld-command-3: 0 ≤ level ≤ 100 | a Scene can have several commands for the same light
xc11: 0 ≤ pos ≤ len(text) | undo and redo can come when there's nothing to do
ld30: rows can be empty | all rows have the same keys
zl24: every line has as many values as the header | the email can be missing or empty
lo47: a test method takes no arguments | a test can raise any error
blld-template-1: at least one player | max_turns ≥ 1 | moves has enough numbers for the game
blld-template-2: at least one player | length ≥ 1 | rolls has enough numbers for the game
blld-template-3: at least one player | length ≥ 1 | rolls has enough numbers for the game
xc28: rows can be empty | only the hooks and steps may be overridden, never render
ld31: size ≥ 0 | a folder can be empty | folders can be nested
zl25: salary ≥ 0 | a team can be empty | teams can be nested
lo19: price ≥ 0 | a group can be empty | groups can be nested
lo48: every variable in the tree is in env | numbers can be negative
blld-composite-1: price ≥ 0 | 0 ≤ discount ≤ 100 | a bundle can be empty
blld-composite-2: a product can appear several times | bundles can be nested
blld-composite-3: depth ≥ 0 | bundles can be nested
xc29: size ≥ 0 | a folder can be empty | folders can be nested
ld14: key can be one that was never written | expected_version ≥ 0
zl11: a thread holds or waits for the lock at most once at a time | only a thread that holds the lock releases it
lo4: 0 ≤ len(schedule) ≤ 1000 | schedule has only A and B, each an even number of times
blld-concurrency-1: a thread waits for at most one lock | a lock in waits can be one nobody holds
blld-concurrency-2: a thread waits for at most one lock | there can be several separate cycles
blld-concurrency-3: a path takes each lock at most once | up to 100 paths
xc13: n ≥ 1 | qty ≥ 0 | retries ≥ 1 | another buyer can change the stock at any time
ld18: size is "S", "M" or "L" | now is in hours and never goes back
zl15: n ≥ 1 | day never goes back | pickup gets a locker that is in use
lo8: 0 ≤ len(free) ≤ 1000 | size is "S", "M" or "L" | numbers can have several digits
lo39: size is "S", "M" or "L" | a station can have no free lockers | there can be no stations
blld-locker-1: every side is > 0 | the parcel can be turned in any direction
blld-locker-2: every side is > 0 | there can be no boxes
blld-locker-3: 0 ≤ len(parcels) ≤ 1000 | counts are ≥ 0 | counts can leave out boxes
xc17: size is "S", "M" or "L" | ttl > 0 | code can be one that isn't known
ld19: 0 ≤ len(requests) ≤ 1000 | floors can be requested twice | direction is "up" or "down"
zl16: at least one elevator | direction is "up", "down" or "idle" | call_dir is "up" or "down"
lo9: 0 ≤ len(stops) ≤ 1000 | the same floor can come twice in a row
lo40: 0 ≤ len(requests) ≤ 1000 | time ≥ 0 | direction is "up" or "down"
blld-elevator-1: direction is "up" or "down" | requests can be empty
blld-elevator-2: 0 ≤ load ≤ capacity | 0 ≤ len(queue) ≤ 1000 | weights are > 0
blld-elevator-3: 0 ≤ len(stops) ≤ 1000 | floors are whole numbers
xc18: floors are whole numbers | there can be no stops
ld20: 1 ≤ n_players ≤ 10 | every roll is ≥ 1 | a jump never ends at the start of another jump
zl17: 1 ≤ width, height ≤ 100 | food can be empty | d is one of U, D, L and R
lo10: size ≥ 1 | 1 ≤ roll ≤ 6 | a jump never ends at the start of another jump
lo41: 0 ≤ size ≤ 100 | a jump never ends at the start of another jump
blld-snake-1: size ≥ 2 | jumps can break any of the rules
blld-snake-2: 1 ≤ size ≤ 100 | no jump ends on the start of another jump | the start square 0 isn't part of the answer
blld-snake-3: size ≥ 1 | 0 ≤ len(games) ≤ 1000 | a game can end before the player reaches size
xc19: at least one player | size ≥ 1 | dice is a function that returns a roll from 1 to 6
ld21: 1 ≤ n ≤ 100 | 0 ≤ row, col < n | every move is on a free cell
ld22: 4 ≤ rows, cols ≤ 100 | 0 ≤ column < cols | a move can be into a full column
lo11: the board is 3 × 3 | every cell is "X", "O" or "." | at most one player has three in a row
lo42: board has exactly 9 characters | the game isn't over yet | at least two squares are taken
blld-tictactoe-1: 1 ≤ k ≤ 10 | all rows have the same length | both players can have k in a row
blld-tictactoe-2: 1 ≤ rows, cols ≤ 20 | k ≥ 1 | a move can be one that isn't allowed
blld-tictactoe-3: 1 ≤ k ≤ 10 | all rows have the same length | nobody has won yet
xc20: 1 ≤ n ≤ 100 | a move can be one that isn't allowed
ld33: square is from "a1" to "h8" | own and enemy have no square in common
zl27: the king of that colour is on the board | color is "white" or "black"
lo20: square is from "a1" to "h8"
blld-chess-1: row always describes exactly 8 squares
blld-chess-2: fen is always valid
blld-chess-3: color is "w" or "b" | there can be pawns at the edge of the board
xc31: squares are from "a1" to "h8" | color is "w" or "b"
ld23: 0 ≤ len(expenses) ≤ 1000 | amount > 0 | every expense has at least one participant
zl18: amounts are in whole cents and > 0 | the parts of a split can fail to add up: then an error is raised
lo12: amount ≥ 0, in whole cents | at least one person, all with different names
blld-splitwise-1: 0 ≤ len(expenses) ≤ 1000 | amounts are in whole cents | every expense has at least one participant
blld-splitwise-2: every currency is in rates | rates are > 0
blld-splitwise-3: person can be someone who appears in no expense
xc21: amounts are in whole cents | shares can fail to add up: then an error is raised
ld24: hold_minutes > 0 | now is in minutes and never goes back
zl19: 1 ≤ k ≤ 100 | all rows have the same length | there can be no free block
lo13: 1 ≤ rows ≤ 26 | 1 ≤ cols ≤ 100 | booked can be empty
blld-movie-1: row is one capital letter | 0 ≤ hour ≤ 23 | age ≥ 0
blld-movie-2: 0 ≤ len(tickets) ≤ 1000 | promo is None or "4for3"
blld-movie-3: open_ and close are on the same day | minutes > 0 | at least one film
xc22: hold_minutes > 0 | now is in minutes and never goes back
ld34: check_in < check_out, as day numbers | cancel can get a booking that doesn't exist
zl28: base ≥ 0 | nights and occupancy have the same length | 0 ≤ occupancy ≤ 100
lo21: check_in ≤ check_out | both are real dates
lo50: a room type can have 0 rooms | check-in is before check-out
blld-hotel-1: every ≥ 1 | last_cleaned_day ≤ today | there can be no rooms
blld-hotel-2: guest names are unique | there can be more guests than rooms
blld-hotel-3: capacity ≥ 0 | 0 ≤ tier ≤ 3 | there can be fewer guests than rooms
xc32: check_in and check_out are day numbers | bid can be one that was already cancelled
ld25: capacity ≥ 1 | rate > 0 | now never goes back
zl20: limit ≥ 1 | window_seconds > 0 | t never goes back
lo14: 0 ≤ len(times) ≤ 10⁵ | limit ≥ 1 | w ≥ 1 | times is sorted
lo43: capacity > 0 | refill_per_second > 0 | cost > 0 | now never goes back
blld-ratelimiter-1: 0 ≤ len(times) ≤ 10⁵ | limit ≥ 1 | window > 0 | times is sorted
blld-ratelimiter-2: 0 ≤ len(times) ≤ 10⁵ | capacity ≥ 1 | rate > 0 | times is sorted
blld-ratelimiter-3: limit ≥ 1 | every user is in offsets | offsets can be negative
xc23: capacity ≥ 1 | rate > 0 | now never goes back
ld26: level is DEBUG, INFO, WARNING or ERROR | there can be no handlers
zl21: max_bytes ≥ 1 | backups ≥ 1 | a line can be longer than max_bytes
lo15: 0 ≤ len(lines) ≤ 10⁵ | every line starts with a known level
lo44: names have parts separated by dots | level is DEBUG, INFO, WARNING, ERROR or None
blld-logger-1: record can miss fields of the pattern | pattern can have no fields
blld-logger-2: line can be empty | every field looks like key=value
blld-logger-3: a record can miss the field | there can be several filters, or none
xc24: level is DEBUG, INFO, WARNING or ERROR | a dropped message must not be built
ld27: 0 ≤ amount ≤ 10⁴ | counts are ≥ 0 | don't change notes
zl22: amounts are > 0 | a call can come when there's no session
lo16: 0 ≤ len(entries) ≤ 100 | max_tries ≥ 1
lo45: 0 ≤ amount ≤ 10⁴ | counts are ≥ 0 | don't change stock
blld-atm-1: balance ≥ 0 | used_today ≥ 0 | amount can be 0, negative or not a multiple of 10
blld-atm-2: 0 ≤ len(txns) ≤ 1000 | days never go back | deposits are > 0
blld-atm-3: a note can be in only one of the inputs | counts are ≥ 0
xc25: amount > 0 | counts of notes are ≥ 0 | withdraw can come when nobody is logged in
ld28: max_per_user ≥ 0 | a user in events can be missing from users
zl23: channel is "sms", "push" or "email" | data can miss a name: then an error is raised
lo17: names have only letters, digits and _ | data can miss a name
lo46: 0 ≤ hour ≤ 23 | events come in time order | quiet hours can cross midnight
blld-notify-1: tries ≥ 1 | outcomes can miss a channel or an attempt
blld-notify-2: window > 0 | events come in time order | priority is "high" or "low"
blld-notify-3: 0 ≤ start < end ≤ 24 | offset can be negative
xc26: 0 ≤ hour ≤ 23 | a user can be missing from prefs | the same event can come twice
xf33: n ≥ 0 | 2 ≤ base ≤ 16 | values ≥ 1 | ch is one character
xf48: 1 ≤ bits ≤ 64 | n can be negative | 0 ≤ lo ≤ hi < 2³¹
xf34: bits are 0 or 1 | 0 ≤ x, y < 2ⁿ | n ≥ 1
xf35: gates and inputs are 0 or 1 | exactly one network may conduct; anything else is an error
xf37: every address is a whole number | the program can loop forever: then an error is raised
xf36: area_mm2 > 0 | d0 ≥ 0 | n ≥ 1
xf38: addr ≥ 0 | line, sets and ways are ≥ 1 | addrs can be empty
xf39: 0 ≤ bank < banks | every bank starts without an open row
xf40: rpm, mb_s and iops are > 0 | sizes are ≥ 0 | wa ≥ 1 | host_gb and host_gb_per_day are > 0
xf41: n_threads ≥ 0 | a warp is 32 threads; the last one can be smaller
xf45: 0 ≤ raw < 2^bits | 0 ≤ compare ≤ top + 1 | baud > 0 | bit numbers start at 0
xf1: pid can be one that doesn't exist | the system call can be one that isn't known
xf2: pid 1 always exists and never exits | ppid is a living process
xf14: cap ≥ 1 | n ≥ 0 | write can get more data than fits
xf12: field ≥ 1, and every line has that field | n ≥ 0
xf16: quota > 0 | limit > 0 | allocations come in time order
xf3: tasks can be empty | waits can be empty (the total is then 0) and are ≥ 0 | 0 ≤ p ≤ 1 | n ≥ 1
xf4: n ≥ 0 | balance ≥ 0 | another thread can change the cell between a read and a write
xf7: 0 ≤ len(bursts) ≤ 1000 | burst ≥ 1 | q ≥ 1 | names are unique
xf9: limit ≥ 1 | n ≥ 1 | release gets a block that is in use
xf11: names are unique in the directory | a symbolic link can point to a name that doesn't exist
xf5: n ≥ 1 | cap ≥ 1 | nothing may block: return at once
xf6: src ≠ dst | a thread takes each lock at most once
xf8: vaddr ≥ 0 | page_size ≥ 1 | frames ≥ 1
xf10: cap ≥ 1 | s can be longer than cap | close can be called with nothing in the buffer
xf15: a ready descriptor can be one nobody registered | n ≥ 1
xf13: a stage can be missing from trusted | every dependency is also a key of deps | the services can depend on each other in a circle: then raise ValueError
xf17: size ≥ 1 | packets can come in any order, twice, or not at all | ttl ≥ 1
xf18: base is always a full URL | a path can have too many ..
xf19: stack has only protocols from LAYER | payload ≥ 1
xf20: addresses are valid IPv4 | 0 ≤ prefix ≤ 32, and up to 30 for usable_range
xf21: ttl > 0 | now never goes back | CNAMEs can point in a circle
xf22: n ≥ 0 | window ≥ 1 | a segment is lost at most once
xf24: raw is always a complete response | the body can be empty
xf31: a request can come without a user, a body or headers | the item can be one that doesn't exist
xf23: idle_timeout > 0 | now never goes back | there can be several idle connections to a host
xf26: p is a prime number | the numbers are far too small for real use | a record can be changed on the way
xf30: at least one backend | all backends can be down | don't change the caller's headers
xf32: tls can be missing: then the check was plain HTTP | 1 ≤ port ≤ 65535
xf25: both tables start empty | the same pair can come many times
xf27: a chunk can end in the middle of a line | recv can return less than you asked for
xf28: timeout > 0 | t never goes back | several private hosts can use the same port
xf29: 0 ≤ prefix ≤ 32 | ttl ≥ 1 | routes can send a packet in a circle
`);
