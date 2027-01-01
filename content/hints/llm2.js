// ==== llm.rag ====
HZ("xg30",
"RAG splits documents into overlapping chunks so that a fact near a boundary appears whole in at least one chunk, then retrieves the chunks that best match the question. Real systems use embeddings or BM25 for scoring, but the shape of the pipeline is the same.",
"Consecutive chunks should overlap by <code>overlap</code> words, so the start moves forward by size − overlap, not by overlap. The ranking must put the highest scores first; sorting by the raw score puts the worst chunks first.",
"Change <code>start += overlap</code> to <code>start += size - overlap</code>, and the sort key <code>(score(chunks[i], query), i)</code> to <code>(-score(chunks[i], query), i)</code>.");
HZ("ml39",
"Chunking splits documents into passages small enough to embed and retrieve precisely; overlap keeps sentences near a boundary intact in at least one chunk.",
"Validate that overlap is smaller than size (otherwise the window never advances). Split into words, then repeatedly take a window from the current start, stop once the window reaches the end, and otherwise advance by size − overlap.",
"Raise ValueError if <code>overlap &gt;= size</code>; <code>while start &lt; len(words)</code>: append <code>' '.join(words[start:start + size])</code>; break if <code>start + size &gt;= len(words)</code>; <code>start += size - overlap</code>.");
HZ("ml40",
"RAG puts the retrieved passages into the prompt with numbered labels and tells the model to answer only from them and cite the numbers, which makes answers checkable and reduces hallucination.",
"Turn the question and each chunk into sets of lowercase words of length ≥ 3. Score each chunk by the size of the intersection, keep positive scores, sort by score descending then index, and take k. Number them from 1 in ranked order, then add the question and the instruction lines.",
"<code>words = lambda t: {w for w in re.findall(r'[a-z]+', t.lower()) if len(w) &gt;= 3}</code>; <code>scored = [(len(q &amp; words(c)), i) ...]</code>; sort and slice; build <code>f'[{n}] {chunks[i]}'</code> lines with <code>enumerate(top, 1)</code>; join with newlines.");
HZ("ng44",
"BM25 is the standard keyword ranking function: rare terms (high idf) count more, repeated terms help with diminishing returns (k1), and long documents are penalised (b). Embedding search misses exact strings like error codes; BM25 misses paraphrases. Reciprocal rank fusion merges the two ranked lists using only ranks, so their incomparable scores don't matter.",
"Tokenise every document once, count document frequencies over each document's distinct tokens, and compute the average length. For each document and each distinct query term that occurs in the collection, add the idf times the saturated, length-normalised term frequency. For RRF, walk through each ranking with ranks starting at 1, add 1/(k + rank) to that id's total, then sort.",
"<code>tok = lambda s: re.findall(r'[a-z0-9]+', s.lower())</code>; <code>df = Counter(t for d in toks for t in set(d))</code>; for each doc <code>tf = Counter(d)</code> and sum over <code>set(tok(query))</code> with <code>df[q] &gt; 0</code>. RRF: <code>score[d] = score.get(d, 0) + 1 / (k + pos)</code> with <code>enumerate(r, 1)</code>; <code>sorted(score, key=lambda d: (-score[d], d))</code>.");
// ==== llm.vectordb ====
HZ("xg31",
"A vector database stores (id, vector, metadata) and answers 'top k most similar, optionally filtered'. A flat index compares the query with every vector: exact but O(n) per query. ANN indexes like HNSW and IVF exist to avoid that scan.",
"Upserting stores a pair of the vector and its metadata under the id, replacing any previous value. Deleting should use pop with a default so missing ids are ignored. The filter is a function applied to each item's metadata. Return the first k ids after sorting by score descending.",
"Blanks, in order: <code>meta</code>, <code>None</code>, <code>where</code>, <code>k</code>.");
HZ("ng45",
"Quantisation stores each number with fewer bits. Symmetric int8 quantisation maps the range [−max, max] onto [−127, 127] with one scale per vector; dequantising multiplies back. Similarity rankings barely change, while memory and bandwidth drop by 4×.",
"Find the largest absolute value. If it's zero, every code is 0 and the scale is 1.0. Otherwise compute each code as the rounded value of x · 127 / max, and the scale as max / 127. Memory is a product of three numbers converted to megabytes.",
"<code>m = max(abs(x) for x in v)</code>; if <code>m == 0</code> return <code>([0] * len(v), 1.0)</code>; <code>([round(x * 127 / m) for x in v], m / 127)</code>. <code>[round(c * scale, 3) + 0.0 for c in codes]</code>. <code>round(n * dim * bytes_per_value / 1e6, 1)</code>.");
HZ("zg8",
"Filtering by metadata (language, tenant, date, permissions) can happen before or after the similarity search. Pre-filtering always returns k matches if they exist; post-filtering takes the global top k and then drops non-matching ones, so it can return fewer, or none, when the filter is selective.",
"Rank all documents once by dot product descending (id on ties). For pre-filtering, keep matching documents from the ranked list and take the first k. For post-filtering, take the first k of the ranked list and then keep only those that match.",
"<code>scored = sorted(docs, key=lambda d: (-dot(d[1], q), d[0]))</code>; pre: <code>[d[0] for d in scored if where(d[2])][:k]</code>; post: <code>[d[0] for d in scored[:k] if where(d[2])]</code>.");
HZ("ml41",
"An IVF (inverted file) index clusters vectors around centroids and, at query time, searches only the few clusters whose centroids are closest. nprobe trades recall for speed: more lists searched means fewer misses. Recall measures how many of the true nearest neighbours the approximate search found.",
"Assign every vector to its nearest centroid to build the lists. For a query, sort centroids by distance and take the first nprobe. Gather the vectors in those lists, sort them by distance to the query (id on ties) and keep k. Recall is the size of the overlap with the exact answer divided by the exact answer's size.",
"<code>lists.setdefault(nearest_centroid(v), []).append(vid)</code>; <code>probe = sorted(range(len(centroids)), key=lambda i: d2(query, centroids[i]))[:nprobe]</code>; <code>cand = [vid for c in probe for vid in lists.get(c, [])]</code>; sort and slice. <code>round(len(set(approx) &amp; set(exact)) / len(exact), 2)</code>.");
HZ("ng46",
"Approximate nearest-neighbour search on a proximity graph: start somewhere, keep moving to neighbours that are closer to the query, and keep a beam of the best ef points found so far. With ef = 1 it's pure greedy descent and can get stuck at a local minimum; a bigger beam keeps some worse points around so the search can go around obstacles. HNSW adds layers of sparser graphs on top to jump across the space quickly.",
"Mark the entry as visited and count one distance. Loop while there are candidates: pop the one with the smallest distance; stop if the results are full and it's worse than the worst result. For each unvisited neighbour, mark it, compute its distance, and if there's room or it beats the worst result, push it to candidates and results, sort results and keep ef. Finally return the first k result ids and the count.",
"<code>visited = {entry}; evals = 1; cand = [(d(entry), entry)]; best = list(cand)</code>; <code>while cand: cand.sort(); dist, c = cand.pop(0)</code>; <code>if len(best) &gt;= ef and dist &gt; best[-1][0]: break</code>; for n in graph[c] not visited: add, <code>evals += 1</code>, test, append, <code>best = sorted(best + [(dn, n)])[:ef]</code>.");
// ==== llm.agents ====
HZ("xg34",
"Tool use works by the model emitting a structured request (tool name plus JSON arguments); the application runs the tool and feeds the result back. The application, not the model, is responsible for unknown tools, errors and a step budget, so a confused model can't loop forever or crash the app.",
"A missing tool comes back from get as None. The tool's arguments are a dict, so call it with double-star unpacking. The loop returns as soon as it sees a final step; if the budget runs out first, it returns the 'stopped' marker with the log.",
"Blanks, in order: <code>None</code>, <code>**</code>, <code>\"final\"</code>, <code>\"stopped\"</code>.");
HZ("ml45",
"An agent loop alternates between the model and tools: the model either answers or requests a tool call, the application executes it and records the result, and the loop repeats. The application enforces the safety rails: unknown tools, exceptions and a cap on the number of tool calls.",
"Walk through the scripted replies. A final reply returns immediately with the log. Before running a tool call, stop if the budget is used up. Otherwise count the call, log an error for unknown tools, run known tools and log the result, or the exception message as an error. If the replies run out, return the stopped marker.",
"<code>for step in model_steps</code>: <code>if 'final' in step: return step['final'], log</code>; <code>if calls &gt;= max_steps: break</code>; <code>calls += 1</code>; unknown → <code>log.append((name, 'error: unknown tool'))</code>; else <code>try: log.append((name, tools[name](**step['args'])))</code> / <code>except Exception as e: log.append((name, f'error: {e}'))</code>.");
HZ("ng51",
"A tool definition is what the model reads to decide when and how to call a tool, so the description is effectively a prompt. The input schema lets the API validate arguments. Clear names, descriptions that say when to use the tool, and precise types reduce wrong calls.",
"Validate the name against the allowed pattern and every type against the allowed set. Build the properties dict from the parameter tuples, collect required names in order, and nest everything as specified.",
"<code>if not re.fullmatch(r'[a-z0-9_]+', name): raise ValueError</code>; <code>props = {p: {'type': t, 'description': d} for p, t, d, _ in params}</code>; <code>req = [p for p, _, _, r in params if r]</code>; return the dict.");
HZ("zg10",
"ReAct agents write their reasoning and actions as text: Thought, Action, Action Input, and finally Final Answer. The application must parse this reliably and handle malformed output, since models sometimes forget a field or write invalid JSON. Native tool calling avoids this parsing, but the idea is the same.",
"Check for a Final Answer line first and return its text (it may continue over several lines). Otherwise find the first Action line; if there is none, report 'no action'. Then parse the Action Input as JSON (an empty dict if missing), reporting 'bad json' if it fails.",
"<code>re.search(r'^Final Answer:\\s*(.*)$', text, re.M | re.S)</code>; <code>re.search(r'^Action:\\s*(\\S+)\\s*$', text, re.M)</code>; <code>json.loads(inp.group(1))</code> inside try/except <code>json.JSONDecodeError</code>.");
HZ("ng52",
"Planning parallel work is a topological sort by layers: each wave contains tasks that only depend on earlier waves. If at some point no remaining task is ready, the dependencies contain a cycle. The fastest possible completion time is the longest (critical) path through the dependency graph.",
"First check every dependency names a real task. Then keep a set of finished tasks; each round, the ready tasks are the unfinished ones whose dependency set is a subset of the finished set; sort them into a wave; stop with an error if none are ready. For the makespan, process tasks wave by wave: a task's finish time is its duration plus the latest finish among its dependencies.",
"Unknown: <code>missing = sorted(d for ds in tasks.values() for d in ds if d not in tasks)</code>. Loop: <code>ready = sorted(t for t in tasks if t not in done and set(tasks[t]) &lt;= done)</code>; raise 'cycle' if empty. Makespan: <code>fin[t] = durations[t] + max((fin[d] for d in tasks[t]), default=0)</code> over the waves; return <code>max(fin.values(), default=0)</code>.");
// ==== llm.hallucination ====
HZ("xg37",
"Requiring citations makes answers checkable, and simple automatic checks catch the most blatant problems: citations to sources that don't exist and claims with no citation at all. They don't prove a cited source supports the claim; that needs a further check.",
"Regex groups come back as strings, so convert them to integers. A citation is invalid if it falls outside 1 to the number of sources. A sentence is uncited when the citations function finds nothing in it. The share divides cited sentences by all sentences.",
"Blanks, in order: <code>int</code>, <code>n_sources</code>, <code>citations</code>, <code>len</code>.");
HZ("ng56",
"A model that always answers trades accuracy for coverage. Letting it abstain below a confidence threshold raises the accuracy of the answers it does give; the threshold sets the trade-off, chosen from a target accuracy on validation data. This only works if confidence is reasonably calibrated.",
"Keep predictions with confidence at or above the threshold. Coverage divides their count by the total; accuracy divides the correct ones among them by their count. For the best threshold, evaluate each candidate, keep those meeting the accuracy target, and pick the highest coverage, breaking ties by the smaller threshold.",
"<code>ans = [c for conf, c in preds if conf &gt;= threshold]</code>; <code>acc = round(sum(ans) / len(ans), 3) if ans else None</code>. Best: <code>ok = [(cov, t) ...] if acc is not None and acc &gt;= min_accuracy</code>; <code>max(ok, key=lambda x: (x[0], -x[1]))[1]</code>.");
HZ("ml49",
"Grounded answers should cite real sources and quote them accurately. Three automatic checks catch common problems: citations to sources that don't exist, quotations that don't appear in any source (invented quotes), and sentences with no citation at all.",
"Extract citation numbers with a regex and keep those outside 1..len(sources), sorted. Extract double-quoted strings and keep those not found verbatim in any source, in order. Split the answer into sentences on '. ' and count the ones with no citation pattern.",
"<code>cites = {int(n) for n in re.findall(r'\\[(\\d+)\\]', answer)}</code>; <code>quotes = re.findall(r'\"([^\"]+)\"', answer)</code>; <code>[q for q in quotes if not any(q in s for s in sources)]</code>; count sentences where <code>re.search(r'\\[\\d+\\]', s)</code> is None.");
HZ("zg12",
"A rough grounding check compares each answer sentence with the sources: if most of its content words appear in one source, it's probably supported; otherwise it may be invented. Real systems use entailment models or LLM judges, but the structure is the same.",
"Split the answer into sentences. For each, take its set of content words (lowercase, three or more letters, not a stop word). It's supported if, for at least one source, the fraction of its words found in that source's word set reaches the threshold. Sentences with no content words don't count as unsupported. The score is the supported fraction.",
"<code>content = lambda s: {w for w in re.findall(r'[a-z]{3,}', s.lower()) if w not in STOP}</code>; <code>re.split(r'(?&lt;=[.!?])\\s+', answer.strip())</code>; <code>any(len(words &amp; src) / len(words) &gt;= threshold for src in srcs)</code>; return <code>(round(supported / total, 2), bad)</code> or <code>(1.0, [])</code> for an empty answer.");
HZ("ng57",
"Hallucinated details tend to vary between samples, while facts the model really knows come out the same each time; agreement across samples is a cheap, model-agnostic confidence signal. Expected calibration error measures how far stated confidence is from actual accuracy, averaged over confidence bins weighted by how many predictions fall in each.",
"Normalise the samples, count them, and choose the answer with the highest count (alphabetical on ties); agreement is its count over the number of samples. For ECE, group predictions by bin index, and for each non-empty bin add its weight times the absolute gap between its accuracy and its average confidence. Flag compares the agreement with the threshold.",
"<code>norm = lambda s: ' '.join(s.strip().lower().rstrip('.').split())</code>; <code>c = Counter(map(norm, samples))</code>; <code>best = min(c, key=lambda a: (-c[a], a))</code>. ECE: <code>b = min(int(conf * bins), bins - 1)</code>; accumulate per bin; <code>sum(len(g) / n * abs(acc - avg_conf))</code>.");
// ==== llm.gpt ====
HZ("xg27",
"A GPT is trained on windows of token ids: at every position the target is the next token. A character-level tokenizer is the simplest possible tokenizer: one id per distinct character. Building batches from random start positions is how training sees many contexts.",
"The vocabulary comes from the set of characters, sorted so ids are stable. Encoding maps each character through the string-to-id table. The target window covers the same positions as the input, shifted right by one.",
"Blanks, in order: <code>set</code>, <code>stoi</code>, <code>1</code>, <code>1</code>.");
HZ("ng39",
"A language model learns from every position in the text: each token is a target, and the tokens before it (up to the context length) are its input. Validation uses a contiguous block of later text so it measures generalisation, not memorised neighbours.",
"Loop i from 1 to the end; the context starts at i − block but not before 0. For the split, compute the cut point with integer conversion and slice on both sides of it.",
"<code>[(tuple(ids[max(0, i - block):i]), ids[i]) for i in range(1, len(ids))]</code>; <code>n = int(len(ids) * frac)</code>; <code>return ids[:n], ids[n:]</code>.");
HZ("zg5",
"Greedy decoding loves to repeat itself: once a loop like 'cats and cats and' has the highest scores, it never escapes. A repetition penalty divides the scores of tokens already used, making new tokens relatively more attractive.",
"Track a set of seen tokens (starting with the start token). At each step take the current token's next-token scores, divide those for seen tokens by the penalty, pick the best (alphabetical on ties), stop at the end token, otherwise append it and mark it seen.",
"<code>scores = {t: s / penalty if t in seen else s for t, s in model.get(cur, {}).items()}</code>; break if empty; <code>nxt = min(scores, key=lambda t: (-scores[t], t))</code>; break on '&lt;eos&gt;'; append, add to seen, move on.");
HZ("ml36",
"A bigram model predicts the next character only from the current one, using counts of character pairs in the training text. Add-one smoothing gives unseen pairs a small probability; special start and end symbols let it model where words begin and end.",
"In fit, wrap the text with the start and end symbols and count every adjacent pair. The smoothed probability of b after a is (count + 1) / (total after a + vocabulary size). A string's probability multiplies these over its wrapped pairs. Greedy generation starts from the start symbol and keeps taking the most likely next character until the end symbol.",
"<code>counts = defaultdict(Counter)</code> over <code>zip(s, s[1:])</code>; <code>vocab = sorted(set(text) | {'$'})</code>; helper <code>p(a, b)</code>; <code>prob</code> multiplies and rounds; <code>generate</code> uses <code>max(sorted(vocab), key=lambda b: p(cur, b))</code> and stops at '$'.");
HZ("ng40",
"A GPT forward pass is: embed tokens and positions, mix information across earlier positions with causal self-attention, keep a residual path, and project each position's vector onto the vocabulary to get next-token logits. Training minimises the cross-entropy between those logits and the actual next tokens.",
"First compute x_t for every position, then project every x into q, k and v. For position t, score its query against keys 0..t, softmax, and take the weighted sum of values 0..t; add x_t to get h_t. Logits are dot products of h_t with every token embedding. The loss averages −log softmax(logits_t)[ids[t+1]] over all but the last position.",
"Helpers <code>vecmat(x, W)</code>, <code>dot</code>, <code>softmax</code>. <code>X = [add(TOK[i], POS[t])]</code>; <code>Q, K, V</code> by vecmat. For t: <code>s = [dot(Q[t], K[j]) / sqrt(d) for j in range(t + 1)]</code>, weights, <code>a = Σ w_j V[j]</code>, <code>h = X[t] + a</code>, <code>logits = [dot(h, e) for e in TOK]</code>. Loss: log-sum-exp minus the target logit, averaged.");
// ==== llm.training ====
HZ("xg28",
"Pretraining minimises cross-entropy: the average negative log probability of the true next token. Perplexity is its exponential, the effective number of choices the model is torn between: a uniform guess over 4 tokens has perplexity 4.",
"The helper sums but never divides by the number of tokens, so longer texts look worse. Perplexity must exponentiate the cross-entropy; taking its log goes the wrong way.",
"Change <code>-sum(math.log(p) for p in probs)</code> to divide by <code>len(probs)</code>, and <code>math.log(_ce(probs))</code> to <code>math.exp(_ce(probs))</code>.");
HZ("ml37",
"Cross-entropy is the average negative log probability the model gave to the correct next tokens; it's the pretraining loss. Perplexity is e to the cross-entropy, read as the effective number of equally likely choices.",
"Take −ln of each probability, average them, then exponentiate the average for perplexity. Round each at the end; adding 0.0 avoids printing −0.0 when the loss is zero.",
"<code>ce = -sum(math.log(p) for p in probs) / len(probs)</code>; <code>return round(ce, 3) + 0.0, round(math.exp(ce), 3)</code>.");
HZ("zg6",
"Large models start training with a small learning rate that ramps up (warm-up, which avoids instability while the weights are random), then decay it smoothly, typically along a cosine curve to a minimum, so the final steps make small refinements.",
"Before the end of warm-up the rate grows linearly with step + 1. After it, compute the progress through the decay phase (capped at 1) and interpolate between max and min with the half-cosine formula.",
"<code>if step &lt; warmup: return round(max_lr * (step + 1) / warmup, 6)</code>; <code>progress = min(1.0, (step - warmup) / max(1, total - warmup))</code>; <code>min_lr + 0.5 * (max_lr - min_lr) * (1 + cos(pi * progress))</code>.");
HZ("ng41",
"Preference optimisation pushes the model to make the chosen response relatively more likely and the rejected one less likely, measured against a reference model so it doesn't drift too far. DPO turns this into a simple classification loss on the reward margin; β controls how strongly it deviates from the reference.",
"For each pair compute both implicit rewards and their difference. The loss is the softplus of the negative margin: write it in the stable form so exp never sees a large positive number. Count a pair as correct when its margin is positive. Average both over the pairs.",
"<code>m = beta * ((pc - rc) - (pr - rr))</code>; <code>loss = max(-m, 0) + math.log1p(math.exp(-abs(m)))</code>; <code>correct += m &gt; 0</code>; return the two averages rounded.");
HZ("ng42",
"A reward model turns human comparisons into a score. Bradley–Terry treats the probability that one response is preferred as a sigmoid of the reward difference; training is logistic regression on the feature differences. The learned weights reveal what the labellers rewarded (and any biases, such as for length).",
"For every pair compute diff = chosen − rejected. The gradient of the mean log-likelihood with respect to w is the average of (1 − σ(w·diff))·diff. Add lr times it to w each epoch. Preference probability uses the same sigmoid of the reward difference; accuracy compares the two rewards.",
"<code>w = [0.0] * d</code>; repeat epochs: <code>g = [0.0] * d</code>; for each pair <code>diff</code>, <code>p = sigmoid(dot(w, diff))</code>, <code>g[i] += (1 - p) * diff[i]</code>; <code>w[i] += lr * g[i] / n</code>. Round at the end. Accuracy: <code>dot(w, c) &gt; dot(w, r)</code>.");
// ==== llm.finetune ====
HZ("xg32",
"LoRA fine-tunes by learning a small update ΔW = B·A of rank r instead of changing the full matrix. Only A and B train, so the trainable parameters drop from d·k to r·(d + k), often under 1%. After training the update can be merged into W, so inference costs nothing extra.",
"The adapter path first projects x down to r numbers with A, then back up to d numbers with B, scaled by alpha / r. B has d × r entries and A has r × k. When merging, entry (i, j) of B·A sums B[i][t]·A[t][j] over t.",
"Blanks, in order: <code>B</code>, <code>r</code>, <code>k</code>, <code>j</code>.");
HZ("ng47",
"Fine-tuning quality depends on clean, consistent data far more than on volume. The usual format is JSON Lines: one conversation per line, as a list of role/content messages in the same shape the model will see at inference time. Duplicates waste training and over-weight some examples.",
"For each pair, strip both sides and skip it if either is empty. Start the message list with the system message when there is one, append user and assistant messages, and serialise the whole object. For dedupe, walk through the lines keeping a set of the ones already seen.",
"<code>msgs = [{'role': 'system', 'content': system}] if system else []</code>; append the two dicts; <code>out.append(json.dumps({'messages': msgs}))</code>. Dedupe: <code>if line not in seen: seen.add(line); out.append(line)</code>.");
HZ("ml42",
"LoRA replaces training a full d × k matrix with training B (d × r) and A (r × k); the update B·A is scaled by alpha / r. For typical ranks this is well under 1% of the parameters, and after training the update can be merged into W.",
"The full matrix has d·k entries and the adapter r·d + r·k. The percentage divides the two. Merging adds the scaled product B·A to W entry by entry; entry (i, j) of the product sums B[i][t]·A[t][j] over t.",
"<code>full, lora = d * k, r * (d + k)</code>; <code>round(100 * lora / full, 2)</code>. <code>merged</code>: <code>s = alpha / r</code>; nested comprehension over i and j of <code>round(W[i][j] + s * sum(B[i][t] * A[t][j] for t in range(len(A))), 3) + 0.0</code>.");
HZ("zg9",
"Fine-tuning data must look exactly like the conversations the model will see: valid roles, a system message only at the start, user and assistant turns alternating, and an assistant turn at the end (the part the model learns to produce). Validating before uploading avoids failed jobs and silent quality problems.",
"For each example return the first problem found, checking in the order given: empty list, then per message the role, system position and empty content, then alternation of the remaining turns (after an optional system message) starting with user, then the final role. Collect valid indexes and a dict of errors.",
"Helper <code>problem(msgs)</code> returning a string or None: per-message loop, then <code>turns = msgs[1:] if msgs[0]['role'] == 'system' else msgs</code>, check <code>turns[i]['role'] == ('user' if i % 2 == 0 else 'assistant')</code>, then the last turn. <code>validate</code> loops and splits into the two outputs.");
HZ("ng48",
"LoRA training is ordinary gradient descent, but only on the small matrices A and B; W never changes. Because B starts at zero, ΔW = B·A is zero at the start, and in the first step only B receives a gradient (A's gradient goes through B). The adapter learns the low-rank correction the task needs; here the target differs from W by a rank-1 matrix.",
"For each sample compute z = A·x (r numbers), the output y = W·x + s·B·z, and the error e = y − t. Accumulate B's gradient from s·e_i·z_j and A's from s·(Bᵀe)_j·x_l, both times 2/n. Compute both gradients with the current values before updating either. The loss is the mean squared error summed over outputs.",
"Helpers <code>matvec</code>. In each epoch: <code>gB</code> (d × r) and <code>gA</code> (r × k) zeros; for each <code>(x, t)</code>: <code>z = matvec(A, x)</code>, <code>y = [wx + s*bz]</code>, <code>e</code>, <code>bte = [sum(B[i][j]*e[i]) for j]</code>; add to gradients; then <code>B -= lr*gB</code>, <code>A -= lr*gA</code>. Return rounded copies and <code>lora_loss</code>.");
// ==== llm.inference ====
HZ("xg33",
"Generation has two phases: prefill processes the whole prompt in parallel and produces the first token (this sets the time to first token), and decode produces one token per step. The KV cache stores each layer's keys and values so decode steps only process the newest token instead of the whole sequence again.",
"Without the cache the passes cover prompt_len + 0, + 1, …, + (new_tokens − 1) positions, so the range must start at 0. For latency, only the tokens after the first one add decode time.",
"Change <code>range(1, new_tokens)</code> to <code>range(new_tokens)</code>, and <code>new_tokens / tokens_per_sec</code> to <code>(new_tokens - 1) / tokens_per_sec</code>.");
HZ("ml44",
"Speculative decoding uses a small, fast model to guess several tokens, then the big model checks all of them in one forward pass. Matching tokens are accepted for free; at the first mismatch the big model's own token is used. Output is identical to running the big model alone, just faster.",
"Walk along the draft while each token equals the big model's prediction at that position. Accept that prefix, then append the big model's token at the stopping position: either its correction at the mismatch or, if everything matched, its next token.",
"<code>i = 0</code>; <code>while i &lt; len(draft) and draft[i] == target[i]: i += 1</code>; <code>return draft[:i] + [target[i]]</code>.");
HZ("ml43",
"During generation every layer stores a key and a value vector per KV head for every token, for every sequence in the batch. This KV cache, not the weights, often limits how many requests fit on a GPU. Grouped-query attention reduces it by using fewer KV heads.",
"Multiply the factor 2 (keys and values) by layers, KV heads, head dimension, sequence length, batch size and bytes per value, and convert to GB. The number of sequences that fit is the free memory after the weights divided by the cache per sequence, rounded down.",
"<code>round(2 * layers * kv_heads * head_dim * seq_len * batch * bytes_per_value / 1e9, 2)</code>; <code>math.floor((gpu_gb - weights_gb) / per_seq_gb)</code>.");
HZ("ng49",
"Users feel two latencies: time to first token (TTFT, dominated by queueing and prompt prefill) and decode speed (tokens per second while streaming, limited by memory bandwidth). Medians and percentiles describe latency better than means because a few slow requests skew the mean.",
"Sort the TTFT values and take the middle one, or the mean of the two middle ones. For decode speed, exclude one-token responses, compute each remaining request's tokens after the first divided by the time after the first token, and average.",
"<code>t = sorted(r[0] for r in requests)</code>; <code>mid = len(t) // 2</code>; median = <code>t[mid]</code> or <code>(t[mid - 1] + t[mid]) / 2</code>. <code>speeds = [(n - 1) / (tot - f) for f, tot, n in requests if n &gt; 1]</code>.");
HZ("ng50",
"LLM requests have very different output lengths. With static batching, a batch holds its slots until its longest request finishes, so short requests that arrive later wait behind it. Continuous (in-flight) batching, as in vLLM, refills a slot at every step as soon as a sequence finishes, which raises GPU utilisation and cuts queueing delay.",
"Keep a queue of request indexes sorted by (arrival, index), a list of running requests with their finish steps, and the current step t. Continuous: at each step remove finished requests (finish ≤ t), admit arrived requests while there are free slots (each gets finish t + n), then advance t. Static: when the running batch is empty or all finished, admit up to capacity arrived requests together; the batch ends at the largest finish; otherwise jump t to the batch end. Stop when every request has a finish step.",
"<code>order = sorted(range(n), key=lambda i: (reqs[i][0], i))</code>; <code>finish = [None] * n</code>; <code>t = 0</code>. Continuous loop: <code>running = [i for i in running if finish[i] &gt; t]</code>; while slots free and the next queued request has arrived: pop it, <code>finish[i] = t + reqs[i][1]</code>; <code>t += 1</code>. Static loop: admit a batch at t if any have arrived and set <code>t = max(finish of batch)</code>, else <code>t += 1</code>.");
