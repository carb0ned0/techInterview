// Large language models, part 2: exercises, new ladder problems and 3-level hints (fine-tuning, serving,
// agents, MCP, evals, hallucination, safety, reasoning, multimodal, diffusion, AI coding, structured output).
{
// ---------- llm.finetune ----------
P({id:"xg32",tp:"ml",c:"llm.finetune",t:"A LoRA layer (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`LoRA keeps a weight matrix W (d × k) frozen and learns a low-rank update: two small matrices A (r × k) and B (d × r). The layer computes W·x + (alpha / r)·B·(A·x). <code>lora_forward(W, A, B, x, alpha, r)</code> returns that output rounded to 3. <code>lora_param_count(d, k, r)</code> counts the trainable numbers in A and B. <code>merge(W, A, B, alpha, r)</code> folds the update into one matrix W + (alpha / r)·B·A for deployment. Fill the blanks.`,
sig:"lora_forward(W, A, B, x, alpha, r) / lora_param_count(d, k, r) / merge(W, A, B, alpha, r)",
st:R`def matvec(M, x):
    return [sum(m * v for m, v in zip(row, x)) for row in M]

def lora_forward(W, A, B, x, alpha, r):
    base = matvec(W, x)
    low = matvec(___, matvec(A, x))
    s = alpha / ___
    return [round(b + s * l, 3) for b, l in zip(base, low)]

def lora_param_count(d, k, r):
    return r * (d + ___)

def merge(W, A, B, alpha, r):
    s = alpha / r
    return [[W[i][j] + s * sum(B[i][t] * A[t][___] for t in range(r)) for j in range(len(W[0]))] for i in range(len(W))]`,
setup:R`W = [[1, 0], [0, 1]]
A = [[1, 2]]
B = [[0.5], [0]]`,
T:[["lora_forward(W, A, B, [1, 1], 2, 1)","[4.0, 1.0]"],["lora_forward(W, A, [[0], [0]], [3, 4], 8, 1)","[3.0, 4.0]"],["lora_param_count(4096, 4096, 8)","65536"],["merge(W, A, B, 2, 1)","[[2.0, 2.0], [0, 1]]"],["lora_forward(merge(W, A, B, 2, 1), [[0, 0]], [[0], [0]], [1, 1], 2, 1) == lora_forward(W, A, B, [1, 1], 2, 1)","True"]],
h:["The low-rank path is B times (A times x).","Scale by alpha over the rank.","A and B together hold r·(d + k) numbers; merging multiplies B[i][t] by A[t][j]."],
hz:["LoRA fine-tunes by learning a small update ΔW = B·A of rank r instead of changing the full matrix. Only A and B train, so the trainable parameters drop from d·k to r·(d + k), often under 1%. After training the update can be merged into W, so inference costs nothing extra.","The adapter path first projects x down to r numbers with A, then back up to d numbers with B, scaled by alpha / r. B has d × r entries and A has r × k. When merging, entry (i, j) of B·A sums B[i][t]·A[t][j] over t.","Blanks, in order: <code>B</code>, <code>r</code>, <code>k</code>, <code>j</code>."],
sol:R`def matvec(M, x):
    return [sum(m * v for m, v in zip(row, x)) for row in M]

def lora_forward(W, A, B, x, alpha, r):
    base = matvec(W, x)
    low = matvec(B, matvec(A, x))
    s = alpha / r
    return [round(b + s * l, 3) for b, l in zip(base, low)]

def lora_param_count(d, k, r):
    return r * (d + k)

def merge(W, A, B, alpha, r):
    s = alpha / r
    return [[W[i][j] + s * sum(B[i][t] * A[t][j] for t in range(r)) for j in range(len(W[0]))] for i in range(len(W))]`,
why:`For a 4096 × 4096 matrix, rank 8 trains 65,536 numbers instead of 16.8 million. B starts at zero in real LoRA, so the fine-tuned model begins exactly equal to the base model, and different adapters can be swapped on one shared base.`,
w:["Fine-tune every weight of the model.","Freeze W; output W·x + (alpha/r)·B·(A·x); merge B·A into W afterwards.",["low = B·(A·x)","scale alpha / r","params r·(d + k)","merge with B[i][t]·A[t][j]"],"Multiplying A and B in the wrong order, which gives the wrong shapes."]});

P({id:"ng47",tp:"ml",c:"llm.finetune",t:"Prepare chat fine-tuning data as JSONL",d:"E",pr:1,
p:`Fine-tuning APIs take one JSON object per line, each with a list of messages. Write <code>to_jsonl(pairs, system=None)</code>: for each <code>(user, assistant)</code> pair produce the line <code>json.dumps({"messages": [...]})</code>, with a system message first if <code>system</code> is given, then the user and the assistant messages (each a dict with "role" then "content"). Strip whitespace from contents and skip pairs where either side is empty after stripping. Write <code>dedupe(lines)</code> removing exact duplicate lines while keeping the first occurrence and the original order.`,
sig:"to_jsonl(pairs, system=None) / dedupe(lines)",st:R`def to_jsonl(pairs, system=None):
    pass

def dedupe(lines):
    pass`,
cons:["Up to 10⁶ pairs"],
T:[["to_jsonl([('Hi', 'Hello!')])","['{\"messages\": [{\"role\": \"user\", \"content\": \"Hi\"}, {\"role\": \"assistant\", \"content\": \"Hello!\"}]}']"],["to_jsonl([(' Hi ', 'Hello')], system='Be brief.')[0].count('role')","3"],["len(to_jsonl([('a', ''), ('', 'b'), ('c', 'd')]))","1"],["dedupe(['x', 'y', 'x', 'z', 'y'])","['x', 'y', 'z']"],["dedupe(to_jsonl([('a', 'b'), ('a', 'b'), ('a', 'c')]))","['{\"messages\": [{\"role\": \"user\", \"content\": \"a\"}, {\"role\": \"assistant\", \"content\": \"b\"}]}', '{\"messages\": [{\"role\": \"user\", \"content\": \"a\"}, {\"role\": \"assistant\", \"content\": \"c\"}]}']"]],
h:["Build the message list, then json.dumps; a set of seen lines removes duplicates."],
hz:["Fine-tuning quality depends on clean, consistent data far more than on volume. The usual format is JSON Lines: one conversation per line, as a list of role/content messages in the same shape the model will see at inference time. Duplicates waste training and over-weight some examples.","For each pair, strip both sides and skip it if either is empty. Start the message list with the system message when there is one, append user and assistant messages, and serialise the whole object. For dedupe, walk through the lines keeping a set of the ones already seen.","<code>msgs = [{'role': 'system', 'content': system}] if system else []</code>; append the two dicts; <code>out.append(json.dumps({'messages': msgs}))</code>. Dedupe: <code>if line not in seen: seen.add(line); out.append(line)</code>."],
sol:R`import json

def to_jsonl(pairs, system=None):
    out = []
    for user, assistant in pairs:
        u, a = user.strip(), assistant.strip()
        if not u or not a:
            continue
        msgs = [{"role": "system", "content": system}] if system else []
        msgs.append({"role": "user", "content": u})
        msgs.append({"role": "assistant", "content": a})
        out.append(json.dumps({"messages": msgs}))
    return out

def dedupe(lines):
    seen, out = set(), []
    for line in lines:
        if line not in seen:
            seen.add(line)
            out.append(line)
    return out`,
why:`A few hundred clean, representative examples in exactly the inference-time format often beat thousands of noisy ones. Keep a held-out set in the same format so you can measure whether fine-tuning actually helped.`,
w:["Dump raw text files into the fine-tuning job.","Convert each pair to a messages object, one JSON line each, skipping empty pairs and removing duplicates.",["strip and skip empty","optional system message first","json.dumps per conversation","dedupe with a seen set, keeping order"],"Using set(lines), which loses the original order."]});

P({id:"ng48",tp:"ml",c:"llm.finetune",t:"Train a rank-1 LoRA adapter",d:"H",pr:2,
p:`Train a LoRA adapter by gradient descent on a tiny linear layer. W (d × k) is frozen; the adapter is B (d × r) and A (r × k), and the output is y = (W + s·B·A)·x with s = alpha / r. Start from B = all zeros (so training starts from the base model) and the given A0. The loss is the mean over samples of the summed squared error ‖y − t‖². Each epoch, compute the full-batch gradients from the current B and A, then update both: ∂L/∂B[i][j] = (2/n)·Σ s·e_i·(A·x)_j and ∂L/∂A[j][l] = (2/n)·Σ s·(Bᵀ·e)_j·x_l, where e = y − t. Write <code>lora_loss(W, B, A, s, data)</code> rounded to 4, and <code>train_lora(W, A0, data, s, lr, epochs)</code> returning <code>(B, A, loss)</code> with matrices rounded to 3 and the final loss rounded to 4.`,
sig:"lora_loss(W, B, A, s, data) / train_lora(W, A0, data, s, lr, epochs)",st:R`def lora_loss(W, B, A, s, data):
    pass

def train_lora(W, A0, data, s, lr, epochs):
    pass`,
cons:["d, k ≤ 64","r ≤ 16","epochs ≤ 5,000"],
setup:R`W = [[1.0, 0.0], [0.0, 1.0]]
A0 = [[0.5, 0.5]]
TARGET = [[1.0, 0.5], [0.0, 1.0]]
XS = [[1, 0], [0, 1], [1, 1], [2, -1]]
DATA = [(x, [sum(t * v for t, v in zip(row, x)) for row in TARGET]) for x in XS]`,
T:[["train_lora(W, A0, DATA, 1.0, 0.1, 0)","([[0.0], [0.0]], [[0.5, 0.5]], 0.1875)"],["train_lora(W, A0, DATA, 1.0, 0.1, 1)[0]","[[0.025], [0.0]]"],["train_lora(W, A0, DATA, 1.0, 0.1, 1)[1] == A0","True"],["train_lora(W, A0, DATA, 1.0, 0.1, 300)[2] < 0.001","True"],["train_lora(W, A0, DATA, 1.0, 0.1, 300)[2] < train_lora(W, A0, DATA, 1.0, 0.1, 20)[2]","True"]],
h:["Compute e = y − t and z = A·x per sample; B's gradient uses e and z, A's uses Bᵀ·e and x."],
hz:["LoRA training is ordinary gradient descent, but only on the small matrices A and B; W never changes. Because B starts at zero, ΔW = B·A is zero at the start, and in the first step only B receives a gradient (A's gradient goes through B). The adapter learns the low-rank correction the task needs; here the target differs from W by a rank-1 matrix.","For each sample compute z = A·x (r numbers), the output y = W·x + s·B·z, and the error e = y − t. Accumulate B's gradient from s·e_i·z_j and A's from s·(Bᵀe)_j·x_l, both times 2/n. Compute both gradients with the current values before updating either. The loss is the mean squared error summed over outputs.","Helpers <code>matvec</code>. In each epoch: <code>gB</code> (d × r) and <code>gA</code> (r × k) zeros; for each <code>(x, t)</code>: <code>z = matvec(A, x)</code>, <code>y = [wx + s*bz]</code>, <code>e</code>, <code>bte = [sum(B[i][j]*e[i]) for j]</code>; add to gradients; then <code>B -= lr*gB</code>, <code>A -= lr*gA</code>. Return rounded copies and <code>lora_loss</code>."],
sol:R`def _mv(M, x):
    return [sum(m * v for m, v in zip(row, x)) for row in M]

def _out(W, B, A, s, x):
    z = _mv(A, x)
    return [wx + s * bz for wx, bz in zip(_mv(W, x), _mv(B, z))], z

def lora_loss(W, B, A, s, data):
    total = 0.0
    for x, t in data:
        y, _ = _out(W, B, A, s, x)
        total += sum((a - b) ** 2 for a, b in zip(y, t))
    return round(total / len(data), 4)

def train_lora(W, A0, data, s, lr, epochs):
    d, r, k = len(W), len(A0), len(A0[0])
    B = [[0.0] * r for _ in range(d)]
    A = [row[:] for row in A0]
    n = len(data)
    for _ in range(epochs):
        gB = [[0.0] * r for _ in range(d)]
        gA = [[0.0] * k for _ in range(r)]
        for x, t in data:
            y, z = _out(W, B, A, s, x)
            e = [a - b for a, b in zip(y, t)]
            bte = [sum(B[i][j] * e[i] for i in range(d)) for j in range(r)]
            for i in range(d):
                for j in range(r):
                    gB[i][j] += 2 / n * s * e[i] * z[j]
            for j in range(r):
                for l in range(k):
                    gA[j][l] += 2 / n * s * bte[j] * x[l]
        B = [[B[i][j] - lr * gB[i][j] for j in range(r)] for i in range(d)]
        A = [[A[j][l] - lr * gA[j][l] for l in range(k)] for j in range(r)]
    rd = lambda M: [[round(v, 3) + 0.0 for v in row] for row in M]
    return rd(B), rd(A), lora_loss(W, B, A, s, data)`,
why:`The first step changes only B, exactly as in real LoRA where A is random and B is zero. A rank-1 adapter can learn this task perfectly because the needed change to W is rank 1; real fine-tuning updates are similarly close to low rank, which is why LoRA works with ranks of 8–64.`,
w:["Update W directly.","Freeze W; compute errors through W + s·B·A and update only B and A with full-batch gradients.",["B starts at zeros, A at A0","z = A·x, y = W·x + s·B·z, e = y − t","gB from e·z, gA from (Bᵀe)·x, both × 2s/n","update both after computing both gradients"],"Updating B before computing A's gradient, so A's gradient uses the new B."]});

PX("ml42",{cons:["d, k ≤ 10⁵","1 ≤ r ≤ min(d, k)"],hz:[
"LoRA replaces training a full d × k matrix with training B (d × r) and A (r × k); the update B·A is scaled by alpha / r. For typical ranks this is well under 1% of the parameters, and after training the update can be merged into W.",
"The full matrix has d·k entries and the adapter r·d + r·k. The percentage divides the two. Merging adds the scaled product B·A to W entry by entry; entry (i, j) of the product sums B[i][t]·A[t][j] over t.",
"<code>full, lora = d * k, r * (d + k)</code>; <code>round(100 * lora / full, 2)</code>. <code>merged</code>: <code>s = alpha / r</code>; nested comprehension over i and j of <code>round(W[i][j] + s * sum(B[i][t] * A[t][j] for t in range(len(A))), 3) + 0.0</code>."]});
PX("zg9",{cons:["Up to 10⁵ examples","messages up to 100 per example"],hz:[
"Fine-tuning data must look exactly like the conversations the model will see: valid roles, a system message only at the start, user and assistant turns alternating, and an assistant turn at the end (the part the model learns to produce). Validating before uploading avoids failed jobs and silent quality problems.",
"For each example return the first problem found, checking in the order given: empty list, then per message the role, system position and empty content, then alternation of the remaining turns (after an optional system message) starting with user, then the final role. Collect valid indexes and a dict of errors.",
"Helper <code>problem(msgs)</code> returning a string or None: per-message loop, then <code>turns = msgs[1:] if msgs[0]['role'] == 'system' else msgs</code>, check <code>turns[i]['role'] == ('user' if i % 2 == 0 else 'assistant')</code>, then the last turn. <code>validate</code> loops and splits into the two outputs."]});

// ---------- llm.inference ----------
P({id:"xg33",tp:"ml",c:"llm.inference",t:"Why the KV cache matters (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>tokens_processed(prompt_len, new_tokens, use_cache)</code> counts how many token positions the model must run through its layers to generate <code>new_tokens</code> tokens. Without a cache, generating each new token reprocesses the whole sequence so far: prompt_len, then prompt_len + 1, and so on (one pass per new token). With a KV cache, the prompt is processed once (prefill, which also yields the first new token) and every later token needs just one position. <code>latency(ttft, new_tokens, tokens_per_sec)</code>: the first token arrives after <code>ttft</code> seconds and each further token takes 1 / tokens_per_sec; round to 3. There are two bugs.`,
sig:"tokens_processed(prompt_len, new_tokens, use_cache) / latency(ttft, new_tokens, tokens_per_sec)",
st:R`def tokens_processed(prompt_len, new_tokens, use_cache):
    if use_cache:
        return prompt_len + (new_tokens - 1)
    return sum(prompt_len + i for i in range(1, new_tokens))

def latency(ttft, new_tokens, tokens_per_sec):
    return round(ttft + new_tokens / tokens_per_sec, 3)`,
T:[["tokens_processed(100, 3, False)","303"],["tokens_processed(100, 3, True)","102"],["tokens_processed(1000, 500, False) // tokens_processed(1000, 500, True)","416"],["latency(0.5, 101, 50)","2.5"],["latency(0.2, 1, 40)","0.2"]],
h:["The first uncached pass processes exactly the prompt.","The first token is already counted in the time to first token."],
hz:["Generation has two phases: prefill processes the whole prompt in parallel and produces the first token (this sets the time to first token), and decode produces one token per step. The KV cache stores each layer's keys and values so decode steps only process the newest token instead of the whole sequence again.","Without the cache the passes cover prompt_len + 0, + 1, …, + (new_tokens − 1) positions, so the range must start at 0. For latency, only the tokens after the first one add decode time.","Change <code>range(1, new_tokens)</code> to <code>range(new_tokens)</code>, and <code>new_tokens / tokens_per_sec</code> to <code>(new_tokens - 1) / tokens_per_sec</code>."],
sol:R`def tokens_processed(prompt_len, new_tokens, use_cache):
    if use_cache:
        return prompt_len + (new_tokens - 1)
    return sum(prompt_len + i for i in range(new_tokens))

def latency(ttft, new_tokens, tokens_per_sec):
    return round(ttft + (new_tokens - 1) / tokens_per_sec, 3)`,
why:`For a 1,000-token prompt and a 500-token answer, the cache cuts the work by more than 400×. The cost is memory: the cache grows with sequence length and batch size, which is what PagedAttention and grouped-query attention manage.`,
w:["Recompute the whole sequence for every new token.","Uncached: sum of growing sequence lengths; cached: prompt once plus one per later token. Latency: TTFT plus decode time for the remaining tokens.",["range(new_tokens) starts at 0","cached = prompt + new − 1","latency counts new − 1 decode steps","round to 3"],"Counting the first token twice in the latency."]});

P({id:"ng49",tp:"ml",c:"llm.inference",t:"Serving metrics from request logs",d:"E",pr:1,
p:`Each request log is <code>(ttft, total_seconds, output_tokens)</code>. Write <code>serving_stats(requests)</code> returning a dict with "p50_ttft": the median time to first token (average of the two middle values for an even count) and "tok_per_s": the mean decode speed over requests, where a request's speed is (output_tokens − 1) / (total_seconds − ttft). Skip requests with one output token when computing speed (they have no decode phase). Round both to 2; use <code>None</code> for tok_per_s if no request qualifies.`,
sig:"serving_stats(requests)",st:R`def serving_stats(requests):
    pass`,
cons:["1 ≤ len(requests) ≤ 10⁶","total_seconds > ttft when output_tokens > 1"],
T:[["serving_stats([(0.2, 2.2, 101), (0.4, 1.4, 51), (0.3, 0.3, 1)])","{'p50_ttft': 0.3, 'tok_per_s': 50.0}"],["serving_stats([(0.1, 1.1, 21), (0.5, 2.5, 41)])","{'p50_ttft': 0.3, 'tok_per_s': 20.0}"],["serving_stats([(1.0, 1.0, 1)])","{'p50_ttft': 1.0, 'tok_per_s': None}"]],
h:["Sort the TTFTs for the median."],
hz:["Users feel two latencies: time to first token (TTFT, dominated by queueing and prompt prefill) and decode speed (tokens per second while streaming, limited by memory bandwidth). Medians and percentiles describe latency better than means because a few slow requests skew the mean.","Sort the TTFT values and take the middle one, or the mean of the two middle ones. For decode speed, exclude one-token responses, compute each remaining request's tokens after the first divided by the time after the first token, and average.","<code>t = sorted(r[0] for r in requests)</code>; <code>mid = len(t) // 2</code>; median = <code>t[mid]</code> or <code>(t[mid - 1] + t[mid]) / 2</code>. <code>speeds = [(n - 1) / (tot - f) for f, tot, n in requests if n &gt; 1]</code>."],
sol:R`def serving_stats(requests):
    t = sorted(r[0] for r in requests)
    mid = len(t) // 2
    med = t[mid] if len(t) % 2 else (t[mid - 1] + t[mid]) / 2
    speeds = [(n - 1) / (tot - f) for f, tot, n in requests if n > 1]
    tps = round(sum(speeds) / len(speeds), 2) if speeds else None
    return {"p50_ttft": round(med, 2), "tok_per_s": tps}`,
why:`Prompt caching and shorter prompts improve TTFT; quantisation, speculative decoding and smaller models improve tokens per second; batching improves throughput (and cost) at some expense to both. Measuring them separately tells you which lever to pull.`,
w:["Report one average 'response time'.","Median TTFT plus mean per-request decode speed, excluding one-token answers.",["sort TTFTs; handle even counts","speed = (tokens − 1) / (total − ttft)","skip single-token requests","round; None if no speeds"],"Dividing all output tokens by the total time, which mixes queueing and prefill into decode speed."]});

P({id:"ng50",tp:"ml",c:"llm.inference",t:"Static vs continuous batching",d:"H",pr:2,
p:`Simulate a server that can run <code>capacity</code> sequences at once, where every running sequence produces one token per step. Requests are <code>(arrival_step, n_tokens)</code>, in index order. Write <code>simulate(reqs, capacity, mode)</code> returning each request's finish step (the step count after its last token: a request that starts at step s and needs n tokens finishes at s + n). Waiting requests are admitted in order of arrival, then index; a request can be admitted at step t if its arrival ≤ t. <b>"continuous"</b>: at the start of every step, admit waiting requests into free slots; a slot frees as soon as its request finishes. <b>"static"</b>: when no batch is running, admit up to capacity arrived requests as one batch starting at that step; no request may join until every request in the batch has finished. If nothing can be admitted, time moves on one step. Write <code>avg_latency(reqs, finish)</code>: the mean of finish − arrival, rounded to 2.`,
sig:"simulate(reqs, capacity, mode) / avg_latency(reqs, finish)",st:R`def simulate(reqs, capacity, mode):
    pass

def avg_latency(reqs, finish):
    pass`,
cons:["Up to 10⁴ requests","1 ≤ n_tokens ≤ 10⁴","1 ≤ capacity ≤ 512"],
setup:R`REQS = [(0, 10), (0, 2), (0, 2), (1, 3), (5, 1)]`,
T:[["simulate(REQS, 2, 'continuous')","[10, 2, 4, 7, 8]"],["simulate(REQS, 2, 'static')","[10, 2, 12, 13, 14]"],["avg_latency(REQS, simulate(REQS, 2, 'continuous')) < avg_latency(REQS, simulate(REQS, 2, 'static'))","True"],["simulate([(3, 2)], 4, 'continuous')","[5]"],["simulate([(0, 1), (0, 1), (0, 1)], 1, 'static')","[1, 2, 3]"]],
h:["Loop over steps; track for each running request its finish step; static waits until the batch's last finish."],
hz:["LLM requests have very different output lengths. With static batching, a batch holds its slots until its longest request finishes, so short requests that arrive later wait behind it. Continuous (in-flight) batching, as in vLLM, refills a slot at every step as soon as a sequence finishes, which raises GPU utilisation and cuts queueing delay.","Keep a queue of request indexes sorted by (arrival, index), a list of running requests with their finish steps, and the current step t. Continuous: at each step remove finished requests (finish ≤ t), admit arrived requests while there are free slots (each gets finish t + n), then advance t. Static: when the running batch is empty or all finished, admit up to capacity arrived requests together; the batch ends at the largest finish; otherwise jump t to the batch end. Stop when every request has a finish step.","<code>order = sorted(range(n), key=lambda i: (reqs[i][0], i))</code>; <code>finish = [None] * n</code>; <code>t = 0</code>. Continuous loop: <code>running = [i for i in running if finish[i] &gt; t]</code>; while slots free and the next queued request has arrived: pop it, <code>finish[i] = t + reqs[i][1]</code>; <code>t += 1</code>. Static loop: admit a batch at t if any have arrived and set <code>t = max(finish of batch)</code>, else <code>t += 1</code>."],
sol:R`def simulate(reqs, capacity, mode):
    n = len(reqs)
    queue = sorted(range(n), key=lambda i: (reqs[i][0], i))
    finish = [None] * n
    t = 0
    if mode == "continuous":
        running = []
        while queue or running:
            running = [i for i in running if finish[i] > t]
            while queue and len(running) < capacity and reqs[queue[0]][0] <= t:
                i = queue.pop(0)
                finish[i] = t + reqs[i][1]
                running.append(i)
            t += 1
            running = [i for i in running if finish[i] > t]
            if not running and not queue:
                break
        return finish
    while queue:
        batch = []
        while queue and len(batch) < capacity and reqs[queue[0]][0] <= t:
            batch.append(queue.pop(0))
        if not batch:
            t += 1
            continue
        for i in batch:
            finish[i] = t + reqs[i][1]
        t = max(finish[i] for i in batch)
    return finish

def avg_latency(reqs, finish):
    return round(sum(f - r[0] for f, r in zip(finish, reqs)) / len(reqs), 2)`,
why:`With static batching the two short requests in the first batch finish quickly but their slots sit idle until the 10-token request ends, so later requests wait. Continuous batching is one of the main reasons modern serving engines get several times the throughput of naive batching.`,
w:["Process requests one at a time.","Simulate steps: continuous refills free slots every step; static admits a new batch only when the whole previous batch is done.",["queue sorted by (arrival, index)","finish = start + n_tokens","continuous: drop finished, fill free slots, t += 1","static: batch ends at its max finish"],"Letting static batches admit newcomers into finished slots, which makes it continuous batching."]});

PX("ml43",{cons:["layers ≤ 200","seq_len ≤ 10⁶","batch ≤ 10⁴"],hz:[
"During generation every layer stores a key and a value vector per KV head for every token, for every sequence in the batch. This KV cache, not the weights, often limits how many requests fit on a GPU. Grouped-query attention reduces it by using fewer KV heads.",
"Multiply the factor 2 (keys and values) by layers, KV heads, head dimension, sequence length, batch size and bytes per value, and convert to GB. The number of sequences that fit is the free memory after the weights divided by the cache per sequence, rounded down.",
"<code>round(2 * layers * kv_heads * head_dim * seq_len * batch * bytes_per_value / 1e9, 2)</code>; <code>math.floor((gpu_gb - weights_gb) / per_seq_gb)</code>."]});
PX("ml44",{cons:["len(target) == len(draft) + 1","draft up to 64 tokens"],hz:[
"Speculative decoding uses a small, fast model to guess several tokens, then the big model checks all of them in one forward pass. Matching tokens are accepted for free; at the first mismatch the big model's own token is used. Output is identical to running the big model alone, just faster.",
"Walk along the draft while each token equals the big model's prediction at that position. Accept that prefix, then append the big model's token at the stopping position: either its correction at the mismatch or, if everything matched, its next token.",
"<code>i = 0</code>; <code>while i &lt; len(draft) and draft[i] == target[i]: i += 1</code>; <code>return draft[:i] + [target[i]]</code>."]});

// ---------- llm.agents ----------
P({id:"xg34",tp:"ml",c:"llm.agents",t:"Run tool calls in an agent loop (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`An agent loop with scripted model replies. Each step is either <code>{"type": "tool_use", "name": ..., "input": {...}}</code> or <code>{"type": "final", "text": ...}</code>. <code>execute(call, tools)</code> runs the named tool with the input as keyword arguments and returns <code>{"result": value}</code>, <code>{"error": "unknown tool: NAME"}</code> or <code>{"error": message}</code> if the tool raises. <code>run(steps, tools, max_steps)</code> processes at most <code>max_steps</code> steps: on a final step it returns <code>(text, log)</code>; on a tool call it appends <code>(name, outcome)</code> to the log and continues. If no final step is reached it returns <code>("stopped", log)</code>. Fill the blanks.`,
sig:"execute(call, tools) / run(steps, tools, max_steps)",
st:R`def execute(call, tools):
    fn = tools.get(call["name"])
    if fn is ___:
        return {"error": "unknown tool: " + call["name"]}
    try:
        return {"result": fn(___call["input"])}
    except Exception as e:
        return {"error": str(e)}

def run(steps, tools, max_steps):
    log = []
    for step in steps[:max_steps]:
        if step["type"] == ___:
            return step["text"], log
        log.append((step["name"], execute(step, tools)))
    return ___, log`,
setup:R`TOOLS = {"add": lambda a, b: a + b, "div": lambda a, b: a / b}
def call(name, **kw):
    return {"type": "tool_use", "name": name, "input": kw}
FIN = {"type": "final", "text": "done"}`,
T:[["execute(call('add', a=2, b=3), TOOLS)","{'result': 5}"],["execute(call('div', a=1, b=0), TOOLS)","{'error': 'division by zero'}"],["execute(call('fly'), TOOLS)","{'error': 'unknown tool: fly'}"],["run([call('add', a=1, b=1), FIN], TOOLS, 5)","('done', [('add', {'result': 2})])"],["run([call('add', a=1, b=1)] * 4, TOOLS, 2)","('stopped', [('add', {'result': 2}), ('add', {'result': 2})])"]],
h:["dict.get returns None for a missing key.","Unpack the input dict as keyword arguments.","Compare with 'final'; the fallback answer is 'stopped'."],
hz:["Tool use works by the model emitting a structured request (tool name plus JSON arguments); the application runs the tool and feeds the result back. The application, not the model, is responsible for unknown tools, errors and a step budget, so a confused model can't loop forever or crash the app.","A missing tool comes back from get as None. The tool's arguments are a dict, so call it with double-star unpacking. The loop returns as soon as it sees a final step; if the budget runs out first, it returns the 'stopped' marker with the log.","Blanks, in order: <code>None</code>, <code>**</code>, <code>\"final\"</code>, <code>\"stopped\"</code>."],
sol:R`def execute(call, tools):
    fn = tools.get(call["name"])
    if fn is None:
        return {"error": "unknown tool: " + call["name"]}
    try:
        return {"result": fn(**call["input"])}
    except Exception as e:
        return {"error": str(e)}

def run(steps, tools, max_steps):
    log = []
    for step in steps[:max_steps]:
        if step["type"] == "final":
            return step["text"], log
        log.append((step["name"], execute(step, tools)))
    return "stopped", log`,
why:`Returning errors to the model as results (instead of crashing) lets it recover: retry with different arguments or choose another tool. The step budget is a basic guardrail every agent needs, along with time and cost limits.`,
w:["Let the model call tools with no limit and crash on the first error.","Dispatch each call to a registered function, turn failures into error results, and stop at a final answer or the step budget.",["fn is None → unknown tool","fn(**input)","return on 'final'","'stopped' after max_steps"],"Raising on tool errors, which ends the conversation instead of letting the model recover."]});

P({id:"ng51",tp:"ml",c:"llm.agents",t:"Write a tool definition",d:"E",pr:1,
p:`Models choose tools from definitions: a name, a description and a JSON Schema for the input. Write <code>tool_spec(name, description, params)</code> where <code>params</code> is a list of <code>(param_name, json_type, description, required)</code> tuples. Return <code>{"name": name, "description": description, "input_schema": {"type": "object", "properties": {...}, "required": [...]}}</code>, where each property is <code>{"type": json_type, "description": ...}</code> and "required" lists the required parameter names in the given order. Raise <code>ValueError</code> if the name isn't made of lowercase letters, digits and underscores, or a type isn't one of string, integer, number, boolean, array, object.`,
sig:"tool_spec(name, description, params)",st:R`def tool_spec(name, description, params):
    pass`,
cons:["Up to 50 parameters"],
setup:R`def bad(name, typ):
    try:
        tool_spec(name, "x", [("p", typ, "d", True)])
        return "ok"
    except ValueError:
        return "ValueError"`,
T:[["tool_spec('get_weather', 'Current weather for a city.', [('city', 'string', 'City name', True), ('unit', 'string', 'C or F', False)])['input_schema']['required']","['city']"],["tool_spec('get_weather', 'w', [('city', 'string', 'City name', True)])['input_schema']['properties']","{'city': {'type': 'string', 'description': 'City name'}}"],["tool_spec('ping', 'Check the server.', [])","{'name': 'ping', 'description': 'Check the server.', 'input_schema': {'type': 'object', 'properties': {}, 'required': []}}"],["bad('Get Weather', 'string')","'ValueError'"],["bad('ok_name', 'text')","'ValueError'"],["bad('ok_name2', 'integer')","'ok'"]],
h:["Check the name with a regular expression, then build the nested dicts."],
hz:["A tool definition is what the model reads to decide when and how to call a tool, so the description is effectively a prompt. The input schema lets the API validate arguments. Clear names, descriptions that say when to use the tool, and precise types reduce wrong calls.","Validate the name against the allowed pattern and every type against the allowed set. Build the properties dict from the parameter tuples, collect required names in order, and nest everything as specified.","<code>if not re.fullmatch(r'[a-z0-9_]+', name): raise ValueError</code>; <code>props = {p: {'type': t, 'description': d} for p, t, d, _ in params}</code>; <code>req = [p for p, _, _, r in params if r]</code>; return the dict."],
sol:R`import re

TYPES = {"string", "integer", "number", "boolean", "array", "object"}

def tool_spec(name, description, params):
    if not re.fullmatch(r"[a-z0-9_]+", name):
        raise ValueError("bad tool name: " + name)
    for p, t, d, r in params:
        if t not in TYPES:
            raise ValueError("bad type: " + t)
    props = {p: {"type": t, "description": d} for p, t, d, _ in params}
    req = [p for p, _, _, r in params if r]
    return {"name": name, "description": description,
            "input_schema": {"type": "object", "properties": props, "required": req}}`,
why:`Most tool-use failures trace back to vague descriptions or overlapping tools. Good definitions say what the tool does, when to use it and what each argument means, with formats and examples.`,
w:["Give tools one-word descriptions and untyped arguments.","Validate the name and types, then build the name/description/input_schema structure.",["regex check on the name","types from the JSON Schema set","properties with type and description","required names in order"],"Listing optional parameters as required, so the model invents values for them."]});

P({id:"ng52",tp:"ml",c:"llm.agents",t:"Plan parallel subtasks for an orchestrator",d:"H",pr:2,
p:`In the orchestrator–workers pattern, a planner splits a job into subtasks with dependencies and runs independent ones in parallel. <code>tasks</code> maps each task to a list of tasks it depends on. Write <code>waves(tasks)</code>: a list of waves, where each wave is the sorted list of tasks whose dependencies are all in earlier waves. Raise <code>ValueError("unknown dependency: X")</code> for a dependency that isn't a task (report the alphabetically first one), and <code>ValueError("cycle")</code> if some tasks can never run. Write <code>makespan(tasks, durations)</code>: the minimum total time with unlimited parallel workers, where a task can start once all its dependencies have finished.`,
sig:"waves(tasks) / makespan(tasks, durations)",st:R`def waves(tasks):
    pass

def makespan(tasks, durations):
    pass`,
cons:["Up to 10⁴ tasks","durations ≥ 0"],
setup:R`JOB = {"search_web": [], "read_docs": [], "summarise": ["search_web", "read_docs"], "draft": ["summarise"], "fact_check": ["summarise"], "final": ["draft", "fact_check"]}
DUR = {"search_web": 3, "read_docs": 5, "summarise": 2, "draft": 4, "fact_check": 1, "final": 1}
def err(tasks):
    try:
        waves(tasks)
        return "ok"
    except ValueError as e:
        return str(e)`,
T:[["waves(JOB)","[['read_docs', 'search_web'], ['summarise'], ['draft', 'fact_check'], ['final']]"],["makespan(JOB, DUR)","12"],["err({'a': ['b'], 'b': ['a'], 'c': []})","'cycle'"],["err({'a': ['zz', 'yy']})","'unknown dependency: yy'"],["waves({})","[]"],["makespan({'x': []}, {'x': 7})","7"]],
h:["Repeatedly take every task whose dependencies are all done; finish times follow the waves."],
hz:["Planning parallel work is a topological sort by layers: each wave contains tasks that only depend on earlier waves. If at some point no remaining task is ready, the dependencies contain a cycle. The fastest possible completion time is the longest (critical) path through the dependency graph.","First check every dependency names a real task. Then keep a set of finished tasks; each round, the ready tasks are the unfinished ones whose dependency set is a subset of the finished set; sort them into a wave; stop with an error if none are ready. For the makespan, process tasks wave by wave: a task's finish time is its duration plus the latest finish among its dependencies.","Unknown: <code>missing = sorted(d for ds in tasks.values() for d in ds if d not in tasks)</code>. Loop: <code>ready = sorted(t for t in tasks if t not in done and set(tasks[t]) &lt;= done)</code>; raise 'cycle' if empty. Makespan: <code>fin[t] = durations[t] + max((fin[d] for d in tasks[t]), default=0)</code> over the waves; return <code>max(fin.values(), default=0)</code>."],
sol:R`def waves(tasks):
    missing = sorted(d for ds in tasks.values() for d in ds if d not in tasks)
    if missing:
        raise ValueError("unknown dependency: " + missing[0])
    done, out = set(), []
    while len(done) < len(tasks):
        ready = sorted(t for t in tasks if t not in done and set(tasks[t]) <= done)
        if not ready:
            raise ValueError("cycle")
        out.append(ready)
        done |= set(ready)
    return out

def makespan(tasks, durations):
    fin = {}
    for wave in waves(tasks):
        for t in wave:
            fin[t] = durations[t] + max((fin[d] for d in tasks[t]), default=0)
    return max(fin.values(), default=0)`,
why:`Running search and document reading in parallel saves 3 time units here, and the critical path (read_docs → summarise → draft → final = 12) shows where speeding up actually helps. Agent frameworks that parallelise subtasks use exactly this kind of dependency analysis.`,
w:["Run every subtask one after another.","Layered topological sort for waves; longest path for the makespan.",["check unknown dependencies first","ready = deps ⊆ done; empty → cycle","sorted waves","finish = duration + max finish of deps"],"Treating 'no ready tasks' as done, which silently drops tasks in a cycle."]});

PX("ml45",{cons:["Up to 100 scripted steps","max_steps ≥ 0"],hz:[
"An agent loop alternates between the model and tools: the model either answers or requests a tool call, the application executes it and records the result, and the loop repeats. The application enforces the safety rails: unknown tools, exceptions and a cap on the number of tool calls.",
"Walk through the scripted replies. A final reply returns immediately with the log. Before running a tool call, stop if the budget is used up. Otherwise count the call, log an error for unknown tools, run known tools and log the result, or the exception message as an error. If the replies run out, return the stopped marker.",
"<code>for step in model_steps</code>: <code>if 'final' in step: return step['final'], log</code>; <code>if calls &gt;= max_steps: break</code>; <code>calls += 1</code>; unknown → <code>log.append((name, 'error: unknown tool'))</code>; else <code>try: log.append((name, tools[name](**step['args'])))</code> / <code>except Exception as e: log.append((name, f'error: {e}'))</code>."]});
PX("zg10",{cons:["Transcripts up to 10⁴ characters"],hz:[
"ReAct agents write their reasoning and actions as text: Thought, Action, Action Input, and finally Final Answer. The application must parse this reliably and handle malformed output, since models sometimes forget a field or write invalid JSON. Native tool calling avoids this parsing, but the idea is the same.",
"Check for a Final Answer line first and return its text (it may continue over several lines). Otherwise find the first Action line; if there is none, report 'no action'. Then parse the Action Input as JSON (an empty dict if missing), reporting 'bad json' if it fails.",
"<code>re.search(r'^Final Answer:\\s*(.*)$', text, re.M | re.S)</code>; <code>re.search(r'^Action:\\s*(\\S+)\\s*$', text, re.M)</code>; <code>json.loads(inp.group(1))</code> inside try/except <code>json.JSONDecodeError</code>."]});

// ---------- llm.mcp ----------
P({id:"xg35",tp:"ml",c:"llm.mcp",t:"Answer JSON-RPC messages (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`MCP servers exchange JSON-RPC 2.0 messages, one JSON object per line over stdio. <code>response(rid, result=None, error=None)</code> builds a response with <code>"jsonrpc"</code>, <code>"id"</code> and either <code>"error"</code> (if given) or <code>"result"</code>. <code>handle_line(line, tools)</code> parses a line: invalid JSON gives error code −32700 "Parse error" with id None; a "tools/call" request runs <code>tools[name](**arguments)</code> and returns <code>{"content": [{"type": "text", "text": str(value)}]}</code>, or error −32602 "Unknown tool"; any other method gives −32601 "Method not found". Fill the blanks.`,
sig:"response(rid, result=None, error=None) / handle_line(line, tools)",
st:R`import json

def response(rid, result=None, error=None):
    msg = {"jsonrpc": ___, "id": rid}
    if error is not None:
        msg["error"] = error
    else:
        msg["result"] = result
    return msg

def handle_line(line, tools):
    try:
        req = json.___(line)
    except json.JSONDecodeError:
        return response(None, error={"code": -32700, "message": "Parse error"})
    if req.get("method") == "tools/call":
        p = req["params"]
        fn = tools.get(p["name"])
        if fn is ___:
            return response(req.get("id"), error={"code": -32602, "message": "Unknown tool"})
        value = fn(___p.get("arguments", {}))
        return response(req.get("id"), {"content": [{"type": "text", "text": str(value)}]})
    return response(req.get("id"), error={"code": -32601, "message": "Method not found"})`,
setup:R`TOOLS = {"add": lambda a, b: a + b}`,
T:[["response(1, {'ok': True})","{'jsonrpc': '2.0', 'id': 1, 'result': {'ok': True}}"],["handle_line('{\"jsonrpc\": \"2.0\", \"id\": 7, \"method\": \"tools/call\", \"params\": {\"name\": \"add\", \"arguments\": {\"a\": 2, \"b\": 3}}}', TOOLS)","{'jsonrpc': '2.0', 'id': 7, 'result': {'content': [{'type': 'text', 'text': '5'}]}}"],["handle_line('{\"jsonrpc\": \"2.0\", \"id\": 8, \"method\": \"tools/call\", \"params\": {\"name\": \"nope\"}}', TOOLS)['error']['code']","-32602"],["handle_line('{\"jsonrpc\": \"2.0\", \"id\": 9, \"method\": \"ping\"}', TOOLS)['error']['message']","'Method not found'"],["handle_line('not json', TOOLS)","{'jsonrpc': '2.0', 'id': None, 'error': {'code': -32700, 'message': 'Parse error'}}"]],
h:["The protocol version is a string.","Parse a JSON string with json.loads.","get returns None for missing tools; unpack arguments as keywords."],
hz:["MCP is built on JSON-RPC 2.0: every request has an id and a method, every response echoes the id and carries either a result or an error with a standard code. Tool results come back as a list of content blocks, usually text.","The version field is the string \"2.0\". Parsing a line of text uses json.loads. A missing tool is None from dict.get. Arguments arrive as a dict, so they are passed with double-star unpacking.","Blanks, in order: <code>\"2.0\"</code>, <code>loads</code>, <code>None</code>, <code>**</code>."],
sol:R`import json

def response(rid, result=None, error=None):
    msg = {"jsonrpc": "2.0", "id": rid}
    if error is not None:
        msg["error"] = error
    else:
        msg["result"] = result
    return msg

def handle_line(line, tools):
    try:
        req = json.loads(line)
    except json.JSONDecodeError:
        return response(None, error={"code": -32700, "message": "Parse error"})
    if req.get("method") == "tools/call":
        p = req["params"]
        fn = tools.get(p["name"])
        if fn is None:
            return response(req.get("id"), error={"code": -32602, "message": "Unknown tool"})
        value = fn(**p.get("arguments", {}))
        return response(req.get("id"), {"content": [{"type": "text", "text": str(value)}]})
    return response(req.get("id"), error={"code": -32601, "message": "Method not found"})`,
why:`Because the wire format is this simple and standard, one server works with any MCP client. Real SDKs handle the plumbing, but debugging an integration usually means reading exactly these messages.`,
w:["Invent a custom protocol per integration.","Parse each line as JSON-RPC, dispatch tools/call to a registered function, and answer with a result or a standard error.",["'jsonrpc': '2.0'","json.loads with a parse-error fallback","unknown tool → −32602","unknown method → −32601"],"Forgetting to echo the request id, so the client can't match responses to requests."]});

P({id:"ng53",tp:"ml",c:"llm.mcp",t:"Negotiate protocol version and capabilities",d:"E",pr:1,
p:`When an MCP client connects, both sides agree on a protocol version and on which optional features they share. Versions are date strings like "2025-06-18" (they sort correctly as strings). Write <code>negotiate(client_versions, server_versions)</code> returning the newest version both support, or <code>None</code>. Write <code>shared_capabilities(client_caps, server_caps)</code> returning the sorted list of capability names present in both lists.`,
sig:"negotiate(client_versions, server_versions) / shared_capabilities(client_caps, server_caps)",st:R`def negotiate(client_versions, server_versions):
    pass

def shared_capabilities(client_caps, server_caps):
    pass`,
cons:["Up to 100 versions and capabilities"],
T:[["negotiate(['2024-11-05', '2025-03-26', '2025-06-18'], ['2024-11-05', '2025-03-26'])","'2025-03-26'"],["negotiate(['2025-06-18'], ['2024-11-05'])","None"],["negotiate(['2024-11-05'], ['2024-11-05'])","'2024-11-05'"],["shared_capabilities(['sampling', 'roots', 'tools'], ['tools', 'resources', 'prompts', 'roots'])","['roots', 'tools']"],["shared_capabilities([], ['tools'])","[]"]],
h:["Intersect the sets; max of an empty intersection is None."],
hz:["Protocols evolve, so a connection starts with a handshake: each side states what it supports and they settle on a common version and feature set. Either side then avoids features the other doesn't have.","Both functions are set intersections. For versions take the largest common one (date strings compare correctly), or None if there's no overlap. For capabilities sort the common names.","<code>common = set(client_versions) &amp; set(server_versions)</code>; <code>return max(common) if common else None</code>. <code>sorted(set(client_caps) &amp; set(server_caps))</code>."],
sol:R`def negotiate(client_versions, server_versions):
    common = set(client_versions) & set(server_versions)
    return max(common) if common else None

def shared_capabilities(client_caps, server_caps):
    return sorted(set(client_caps) & set(server_caps))`,
why:`In MCP the client proposes a version in its initialize request and the server answers with one it supports; capabilities such as tools, resources, prompts (server side) and sampling or roots (client side) are declared the same way, so neither side calls a feature the other lacks.`,
w:["Assume both sides run the latest version.","Intersect supported versions and take the newest; intersect capabilities and sort.",["set intersection","max of common versions","None if no overlap","sorted shared capabilities"],"Picking the client's newest version even when the server doesn't support it."]});

P({id:"ng54",tp:"ml",c:"llm.mcp",t:"A small MCP-style server with lifecycle and validation",d:"H",pr:2,
p:`Write a class <code>Server(tools, resources)</code> with a method <code>handle(msg)</code> that takes a JSON-RPC message (a dict) and returns a response dict, or <code>None</code> for notifications (messages without an "id"). <code>tools</code> maps a name to <code>(description, params, fn)</code> where <code>params</code> maps parameter names to <code>(json_type, required)</code> with types "string", "integer" or "number". <code>resources</code> maps a URI to text. Behaviour: "initialize" returns <code>{"protocolVersion": "2025-06-18", "capabilities": {"resources": {}, "tools": {}}}</code> and marks the server ready. Any other request before that gets error −32600 "Server not initialized". "tools/list" returns <code>{"tools": [{"name", "description"}]}</code> sorted by name. "tools/call" validates arguments (unknown tool → −32602 "Unknown tool: NAME"; missing required → −32602 "Missing argument: P"; wrong type → −32602 "Bad type: P"; booleans are not numbers; check parameters in sorted order), then returns <code>{"content": [{"type": "text", "text": str(value)}], "isError": False}</code>, or, if the tool raises, the same shape with the text "error: MESSAGE" and <code>"isError": True</code>. "resources/read" with <code>{"uri"}</code> returns <code>{"contents": [{"uri": uri, "text": text}]}</code> or −32002 "Resource not found". Other methods: −32601 "Method not found".`,
sig:"Server(tools, resources).handle(msg)",st:R`class Server:
    def __init__(self, tools, resources):
        pass

    def handle(self, msg):
        pass`,
cons:["Up to 1,000 tools and resources"],
setup:R`TOOLS = {"add": ("Add two numbers", {"a": ("number", True), "b": ("number", True)}, lambda a, b: a + b),
         "greet": ("Greet someone", {"name": ("string", True), "times": ("integer", False)}, lambda name, times=1: ("hi " + name + " ") * times),
         "boom": ("Always fails", {}, lambda: 1 / 0)}
RES = {"file:///notes.txt": "buy milk"}
def req(i, method, params=None):
    m = {"jsonrpc": "2.0", "id": i, "method": method}
    if params is not None:
        m["params"] = params
    return m
def ready():
    s = Server(TOOLS, RES)
    s.handle(req(0, "initialize", {}))
    return s`,
T:[["Server(TOOLS, RES).handle(req(1, 'tools/list'))['error']","{'code': -32600, 'message': 'Server not initialized'}"],["Server(TOOLS, RES).handle(req(1, 'initialize', {}))['result']['protocolVersion']","'2025-06-18'"],["[t['name'] for t in ready().handle(req(2, 'tools/list'))['result']['tools']]","['add', 'boom', 'greet']"],["ready().handle(req(3, 'tools/call', {'name': 'add', 'arguments': {'a': 2, 'b': 3.5}}))['result']","{'content': [{'type': 'text', 'text': '5.5'}], 'isError': False}"],["ready().handle(req(4, 'tools/call', {'name': 'add', 'arguments': {'a': 2}}))['error']['message']","'Missing argument: b'"],["ready().handle(req(5, 'tools/call', {'name': 'greet', 'arguments': {'name': 'Bo', 'times': True}}))['error']['message']","'Bad type: times'"],["ready().handle(req(6, 'tools/call', {'name': 'boom', 'arguments': {}}))['result']","{'content': [{'type': 'text', 'text': 'error: division by zero'}], 'isError': True}"],["ready().handle(req(7, 'resources/read', {'uri': 'file:///notes.txt'}))['result']['contents'][0]['text']","'buy milk'"],["ready().handle({'jsonrpc': '2.0', 'method': 'notifications/initialized'})","None"],["ready().handle(req(8, 'resources/read', {'uri': 'file:///nope'}))['error']['code']","-32002"]],
h:["Handle notifications first, then initialize, then the 'not initialized' guard, then dispatch by method."],
hz:["An MCP server has a lifecycle (initialize before anything else), standard methods for listing and calling tools and reading resources, and two kinds of failure: protocol errors (bad method, invalid parameters) returned as JSON-RPC errors, and tool execution errors returned as a normal result flagged isError so the model can see what went wrong and try again.","Store the tools, resources and a ready flag. In handle: return None when the message has no id. Answer initialize and set ready. Reject other requests until ready. For tools/call, look the tool up, then check each declared parameter in sorted order: required ones must be present, and present ones must have the declared type (exclude bool from number and integer). Run the tool inside try/except and wrap the outcome in content blocks.","Type check: <code>{'string': str, 'integer': int, 'number': (int, float)}[t]</code> with <code>isinstance</code> and <code>not isinstance(v, bool)</code>. Helpers <code>ok(result)</code> and <code>err(code, message)</code> build responses with the request id. Dispatch with if/elif on the method name."],
sol:R`class Server:
    TYPES = {"string": str, "integer": int, "number": (int, float)}

    def __init__(self, tools, resources):
        self.tools = tools
        self.resources = resources
        self.ready = False

    def handle(self, msg):
        if "id" not in msg:
            return None
        rid, method = msg["id"], msg.get("method")
        params = msg.get("params", {})
        ok = lambda r: {"jsonrpc": "2.0", "id": rid, "result": r}
        err = lambda c, m: {"jsonrpc": "2.0", "id": rid, "error": {"code": c, "message": m}}
        if method == "initialize":
            self.ready = True
            return ok({"protocolVersion": "2025-06-18", "capabilities": {"resources": {}, "tools": {}}})
        if not self.ready:
            return err(-32600, "Server not initialized")
        if method == "tools/list":
            return ok({"tools": [{"name": n, "description": d} for n, (d, _, _) in sorted(self.tools.items())]})
        if method == "tools/call":
            name, args = params.get("name"), params.get("arguments", {})
            if name not in self.tools:
                return err(-32602, "Unknown tool: " + str(name))
            _, spec, fn = self.tools[name]
            for p in sorted(spec):
                t, required = spec[p]
                if p not in args:
                    if required:
                        return err(-32602, "Missing argument: " + p)
                    continue
                v = args[p]
                if isinstance(v, bool) or not isinstance(v, self.TYPES[t]):
                    return err(-32602, "Bad type: " + p)
            try:
                return ok({"content": [{"type": "text", "text": str(fn(**args))}], "isError": False})
            except Exception as e:
                return ok({"content": [{"type": "text", "text": "error: " + str(e)}], "isError": True})
        if method == "resources/read":
            uri = params.get("uri")
            if uri not in self.resources:
                return err(-32002, "Resource not found")
            return ok({"contents": [{"uri": uri, "text": self.resources[uri]}]})
        return err(-32601, "Method not found")`,
why:`Returning tool failures as results with isError (instead of protocol errors) is what the MCP specification recommends: the model sees the error message and can fix its call. Validating arguments on the server side matters because models do send wrong types and missing fields.`,
w:["Trust every request and call tools with whatever arrives.","Lifecycle guard, then dispatch by method; validate tool arguments against declared types; wrap tool errors as isError results.",["no id → notification → None","initialize sets ready; others need it","validate params in sorted order, bool is not a number","tool exceptions → isError result"],"Reporting a tool's own exception as a JSON-RPC error, which hides the message from the model."]});

PX("ml46",{cons:["Up to 1,000 tools"],hz:[
"MCP servers answer JSON-RPC 2.0 requests: tools/list advertises the available tools and their inputs, tools/call runs one. Responses always carry the request id and either a result or an error with a standard code (−32601 for an unknown method, −32602 for invalid parameters).",
"Build small helpers for success and error responses that include the id. For tools/list, produce name, description and required parameters for each tool, sorted by name. For tools/call, check that the tool exists and every required argument is present, then call it and wrap the result as a text content block. Anything else is an unknown method.",
"<code>ok = lambda r: {'jsonrpc': '2.0', 'id': rid, 'result': r}</code>; <code>err = lambda c, m: {..., 'error': {'code': c, 'message': m}}</code>; list: <code>[{'name': n, 'description': d, 'required': req} for n, (d, req, _) in sorted(tools.items())]</code>; call: validate, then <code>{'content': [{'type': 'text', 'text': str(fn(**args))}]}</code>."]});
PX("zg11",{cons:["Schemas nested up to 10 levels"],hz:[
"Tools declare their arguments with JSON Schema, and a server should validate what the model sends before acting on it: types, required properties, allowed values, ranges, and no unexpected properties. Error messages with paths tell the model exactly what to fix.",
"Recurse with a path. Check the type first (booleans are not numbers) and stop on a mismatch. Then check enum, minimum and maximum. For objects, report missing required properties, recurse into known properties, and report extras when additional properties are forbidden. For arrays, recurse into each item with its index in the path. Sort the errors.",
"<code>TYPES = {'string': str, 'integer': int, 'number': (int, float), ...}</code>; <code>check_args(schema, args, path='')</code>; build sub-paths as <code>f'{path}.{k}' if path else k</code>; collect errors with <code>+=</code> from recursive calls; <code>return sorted(errs)</code>."]});

// ---------- llm.evals ----------
P({id:"xg36",tp:"ml",c:"llm.evals",t:"Score answers against references (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>normalize(s)</code> lowercases, strips surrounding spaces and trailing punctuation (. ! ?), and collapses internal whitespace. <code>exact(pred, gold)</code> compares the normalised forms. <code>accuracy(preds, golds)</code> is the share of exact matches, rounded to 3. <code>by_tag(preds, cases)</code> takes cases as <code>(gold, tag)</code> pairs and returns a dict tag → accuracy for that tag (rounded to 3), so you can see which kinds of question fail. There are two bugs.`,
sig:"normalize(s) / exact(pred, gold) / accuracy(preds, golds) / by_tag(preds, cases)",
st:R`def normalize(s):
    return " ".join(s.lower().strip().rstrip(".!?").split())

def exact(pred, gold):
    return normalize(pred) == gold

def accuracy(preds, golds):
    return round(sum(exact(p, g) for p, g in zip(preds, golds)) / len(golds))

def by_tag(preds, cases):
    groups = {}
    for p, (g, tag) in zip(preds, cases):
        groups.setdefault(tag, []).append(exact(p, g))
    return {t: round(sum(v) / len(v), 3) for t, v in groups.items()}`,
T:[["normalize('  Paris.  ')","'paris'"],["exact('paris', 'Paris!')","True"],["accuracy(['Paris', 'Rome', 'oslo'], ['paris', 'Madrid', 'Oslo.'])","0.667"],["accuracy(['a', 'b', 'c'], ['x', 'y', 'c'])","0.333"],["by_tag(['4', '7', 'Lima'], [('4', 'math'), ('8', 'math'), ('lima', 'geo')])","{'math': 0.5, 'geo': 1.0}"]],
h:["Both sides need normalising.","round(x) with no digits gives an integer."],
hz:["Automated evals start with simple, cheap graders: normalise both strings and compare. Accuracy over a set and per-slice breakdowns (by topic, difficulty or customer type) tell you where a prompt or model change helped or hurt.","Only the prediction is normalised in exact, so any reference with capitals or punctuation never matches. In accuracy, round without a digits argument turns 0.667 into 1 and 0.333 into 0.","Change <code>normalize(pred) == gold</code> to <code>normalize(pred) == normalize(gold)</code>, and <code>round(... / len(golds))</code> to <code>round(... / len(golds), 3)</code>."],
sol:R`def normalize(s):
    return " ".join(s.lower().strip().rstrip(".!?").split())

def exact(pred, gold):
    return normalize(pred) == normalize(gold)

def accuracy(preds, golds):
    return round(sum(exact(p, g) for p, g in zip(preds, golds)) / len(golds), 3)

def by_tag(preds, cases):
    groups = {}
    for p, (g, tag) in zip(preds, cases):
        groups.setdefault(tag, []).append(exact(p, g))
    return {t: round(sum(v) / len(v), 3) for t, v in groups.items()}`,
why:`Asymmetric normalisation is a classic eval bug: scores look terrible and the team "fixes" a prompt that was fine. Always spot-check a handful of graded examples by hand when building a grader.`,
w:["Eyeball a few outputs and call it done.","Normalise both sides, compare, average with proper rounding, and break results down by tag.",["normalise pred and gold","round(x, 3)","group by tag","per-tag mean"],"Normalising only one side of the comparison."]});

P({id:"ng55",tp:"ml",c:"llm.evals",t:"Is the improvement real? Agreement and significance",d:"H",pr:2,
p:`Three statistics every eval needs. Write <code>kappa(a, b)</code>: Cohen's kappa between two raters' label lists (for example an LLM judge and a human): observed agreement p_o, chance agreement p_e = Σ over labels of (share of a with that label) × (share of b with that label), κ = (p_o − p_e) / (1 − p_e), or 1.0 when p_e = 1; rounded to 3. Write <code>wilson(k, n, z=1.96)</code>: the Wilson score interval for a pass rate of k out of n, as <code>(low, high)</code> rounded to 3: centre = (p + z²/2n) / (1 + z²/n), half = z·√(p(1−p)/n + z²/4n²) / (1 + z²/n). Write <code>two_prop_z(k1, n1, k2, n2)</code>: the z statistic for the difference in pass rates (version 2 minus version 1) using the pooled rate, rounded to 2.`,
sig:"kappa(a, b) / wilson(k, n, z=1.96) / two_prop_z(k1, n1, k2, n2)",st:R`def kappa(a, b):
    pass

def wilson(k, n, z=1.96):
    pass

def two_prop_z(k1, n1, k2, n2):
    pass`,
cons:["1 ≤ n ≤ 10⁷","0 ≤ k ≤ n"],
setup:R`HUMAN = ["pass", "pass", "fail", "pass", "fail", "pass", "fail", "fail", "pass", "pass"]
JUDGE = ["pass", "pass", "pass", "pass", "fail", "pass", "fail", "pass", "pass", "pass"]`,
T:[["kappa(HUMAN, JUDGE)","0.545"],["kappa(HUMAN, HUMAN)","1.0"],["kappa(['x', 'x'], ['x', 'x'])","1.0"],["wilson(8, 10)","(0.49, 0.943)"],["wilson(800, 1000)","(0.774, 0.824)"],["two_prop_z(60, 100, 70, 100)","1.48"],["two_prop_z(600, 1000, 700, 1000)","4.69"]],
h:["Count label shares per rater for p_e; the pooled rate is (k1 + k2)/(n1 + n2)."],
hz:["LLM-judge results are only trustworthy if the judge agrees with humans beyond chance, which kappa measures (raw agreement can look high just because most answers pass). Pass rates on small eval sets are noisy: a confidence interval shows the uncertainty, and a two-proportion test says whether a difference between prompt versions is larger than noise.","For kappa compute the fraction of positions where the raters agree, then the chance agreement from each label's frequency in each list. For Wilson compute p = k/n and apply the formula. For the z test pool the passes and totals into one rate, compute the standard error √(p(1−p)(1/n1 + 1/n2)) and divide the difference in rates by it.","<code>po = sum(x == y) / n</code>; <code>pe = sum(a.count(l) / n * b.count(l) / n for l in set(a) | set(b))</code>. Wilson with <code>denom = 1 + z*z/n</code>. <code>p = (k1 + k2) / (n1 + n2)</code>; <code>se = sqrt(p * (1 - p) * (1/n1 + 1/n2))</code>; <code>z = (k2/n2 - k1/n1) / se</code>."],
sol:R`import math

def kappa(a, b):
    n = len(a)
    po = sum(1 for x, y in zip(a, b) if x == y) / n
    pe = sum(a.count(l) / n * b.count(l) / n for l in set(a) | set(b))
    if pe == 1:
        return 1.0
    return round((po - pe) / (1 - pe), 3)

def wilson(k, n, z=1.96):
    p = k / n
    denom = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / denom
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / denom
    return (round(centre - half, 3), round(centre + half, 3))

def two_prop_z(k1, n1, k2, n2):
    p = (k1 + k2) / (n1 + n2)
    se = math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2))
    return round((k2 / n2 - k1 / n1) / se, 2)`,
why:`The judge agrees with the human on 8 of 10 cases, but kappa is only 0.55 because the judge passes almost everything. And 8/10 passing could plausibly be anywhere from about 49% to 94%; a 10-point gain on 100 examples isn't significant (|z| < 1.96), while the same gain on 1,000 examples is.`,
w:["Compare raw pass rates from 20 examples and ship the higher one.","Kappa for judge–human agreement; Wilson intervals for pass rates; a pooled two-proportion z-test for differences.",["p_o and p_e from label shares","Wilson centre and half-width","pooled p and standard error","z = (p2 − p1) / se"],"Reporting raw agreement, which looks high whenever one label dominates."]});

PX("ml47",{cons:["Strings up to 10⁴ characters","1 ≤ number of predictions"],hz:[
"Question-answering evals often use two scores: exact match after normalisation (strict) and token-level F1 (partial credit for overlapping words). Normalisation removes differences that don't matter: case, punctuation, articles and extra spaces.",
"Normalise by lowercasing, removing punctuation, replacing the articles a/an/the with spaces, and collapsing whitespace. F1 counts the overlap of the token multisets (Counter intersection), computes precision and recall from it, and returns their harmonic mean (0 if no overlap). The overall score averages both metrics across pairs.",
"<code>re.sub(r'[^\\w\\s]', '', s.lower())</code>, then <code>re.sub(r'\\b(a|an|the)\\b', ' ', s)</code>, then <code>' '.join(s.split())</code>. <code>same = sum((Counter(p) &amp; Counter(g)).values())</code>; <code>2 * prec * rec / (prec + rec)</code>."]});
PX("ml48",{cons:["1 ≤ number of verdicts ≤ 10⁶"],hz:[
"Pairwise evaluation asks a judge which of two outputs is better. The win rate counts wins as 1 and ties as half. Judges have position bias (often preferring whichever answer comes first), so good practice judges each pair twice with the order swapped and checks how often the verdict flips.",
"Score each verdict (A = 1, tie = 0.5, B = 0), sum and divide by the count. For position bias, compare the verdicts from the two orderings pair by pair and count disagreements.",
"<code>sum(1 if v == 'A' else 0.5 if v == 'tie' else 0 for v in verdicts) / len(verdicts)</code>; <code>sum(1 for a, b in zip(ab, ba) if a != b) / len(ab)</code>; round both."]});

// ---------- llm.hallucination ----------
P({id:"xg37",tp:"ml",c:"llm.hallucination",t:"Check an answer's citations (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A grounded answer cites its sources like <code>[2]</code>. <code>citations(answer)</code> returns the cited numbers as integers in order of appearance. <code>invalid(answer, n_sources)</code> returns the sorted distinct citation numbers that don't refer to a real source (valid ones are 1..n_sources). <code>sentences(answer)</code> splits on whitespace after . ! or ?. <code>uncited(answer)</code> returns the sentences with no citation. <code>cited_share(answer)</code> is the fraction of sentences with a citation, rounded to 3. Fill the blanks.`,
sig:"citations(answer) / invalid(answer, n_sources) / uncited(answer) / cited_share(answer)",
st:R`import re

def citations(answer):
    return [___(n) for n in re.findall(r"\[(\d+)\]", answer)]

def invalid(answer, n_sources):
    return sorted({c for c in citations(answer) if not 1 <= c <= ___})

def sentences(answer):
    return [s for s in re.split(r"(?<=[.!?])\s+", answer.strip()) if s]

def uncited(answer):
    return [s for s in sentences(answer) if not ___(s)]

def cited_share(answer):
    ss = sentences(answer)
    return round((len(ss) - len(uncited(answer))) / ___(ss), 3)`,
setup:R`ANS = "The tower opened in 1889 [1]. It is 330 metres tall [2]. It was painted gold [4]. Many people visit it."`,
T:[["citations(ANS)","[1, 2, 4]"],["invalid(ANS, 2)","[4]"],["invalid('See [1] and [1].', 1)","[]"],["uncited(ANS)","['Many people visit it.']"],["cited_share(ANS)","0.75"],["cited_share('One [1]. Two [2]!')","1.0"]],
h:["findall returns strings.","Valid numbers run up to the number of sources.","A sentence is cited if it has any citation; divide by the number of sentences."],
hz:["Requiring citations makes answers checkable, and simple automatic checks catch the most blatant problems: citations to sources that don't exist and claims with no citation at all. They don't prove a cited source supports the claim; that needs a further check.","Regex groups come back as strings, so convert them to integers. A citation is invalid if it falls outside 1 to the number of sources. A sentence is uncited when the citations function finds nothing in it. The share divides cited sentences by all sentences.","Blanks, in order: <code>int</code>, <code>n_sources</code>, <code>citations</code>, <code>len</code>."],
sol:R`import re

def citations(answer):
    return [int(n) for n in re.findall(r"\[(\d+)\]", answer)]

def invalid(answer, n_sources):
    return sorted({c for c in citations(answer) if not 1 <= c <= n_sources})

def sentences(answer):
    return [s for s in re.split(r"(?<=[.!?])\s+", answer.strip()) if s]

def uncited(answer):
    return [s for s in sentences(answer) if not citations(s)]

def cited_share(answer):
    ss = sentences(answer)
    return round((len(ss) - len(uncited(answer))) / len(ss), 3)`,
why:`A citation to source [4] when only two sources were provided is a fabricated reference, one of the most recognisable kinds of hallucination. Checks like these run cheaply on every response and can trigger a retry or a warning.`,
w:["Trust any answer that contains brackets.","Extract citation numbers, flag out-of-range ones, and find sentences with no citation.",["int() on regex groups","valid range 1..n_sources","uncited = no citations in the sentence","cited / total sentences"],"Comparing citation strings with integers, so nothing is ever flagged."]});

P({id:"ng56",tp:"ml",c:"llm.hallucination",t:"Answer or abstain: coverage vs accuracy",d:"E",pr:1,
p:`One way to reduce wrong answers is to let the system say "I don't know" when its confidence is low. Each prediction is <code>(confidence, correct)</code>. Write <code>selective(preds, threshold)</code> returning <code>(coverage, accuracy)</code>: coverage is the share of predictions answered (confidence ≥ threshold) and accuracy the share of answered predictions that are correct; both rounded to 3, with accuracy <code>None</code> if nothing is answered. Write <code>best_threshold(preds, thresholds, min_accuracy)</code>: the threshold with the highest coverage whose accuracy is at least <code>min_accuracy</code> (ties: the smaller threshold), or <code>None</code>.`,
sig:"selective(preds, threshold) / best_threshold(preds, thresholds, min_accuracy)",st:R`def selective(preds, threshold):
    pass

def best_threshold(preds, thresholds, min_accuracy):
    pass`,
cons:["1 ≤ len(preds) ≤ 10⁶","0 ≤ confidence ≤ 1"],
setup:R`PREDS = [(0.95, True), (0.9, True), (0.85, True), (0.7, False), (0.65, True), (0.5, False), (0.4, False), (0.3, True)]`,
T:[["selective(PREDS, 0.0)","(1.0, 0.625)"],["selective(PREDS, 0.8)","(0.375, 1.0)"],["selective(PREDS, 0.6)","(0.625, 0.8)"],["selective(PREDS, 0.99)","(0.0, None)"],["best_threshold(PREDS, [0.0, 0.6, 0.8], 0.8)","0.6"],["best_threshold(PREDS, [0.0, 0.6], 0.95)","None"]],
h:["Filter by threshold, then count; check each threshold in turn."],
hz:["A model that always answers trades accuracy for coverage. Letting it abstain below a confidence threshold raises the accuracy of the answers it does give; the threshold sets the trade-off, chosen from a target accuracy on validation data. This only works if confidence is reasonably calibrated.","Keep predictions with confidence at or above the threshold. Coverage divides their count by the total; accuracy divides the correct ones among them by their count. For the best threshold, evaluate each candidate, keep those meeting the accuracy target, and pick the highest coverage, breaking ties by the smaller threshold.","<code>ans = [c for conf, c in preds if conf &gt;= threshold]</code>; <code>acc = round(sum(ans) / len(ans), 3) if ans else None</code>. Best: <code>ok = [(cov, t) ...] if acc is not None and acc &gt;= min_accuracy</code>; <code>max(ok, key=lambda x: (x[0], -x[1]))[1]</code>."],
sol:R`def selective(preds, threshold):
    ans = [c for conf, c in preds if conf >= threshold]
    cov = round(len(ans) / len(preds), 3)
    acc = round(sum(ans) / len(ans), 3) if ans else None
    return (cov, acc)

def best_threshold(preds, thresholds, min_accuracy):
    ok = []
    for t in thresholds:
        cov, acc = selective(preds, t)
        if acc is not None and acc >= min_accuracy:
            ok.append((cov, t))
    if not ok:
        return None
    return max(ok, key=lambda x: (x[0], -x[1]))[1]`,
why:`Answering everything here gives 62.5% accuracy; answering only above 0.6 confidence gives 80% on 62.5% of questions, with the rest routed to "I don't know" or a human. Training and prompting that reward abstaining over guessing is one of the most effective ways to cut hallucinations.`,
w:["Always answer and hope for the best.","Answer only above a confidence threshold; pick the threshold that maximises coverage while meeting an accuracy target.",["filter conf ≥ threshold","coverage and accuracy","None when nothing answered","max coverage, ties → smaller threshold"],"Dividing correct answers by all predictions, which mixes up accuracy and coverage."]});

P({id:"ng57",tp:"ml",c:"llm.hallucination",t:"Self-consistency and calibration error",d:"H",pr:2,
p:`Two ways to tell when a model is likely wrong. <b>Self-consistency</b>: sample several answers to the same question; low agreement signals a likely hallucination. Write <code>self_consistency(samples)</code>: normalise each sample (lowercase, strip spaces and trailing ".", collapse internal whitespace), return <code>(majority_answer, agreement)</code> where agreement is the majority's share rounded to 2 (ties: the alphabetically first answer). <b>Calibration</b>: a calibrated model's 80%-confident answers are right 80% of the time. Write <code>ece(preds, bins=10)</code> for <code>(confidence, correct)</code> pairs: put each prediction in bin min(⌊confidence × bins⌋, bins − 1), and sum over non-empty bins (bin size / N) × |accuracy in bin − mean confidence in bin|; round to 3. Write <code>flag(samples, min_agreement)</code>: return the majority answer if agreement ≥ min_agreement, else <code>"I'm not sure"</code>.`,
sig:"self_consistency(samples) / ece(preds, bins=10) / flag(samples, min_agreement)",st:R`def self_consistency(samples):
    pass

def ece(preds, bins=10):
    pass

def flag(samples, min_agreement):
    pass`,
cons:["1 ≤ len(samples) ≤ 100","1 ≤ len(preds) ≤ 10⁶","2 ≤ bins ≤ 100"],
setup:R`CAL = [(0.95, True), (0.95, True), (0.85, True), (0.85, False), (0.55, True), (0.55, False), (0.25, False), (0.25, False)]
OVER = [(0.95, True), (0.95, False), (0.95, False), (0.95, False)]`,
T:[["self_consistency(['Paris', 'paris.', ' Paris', 'Lyon', 'paris'])","('paris', 0.8)"],["self_consistency(['1887', '1889', '1889', '1887'])","('1887', 0.5)"],["ece(CAL)","0.175"],["ece(OVER)","0.7"],["ece([(0.5, True), (0.5, False)], bins=2)","0.0"],["flag(['A', 'B', 'C', 'A'], 0.6)","\"I'm not sure\""],["flag(['Paris', 'paris', 'Paris.'], 0.6)","'paris'"]],
h:["Counter for the vote; group predictions by bin index for ECE."],
hz:["Hallucinated details tend to vary between samples, while facts the model really knows come out the same each time; agreement across samples is a cheap, model-agnostic confidence signal. Expected calibration error measures how far stated confidence is from actual accuracy, averaged over confidence bins weighted by how many predictions fall in each.","Normalise the samples, count them, and choose the answer with the highest count (alphabetical on ties); agreement is its count over the number of samples. For ECE, group predictions by bin index, and for each non-empty bin add its weight times the absolute gap between its accuracy and its average confidence. Flag compares the agreement with the threshold.","<code>norm = lambda s: ' '.join(s.strip().lower().rstrip('.').split())</code>; <code>c = Counter(map(norm, samples))</code>; <code>best = min(c, key=lambda a: (-c[a], a))</code>. ECE: <code>b = min(int(conf * bins), bins - 1)</code>; accumulate per bin; <code>sum(len(g) / n * abs(acc - avg_conf))</code>."],
sol:R`from collections import Counter

def _norm(s):
    return " ".join(s.strip().lower().rstrip(".").split())

def self_consistency(samples):
    c = Counter(_norm(s) for s in samples)
    best = min(c, key=lambda a: (-c[a], a))
    return (best, round(c[best] / len(samples), 2))

def ece(preds, bins=10):
    groups = {}
    for conf, ok in preds:
        b = min(int(conf * bins), bins - 1)
        groups.setdefault(b, []).append((conf, ok))
    n = len(preds)
    total = 0.0
    for g in groups.values():
        acc = sum(1 for _, ok in g if ok) / len(g)
        avg = sum(c for c, _ in g) / len(g)
        total += len(g) / n * abs(acc - avg)
    return round(total, 3)

def flag(samples, min_agreement):
    ans, agree = self_consistency(samples)
    return ans if agree >= min_agreement else "I'm not sure"`,
why:`The overconfident set says 95% but is right 25% of the time, so its ECE is 0.7. Sampling-based checks like self-consistency need several model calls per question, so they're used where a wrong answer is costly, or offline to find questions the model reliably gets wrong.`,
w:["Trust a single sample's confident tone.","Majority vote over normalised samples with an agreement score; ECE as the weighted gap between confidence and accuracy per bin.",["normalise, Counter, (−count, answer)","agreement = count / samples","bin = min(⌊conf·bins⌋, bins − 1)","Σ weight × |acc − mean conf|"],"Comparing raw strings, so 'Paris' and 'paris.' count as different answers."]});

PX("ml49",{cons:["Answers up to 10⁴ characters","up to 100 sources"],hz:[
"Grounded answers should cite real sources and quote them accurately. Three automatic checks catch common problems: citations to sources that don't exist, quotations that don't appear in any source (invented quotes), and sentences with no citation at all.",
"Extract citation numbers with a regex and keep those outside 1..len(sources), sorted. Extract double-quoted strings and keep those not found verbatim in any source, in order. Split the answer into sentences on '. ' and count the ones with no citation pattern.",
"<code>cites = {int(n) for n in re.findall(r'\\[(\\d+)\\]', answer)}</code>; <code>quotes = re.findall(r'\"([^\"]+)\"', answer)</code>; <code>[q for q in quotes if not any(q in s for s in sources)]</code>; count sentences where <code>re.search(r'\\[\\d+\\]', s)</code> is None."]});
PX("zg12",{cons:["Answers up to 100 sentences","up to 100 sources"],hz:[
"A rough grounding check compares each answer sentence with the sources: if most of its content words appear in one source, it's probably supported; otherwise it may be invented. Real systems use entailment models or LLM judges, but the structure is the same.",
"Split the answer into sentences. For each, take its set of content words (lowercase, three or more letters, not a stop word). It's supported if, for at least one source, the fraction of its words found in that source's word set reaches the threshold. Sentences with no content words don't count as unsupported. The score is the supported fraction.",
"<code>content = lambda s: {w for w in re.findall(r'[a-z]{3,}', s.lower()) if w not in STOP}</code>; <code>re.split(r'(?&lt;=[.!?])\\s+', answer.strip())</code>; <code>any(len(words &amp; src) / len(words) &gt;= threshold for src in srcs)</code>; return <code>(round(supported / total, 2), bad)</code> or <code>(1.0, [])</code> for an empty answer."]});
}
