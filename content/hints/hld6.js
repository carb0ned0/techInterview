// ==== hld.ratelimiter ====
HZ("xd36",
"A sliding-window counter keeps one counter per fixed window in Redis and blends the previous window into the estimate, weighted by how much of it still overlaps the last <code>window</code> seconds. Expiry keeps old keys from piling up.",
"Expiry is at <code>now &gt;= expires_at</code>, so the comparison must be <code>&gt;=</code>. At the start of a window the whole previous window overlaps, so its weight is 1 − elapsed fraction, not the fraction itself. The current key becomes the next window's previous one, so it must outlive its own window: 2 × window.",
"Use <code>now &gt;= e[1]</code>, <code>weight = 1 - (now % window) / window</code>, and <code>r.incr(..., now, 2 * window)</code>.");
HZ("lh22",
"A fixed-window limiter names its counter after the window number, now // window, so a new window automatically gets a new key.",
"Compute the window number n; the key is the user plus \":\" plus n; the window ends at (n + 1) × window, so the seconds until reset are that minus now.",
"<code>n = now // window</code>; <code>return user + \":\" + str(n), (n + 1) * window - now</code>.");
HZ("bhld-ratelimiter-1",
"Redis-style counters live in a dict of <code>[value, expires_at]</code>; a key is treated as missing once now ≥ its expiry, which is how windowed counters clean up.",
"Write a <code>_live(key, now)</code> helper that deletes and returns None for expired keys. <code>incr</code> creates <code>[0, None]</code> when missing and adds 1; <code>expire</code> sets now + seconds on a live key; <code>get</code> returns the value or None.",
"<code>if e and e[1] is not None and now &gt;= e[1]: del self.data[key]</code>; <code>e = self.data[key] = [0, None]</code>; <code>e[1] = now + seconds</code>.");
HZ("bhld-ratelimiter-2",
"The classic Redis fixed-window limiter is two commands: INCR the window's key, and EXPIRE it on the first increment.",
"Build the key from the user and now // window, increment it, set the expiry to window seconds when the result is 1, and allow if the count is within the limit.",
"<code>n = r.incr(key, now)</code>; <code>if n == 1: r.expire(key, window, now)</code>; <code>return n &lt;= limit</code>.");
HZ("bhld-ratelimiter-3",
"The sliding-window counter blends the previous fixed window into the current one, weighted by how much of it still overlaps the last window seconds. It fixes the double burst at window boundaries with just two counters.",
"Read the previous and current counts (0 if missing). Estimate prev × (1 − (now % window) / window) + count. If estimate + 1 exceeds the limit, reject without counting. Otherwise increment the current key, give it an expiry of 2 × window on creation, and allow.",
"<code>estimate = prev * (1 - (now % window) / window) + count</code>; <code>if estimate + 1 &gt; limit: return False</code>; <code>if r.incr(key, now) == 1: r.expire(key, 2 * window, now)</code>.");
HZ("sd54",
"A shared store makes every gateway count against the same number. A fixed-window limiter is INCR on a key that names the user and the window, with an expiry set when the key is created so old windows clean themselves up.",
"The store keeps <code>[value, expires_at]</code>; a helper deletes an entry once now ≥ its expiry. <code>incr</code> starts a missing or expired key at 0 and adds 1. <code>expire</code> sets now + seconds on a live key. <code>allow</code> builds the key, increments it, sets the expiry when the count is 1, and allows if count ≤ limit.",
"<code>key = f\"rl:{user}:{now // window}\"</code>; <code>count = store.incr(key, now)</code>; <code>if count == 1: store.expire(key, window, now)</code>; <code>return count &lt;= limit</code>.");
HZ("zh25",
"GCRA stores one timestamp per key, the theoretical arrival time (TAT): when the next request would be due if traffic were perfectly smooth. A request may arrive early by up to burst intervals.",
"The emission interval is 1 / rate. For a request at t, take <code>tat = max(stored TAT or t, t)</code>. If <code>tat - t</code> exceeds burst × interval (with a tiny epsilon for float error), reject without changing anything; otherwise allow and store tat + interval.",
"<code>self.T = 1 / rate</code>; <code>if tat - t &gt; self.burst * self.T + 1e-9: return False</code>; <code>self.tat[key] = tat + self.T</code>.");
// ==== hld.llmapp ====
HZ("xd37",
"An LLM call has a fixed context window. A context builder spends it deliberately: the system prompt and the question always go in, retrieved documents get a capped share, and the remaining room holds as many of the newest turns as fit, with the reply's room reserved.",
"Documents may fill the running total up to <code>limit // 2</code>; one that doesn't fit is skipped, but later smaller ones may still fit. History is walked newest first with <code>reversed</code> and inserted at the front to keep the original order; the first turn that doesn't fit ends the loop, because older turns would leave a gap in the conversation. Return the total used.",
"Fill <code>2</code>, <code>reversed</code>, <code>break</code> and <code>used</code>.");
HZ("bhld-llmapp-1",
"RAG splits documents into overlapping chunks so a passage cut at a boundary still appears whole in some chunk.",
"Split into words. Start chunks every size − overlap words; each chunk takes size words. Stop after the chunk that reaches the end of the text.",
"<code>for start in range(0, len(words), size - overlap)</code>; append <code>\" \".join(words[start:start + size])</code>; <code>if start + size &gt;= len(words): break</code>.");
HZ("sd56",
"Server-sent events are text lines; the network can split a line anywhere, so keep a buffer and only process complete lines (ending in a newline). Only <code>data:</code> lines matter, and <code>[DONE]</code> ends the stream.",
"Append each chunk to the buffer; while it contains a newline, split off one line. Skip lines that don't start with \"data: \". If the payload is [DONE], return what you have; otherwise parse the JSON and collect its delta.",
"<code>line, buf = buf.split(\"\\n\", 1)</code>; <code>payload = line[len(\"data: \"):]</code>; <code>out.append(json.loads(payload)[\"delta\"])</code>; return <code>\"\".join(out)</code>.");
HZ("sd55",
"A model call must fit its token budget minus room for the reply. Some messages are mandatory (the system prompt and the latest message); the rest are filled newest first, because recent turns matter most.",
"Cost = word count + 4. Keep the first message if it's a system message (and not also the last). If the required messages exceed the limit, return None. Walk the middle messages from newest to oldest, stopping at the first that doesn't fit, then return them in original order.",
"<code>limit = budget - reserve</code>; <code>for m in reversed(middle): if used + cost(m) &gt; limit: break</code>; <code>return head + kept[::-1] + [last]</code>.");
HZ("bhld-llmapp-2",
"The simplest retriever scores chunks by keyword overlap with the query; production systems use vector search, but the top-k selection is the same.",
"Tokenise into lower-case letter and digit runs as a set. Score each chunk by the size of its intersection with the query's words, keep scores above 0, and sort by score descending then index.",
"<code>set(re.findall(r\"[a-z0-9]+\", s.lower()))</code>; <code>scored = [(len(q &amp; _words(c)), i) ...]</code>; sort with key <code>(-score, index)</code>; return the first k indexes.");
HZ("bhld-llmapp-3",
"The prompt combines retrieved context and the question, within a budget: add chunks in relevance order, skipping any that don't fit, so smaller later chunks can still be used.",
"Retrieve the top query_k indexes. For each, count its words; if it fits in the remaining budget, add a \"- chunk\" line and update the total. End with the question line.",
"<code>lines, used = [\"Context:\"], 0</code>; <code>if used + n &lt;= budget: lines.append(\"- \" + chunks[i])</code>; <code>lines.append(\"Question: \" + question)</code>.");
HZ("lh64",
"A model gateway routes each request to the preferred model that can take it: the request must fit the model's maximum size and its tokens-per-minute budget for that minute.",
"Track usage per (model, minute). For each request try the models in order: skip if the request exceeds max_tokens or would push that minute's usage over the limit; otherwise record usage, the model and the cost, and stop. If none fits, record None.",
"<code>u = used.get((name, minute), 0)</code>; <code>if u + tokens &lt;= tpm</code>; <code>cost += tokens / 1000 * price</code>; use <code>for ... else: out.append(None)</code>; round the cost to 4.");
// ==== hld.bloom ====
HZ("xd41",
"A Bloom filter's size follows from the item count and the target error: about 9.6 bits per item and 7 hashes for 1%. A query says \"maybe present\" only if every one of the item's bits is set; one clear bit proves absence.",
"The formula divides by (ln 2)², not ln 2, so the filter needs more bits than the buggy version gives. The best number of hashes is (m / n) · ln 2, bits per item times ln 2, not the inverse. <code>any</code> answers \"maybe\" as soon as one bit is set, which makes almost every unseen item a false positive.",
"Use <code>/ (math.log(2) ** 2)</code>, <code>round(m / n * math.log(2))</code> and <code>all(...)</code>.");
HZ("lh25",
"A Bloom filter's false-positive rate is about (1 − e^(−kn/m))^k: the chance that k probes all hit bits set by n items. The best k is (m / n) ln 2.",
"Evaluate the formula with math.exp and round to 4. For best_k, compute m / n × ln 2, round to an integer and keep at least 1.",
"<code>round((1 - math.exp(-k * n / m)) ** k, 4)</code>; <code>max(1, round(m / n * math.log(2)))</code>.");
HZ("bhld-bloom-1",
"Double hashing derives k positions from one hash: position i = (h1 + i·h2) mod m, where h1 and h2 come from different parts of the digest.",
"Take the SHA-256 hex digest; h1 = int of the first 8 hex digits, h2 = int of the next 8. <code>add</code> sets every position to 1; <code>might_contain</code> requires all of them.",
"<code>h1, h2 = int(d[:8], 16), int(d[8:16], 16)</code>; <code>[(h1 + i * h2) % self.m for i in range(self.k)]</code>; <code>all(self.bits[p] for p in self.positions(item))</code>.");
HZ("sd36",
"A Count-Min sketch has depth rows of width counters; each item increments one counter per row, and its estimate is the minimum across rows, so collisions can only inflate it.",
"Row i's column for an item is <code>h(f\"{i}:{item}\") % width</code>. <code>add</code> adds n there in every row; <code>estimate</code> takes the minimum of those counters.",
"<code>self.rows = [[0] * width for _ in range(depth)]</code>; <code>self.rows[i][col] += n</code>; <code>min(self.rows[i][col(i)] for i in range(self.d))</code>.");
HZ("sd35",
"A Bloom filter sets k bits per item; a query that finds any of them clear proves the item was never added, while all set means \"maybe\".",
"Positions are <code>h(f\"{i}:{item}\") % m</code> for i in range(k), using the provided hash helper. <code>add</code> sets each position; <code>might_contain</code> checks that all are set.",
"<code>[h(f\"{i}:{item}\") % self.m for i in range(self.k)]</code>; <code>self.bits[p] = True</code>; <code>all(self.bits[p] for p in self._pos(item))</code>.");
HZ("bhld-bloom-2",
"As a Bloom filter fills, false positives rise: an unseen item is a false positive if all k of its bits happen to be set, so the rate is about fill^k.",
"fill is the number of set bits over m, rounded to 3. The estimated false-positive rate is (set bits / m) to the power k, rounded to 4. Attach both as methods.",
"<code>round(sum(self.bits) / self.m, 3)</code>; <code>round((sum(self.bits) / self.m) ** self.k, 4)</code>; <code>Bloom.fill, Bloom.estimated_fp = fill, estimated_fp</code>.");
HZ("bhld-bloom-3",
"A counting Bloom filter replaces bits with counters so items can be removed: add increments, remove decrements, and present means every counter is above 0.",
"Override <code>add</code> to increment, <code>might_contain</code> to require counters &gt; 0, and <code>remove</code> to return False without changes unless the item might be present, otherwise decrement and return True.",
"<code>self.bits[p] += 1</code>; <code>if not self.might_contain(item): return False</code>; <code>self.bits[p] -= 1</code>; <code>all(self.bits[p] &gt; 0 for p in self.positions(item))</code>.");
HZ("lh68",
"HyperLogLog splits hashed values into 2^b registers by their top bits and records, per register, the longest run of leading zeros (+1) in the rest. Rare long runs signal many distinct items; a harmonic mean across registers turns that into an estimate.",
"Hash with SHA-1 (first 16 hex digits as a 64-bit int). The index is the top b bits; shift the rest to the top and count leading zeros (capped at 64 − b), plus 1; keep the max per register. Estimate α·m²/Σ2^(−M), and switch to linear counting m·ln(m / zeros) when the estimate is small and some registers are empty.",
"<code>idx = h &gt;&gt; (64 - b)</code>; <code>w = (h &lt;&lt; b) &amp; ((1 &lt;&lt; 64) - 1)</code>; <code>zeros = min(64 - w.bit_length(), 64 - b)</code>; <code>alpha = 0.7213 / (1 + 1.079 / m)</code>.");
