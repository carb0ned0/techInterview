// Lesson snippets and quizzes (from v1)
const C = {
msg: `Hi <recruiter name>, thanks for scheduling my interview.
To prepare well, could you help me with a few details?

1. Which language can I use for the coding part? Is Python OK?
2. Will I code in a shared online editor (which one?) or on a whiteboard?
   Does the code need to actually run?
3. Is the coding DSA-style (arrays/graphs) or practical
   (e.g. parse a log file, build a small API)?
4. Is there a design round? Low-level (classes) or high-level (systems)?
5. Roughly how is the time split, and is there a behavioural part?

Thank you!`,
p1: R`name = "Ana"        # str   (text)
age = 30             # int   (whole number)
height = 1.75        # float (decimal number)
is_ready = True      # bool  (True / False)
nothing = None       # "empty box"

print(name, age)              # Ana 30
print(f"{name} is {age}")     # f-string: Ana is 30
print(type(age))              # <class 'int'>
print(7 / 2, 7 // 2, 7 % 2, 2 ** 3)   # 3.5 3 1 8
age += 1                      # same as: age = age + 1`,
p2: R`score = 72
if score >= 90:
    print("A")
elif score >= 60:            # "else if"
    print("Pass")
else:
    print("Fail")

# combine conditions with and / or / not
if score > 50 and score != 99:
    print("ok")
name = ""
if not name:                  # empty "", [], {}, 0 and None all count as False
    print("no name given")

def todo():
    pass                      # "pass" = do nothing (a placeholder)`,
p3: R`for i in range(5):            # 0,1,2,3,4  (stops BEFORE 5)
    print(i)

for i in range(2, 10, 3):     # start 2, stop before 10, step 3 -> 2,5,8
    print(i)

fruits = ["apple", "kiwi"]
for fruit in fruits:          # each item
    print(fruit)

for i, fruit in enumerate(fruits):   # index AND item
    print(i, fruit)                  # 0 apple / 1 kiwi

n = 3
while n > 0:                  # repeat while condition is True
    print(n)
    n -= 1                    # forget this line = infinite loop!

for x in [1, 2, 3, 4]:
    if x == 2:
        continue              # skip to the next item
    if x == 4:
        break                 # leave the loop completely
    print(x)                  # prints 1, then 3`,
p4: R`nums = [5, 3, 8]
nums.append(1)          # [5, 3, 8, 1]  add to end
last = nums.pop()       # removes & returns 1
print(nums[0])          # 5  (first)
print(nums[-1])         # 8  (last)
print(len(nums))        # 3
print(nums[0:2])        # [5, 3]  slice: start, stop BEFORE
print(8 in nums)        # True (O(n): walks the whole list)

nums.sort()             # sorts IN PLACE -> [3, 5, 8]
new = sorted([9, 1, 4]) # returns a NEW list -> [1, 4, 9]
nums.reverse()          # [8, 5, 3]
print(sum(nums), min(nums), max(nums))   # 16 3 8

grid = [[0] * 3 for _ in range(2)]       # 2 rows x 3 cols of zeros
squares = [x * x for x in range(4)]      # [0, 1, 4, 9]  "list comprehension"
evens = [x for x in nums if x % 2 == 0]  # [8]   filter while building`,
p5: R`s = "Hello World"
print(s[0], s[-1])        # H d
print(len(s))             # 11
print(s.lower())          # hello world
print(s[::-1])            # dlroW olleH   (reversed)
words = s.split()         # ['Hello', 'World']
print("-".join(words))    # Hello-World
print("a1!".isalnum(), "7".isdigit(), "x".isalpha())  # False True True
for ch in "abc":
    print(ch)

# Strings can't be changed in place:  s[0] = "J"  -> error
chars = list(s)           # ['H', 'e', 'l', ...]
chars[0] = "J"
s2 = "".join(chars)       # 'Jello World'`,
p6: R`ages = {"ana": 30, "tom": 31}
ages["mia"] = 25               # add or update
print(ages["ana"])             # 30
print(ages.get("zoe", 0))      # 0  (default if missing, no crash)
print("tom" in ages)           # True  (O(1): instant)
del ages["tom"]

for name, age in ages.items():  # loop over keys and values
    print(name, age)

# THE most used interview trick: counting
counts = {}
for ch in "banana":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)                  # {'b': 1, 'a': 3, 'n': 2}

from collections import Counter, defaultdict
print(Counter("banana"))       # Counter({'a': 3, 'n': 2, 'b': 1})
groups = defaultdict(list)     # a missing key starts as []
groups["even"].append(2)
print(dict(groups))            # {'even': [2]}`,
p7: R`seen = set()
seen.add(3)
seen.add(3)              # duplicates are ignored
print(seen)              # {3}
print(3 in seen)         # True, O(1)
print(set([1, 2, 2, 3])) # {1, 2, 3}  quick de-duplicate
a, b = {1, 2, 3}, {2, 3, 4}
print(a & b, a | b)      # {2, 3} {1, 2, 3, 4}   (in both / in either)`,
p8: R`def add(a, b):
    return a + b              # hands the answer back

result = add(2, 3)            # 5

def greet(name, greeting="Hi"):   # default value
    return f"{greeting}, {name}"

print(greet("Ana"))               # Hi, Ana

def min_max(nums):
    return min(nums), max(nums)   # return two things (a tuple)

lo, hi = min_max([4, 1, 9])       # lo = 1, hi = 9`,
m1: R`def first_uniq_char(s):
    # 1. count every character
    # 2. walk the string again, in order
    # 3. first char with count 1 -> return its index
    # 4. none found -> return -1`,
m2: R`def first_uniq_char(s):
    # 1. count every character
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    # 2. walk the string again, in order
    for i, ch in enumerate(s):
        # 3. first char with count 1 -> return its index
        if counts[ch] == 1:
            return i
    # 4. none found -> return -1
    return -1`,
"h-t1": R`counts = {}
for x in items:
    counts[x] = counts.get(x, 0) + 1
# now ask: which has count 1? which is biggest? do two counts match?`,
"h-t2": R`seen = {}                     # value -> index  (or a set() if you only need yes/no)
for i, x in enumerate(nums):
    partner = target - x      # what would complete this?
    if partner in seen:       # O(1) look-up
        return [seen[partner], i]
    seen[x] = i               # remember x for later`,
"h-b": R`def two_sum_brute(nums, target):      # O(n^2) time, O(1) space
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
"t-t1": R`l, r = 0, len(arr) - 1
while l < r:
    # compare arr[l] and arr[r]
    # then move l right, r left, or both
    l += 1
    r -= 1`,
"t-t2": R`write = 0
for read in range(len(nums)):
    if should_keep(nums[read]):
        nums[write] = nums[read]
        write += 1
# nums[:write] now holds everything kept`,
"t-w": R`def is_palindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        if not s[l].isalnum():         # skip junk on the left
            l += 1
        elif not s[r].isalnum():       # skip junk on the right
            r -= 1
        elif s[l].lower() != s[r].lower():
            return False               # mismatch -> not a palindrome
        else:
            l += 1                     # match -> both step inward
            r -= 1
    return True`,
"s-t": R`stack = []
stack.append(x)     # push: put a plate on top
top = stack[-1]     # peek: look at the top (check it's not empty first!)
stack.pop()         # pop: remove the top plate
if not stack:       # empty?
    ...`,
"s-w": R`def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}   # closer -> its opener
    stack = []
    for ch in s:
        if ch in pairs:                       # a closing bracket
            if not stack or stack[-1] != pairs[ch]:
                return False                  # nothing to close, or wrong type
            stack.pop()
        else:                                 # an opening bracket
            stack.append(ch)
    return not stack                          # leftovers = unclosed`,
"r-t1": R`best = start_value
for x in items:
    # update any "so far" notes using x
    best = max(best, something_with_x)`,
"r-t2": R`left = 0
for right, x in enumerate(items):
    # 1. add items[right] to the window
    # 2. while the window is broken: remove items[left], left += 1
    # 3. best = max(best, right - left + 1)`,
"r-w": R`def max_profit(prices):
    cheapest = float("inf")            # "infinity": any price is cheaper
    best = 0
    for p in prices:
        cheapest = min(cheapest, p)    # note 1: cheapest day so far
        best = max(best, p - cheapest) # note 2: best profit if I sell today
    return best`,
o1: R`class Dog:                         # the blueprint (cookie cutter)
    species = "dog"                # shared by ALL dogs (class attribute)

    def __init__(self, name, age): # runs when a new dog is created
        self.name = name           # this dog's own data (attributes)
        self.age = age

    def bark(self):                # something a dog can DO (method)
        return f"{self.name} says woof"

    def birthday(self):
        self.age += 1

rex = Dog("Rex", 3)                # an object (one real cookie)
bo = Dog("Bo", 5)
print(rex.bark())                  # Rex says woof
rex.birthday()
print(rex.age, bo.age)             # 4 5  <- each object keeps its own data`,
o2: R`class BankAccount:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0          # leading "_" = private: don't touch from outside

    def deposit(self, amount):     # the safe "button"
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self._balance += amount

    def get_balance(self):
        return self._balance`,
o3: R`from abc import ABC, abstractmethod

class Payment(ABC):                 # ABSTRACT: a promise, not a real thing
    @abstractmethod
    def pay(self, amount):
        pass

class PhonePayment(Payment):        # INHERITANCE: PhonePayment IS-A Payment
    def __init__(self, owner):
        self.owner = owner
    def pay(self, amount):
        return f"Paid {amount} with {self.owner}'s phone"

class CardPayment(Payment):
    def __init__(self, last4):
        self.last4 = last4
    def pay(self, amount):
        return f"Paid {amount} with card ending {self.last4}"

def checkout(payment, amount):      # works with ANY Payment
    return payment.pay(amount)      # POLYMORPHISM: same call, different behaviour

print(checkout(PhonePayment("Ana"), 500))
print(checkout(CardPayment("4242"), 900))
# Payment()  -> TypeError: can't instantiate abstract class`,
o4: R`class Engine:
    def start(self):
        return "vroom"

class Car:
    def __init__(self):
        self.engine = Engine()       # Car HAS-AN Engine  (composition)

    def drive(self):
        return self.engine.start() + ", driving"`,
o5: R`class Vehicle:
    def __init__(self, plate):
        self.plate = plate

class Truck(Vehicle):                # Truck IS-A Vehicle (inheritance)
    def __init__(self, plate, load_tons):
        super().__init__(plate)      # parent sets self.plate
        self.load_tons = load_tons   # child adds its own extra`,
o6: R`from enum import Enum

class Size(Enum):
    SMALL = 1
    MEDIUM = 2
    LARGE = 3

s = Size.MEDIUM
print(s, s.name, s.value)       # Size.MEDIUM MEDIUM 2
print(s == Size.MEDIUM)         # True
for size in Size:               # loop over every choice
    print(size.name)`,
d1: R`from abc import ABC, abstractmethod

class PricingStrategy(ABC):
    @abstractmethod
    def price(self, hours):
        pass

class HourlyPricing(PricingStrategy):
    def price(self, hours):
        return 20 * hours

class FlatWeekendPricing(PricingStrategy):
    def price(self, hours):
        return 50

class TicketDesk:
    def __init__(self, strategy):
        self.strategy = strategy           # plug in ANY strategy

    def charge(self, hours):
        return self.strategy.price(hours)

desk = TicketDesk(HourlyPricing())
print(desk.charge(3))                      # 60
desk.strategy = FlatWeekendPricing()       # swap at runtime
print(desk.charge(3))                      # 50`,
d2: R`class Bike:
    wheels = 2
class Car:
    wheels = 4
class Truck:
    wheels = 6

class VehicleFactory:
    _types = {"bike": Bike, "car": Car, "truck": Truck}

    @staticmethod
    def create(kind):
        if kind not in VehicleFactory._types:
            raise ValueError(f"Unknown vehicle: {kind}")
        return VehicleFactory._types[kind]()    # build & return it

v = VehicleFactory.create("car")
print(type(v).__name__, v.wheels)               # Car 4`,
d3: R`class ParkingLot:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:      # first time: create it
            cls._instance = cls()
        return cls._instance           # every time after: same one

a = ParkingLot.get_instance()
b = ParkingLot.get_instance()
print(a is b)                          # True: the very same object`,
d4: R`class Subscriber:
    def __init__(self, name):
        self.name = name
    def update(self, message):
        print(f"{self.name} got: {message}")

class Channel:
    def __init__(self):
        self.subscribers = []
    def subscribe(self, sub):
        self.subscribers.append(sub)
    def upload(self, title):
        for sub in self.subscribers:      # tell everyone
            sub.update(f"New video: {title}")

ch = Channel()
ch.subscribe(Subscriber("Ana"))
ch.subscribe(Subscriber("Tom"))
ch.upload("LLD in 10 minutes")`,
"l-out": R`ParkingLot
  - levels: list[Level]
  - fee_strategy: FeeStrategy
  - active: dict[ticket_id -> Ticket]
  + park(vehicle) -> Ticket | None
  + unpark(ticket_id) -> fee

Level
  - spots: list[ParkingSpot]
  + find_spot(vehicle_type) -> ParkingSpot | None

ParkingSpot:  id, size, vehicle   + is_free(), park(v), leave()
Vehicle:      plate, type
Ticket:       id, vehicle, spot, entry_time
FeeStrategy (abstract) + fee(ticket, exit_time)   <- HourlyFee
Enums: VehicleType {BIKE, CAR, TRUCK}, SpotSize {SMALL, MEDIUM, LARGE}

Relationships: ParkingLot HAS Levels HAS Spots, Ticket -> Vehicle + Spot,
               HourlyFee IS-A FeeStrategy`,
"l-lock": R`import threading

class ParkingLot:
    def __init__(self):
        self._lock = threading.Lock()

    def park(self, vehicle):
        with self._lock:            # only one thread in here at a time
            spot = self._find_spot(vehicle)
            ...                     # take the spot, create the ticket`,
"pk-req": R`# Requirements
# 1. Lot has multiple levels; each level has spots of size SMALL / MEDIUM / LARGE
# 2. Vehicles: BIKE, CAR, TRUCK. Bike fits any spot, car fits MEDIUM/LARGE, truck only LARGE
# 3. park(vehicle) -> give the best-fitting free spot and a ticket (or say "full")
# 4. unpark(ticket) -> free the spot and return the fee
# 5. Fee: per started hour, rate depends on vehicle type (pricing may change later)
# Out of scope: payments, login, reservations, multiple lots`,
"pk-out": R`Enums:  VehicleType {BIKE, CAR, TRUCK}    SpotSize {SMALL, MEDIUM, LARGE}
Vehicle        plate, type
ParkingSpot    id, size, vehicle        + is_free()  park(v)  leave()
Level          number, spots            + find_spot(vehicle_type)
Ticket         id, vehicle, spot, entry_time
FeeStrategy    (abstract) + fee(ticket, exit_time)   <-- HourlyFee
ParkingLot     levels, fee_strategy, active{id: Ticket}
               + park(vehicle) -> Ticket|None   + unpark(ticket_id) -> fee
HAS-A: ParkingLot -> Level -> ParkingSpot      IS-A: HourlyFee -> FeeStrategy`,
"pk-code": R`from enum import Enum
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
    _ids = itertools.count(1)                 # 1, 2, 3, ...
    def __init__(self, vehicle, spot, entry_time):
        self.id = next(Ticket._ids)
        self.vehicle = vehicle
        self.spot = spot
        self.entry_time = entry_time

# Strategy pattern: pricing can change without touching ParkingLot
class FeeStrategy(ABC):
    @abstractmethod
    def fee(self, ticket, exit_time):
        pass

class HourlyFee(FeeStrategy):
    RATES = {VehicleType.BIKE: 10, VehicleType.CAR: 20, VehicleType.TRUCK: 50}

    def fee(self, ticket, exit_time):
        seconds = (exit_time - ticket.entry_time).total_seconds()
        hours = max(1, math.ceil(seconds / 3600))   # every started hour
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
        return None                           # full for this vehicle type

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
print("Car parked at", t1.spot.id, "with ticket", t1.id)        # L1-M1

truck = Vehicle("TRUCK-0001", VehicleType.TRUCK)
t2 = lot.park(truck, t0)
print("Truck parked at", t2.spot.id)                            # L1-L1

print("Second truck:", lot.park(Vehicle("TRUCK-0002", VehicleType.TRUCK), t0))  # None
print("Free spots:", lot.free_spots())                          # 3
print("Car pays:", lot.unpark(t1.id, t0 + timedelta(hours=2, minutes=10)))      # 3 h x 20 = 60
try:
    lot.unpark(999)
except ValueError as e:
    print("Error:", e)`,
"lb-out": R`# Requirements
# 1. Library has books; each book (title/author/ISBN) can have many physical copies
# 2. Members search by title or author
# 3. Members borrow a copy (max 3 at a time), loan lasts 14 days
# 4. Return a copy -> fine of 5 per late day
# Out of scope: reservations, payments, login

Book       isbn, title, author
BookCopy   id, book, borrowed_by (Member | None)
Member     id, name, loans[]         + can_borrow()
Loan       copy, member, due
Library    copies{id: BookCopy}, members{id: Member}
           + search(text)  + checkout(copy_id, member_id, today)  + return_copy(copy_id, today) -> fine`,
"lb-code": R`from datetime import date, timedelta

class Book:
    def __init__(self, isbn, title, author):
        self.isbn, self.title, self.author = isbn, title, author

class BookCopy:
    def __init__(self, copy_id, book):
        self.id = copy_id
        self.book = book
        self.borrowed_by = None        # Member, or None if on the shelf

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
        self.copies = {}               # copy_id -> BookCopy
        self.members = {}              # member_id -> Member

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
print("Due:", loan.due)                                         # 2026-03-15
print("On shelf:", [c.id for c in lib.search("clean") if c.borrowed_by is None])  # ['C2']
try:
    lib.checkout("C1", "M1", date(2026, 3, 2))
except ValueError as e:
    print("Error:", e)                                          # already borrowed
print("Fine:", lib.return_copy("C1", date(2026, 3, 18)))       # 3 days late x 5 = 15`,
"vm-code": R`from enum import Enum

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
print(vm.select("A1"))          # Insert money first
vm.insert_money(10)
print(vm.select("A1"))          # Need 10 more
vm.insert_money(20)
print(vm.select("A1"))          # Dispensed Chips, change 10
vm.insert_money(50)
print(vm.select("B1"))          # Sold out
print("Refund:", vm.cancel())   # 50`,
"b-intro": `"Hi, I'm ___. I'm a ___ at ___, where I've worked on ___ for about ___ years.

Most recently I ___ (one project, one line on what it did, one number: users, latency, hours saved, errors avoided).

What I enjoy most is ___ (the part of the work that excites you), which is why this role interests me: ___ (one thing about the team or product you genuinely like)."`,
"cs-py": R`d.get(k, 0) + 1      # count
k in d, x in s       # O(1): dict, set
for i, x in enumerate(a):
range(n)             # 0 to n - 1
a[-1], a[::-1]       # last, reversed
a[i:j]               # from i to j - 1
sorted(a)            # a new list
a.sort()             # in place
"".join(parts), s.split()
s.lower(), s.isalnum()
float("inf"), float("-inf")

from collections import Counter, deque
from collections import defaultdict
from collections import OrderedDict

from abc import ABC, abstractmethod
from enum import Enum
class X:
    def __init__(self, a):
        self.a = a`,
"cs-pat": R`# hash map: two values with a sum
seen = {}
for i, x in enumerate(a):
    if target - x in seen: ...
    seen[x] = i

# two pointers in a sorted list
l, r = 0, len(a) - 1
while l < r: ...     # l += 1 or r -= 1

# reader and writer: keep some values
w = 0
for x in a:
    if keep(x):
        a[w] = x
        w += 1

# stack: the newest one first
st.append(x)
if st: st[-1]        # look at it
if st: st.pop()      # take it

# best sum of neighbours (Kadane)
cur = max(x, cur + x)
best = max(best, cur)

# window: the longest one
left = 0
for right in range(len(a)):
    # a[right] comes in
    while broken:    # a[left] goes out
        left += 1
    best = max(best, right - left + 1)

# how fast?
# one loop O(n), nested O(n^2)
# sort O(n log n), dict and set O(1)`
};

