// LLD designs: full runnable code + talk-through prompts
{
D({id:"parking",t:"Parking lot",pr:1,blurb:"The most asked LLD question. Levels, spot sizes, tickets, fees.",
req:R`# Requirements
# 1. Lot has multiple levels; each level has spots of size SMALL / MEDIUM / LARGE
# 2. Vehicles: BIKE, CAR, TRUCK. Bike fits any spot, car MEDIUM/LARGE, truck only LARGE
# 3. park(vehicle) -> best-fitting free spot + a ticket (or "full")
# 4. unpark(ticket) -> free the spot and return the fee
# 5. Fee per started hour, rate depends on vehicle type (pricing may change later)
# Out of scope: payments, login, reservations, multiple lots`,
out:`Enums:  VehicleType {BIKE, CAR, TRUCK}    SpotSize {SMALL, MEDIUM, LARGE}
Vehicle        plate, type
ParkingSpot    id, size, vehicle        + is_free()  park(v)  leave()
Level          number, spots            + find_spot(vehicle_type)
Ticket         id, vehicle, spot, entry_time
FeeStrategy    (abstract) + fee(ticket, exit_time)   <-- HourlyFee
ParkingLot     levels, fee_strategy, active{id: Ticket}
               + park(vehicle) -> Ticket|None   + unpark(ticket_id) -> fee
HAS-A: ParkingLot -> Level -> ParkingSpot      IS-A: HourlyFee -> FeeStrategy`,
eli5:`The lot is a building (ParkingLot) with floors (Level), each with painted boxes (ParkingSpot) in three sizes. A guard finds the smallest box that fits, writes a Ticket, and on exit asks the price calculator (FeeStrategy) what to charge.`,
code:R`from enum import Enum
from abc import ABC, abstractmethod
from datetime import datetime, timedelta
import itertools
import math

class VehicleType(Enum):
    BIKE = 1
    CAR = 2
    TRUCK = 3

class SpotSize(Enum):
    SMALL = 1
    MEDIUM = 2
    LARGE = 3

# Which spot sizes each vehicle may use, best fit first
FITS = {
    VehicleType.BIKE:  [SpotSize.SMALL, SpotSize.MEDIUM, SpotSize.LARGE],
    VehicleType.CAR:   [SpotSize.MEDIUM, SpotSize.LARGE],
    VehicleType.TRUCK: [SpotSize.LARGE],
}

class Vehicle:
    def __init__(self, plate, vtype):
        self.plate = plate
        self.type = vtype

class ParkingSpot:
    def __init__(self, spot_id, size):
        self.id = spot_id
        self.size = size
        self.vehicle = None

    def is_free(self):
        return self.vehicle is None

    def park(self, vehicle):
        self.vehicle = vehicle

    def leave(self):
        self.vehicle = None

class Level:
    def __init__(self, number, spots):
        self.number = number
        self.spots = spots

    def find_spot(self, vtype):
        for size in FITS[vtype]:              # smallest fitting size first
            for spot in self.spots:
                if spot.size == size and spot.is_free():
                    return spot
        return None

class Ticket:
    _ids = itertools.count(1)
    def __init__(self, vehicle, spot, entry_time):
        self.id = next(Ticket._ids)
        self.vehicle = vehicle
        self.spot = spot
        self.entry_time = entry_time

class FeeStrategy(ABC):                       # Strategy pattern
    @abstractmethod
    def fee(self, ticket, exit_time):
        pass

class HourlyFee(FeeStrategy):
    RATES = {VehicleType.BIKE: 10, VehicleType.CAR: 20, VehicleType.TRUCK: 50}

    def fee(self, ticket, exit_time):
        seconds = (exit_time - ticket.entry_time).total_seconds()
        hours = max(1, math.ceil(seconds / 3600))
        return hours * self.RATES[ticket.vehicle.type]

class ParkingLot:
    def __init__(self, levels, fee_strategy):
        self.levels = levels
        self.fee_strategy = fee_strategy
        self.active = {}                      # ticket_id -> Ticket

    def park(self, vehicle, now=None):
        now = now or datetime.now()
        for level in self.levels:
            spot = level.find_spot(vehicle.type)
            if spot:
                spot.park(vehicle)
                ticket = Ticket(vehicle, spot, now)
                self.active[ticket.id] = ticket
                return ticket
        return None

    def unpark(self, ticket_id, now=None):
        now = now or datetime.now()
        ticket = self.active.pop(ticket_id, None)
        if ticket is None:
            raise ValueError("Invalid ticket")
        ticket.spot.leave()
        return self.fee_strategy.fee(ticket, now)

    def free_spots(self):
        return sum(1 for lv in self.levels for s in lv.spots if s.is_free())

# ---------------- demo ----------------
def make_level(n, small, medium, large):
    spots = []
    for size, count in [(SpotSize.SMALL, small), (SpotSize.MEDIUM, medium), (SpotSize.LARGE, large)]:
        for i in range(count):
            spots.append(ParkingSpot(f"L{n}-{size.name[0]}{i + 1}", size))
    return Level(n, spots)

lot = ParkingLot([make_level(1, 1, 1, 1), make_level(2, 0, 2, 0)], HourlyFee())
t0 = datetime(2026, 3, 10, 9, 0)
car = Vehicle("CAR-1234", VehicleType.CAR)
t1 = lot.park(car, t0)
print("Car parked at", t1.spot.id, "with ticket", t1.id)
truck = Vehicle("TRUCK-0001", VehicleType.TRUCK)
print("Truck parked at", lot.park(truck, t0).spot.id)
print("Second truck:", lot.park(Vehicle("TRUCK-0002", VehicleType.TRUCK), t0))
print("Free spots:", lot.free_spots())
print("Car pays:", lot.unpark(t1.id, t0 + timedelta(hours=2, minutes=10)))
try:
    lot.unpark(999)
except ValueError as e:
    print("Error:", e)`,
follow:[["Two cars try to take the last spot at the same time?","Race condition. Wrap find-spot-and-park in a lock (threading.Lock) so only one request runs it at a time. In a distributed system, use a DB transaction or row lock on the spot."],["Add electric-vehicle spots?","Add EV to the enums and one entry to FITS. ParkingLot doesn't change (open/closed). Charging cost → a new FeeStrategy."],["Weekend pricing?","New WeekendFee(FeeStrategy); choose the strategy by day."],["Display boards showing free spots per level?","Observer: the lot notifies subscribed boards on park/unpark."],["Store it in a database?","Tables for levels, spots, tickets with foreign keys; repository classes isolate DB code."]]});

D({id:"library",t:"Library management",pr:1,blurb:"Books vs copies, members, loans, fines.",
req:R`# Requirements
# 1. A book (title/author/ISBN) can have many physical copies
# 2. Members search by title or author
# 3. Members borrow a copy (max 3 at a time), loan lasts 14 days
# 4. Return a copy -> fine of 5 per late day
# Out of scope: reservations, payments, login`,
out:`Book       isbn, title, author
BookCopy   id, book, borrowed_by (Member | None)
Member     id, name, loans[]         + can_borrow()
Loan       copy, member, due
Library    copies{id: BookCopy}, members{id: Member}
           + search(text)  + checkout(copy_id, member_id, today)  + return_copy(copy_id, today) -> fine`,
eli5:`One title like "Clean Code" can have three physical copies on the shelf. You borrow a COPY, not the idea of the book — that's why Book and BookCopy are separate classes. Interviewers watch for this.`,
code:R`from datetime import date, timedelta

class Book:
    def __init__(self, isbn, title, author):
        self.isbn, self.title, self.author = isbn, title, author

class BookCopy:
    def __init__(self, copy_id, book):
        self.id = copy_id
        self.book = book
        self.borrowed_by = None

class Member:
    MAX_BOOKS = 3
    def __init__(self, member_id, name):
        self.id, self.name = member_id, name
        self.loans = []

    def can_borrow(self):
        return len(self.loans) < self.MAX_BOOKS

class Loan:
    def __init__(self, copy, member, start, days=14):
        self.copy, self.member = copy, member
        self.due = start + timedelta(days=days)

class Library:
    FINE_PER_DAY = 5
    def __init__(self):
        self.copies = {}
        self.members = {}

    def add_copy(self, copy):
        self.copies[copy.id] = copy

    def add_member(self, member):
        self.members[member.id] = member

    def search(self, text):
        text = text.lower()
        return [c for c in self.copies.values()
                if text in c.book.title.lower() or text in c.book.author.lower()]

    def checkout(self, copy_id, member_id, today):
        copy, member = self.copies[copy_id], self.members[member_id]
        if copy.borrowed_by is not None:
            raise ValueError("Copy already borrowed")
        if not member.can_borrow():
            raise ValueError("Borrow limit reached")
        loan = Loan(copy, member, today)
        copy.borrowed_by = member
        member.loans.append(loan)
        return loan

    def return_copy(self, copy_id, today):
        copy = self.copies[copy_id]
        member = copy.borrowed_by
        if member is None:
            raise ValueError("Copy is not borrowed")
        loan = next(l for l in member.loans if l.copy is copy)
        member.loans.remove(loan)
        copy.borrowed_by = None
        late_days = max(0, (today - loan.due).days)
        return late_days * self.FINE_PER_DAY

# ---------------- demo ----------------
lib = Library()
book = Book("978-0132350884", "Clean Code", "Robert Martin")
lib.add_copy(BookCopy("C1", book))
lib.add_copy(BookCopy("C2", book))
lib.add_member(Member("M1", "Ana"))
loan = lib.checkout("C1", "M1", date(2026, 3, 1))
print("Due:", loan.due)
print("On shelf:", [c.id for c in lib.search("clean") if c.borrowed_by is None])
try:
    lib.checkout("C1", "M1", date(2026, 3, 2))
except ValueError as e:
    print("Error:", e)
print("Fine:", lib.return_copy("C1", date(2026, 3, 18)))`,
follow:[["Members can reserve a borrowed book?","reservations: dict ISBN → deque of members. On return, notify the first in line (Observer)."],["Students 3 books, faculty 10?","MembershipType enum mapped to limits (simplest), or Member subclasses overriding MAX_BOOKS."],["Search is slow with a million books?","Index: dict from each lowercase title word → set of ISBNs, maintained on add."]]});

D({id:"vending",t:"Vending machine",pr:1,blurb:"States (idle / has money), stock, change. Introduces the State pattern.",
req:R`# Requirements
# 1. Products with a code, price and stock
# 2. Insert money (any amount > 0), select a product, receive the product and change
# 3. Cancel -> refund the balance
# 4. Clear messages for: no money, sold out, not enough money
# Out of scope: coin denominations, card payments`,
out:`State enum   IDLE, HAS_MONEY
Product      code, name, price
VendingMachine  stock{code: [Product, qty]}, balance, state
                + add_product(p, qty)  + insert_money(x)  + select(code)  + cancel()`,
eli5:`The machine has moods. Idle: "insert money". Has money: "pick something". What a button does depends on the mood — that's "state".`,
code:R`from enum import Enum

class State(Enum):
    IDLE = "idle"
    HAS_MONEY = "has_money"

class Product:
    def __init__(self, code, name, price):
        self.code, self.name, self.price = code, name, price

class VendingMachine:
    def __init__(self):
        self.stock = {}              # code -> [Product, quantity]
        self.balance = 0
        self.state = State.IDLE

    def add_product(self, product, qty):
        if product.code in self.stock:
            self.stock[product.code][1] += qty
        else:
            self.stock[product.code] = [product, qty]

    def insert_money(self, amount):
        if amount <= 0:
            raise ValueError("Amount must be positive")
        self.balance += amount
        self.state = State.HAS_MONEY

    def select(self, code):
        if self.state != State.HAS_MONEY:
            return "Insert money first"
        if code not in self.stock or self.stock[code][1] == 0:
            return "Sold out"
        product = self.stock[code][0]
        if self.balance < product.price:
            return f"Need {product.price - self.balance} more"
        self.stock[code][1] -= 1
        change = self.balance - product.price
        self.balance = 0
        self.state = State.IDLE
        return f"Dispensed {product.name}, change {change}"

    def cancel(self):
        refund, self.balance = self.balance, 0
        self.state = State.IDLE
        return refund

vm = VendingMachine()
vm.add_product(Product("A1", "Chips", 20), 2)
vm.add_product(Product("B1", "Juice", 35), 0)
print(vm.select("A1"))
vm.insert_money(10)
print(vm.select("A1"))
vm.insert_money(20)
print(vm.select("A1"))
vm.insert_money(50)
print(vm.select("B1"))
print("Refund:", vm.cancel())`,
follow:[["More states (dispensing, maintenance)?","Switch to the State pattern: one class per state, each implementing insert_money/select/cancel. See Design patterns → State."],["Exact coins for change?","A coin inventory dict + greedy change-making from largest coin (or a Chain of Responsibility like the ATM)."],["Two people press buttons at once?","One machine = one user; but guard balance/stock updates with a lock if accessed concurrently."]]});

D({id:"locker",t:"Amazon Locker",pr:1,blurb:"Assign a package to the smallest fitting locker, pickup code, expiry.",
req:R`# Requirements
# 1. A location has lockers of size SMALL / MEDIUM / LARGE
# 2. assign(package) -> smallest free locker that fits + a 6-digit pickup code
# 3. pickup(code) -> opens the locker, returns the package, frees the locker
# 4. Packages not picked up within 3 days are returned (expire)
# Out of scope: notifications (mention Observer), payments, multiple locations`,
out:`Size enum      SMALL, MEDIUM, LARGE
Package        id, size
Locker         id, size, package, code, expires_at   + is_free()
LockerLocation lockers[], by_code{code: Locker}
               + assign(package, now) -> (locker_id, code)
               + pickup(code, now) -> Package
               + expire(now) -> [returned packages]`,
eli5:`Like a wall of post boxes. A delivery person puts your parcel in the smallest box it fits, the machine gives you a secret code, and the box opens only for that code.`,
code:R`from enum import Enum
import random

class Size(Enum):
    SMALL = 1
    MEDIUM = 2
    LARGE = 3

class Package:
    def __init__(self, pid, size):
        self.id, self.size = pid, size

class Locker:
    def __init__(self, lid, size):
        self.id, self.size = lid, size
        self.package = None
        self.code = None
        self.expires_at = None

    def is_free(self):
        return self.package is None

class LockerLocation:
    HOLD_DAYS = 3

    def __init__(self, lockers, seed=None):
        self.lockers = sorted(lockers, key=lambda l: l.size.value)  # small first
        self.by_code = {}
        self.rng = random.Random(seed)

    def _new_code(self):
        while True:
            code = f"{self.rng.randint(0, 999999):06d}"
            if code not in self.by_code:
                return code

    def assign(self, package, now):
        for locker in self.lockers:                     # best fit = smallest first
            if locker.is_free() and locker.size.value >= package.size.value:
                locker.package = package
                locker.code = self._new_code()
                locker.expires_at = now + self.HOLD_DAYS
                self.by_code[locker.code] = locker
                return locker.id, locker.code
        raise RuntimeError("No locker available for this size")

    def pickup(self, code, now):
        locker = self.by_code.get(code)
        if locker is None or now > locker.expires_at:
            raise ValueError("Invalid or expired code")
        package = locker.package
        self._free(locker)
        return package

    def expire(self, now):
        returned = []
        for locker in self.lockers:
            if not locker.is_free() and now > locker.expires_at:
                returned.append(locker.package.id)
                self._free(locker)
        return returned

    def _free(self, locker):
        del self.by_code[locker.code]
        locker.package = locker.code = locker.expires_at = None

# ---------------- demo (time in days) ----------------
loc = LockerLocation([Locker("S1", Size.SMALL), Locker("M1", Size.MEDIUM), Locker("L1", Size.LARGE)], seed=1)
lid, code = loc.assign(Package("P1", Size.SMALL), now=0)
print("P1 ->", lid, "code", code)
lid2, code2 = loc.assign(Package("P2", Size.SMALL), now=0)
print("P2 ->", lid2, "(small full, uses next size up)")
print("Picked up:", loc.pickup(code, now=1).id)
try:
    loc.pickup(code, now=1)
except ValueError as e:
    print("Error:", e)
print("Returned after expiry:", loc.expire(now=5))`,
follow:[["Notify the customer when the package arrives?","Observer: LockerLocation publishes 'assigned' events; a NotificationService (email/SMS strategies) subscribes."],["Many locations?","LockerService holds locations; choose by distance from the delivery address (Strategy)."],["Two deliveries grab the same locker?","Lock around find-and-assign, or optimistic locking with a version column in the DB."],["Make the code secure?","Use secrets.randbelow, store a hash of the code, limit failed attempts."]]});

D({id:"elevator",t:"Elevator system",pr:2,blurb:"Multiple elevators, requests, a dispatcher strategy, simulated time steps.",
req:R`# Requirements
# 1. A building with N floors and M elevators
# 2. call(floor): someone presses the button on a floor -> controller picks an elevator
# 3. select_floor(elevator, floor): someone inside presses a floor
# 4. Elevators keep going in one direction while they have stops that way (SCAN)
# 5. Time is simulated with step() ticks
# Out of scope: weight limits, emergency, doors`,
out:`Direction enum   UP, DOWN, IDLE
Elevator         id, floor, direction, stops:set   + add_stop(f)  + step()
SelectionStrategy (abstract) + choose(elevators, floor)  <-- NearestElevator
Controller       elevators[], strategy   + call(floor)  + select_floor(eid, floor)  + step()`,
eli5:`Each lift remembers which floors it must stop at. It keeps moving the same way until there's nothing left in that direction, then turns around. A dispatcher decides which lift answers a call.`,
code:R`from enum import Enum
from abc import ABC, abstractmethod

class Direction(Enum):
    UP = 1
    DOWN = -1
    IDLE = 0

class Elevator:
    def __init__(self, eid, floors):
        self.id = eid
        self.floor = 0
        self.direction = Direction.IDLE
        self.stops = set()
        self.floors = floors

    def add_stop(self, floor):
        if not 0 <= floor < self.floors:
            raise ValueError("No such floor")
        if floor == self.floor and self.direction == Direction.IDLE:
            print(f"  E{self.id}: doors open at {floor}")
            return
        self.stops.add(floor)
        self._update_direction()

    def _update_direction(self):
        above = any(f > self.floor for f in self.stops)
        below = any(f < self.floor for f in self.stops)
        if self.direction == Direction.UP and above:
            return
        if self.direction == Direction.DOWN and below:
            return
        self.direction = Direction.UP if above else Direction.DOWN if below else Direction.IDLE

    def step(self):
        if self.direction == Direction.IDLE:
            return
        self.floor += self.direction.value
        if self.floor in self.stops:
            self.stops.remove(self.floor)
            print(f"  E{self.id}: stops at floor {self.floor}")
        self._update_direction()

class SelectionStrategy(ABC):
    @abstractmethod
    def choose(self, elevators, floor):
        pass

class NearestElevator(SelectionStrategy):
    def choose(self, elevators, floor):
        def cost(e):
            away = ((e.direction == Direction.UP and floor < e.floor) or
                    (e.direction == Direction.DOWN and floor > e.floor))
            return abs(e.floor - floor) + (100 if away else 0) + len(e.stops)
        return min(elevators, key=cost)

class Controller:
    def __init__(self, n_elevators, floors, strategy=None):
        self.elevators = [Elevator(i, floors) for i in range(n_elevators)]
        self.strategy = strategy or NearestElevator()

    def call(self, floor):
        e = self.strategy.choose(self.elevators, floor)
        e.add_stop(floor)
        return e.id

    def select_floor(self, eid, floor):
        self.elevators[eid].add_stop(floor)

    def step(self):
        for e in self.elevators:
            e.step()

# ---------------- demo ----------------
c = Controller(2, 10)
print("call(5) handled by E", c.call(5))
print("call(3) handled by E", c.call(3))
for t in range(1, 6):
    print(f"tick {t}")
    c.step()
c.select_floor(1, 0)
print("E1 passenger pressed 0")
for t in range(6, 9):
    print(f"tick {t}")
    c.step()
print("Final floors:", [e.floor for e in c.elevators])`,
follow:[["Peak-hour optimisation?","Swap the SelectionStrategy (e.g. zone-based) without touching Controller."],["Elevator states (moving, doors open, maintenance)?","State pattern per elevator."],["Real concurrency?","Each elevator in its own thread consuming a request queue; controller pushes requests."]]});

D({id:"snake",t:"Snake and ladder",pr:2,blurb:"Board, dice, players, turns.",
req:R`# Requirements
# 1. Board of size N (e.g. 100) with snakes (head -> tail) and ladders (bottom -> top)
# 2. 2+ players take turns rolling a dice
# 3. Must land exactly on N to win; overshoot = stay
# 4. Print each move; stop when someone wins`,
out:`Dice     count, rng          + roll()
Board    size, jumps{start: end}  + next_position(pos, roll)
Player   name, position
Game     board, players (deque), dice, winner   + play_turn()  + play()`,
eli5:`Snakes and ladders are the same thing: "if you land here, jump there". So one dictionary of jumps handles both — a nice simplification to point out.`,
code:R`import random
from collections import deque

class Dice:
    def __init__(self, count=1, seed=None):
        self.count = count
        self.rng = random.Random(seed)

    def roll(self):
        return sum(self.rng.randint(1, 6) for _ in range(self.count))

class Board:
    def __init__(self, size, snakes, ladders):
        self.size = size
        self.jumps = {**snakes, **ladders}       # start -> end

    def next_position(self, pos, roll):
        target = pos + roll
        if target > self.size:
            return pos                            # must land exactly
        return self.jumps.get(target, target)

class Player:
    def __init__(self, name):
        self.name = name
        self.position = 0

class Game:
    def __init__(self, board, players, dice):
        self.board = board
        self.players = deque(players)
        self.dice = dice
        self.winner = None

    def play_turn(self):
        p = self.players.popleft()
        roll = self.dice.roll()
        old = p.position
        p.position = self.board.next_position(old, roll)
        note = ""
        if p.position < old + roll and p.position != old:
            note = " (snake!)"
        elif p.position > old + roll:
            note = " (ladder!)"
        msg = f"{p.name} rolled {roll}: {old} -> {p.position}{note}"
        if p.position == self.board.size:
            self.winner = p
            return msg + f"   {p.name} WINS"
        self.players.append(p)
        return msg

    def play(self, max_turns=200):
        while not self.winner and max_turns:
            print(self.play_turn())
            max_turns -= 1

board = Board(30, snakes={27: 5, 21: 9, 17: 4, 19: 7}, ladders={3: 22, 5: 8, 11: 26, 20: 29})
Game(board, [Player("Ana"), Player("Tom")], Dice(seed=7)).play()`,
follow:[["Crooked dice / two dice?","Dice as a Strategy: NormalDice, CrookedDice (only even), count parameter."],["Validate the board?","No jump starts at 1 or N, no snake head on a ladder bottom, no cycles."],["Undo a move?","Command pattern: store each move; undo pops it."]]});

D({id:"splitwise",t:"Splitwise (expense sharing)",pr:2,blurb:"Equal / exact / percent splits as strategies; netted balances.",
req:R`# Requirements
# 1. Users add an expense: who paid, amount, who shares it
# 2. Split types: EQUAL, EXACT amounts, PERCENT
# 3. Validate exact sums == total and percents == 100
# 4. Show who owes whom (netted: A owes B 30, not A owes B 100 and B owes A 70)`,
out:`User            id, name
Split (abstract) + shares(amount, users, values) -> {user: share}
   EqualSplit, ExactSplit, PercentSplit          (Strategy)
ExpenseManager   users{}, balance{(debtor, creditor): amount}
                 + add_expense(paid_by, amount, users, split, values)  + show()`,
eli5:`Everyone writes on a shared notepad who paid for what. The app keeps a running "who owes whom" sheet and cancels out debts in opposite directions.`,
code:R`from abc import ABC, abstractmethod
from collections import defaultdict

class User:
    def __init__(self, uid, name):
        self.id, self.name = uid, name

class Split(ABC):
    @abstractmethod
    def shares(self, amount, users, values):
        pass

class EqualSplit(Split):
    def shares(self, amount, users, values=None):
        each, left = divmod(amount, len(users))
        return {u: each + (i < left) for i, u in enumerate(users)}     # leftover cents: one each for the first users

class ExactSplit(Split):
    def shares(self, amount, users, values):
        if sum(values) != amount:
            raise ValueError("Exact amounts must add up to the total")
        return dict(zip(users, values))

class PercentSplit(Split):
    def shares(self, amount, users, values):
        if sum(values) != 100:
            raise ValueError("Percentages must add up to 100")
        result = {u: amount * p // 100 for u, p in zip(users, values)}
        for u in users[:amount - sum(result.values())]:                # leftover cents again
            result[u] += 1
        return result

class ExpenseManager:
    def __init__(self):
        self.users = {}
        self.balance = defaultdict(int)          # (debtor, creditor) -> cents

    def add_user(self, user):
        self.users[user.id] = user

    def add_expense(self, paid_by, amount, user_ids, split, values=None):
        for uid, share in split.shares(amount, user_ids, values).items():
            if uid == paid_by:
                continue
            reverse = self.balance[(paid_by, uid)]   # does payer already owe uid?
            if reverse >= share:
                self.balance[(paid_by, uid)] = reverse - share
            else:
                self.balance[(paid_by, uid)] = 0
                self.balance[(uid, paid_by)] += share - reverse

    def show(self):
        lines = [f"{self.users[a].name} owes {self.users[b].name}: {cents / 100:.2f}"
                 for (a, b), cents in self.balance.items() if cents]
        return lines or ["All settled"]

m = ExpenseManager()
for uid, name in [("u1", "Ana"), ("u2", "Tom"), ("u3", "Mia")]:
    m.add_user(User(uid, name))
m.add_expense("u1", 30000, ["u1", "u2", "u3"], EqualSplit())           # amounts in cents
m.add_expense("u2", 12000, ["u1", "u2"], ExactSplit(), [7000, 5000])
m.add_expense("u3", 20000, ["u1", "u3"], PercentSplit(), [25, 75])
print("\n".join(m.show()))
try:
    m.add_expense("u1", 10000, ["u1", "u2"], PercentSplit(), [50, 40])
except ValueError as e:
    print("Error:", e)`,
follow:[["Simplify debts across the group?","Compute each person's net balance; repeatedly match the biggest creditor with the biggest debtor (heaps)."],["Groups?","Group class holding members and its own ExpenseManager."],["Why whole cents and not floats?","As floats, 0.1 + 0.2 isn't exactly 0.3, so balances drift. With integers every cent is somewhere, and the code says who gets a leftover one."]]});

D({id:"movie",t:"Movie ticket booking",pr:2,blurb:"Shows, seats, temporary seat holds, no double booking.",
req:R`# Requirements
# 1. Movies play in shows (movie + screen + time)
# 2. Users see available seats and HOLD some for 5 minutes while paying
# 3. confirm() books held seats; expired holds are released
# 4. Two users must never book the same seat
# Out of scope: payment gateway details, pricing tiers`,
out:`SeatStatus enum  AVAILABLE, HELD, BOOKED
ShowSeat         seat_id, status, held_by, held_until
Show             id, movie, start, seats{seat_id: ShowSeat}
Booking          id, user, show_id, seats
BookingService   shows{}, lock   + available(show_id, now)  + hold(...)  + confirm(...)`,
eli5:`When you pick seats, they turn grey for 5 minutes just for you. Pay in time → they're yours. Don't → they turn green again for everyone else.`,
code:R`import threading
import itertools
from enum import Enum

class SeatStatus(Enum):
    AVAILABLE = "available"
    HELD = "held"
    BOOKED = "booked"

class ShowSeat:
    def __init__(self, seat_id):
        self.seat_id = seat_id
        self.status = SeatStatus.AVAILABLE
        self.held_by = None
        self.held_until = None

class Show:
    def __init__(self, show_id, movie, start, seat_ids):
        self.id, self.movie, self.start = show_id, movie, start
        self.seats = {s: ShowSeat(s) for s in seat_ids}

class Booking:
    _ids = itertools.count(1)
    def __init__(self, user, show_id, seats):
        self.id = next(Booking._ids)
        self.user, self.show_id, self.seats = user, show_id, seats

class BookingService:
    HOLD_SECONDS = 300

    def __init__(self):
        self.shows = {}
        self.lock = threading.Lock()          # one booking decision at a time

    def add_show(self, show):
        self.shows[show.id] = show

    def _release_expired(self, show, now):
        for s in show.seats.values():
            if s.status == SeatStatus.HELD and now >= s.held_until:
                s.status, s.held_by, s.held_until = SeatStatus.AVAILABLE, None, None

    def available(self, show_id, now):
        show = self.shows[show_id]
        with self.lock:
            self._release_expired(show, now)
            return [s.seat_id for s in show.seats.values() if s.status == SeatStatus.AVAILABLE]

    def hold(self, user, show_id, seat_ids, now):
        show = self.shows[show_id]
        with self.lock:
            self._release_expired(show, now)
            if any(show.seats[s].status != SeatStatus.AVAILABLE for s in seat_ids):
                return False                   # all-or-nothing
            for s in seat_ids:
                seat = show.seats[s]
                seat.status, seat.held_by = SeatStatus.HELD, user
                seat.held_until = now + self.HOLD_SECONDS
            return True

    def confirm(self, user, show_id, seat_ids, now):
        show = self.shows[show_id]
        with self.lock:
            self._release_expired(show, now)
            for s in seat_ids:
                seat = show.seats[s]
                if seat.status != SeatStatus.HELD or seat.held_by != user:
                    raise ValueError(f"Seat {s} is not held by {user}")
            for s in seat_ids:
                show.seats[s].status = SeatStatus.BOOKED
            return Booking(user, show_id, seat_ids)

# ---------------- demo (time in seconds) ----------------
svc = BookingService()
svc.add_show(Show("S1", "Interstellar", "18:00", ["A1", "A2", "A3"]))
print("Ana holds A1,A2:", svc.hold("ana", "S1", ["A1", "A2"], now=0))
print("Tom holds A2:", svc.hold("tom", "S1", ["A2"], now=10))
print("Ana confirms -> booking", svc.confirm("ana", "S1", ["A1", "A2"], now=60).id)
print("Tom holds A3:", svc.hold("tom", "S1", ["A3"], now=100))
print("Available at t=200:", svc.available("S1", now=200))
print("Available at t=500 (Tom's hold expired):", svc.available("S1", now=500))`,
follow:[["Across many servers?","The lock must live in the database: UPDATE seat SET status='HELD' WHERE id=? AND status='AVAILABLE' (atomic), or Redis locks with TTL."],["Pricing by seat type / time?","PricingStrategy."],["Send tickets by email?","Observer/NotificationService on booking confirmed."]]});

D({id:"ratelimiter",t:"Rate limiter",pr:1,blurb:"Token bucket and sliding window behind one interface.",
req:R`# Requirements
# 1. allow(client_id, now) -> True/False
# 2. Limits are per client
# 3. Support different algorithms (token bucket, sliding window) behind one interface
# Out of scope: distributed storage (mention Redis)`,
out:`RateLimiter (abstract)  + allow(client, now)
   TokenBucket(capacity, refill_per_sec)      state per client: tokens, last
   SlidingWindowLog(max_requests, window)     state per client: deque of times`,
eli5:`Token bucket: every client has a jar that refills with tokens slowly; each request takes a token; empty jar = wait. Sliding window: "no more than 3 requests in any 10 seconds".`,
code:R`from abc import ABC, abstractmethod
from collections import deque, defaultdict

class RateLimiter(ABC):
    @abstractmethod
    def allow(self, client, now):
        pass

class TokenBucket(RateLimiter):
    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.rate = refill_per_sec
        self.state = {}                        # client -> [tokens, last_time]

    def allow(self, client, now):
        tokens, last = self.state.get(client, [self.capacity, now])
        tokens = min(self.capacity, tokens + (now - last) * self.rate)   # refill
        if tokens >= 1:
            self.state[client] = [tokens - 1, now]
            return True
        self.state[client] = [tokens, now]
        return False

class SlidingWindowLog(RateLimiter):
    def __init__(self, max_requests, window):
        self.max, self.window = max_requests, window
        self.log = defaultdict(deque)

    def allow(self, client, now):
        q = self.log[client]
        while q and q[0] <= now - self.window:
            q.popleft()
        if len(q) < self.max:
            q.append(now)
            return True
        return False

def demo(limiter, name):
    times = [0, 0.1, 0.2, 0.3, 1.5, 3.0]
    print(name, [limiter.allow("user1", t) for t in times], "| other client:", limiter.allow("user2", 0.3))

demo(TokenBucket(capacity=3, refill_per_sec=1), "TokenBucket(3, 1/s)  ")
demo(SlidingWindowLog(max_requests=3, window=1), "SlidingWindow(3 per 1s)")`,
follow:[["Many servers?","Store counters in Redis (INCR with EXPIRE, or a Lua script for token bucket) so all servers share limits."],["Which algorithm?","Token bucket allows short bursts; sliding window is precise but stores timestamps; fixed window is simplest but bursty at edges."],["Different limits per plan?","A config map plan → limiter parameters; Factory creates the right limiter."]]});

D({id:"logger",t:"Logging framework",pr:2,blurb:"Singleton + log levels + pluggable handlers (Observer/Strategy).",
req:R`# Requirements
# 1. One logger for the whole app (Singleton)
# 2. Levels DEBUG < INFO < WARNING < ERROR; ignore messages below the configured level
# 3. Pluggable outputs: console, in-memory (file/remote later)
# 4. Each record has a timestamp, level and message`,
out:`Level enum      DEBUG, INFO, WARNING, ERROR
LogRecord       time, level, message
Handler (abstract) + emit(record)  <-- ConsoleHandler, MemoryHandler
Logger (Singleton) level, handlers[]   + add_handler()  + log()  + debug/info/warning/error()`,
eli5:`One loudspeaker for the whole office. You set a volume threshold (level) and plug in speakers (handlers) in different rooms; every message goes to every speaker.`,
code:R`from enum import Enum
from abc import ABC, abstractmethod
from datetime import datetime

class Level(Enum):
    DEBUG = 10
    INFO = 20
    WARNING = 30
    ERROR = 40

class LogRecord:
    def __init__(self, level, message):
        self.time = datetime(2026, 3, 10, 12, 0, 0)   # fixed for the demo
        self.level, self.message = level, message

    def format(self):
        return f"{self.time:%H:%M:%S} [{self.level.name}] {self.message}"

class Handler(ABC):
    @abstractmethod
    def emit(self, record):
        pass

class ConsoleHandler(Handler):
    def emit(self, record):
        print(record.format())

class MemoryHandler(Handler):
    def __init__(self):
        self.records = []
    def emit(self, record):
        self.records.append(record.format())

class Logger:
    _instance = None

    @classmethod
    def get(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def __init__(self):
        self.level = Level.INFO
        self.handlers = []

    def add_handler(self, handler):
        self.handlers.append(handler)

    def log(self, level, message):
        if level.value < self.level.value:
            return
        record = LogRecord(level, message)
        for h in self.handlers:
            h.emit(record)

    def debug(self, msg): self.log(Level.DEBUG, msg)
    def info(self, msg): self.log(Level.INFO, msg)
    def warning(self, msg): self.log(Level.WARNING, msg)
    def error(self, msg): self.log(Level.ERROR, msg)

log = Logger.get()
mem = MemoryHandler()
log.add_handler(ConsoleHandler())
log.add_handler(mem)
log.debug("hidden: below INFO")
log.info("service started")
log.error("payment failed")
print("Same instance everywhere:", Logger.get() is log)
print("Memory handler kept", len(mem.records), "records")`,
follow:[["Thread safety?","Lock around handler emission; or a queue + background writer thread."],["Different formats?","Formatter strategy injected into each handler."],["Log to a file asynchronously?","Async handler with a buffer and periodic flush."]]});

D({id:"atm",t:"ATM",pr:2,blurb:"Card/PIN states and cash dispensing with a Chain of Responsibility.",
req:R`# Requirements
# 1. Insert card -> enter PIN -> check balance / withdraw -> eject
# 2. Wrong PIN rejects; actions in the wrong order are refused
# 3. Dispense using notes of 500, 200, 100 (limited counts)
# 4. Withdrawal fails cleanly if the ATM can't make the amount or balance is low`,
out:`ATMState enum   IDLE, CARD_INSERTED, AUTHENTICATED
Account         number, pin, balance
Bank            accounts{}  + verify(number, pin)
NoteDispenser   (chain)  value, count, next  + plan(amount, out) + commit(plan)
ATM             state, bank, dispenser, card  + insert_card  + enter_pin  + balance  + withdraw  + eject`,
eli5:`The 500-note tray gives as many as it can, then passes the rest to the 200 tray, then the 100 tray. If something is left over, nobody gives anything — that's a chain of helpers.`,
code:R`from enum import Enum

class ATMState(Enum):
    IDLE = 0
    CARD_INSERTED = 1
    AUTHENTICATED = 2

class Account:
    def __init__(self, number, pin, balance):
        self.number, self.pin, self.balance = number, pin, balance

class Bank:
    def __init__(self, accounts):
        self.accounts = {a.number: a for a in accounts}

    def verify(self, number, pin):
        acc = self.accounts.get(number)
        return acc if acc and acc.pin == pin else None

class NoteDispenser:                      # Chain of Responsibility
    def __init__(self, value, count, nxt=None):
        self.value, self.count, self.next = value, count, nxt

    def plan(self, amount, out):
        use = min(amount // self.value, self.count)
        if use:
            out[self.value] = use
        rest = amount - use * self.value
        if rest == 0:
            return out
        if self.next is None:
            return None                    # can't make this amount
        return self.next.plan(rest, out)

    def commit(self, plan):
        node = self
        while node:
            node.count -= plan.get(node.value, 0)
            node = node.next

class ATM:
    def __init__(self, bank, dispenser):
        self.bank, self.dispenser = bank, dispenser
        self.state = ATMState.IDLE
        self.card = None
        self.account = None

    def insert_card(self, number):
        if self.state != ATMState.IDLE:
            return "Card already inserted"
        self.card, self.state = number, ATMState.CARD_INSERTED
        return "Enter PIN"

    def enter_pin(self, pin):
        if self.state != ATMState.CARD_INSERTED:
            return "Insert card first"
        self.account = self.bank.verify(self.card, pin)
        if not self.account:
            self.eject()
            return "Wrong PIN, card ejected"
        self.state = ATMState.AUTHENTICATED
        return "PIN OK"

    def balance(self):
        if self.state != ATMState.AUTHENTICATED:
            return "Not authenticated"
        return f"Balance: {self.account.balance}"

    def withdraw(self, amount):
        if self.state != ATMState.AUTHENTICATED:
            return "Not authenticated"
        if amount > self.account.balance:
            return "Insufficient funds"
        plan = self.dispenser.plan(amount, {})
        if plan is None:
            return "ATM cannot dispense this amount"
        self.dispenser.commit(plan)
        self.account.balance -= amount
        return f"Dispensed {plan}"

    def eject(self):
        self.state, self.card, self.account = ATMState.IDLE, None, None
        return "Card ejected"

bank = Bank([Account("1111", "1234", 5000)])
atm = ATM(bank, NoteDispenser(500, 2, NoteDispenser(200, 5, NoteDispenser(100, 10))))
print(atm.withdraw(100))
print(atm.insert_card("1111"))
print(atm.enter_pin("1234"))
print(atm.withdraw(1700))
print(atm.withdraw(150))
print(atm.balance())
print(atm.eject())`,
follow:[["Why plan before commit?","So a failed withdrawal never removes notes — atomicity."],["When does taking the largest notes first fail?","When notes run out: with one 500 and three 200s it takes the 500 for an amount of 600 and gets stuck, although 3 × 200 works. Then try fewer of the large notes, or use DP (coin change with limited coins)."],["How many wrong PINs?","Count them with the card at the bank, not in this machine, and block the card after three. Otherwise the next machine gives three new tries."],["More states (out of cash, maintenance)?","State pattern with one class per state."]]});

D({id:"notify",t:"Notification service",pr:2,blurb:"Observer + Strategy + Factory together: events, channels, user preferences.",
req:R`# Requirements
# 1. Services publish events (e.g. "order_shipped")
# 2. Users subscribe to events and choose channels: email, SMS, push
# 3. On publish, every subscriber gets the message on each preferred channel
# 4. Easy to add a new channel (e.g. WhatsApp)`,
out:`Channel (abstract) + send(user, msg)  <-- EmailChannel, SmsChannel, PushChannel
ChannelFactory     + create(name)
User               name, email, phone, channels[]
NotificationService subscribers{event: [User]}  + subscribe(event, user)  + publish(event, msg)`,
eli5:`A newsletter desk. People sign up for topics and say how they want to hear (email, SMS). When news arrives, the desk sends it to everyone on that topic, in their way.`,
code:R`from abc import ABC, abstractmethod
from collections import defaultdict

class Channel(ABC):
    @abstractmethod
    def send(self, user, message):
        pass

class EmailChannel(Channel):
    def send(self, user, message):
        return f"EMAIL to {user.email}: {message}"

class SmsChannel(Channel):
    def send(self, user, message):
        return f"SMS to {user.phone}: {message}"

class PushChannel(Channel):
    def send(self, user, message):
        return f"PUSH to {user.name}'s phone: {message}"

class ChannelFactory:
    _registry = {"email": EmailChannel, "sms": SmsChannel, "push": PushChannel}

    @classmethod
    def create(cls, name):
        if name not in cls._registry:
            raise ValueError(f"Unknown channel {name}")
        return cls._registry[name]()

class User:
    def __init__(self, name, email, phone, channels):
        self.name, self.email, self.phone = name, email, phone
        self.channels = [ChannelFactory.create(c) for c in channels]

class NotificationService:                 # the "subject" in Observer
    def __init__(self):
        self.subscribers = defaultdict(list)

    def subscribe(self, event, user):
        self.subscribers[event].append(user)

    def publish(self, event, message):
        sent = []
        for user in self.subscribers[event]:
            for channel in user.channels:
                sent.append(channel.send(user, message))
        return sent

svc = NotificationService()
svc.subscribe("order_shipped", User("Ana", "ana@example.com", "555-0101", ["email", "push"]))
svc.subscribe("order_shipped", User("Tom", "tom@example.com", "555-0102", ["sms"]))
for line in svc.publish("order_shipped", "Your order #42 has shipped"):
    print(line)
print(svc.publish("price_drop", "nobody subscribed"))`,
follow:[["A channel fails?","Retry with exponential backoff; dead-letter queue after N failures."],["Millions of users?","Publish to a queue (SQS/Kafka); workers per channel consume and send."],["Quiet hours / rate limits?","Decorator around channels, or a policy check before send."]]});
}

