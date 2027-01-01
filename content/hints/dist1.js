// ==== dist.intro ====
HZ("xe1",
"A capped backoff takes the smaller of the cap and the doubled wait. An idempotency key must name the <b>logical operation</b>, not the attempt, so the server can spot a repeat. A strict majority means more than half.",
"With <code>max</code> every wait is at least the cap. A key that includes the attempt number is different every time, so a lost reply followed by a retry charges twice. <code>&gt;= n // 2</code> lets 2 of 4 (a tie) count, and two such halves could both decide.",
"Use <code>min(cap, base * 2 ** attempt)</code>; make the key from <code>order_id</code> alone (same for every attempt); and return <code>len(group) * 2 &gt; cluster_size</code>.");
HZ("bdist-intro-1",
"Exponential backoff doubles the wait after every failure: <code>base * 2 ** attempt</code>. A cap stops it growing forever.",
"The wait is the doubled value unless that is larger than the cap, so it is the smaller of the two.",
"Return <code>min(cap, base * 2 ** attempt)</code>.");
HZ("sd60",
"The client only sees \"reply\" or \"no reply\". The server, though, does the work whenever the request <b>arrives</b>, whether or not the reply makes it back. An idempotent server charges each key at most once.",
"So count the attempts the server actually processed: those whose request arrived (\"ok\" and \"lost_response\"). Without idempotency every one of them is a charge; with it, all of them collapse into at most one.",
"Count attempts that are \"ok\" or \"lost_response\". Return that count, or <code>min(count, 1)</code> when idempotent is True.");
HZ("bdist-intro-2",
"A retry loop tries up to a maximum number of times and stops at the first success. Before every attempt except the first it waits, using the given backoff with the number of earlier retries.",
"Attempt i (counting from 0) waits <code>backoff(base, cap, i - 1)</code> when i ≥ 1; keep a running total of waits. If there are fewer results than attempts, the missing ones aren't \"ok\".",
"Loop i over <code>range(max_attempts)</code>: add the backoff when i &gt; 0; if i is a valid index and <code>results[i] == \"ok\"</code>, return <code>(\"ok\", total)</code>. After the loop return <code>(\"gave up\", total)</code>.");
HZ("bdist-intro-3",
"A server can only dedupe retries if they carry the same key. A \"lost_request\" never reached it; a \"lost_reply\" was processed even though the client saw a timeout.",
"Walk the attempts the client actually makes (at most max_attempts). Every attempt that reached the server is a charge unless its key was seen before: with use_key the key is the same for all attempts, without it every attempt is new. Stop at the first \"ok\".",
"Keep a <code>seen</code> set and a total. For each attempt up to <code>min(max_attempts, len(fates))</code>: if the fate isn't \"lost_request\", use key <code>\"k1\"</code> (with keys) or the attempt number (without), and add the amount if it's new. On \"ok\" set the outcome and break. Return <code>(total, outcome)</code>.");
HZ("zd1",
"The groups that can still talk are the <b>connected components</b> of a graph whose nodes are servers and whose edges are working links. A strict majority means more than half of <b>all</b> nodes, not of the nodes you can see.",
"Build an adjacency set for every node (each link goes both ways), then flood out from each unvisited node with a stack or BFS to collect its group. At most one group can be bigger than half, so check each group's size against the whole cluster.",
"partitions: for each node not yet seen, run DFS collecting its component, sort it, and append; return the sorted list of groups. has_quorum: return the first group with <code>len(g) * 2 &gt; len(nodes)</code>, else None.");
HZ("lq9",
"A lease is a lock that expires on its own, which is how a lock service survives a crashed holder. A <b>fencing token</b> is a number that grows with every grant; the storage rejects any write carrying a token lower than the highest it has seen, so a paused \"zombie\" holder can't overwrite newer data.",
"Track three things for the lock (holder, when it was granted, the next token) and two for the storage (highest token seen, current value). A write uses the token the client was last granted, which may be stale; the storage, not the client, decides by comparing tokens.",
"Loop over events. acquire: if no holder or <code>t &gt;= granted_at + lease</code>, make the client the holder at time t and give it <code>next_token</code> (then increment). write: look up the client's last token; if it exists and is ≥ highest, accept (update highest and value), otherwise append <code>(client, value)</code> to rejected. Return <code>(value, rejected)</code>.");
// ==== dist.consistency ====
HZ("xe2",
"A replica's data is the result of replaying a <b>prefix</b> of the leader's log. Read-your-writes means only a replica that has caught up to the user's last write may answer. Monotonic reads forbids going to an older version; causal order means a cause is delivered before its effect.",
"Slice the log up to <code>upto</code>. A replica qualifies when its progress is at least the token; if none does, the leader always has everything. Consecutive versions may stay the same or grow. The parent's position in the order must be smaller than the reply's.",
"Blanks: <code>upto</code>; <code>&gt;=</code> and <code>\"leader\"</code>; <code>&lt;=</code>; <code>&lt;</code>.");
HZ("bdist-consistency-1",
"A replica rebuilds its data by replaying the leader's log in order; a later write to the same key overwrites an earlier one.",
"Only the first <code>upto</code> entries have been applied, so replay just that slice into a dict.",
"Loop over <code>log[:upto]</code> and set <code>out[k] = v</code>; return out.");
HZ("lq1",
"Monotonic reads means the versions a user sees never go down. To spot the first step back you only need the newest version seen so far.",
"A read goes backwards if it is smaller than the maximum of all earlier reads (not just the previous one). Update the maximum after each read.",
"Loop with <code>enumerate</code>, keeping <code>best</code> (None at first). If best isn't None and v &lt; best, return i. Otherwise set best to max(best, v). Return −1 at the end.");
HZ("bdist-consistency-2",
"A stale read returns a value different from the leader's current one. The leader's state is the full log replayed; a replica's state is a prefix.",
"Compute the leader's state once with state on the whole log. For each read, compute the replica's state from its progress and compare the key's value with the leader's.",
"leader = state(log, len(log)). For each (r, key): seen = state(log, progress[r]).get(key); append <code>(seen, seen != leader.get(key))</code>. Return the list.");
HZ("sd61",
"Read-your-writes: no read may return a version older than the client's own latest write. Monotonic reads: no read may return a version older than one the client already read. Both are about remembering a high-water mark.",
"Walk the history once keeping two maxima: the newest version written and the newest version read so far. Each read is compared against both; a write only raises the written maximum.",
"Keep <code>wrote = read = 0</code> and a set of broken names. For a write, raise <code>wrote</code>. For a read v: if v &lt; wrote add \"read-your-writes\", if v &lt; read add \"monotonic-reads\", then raise <code>read</code>. Return the sorted list.");
HZ("zd2",
"Causal delivery holds back a message until everything it depends on has been delivered. Delivering one message can make others ready, which can make still others ready: a chain reaction.",
"Keep a set of delivered ids and a list of held messages in arrival order. After each arrival, sweep the held list repeatedly, delivering any message whose deps are all delivered, until a full sweep delivers nothing.",
"For each arrival append it to <code>held</code>; then loop: <code>progress = False</code>; for each held message (over a copy) whose <code>set(deps) &lt;= done</code>, remove it, add to <code>done</code>, append to the order, set progress. Stop when no progress. Return the order.");
HZ("bdist-consistency-3",
"Read-your-writes can be provided cheaply: remember where your last write landed in the log and only read from replicas that have applied at least that much.",
"Try the replicas in the given order and use the first whose progress is ≥ last. The leader always has everything, so it's the fallback.",
"Loop over order: if progress[r] ≥ last, return <code>(r, state(log, progress[r]).get(key))</code>. Otherwise return <code>(\"leader\", state(log, len(log)).get(key))</code>.");
HZ("lq10",
"A history is linearizable if some total order of the operations (1) keeps every \"a finished before b started\" pair in that order, and (2) makes every read return the latest write before it. With 7 operations, trying all orders (7! = 5040) is fine.",
"Use <code>itertools.permutations</code> to generate candidate orders. Reject an order that puts b before a when <code>a.end &lt; b.start</code>. Otherwise replay it on a register starting at 0 and check every read.",
"For each permutation: build a position map; skip it if any pair breaks the real-time rule. Replay: a write sets cur, a read must equal cur. If a permutation passes, return True; after trying all, return False.");
// ==== dist.quorum ====
HZ("xe3",
"The overlap rule is strict: R + W must be <b>greater</b> than N. The newest answer is chosen by its version number. A read needs R live replicas, so it survives N − R failures; a write needs W, so it survives N − W.",
"With R + W = N the read and write sets can be disjoint (2 + 2 of 4). <code>a[1][1]</code> is the value, so \"zebra\" beats \"apple\" alphabetically even though it's older. And the tuple from survives has its two parts swapped.",
"Use <code>r + w &gt; n</code>; compare answers by <code>a[1][0]</code> (the version); return <code>(n - r, n - w)</code>.");
HZ("sd62",
"Reads meet the latest write when R + W &gt; N. Two writes can't both succeed on disjoint replica sets when W &gt; N/2. An operation that needs k replicas still works with N − k of them down.",
"Each field is a direct formula on n, r and w, so no simulation is needed: two comparisons and two subtractions.",
"Return <code>{\"overlap\": r + w &gt; n, \"no_conflicting_writes\": w &gt; n / 2, \"write_tolerates\": n - w, \"read_tolerates\": n - r}</code>.");
HZ("bdist-quorum-1",
"A quorum write sends the value to the replicas it can reach and succeeds when at least W of them store it.",
"Every live replica stores <code>(version, value)</code> under the key; success depends only on how many live replicas there were.",
"Loop over live setting <code>replicas[n][key] = (version, value)</code>; return <code>len(live) &gt;= w</code>.");
HZ("bdist-quorum-2",
"A quorum read asks R replicas and returns the answer with the highest version. Tuples compare by their first item, so <code>max</code> of (version, value) pairs picks the newest.",
"Only the first r names in <code>ask</code> answer, and some may not have the key at all; skip those. With no answers, return None.",
"Collect <code>replicas[n][key]</code> for n in <code>ask[:r]</code> when the key is present; return <code>max(answers)[1]</code>, or None if the list is empty.");
HZ("zd3",
"A safe setting needs both r + w &gt; n (reads overlap writes) and 2w &gt; n (writes overlap each other). A read needing r replicas tolerates n − r failures; a write tolerates n − w.",
"Try every pair from 1 to n for both values and keep those meeting both rules; then sort with a key of (r + w, r).",
"choices: a comprehension over r and w in <code>range(1, n + 1)</code> with both conditions, sorted by <code>lambda p: (p[0] + p[1], p[0])</code>. tolerates: return <code>(n - r, n - w)</code>.");
HZ("lq8",
"A quorum read collects R answers, returns the one with the highest version, and can repair: any answering replica that sent an older version gets the newest one written back.",
"Filter <code>ask</code> to the live replicas and keep the first r. If there aren't r of them, the read fails before touching anything. Otherwise compare answers by version (the first item of the tuple).",
"answered = live names from ask, first r. If fewer than r, return None. best = max of their (version, value) by version. For each answered replica with a lower version, set it to best. Return best's value.");
HZ("bdist-quorum-3",
"Anti-entropy is the background repair of a leaderless store: compare replicas and copy the newest version of every key to every replica that lacks it.",
"First find, across all replicas, the highest-version pair for each key. Then visit every replica and every key, overwriting missing or older entries, and count the changes.",
"Build <code>best</code>: for each replica's (k, vv), keep vv if k is new or its version is higher. Then for each replica and each (k, vv) in best: if k is missing or older, set it and add 1. Return the count.");
HZ("lq11",
"A <b>sloppy quorum</b> keeps writes available when home replicas are down: the write goes to the next healthy nodes on the ring instead, each storing a <b>hint</b> naming the home node it stands in for (hinted handoff).",
"First list the n home nodes (indices start … start + n − 1, wrapping). Live homes store the write with no hint. For each dead home in order, keep walking forward from just past the home range to find a live node not used yet; it stores the write with that home as its hint. A walk can't go around more than once.",
"homes = the n ring entries from start. targets = live homes with None. used = set(homes); pos = start + n. For each dead home: while pos &lt; start + len(ring), take ring[pos % size], advance pos, and if it's live and unused, mark it used, append (cand, home), break. Return (targets, len(targets) ≥ w).");
// ==== dist.gossip ====
HZ("xe9",
"Heartbeat counters only increase, so a higher counter is newer news. A node becomes suspect only after a silence longer than the timeout. SWIM's indirect probes mean one successful reply from any helper proves the node is up. In gossip, every knower plus the nodes it tells know next round.",
"Replace an entry only when their heartbeat is strictly higher. Compare the silence (<code>now - t</code>) with the timeout using a strict comparison. Python's <code>any</code> is True if at least one item is True. Each round the number who know multiplies by the fanout plus the knower itself.",
"Blanks: <code>&gt;</code>, <code>&gt;</code>, <code>any</code>, <code>1</code>.");
HZ("lq7",
"A node is suspected when it hasn't been heard from for longer than the timeout: <code>now - last_seen &gt; timeout</code> (strictly more).",
"Check every node in the dict and keep those whose silence is longer than the timeout, then sort them.",
"Return <code>sorted(n for n, t in last_seen.items() if now - t &gt; timeout)</code>.");
HZ("bdist-gossip-1",
"Heartbeat counters only grow, so when two tables disagree the higher counter is the newer information.",
"Start from a copy of my table and, for every node in theirs, keep the larger of the two counters (a node only they know just gets theirs).",
"out = dict(mine); for n, hb in theirs: <code>out[n] = max(out.get(n, hb), hb)</code>. Return out.");
HZ("bdist-gossip-2",
"A gossip round has two steps: every node bumps its own counter, then each chosen pair exchanges tables so both end up with the merged view.",
"Copy all the tables first so the input isn't changed. Bump each node's own entry, then process the pairs in order, giving both nodes their own copy of the merge.",
"new = copies of every table; for each n: new[n][n] = new[n].get(n, 0) + 1. For (a, b) in pairs: m = merge(new[a], new[b]); new[a], new[b] = dict(m), dict(m). Return new.");
HZ("bdist-gossip-3",
"A node has failed, from my point of view, if its heartbeat counter hasn't gone up over the last timeout rounds.",
"Compare my latest table with the one from timeout rounds earlier; a node missing from the old table counts as 0 there. Without enough history, don't accuse anyone.",
"If len(history) &lt; timeout + 1 return []. old = history[−1 − timeout], new = history[−1]. Return sorted n in new, n ≠ me, with <code>new[n] &lt;= old.get(n, 0)</code>.");
HZ("sd71",
"Gossip membership: each node keeps a heartbeat counter per node plus the local time that counter last increased. Counters only go up, so a higher counter is newer. A node is suspect when its counter hasn't moved for longer than the timeout.",
"Merging copies my table and, for every entry in theirs, takes it only if it's new to me or has a higher counter, stamping it with my current time. Suspicion just compares each entry's time with now.",
"merge: out = dict(mine); for node, (hb, _) in theirs: if node not in out or hb &gt; out[node][0]: out[node] = (hb, now); return it sorted. suspects: sorted nodes with <code>now - t &gt; timeout</code>.");
HZ("zd6",
"In push gossip, each round every node that already knows the rumour tells one contact. The nodes that know only at the start of a round push in that round, so take a snapshot first. If the contact graph can't reach everyone, it never finishes.",
"Keep a set of nodes that know. Each round, for every node in the snapshot, add its contact for this round, which cycles through its peer list with <code>r % len(peers)</code>. Stop when everyone knows, or give up after 10 × N rounds.",
"know = {start}, r = 0. While len(know) &lt; len(peers): if r ≥ 10 * len(peers) return −1; for n in list(know): know.add(peers[n][r % len(peers[n])]); r += 1. Return r.");
HZ("lq17",
"Gossip failure detection: every live node bumps its own heartbeat each round; pairs that talk merge tables, taking higher heartbeats and recording the round they learned them. A node looks failed when its entry hasn't changed for t_fail rounds. Crashed nodes neither bump nor gossip.",
"Simulate round by round. Step 1 bumps the live nodes' own entries. Step 2 handles each pair: copy both tables first so the exchange is symmetric, then update each side wherever the other has a higher heartbeat, stamping round r. Skip pairs where either node is dead.",
"table[n][m] = (0, 0) for all. For r in 1..R: bump live nodes' own entry to (hb + 1, r); for each live pair copy ta, tb and update both ways with (higher hb, r). At the end, for each node alive at R, list m ≠ n with <code>R - table[n][m][1] &gt;= t_fail</code>, sorted.");
// ==== dist.mapreduce ====
HZ("xe7",
"Map emits counts per word; a combiner sums them inside the mapper. A partition function must send the same key to the same reducer every time and give a number from 0 to r − 1. The reducer combines all values of a key; for counts that's a sum.",
"Each occurrence adds 1 to the word's running count. The remainder after dividing by r picks the reducer. The shuffle appends the pair's value to its key's list in the right reducer, and the reducer adds each list up.",
"Blanks: <code>1</code>, <code>%</code>, <code>v</code>, <code>sum</code>.");
HZ("lq5",
"The shuffle sends each key to reducer h(key) % r, so the same key always lands in the same place. Here h is the sum of the character codes (<code>ord</code>).",
"Start with an empty set for every reducer (so empty reducers still appear), add each key to the set of its reducer, then sort each set.",
"out = {i: set() for i in range(r)}; for each key add it to <code>out[sum(ord(c) for c in k) % r]</code>; return <code>{i: sorted(s) for i, s in out.items()}</code>.");
HZ("bdist-mapreduce-1",
"The map phase runs the mapper on every input record; each call returns a list of (key, value) pairs.",
"Call the mapper on each document in order and collect all the pairs into one list.",
"pairs = []; for each doc, <code>pairs.extend(mapper(d))</code>; return pairs.");
HZ("bdist-mapreduce-2",
"The shuffle groups pairs by key and sends each key to one reducer, chosen by a partition function: here the sum of the character codes of <code>str(key)</code>, modulo r.",
"Make r empty dicts. For each pair, pick the dict for its key's reducer and append the value to that key's list, keeping input order.",
"parts = [{} for _ in range(r)]; for k, v in pairs: <code>parts[sum(ord(c) for c in str(k)) % r].setdefault(k, []).append(v)</code>. Return parts.");
HZ("sd69",
"MapReduce word count: map emits (word, 1), an optional combiner sums pairs inside each mapper, the shuffle sends each pair to the reducer its key maps to (here <code>len(word) % reducers</code>), and reducers sum. The pairs that cross the network are what the shuffle moves.",
"Process one document at a time: build its pairs, combine them per word if asked, then drop each pair into its reducer's bucket while counting. Finally sum each word's counts across the buckets.",
"buckets = r empty lists, shuffled = 0. For each doc: pairs = (w, 1) for lowercase words; if combine, sum them into a dict and use its items. Append each pair to <code>buckets[len(w) % r]</code> and count it. Sum per word over all buckets; return (sorted dict, shuffled).");
HZ("bdist-mapreduce-3",
"A whole job is map, then shuffle, then reduce: the reducer is called once per key with all of its values.",
"Chain map_phase and shuffle, then visit every reducer's dict and call the reducer for each key, collecting (key, result) pairs.",
"For each part in <code>shuffle(map_phase(docs, mapper), r)</code>, for each (k, vs) append <code>(k, reducer(k, vs))</code>. Return the sorted list.");
HZ("zd4",
"A reduce-side join tags each record with where it came from and emits it under the join key, so a user and all its orders meet in the same reducer call. Generators (<code>yield</code>) let a mapper or reducer emit zero or more pairs.",
"The mapper keys users by their id and orders by their user_id, tagging values \"U\" or \"O\". The reducer finds the user's name among the values (if there is none, it emits nothing) and sums the order amounts. The runner groups by key between the two.",
"mapper: yield (id, (\"U\", name)) or (user_id, (\"O\", amount)). reducer: names = U values; if any, yield (names[0], sum of O values). run: group mapper output by key with setdefault, extend the output with each reducer call, return sorted.");
HZ("lq15",
"Salting splits a hot key into k smaller pieces (k = ceil(count / limit)) so they can go to different reducers. Then load balancing: the greedy rule \"biggest job first, onto the least-loaded worker\" (LPT scheduling) keeps loads close.",
"Turn every key into pieces: one piece if it's under the limit, otherwise k pieces of size count // k, with the first count % k pieces one bigger. Sort all pieces by size descending, then key, then piece number, and place each on the least-loaded reducer (lowest index on ties).",
"pieces = []; for each key: k = −(−c // limit) if c &gt; limit else 1; append (c // k + (1 if j &lt; c % k else 0), key, j) for j in range(k). Sort by (−size, key, j). load = [0] * r; for each piece add its size to <code>min(range(r), key=lambda i: (load[i], i))</code>. Return load.");
// ==== dist.blockchain ====
HZ("xe8",
"A block's hash must cover everything that defines it, including the link to its parent; validation must check each block's hash, its difficulty, and that its prev matches the previous block's hash. Fork choice follows the chain with the most work.",
"Leaving <code>prev</code> out of the text means a block's hash doesn't depend on its parent. <code>valid</code> works out the expected prev but never compares it, so a rewritten, re-mined block passes. And <code>min</code> picks the lightest chain.",
"Build the text as <code>prev + \"|\" + data + \"|\" + str(nonce)</code>; add <code>if b[\"prev\"] != expected_prev: return False</code>; use <code>max(chains, key=len)</code>.");
HZ("bdist-blockchain-1",
"A cryptographic hash turns any text into a fixed-size fingerprint; <code>hashlib.sha256(text.encode()).hexdigest()</code> gives it as 64 hex characters.",
"Format the four fields into one string with | between them, hash it, and keep the first 16 characters.",
"Return <code>hashlib.sha256(f\"{index}|{prev}|{data}|{nonce}\".encode()).hexdigest()[:16]</code>.");
HZ("lq6",
"In a hash chain each block's prev must equal the hash of the block before it; the first block's prev is the empty string.",
"Walk the chain with enumerate and work out what each block's prev should be: \"\" for index 0, otherwise the previous block's hash. The first mismatch is the answer.",
"For i, block: expected = \"\" if i == 0 else chain[i − 1][\"hash\"]; if block[\"prev\"] != expected return i. Return −1.");
HZ("bdist-blockchain-2",
"Mining is a brute-force search: there's no shortcut to a hash with leading zeros, so you try nonces in order.",
"Start at nonce 0 and keep increasing it until block_hash starts with the required number of zeros.",
"nonce = 0; loop: h = block_hash(index, prev, data, nonce); if h starts with \"0\" * difficulty return (nonce, h); nonce += 1.");
HZ("bdist-blockchain-3",
"A block is valid when its index matches its position, its prev links to the previous block (\"\" for the first), its stored hash is the real hash of its fields, and that hash meets the difficulty.",
"Check the four conditions for each block in order; the first block that fails any of them is the answer.",
"For i, b: prev = \"\" if i == 0 else chain[i − 1][\"hash\"]; if b[\"index\"] != i or b[\"prev\"] != prev or b[\"hash\"] != block_hash(...) or not b[\"hash\"].startswith(\"0\" * difficulty): return i. Return −1.");
HZ("sd70",
"Proof of work: try nonces 0, 1, 2, … until the SHA-256 hex digest of the block's fields starts with enough zeros. A chain is valid when every stored hash matches its fields, meets the difficulty, and every block's prev equals the previous block's hash (\"0\" for the first).",
"Write one helper that hashes the formatted string, use it both when mining and when validating, and thread the previous hash through the chain as you build it.",
"_hash = sha256 of <code>f\"{index}|{prev}|{data}|{nonce}\"</code>. mine: loop nonce from 0 until the hash has the prefix, return the dict. build: prev = \"0\"; mine each data with its index and update prev. valid: walk the chain recomputing each hash and checking prefix and prev link.");
HZ("zd5",
"A Merkle tree hashes every transaction, then repeatedly hashes adjacent pairs until one root is left (duplicating the last hash when a level is odd). A proof for one leaf is the list of sibling hashes on its path to the root, with which side each sibling is on.",
"Build all levels once (padding odd levels so siblings always exist). At each level the sibling of position i is <code>i ^ 1</code>; record it and whether it sits on the left or right, then move to i // 2. Verification re-hashes upwards in that order and compares with the root.",
"levels: start with leaf hashes (or [H(\"\")]); while more than one, pad if odd, hash pairs. merkle_root = last level's only hash. proof: for each level but the last, append (level[i ^ 1], \"L\" if i is odd else \"R\"), i //= 2. verify: h = H(tx); combine with each sibling on its side; compare with root.");
HZ("lq16",
"Fork choice in proof of work: every block points to its parent, forming a tree. Each tip's chain weight is the total work from genesis to it, and nodes follow the heaviest. Blocks that can't be traced back to genesis (orphans) don't count.",
"Group the blocks by parent, so that every block knows its children. Start at the genesis block and walk down: a child's total is its parent's total plus its own work. A block that you never reach is an orphan. Pick the block with the highest total (smallest id on ties) and walk the parents back to genesis.",
"<code>children[p]</code> = list of (id, work); <code>total[genesis]</code> = its work; <code>todo = [genesis]</code>. Pop b; for each child: <code>total[child] = total[b] + work</code>, and append the child. tip = the block with the smallest (−total, id). Follow the parents to None, then reverse the path. (A recursive total works too, but a long chain is too deep for Python.)");
// ==== dist.consensus ====
HZ("xe4",
"A strict majority of n is <code>n // 2 + 1</code>. Raft compares logs by last term first, then last index; tuples in Python compare exactly that way. A leader may only commit (by counting) entries from its own term.",
"The vote is refused when the candidate's (last term, last index) is smaller than the voter's. The cluster is the voters plus the candidate itself. The majority index can land on an entry from an older term; then step down until you reach one from the current term (or 0).",
"Blanks: <code>1</code>; <code>&lt;</code>; <code>1</code>; <code>!=</code>.");
HZ("bdist-consensus-1",
"An index is \"on a majority\" when more than half of the servers have stored at least that much.",
"Sort the match indexes from highest to lowest. The value at position len // 2 is reached by that server and every server before it in the list, which is a majority.",
"Return <code>sorted(match, reverse=True)[len(match) // 2]</code>.");
HZ("lq2",
"A majority is strictly more than half. The cluster keeps working as long as a majority is still alive.",
"Votes needed = n // 2 + 1; the servers that can fail are everyone else.",
"Return <code>(n // 2 + 1, n - (n // 2 + 1))</code>.");
HZ("sd64",
"An index is stored on a majority when the leader (which has everything) plus the followers whose match index reaches it are more than half the cluster. Raft only commits by counting for entries from the leader's current term; earlier ones become committed along with them.",
"Try candidate indexes from the leader's last entry down to just above the old commit index. The first one that is both on a majority and from the current term is the new commit index; if none qualifies, keep the old one.",
"total = len(match) + 1. For n from leader_last down to old_commit + 1: count = 1 + followers with m ≥ n; if count &gt; total / 2 and log_terms[n] == current_term, return n. Return old_commit.");
HZ("bdist-consensus-2",
"Raft's leader finds where a follower's log agrees with its own by probing: it sends prev = next − 1 and the follower accepts only if it has an entry at prev with the same term. Each rejection moves the probe one step back.",
"Start at prev = len(leader) and count rounds. Accept when prev is 0 (an empty prefix always matches) or the follower's log is long enough and its term at prev equals the leader's.",
"rounds = 0; loop: rounds += 1; if prev == 0 or (prev ≤ len(follower) and follower[prev − 1] == leader[prev − 1]) return (rounds, prev); else prev −= 1.");
HZ("sd63",
"A Raft voter grants a vote only if the candidate's term isn't stale, it hasn't voted for someone else in that term (a higher term clears the old vote), and the candidate's log is at least as up to date: compare (last log term, last log index), which Python tuples do directly.",
"Go through the voters applying the three checks in order. The candidate always votes for itself, so it wins when 1 + granted is more than half of all servers (voters + 1).",
"For each voter: skip if term &lt; vterm; if term &gt; vterm treat voted as None; skip if voted is neither None nor the candidate; grant if <code>(lt, li) &gt;= (vlt, vli)</code>. Return <code>(granted, len(granted) + 1 &gt; (len(voters) + 1) / 2)</code>.");
HZ("lq12",
"AppendEntries has a consistency check: the follower must already have the leader's entry at prev_index with the same term, or it rejects. If it accepts, conflicting entries (same index, different term) are deleted along with everything after them, and the new entries are appended.",
"Work on a copy. Entry k of the batch belongs at 0-based position prev_index + k. If the copy already has an entry there with the same term, it's a duplicate: skip it. If the term differs, cut the log there and append. The commit index can't go past the last new entry the leader just confirmed.",
"If prev_index &gt; 0 and (the log is too short or its term differs) return (False, copy, commit). Else copy; for each k, entry: i = prev_index + k; if i &lt; len: skip on equal term, else delete from i; append. Return (True, new, max(commit, min(leader_commit, prev_index + len(entries)))).");
HZ("bdist-consensus-3",
"After the leader finds a follower's match point it overwrites the rest, so every live follower ends with the leader's whole log. A leader commits the highest index on a majority, but only if that entry is from its current term.",
"Sum the rounds find_match takes for each live follower. Build the match list: the leader and live followers have len(leader), down ones 0. Take majority_index of it, then step down while the entry's term isn't the current term.",
"total = 0; matches = [len(leader)]; for each follower: None → append 0; else add find_match's rounds and append len(leader). n = majority_index(matches); while n &gt; 0 and leader[n − 1] != term: n −= 1. Return (total, n).");
// ==== dist.clocks ====
HZ("xe5",
"A Lamport receive sets the clock past both the local value and the message's stamp. Merging vector clocks keeps the highest count for each node, because it records everything either side has seen. Two vectors are concurrent when each is bigger somewhere.",
"<code>max(local, received)</code> forgets to count the receive itself, so it can equal the sender's stamp. <code>min</code> throws away knowledge. And compare checks <code>less</code> on its own, so a vector that is smaller in one entry but bigger in another is wrongly called \"before\".",
"Return <code>max(local, received) + 1</code>; use <code>max</code> in merge; in compare test <code>less and more</code> first and return \"concurrent\".");
HZ("lq3",
"Every event ticks a Lamport clock by 1; a receive first jumps the clock up to the message's timestamp if that is higher.",
"Plain events are strings and receives are tuples, so check the type. For a receive, take max(clock, t) before adding 1.",
"clock = 0; for each event: if it's a tuple, clock = max(clock, e[1]); clock += 1; append clock. Return the list.");
HZ("bdist-clocks-1",
"Lamport clocks: every event ticks the process's counter by 1; a send attaches the new value; a receive first raises the counter to the attached value if that's bigger.",
"Keep each process's clock in a dict and each message's attached stamp in another. For a receive, take the max before ticking.",
"For each event: c = clock.get(p, 0); if recv, c = max(c, sent[msg]); c += 1; if send, sent[msg] = c; store and append c.");
HZ("bdist-clocks-2",
"Lamport stamps respect causality but can tie. Breaking ties with the process id (then the index) gives a total order every server computes identically.",
"Get the the given stamps, then sort the event indices with a key of (stamp, process id, index).",
"s = stamps(events); return <code>sorted(range(len(events)), key=lambda i: (s[i], events[i][0], i))</code>.");
HZ("sd65",
"A Lamport clock is a counter per process. Local events and sends add 1 (a send stamps its message with the new value); a receive sets the clock to max(own, stamp) + 1, so effects always get bigger numbers than their causes.",
"You need two dictionaries: each process's current clock and each message's stamp. Process the events in order, update the right process, and record the value assigned.",
"For each event: c = clock.get(p, 0). recv: c = max(c, stamp[msg]) + 1; otherwise c += 1 and, for a send, stamp[msg] = c. Store clock[p] = c and append c.");
HZ("sd66",
"Vector clocks compare entry by entry over the union of keys (missing = 0). a is before b when it is ≤ everywhere and &lt; somewhere; if it is smaller in one entry and bigger in another, the events are concurrent. Merge takes the element-wise maximum.",
"Compute two flags over all keys: is a smaller anywhere, is a bigger anywhere. The four combinations map to concurrent, before, after and equal. For merge, take the max per key and drop zeros.",
"compare: keys = set(a) | set(b); less = any(a &lt; b), more = any(a &gt; b); return \"concurrent\" if both, \"before\" if less, \"after\" if more, else \"equal\". merge: for sorted keys take the max, keep nonzero values.");
HZ("bdist-clocks-3",
"An order respects causality if every receive comes after its send and each process's own events keep their original order.",
"Build a position map for the proposed order and a map from message to the index of its send. Check each receive against its send, then check every pair of events from the same process.",
"pos = {event: position}. For each receive, if pos[send] &gt; pos[recv] return False. For every i &lt; j with the same process, if pos[i] &gt; pos[j] return False. Return True.");
HZ("lq13",
"Each process keeps a vector with one counter per process. Every event ticks its own entry; a receive first takes the element-wise max with the vector that came with the message. Two events are concurrent when neither vector is ≤ the other in every position.",
"Simulate the events to give each one a vector stamp (copy the list, or later events will change it). Then compare every pair (i, j) with i &lt; j using an \"all ≤\" helper in both directions.",
"clocks = n lists of n zeros; for each event: on recv merge with sent[msg]; tick clocks[p][p]; on send save a copy in sent; append a copy to stamps. Return the pairs (i, j) where neither le(stamps[i], stamps[j]) nor le(stamps[j], stamps[i]).");
