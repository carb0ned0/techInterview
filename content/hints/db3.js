// ==== db.lsm ====
HZ("xe24",
"SSTables are immutable, so a delete must be written as a new entry, a tombstone (None), that hides older values. Reads search from newest to oldest and stop at the first entry for the key. A flush writes the memtable exactly as it is, tombstones included.",
"get reverses the list, so it searches the oldest table first and returns stale values. delete removes the key from the memtable, so the old value in an SSTable becomes visible again. flush drops tombstones, so the delete is lost the moment the memtable reaches disk.",
"Fix 1: search the memtable and then the tables in the given order (no reversing). Fix 2: in delete, set the key's value to None instead of removing it. Fix 3: in flush, return every (key, value) pair, sorted, without filtering out None.");
HZ("ldb8",
"Flushing writes the memtable to disk as a sorted SSTable with one entry per key: its latest value. Deletes stay as tombstones (None) so they still hide older values on disk.",
"Replay the writes into a dict so later writes overwrite earlier ones (deletes included as None), then sort the items by key.",
"mem = {}; for each (key, value) set mem[key] = value. Return sorted(mem.items()).");
HZ("bdb-lsm-1",
"Writes go to the memtable (a dict); a delete is stored as a tombstone, value None. When the memtable reaches its size limit it's flushed as an immutable sorted SSTable and emptied.",
"Store the key and value in mem. If mem now holds limit keys, append its sorted items to tables (newest last) and replace mem with an empty dict.",
"db['mem'][key] = value. If len(db['mem']) ≥ db['limit']: append sorted(db['mem'].items()) to db['tables'] and set db['mem'] = {}. Return db.");
HZ("sq29",
"An LSM read checks the memtable first, then each SSTable from newest to oldest, and the first place that has the key wins. A tombstone (None) means the key was deleted, so it hides older values.",
"Search the memtable and then the sstables list in order. As soon as one contains the key, return its value (which may be None). If none does, return None.",
"For each table in [memtable] + sstables: if key is in it, return table[key]. After the loop, return None.");
HZ("sq30",
"Compaction merges SSTables, keeping only the newest value for each key; once everything is merged into one table, tombstones can be dropped because nothing older remains.",
"Apply the tables from oldest to newest into one dict, so newer values overwrite older ones. Then remove keys whose value is None and sort the rest.",
"merged = {}; for each table in reversed(sstables), merged.update(table). Return the sorted (key, value) pairs whose value isn't None.");
HZ("bdb-lsm-2",
"Reads go newest first: the memtable, then the SSTables from the newest to the oldest. The first place that has the key decides the answer, even if it's a tombstone.",
"Check mem first. Then walk the tables in reverse (here the newest is last), turning each sorted list into a dict to look the key up.",
"If key is in db['mem'], return that value. For each table in reversed(db['tables']): d = dict(table); if key is in d return d[key]. Return None.");
HZ("bdb-lsm-3",
"Compaction merges SSTables into one, keeping each key's newest value. Because the result is the only table left, tombstones have nothing older to hide and can be dropped.",
"Apply the tables oldest to newest into a dict (here the list is oldest first). Keep the non-None entries, sorted, as the single new table; store an empty list if nothing is left.",
"merged = {}; for each table in db['tables'], merged.update(dict(table)). live = sorted pairs with a value that isn't None. Set db['tables'] to [live] if live else []. Return len(live).");
HZ("ldb24",
"A Bloom filter sets k bit positions per added key; a probe is \"maybe present\" only if all its k positions are set. It never misses a real key, but other keys' bits can make it say maybe for absent ones (false positives). Double hashing derives the k positions from two hash values.",
"Write positions(key) from the given formulas for h1, h2 and h_i. Set the bits for every key. For each probe, answer whether all its bits are set, and count the probes answered True that aren't in keys.",
"positions: compute h1 and h2 as specified and return [(h1 + i * h2) % m for i in range(k)]. bits = [False] * m, set True for every position of every key. answers = [all bits at positions(q)] per probe. fp = count of probes with a True answer that aren't in keys. Return (answers, fp).");
