// ==== llm.intro ====
HZ("xg22",
"A language model gives a probability for each possible next token; generation picks one, appends it and repeats. A bigram model looks only at the previous token, while an LLM looks at the whole context, but the loop is the same. Greedy decoding always takes the most likely token.",
"Pair every token with its successor by zipping the list with itself shifted by one. Normalise counts by their total. Choosing the most likely token with <code>min</code> means negating the count, so ties fall back to the alphabetical name. Stop when the generated token is the end marker.",
"Blanks, in order: <code>1</code>, <code>total</code>, <code>-</code>, <code>\".\"</code>.");
HZ("zg1",
"Top-p (nucleus) sampling keeps the smallest set of most likely tokens whose probabilities add up to at least p, then renormalises. Unlike top-k, the number of kept tokens adapts to how confident the model is.",
"Sort tokens by probability descending (alphabetical on ties), add them one by one to a running total, and stop as soon as the total reaches p. Divide each kept probability by that total.",
"<code>order = sorted(probs, key=lambda t: (-probs[t], t))</code>; accumulate until <code>total >= p</code> (allow a tiny tolerance for floating point); return <code>{t: round(probs[t] / total, 3)}</code> for the kept tokens.");
HZ("ml30",
"Temperature divides the logits before softmax: below 1 it sharpens the distribution toward the top token, above 1 it flattens it, and 0 means greedy. Top-k keeps only the k most likely tokens before sampling.",
"Filter first (keep the k highest logits, but preserve the original order of the dict for the output), handle temperature 0 as a special case, then subtract the maximum logit before exponentiating for stability, divide by the sum, and round.",
"Sort items by descending logit and slice to top_k; rebuild the list in original order. If temperature is 0 return {best: 1.0}. Otherwise <code>exps = {k: exp((v - m) / T)}</code> and normalise.");
HZ("ng32",
"Pretraining minimises cross-entropy: the average negative log probability of each actual next token. Perplexity is its exponential, roughly 'how many tokens the model is choosing between'. Working in logs avoids underflow on long texts.",
"Walk through consecutive pairs of tokens, look up the probability of the second given the first, and add its log. A missing or zero probability makes the whole text impossible. Perplexity uses the average log probability per predicted token, so divide by len(tokens) − 1.",
"For each <code>(a, b)</code> in <code>zip(tokens, tokens[1:])</code>: <code>p = model.get(a, {}).get(b, 0)</code>; return None if p == 0; else add <code>math.log(p)</code>. Perplexity: compute the unrounded sum, then <code>round(math.exp(-s / (len(tokens) - 1)), 2)</code>.");
HZ("ng33",
"Decoding chooses which sequence to output from the model's probabilities. Greedy takes the best token at each step; beam search keeps several candidates, scored by the sum of log probabilities (the product of probabilities), and can find a more likely whole sequence.",
"Represent each beam as (total log probability, list of tokens). At each step, a finished beam (ends in the end token or has no continuations) is kept as is; an unfinished one is replaced by one candidate per possible next token. Sort all candidates by log probability descending (then by joined text) and keep the top width. At the end take the first beam and convert its log probability back with exp.",
"<code>beams = [(0.0, [start])]</code>; repeat steps: <code>cand = []</code>; for each beam, if finished append it, else for each <code>t, p</code> in <code>model[last].items()</code> append <code>(lp + log p, toks + [t])</code>; <code>beams = sorted(cand, key=lambda b: (-b[0], ' '.join(b[1])))[:width]</code>. Return <code>(' '.join(beams[0][1]), round(math.exp(beams[0][0]), 3))</code>.");
// ==== llm.tokens ====
HZ("xg23",
"BPE builds a vocabulary by repeatedly finding the most frequent adjacent pair of symbols and merging it into a new symbol. Counting pairs and applying a merge are the two operations it repeats thousands of times.",
"Adjacent pairs come from zipping the sequence with itself shifted by one; zipping with itself unshifted pairs each symbol with itself. When a merge happens, the scan must skip past both symbols, otherwise the second symbol is copied again.",
"Change <code>zip(syms, syms)</code> to <code>zip(syms, syms[1:])</code>, and <code>i += 1</code> after <code>out.append(a + b)</code> to <code>i += 2</code>.");
HZ("ng34",
"Everything about an LLM API is counted in tokens: price, context window and latency. A quick estimate (about 4 characters per English token) is good enough for budgeting; real counts come from the model's tokenizer. Output tokens usually cost several times more than input tokens.",
"Tokens are the character count divided by 4, rounded up. Cost is input tokens times the input price plus output tokens times the output price, both divided by a million. The prompt and the reply must share the context window.",
"<code>(len(text) + 3) // 4</code>; <code>round((est_tokens(prompt) * in_per_m + output_tokens * out_per_m) / 1e6, 6)</code>; <code>est_tokens(prompt) + max_output &lt;= window</code>.");
HZ("zg2",
"WordPiece (used by BERT) tokenises each word by repeatedly taking the longest piece from the vocabulary; pieces after the first are written with a ## prefix. If some part can't be matched, the whole word becomes [UNK].",
"For each lowercased word, keep a start index. Try the longest substring from start first and shrink the end until the candidate (with ## unless start is 0) is in the vocabulary. Append it and move start to end. If nothing matches, replace the word's pieces with [UNK] and stop processing that word.",
"Outer loop over words; inner <code>while start &lt; len(word)</code>; innermost <code>for end in range(len(word), start, -1)</code> building <code>cand</code>. Break out with [UNK] when no piece fits; extend the output with the word's pieces.");
HZ("ml31",
"Byte-pair encoding starts from characters and repeatedly merges the most frequent adjacent pair into a new symbol, so common words become single tokens and rare words stay as pieces. Encoding a new word replays the learned merges in the same order.",
"Keep the corpus as a Counter of symbol tuples (identical words counted once with a weight). Each round: count weighted adjacent pairs, pick the most frequent (ties: smallest pair in sorted order), record it, and rewrite every word with a left-to-right non-overlapping merge. Encoding applies each learned merge to the new word's symbols in order.",
"Helper <code>_merge(symbols, a, b)</code> scanning with an index. Loop merges times: <code>pairs</code> Counter; <code>best = max(sorted(pairs), key=pairs.get)</code>; append <code>a + '+' + b</code>; rebuild the corpus. <code>encode</code>: split each stored merge on '+' and apply.");
// ==== llm.embeddings ====
HZ("xg24",
"Embedding models map text to vectors so that similar meanings point in similar directions. Cosine similarity compares directions and ignores length; after normalising both vectors it's just the dot product. Semantic search returns the documents whose vectors are closest to the query's.",
"The norm squares each component, sums and takes the square root. The dot product multiplies matching components and adds them. To sort from most to least similar, negate the similarity in the key and take the first k ids.",
"Blanks, in order: <code>x</code>, <code>sum</code>, <code>-</code>, <code>k</code>.");
HZ("ml32",
"Semantic search ranks documents by how close their embedding is to the query's embedding. Cosine similarity compares directions, so it doesn't matter how long the vectors are.",
"Normalise the query once and each document vector, take dot products, and sort by score descending with the id as tie-breaker. Return the first k pairs with rounded scores.",
"<code>unit = lambda v: [x / norm(v) for x in v]</code>; <code>scored = [(d, dot(unit(v), q)) ...]</code>; <code>sorted(scored, key=lambda t: (-t[1], t[0]))[:k]</code>; then <code>round(s, 3)</code>.");
HZ("zg3",
"Word embeddings place words so that relationships become directions: king − man + woman lands near queen. Analogy solving computes that target vector and finds its nearest word by cosine similarity.",
"Build the target as b − a + c component by component. Exclude the three input words (they are usually closest), compute cosine similarity of every other word with the target, and sort by similarity descending and then alphabetically.",
"<code>t = [y - x + z for x, y, z in zip(V[a], V[b], V[c])]</code>; <code>cands = [w for w in V if w not in (a, b, c)]</code>; <code>sorted(cands, key=lambda w: (-cos(V[w], t), w))[:k]</code>.");
HZ("ng35",
"Contrastive training treats each query as a classification over all documents in the batch: the right document is the correct class and the others are negatives. The loss is cross-entropy over softmax(similarity / temperature). A small temperature makes the softmax sharper, punishing near-misses harder.",
"Compute the full similarity matrix first. For query i, take its row, divide by the temperature, apply a stable softmax, and add −log of entry i. Average over queries. Accuracy checks whether the largest entry in row i is at column i.",
"Cosine helper; <code>S = [[cos(q, d) for d in docs] for q in queries]</code>. Loss: for row i, <code>z = [s / t for s in S[i]]</code>, <code>m = max(z)</code>, <code>log_sum = m + log(sum(exp(x - m)))</code>, loss term <code>log_sum - z[i]</code>. Accuracy: count rows where <code>max(range(n), key=row.__getitem__) == i</code>.");
// ==== llm.prompting ====
HZ("xg29",
"A chat prompt is a list of role-tagged messages: the system message sets the role and rules, few-shot examples are shown as earlier user/assistant turns, and the real request comes last. Wrapping documents in tags keeps the model from confusing pasted data with your instructions, and putting long documents before the question tends to work better.",
"The closing tag needs the same name as the opening one. The first message's role is the system role; example answers are spoken by the assistant. The final user message ends with the question itself.",
"Blanks, in order: <code>tag</code>, <code>\"system\"</code>, <code>\"assistant\"</code>, <code>question</code>.");
HZ("ml38",
"Few-shot prompting shows the model a handful of input/output examples before the real input, so it copies the format and style. A consistent layout matters more than clever wording.",
"Start a list with the stripped instruction, add one formatted block per example up to the limit, then the query block ending with 'Output:' so the model continues from there. Join the parts with blank lines.",
"<code>parts = [instruction.strip()]</code>; for <code>inp, out in examples[:max_examples]</code> append <code>f'Input: {inp.strip()}\\nOutput: {out.strip()}'</code>; append the query block; <code>'\\n\\n'.join(parts)</code>.");
HZ("zg7",
"Context is limited, so prompts must fit a token budget. The instruction and the real question are required; examples are optional and added in order of relevance while they fit.",
"Count the tokens of the instruction and the final question first and raise if they alone exceed the budget. Then walk through the examples in order, adding each one that still fits and skipping (not stopping at) ones that don't. Join instruction, chosen examples and the question with blank lines.",
"<code>used = ntok(instruction) + ntok(tail)</code>; raise ValueError if over budget; for each example build the block and add it when <code>used + ntok(block) &lt;= budget</code>; return <code>('\\n\\n'.join([instruction] + chosen + [tail]), len(chosen))</code>.");
HZ("ng43",
"Prompt templates separate fixed instructions from per-request data. Escaping data placed inside tags stops a document from closing the tag early and posing as instructions; it is one layer of defence against prompt injection, not a complete fix. Failing loudly on missing variables catches bugs that would otherwise send a broken prompt.",
"First replace every conditional block with its inner text or nothing, using a non-greedy pattern that can match across newlines. Then replace each variable placeholder, with an optional filter after a bar: look the name up (raise if absent), convert to a string, and escape for the xml filter, ampersand first so the other escapes aren't double-escaped.",
"<code>re.sub(r'\\{\\{#if (\\w+)\\}\\}(.*?)\\{\\{/if\\}\\}', cond, template, flags=re.S)</code> where cond returns the group or ''. Then <code>re.sub(r'\\{\\{(\\w+)(?:\\|(\\w+))?\\}\\}', sub, text)</code>; in sub raise <code>ValueError('missing variable: ' + name)</code> when needed.");
// ==== llm.structured ====
HZ("xg43",
"Asking for JSON in the prompt isn't a guarantee: replies may include prose, fences or wrong values. Robust apps extract the object, parse it, validate it against the schema (required keys, allowed values) and retry with the error message if it fails. Native structured-output or tool-calling features avoid most of this.",
"Find the last closing brace with the reverse search. The slice needs one past that index to include the brace. A required key is missing when it is not in the dict. Allowed values for a key come from the enums dict.",
"Blanks, in order: <code>rfind</code>, <code>1</code>, <code>not in</code>, <code>enums</code>.");
HZ("ng66",
"Even good prompts occasionally produce invalid output, so production code validates every reply and retries a limited number of times, feeding the validation error back so the model can fix the specific problem. Bounding the retries keeps cost and latency under control.",
"Walk through at most max_tries replies. Validate each; on success return the value, the number of attempts so far and the collected errors; on failure record the error and continue. After the loop, return None with the attempts made.",
"<code>errors = []</code>; <code>for i, r in enumerate(replies[:max_tries], 1)</code>: <code>value, err = validate(r)</code>; <code>if err is None: return value, i, errors</code>; <code>errors.append(err)</code>; finally <code>return None, min(len(replies), max_tries), errors</code>.");
HZ("ml55",
"Model replies often wrap JSON in prose or code fences, and naive extraction breaks on braces inside strings. Scanning for the first balanced object while tracking string state finds the right span; then the data must be validated against the expected fields and types.",
"Start at the first opening brace and scan forward, tracking whether you're inside a string (and escape characters), and counting braces only outside strings; stop when depth returns to zero. If it never does, start again at the next opening brace. Parse that span. Then for each schema field in order, report it missing or report a type mismatch, treating booleans as not integers.",
"State variables <code>depth, in_str, esc</code>; on <code>'\"'</code> toggle in_str unless escaped; <code>json.loads(text[start:end + 1])</code> in try/except; <code>isinstance(data[field], typ) and not (typ is int and isinstance(data[field], bool))</code>.");
HZ("zg18",
"Repairing near-JSON handles the common ways models break format: code fences, surrounding chatter and trailing commas. Repair is a fallback; schema-constrained output or tool calling prevents most of these problems in the first place.",
"If there's a fenced block, keep only its contents. Find the earliest opening brace or bracket and the latest closing one, slice between them, remove commas that come directly before a closing brace or bracket, and parse, converting parse errors into ValueError.",
"<code>fence = chr(96) * 3</code>; <code>re.search(fence + r'(?:json)?\\s*(.*?)' + fence, text, re.S)</code>; <code>re.sub(r',\\s*([}\\]])', r'\\1', s)</code>; wrap <code>json.loads</code> in try/except.");
HZ("ng67",
"Constrained (grammar-guided) decoding enforces a format at generation time: before choosing each token, the server removes tokens that couldn't lead to valid output, so the model can only pick among valid continuations. This guarantees parseable output, unlike asking nicely in the prompt. Real implementations compile a JSON Schema or grammar into a state machine over tokens.",
"At each step build the list of permitted tokens: those for which output + token is a prefix of some allowed string. Score each with the step's dict (missing → −∞; no dict at all → 0 for every token), and pick the best, preferring earlier vocabulary entries on ties. After appending, stop if the output is a complete allowed string that no other allowed string continues. The unconstrained version skips the filter and the completion check.",
"<code>ok = [t for t in vocab if any(a.startswith(out + t) for a in allowed)]</code>; <code>score = lambda t: d.get(t, float('-inf')) if d is not None else 0.0</code> where <code>d = step_logits[i] if i &lt; len(step_logits) else None</code>; <code>best = max(ok, key=lambda t: (score(t), -vocab.index(t)))</code>; done when <code>out in allowed and not any(a != out and a.startswith(out) for a in allowed)</code>.");
// ==== llm.aicoding ====
HZ("xg42",
"AI assistants produce plausible code that often fails on edge cases or quietly violates a requirement. Your job is to read it against the specification and test the boundaries: empty input, ordering, the last partial piece.",
"Converting to a set loses the original order, which the spec requires. The range for chunks stops early so a final partial chunk (and any list shorter than n) is dropped.",
"Replace <code>list(set(items))</code> with <code>list(dict.fromkeys(items))</code>, and <code>range(0, len(items) - n + 1, n)</code> with <code>range(0, len(items), n)</code>.");
HZ("ml54",
"AI-generated code needs the same checks as any other code: load it, run it against test cases (including edge cases), and record exactly which cases fail and how. Running it in a fresh namespace keeps it from touching your program's variables.",
"Execute the source into an empty dict and fetch the function; any exception there is a load error. Then run each case, catching exceptions and recording the exception type; compare results with the expected values and count passes.",
"<code>ns = {}; exec(source, ns); fn = ns[func_name]</code> inside try/except; for each case <code>got = fn(*args)</code> in try/except, appending <code>(args, f'error: {type(e).__name__}')</code> on failure; return the dict.");
HZ("ng65",
"Reviewing AI edits starts with the diff: how big it is and which functions it touches. A small, focused change is easy to verify; a sprawling one that modifies functions you didn't ask about needs a careful look.",
"Split both texts into lines and walk the matcher's opcodes, adding up inserted and deleted line counts. For functions, map each top-level def name to the text of its lines (everything until the next top-level def), for both versions; a function is touched if it's in only one version or its text differs.",
"<code>sm = difflib.SequenceMatcher(None, a, b, autojunk=False)</code>; for <code>tag, i1, i2, j1, j2 in sm.get_opcodes()</code>. Function map: iterate lines, <code>m = re.match(r'def (\\w+)\\(', line)</code> starts a new group; collect lines into <code>groups[name]</code>. Compare <code>set(a) | set(b)</code> names.");
HZ("zg17",
"Coding assistants often return unified diffs. Applying one means finding each hunk's old lines at the stated position and replacing them with the new lines, and refusing to apply a hunk whose context doesn't match (the file changed since the diff was made).",
"Parse the patch into hunks: a header gives the 1-based start line; body lines are context, removals or additions. For each hunk, build the old block (context + removals) and new block (context + additions), check the old block matches at the start position adjusted by the size changes of earlier hunks, then splice in the new block.",
"<code>re.match(r'@@ -(\\d+)(?:,\\d+)? \\+\\d+(?:,\\d+)? @@', ln)</code> starts a hunk; <code>old = [l[1:] for l in body if l[0] in ' -']</code>; <code>at = start - 1 + offset</code>; compare slices; <code>lines[at:at + len(old)] = new</code>; <code>offset += len(new) - len(old)</code>.");
// ==== llm.attention ====
HZ("xg25",
"Attention scores how well each key matches a query with a dot product, divides by √d so the scores don't grow with the vector size, and turns them into weights with softmax. A causal mask hides future positions so a decoder can't peek at tokens it hasn't generated yet.",
"Check the scaling: it should use the square root of d, not d. Check the mask: position i may attend to every j up to and including i; a strict less-than also hides the token itself, and at position 0 hides everything.",
"Change <code>/ d</code> to <code>/ math.sqrt(d)</code>, and <code>j &lt; i</code> to <code>j &lt;= i</code>.");
HZ("ng36",
"Softmax is used everywhere in LLMs: attention weights and next-token probabilities. Subtracting the largest score from every score leaves the probabilities unchanged (the factor cancels) but keeps every exponent ≤ 0, so nothing overflows.",
"Divide every score by the temperature, find the maximum, exponentiate the differences from it, divide by their sum and round. For argmax, compare indexes by their values; the built-in <code>max</code> already returns the first maximum.",
"<code>z = [x / temperature for x in xs]</code>; <code>m = max(z)</code>; <code>e = [math.exp(v - m) for v in z]</code>; <code>[round(v / sum(e), 3) for v in e]</code>. <code>max(range(len(xs)), key=xs.__getitem__)</code>.");
HZ("zg4",
"A causal mask makes each position attend only to itself and earlier positions, which is what lets a decoder be trained on all positions at once without seeing the future.",
"For row i, only the first i + 1 scores are visible. Run a stable softmax over those, then pad the row with zeros for the masked positions. Attending multiplies each weight row by the value vectors and sums per dimension.",
"<code>vis = row[:i + 1]</code>; <code>e = [exp(s - max(vis)) for s in vis]</code>; <code>[round(x / sum(e), 3) for x in e] + [0.0] * (n - i - 1)</code>. <code>attend</code>: for each row and dimension d, <code>round(sum(w * v[d] for w, v in zip(row, values)), 3)</code>.");
HZ("ml33",
"Scaled dot-product attention: each query scores every key with a dot product divided by √d, softmax turns a row of scores into weights, and the output row is the weighted sum of value rows. A causal mask sets scores for future positions to −∞ so they get weight 0.",
"Work row by row. For query i build its scores against all keys, apply the mask if causal, subtract the row maximum, exponentiate and normalise to get weights. Then each output column is the sum of weight × value in that column. Round both matrices at the end (adding 0.0 removes negative zeros).",
"<code>d = len(Q[0])</code>; for each <code>q</code>: <code>scores = [dot(q, k) / sqrt(d) for k in K]</code>; mask <code>j &gt; i</code> with <code>-inf</code>; stable softmax; <code>out = [[sum(w * v[c] for w, v in zip(row, V)) for c in cols] for row in weights]</code>.");
// ==== llm.transformer ====
HZ("xg26",
"Each transformer block has an attention half and a feed-forward half, and both are wrapped as x + sublayer(norm(x)). Layer norm keeps activations at a stable scale; the feed-forward network expands each token's vector (usually 4×), applies a nonlinearity and projects it back; the residual connection lets information and gradients skip the sublayer.",
"Layer norm divides by the square root of the variance. ReLU is the maximum of 0 and the pre-activation. The output layer multiplies its weights with the hidden activations, not the input. The residual adds the block's original input, before normalisation.",
"Blanks, in order: <code>var</code>, <code>max</code>, <code>h</code>, <code>x</code>.");
HZ("ng37",
"Self-attention treats its input as a set, so position must be injected. Sinusoidal encodings give each position a unique pattern of sines and cosines at geometrically spaced frequencies; modern LLMs use rotary embeddings (RoPE), which rotate pairs of dimensions with the same frequencies.",
"For each dimension index, compute the frequency exponent from the even index of its pair (i for even i, i − 1 for odd i), divide pos by 10000 to that power over d, and take sin for even indexes and cos for odd ones. Adding positions is element-wise addition row by row.",
"<code>for i in range(d): e = i - (i % 2); angle = pos / 10000 ** (e / d); v = sin(angle) if i % 2 == 0 else cos(angle)</code>; round and add 0.0. <code>add_positions</code>: <code>[[round(a + b, 3) + 0.0 for a, b in zip(row, pos_encoding(p, len(row)))] for p, row in enumerate(embs)]</code>.");
HZ("ml34",
"A GPT block has four d × d attention projections (query, key, value, output) and a two-layer MLP (d → d_ff → d), each with biases, plus layer norms with a scale and a shift per dimension. Embeddings add vocab × d for tokens and context × d for positions; tied weights mean the output layer reuses the token embeddings.",
"Count each part once per layer and multiply by the number of layers. Add the embeddings once and the final layer norm once. Default d_ff to 4 × d_model.",
"<code>embed = vocab*d + context*d</code>; <code>attn = 4*(d*d + d)</code>; <code>mlp = d*ff + ff + ff*d + d</code>; <code>norms = 4*d</code>; return <code>embed + n_layers*(attn + mlp + norms) + 2*d</code>.");
HZ("ml35",
"Layer norm rescales a vector to mean 0 and variance 1, keeping activations stable through many layers. A pre-norm residual block computes x + sublayer(norm(x)), so the input always has a direct path to the output.",
"Compute the mean and the population variance (divide by n), subtract the mean from each entry and divide by √(variance + eps). For the block, normalise x, pass it through the sublayer, and add the result to the original x element by element.",
"<code>mean = sum(x)/n</code>; <code>var = sum((a-mean)**2)/n</code>; <code>[round((a-mean)/sqrt(var+eps), 4) + 0.0 ...]</code>. <code>block</code>: <code>[round(a + b, 4) for a, b in zip(x, sublayer(layer_norm(x)))]</code>.");
HZ("ng38",
"Mixture-of-experts layers increase parameter count without increasing compute per token: each token is processed by only k experts. The router learns which experts suit which tokens; the outputs are mixed with softmax weights over the chosen experts. Load balancing matters, because an expert that gets every token becomes a bottleneck.",
"For each row of router scores, order expert indexes by score descending (index ascending on ties) and keep the first k. Run a stable softmax over just those k scores. The token's output is the sum over chosen experts of weight × expert(token), element by element. Load counts how often each expert index appears in the routing.",
"Helper returning unrounded <code>[(j, w)]</code>: <code>top = sorted(range(n), key=lambda j: (-row[j], j))[:k]</code>, <code>e = [exp(row[j] - row[top[0]]) for j in top]</code>, normalise. <code>route</code> rounds weights. <code>moe_output</code>: start with zeros, add <code>w * y</code> for each <code>y = experts[j](x[t])</code>. <code>load</code>: count indexes in the routes.");