const TALK=[
{t:"Hotel booking",q:"Room types? Date-range bookings? Cancellations and refunds?",e:"Hotel, Room (number, type, price), RoomType enum, Booking (guest, room, check_in, check_out, status), Guest, BookingService + search(type, dates), book(), cancel(). Overlap check: new.start < existing.end and existing.start < new.end.",x:"Concurrency on the same room/dates (lock or DB constraint). PricingStrategy (weekend/seasonal). Observer for confirmation emails."},
{t:"Food delivery",q:"Restaurants, menus, cart, order tracking, delivery partner assignment?",e:"Restaurant (menu: MenuItem[]), Customer, Cart, Order (items, status enum PLACED→PREPARING→PICKED_UP→DELIVERED), DeliveryAgent (location, available), OrderService, AssignmentStrategy (nearest available agent).",x:"State for order status; Observer for live tracking; Strategy for assignment and pricing (surge)."},
{t:"Ride sharing",q:"Ride types? Matching riders to drivers? Fare calculation? Ratings?",e:"Rider, Driver (location, status, vehicle), Ride (rider, driver, from, to, status, fare), MatchingStrategy (nearest), FareStrategy (base + per km + surge), RideService + request_ride(), accept(), complete().",x:"Driver location index (grid/geohash) for fast nearest search. State machine for ride status."},
{t:"Chess",q:"Two players, move validation per piece, check/checkmate, move history?",e:"Board (8×8 cells), Piece (abstract) with can_move(board, from, to) → King, Queen, Rook, Bishop, Knight, Pawn; Player (color); Move; Game (board, players, turn, history, status).",x:"Polymorphism for each piece's moves; Command pattern for move/undo; State for game status."},
{t:"In-memory file system",q:"mkdir, ls, create/read/write files, paths like /a/b/c?",e:"Entry (abstract: name, parent) → File (content), Directory (children: dict name → Entry); FileSystem + mkdir(path), ls(path), write(path, text), read(path).",x:"Composite pattern (directory contains entries, both share an interface). Path parsing with split('/')."},
{t:"URL shortener",q:"Custom aliases? Expiry? Click analytics?",e:"UrlService + shorten(long, alias=None) → code, resolve(code) → long; storage dict code → (long, created, expires, clicks); code generation: base62 of a counter, or random with collision check.",x:"Base62 encoding; caching hot codes; a 301 vs 302 redirect question."},
{t:"Meeting room scheduler",q:"Rooms with capacity, book a time range, find a free room?",e:"Room (id, capacity, bookings[]), Booking (start, end, organiser), Scheduler + book(room, start, end), find_free(capacity, start, end).",x:"Interval overlap check (see Meeting Rooms II). Lock per room for concurrent bookings."},
{t:"Inventory management",q:"Products, warehouses, stock in/out, low-stock alerts?",e:"Product (sku, name), Warehouse (stock: dict sku → qty), InventoryService + add_stock(), remove_stock() (no negatives), transfer(), low_stock(threshold).",x:"Observer for low-stock alerts; transactions for transfers (both sides or neither)."},
{t:"Stack Overflow (Q&A site)",q:"Questions, answers, comments, votes, reputation, tags?",e:"User (reputation), Question (title, body, tags, answers, votes), Answer (body, votes, accepted), Comment, Vote, Tag; QAService + ask(), answer(), vote(), accept().",x:"Reputation rules as a Strategy; Observer to notify the asker of new answers; search index by tag."},
{t:"Cache with TTL",q:"get/put, expiry per key, max size, eviction?",e:"Cache(capacity) with entries key → (value, expires_at); get() checks expiry lazily; put() evicts LRU when full (OrderedDict).",x:"Lazy vs active expiry; eviction policy as a Strategy (LRU/LFU); thread safety with a lock."}
];