// ---------------- exercises ----------------
const QZ = {
python:[
{q:"nums = [4, 8, 15]. What is nums[-1]?",o:["4","15","8","Error"],a:1,w:"Negative indexes count from the end. -1 is the last item."},
{q:"d = {}; d['a'] = d.get('a', 0) + 1. What is d?",o:["{}","{'a': 0}","{'a': 1}","KeyError"],a:2,w:"get returns 0 because 'a' is missing, then 0 + 1 = 1 is stored."},
{q:"What does for i in range(3): print(i) print?",o:["1 2 3","0 1 2","0 1 2 3","1 2"],a:1,w:"range(3) starts at 0 and stops before 3."},
{q:"s = 'hello'. What is s[1:4]?",o:["'hel'","'ell'","'ello'","'el'"],a:1,w:"From index 1 up to but not including 4: e, l, l."},
{q:"You need to ask 'have I seen x?' a million times. Which is fastest?",o:["list","set","string","sorted list"],a:1,w:"A set (or dict) lookup is O(1). A list lookup walks every item, O(n)."},
{q:"Two nested loops over the same list of n items cost…",o:["O(n)","O(log n)","O(n²)","O(1)"],a:2,w:"n outer steps × n inner steps."},
{q:"x = [1, 2]; y = x; y.append(3). What is x?",o:["[1, 2]","[1, 2, 3]","[3, 1, 2]","[1, 2, 3, 3]"],a:1,w:"y = x doesn't copy: both names point to the same list, so the change shows up in x too. append adds one item at the end. For a list of its own, write y = x[:] or y = list(x)."},
{q:"What is 7 // 2 and 7 % 2?",o:["3.5 and 1","3 and 1","3 and 0.5","4 and 1"],a:1,w:"// is whole-number division, and % is the remainder."}
],
method:[
{q:"The interviewer finishes reading the problem. Your first move?",o:["Write the function's name and its first lines","Repeat it in your own words and ask questions","Name the pattern and the Big-O you're aiming for","Explain the brute force and offer to code it"],a:1,w:"\"Can it be empty? Are there negative numbers?\" Such questions keep you from solving the wrong problem. The brute force, the pattern and the code come after that, once you know exactly what's asked."},
{q:"You can't see the clever solution after 3 minutes. Best move?",o:["Keep thinking in silence until the clever idea comes","Say the brute force and its Big-O, and offer to code it","Ask the interviewer which pattern the problem needs","Code the pattern that looks likely and see if it fits"],a:1,w:"A working brute force is worth far more than nothing, and saying its Big-O often shows which part is slow. A long silence gives the interviewer nothing to grade, and a wrong guess costs you time. You may ask for a small hint, but first show what you have."},
{q:"\"Find whether any two numbers add up to the target.\" Which pattern?",o:["Stack","Hashmap / set","Sliding window","Recursion"],a:1,w:"'Pair that sums to' plus 'seen before' points to a hashmap."},
{q:"\"Check that brackets are balanced.\" Which pattern?",o:["Stack","Two pointers","Hashmap only","Sorting"],a:0,w:"'Most recent unclosed' is last-in-first-out, which is a stack."},
{q:"You finished writing the code. What now?",o:["Say that it's done and ask whether it's right","Walk an example through it, then try edge cases","Tidy up the names and add a few helpful comments","Explain how you could make it even faster"],a:1,w:"Interviewers also score how you test your own code. Say the values of the variables line by line, then try an empty input, one element and duplicates. A bug that you find yourself counts for you. Tidying up and more speed come after that."}
],
hash:[
{q:"Time complexity of Two Sum with a dictionary?",o:["O(n²)","O(n)","O(log n)","O(1)"],a:1,w:"One pass with O(1) lookups."},
{q:"In Two Sum, why check for the partner BEFORE storing the current number?",o:["So that it also works with negative numbers","So that a number can't pair with itself","So that the two indices come out in order","So that each lookup takes only O(1) time"],a:1,w:"With [3] and target 6, storing first would wrongly match the 3 with itself. The order of the two steps changes nothing for negative numbers or for the speed of a lookup, and the earlier index comes out first either way."},
{q:"What does Counter('aab') give?",o:["{'a': 1, 'b': 1}","{'a': 2, 'b': 1}","['a', 'a', 'b']","3"],a:1,w:"It counts each element."},
{q:"A good key to group anagrams together is…",o:["The length of the word, such as 3","The set of its letters, such as {'a', 'e', 't'}","The letters in sorted order, such as 'aet'","The sum of its letter codes, such as 314"],a:2,w:"eat, tea and ate all become 'aet', and only their anagrams do. Length, set and sum are the same for anagrams too, but also for other words: 'aab' and 'abb' have the same length and the same set, and the codes of 'ad' and 'bc' have the same sum."}
],
two:[
{q:"Which word in a problem should make you think of two pointers?",o:["\"count\"","\"sorted\"","\"brackets\"","\"undo\""],a:1,w:"Sorted arrays let you move pointers based on comparisons."},
{q:"In the both-ends shape, the loop condition is usually…",o:["while l <= len(a)","while l < r","while True","for i in range(n)"],a:1,w:"Stop when the pointers meet."},
{q:"Two Sum on a SORTED list. The sum is too small. You…",o:["Move right pointer left","Move left pointer right","Move both","Return []"],a:1,w:"Moving left to the right increases the sum."},
{q:"Space used by the in-place two-pointer solutions?",o:["O(n)","O(1)","O(n²)","O(log n)"],a:1,w:"Just a couple of index variables."}
],
stack:[
{q:"A stack is…",o:["First in, first out","Last in, first out","Sorted","Random access only"],a:1,w:"Like plates: the last one placed is the first one taken."},
{q:"In Python, push and pop on a stack are…",o:["insert(0, x) / pop(0)","append(x) / pop()","add(x) / remove(x)","push(x) / pop()"],a:1,w:"A list works as a stack using append and pop."},
{q:"For is_valid(']'), what must you check before peeking at the top?",o:["That the whole string has been read","That there's something on the stack","That the top is the matching bracket","That another bracket comes after it"],a:1,w:"']' comes first, so the stack is still empty, and stack[-1] crashes with an IndexError. An empty stack also gives you the answer: there's nothing to close, so return False. Whether the top matches is the next question, and to see that you have to peek."},
{q:"After the loop in valid parentheses, you return…",o:["True","not stack","bool(stack)","len(stack) % 2 == 0"],a:1,w:"not stack is True only if the stack is empty. Openers that are left over were never closed: with \"((\" the loop ends without a mismatch, but two openers are still on the stack. bool(stack) is the exact opposite, and an even number of leftovers is wrong as well."}
],
run:[
{q:"In max profit, what are the two running notes?",o:["Lowest price so far and highest price so far","Lowest price so far and best profit so far","Highest price so far and the day it was on","Yesterday's price and the change since then"],a:1,w:"Today's price minus the lowest price so far is your profit if you sell today, and the best of these is the answer. The highest price can mislead you: in [7, 1, 5, 3, 6, 4] it's the 7, but it comes before the lowest price, so you can't sell there."},
{q:"Kadane's step is…",o:["cur = max(cur, cur + x)","cur = max(x, cur + x)","cur = max(best, cur + x)","cur = max(cur, x)"],a:1,w:"Either extend the current run (cur + x) or start a new one at x, whichever is larger. The best sum so far is a second note: best = max(best, cur). With max(cur, cur + x) you'd skip negative numbers, and the run would have holes."},
{q:"Why start best = nums[0] instead of 0 in max subarray?",o:["Otherwise an empty list would raise an error","Otherwise a list of negative numbers would give 0","Otherwise the first number would be left out of the sum","Otherwise a zero in the list would end the current run"],a:1,w:"For [-3, -1, -2] the answer is -1, but no number in the list could ever beat the 0 you started with. An empty list is the other way round: there nums[0] raises an error, so check for it first if it can happen."},
{q:"In a sliding window, when the window becomes invalid you…",o:["Start again with an empty window at the right edge","Move the left edge right until it's valid again","Move the right edge back to the last valid place","Note its length and stop the search right there"],a:1,w:"The trouble has just come in on the right, so you shrink the window from the left until it's gone. Each element enters once and leaves at most once, so the total is O(n). Starting again would throw away elements that are still fine, and later windows can still be longer."}
],
oop:[
{q:"In a method, self means…",o:["The class in which the method is defined","The object on which the method was called","A copy of the object, made for this one call","The parent class, whose methods it can use"],a:1,w:"In rex.bark(), self is rex itself, not a copy and not the class: this one cookie, not the cookie cutter. So self.name is the name of this object only. To call the parent's version of a method, you use super()."},
{q:"Car and Engine. Which relationship?",o:["Car IS-A Engine (inheritance)","Car HAS-A Engine (composition)","Engine IS-A Car","None"],a:1,w:"A car contains an engine."},
{q:"Calling pay() on PhonePayment and CardPayment gives different behaviour. This is…",o:["Encapsulation","Polymorphism","Composition","Enum"],a:1,w:"Same call, different behaviour per type."},
{q:"What happens when you call Payment() where Payment is an abstract class?",o:["You get an object whose pay() does nothing","You get a TypeError, and no object is created","You get an error later, when you call pay()","You get an object of its first child class"],a:1,w:"An abstract class is a promise that each child has a pay() method, not something you can create. Python checks this as soon as you call Payment(): \"Can't instantiate abstract class Payment\". Create a PhonePayment or a CardPayment instead."},
{q:"Why is balance written as self._balance?",o:["To make Python block access from outside","To ask others to use the methods instead","To show that its value must not change","To share one balance between all accounts"],a:1,w:"The underscore is a convention that means \"internal, please use the methods\", such as deposit(). Keeping data behind methods is called encapsulation. Python blocks nothing: account._balance still works from outside, but everybody can see that it isn't meant to be used."}
],
patterns:[
{q:"\"Parking fees might change: hourly, flat, weekend…\" Which pattern?",o:["Singleton","Strategy","Observer","Factory"],a:1,w:"Swappable algorithms means Strategy."},
{q:"\"Notify all display boards when a spot frees up.\"",o:["Observer","Factory","Strategy","Singleton"],a:0,w:"Many listeners updated on an event means Observer."},
{q:"\"Create a Car, Bike or Truck from the string 'car'.\"",o:["Factory","Observer","State","Strategy"],a:0,w:"One place that creates objects by type."},
{q:"\"Open/closed principle\" means…",o:["Keep data private, and open it only through methods","Add a feature with a new class, not by editing old ones","Depend on an interface, not on one exact class","Let a child class replace its parent anywhere"],a:1,w:"Open for extension, closed for modification: for weekend prices you add a WeekendFee class, and ParkingLot doesn't change. The other three are good rules too, with names of their own: encapsulation, dependency inversion and Liskov substitution."},
{q:"Single responsibility means…",o:["Each class has only one public method","Each class has only one reason to change","Each class has only one object","Each class has only one parent class"],a:1,w:"One class, one job: a chef cooks and a waiter serves. A class may have several methods as long as they all belong to that job. Having only one object is the Singleton pattern, and having only one parent is single inheritance."}
],
lld:[
{q:"The first thing you do in an LLD round is…",o:["Underline the nouns and turn them into classes","Ask what the system must do and what's out of scope","Draw the tables and how they are connected","Choose the design patterns that might fit"],a:1,w:"Write down four to six things that the system must do, and what you'll leave out. The nouns in that list become your classes, so it has to come first. Patterns and tables come later, if at all. The interviewer scores your questions too."},
{q:"The noun–verb trick: nouns become ___, verbs become ___.",o:["methods, classes","classes, methods","enums, variables","tables, columns"],a:1,w:"Member, Book → classes. borrow, return → methods."},
{q:"\"Two cars grab the last spot at the same time.\" Your answer:",o:["Check that the spot is free just before you take it","Put one lock around finding and taking the spot","Lock the search, and take the spot after the unlock","Make the list of spots private to the parking lot"],a:1,w:"Two cars going for one spot is a race condition. Finding and taking must be one step that nobody can interrupt. If you check first and take later, or unlock in between, the other car can slip in. A private list doesn't help either: both cars use the same method of the lot."},
{q:"In a 25-minute LLD round, about how long do you spend coding the core?",o:["2 min","10 min","25 min","0, since diagrams only"],a:1,w:"Requirements, entities and outline take about 12 min, then about 10 min of code and 3 min of walk-through."}
]
};

