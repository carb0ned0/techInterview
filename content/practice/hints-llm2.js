// Large language models, part 2: exercises, new ladder problems and constraints (fine-tuning, serving, agents, MCP,
// evals, hallucination, safety, reasoning, multimodal, diffusion, AI coding, structured output). The hints are in
// content/hints/.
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
p:`Fine-tuning APIs take one JSON object per line, each with a list of messages. Write <code>to_jsonl(pairs, system=None)</code>: for each <code>(user, assistant)</code> pair produce the line <code>json.dumps({"messages": [...]})</code>, with a system message first if <code>system</code> is given, then the user and the assistant messages (each a dict with "role" then "content"). Strip whitespace from the user and assistant texts (the system text stays as it is) and skip pairs where either side is empty after stripping. Write <code>dedupe(lines)</code> removing exact duplicate lines while keeping the first occurrence and the original order.`,
sig:"to_jsonl(pairs, system=None) / dedupe(lines)",st:R`def to_jsonl(pairs, system=None):
    pass

def dedupe(lines):
    pass`,
cons:["Up to 10⁶ pairs"],
T:[["to_jsonl([('Hi', 'Hello!')])","['{\"messages\": [{\"role\": \"user\", \"content\": \"Hi\"}, {\"role\": \"assistant\", \"content\": \"Hello!\"}]}']"],["to_jsonl([(' Hi ', 'Hello')], system='Be brief.')[0].count('role')","3"],["len(to_jsonl([('a', ''), ('', 'b'), ('c', 'd')]))","1"],["dedupe(['x', 'y', 'x', 'z', 'y'])","['x', 'y', 'z']"],["dedupe(to_jsonl([('a', 'b'), ('a', 'b'), ('a', 'c')]))","['{\"messages\": [{\"role\": \"user\", \"content\": \"a\"}, {\"role\": \"assistant\", \"content\": \"b\"}]}', '{\"messages\": [{\"role\": \"user\", \"content\": \"a\"}, {\"role\": \"assistant\", \"content\": \"c\"}]}']"]],
h:["Build the message list, then json.dumps; a set of seen lines removes duplicates."],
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

PX("ml42",{cons:["d, k ≤ 10⁵","1 ≤ r ≤ min(d, k)"]});
PX("zg9",{cons:["Up to 10⁵ examples","messages up to 100 per example"]});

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

PX("ml43",{cons:["layers ≤ 200","seq_len ≤ 10⁶","batch ≤ 10⁴"]});
PX("ml44",{cons:["len(target) == len(draft) + 1","draft up to 64 tokens"]});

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

PX("ml45",{cons:["Up to 100 scripted steps","max_steps ≥ 0"]});
PX("zg10",{cons:["Transcripts up to 10⁴ characters","the JSON of an Action Input is on one line"]});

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
p:`When an MCP client connects (up to version 2025-11-25 of the protocol), both sides agree on a protocol version and on which optional features they share. Versions are date strings like "2025-06-18" (they sort correctly as strings). Write <code>negotiate(client_versions, server_versions)</code> returning the newest version both support, or <code>None</code>. Write <code>shared_capabilities(client_caps, server_caps)</code> returning the sorted list of capability names present in both lists.`,
sig:"negotiate(client_versions, server_versions) / shared_capabilities(client_caps, server_caps)",st:R`def negotiate(client_versions, server_versions):
    pass

def shared_capabilities(client_caps, server_caps):
    pass`,
cons:["Up to 100 versions and capabilities"],
T:[["negotiate(['2024-11-05', '2025-03-26', '2025-06-18'], ['2024-11-05', '2025-03-26'])","'2025-03-26'"],["negotiate(['2025-06-18'], ['2024-11-05'])","None"],["negotiate(['2024-11-05'], ['2024-11-05'])","'2024-11-05'"],["shared_capabilities(['sampling', 'roots', 'tools'], ['tools', 'resources', 'prompts', 'roots'])","['roots', 'tools']"],["shared_capabilities([], ['tools'])","[]"]],
h:["Intersect the sets; max of an empty intersection is None."],
sol:R`def negotiate(client_versions, server_versions):
    common = set(client_versions) & set(server_versions)
    return max(common) if common else None

def shared_capabilities(client_caps, server_caps):
    return sorted(set(client_caps) & set(server_caps))`,
