// Constraints for problems, the interview method, Python from zero, Tools of the trade and Core patterns (first half). One line each: "problem id: limit | limit".
// tests/practice.py checks the limits against the inputs of the real tests; tools/draft_constraints.py drafts lines.
CNS(`
bme-framework-3: 0 ≤ len(cases) ≤ 1000 | each case is (nums, target); nums can be empty | pair_brute and pair_fast are given, don't rewrite them
xa1: 0 ≤ len(s) ≤ 10⁵ | s has only lowercase letters
bme-thinkaloud-1: 0 ≤ len(nums) ≤ 1000
bme-thinkaloud-2: 0 ≤ len(nums) ≤ 10⁵ | −10⁹ ≤ nums[i] ≤ 10⁹
bme-thinkaloud-3: 0 ≤ len(nums) ≤ 10⁵ | 1 ≤ k ≤ 10⁵
xa2: 0 ≤ len(nums) ≤ 10⁵ | 1 ≤ k ≤ 10⁵
lm4: 2 ≤ len(steps) ≤ 30 | steps[i] ≥ 1 | each count is for twice the input of the one before
bme-bigo-3: 1 ≤ n ≤ 10⁷ | f(n) > 0
xa3: 1 ≤ n ≤ 10¹² | name is one of the function names in the problem
zm7: 0 ≤ len(values) ≤ 10⁴ | values can mix numbers, strings, booleans and None
bme-process-1: t is always a valid "HH:MM" | 0 ≤ m < 1440
bme-process-2: every time is a valid "HH:MM" | a round starts before it ends, on the same day
bme-process-3: 0 ≤ len(rounds) ≤ 1000 | rounds don't overlap, but can come in any order | every round lies inside the day
xa6: 0 ≤ len(rounds) ≤ 100 | total_hours ≥ 1 | end > start
zm10: 0 ≤ len(cards) ≤ 10⁴ | box and day are whole numbers | results names only problems that are in cards
zm11: 1 ≤ len(log) ≤ 10⁴ | 1 ≤ k ≤ 100; if there are fewer topics, return them all
lm10: 0 ≤ len(reviews) ≤ 1000 | reviews are in time order
lm11: 0 ≤ len(log) ≤ 10⁴ | log is in time order | today isn't before the last attempt
bme-learn-1: 0 ≤ level ≤ 1000
bme-learn-2: 0 ≤ level ≤ 3 | 0 ≤ day ≤ 1000
bme-learn-3: 1 ≤ len(cards) ≤ 1000 | 1 ≤ day ≤ 1000
xa8: 0 ≤ len(cards) ≤ 1000 | 0 ≤ level ≤ 3 | 0 ≤ day ≤ 1000
xa4: 0 ≤ n ≤ 1000 for climb_fast, n ≤ 20 for climb_brute | steps are distinct whole numbers ≥ 1
me1: 0 ≤ len(candidates) ≤ 1000 | every candidate is a non-empty list of ints
zm5: 1 ≤ len(inputs) ≤ 10⁴ | every input is a tuple of arguments | both functions can be called more than once
bme-testing-1: 1 ≤ len(cases) ≤ 1000 | args is always a tuple, also for one argument | f doesn't raise
bme-testing-2: 0 ≤ len(cases) ≤ 1000 | args is always a tuple
bme-testing-3: 1 ≤ len(inputs) ≤ 10⁴ | every input is a tuple of arguments
xa5: 0 ≤ len(nums) ≤ 10⁴ | nums can be all negative | 1 ≤ len(inputs) ≤ 10⁴
me2: 0 ≤ len(nums) ≤ 10⁴ | −10⁹ ≤ nums[i] ≤ 10⁹
zm14: 0 ≤ len(nums) ≤ 10⁵ | nums can have duplicates and negative numbers
bme-edgecases-1: 0 ≤ len(xs) ≤ 10⁵ | xs has only numbers
bme-edgecases-2: 0 ≤ len(xs) ≤ 10⁵ | xs can hold anything: numbers, strings, None, booleans
bme-edgecases-3: 0 ≤ len(xs) ≤ 10⁵ | xs can hold anything
xa10: 0 ≤ len(nums) ≤ 10⁵ | intervals are (start, end) with start ≤ end
zm8: 1 ≤ len(s) ≤ 100 | s can have spaces, brackets, dots, dashes and a +
zm9: 1 ≤ len(line) ≤ 1000 | a line can be broken: then return None | values in key=value have no spaces
bme-rubric-1: 1 ≤ len(line) ≤ 1000 | every line has at least the four parts | the message can have spaces
bme-rubric-2: 0 ≤ len(lines) ≤ 10⁴ | every line has the format of parse
bme-rubric-3: 1 ≤ len(lines) ≤ 10⁴ | 1 ≤ k ≤ 100; there can be fewer than k services with errors
xa7: 0 ≤ len(lines) ≤ 10⁴ | 1 ≤ k ≤ 100 | the message can have spaces
zm15: 0 ≤ len(text) ≤ 10⁵ | 1 ≤ k ≤ 100
zm16: 0 ≤ len(meetings) ≤ 10⁴ | start < end | meetings can come in any order
lm15: 0 ≤ len(s) ≤ 10⁵ | s can have any characters
bme-mock-1: 0 ≤ len(meetings) ≤ 10⁴ | start < end
bme-mock-2: 0 ≤ len(meetings) ≤ 10⁴ | start < end
bme-mock-3: 0 ≤ len(meetings) ≤ 10⁴ | start < end
xa11: 0 ≤ start_min, now_min ≤ 1440 | scores and history aren't empty
zm12: 1 ≤ n ≤ 10¹²
zm13: 1 ≤ len(text) ≤ 10⁴ | keywords can be in any case
bme-recognise-1: 1 ≤ n ≤ 10⁸
bme-recognise-2: 1 ≤ len(text) ≤ 10⁴ | keywords can be in any case
bme-recognise-3: 1 ≤ len(text) ≤ 10⁴ | 1 ≤ n ≤ 10⁷
xa9: 1 ≤ len(text) ≤ 10⁴ | 1 ≤ n ≤ 10⁷
py1: 0 ≤ len(name) ≤ 100
bpy-start-1: price ≥ 0, can be a decimal | qty is a whole number ≥ 0
bpy-start-2: 0 ≤ len(items) ≤ 1000 | price ≥ 0 and qty ≥ 0
bpy-start-3: 0 ≤ len(items) ≤ 1000 | 0 ≤ tax_rate ≤ 1
xa12: 0 ≤ len(name) ≤ 100 | price ≥ 0, can be a decimal | qty is a whole number ≥ 0
py3: −273.15 ≤ c ≤ 1000
py4: a and b can be any values
bpy-vars-1: −273.15 ≤ c ≤ 1000
bpy-vars-2: −459.67 ≤ f ≤ 1000
bpy-vars-3: value isn't below absolute zero | frm and to can be the same, or an unknown unit
xa13: 0 ≤ total_pence ≤ 10⁶ | 1 ≤ people ≤ 100 | 0 ≤ seconds ≤ 10⁶
py6: 1 ≤ year ≤ 10⁴
bpy-control-1: 0 ≤ speed, limit ≤ 300
bpy-control-2: 0 ≤ speed, limit ≤ 300
bpy-control-3: 0 ≤ speed, limit ≤ 300 | 0 ≤ previous ≤ 100
xa14: 0 ≤ speed, limit ≤ 300 | day is a short name like 'Mon' or 'Sat'
w11: −10⁹ ≤ n ≤ 10⁹
lw1: 0 ≤ len(nums) ≤ 10⁴ | nums can have negative numbers and 0
lw2: 0 ≤ len(nums) ≤ 10⁴
bpy-loops-1: 0 ≤ len(nums) ≤ 10⁴ | nums can have negative numbers
bpy-loops-2: 0 ≤ len(nums) ≤ 10⁴ | nums can be all negative
bpy-loops-3: 0 ≤ len(nums) ≤ 10⁴
xa15: 0 ≤ len(nums) ≤ 10⁴ | 0 ≤ n ≤ 10⁹ for digital_root, n ≤ 1000 for countdown
py9: item can be any value | bucket is a list or left out
py10: 0 to 1000 numbers | scale can be any number
lp9: 0 ≤ len(fs) ≤ 100 | every function takes one argument
bpy-functions-1: a and b are numbers | op can be an unknown operator
bpy-functions-2: expr has exactly a number, an operator and a number, separated by spaces | numbers can be negative or decimals
bpy-functions-3: expr has numbers and operators in turn, separated by spaces | expr can be empty: then return start
xa16: tag is a string | expr has a number, an operator and a number, separated by spaces
w10: 1 ≤ len(nums) ≤ 10⁵ | nums can have duplicates and negative numbers
lw9: 0 ≤ len(nums) ≤ 10⁵ | don't change nums
bpy-lists-1: 0 ≤ len(todos) ≤ 1000 | don't change todos
bpy-lists-2: 0 ≤ len(todos) ≤ 1000 | item can appear more than once, or not at all | don't change todos
bpy-lists-3: 0 ≤ len(todos) ≤ 1000 | don't change todos
xa17: 1 ≤ rows, cols ≤ 100 | 0 ≤ n ≤ 1000 | r and c are inside the grid
w4: 0 ≤ len(s) ≤ 10⁵ | upper and lower case are different characters
pc1: 0 ≤ len(logs) ≤ 10⁵ | every line has four parts separated by single spaces
pc3: 0 ≤ len(text) ≤ 10⁵
pc6: 0 ≤ len(records) ≤ 10⁴ | every record has the key | the key's values can be dict keys
pc7: 0 ≤ len(d1), len(d2) ≤ 10⁴ | values are numbers and can be negative | don't change d1 or d2
pc12: 1 ≤ len(path) ≤ 1000 | keys are strings without dots | a value on the way can be something other than a dict
bpy-dicts-1: 0 ≤ len(text) ≤ 10⁵
bpy-dicts-2: 0 ≤ len(text) ≤ 10⁵ | 1 ≤ k ≤ 1000; there can be fewer than k words
bpy-dicts-3: 0 ≤ len(text) ≤ 10⁵ | 1 ≤ k ≤ 1000
xa18: 0 ≤ len(items) ≤ 10⁵ | 0 ≤ len(nums) ≤ 10⁵ | items can be used as dict keys
w1: 0 ≤ len(s) ≤ 10⁵
pc5: 0 ≤ len(s) ≤ 320 | s can have any characters
pc10: both times are valid "HH:MM", from 00:00 to 23:59
bpy-strings-1: 0 ≤ len(s) ≤ 10⁴ | whitespace can be spaces, tabs or new lines
bpy-strings-2: 0 ≤ len(s) ≤ 10⁴
bpy-strings-3: 0 ≤ len(s) ≤ 10⁴ | s can have punctuation
xa19: name has at least one word | word has only lowercase letters | 0 ≤ k ≤ 1000
w5: 0 ≤ len(nums) ≤ 10⁵ | nums can have negative numbers
bpy-comprehension-1: 0 ≤ len(grades) ≤ 1000 | a student can have no marks | 0 ≤ mark ≤ 100
bpy-comprehension-2: 0 ≤ len(grades) ≤ 1000 | 0 ≤ cut ≤ 100
bpy-comprehension-3: 0 ≤ len(grades) ≤ 1000 | 0 ≤ mark ≤ 100
xa20: 0 ≤ len(words), len(nums) ≤ 10⁴ | words can have repeats
py20: text can be any string, also empty | default can be any value
py21: order is a dict with the keys "quantity" and "price" | quantity can have the wrong type, for instance 1.5 | price is a number
bpy-errors-1: s can have spaces around it, a sign and a decimal point
bpy-errors-2: s can be any string, also empty | default can be any value
bpy-errors-3: 0 ≤ len(items) ≤ 10⁴ | items are strings
xa21: 0 ≤ len(items) ≤ 10⁴ | items are strings | age is a whole number, and can be out of range
pc11: every row has as many values as the header | no quotes and no commas inside a value
py30: 0 ≤ len(data) ≤ 1000 | data has only values JSON can store | path is a file you can write to
py31: 0 to 10⁴ rows after the header | every amount is a valid number
lp22: 0 to 10⁴ rows after the header | an amount can be text that isn't a number
bpy-files-1: 0 to 10⁴ rows after the header | values can be in quotes, with commas inside
bpy-files-2: 0 to 10⁴ rows after the header | key and value are column names in the header
bpy-files-3: 0 to 10⁴ rows after the header | key and value are column names in the header
xa26: text can have blank lines | record has only values JSON can store | name is a column in the header
py22: both dates are valid "YYYY-MM-DD" | b can be before a
py23: 0 ≤ len(text) ≤ 10⁵ | 1 ≤ n ≤ 1000
lp17: both dates are valid "YYYY-MM-DD" | b can be before a
bpy-modules-1: s is a valid date | the year has four digits
bpy-modules-2: s is a valid "YYYY-MM-DD" date | −10⁵ ≤ n ≤ 10⁵
bpy-modules-3: s is a valid "YYYY-MM-DD" date
xa22: a, b ≥ 0 | word has only lowercase letters | start is a valid date and 0 ≤ days ≤ 1000
py32: 0 ≤ len(line) ≤ 1000 | at most one version clause | there can be spaces and a comment
zm20: versions have 1 to 4 numeric parts | versions can have different lengths | spec can be empty
lp23: 1 ≤ len(line) ≤ 1000 | at most one operator
lp24: versions have only numbers and dots | versions can have different lengths | 1 to 10 clauses
bpy-venv-1: v has only digits and dots
bpy-venv-2: 1 to 10 parts in each version | the two can have different lengths
bpy-venv-3: 0 ≤ len(versions) ≤ 1000
xa27: 1 ≤ len(versions) ≤ 1000 | versions have only numbers and dots
py24: 0 ≤ len(pairs) ≤ 10⁵ | names are unique
py25: 0 ≤ len(vs) ≤ 10⁴ | versions have only numbers and dots
lp19: 0 ≤ len(logs) ≤ 10⁴ | every log has an id and at least one more part
bpy-sorting-1: 0 ≤ len(scores) ≤ 10⁴
bpy-sorting-2: 0 ≤ len(scores) ≤ 10⁴
bpy-sorting-3: 0 ≤ len(scores) ≤ 10⁴ | 0 ≤ n ≤ 1000
xa23: 0 ≤ len(words) ≤ 10⁴ | scores and people aren't empty
pc2: 1 ≤ len(logs) ≤ 10⁵ | 1 ≤ k ≤ 1000; there can be fewer than k addresses | compare addresses as text
py27: 0 ≤ len(nums) ≤ 10⁵ | nums is sorted, duplicates allowed
bpy-collections-1: 0 ≤ len(tasks) ≤ 10⁵
bpy-collections-2: 0 ≤ len(tasks) ≤ 10⁵ | priority is a whole number ≥ 0
bpy-collections-3: 0 ≤ len(jobs) ≤ 1000 | work ≥ 1 | 1 ≤ slice_ ≤ 1000
xa24: words has at least two different words | 0 ≤ len(nums) ≤ 10⁵ | sorted_scores is sorted
pc4: keys are strings without dots | nesting is at most 100 deep | values that aren't dicts are kept as they are
py28: nesting is at most 100 deep | lists can be empty
py29: 0 ≤ n ≤ 12
bpy-recursion-1: folders are at most 100 deep and can be empty | file sizes are ints ≥ 0
bpy-recursion-2: folders are at most 100 deep and can be empty
bpy-recursion-3: folders are at most 100 deep and can be empty | there is never a tie for the biggest file
xa25: 0 ≤ len(nums) ≤ 500 | 0 ≤ n ≤ 500
py33: up to 10⁵ calls | items can be used as dict keys
py34: w and h are numbers | k > 0
lp25: up to 10⁵ calls | any value can be pushed
lp26: x and y are numbers and can be negative
bpy-classes-1: amounts are numbers and can be 0 or negative: those raise an error | balance ≥ 0
bpy-classes-2: amounts are numbers and can be 0 or negative: those raise an error | balance ≥ 0
bpy-classes-3: src and dst are different accounts | amount can be 0 or negative: that raises an error
xa28: amounts are numbers | 0 ≤ rate ≤ 1
xi1: 1 ≤ len(cmd) ≤ 100 | path has one or more folders | steps isn't empty
xi2: data is a bytes object | file contents are bytes objects | up to 1000 commits
zf14: strings can contain // and /* | the text without comments and trailing commas is valid JSON
zf15: 0 ≤ len(bindings) ≤ 1000 | every binding has a key and a command
xi13: 0 ≤ len(hooks) ≤ 100 | 0 ≤ len(staged) ≤ 1000
en19: order has everything calc(o) reads | your function returns exactly what calc returns
zf4: items and other fields can be missing | prices ≥ 0
xi4: order has the fields the original code reads | the result must match the original exactly
en20: is_leap takes a year and returns a bool | years from 1 to 9999
zf5: fails(xs) is True for the list you get | 1 ≤ len(xs) ≤ 100 | fails can be called many times
xi5: 0 ≤ len(tests) ≤ 1000 | a test passes when it doesn't raise
ni8: 0 ≤ len(returns) ≤ 1000 | arguments can be any values
en22: fixed versions must not change their inputs unless the problem says so
zf7: text can have no traceback; if it has one, it is complete and has at least one frame | the error message is one line, and nothing follows it
xi7: 0 ≤ len(items) ≤ 10⁴ | per_page ≥ 1 | page ≥ 1
en25: 1 ≤ len(velocities) ≤ 100 | every velocity ≥ 1 | backlog_points ≥ 1
zf12: total ≥ 1 | 1 ≤ len(remaining) ≤ sprint_days
xi11: 1 ≤ len(velocities) ≤ 100 | every velocity ≥ 1 | done_per_day isn't empty
a5: 1 ≤ len(nums) ≤ 10⁵ | all numbers are different, from 0 to len(nums)
a7: 1 ≤ len(nums) ≤ 10⁵ | 1 ≤ nums[i] ≤ len(nums)
a8: 1 ≤ len(digits) ≤ 100 | 0 ≤ digits[i] ≤ 9 | no leading zeros, except the number 0 itself
a9: 1 ≤ len(nums) ≤ 10⁵ | 0 ≤ k ≤ 10⁵; k can be bigger than the list
la6: 0 ≤ len(nums) ≤ 10⁵ | −10⁹ ≤ nums[i] ≤ 10⁹
bdsa-arrays-1: 0 ≤ len(sales) ≤ 10⁵ | sales can be negative (refunds)
bdsa-arrays-2: 0 ≤ len(sales) ≤ 10⁵ | sales can be all negative
bdsa-arrays-3: 1 ≤ len(sales) ≤ 10⁵ | 1 ≤ k ≤ 10⁵; k can be bigger than the list
xb12: 0 ≤ i ≤ len(a) | prices isn't empty | nums has n values, each from 1 to n; values can repeat, and any number of values can be missing
h2: 1 ≤ len(s) ≤ 10⁵ | s has only lowercase letters
h5: 1 ≤ len(nums) ≤ 10⁵ | −10⁹ ≤ nums[i] ≤ 10⁹ | the majority element always exists
h7: 1 ≤ len(ransom_note), len(magazine) ≤ 10⁵ | both have only lowercase letters
a1: 1 ≤ len(nums) ≤ 10⁵ | 1 ≤ k ≤ number of different values | the answer is unique
a3: 0 ≤ len(nums) ≤ 10⁵ | −10⁹ ≤ nums[i] ≤ 10⁹ | duplicates are allowed
a4: 1 ≤ len(nums1), len(nums2) ≤ 10⁴ | the result can be in any order
a6: 1 ≤ len(s) ≤ 10⁴ | s and t have the same length | a character can map to itself
a10: 1 ≤ len(pattern) ≤ 300 | pattern has only lowercase letters | the words of s are separated by single spaces
la1: 0 ≤ len(nums) ≤ 10⁵ | −10⁹ ≤ nums[i] ≤ 10⁹
la2: 2 ≤ len(nums) ≤ 10⁴ | exactly one pair adds up to target | the two positions are different, the values can be equal
la3: 1 ≤ len(nums) ≤ 10⁵ | −10⁹ ≤ nums[i] ≤ 10⁹
lx1: 0 ≤ len(jewels) ≤ 52, all different | 0 ≤ len(stones) ≤ 10⁵ | upper and lower case are different
lx18: 0 ≤ len(points) ≤ 300 | −10⁴ ≤ x, y ≤ 10⁴ | all points are different
bdsa-hashing-1: 0 ≤ len(words) ≤ 10⁵
bdsa-hashing-2: 0 ≤ len(words) ≤ 10⁵ | 1 ≤ k ≤ 1000; there can be fewer than k words
bdsa-hashing-3: 0 ≤ len(words) ≤ 10⁵
xb13: 2 ≤ len(nums) ≤ 10⁴ | words have only lowercase letters | 0 ≤ len(text) ≤ 10⁵
st1: 1 ≤ len(strs) ≤ 200 | words have only lowercase letters and can be empty
st2: 0 ≤ len(s) ≤ 100 | 0 ≤ len(t) ≤ 10⁴ | both have only lowercase letters
st3: 1 ≤ len(s) ≤ 10⁵ | vowels are a, e, i, o, u, in both cases
st4: s is a valid Roman numeral from 1 to 3999
st5: 1 ≤ len(haystack), len(needle) ≤ 10⁴ | both have only lowercase letters
st6: 0 ≤ len(s) ≤ 10⁵ | s has only letters
st7: 1 ≤ len(s) ≤ 10⁵ | s has only lowercase letters
st8: 1 ≤ len(s) ≤ 1000 | an O(n²) solution is fast enough
st9: −2³¹ ≤ x ≤ 2³¹ − 1 | negative numbers are never palindromes
st10: 1 ≤ len(s1), len(s2) ≤ 10⁴ | the lengths can be different
st11: 1 ≤ len(a), len(b) ≤ 10⁴ | both have only 0 and 1, with no leading zeros except "0"
st12: 1 ≤ len(s) ≤ 10⁴ | s has at least one word
st13: 1 ≤ len(paragraph) ≤ 1000 | 0 ≤ len(banned) ≤ 100 | banned words are lowercase | the answer is unique
st14: 1 ≤ len(logs) ≤ 100 | every log has an identifier and at least one more word
ls1: 0 ≤ len(s) ≤ 10⁴ | there can be extra spaces anywhere
ls2: 1 ≤ len(s) ≤ 10⁵ | s can have any characters
ls3: 0 ≤ len(s) ≤ 10⁵ | 0 ≤ k ≤ 10⁹
ls5: 0 ≤ len(strs) ≤ 200 | strings can be empty and can have any characters, also your separator
ls6: 0 ≤ len(s) ≤ 200 | the result is kept between −2³¹ and 2³¹ − 1
lx19: 1 ≤ len(words) ≤ 300 | 1 ≤ len(word) ≤ width ≤ 100
bdsa-strings-1: 0 ≤ len(s) ≤ 10⁵ | s can have any characters
bdsa-strings-2: 0 ≤ len(s) ≤ 10⁵ | s can have any characters
bdsa-strings-3: 0 ≤ len(words) ≤ 10⁴
xb14: a and b have only lowercase letters | 0 ≤ len(s) ≤ 10⁵
t2: 0 ≤ len(chars) ≤ 10⁵ | every item is one character | use O(1) extra memory
t3: 1 ≤ len(nums) ≤ 10⁴ | change nums in place
t4: 0 ≤ len(nums) ≤ 10⁴ | nums is sorted, duplicates allowed | what comes after the first k items doesn't matter
t5: 2 ≤ len(numbers) ≤ 10⁴ | numbers is sorted | there is exactly one answer
t6: 0 ≤ len(a), len(b) ≤ 10⁵ | both lists are sorted
t7: 3 ≤ len(nums) ≤ 3000 | −10⁵ ≤ nums[i] ≤ 10⁵ | triplets can be in any order
t8: 2 ≤ len(height) ≤ 10⁵ | 0 ≤ height[i] ≤ 10⁴
t9: 1 ≤ len(nums) ≤ 10⁴ | nums is sorted and can have negative numbers
t10: 0 ≤ len(nums) ≤ 100 | the order of the kept items can change
lt1: 0 ≤ len(nums) ≤ 10⁵ | nums is sorted, duplicates allowed
lt2: 2 ≤ len(nums) ≤ 10⁵ | nums is sorted | the closest sum is unique
lt3: 0 ≤ len(a), len(b) ≤ 10⁵ | both lists are sorted, duplicates allowed
lt5: 3 ≤ len(nums) ≤ 1000 | −1000 ≤ nums[i] ≤ 1000
`);
