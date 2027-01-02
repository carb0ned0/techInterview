// Constraints for problems, Databases, Programming languages, System design fundamentals, Distributed systems and the first system design case study. One line each: "problem id: limit | limit" (see cons-1.js).
CNS(`
bdb-intro-1: text has at least a header line | every row has as many values as the header
bdb-intro-2: rows can be empty | op is "=", "!=", "<" or ">" | row[col] and value have the same type
bdb-intro-3: text has at least a header line | op is "=", "!=", "<" or ">"
xe10: rows can be empty | ids are unique | city can be any text, also one that tries to change the query
sq2: customer ids are unique; names can repeat | city can be NULL
sq3: product ids are unique | there can be fewer than 3 products
sq4: city can be NULL or empty text; only NULL counts as missing
ldb11: city can be NULL | joined is a date as text, like '2023-03-01'
ldb15: amounts are > 0 | a refunded order has status 'refunded'
bdb-sql-1: prices are > 0 | two products can have the same price
bdb-sql-2: prices are > 0 | there can be no products that fit
bdb-sql-3: page 2 can be empty or have fewer than 3 products
xe11: city can be NULL | two products can have the same price
sq5: an order can belong to a customer that doesn't exist: leave it out
sq6: a customer can have any number of orders, also none
sq7: manager_id is NULL for the top boss | an employee has at most one manager
sq8: a customer can have any number of orders, also none
ldb16: a customer can have several orders with the same amount | a customer can have no paid order
bdb-joins-1: an order can belong to a customer that doesn't exist: leave it out | only status 'paid' counts
bdb-joins-2: a customer can have no orders, or only unpaid ones
bdb-joins-3: city can be NULL | list each pair once
xe12: manager_id can be NULL | a customer can have no orders at all
sq9: only status 'paid' counts | a customer without paid orders doesn't appear
sq10: only status 'paid' counts
sq11: every category in the result has at least one product
ldb12: amounts are > 0 | a status without orders doesn't appear
ldb17: city can be NULL | customers can have no orders
bdb-groupby-1: there can be no orders | a status without orders doesn't appear
bdb-groupby-2: only status 'paid' counts | a customer can order several times on one day
bdb-groupby-3: only status 'paid' counts | a customer without paid orders doesn't appear
xe13: salaries are > 0 | a customer can order several times on one day
sq18: a student can take no course at all | nobody takes the same course twice
sq19: there is at least one course | nobody takes the same course twice
ldb3: a student can take no course at all | nobody takes the same course twice
bdb-er-1: the columns must be in the given order | SQLite must accept every statement
bdb-er-2: the columns must be in the given order | returned_on is the only date that may be NULL
bdb-er-3: returned_on is NULL while the book is out | dates are text like '2024-06-01'
xe16: the columns must be in the given order | a product appears at most once in an order
sq22: SQLite is used, with foreign keys turned on | age is optional
zd13: at least one row | at most 10 columns | all rows have the same columns
ldb9: 0 ≤ len(rows) ≤ 1000 | values can be None | cols has at least one column
bdb-keys-1: SQLite is used | age may be NULL
bdb-keys-2: SQLite is used, with foreign keys turned on
bdb-keys-3: email and age can be missing or break the rules | don't check with a SELECT first
xe25: SQLite is used, with foreign keys turned on | the insert can break any of the rules
sq12: two products can have the same price: then they share a rank
sq13: only status 'paid' counts | a day can have several orders
sq14: two employees can have the same salary
ldb1: a customer can have several orders on the same day
ldb18: only status 'paid' counts | the first two days have fewer than 3 days to average
bdb-window-1: two employees can have the same salary: then they share a rank
bdb-window-2: a department can have only one employee
bdb-window-3: every day appears once | temp can be negative
xe14: two employees can have the same salary | every day in weather appears once
sq15: several employees can have the same salary | there can be fewer than 2 different salaries
sq16: manager_id is NULL for the top boss | nobody is their own manager, directly or indirectly
sq17: a customer can have only one order
ldb2: only status 'paid' counts | a customer can have no paid orders
bdb-cte-1: a department can have only one employee
bdb-cte-2: nobody is their own manager, directly or indirectly | Yan can have no reports
bdb-cte-3: manager_id is NULL for the top boss | nobody is their own manager, directly or indirectly
xe15: a day can have no paid orders | nobody is their own manager, directly or indirectly
sq32: ids are consecutive, without gaps | a number can have several runs
sq33: the previous row by day counts as the previous day | temp can be negative
sq34: several employees can have the same salary | a department can have fewer than 3 salaries
sq35: ids are unique | an email can appear any number of times
bdb-sqlinterview-1: an email can appear any number of times | list each email once
bdb-sqlinterview-2: a customer can have several orders on the same day | a customer can have no orders
bdb-sqlinterview-3: a customer can order several times on one day | list each name once
xe26: ids in logs are consecutive | an email can appear any number of times
sq20: 0 ≤ len(rows) ≤ 1000 | all rows have the same columns
sq21: 0 ≤ len(rows) ≤ 1000 | the same line can appear twice | a customer always has the same city
ldb19: 1 ≤ len(attrs) ≤ 10 | attributes are single capital letters
bdb-normalization-1: 0 ≤ len(rows) ≤ 1000 | all rows have the same columns
bdb-normalization-2: at least one row | all rows have the same columns | lhs and rhs have no column in common
bdb-normalization-3: at least one row | the dependency may not hold: then the split can lose information
xe17: a list can have one item or several | column numbers start at 0
sq23: return one CREATE INDEX statement | don't change the table or the query
sq24: 1 ≤ n ≤ 10¹⁸ | f ≥ 2 | use whole numbers only
ldb13: every query and index uses columns of the same table | there can be no index that fits
bdb-indexes-1: 0 ≤ len(rows) ≤ 10⁵ | values of one column can be compared and can repeat
bdb-indexes-2: lo ≤ hi | index is sorted | there can be no value in the range
bdb-indexes-3: 0 ≤ len(prefix) ≤ len(cols) | several rows can have the same key
xe18: n ≥ 1 | f ≥ 2 | eq_cols can have columns that aren't in the index
sq26: amount > 0 | src or dst can be an account that doesn't exist
zd9: a transaction can have no commit or abort at the end | don't change start
ldb5: src or dst can be an account that doesn't exist | amount can be 0 or negative | don't change accounts
ldb21: log can be empty | a transaction can have no commit or abort at the end | don't change disk
bdb-acid-1: balances are whole numbers ≥ 0 | names are unique
bdb-acid-2: amount ≥ 0 | src or dst can be an account that doesn't exist
bdb-acid-3: transfers can be empty | any of the transfers can fail
xe20: qty ≥ 1 | the item can be one that doesn't exist
sq31: customers and orders can come in any order | an order can belong to an unknown customer
zd12: partitions ≥ 1 | buckets ≥ 1
ldb23: limit ≥ 1 | every item with the same pk has a different sk
bdb-nosql-1: ts ≥ 0, in seconds | bucket ≥ 1
bdb-nosql-2: messages can be empty and in any order | ts ≥ 0 | bucket ≥ 1
bdb-nosql-3: n ≥ 1 | 0 ≤ now | bucket ≥ 1 | a partition can be missing
xe23: 0 ≤ ts < 10¹⁰ | limit ≥ 1 | a user can have no posts
sq25: index_cols has at least one column | eq_cols can be empty | range_col isn't in eq_cols
zd8: the SQL is valid for SQLite
ldb4: plan can be empty | a line that isn't a scan starts with another word
ldb20: 0 ≤ len(rows) ≤ 10⁵ | size ≥ 1 | ids are unique; amounts can repeat
bdb-explain-1: return one CREATE INDEX statement
bdb-explain-2: return one CREATE INDEX statement for both parts of the query
bdb-explain-3: created is text like '2024-01-31' | don't use a function on created
xe19: posts can be empty | size ≥ 1 | several posts can have the same author
sq27: 0 ≤ len(schedule) ≤ 500 | op is "r" or "w"
zd10: every transaction reads before it writes | delta can be negative
ldb6: op is "r", "w", "c" or "a" | item is None for "c" and "a"
bdb-isolation-1: every transaction reads before it writes | schedule can be empty
bdb-isolation-2: every transaction reads before it writes | each transaction writes once
bdb-isolation-3: every transaction reads before it writes | each transaction writes once
xe21: another user can change the row between the read and the write
sq28: versions of a row never overlap in time | the row can be missing at time ts
zd11: transaction ids are whole numbers ≥ 1 | active can be empty
ldb7: a row has at most one current version | don't change versions
ldb22: start < commit for every transaction | all times are different
bdb-mvcc-1: a key has at most one current version | tx numbers only go up
bdb-mvcc-2: key can be one that was never written | snapshot can be empty
bdb-mvcc-3: only versions that were replaced or deleted can go
xe22: a key has at most one current version | ts only goes up from one write to the next
sq29: tables go from newest to oldest | None means deleted
sq30: tables go from newest to oldest | None means deleted
ldb8: 0 ≤ len(writes) ≤ 10⁵ | a key can be written many times | None means deleted
ldb24: m ≥ 2 | k ≥ 1 | keys aren't empty text
bdb-lsm-1: limit ≥ 1 | None means deleted
bdb-lsm-2: tables go from oldest to newest | None means deleted
bdb-lsm-3: tables go from oldest to newest | there can be no tables
xe24: tables go from newest to oldest | None means deleted
xb1: the program is always valid | numbers are whole numbers ≥ 0
xb2: op is +, - or * | the tree can be a single number or name
xb3: loose_add gets numbers or strings
nb4: x is a bool, None, an int, a float or a string
lg5: there can be no functions | every function takes one argument
xb4: 0 ≤ rate ≤ 1 | don't change the caller's list
nb6: k can be new or already in d | don't change the inputs
xb5: lists can be nested 5000 levels deep | lists can be empty | don't use recursion
xb6: objects can point at each other in a circle | every name is in the heap
nb10: every name is in refs | an object can point to itself
lg8: 0 ≤ id < 65536 | 0 ≤ flags < 256 | temp fits in a signed 32-bit integer and can be negative
xb7: a pointer is an index inside mem | values fit in a signed 32-bit integer | every string ends with a 0 byte
nb12: k ≥ 0 | p can be 0 or an address that isn't in memory
xb8: s can have other characters than digits | host and port can be missing
nb14: a task can end without yielding anything | tasks can be empty
xb11: s can be empty | n is a power of 2
zp19: f can return any value | and_then gets a function that returns Ok or Err
xb9: kind is "&" or "&mut" | b can be 0
nb16: 0 ≤ len(events) ≤ 1000 | a drop always matches a borrow that is active
xb10: x can be any whole number | addr can be outside the memory: then an error is raised
xd1: log can be empty | times never go back | every stage is in STAGES
bhld-scaling-1: servers has at least one server
xd3: n_servers ≥ 1 | rps ≥ 0 | per_server > 0 | a token can be one nobody gave out
xd2: every number is > 0 | storage uses 1 TB = 10¹² bytes
xd4: server is a known one | all servers can be unhealthy or draining at the same time
lh2: now can be after the expiry time | the key can be missing
bhld-caching-2: capacity ≥ 1 | stats can be called before any lookup
bhld-caching-3: capacity ≥ 1 | loader can return None
xd5: capacity ≥ 1 | ttl > 0 | now never goes back | the key can be missing from the database
lh3: name isn't empty and can have several dots | content is text
bhld-cdn-1: header can be empty | upper and lower case count the same | values are whole numbers
bhld-cdn-2: header can be empty | several directives can appear together
bhld-cdn-3: now ≥ stored_at | has_etag is True or False
xd6: at least one edge | header can have spaces and capital letters
zh6: req is a set of tags and can match several rules or none
bhld-sqlnosql-1: addresses can be missing or empty
bhld-sqlnosql-2: addresses can come in any order | uid can be one that doesn't exist
bhld-sqlnosql-3: 0 ≤ len(orders) ≤ 10⁵ | the user can have no orders
xd7: amount can be 0 or negative | an account can be missing | k ≥ 1
bhld-datamodel-1: type can be one that isn't known: then an error is raised
bhld-datamodel-2: prefix can be empty | limit is None or ≥ 1
bhld-datamodel-3: month looks like "2024-01", or "2024" for a whole year | the user can have no orders in that month
xd8: 0 ≤ ts < 10¹⁰ | k ≥ 1 | two messages can have the same timestamp
lh7: total ≥ 1 | every node is in at most one group
bhld-cap-1: 1 ≤ w, r ≤ n
bhld-cap-2: 1 ≤ w, r ≤ n
bhld-cap-3: 1 ≤ r ≤ len(replies) | versions are whole numbers
xd12: 1 ≤ w, r ≤ n | any replicas can be down
bhld-queues-1: the queue can be empty
bhld-queues-2: timeout > 0 | now never goes back | a message can be received several times
bhld-queues-3: attempt ≥ 0 | fail_count ≥ 0 | base and cap are > 0
xd13: max_tries ≥ 1 | the same id can come more than once | the handler can raise an error
sd20: the same key can come with the same body or another one
lh44: method can be any HTTP method, such as "DELETE" | headers can be empty
bhld-api-2: size ≥ 1 | ids are increasing, with gaps | after can be an id that doesn't exist
bhld-api-3: cursor can be any text, also one you didn't make
xd15: body can miss "item" | the same key can come with the same body or another one
zh13: data can be empty | delete only gets a digest that is stored
lh46: size_gb and age_days are ≥ 0 | several rules can match an object, or none
bhld-blob-1: expires is a time in whole seconds | method, path and secret are text
bhld-blob-2: sig can be any text | now can be after expires
bhld-blob-3: filename can be empty or have characters that aren't allowed | size can be 0
xd17: sig can be any text | size ≥ 1 | part_size ≥ 1
sd26: 0 ≤ len(times) ≤ 10⁵ | times is sorted | algo is "fixed" or "sliding"
sd27: limit ≥ 1 | window > 0 | t never goes back
lh12: limit ≥ 1 | window > 0 | times is sorted and only has times up to now
lh50: capacities are ≥ 1 | rates are ≥ 0 | requests are sorted by time
bhld-ratelimit-1: 0 ≤ len(times) ≤ 10⁵ | limit ≥ 0 | window ≥ 1 | times is sorted
bhld-ratelimit-2: 0 ≤ len(times) ≤ 10⁵ | limit ≥ 0 | window ≥ 1 | times is sorted
bhld-ratelimit-3: 0 ≤ len(times) ≤ 10⁵ | capacity ≥ 1 | rate ≥ 0 | times is sorted
xd21: capacity ≥ 1 | rate > 0 | now never goes back
sd37: alias can be one that is taken | ttl is None or > 0 | code can be one that isn't known
zh18: 0 ≤ len(clicks) ≤ 10⁵ | referrer can be empty text
lh14: alias can be any text | upper and lower case count the same for reserved and taken names
lh52: alias can be one that is taken | ttl is None or > 0 | code can be one that isn't known
bhld-url-1: url is a full http or https address | no user name in it, and no IPv6 address
bhld-url-2: length ≥ 1 | the same page can appear in urls more than once
bhld-url-3: code can be one that isn't known | a code can have no expiry time
xd24: n ≥ 0 | start ≥ 0 | ttl is None or > 0
bdist-intro-1: base ≥ 1 | cap ≥ 1 | attempt ≥ 0
bdist-intro-2: max_attempts ≥ 1 | base and cap are ≥ 1 | results can be shorter than max_attempts
bdist-intro-3: amount > 0 | max_attempts ≥ 1 | a fate is "lost_request", "lost_reply" or "ok"
xe1: attempt ≥ 0 | 0 ≤ jitter ≤ 1 | cluster_size ≥ 1
bdist-consistency-1: 0 ≤ upto ≤ len(log) | a key can be written many times
bdist-consistency-2: a replica has applied at most len(log) entries | reads can be empty
bdist-consistency-3: 0 ≤ last ≤ len(log) | order has only replicas from progress
xe2: 0 ≤ upto ≤ len(log) | a key can be written many times | no replica may have caught up yet
bdist-quorum-1: w ≥ 1 | live has only names from replicas and can be shorter than w
bdist-quorum-2: 1 ≤ r ≤ len(ask) | a replica can miss the key
bdist-quorum-3: a replica can miss a key | the same version always has the same value
xe3: 1 ≤ r, w ≤ n | a replica can miss the key
bdist-gossip-1: a node can be in only one of the tables | counters are ≥ 0
bdist-gossip-2: pairs can be empty | don't change tables
bdist-gossip-3: timeout ≥ 1 | history can be shorter than timeout
xe9: counters are ≥ 0 | timeout > 0 | a node can be in only one of the tables
bdist-mapreduce-1: docs can be empty | mapper can return an empty list
bdist-mapreduce-2: r ≥ 1 | a key can be text or a number
bdist-mapreduce-3: r ≥ 1 | docs can be empty
xe7: r ≥ 1 | words are separated by spaces | upper and lower case count the same
bdist-blockchain-1: index and nonce are whole numbers ≥ 0
bdist-blockchain-3: 0 ≤ difficulty ≤ 16 | chain can be empty | any field of a block can be wrong
xe8: 0 ≤ difficulty ≤ 4, so mining stays quick | any field of a block can be wrong
bdist-consensus-1: 1 ≤ len(match) ≤ 100 | match[i] ≥ 0
bdist-consensus-2: either log can be empty | terms never go down inside a log
bdist-consensus-3: a follower is None when it's down | terms never go down inside a log
xe4: n ≥ 1 | a candidate can have an old term or an old log
bdist-clocks-1: a message is sent before it's received | events can be empty
bdist-clocks-2: a message is sent before it's received | two events can have the same stamp
bdist-clocks-3: order has every event index exactly once
xe5: counters are ≥ 0 | a node that is missing from a clock counts as 0
bdist-2pc-1: 0 ≤ len(steps) ≤ 100 | ok is True or False
bdist-2pc-2: done can be empty | outcomes can miss a name or a try
bdist-2pc-3: 0 ≤ len(steps) ≤ 100 | outcomes can miss a name or a try
xe6: any reply can be lost | fail_at is None or the number of a step, from 0
bhld-sharding-1: n ≥ 1 | key is text
bhld-sharding-2: bounds is sorted and starts with "" | upper and lower case count the same
bhld-sharding-3: n ≥ 1 | keys can be empty
`);
