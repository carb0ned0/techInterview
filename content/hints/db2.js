// ==== db.sqlinterview ====
HZ("xe26",
"ROW_NUMBER numbers tied rows differently; DENSE_RANK gives ties the same rank with no gaps, so rank ≤ 2 means the top two distinct values. For gaps and islands, id minus a row number counted <i>within each value</i> stays constant along a run. To keep the first row of each duplicate group, number the rows from the smallest id.",
"q_top2 uses ROW_NUMBER, so the tied 9s take both places and the 8 is lost. q_runs numbers all rows together, so id − row number is the same for every row and runs of one num merge across gaps. q_dedupe orders by id descending, so it keeps the largest id of each email.",
"Fix 1: replace ROW_NUMBER with DENSE_RANK in q_top2. Fix 2: add PARTITION BY num to the window in q_runs. Fix 3: order the dedupe window by id ascending.");
HZ("bdb-sqlinterview-1",
"Duplicates are values whose group has more than one row: GROUP BY the column, then HAVING COUNT(*) > 1 filters the groups.",
"Group people by email and keep the groups with more than one row, sorted by email.",
"Select email from people, group by email, keep groups whose row count is above 1, order by email.");
HZ("sq33",
"LAG(temp) OVER (ORDER BY day) is yesterday's temperature on each row; the first day gets NULL, and a comparison with NULL is never true, so it drops out by itself.",
"Compute each day's previous temperature in a subquery, then keep the days whose temperature is greater than it.",
"Inner query: id, temp and LAG(temp) ordered by day as prev. Outer query: where temp > prev, select id, sorted by id.");
HZ("sq35",
"To keep one row per duplicate group, find the row to keep (the smallest id per email) and delete everything else. Several SQL statements can be returned separated by a semicolon.",
"A subquery grouping people by email gives MIN(id) per email. Delete the rows whose id isn't in that list, then select the remaining rows sorted by id.",
"First statement: DELETE FROM people where id is not in (the smallest id per email, from a GROUP BY subquery). Second statement, after a semicolon: SELECT id, email FROM people ORDER BY id.");
HZ("sq32",
"LAG(num, k) OVER (ORDER BY id) brings the value from k rows earlier onto the current row. A number appears three times in a row exactly when a row equals both of the two rows before it. Window results must be filtered in an outer query.",
"In a subquery, add the previous value and the one before it to every row. Outside, keep rows where num equals both, and return the distinct nums.",
"Inner query: num with LAG(num, 1) and LAG(num, 2), both ordered by id. Outer query: where num equals both lagged values, select DISTINCT num and sort.");
HZ("bdb-sqlinterview-2",
"\"The first row per group\" is ROW_NUMBER partitioned by the group and ordered by the rule for first (date, then id); keep row 1. A CTE makes that step readable.",
"In a CTE, number each customer's orders by created, then id. Join row 1 of each customer to customers and keep those whose status is paid.",
"CTE firsts: customer_id, status and ROW_NUMBER over (partition by customer, order by created, id). Main query: join to customers on the id, keep rn = 1 and status 'paid', select the name, sort by name.");
HZ("bdb-sqlinterview-3",
"Consecutive days can be found with a self join: pair two orders of the same customer whose dates differ by exactly one day. julianday() turns 'YYYY-MM-DD' text into day numbers you can subtract.",
"Join orders to orders on the same customer, with the second date one day after the first, then join customers for the name. A customer can match several pairs, so use DISTINCT.",
"From orders a join orders b on the same customer and julianday(b.created) − julianday(a.created) = 1; join customers on a's customer id; select DISTINCT name, sorted.");
HZ("sq34",
"\"Top three distinct salaries per department\" is top-N per group with ties: DENSE_RANK partitioned by department and ordered by salary descending gives every tie the same rank without gaps.",
"Rank employees inside their department in a subquery, then keep ranks 1 to 3 outside and sort as asked.",
"Inner query: dept, name, salary and DENSE_RANK over (partition by dept, order by salary descending). Outer query: keep rank ≤ 3, sort by dept, salary descending, name.");
// ==== db.normalization ====
HZ("xe17",
"1NF means one atomic value per cell, cleanly trimmed. A dependency a → b is checked by remembering, for each value of column a, the b value first seen with it. A lossless split on a → b keeps column a in both tables, because it's the join key.",
"atomic leaves a leading space on every item after the first. fd_holds keys its dictionary by column b, so it actually tests b → a, the reverse direction. split removes column a from t2 as well as b, so nothing links the two tables any more.",
"Fix 1: strip each item before appending it. Fix 2: key the dictionary by the row's column a value and compare the stored value with column b. Fix 3: when building t2, skip only index b.");
HZ("sq20",
"A functional dependency A → B holds in the data when no two rows agree on all A columns but disagree on B. A dictionary from the A values (as a tuple) to the B value seen first lets you check this in one pass.",
"Build each row's key from the lhs columns. If the key was seen before with a different rhs value, the dependency is broken. An empty table trivially satisfies it.",
"Keep a dict. For each row, make a tuple of its lhs values; if that tuple is in the dict with a different rhs value, return False; otherwise remember the rhs value for it. After the loop, return True.");
HZ("bdb-normalization-1",
"lhs → rhs holds when rows with equal lhs values always have equal rhs values. With several columns on each side, compare tuples.",
"Map each row's lhs tuple to its rhs tuple. If a later row has the same lhs tuple but a different rhs tuple, the dependency fails.",
"For each row, build the lhs tuple and the rhs tuple. Use setdefault to store the rhs tuple the first time; if the stored value differs from the current one, return False. Return True at the end.");
HZ("sq21",
"Normalising means each fact is stored once: customer → city goes in a customers table, order → customer in an orders table, and the order lines in their own table. Sets remove the duplicate copies.",
"Read each flat row once and add its pieces to three sets: (customer, city), (order_id, customer) and (order_id, product, price). Sort each set at the end.",
"Create three empty sets. Unpack each row into its five fields and add the three tuples. Return the three sets as sorted lists, in the order customers, orders, lines.");
HZ("bdb-normalization-2",
"Splitting on a dependency lhs → rhs moves (lhs, rhs) into its own table and removes rhs from the original, keeping lhs there as the link. Converting rows to tuples in a set removes duplicates.",
"t1's columns are lhs followed by rhs. t2's columns are every original column except the rhs ones, in their original order (lhs stays, so the tables can be joined).",
"Take the column order from the first row. Build the two column lists, project every row onto each list as a tuple, put them in sets, and return both as sorted lists.");
HZ("bdb-normalization-3",
"A decomposition is lossless if joining the parts back on the shared columns (lhs) gives exactly the original set of rows, with nothing missing and nothing extra.",
"Decompose, then pair every t2 row with every t1 row that has the same lhs values. Merge each matching pair into a full row in the original column order, and compare the set you get with the original set of rows.",
"Recompute the two column lists, call decompose, and turn each tuple back into a dict with zip. For every matching pair (equal on all lhs columns), merge the dicts and add the full tuple to a set. Return whether that set equals the set of original row tuples.");
HZ("ldb19",
"The closure of a set of attributes X is everything X determines through repeated use of the FDs. X is a superkey if its closure is all the attributes. BCNF requires every non-trivial FD (rhs not inside lhs) to have a superkey on the left.",
"Write a closure helper that keeps applying FDs whose lhs is already covered until nothing new is added. Then report each FD that is non-trivial and whose lhs closure isn't the full attribute set.",
"closure(x): start with the set of x's letters; loop, and for every FD with lhs inside the set and rhs not yet inside, add the rhs and note a change; stop when a full pass changes nothing. Then go through the FDs in order and keep those where rhs isn't a subset of lhs and closure(lhs) differs from the set of all attributes.");
// ==== db.indexes ====
HZ("xe18",
"One B-tree level reaches f keys, two reach f², and so on; you stop as soon as the capacity is at least n. A composite index is sorted by its first column, then the second, so only a leading run of filtered columns can be used. Put equality columns first, then the sort or range column.",
"reads keeps going when the capacity equals n exactly, so it counts one level too many. prefix_len counts every filtered column wherever it sits, ignoring the leftmost-prefix rule. The index starts with created, so the equality filter on customer_id can't be searched.",
"Fix 1: loop only while the capacity is strictly less than n. Fix 2: walk the index columns in order, count while each one is in eq_cols, and stop at the first that isn't. Fix 3: put customer_id first and created second in the index.");
HZ("bdb-indexes-1",
"An index is just a sorted list of (value, row position) pairs. Python sorts tuples by their first item, then the second, which is exactly value then position.",
"Pair each row's value in col with its position using enumerate, and sort the pairs.",
"Return sorted((row[col], i) for each position i and row in enumerate(rows)).");
HZ("sq24",
"One B-tree level reaches f pages, two levels reach f × f, and h levels reach f<sup>h</sup>. You need the smallest h whose capacity is at least n. Integer multiplication avoids the rounding errors of logarithms.",
"Start with one level, whose capacity is f. While the capacity is still below n, multiply it by f and add a level.",
"Set h to 1 and the capacity to f. Loop while the capacity is less than n: multiply it by f and increase h. Return h. (n = 1 or n ≤ f gives 1.)");
HZ("sq23",
"An index helps a WHERE clause when its leading columns are the ones the query filters with =. SQLite's EXPLAIN QUERY PLAN shows SEARCH … USING INDEX when one is used, and SCAN when it reads the whole table.",
"The query filters on customer_id and status with equality, so an index whose columns are those two (customer_id first is a good choice, as it's the more selective) lets SQLite search instead of scan.",
"Return a single CREATE INDEX statement on the orders table that lists customer_id and then status. Give it any unique name.");
HZ("bdb-indexes-2",
"Binary search (<code>bisect</code>) finds positions in a sorted list in O(log n). On a list of (value, position) pairs, search with tuples: (lo, −1) sorts before every entry equal to lo, and (hi, infinity) sorts after every entry equal to hi.",
"Find where the range starts with bisect_left and where it ends with bisect_right, then return the positions of the entries in that slice, in index order.",
"start = bisect_left(index, (lo, -1)); end = bisect_right(index, (hi, float('inf'))); return the second item of each entry in index[start:end].");
HZ("bdb-indexes-3",
"A composite index is sorted by the tuple of its columns, so all keys that start with a given prefix sit next to each other. Binary search finds the first one; a one-item tuple <code>(prefix,)</code> sorts before every entry whose key starts with that prefix.",
"Build the index as sorted (key tuple, position) pairs. bisect_left to the first candidate, then walk forward while the key's first len(prefix) values equal the prefix, collecting positions.",
"Build idx from tuple(row[c] for c in cols) and the position, sorted. i = bisect_left(idx, (tuple(prefix),)). While i is in range and idx[i]'s key starts with the prefix, append its position and move on. Return the list.");
HZ("ldb13",
"A composite index serves a query when its leading columns are the query's equality columns (in any order among themselves), and the next column is the range column or, if there's no range, the ORDER BY column. Python's <code>max</code> with a tuple key handles the tie-breaks.",
"Write serves(index, query): check that the first len(eq) index columns form exactly the set eq, then check the next column against the range column, or the order column if there's no range. Then score each candidate by how many queries it serves.",
"serves: if the index is shorter than eq or its first k columns differ from eq as a set, return False; pick the next needed column (range, else order); if none, return True; otherwise require the index to have a column at position k equal to it. Choose the candidate index i maximising (number served, −its length, −i) and return it.");
// ==== db.acid ====
HZ("xe20",
"A failed transaction must be undone with ROLLBACK, or its earlier statements stay (and the transaction stays open). An UPDATE that matches no row isn't an error: check <code>cursor.rowcount</code>. After a crash, only transactions with a commit record in the log are redone.",
"When the stock would go negative, the IntegrityError is caught but the sale insert is never undone. An unknown item updates 0 rows and the transaction commits a sale for something that doesn't exist. recover applies every set, including those from transactions that never committed.",
"Fix 1: run ROLLBACK in the except branch before returning False. Fix 2: keep the UPDATE's rowcount and, if it isn't 1, roll back and return False instead of committing. Fix 3: first collect the ids of committed transactions, then apply only sets whose transaction is in that set.");
HZ("ldb5",
"Atomic means all or nothing: either both balances change or neither does. Copying the dict first means the input is never touched, and an early return leaves no half-done change.",
"Copy the accounts, check every reason the transfer can't happen before changing anything, then do both changes on the copy.",
"Make a copy. If src or dst is missing, the amount isn't positive, or src has less than the amount, return the copy unchanged. Otherwise subtract from src, add to dst, and return the copy.");
HZ("bdb-acid-1",
"<code>sqlite3.connect(\":memory:\", isolation_level=None)</code> turns off Python's automatic transactions, so you control BEGIN and COMMIT. Constraints such as PRIMARY KEY, NOT NULL and CHECK make the database reject bad data.",
"Create the acct table with the name as primary key and a CHECK that the balance isn't negative, then insert every (name, balance) pair from the dict.",
"Connect with isolation_level=None, execute the CREATE TABLE with the constraints from the statement, executemany an INSERT over the dict's items, and return the connection.");
HZ("zd9",
"A write-ahead log lists changes in order. After a crash, a transaction's changes count only if its commit record made it into the log; aborted and unfinished transactions are discarded.",
"First find the set of committed transaction ids. Then replay the log in order on a copy of the start state, applying only the sets that belong to committed transactions.",
"committed = the tx of every commit record. state = a copy of start. For each record that is a set and whose tx is committed, assign its value to its key. Return state.");
HZ("sq26",
"A transaction makes several statements all-or-nothing. In Python's sqlite3, <code>with con:</code> commits when the block finishes and rolls back if an exception escapes it. <code>cursor.rowcount</code> tells you how many rows an UPDATE changed.",
"Subtract from the source only if it has enough (put <code>balance &gt;= amount</code> in the WHERE), then add to the destination. If either UPDATE changes no row, raise an exception inside the with block so everything is rolled back.",
"Inside try and a with con block: run the guarded debit and raise if its rowcount isn't 1; run the credit and raise if its rowcount isn't 1. After the block, return True. Catch your exception outside the block and return False.");
HZ("bdb-acid-2",
"BEGIN starts a transaction, COMMIT keeps it and ROLLBACK undoes it. An UPDATE that matches no row changes 0 rows without an error, and a CHECK violation raises sqlite3.IntegrityError.",
"Begin, debit src and credit dst, keeping both rowcounts. If either isn't 1, roll back and return False. If the CHECK fails, catch the error, roll back and return False. Otherwise commit.",
"transfer: execute BEGIN; in try, run both UPDATEs and store their rowcounts; on a bad count ROLLBACK and return False; else COMMIT and return True. In the except for IntegrityError, ROLLBACK and return False.");
HZ("bdb-acid-3",
"One transaction can hold many statements; a single ROLLBACK undoes all of them. That's how a batch becomes all or nothing.",
"Open one transaction before the loop. Run every transfer's two UPDATEs inside it; on the first failure (bad rowcount or IntegrityError) roll back everything and return False. Commit only after the loop.",
"batch: BEGIN; in try, loop over the transfers running both UPDATEs and checking both rowcounts (ROLLBACK and return False if one isn't 1); after the loop COMMIT and return True. On IntegrityError, ROLLBACK and return False.");
HZ("ldb21",
"Recovery has two passes. Redo repeats history: apply every logged change in order, committed or not. Undo then reverses the changes of \"loser\" transactions (begun but never committed), walking the log backwards and restoring old values.",
"Forward pass: track which transactions began and which committed, and apply every set's new value. Losers are begun minus committed. Backward pass: for each set by a loser, restore its old value, or delete the key if old is None.",
"Copy disk. Loop forward over the log: record begins and commits, and for sets assign the new value. Compute the losers. Loop over the reversed log: for sets by losers, pop the key when old is None, else put old back. Return the copy.");
// ==== db.nosql ====
HZ("xe23",
"Sort keys are compared as strings, so numbers must be zero-padded (<code>str.zfill</code>) to sort correctly. The partition key groups the items a query reads together; the sort key orders them inside the partition. Hash partitioning maps a key's hash onto a node with the remainder operator.",
"keys pads the timestamp to 10 digits. put stores each post under its partition key, then its sort key. timeline reads one partition and sorts the sort keys in descending order to get the newest first. node_for reduces the hash to one of n nodes.",
"Blanks in order: the zero-padding string method; the partition-key variable; the boolean that makes sorted descending; the remainder operator.");
HZ("bdb-nosql-1",
"Time bucketing keeps partitions bounded: integer division of the timestamp by the bucket size gives the bucket number, which becomes part of the partition key.",
"Combine the chat id and ts // bucket with a '#' between them.",
"Return the chat, then '#', then the integer quotient of ts by bucket, as one string.");
HZ("sq31",
"Document stores keep together what's read together: each customer document embeds its orders, so one read returns everything. Building a dict keyed by customer id lets you attach each order in one pass.",
"Create a document per customer with an empty orders list, then go through the orders sorted by id and append each one to its customer's list, skipping unknown customers. Return the documents sorted by customer id.",
"docs = {id: {'id', 'name', 'orders': []}} for each customer. For each (oid, cid, amount) in sorted orders, if cid is in docs, append {'id': oid, 'amount': amount}. Return [docs[k] for k in sorted(docs)].");
HZ("bdb-nosql-2",
"Inside a wide-column partition, rows are kept in clustering order; for a chat that's newest first. A dict of lists modelled with setdefault plays the role of the table.",
"Append each (ts, text) to the list for its partition key, then sort every list in descending order.",
"table = {}; for each message, setdefault(partition(chat, ts, bucket), []).append((ts, text)). Then sort each list with reverse=True. Return table.");
HZ("zd12",
"A partition lives on one node, so a very popular key overloads it (a hot partition). Bucketing appends a suffix like #0, #1, … so the same logical key spreads over several partitions; readers then have to query every bucket.",
"Count how many times each key has been written so far; with buckets > 1 the stored key is key#(count mod buckets). Hash the stored key with SHA-256, take it modulo the number of partitions, and add one to that partition's load.",
"seen = {}, load = [0] * partitions. For each key: n = seen.get(key, 0), then seen[key] = n + 1; build the stored key (with the bucket suffix only if buckets > 1); add 1 to load[int(sha256 hex, 16) % partitions]. Return load sorted descending. reads_needed returns buckets.");
HZ("bdb-nosql-3",
"With time-bucketed partitions, reading the latest messages means starting at the current bucket and walking backwards one bucket at a time until you have enough. Each step is one partition read.",
"Compute now's bucket number. While the bucket is ≥ 0 and you have fewer than n texts, add that partition's texts (already newest first), count the read and move to the previous bucket.",
"out = [], b = now // bucket, reads = 0. Loop while b ≥ 0 and len(out) < n: extend out with the texts of table.get(chat#b, []), add 1 to reads, subtract 1 from b. Return (out[:n], reads).");
HZ("ldb23",
"A single-table query reads one partition (pk) and selects a range of sort keys, here those starting with a prefix, in ascending or descending order. Pagination continues strictly after the last key returned.",
"Collect the sort keys of matching items, sorted in the requested direction. If start_after is given, keep only keys beyond it in that direction. Take limit keys; return the last one as the next cursor only when more keys remain.",
"sks = sorted sort keys with this pk and the prefix (reverse when not forward). If start_after is set, keep keys greater than it (forward) or smaller (backward). page = the first limit. Return (page, page[-1] if more than limit keys remained, else None).");
// ==== db.explain ====
HZ("xe19",
"One query can fetch many rows by id with <code>WHERE id IN (?, ?, …)</code>. Keyset pagination filters on the key being greater than the last one seen and caps the page with LIMIT. In EXPLAIN QUERY PLAN, a full read of a table appears as a line starting with SCAN, an index lookup as SEARCH.",
"names_for builds one placeholder per distinct author and needs the membership operator. page_after wants ids strictly after last_id, ordered, and at most size of them. scans looks for plan lines that begin with the scan keyword.",
"Blanks in order: the list-membership keyword; the strictly-greater comparison; the keyword that limits the number of rows; the plan word for a full table scan (in capitals).");
HZ("bdb-explain-1",
"An index on the filtered column lets SQLite SEARCH (jump to the matching rows) instead of SCAN (read every row). It's created with <code>CREATE INDEX name ON table(column)</code>.",
"The query filters orders by customer_id with equality, so an index whose first column is customer_id is what it needs.",
"Return a CREATE INDEX statement with a unique name on orders, over customer_id.");
HZ("ldb4",
"Each plan line starts with what the step does: SCAN (read the whole table), SEARCH (use an index or the key) or USE TEMP B-TREE (an extra sort or grouping structure). The table name is the second word of a SCAN line.",
"Collect the second word of every line that starts with \"SCAN \", sort them, and separately check whether any line mentions TEMP B-TREE.",
"scanned = the sorted list of line.split()[1] for lines starting with 'SCAN '. sorts = whether any line contains 'TEMP B-TREE'. Return the pair.");
HZ("bdb-explain-2",
"A composite index is sorted by its first column, then the second. If the first column is the equality filter and the second is the ORDER BY column, the matching rows come out of the index already sorted, so no temporary B-tree is needed.",
"The query filters on status = 'paid' and sorts by created. Put status first (equality) and created second (sort) in a single index.",
"Keep index1. index2 returns one CREATE INDEX statement on orders over status, then created.");
HZ("bdb-explain-3",
"Wrapping an indexed column in a function (strftime, lower, …) hides it from the index. An equivalent range on the bare column, like <code>col &gt;= start AND col &lt; end</code>, can be searched. ISO date strings sort correctly as text.",
"\"Created in January 2024\" is the same as created being at least '2024-01-01' and before '2024-02-01'. Keep the same SELECT list and ORDER BY so the result is identical.",
"rewrite returns: select id from orders where created is ≥ the first day of January 2024 and < the first day of February 2024, ordered by id.");
HZ("sq25",
"A composite index is sorted by its columns left to right. Equality filters can use columns from the left while they keep matching; a range filter can use one more column, and nothing after it.",
"Walk the index columns in order. Count each one that has an equality filter. At the first column without one, count it too if it's the range column, and then stop.",
"Set n = 0. For each index column: if it's in eq_cols, add 1 and continue; otherwise add 1 if it equals range_col, then break. Return n.");
HZ("zd8",
"<code>EXPLAIN QUERY PLAN &lt;query&gt;</code> returns rows whose last column is a text detail like \"SEARCH users USING INDEX idx_city (city=?)\" or \"SCAN users\". A schema string can hold several statements separated by semicolons.",
"Create an in-memory database, run each non-empty statement from the schema, fetch the plan rows for the query, and check whether any detail mentions an index or the integer primary key.",
"Split the schema on ';' and execute every statement that isn't blank. Prefix the query with EXPLAIN QUERY PLAN and fetch all rows. If any row's last field contains one of the three marker phrases, return 'index'; otherwise return 'scan'.");
HZ("ldb20",
"Keyset pagination remembers the sort key of the last row shown and asks for rows strictly after it, instead of counting rows to skip. With a mixed order (amount descending, id ascending), the sort key (−amount, id) turns it into one ascending tuple comparison.",
"Sort all rows by (−amount, id). If there's a cursor, convert it to the same key and keep only rows whose key is greater. Take the first size rows as the page; the next cursor is the last page row's (amount, id), but only if rows remain after the page.",
"Define key(r) = (−r[1], r[0]) and sort by it. With a cursor, keep the rows with key greater than (−cursor amount, cursor id). Split into page = the first size rows and rest. Return the page ids and, if both the page and rest are non-empty, (amount, id) of the last page row, else None.");
// ==== db.isolation ====
HZ("xe21",
"An atomic update computes the new value from the column itself inside the UPDATE. Optimistic concurrency adds <code>AND version = the version I read</code> to the WHERE and checks how many rows changed. Snapshot isolation means each transaction decides from the data as it was when it started, not from other transactions' newer writes.",
"like_atomic sets likes from likes. try_write passes the version it read and returns whether exactly one row was updated; the second writer finds the version already bumped and updates nothing. leave_serial checks the live set, so the rule holds; leave_snapshot checks the unchanged snapshot, which is how write skew happens.",
"Blanks in order: the column plus one; the version that was read; the cursor attribute that reports changed rows; the minimum number on call; the name of the set taken at the start.");
HZ("bdb-isolation-1",
"A naive read-modify-write keeps a local copy per transaction: the read copies the shared value, and the write stores copy + delta, ignoring any change made in between.",
"Keep the shared value and a dict of local copies. Replay the steps: a read saves the current value for that transaction; a write replaces the value with its saved copy plus the delta.",
"value = start, local = {}. For each step: if it's a read, local[tx] = value; otherwise value = local[tx] + delta. Return value.");
HZ("ldb6",
"A dirty read reads an item whose latest write came from another transaction that hasn't finished (committed or aborted) yet. Track, per item, which transaction wrote it last, and which transactions have finished.",
"Walk the schedule once. Writes update the item's last writer; commits and aborts add the transaction to the finished set; a read is dirty if the item's last writer exists, is a different transaction, and isn't finished.",
"Keep last_writer = {}, finished = set(), out = []. For each index and (tx, op, item): on 'w' set last_writer[item] = tx; on 'c' or 'a' add tx to finished; on 'r' look up the writer and append the index when it's set, differs from tx and isn't finished. Return out.");
HZ("bdb-isolation-2",
"Optimistic concurrency doesn't lock: each write checks that the row's version is still the one it read. If someone else wrote in between, the version has moved on and the write is rejected.",
"Track the value, a version counter and, per transaction, the (value, version) it read. On a write, compare its saved version with the current one: equal means apply and bump the version; different means record a failure.",
"optimistic: value = start, version = 0, local = {}, failed = []. On a read store (value, version) for the tx. On a write, if the saved version equals version, set value to the saved value + delta and add 1 to version; else append the tx to failed. Return (value, sorted failed).");
HZ("zd10",
"A lost update happens when transactions read a value into a local copy and later write copy + delta: a write based on a stale copy overwrites the other transaction's change.",
"run replays the steps: a read saves the counter's current value for that transaction; a write sets the counter to that saved value plus its delta. lost compares the start plus all deltas with what run returns.",
"run: counter = start, saved = {}; for each step, on a read store counter under its tx; on a write set counter to saved[tx] + delta. Return counter. lost: (start + the sum of every write's delta) minus run(schedule, start).");
HZ("bdb-isolation-3",
"Optimistic concurrency turns a lost update into a failed write, and the fix is to retry: read again (getting the new value and version) and write again.",
"Run optimistic once. For each failed transaction, in sorted order, build a fresh read step followed by its original write step (same delta), and run those through optimistic starting from the value reached.",
"Get (value, failed) from optimistic. Map each tx to its delta from the write steps. Build a retry list of (tx, 'read') and (tx, 'write', delta) for each failed tx, run optimistic on it from value, and return the new value.");
HZ("sq27",
"Two operations conflict if they're from different transactions, touch the same item and at least one is a write. The precedence graph has an edge T1 → T2 when an operation of T1 conflicts with a later one of T2. A schedule is conflict-serializable exactly when this graph has no cycle.",
"Compare every operation with every later one to build the edges. Then run a depth-first search that marks nodes as \"in progress\" and \"done\": reaching an in-progress node again means a cycle.",
"For each index i and each later operation, add the edge t1 → t2 when they conflict (make sure every transaction appears in the graph). Write a DFS that sets state 1 on entry, returns True if it meets a state-1 neighbour or a recursive call finds a cycle, and sets state 2 on exit. Return True if no unvisited node leads to a cycle.");
// ==== db.mvcc ====
HZ("xe22",
"In MVCC a write keeps the old version (marking when it was replaced) and appends a new one. A version is visible at ts if it was created at or before ts and not yet replaced at ts. A version may be removed only when every running snapshot is past its deletion.",
"write overwrites the current value in place, so older snapshots lose it. read keeps a version visible at the very moment it was replaced, so at ts = 5 the old 'a' wins instead of 'b'. vacuum removes every replaced version, even ones the oldest snapshot still reads.",
"Fix 1: set the current version's deleted_ts to ts instead of changing its value, then fall through to the append. Fix 2: make the deletion test strict (ts must be less than deleted_ts). Fix 3: keep a version if it's current or if it was deleted after oldest.");
HZ("bdb-mvcc-1",
"MVCC keeps every version: a write closes the current version (deleted_tx = the writer) and appends a new current one. The newest version is the last in the list.",
"Get or create the key's list. If its last version is current, set its deleted_tx to tx. Then append the new version.",
"versions = store.setdefault(key, []); if the list is non-empty and the last item's deleted_tx is None, set it to tx; append [value, tx, None]; return store.");
HZ("ldb7",
"MVCC updates never overwrite: the current version (deleted is None) gets deleted = the updating transaction, and a new version is appended with created = that transaction. Copy dicts so the input isn't changed.",
"Build a new list: copy each version, setting deleted = tx on the row's current version and noting that you found it. If you found one, append the new version; otherwise return the plain copy.",
"out = [], found = False. For each version: if it's this row and current, append a copy with deleted set to tx and set found; else append a copy. If found, append {row, value, created: tx, deleted: None}. Return out.");
HZ("sq28",
"Under MVCC each version has a lifetime from begin_ts (inclusive) to end_ts (exclusive, None meaning still current). A snapshot at ts sees the version whose lifetime contains ts.",
"Scan the versions and return the value of the one with begin_ts ≤ ts and either no end_ts or ts before it. If none matches (not created yet, or deleted), return None.",
"Loop over (value, begin, end); if begin ≤ ts and (end is None or ts < end), return value. After the loop return None.");
HZ("bdb-mvcc-2",
"Here a snapshot is a set of committed transaction ids. A version is visible if its creator is in the snapshot and its deleter (if any) isn't. Checking from newest to oldest finds the right version first.",
"Walk the key's versions from the end; return the first value whose created_tx is in the snapshot and whose deleted_tx is None or outside the snapshot.",
"For (value, created, deleted) in reversed(store.get(key, [])): if created is in snapshot and (deleted is None or deleted not in snapshot), return value. Return None.");
HZ("zd11",
"A snapshot s sees a version created at or before s and not deleted at or before s. VACUUM can drop a version once no active snapshot (and no future one, which starts later) can see it: it was deleted at or before the oldest active snapshot.",
"visible filters the versions with that rule and returns sorted (row_id, created_tx) pairs. vacuum computes the horizon (the smallest active id, or infinity when nothing is active) and keeps the deleted versions at or below it.",
"visible: sorted (r, c) for each (r, c, d) with c ≤ s and (d is None or d > s). vacuum: horizon = min(active) if active else infinity; return, in input order, the versions with a deletion id that is not None and ≤ horizon.");
HZ("bdb-mvcc-3",
"A version can be garbage-collected once every running transaction already sees its replacement: its deleted_tx is in the oldest running transaction's snapshot.",
"For each key, keep the versions that are current or whose deleter isn't in oldest, count how many were dropped, and store the filtered list back.",
"removed = 0; for each key and list: keep = versions with deleted None or deleted not in oldest; add the difference in length to removed; store keep. Return removed.");
HZ("ldb22",
"Snapshot isolation's first-committer-wins rule: a transaction aborts if another one committed after it started (and before it commits) and wrote an overlapping key. Only successful commits count against later transactions.",
"Process transactions in commit-time order, remembering (commit time, writes) of those that succeeded. A transaction aborts if any remembered commit is later than its start and shares a key with its writes.",
"Sort by commit time. done = [], out = []. For each (id, start, commit, writes): if any (c, w) in done has start < c and w overlaps writes, add id to out; else append (commit, writes) to done. Return sorted out.");