why:`Since version 2026-07-28, MCP has no such handshake: each request carries its version. Up to 2025-11-25, the client proposes a version in its initialize request and the server answers with one it supports; capabilities such as tools, resources, prompts (server side) and sampling or roots (client side) are declared the same way, so neither side calls a feature the other lacks.`,
w:["Assume both sides run the latest version.","Intersect supported versions and take the newest; intersect capabilities and sort.",["set intersection","max of common versions","None if no overlap","sorted shared capabilities"],"Picking the client's newest version even when the server doesn't support it."]});

P({id:"ng54",tp:"ml",c:"llm.mcp",t:"A small MCP-style server with lifecycle and validation",d:"H",pr:2,
p:`This server speaks MCP as it was up to version 2025-11-25, with a handshake at the start. (Since 2026-07-28 there is no <code>initialize</code> any more.) Write a class <code>Server(tools, resources)</code> with a method <code>handle(msg)</code> that takes a JSON-RPC message (a dict) and returns a response dict, or <code>None</code> for notifications (messages without an "id"). <code>tools</code> maps a name to <code>(description, params, fn)</code> where <code>params</code> maps parameter names to <code>(json_type, required)</code> with types "string", "integer" or "number". <code>resources</code> maps a URI to text. Behaviour: "initialize" returns <code>{"protocolVersion": "2025-06-18", "capabilities": {"resources": {}, "tools": {}}}</code> and marks the server ready. Any other request before that gets error −32600 "Server not initialized". "tools/list" returns <code>{"tools": [{"name", "description"}]}</code> sorted by name. "tools/call" gets the params <code>{"name", "arguments"}</code> (without "arguments" there are none) and validates them (unknown tool → −32602 "Unknown tool: NAME"; missing required → −32602 "Missing argument: P"; wrong type → −32602 "Bad type: P"; booleans are not numbers; check parameters in sorted order), then returns <code>{"content": [{"type": "text", "text": str(value)}], "isError": False}</code>, or, if the tool raises, the same shape with the text "error: MESSAGE" and <code>"isError": True</code>. "resources/read" with <code>{"uri"}</code> returns <code>{"contents": [{"uri": uri, "text": text}]}</code> or −32002 "Resource not found". Other methods: −32601 "Method not found".`,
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

PX("ml46",{cons:["Up to 1,000 tools"]});
PX("zg11",{cons:["Schemas nested up to 10 levels"]});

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

PX("ml47",{cons:["Strings up to 10⁴ characters","1 ≤ number of predictions"]});
PX("ml48",{cons:["1 ≤ number of verdicts ≤ 10⁶"]});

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
p:`One way to reduce wrong answers is to let the system say "I don't know" when its confidence is low. Each prediction is <code>(confidence, correct)</code>. Write <code>selective(preds, threshold)</code> returning <code>(coverage, accuracy)</code>: coverage is the share of predictions answered (confidence ≥ threshold) and accuracy the share of answered predictions that are correct; both rounded to 3, with accuracy <code>None</code> if nothing is answered. Write <code>best_threshold(preds, thresholds, min_accuracy)</code>: the threshold with the highest coverage whose accuracy, as <code>selective</code> returns it, is at least <code>min_accuracy</code> (ties: the smaller threshold), or <code>None</code>.`,
sig:"selective(preds, threshold) / best_threshold(preds, thresholds, min_accuracy)",st:R`def selective(preds, threshold):
    pass

def best_threshold(preds, thresholds, min_accuracy):
    pass`,
cons:["1 ≤ len(preds) ≤ 10⁶","0 ≤ confidence ≤ 1"],
setup:R`PREDS = [(0.95, True), (0.9, True), (0.85, True), (0.7, False), (0.65, True), (0.5, False), (0.4, False), (0.3, True)]`,
T:[["selective(PREDS, 0.0)","(1.0, 0.625)"],["selective(PREDS, 0.8)","(0.375, 1.0)"],["selective(PREDS, 0.6)","(0.625, 0.8)"],["selective(PREDS, 0.99)","(0.0, None)"],["best_threshold(PREDS, [0.0, 0.6, 0.8], 0.8)","0.6"],["best_threshold(PREDS, [0.0, 0.6], 0.95)","None"]],
h:["Filter by threshold, then count; check each threshold in turn."],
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

PX("ml49",{cons:["Answers up to 10⁴ characters","up to 100 sources"]});
PX("zg12",{cons:["Answers up to 100 sentences","up to 100 sources"]});
}