// ---------------- practice interview and stories ----------------
const LLDP=[["Parking lot","Multiple levels, bikes/cars/trucks, tickets and hourly fees."],["Library management","Books with copies, members borrow (max 3) and return, late fines."],["Vending machine","Products with stock, insert money, select, change, cancel."],["Tic-tac-toe","n×n board, two players, detect win and draw."],["Elevator system","Multiple elevators, up/down requests, choose which elevator serves."],["Movie ticket booking","Shows, seats, hold and confirm, no double booking."],["Splitwise","Users add expenses split equally / exactly / by percent, show who owes whom."],["Snake and ladder","Board with snakes and ladders, dice, multiple players, a winner."],["LRU cache","get/put in O(1) with a capacity limit (design and code)."],["ATM","Insert card, PIN, check balance, withdraw with available notes."]];
const SC=["I repeated the problem and asked at least 2 clarifying questions","I said the brute force and its Big-O before optimising","I wrote comments first, then code","My code ran (or would run) on the examples","I traced an example and named edge cases","I talked for the whole time with no long silences","LLD: I wrote requirements and said what's out of scope","LLD: classes have one job each and use enums for types","LLD: I coded the main flow","LLD: I named at least one pattern and the concurrency issue"];
const PH=[["Intro and small talk",5],["Coding problem",25],["Low-level design",25],["Your questions",5]];
const ST=[["s1","Story 1: Learning fast / improving something"],["s2","Story 2: Ownership (something you did beyond your role)"],["s3","Story 3: A hard problem or a tight deadline"],["s4","Story 4: A disagreement or conflict"],["s5","Story 5: A mistake, and what you changed afterwards"]];
