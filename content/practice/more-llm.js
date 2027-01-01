// More runnable practice for large language models (llm.*): the small algorithms around LLM apps.

P({id:"zg1",tp:"ml",c:"llm.intro",t:"Top-p (nucleus) sampling: which tokens can be picked?",d:"E",pr:2,p:`Write <code>nucleus(probs, p)</code>: probs maps token → probability. Sort tokens by probability (descending, ties alphabetical) and keep the smallest prefix whose total reaches at least <code>p</code>; return the kept tokens with probabilities renormalised to sum to 1, as a dict rounded to 3.`,
sig:"nucleus(probs, p)",
setup:R`P1 = {"the": 0.5, "a": 0.2, "one": 0.15, "this": 0.1, "zebra": 0.05}`,
T:[["nucleus(P1, 0.8)","{'the': 0.588, 'a': 0.235, 'one': 0.176}"],["nucleus(P1, 0.5)","{'the': 1.0}"],["nucleus(P1, 1.0)","{'the': 0.5, 'a': 0.2, 'one': 0.15, 'this': 0.1, 'zebra': 0.05}"]],
h:["Accumulate until the running total is ≥ p (use a tiny tolerance for floats)."],
sol:R`def nucleus(probs, p):
    order = sorted(probs, key=lambda t: (-probs[t], t))
    kept, total = [], 0.0
    for t in order:
        kept.append(t)
        total += probs[t]
        if total >= p - 1e-12:
            break
    return {t: round(probs[t] / total, 3) for t in kept}`,
why:`Top-p adapts to the model's confidence: when one token is almost certain, only it is allowed; when many are plausible, more are. It avoids the nonsense tail that pure sampling would sometimes pick.`,
w:["Fixed top-k regardless of the distribution.","Keep the most likely tokens until their mass reaches p.",["Sort by probability","Accumulate","Renormalise"],"Floating-point sums may land at 0.7999999: allow a tolerance."]});

P({id:"zg2",tp:"ml",c:"llm.tokens",t:"WordPiece: greedy longest-match tokenisation",d:"M",pr:2,p:`BERT's WordPiece splits each word into the longest prefix found in the vocabulary, then continues with pieces written <code>##rest</code>. Write <code>wordpiece(text, vocab)</code>: lowercase, split on whitespace, tokenise each word greedily; if any part of a word can't be matched, the whole word becomes <code>"[UNK]"</code>.`,
sig:"wordpiece(text, vocab)",
setup:R`VOCAB = {"un", "##aff", "##able", "play", "##ing", "##ed", "the", "cat", "##s", "a"}`,
T:[["wordpiece('unaffable', VOCAB)","['un', '##aff', '##able']"],["wordpiece('The cats playing xyz', VOCAB)","['the', 'cat', '##s', 'play', '##ing', '[UNK]']"],["wordpiece('played catss', VOCAB)","['play', '##ed', 'cat', '##s', '##s']"]],
h:["For each start position, try end from len(word) down to start + 1."],
sol:R`def wordpiece(text, vocab):
    out = []
    for word in text.lower().split():
        pieces, start = [], 0
        while start < len(word):
            end, piece = len(word), None
            while end > start:
                cand = word[start:end] if start == 0 else "##" + word[start:end]
                if cand in vocab:
                    piece = cand
                    break
                end -= 1
            if piece is None:
                pieces = ["[UNK]"]
                break
            pieces.append(piece)
            start = end
        out.extend(pieces)
    return out`,
why:`Subword tokenisers keep the vocabulary small while still handling rare words. The number of tokens, not words, decides cost and context length.`,
w:["Whole words only, so every rare word is unknown.","Greedily take the longest known prefix, then the longest known continuation.",["Split words","Longest match from the current position","Prefix continuations with ##","Fall back to [UNK]"],"'catss' → cat + ##s + ##s works because ##s can repeat."]});

P({id:"zg3",tp:"ml",c:"llm.embeddings",t:"Word analogies with vector arithmetic",d:"M",pr:2,p:`Write <code>analogy(vectors, a, b, c, k=1)</code> solving "a is to b as c is to ?": compute <code>b − a + c</code> and return the <code>k</code> words with the highest cosine similarity to it, excluding a, b and c (ties alphabetical).`,
sig:"analogy(vectors, a, b, c, k=1)",
setup:R`VEC = {
    "king": [0.9, 0.8, 0.1], "queen": [0.9, 0.1, 0.8], "man": [0.2, 0.9, 0.1], "woman": [0.2, 0.1, 0.9],
    "paris": [0.1, 0.5, 0.5], "apple": [0.6, 0.2, 0.0], "prince": [0.6, 0.8, 0.1], "princess": [0.7, 0.2, 0.7],
}`,
T:[["analogy(VEC, 'man', 'king', 'woman')","['queen']"],["analogy(VEC, 'king', 'queen', 'prince', 2)","['princess', 'woman']"],["analogy(VEC, 'woman', 'man', 'princess')","['prince']"]],
h:["cos(u, v) = u·v / (|u||v|)."],
sol:R`import math

def cos(u, v):
    return sum(a * b for a, b in zip(u, v)) / (math.hypot(*u) * math.hypot(*v))

def analogy(vectors, a, b, c, k=1):
    t = [y - x + z for x, y, z in zip(vectors[a], vectors[b], vectors[c])]
    cands = [w for w in vectors if w not in (a, b, c)]
    return sorted(cands, key=lambda w: (-cos(vectors[w], t), w))[:k]`,
why:`Embeddings place meaning in directions: "royal" and "female" are roughly separate axes, so king − man + woman lands near queen. Semantic search uses the same cosine similarity.`,
w:["String matching.","Do arithmetic on vectors and find the nearest word by cosine.",["Compute the target vector","Score every other word","Exclude the inputs","Sort"],"The inputs themselves are often the nearest neighbours: exclude them."]});

P({id:"zg4",tp:"ml",c:"llm.attention",t:"Causal masking: tokens can't look ahead",d:"M",pr:2,p:`Write <code>causal_weights(scores)</code> for a square matrix of attention scores: set entries above the diagonal (j &gt; i) to −∞, then apply a numerically stable softmax to each row; return weights rounded to 3. Write <code>attend(weights, values)</code> returning each row's weighted sum of the value vectors, rounded to 3.`,
sig:"causal_weights(scores)",st:R`def causal_weights(scores):
    pass

def attend(weights, values):
    pass`,
setup:R`S = [[1.0, 9.0, 9.0], [0.0, 0.0, 9.0], [1.0, 2.0, 3.0]]
V = [[1, 0], [0, 1], [1, 1]]`,
T:[["causal_weights(S)","[[1.0, 0.0, 0.0], [0.5, 0.5, 0.0], [0.09, 0.245, 0.665]]"],["attend(causal_weights(S), V)","[[1.0, 0.0], [0.5, 0.5], [0.755, 0.91]]"],["causal_weights([[5.0]])","[[1.0]]"]],
h:["Only columns 0..i take part in row i's softmax."],
sol:R`import math

def causal_weights(scores):
    out = []
    for i, row in enumerate(scores):
        vis = row[:i + 1]
        m = max(vis)
        e = [math.exp(s - m) for s in vis]
        tot = sum(e)
        out.append([round(x / tot, 3) for x in e] + [0.0] * (len(row) - i - 1))
    return out

def attend(weights, values):
    return [[round(sum(w * v[d] for w, v in zip(row, values)), 3) for d in range(len(values[0]))] for row in weights]`,
why:`GPT-style models predict the next token, so position i may only attend to positions ≤ i. The mask is what makes training on whole sequences at once equivalent to generating one token at a time.`,
w:["Letting each token see the whole sequence.","Mask future positions to −∞ before softmax.",["Mask j > i","Softmax over visible positions","Weighted sum of values"],"The huge future scores (9.0) must have no effect."]});

P({id:"zg5",tp:"ml",c:"llm.gpt",t:"Greedy decoding with a repetition penalty",d:"M",pr:2,p:`<code>model</code> maps the last token to a dict of next-token scores. Write <code>generate(model, start, max_len, penalty=1.0)</code>: repeatedly pick the highest-scoring next token (ties alphabetical) until "&lt;eos&gt;" or <code>max_len</code> tokens have been generated (not counting start). Scores of tokens already generated or in the start are divided by <code>penalty</code> (scores are positive). Return the generated tokens (without "&lt;eos&gt;"). If the last token has no next tokens, stop there.`,
sig:"generate(model, start, max_len, penalty=1.0)",
setup:R`M = {"I": {"like": 5, "am": 3}, "like": {"cats": 4, "dogs": 3}, "cats": {"and": 4, "<eos>": 3},
     "and": {"cats": 5, "dogs": 4}, "dogs": {"<eos>": 5, "and": 1}, "am": {"<eos>": 1}}`,
T:[["generate(M, 'I', 8)","['like', 'cats', 'and', 'cats', 'and', 'cats', 'and', 'cats']"],["generate(M, 'I', 8, penalty=2.0)","['like', 'cats', 'and', 'dogs']"],["generate(M, 'am', 5)","[]"]],
h:["Keep a set of seen tokens; adjust scores before taking the max."],
sol:R`def generate(model, start, max_len, penalty=1.0):
    seen, out, cur = {start}, [], start
    while len(out) < max_len:
        scores = {t: (s / penalty if t in seen else s) for t, s in model.get(cur, {}).items()}
        if not scores:
            break
        nxt = min(scores, key=lambda t: (-scores[t], t))
        if nxt == "<eos>":
            break
        out.append(nxt)
        seen.add(nxt)
        cur = nxt
    return out`,
why:`Greedy decoding easily falls into loops ("cats and cats and cats"). Repetition penalties, sampling and beam search are the standard fixes.`,
w:["Always taking the top token with no memory.","Penalise tokens already used, then pick the best.",["Score candidates","Divide repeated tokens' scores","Pick the max","Stop at <code>&lt;eos&gt;</code> or the limit"],"Without a penalty the output loops until max_len."]});

P({id:"zg6",tp:"ml",c:"llm.training",t:"Learning-rate schedule: warmup then cosine decay",d:"E",pr:2,p:`Write <code>lr_at(step, max_lr, warmup, total, min_lr=0.0)</code>: for step &lt; warmup the rate grows linearly <code>max_lr · (step + 1) / warmup</code>; afterwards it follows a cosine from max_lr down to min_lr at step total: <code>min_lr + 0.5·(max_lr − min_lr)·(1 + cos(π·progress))</code> with progress = (step − warmup) / (total − warmup), capped at 1. Round to 6 decimals.`,
sig:"lr_at(step, max_lr, warmup, total, min_lr=0.0)",
T:[["[lr_at(s, 3e-4, 100, 1000) for s in (0, 49, 99, 100, 550, 1000, 2000)]","[3e-06, 0.00015, 0.0003, 0.0003, 0.00015, 0.0, 0.0]"],["lr_at(1000, 1e-3, 0, 1000, 1e-4)","0.0001"],["lr_at(500, 1e-3, 0, 1000)","0.0005"]],
h:["math.cos(math.pi * progress)."],
sol:R`import math

def lr_at(step, max_lr, warmup, total, min_lr=0.0):
    if step < warmup:
        return round(max_lr * (step + 1) / warmup, 6)
    progress = min(1.0, (step - warmup) / max(1, total - warmup))
    return round(min_lr + 0.5 * (max_lr - min_lr) * (1 + math.cos(math.pi * progress)), 6)`,
why:`Large models are unstable at the start of training, so the learning rate warms up; decaying it later lets the loss settle. Almost every LLM training run uses this schedule.`,
w:["A constant learning rate.","Linear warmup, then cosine decay to a floor.",["Warmup branch","Progress after warmup","Cosine formula","Cap progress at 1"],"After total steps, stay at min_lr rather than going back up."]});

P({id:"zg7",tp:"ml",c:"llm.prompting",t:"Fit few-shot examples into a token budget",d:"M",pr:2,p:`Write <code>build_prompt(instruction, examples, query, budget)</code>. Tokens are counted as <code>len(text.split())</code>. The prompt is the instruction, then as many examples as fit (each formatted <code>"Q: {q}\\nA: {a}"</code>), then <code>"Q: {query}\\nA:"</code>, joined with blank lines ("\\n\\n"). Prefer examples in the given order (most relevant first) and skip any that don't fit, trying later ones. Return <code>(prompt, used_count)</code>; raise <code>ValueError</code> if even the instruction and query don't fit.`,
sig:"build_prompt(instruction, examples, query, budget)",
setup:R`EX = [("Translate cat", "chat"), ("Translate the big red dog that barks loudly", "le grand chien rouge qui aboie fort"), ("Translate dog", "chien")]
def too_small():
    try:
        build_prompt("Translate to French.", EX, "Translate bird", 3)
    except ValueError:
        return "too small"`,
T:[["build_prompt('Translate to French.', EX, 'Translate bird', 20)","('Translate to French.\\n\\nQ: Translate cat\\nA: chat\\n\\nQ: Translate dog\\nA: chien\\n\\nQ: Translate bird\\nA:', 2)"],["build_prompt('Translate to French.', EX, 'Translate bird', 100)[1]","3"],["too_small()","'too small'"]],
h:["Start from the fixed cost (instruction + query) and add examples while they fit."],
sol:R`def ntok(s):
    return len(s.split())

def build_prompt(instruction, examples, query, budget):
    tail = f"Q: {query}\nA:"
    used = ntok(instruction) + ntok(tail)
    if used > budget:
        raise ValueError("budget too small")
    chosen = []
    for q, a in examples:
        block = f"Q: {q}\nA: {a}"
        if used + ntok(block) <= budget:
            chosen.append(block)
            used += ntok(block)
    return "\n\n".join([instruction] + chosen + [tail]), len(chosen)`,
why:`Context windows and cost are measured in tokens. Prompt builders must always keep the instruction and the question, then fill the remaining budget with the most useful examples.`,
w:["Concatenating everything and hoping it fits.","Reserve space for the essentials, then add examples greedily.",["Count fixed tokens","Try each example in order","Skip ones that don't fit","Join the parts"],"A long example early shouldn't block shorter ones later."]});

P({id:"zg8",tp:"ml",c:"llm.vectordb",t:"Metadata filters: pre-filter vs post-filter",d:"M",pr:2,p:`Docs are <code>(id, vector, meta)</code>. Write <code>search(docs, q, k, where, mode)</code> using dot-product similarity. <code>mode="pre"</code> filters by <code>where(meta)</code> first and returns the top k matches. <code>mode="post"</code> takes the global top k first and then filters, so it can return fewer than k. Return ids, best first (ties by id).`,
sig:"search(docs, q, k, where, mode)",
setup:R`DOCS = [("a", [0.9, 0.1], {"lang": "en"}), ("b", [0.8, 0.3], {"lang": "fr"}), ("c", [0.7, 0.2], {"lang": "fr"}),
        ("d", [0.2, 0.9], {"lang": "en"}), ("e", [0.6, 0.6], {"lang": "en"})]
EN = lambda m: m["lang"] == "en"`,
T:[["search(DOCS, [1, 0], 3, EN, 'pre')","['a', 'e', 'd']"],["search(DOCS, [1, 0], 3, EN, 'post')","['a']"],["search(DOCS, [0, 1], 2, lambda m: True, 'pre')","['d', 'e']"]],
h:["Score once, sort by (-score, id), then filter before or after slicing."],
sol:R`def search(docs, q, k, where, mode):
    scored = sorted(docs, key=lambda d: (-sum(a * b for a, b in zip(d[1], q)), d[0]))
    if mode == "pre":
        return [d[0] for d in scored if where(d[2])][:k]
    return [d[0] for d in scored[:k] if where(d[2])]`,
why:`Approximate vector indexes find the nearest neighbours first; filtering afterwards can leave you with too few results. Good vector databases push filters into the search (pre-filtering) or over-fetch.`,
w:["Filtering after a small top-k.","Apply the filter before selecting the top k.",["Score documents","Pre: filter then take k","Post: take k then filter"],"Post-filtering returned 1 result where 3 were wanted."]});

P({id:"zg9",tp:"ml",c:"llm.finetune",t:"Validate chat fine-tuning data",d:"M",pr:2,p:`Each example is a list of messages <code>{"role", "content"}</code>. Write <code>validate(examples)</code> returning <code>(valid, errors)</code>: valid is the list of indexes that pass; errors maps index → first problem: "empty" (no messages), "bad role" (role not system/user/assistant), "system not first", "empty content" (nothing, or only spaces), "must alternate" (after an optional system message, roles must alternate starting with user), "must end with assistant".`,
sig:"validate(examples)",
setup:R`DATA = [
    [{"role": "system", "content": "Be brief."}, {"role": "user", "content": "Hi"}, {"role": "assistant", "content": "Hello!"}],
    [{"role": "user", "content": "Hi"}, {"role": "user", "content": "Again"}, {"role": "assistant", "content": "Yes"}],
    [{"role": "user", "content": "Q"}],
    [{"role": "user", "content": "Q"}, {"role": "bot", "content": "A"}],
    [],
    [{"role": "user", "content": "Q"}, {"role": "assistant", "content": "  "}],
    [{"role": "user", "content": "Q"}, {"role": "system", "content": "late"}, {"role": "assistant", "content": "A"}],
]`,
T:[["validate(DATA)","([0], {1: 'must alternate', 2: 'must end with assistant', 3: 'bad role', 4: 'empty', 5: 'empty content', 6: 'system not first'})"],["validate([])","([], {})"],["validate(DATA[:1])","([0], {})"]],
h:["Check roles and content for every message first, then the structure."],
sol:R`ROLES = {"system", "user", "assistant"}

def problem(msgs):
    if not msgs:
        return "empty"
    for i, m in enumerate(msgs):
        if m.get("role") not in ROLES:
            return "bad role"
        if m["role"] == "system" and i != 0:
            return "system not first"
        if not str(m.get("content", "")).strip():
            return "empty content"
    turns = msgs[1:] if msgs[0]["role"] == "system" else msgs
    for i, m in enumerate(turns):
        if m["role"] != ("user" if i % 2 == 0 else "assistant"):
            return "must alternate"
    if turns[-1]["role"] != "assistant":
        return "must end with assistant"
    return None

def validate(examples):
    valid, errors = [], {}
    for i, ex in enumerate(examples):
        p = problem(ex)
        if p:
            errors[i] = p
        else:
            valid.append(i)
    return valid, errors`,
why:`Fine-tuning quality depends on clean data: a few malformed or empty examples can teach the model odd habits, and APIs reject files with structural errors. Validate before you pay for a training run.`,
w:["Uploading data and reading the error emails.","Check each conversation's roles, content and turn structure.",["Roles valid","System only first","No empty content","Alternating turns","Ends with the assistant"],"Whitespace-only content is still empty."]});

P({id:"zg10",tp:"ml",c:"llm.agents",t:"Parse a ReAct agent transcript",d:"M",pr:2,p:`A ReAct model writes blocks like <code>Thought: …</code>, <code>Action: tool_name</code>, <code>Action Input: {json}</code>, and eventually <code>Final Answer: …</code>. Write <code>parse_step(text)</code> returning <code>("final", answer)</code> if there's a Final Answer, else <code>("call", tool, args_dict)</code> for the first Action and its JSON input, else <code>("error", message)</code> with message "no action" or "bad json". Without an Action Input the arguments are <code>{}</code>. Strip the spaces around the final answer.`,
sig:"parse_step(text)",
T:[["parse_step('Thought: I need the weather.\\nAction: get_weather\\nAction Input: {\"city\": \"Oslo\"}')","('call', 'get_weather', {'city': 'Oslo'})"],["parse_step('Thought: done\\nFinal Answer: It is 4°C in Oslo.')","('final', 'It is 4°C in Oslo.')"],["[parse_step('Thought: hmm'), parse_step('Action: search\\nAction Input: {query: x}')]","[('error', 'no action'), ('error', 'bad json')]"]],
h:["re.search(r'^Action:\\s*(.+)$', text, re.M) and json.loads for the input."],
sol:R`import json
import re

def parse_step(text):
    m = re.search(r"^Final Answer:\s*(.*)$", text, re.M | re.S)
    if m:
        return ("final", m.group(1).strip())
    a = re.search(r"^Action:\s*(\S+)\s*$", text, re.M)
    if not a:
        return ("error", "no action")
    inp = re.search(r"^Action Input:\s*(.*)$", text, re.M)
    try:
        args = json.loads(inp.group(1)) if inp else {}
    except json.JSONDecodeError:
        return ("error", "bad json")
    return ("call", a.group(1), args)`,
why:`An agent loop is parse → call tool → append observation → repeat. Parsing must be strict and return errors the loop can feed back to the model, instead of crashing or guessing.`,
w:["Splitting on colons everywhere.","Look for the final answer first, then a well-formed action.",["Final Answer wins","Find the Action line","Parse Action Input as JSON","Report errors as data"],"Models produce invalid JSON often; handle it."]});

P({id:"zg11",tp:"ml",c:"llm.mcp",t:"Validate tool arguments against a JSON Schema",d:"M",pr:2,p:`Tools declare their input with JSON Schema. Write <code>check_args(schema, args)</code> supporting <code>type</code> ("object", "string", "integer", "number", "boolean", "array"), <code>properties</code>, <code>required</code>, <code>enum</code>, <code>items</code>, <code>minimum</code>/<code>maximum</code> and <code>additionalProperties: false</code>. Return a sorted list of error strings like <code>"city: required"</code>, <code>"days: expected integer"</code>, <code>"unit: not in enum"</code>, <code>"days: below minimum"</code>, <code>"days: above maximum"</code>, <code>"extra: not allowed"</code> (paths joined with "."; array items as <code>tags.0</code>). If <code>args</code> itself has the wrong type, the path is <code>(root)</code>: <code>"(root): expected object"</code>.`,
sig:"check_args(schema, args)",
setup:R`SCHEMA = {"type": "object", "required": ["city"], "additionalProperties": False, "properties": {
    "city": {"type": "string"}, "days": {"type": "integer", "minimum": 1, "maximum": 14},
    "unit": {"type": "string", "enum": ["C", "F"]}, "tags": {"type": "array", "items": {"type": "string"}}}}`,
T:[["check_args(SCHEMA, {'city': 'Oslo', 'days': 3, 'unit': 'C'})","[]"],["check_args(SCHEMA, {'days': 0, 'unit': 'K', 'extra': 1, 'tags': ['a', 2]})","['city: required', 'days: below minimum', 'extra: not allowed', 'tags.1: expected string', 'unit: not in enum']"],["check_args(SCHEMA, {'city': 'X', 'days': True})","['days: expected integer']"]],
h:["Recurse with a path; remember bool is a subclass of int in Python."],
sol:R`TYPES = {"string": str, "integer": int, "number": (int, float), "boolean": bool, "array": list, "object": dict}

def check_args(schema, args, path=""):
    errs = []
    name = path or "(root)"
    t = schema.get("type")
    if t:
        ok = isinstance(args, TYPES[t]) and not (t in ("integer", "number") and isinstance(args, bool))
        if not ok:
            return [f"{name}: expected {t}"]
    if "enum" in schema and args not in schema["enum"]:
        errs.append(f"{name}: not in enum")
    if "minimum" in schema and args < schema["minimum"]:
        errs.append(f"{name}: below minimum")
    if "maximum" in schema and args > schema["maximum"]:
        errs.append(f"{name}: above maximum")
    if t == "object":
        props = schema.get("properties", {})
        for r in schema.get("required", []):
            if r not in args:
                errs.append(f"{path + '.' if path else ''}{r}: required")
        for k, v in args.items():
            sub = f"{path}.{k}" if path else k
            if k in props:
                errs += check_args(props[k], v, sub)
            elif schema.get("additionalProperties") is False:
                errs.append(f"{sub}: not allowed")
    if t == "array" and "items" in schema:
        for i, v in enumerate(args):
            errs += check_args(schema["items"], v, f"{path}.{i}")
    return sorted(errs)`,
why:`Models sometimes call tools with missing or wrong arguments. Validating against the declared schema and returning precise errors lets the model fix its call instead of the tool crashing.`,
w:["Trusting model-generated arguments.","Walk the schema and the value together, collecting errors with paths.",["Check type","Check enum and range","Objects: required, properties, extras","Arrays: each item"],"True is an int in Python; JSON Schema says it isn't an integer."]});

P({id:"zg12",tp:"ml",c:"llm.hallucination",t:"Which answer sentences are supported by the sources?",d:"M",pr:2,p:`Write <code>grounding(answer, sources, threshold=0.6)</code>. Split the answer into sentences on ". ", "! " or "? " (keep it simple), and take each sentence's content words: lowercase words of 3+ letters not in a small stop list (the, and, for, are, was, with, that, this, from, have, has, its, not, but). A sentence is supported if at least <code>threshold</code> of its content words appear in some single source. Return <code>(score, unsupported_sentences)</code> where score is supported / total rounded to 2.`,
sig:"grounding(answer, sources, threshold=0.6)",
setup:R`SRC = ["The Eiffel Tower was completed in 1889 for the World's Fair in Paris.", "It is 330 metres tall and made of wrought iron."]
ANS = "The Eiffel Tower was completed in 1889. It is made of wrought iron. It was designed by Leonardo da Vinci."`,
T:[["grounding(ANS, SRC)","(0.67, ['It was designed by Leonardo da Vinci.'])"],["grounding('Paris hosted the fair.', SRC)[0]","1.0"],["grounding('', SRC)","(1.0, [])"]],
h:["re.split(r'(?<=[.!?])\\s+', answer.strip()) splits sentences; re.findall(r'[a-z]{3,}', s.lower()) gets words."],
sol:R`import re

STOP = {"the", "and", "for", "are", "was", "with", "that", "this", "from", "have", "has", "its", "not", "but"}

def content(s):
    return {w for w in re.findall(r"[a-z]{3,}", s.lower()) if w not in STOP}

def grounding(answer, sources, threshold=0.6):
    sents = [s for s in re.split(r"(?<=[.!?])\s+", answer.strip()) if s]
    srcs = [content(s) for s in sources]
    bad = []
    for s in sents:
        words = content(s)
        if words and not any(len(words & src) / len(words) >= threshold for src in srcs):
            bad.append(s)
    total = len(sents)
    return (round((total - len(bad)) / total, 2) if total else 1.0), bad`,
why:`A RAG answer should only say what the retrieved sources say. Even a crude overlap check flags invented claims for review; production systems use an NLI model or an LLM judge for the same job.`,
w:["Trusting fluent answers.","Check every sentence against the sources and flag unsupported ones.",["Split sentences","Extract content words","Overlap with each source","Score"],"A sentence with no content words shouldn't count as unsupported."]});

P({id:"zg13",tp:"ml",c:"llm.safety",t:"Redact personal data before sending text to a model",d:"M",pr:2,p:`Write <code>redact(text)</code> replacing emails with <code>[EMAIL]</code>, phone numbers (optional +, then 9–15 digits possibly separated by spaces, dashes or dots) with <code>[PHONE]</code> (a number with more than 15 digits is not a phone number, and neither is a part of it), and card numbers (13–19 digits possibly separated by spaces or dashes) that pass the Luhn check with <code>[CARD]</code>. Check cards first, then emails, then phones. Return <code>(text, counts)</code> with counts a dict of how many of each were replaced (only non-zero).`,
sig:"redact(text)",
setup:R`MSG = "Contact ana.li@example.com or +44 20 7946 0958. Card 4111 1111 1111 1111 expires soon; 4111 1111 1111 1112 is a typo."`,
T:[["redact(MSG)","('Contact [EMAIL] or [PHONE]. Card [CARD] expires soon; 4111 1111 1111 1112 is a typo.', {'CARD': 1, 'EMAIL': 1, 'PHONE': 1})"],["redact('nothing here')","('nothing here', {})"],["redact('mail x@y.io, x@y.io')[1]","{'EMAIL': 2}"]],
h:["Luhn: from the right, double every second digit, subtract 9 if over 9, total % 10 == 0."],
sol:R`import re

def luhn(digits):
    total = 0
    for i, ch in enumerate(reversed(digits)):
        d = int(ch)
        if i % 2:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0

def redact(text):
    counts = {}
    def card(m):
        digits = re.sub(r"\D", "", m.group())
        if 13 <= len(digits) <= 19 and luhn(digits):
            counts["CARD"] = counts.get("CARD", 0) + 1
            return "[CARD]"
        return m.group()
    text = re.sub(r"\b\d(?:[ -]?\d){12,18}\b", card, text)
    def sub(label, pattern, t):
        new, n = re.subn(pattern, f"[{label}]", t)
        if n:
            counts[label] = counts.get(label, 0) + n
        return new
    text = sub("EMAIL", r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text)
    text = sub("PHONE", r"(?<!\d)(?<!\d[ .-])\+?\d(?:[ .-]?\d){8,14}(?![ .-]?\d)", text)
    return text, counts`,
why:`Prompts and logs end up stored by third parties. Redacting personal data before it leaves your system is a basic safety and compliance step; the Luhn check avoids redacting random long numbers.`,
w:["Sending raw user text to every API.","Find PII with patterns plus validation, replace with placeholders.",["Cards with a Luhn check","Emails","Phone numbers","Count replacements"],"Run the card pattern before the phone pattern, or cards get labelled as phones."]});

P({id:"zg14",tp:"ml",c:"llm.reasoning",t:"Extract and grade final answers from reasoning",d:"E",pr:2,p:`Write <code>final_answer(text)</code>: if the text contains "answer is" (case-insensitive), take what follows up to the end of the sentence; otherwise take the last number in the text; strip spaces, a colon right after "answer is", a trailing period, "$" and thousands commas. Return None if nothing is found. Write <code>accuracy(outputs, keys)</code>: the share of outputs whose final answer equals the key (as strings), rounded to 2.`,
sig:"final_answer(text)",st:R`def final_answer(text):
    pass

def accuracy(outputs, keys):
    pass`,
setup:R`OUTS = ["3 apples + 4 apples = 7 apples. The answer is 7.", "Half of 50 is 25, plus 10 gives 35", "So the answer is $1,250.", "I am not sure."]
KEYS = ["7", "35", "1250", "12"]`,
T:[["[final_answer(o) for o in OUTS]","['7', '35', '1250', None]"],["accuracy(OUTS, KEYS)","0.75"],["final_answer('The Answer is: Paris.')","'Paris'"]],
h:["re.search(r'answer is[:\\s]*([^.\\n]+(?:\\.\\d+)?)', text, re.I); fallback re.findall(r'-?\\d[\\d,]*\\.?\\d*', text)."],
sol:R`import re

def clean(s):
    return s.strip().rstrip(".").replace("$", "").replace(",", "").strip()

def final_answer(text):
    m = re.search(r"answer is[:\s]*(.+?)(?:\.\s|\.$|$)", text, re.I)
    if m:
        return clean(m.group(1))
    nums = re.findall(r"-?\d[\d,]*(?:\.\d+)?", text)
    return clean(nums[-1]) if nums else None

def accuracy(outputs, keys):
    hits = sum(final_answer(o) == k for o, k in zip(outputs, keys))
    return round(hits / len(keys), 2)`,
why:`Reasoning benchmarks grade only the final answer, so the extraction rule matters: a sloppy parser can move a score by several points. Self-consistency votes over these extracted answers.`,
w:["Comparing whole outputs to the key.","Extract a normalised final answer, then compare.",["Look for an explicit 'answer is'","Fall back to the last number","Normalise","Count matches"],"'$1,250.' must become '1250'."]});

P({id:"zg15",tp:"ml",c:"llm.multimodal",t:"Fit a video into a token budget",d:"M",pr:2,p:`A model sees video as sampled frames, each costing <code>tokens_per_frame</code>. Write <code>plan_video(duration_s, max_tokens, tokens_per_frame, fps_options=(2, 1, 0.5, 0.25))</code> returning <code>(fps, frames, tokens)</code> for the highest fps whose frame count <code>floor(duration · fps)</code> (at least 1) fits the budget; if none fit, sample evenly with as many frames as fit: fps = frames / duration rounded to 3. Return None if not even one frame fits.`,
sig:"plan_video(duration_s, max_tokens, tokens_per_frame, fps_options=(2, 1, 0.5, 0.25))",
T:[["plan_video(30, 20000, 258)","(2, 60, 15480)"],["plan_video(600, 20000, 258)","(0.128, 77, 19866)"],["plan_video(10, 100, 258)","None"]],
h:["frames = max(1, int(duration * fps)); tokens = frames * tokens_per_frame."],
sol:R`def plan_video(duration_s, max_tokens, tokens_per_frame, fps_options=(2, 1, 0.5, 0.25)):
    for fps in fps_options:
        frames = max(1, int(duration_s * fps))
        if frames * tokens_per_frame <= max_tokens:
            return fps, frames, frames * tokens_per_frame
    frames = max_tokens // tokens_per_frame
    if frames < 1:
        return None
    return round(frames / duration_s, 3), frames, frames * tokens_per_frame`,
why:`Images and video become tokens too, and they're expensive. Choosing a frame rate (or resolution) from the budget is the multimodal version of trimming a long prompt.`,
w:["Sending every frame.","Try frame rates from high to low until the cost fits.",["Frames for each fps","Check the budget","Fall back to even sampling"],"A 10-minute video at 0.25 fps is still 150 frames."]});

P({id:"zg16",tp:"ml",c:"llm.diffusion",t:"DDIM step skipping and classifier-free guidance",d:"M",pr:2,p:`Write <code>ddim_steps(T, n)</code> returning n timesteps evenly spaced from T−1 down to 0: <code>[round((T − 1) · (1 − i / (n − 1))) for i in range(n)]</code> (for n = 1, just [T − 1]). Write <code>cfg(eps_uncond, eps_cond, w)</code> returning <code>eps_uncond + w · (eps_cond − eps_uncond)</code> elementwise, rounded to 3.`,
sig:"ddim_steps(T, n)",st:R`def ddim_steps(T, n):
    pass

def cfg(eps_uncond, eps_cond, w):
    pass`,
T:[["[ddim_steps(1000, 5), ddim_steps(1000, 1)]","[[999, 749, 500, 250, 0], [999]]"],["[cfg([0.1, -0.2], [0.3, 0.1], 1.0), cfg([0.1, -0.2], [0.3, 0.1], 7.5)]","[[0.3, 0.1], [1.6, 2.05]]"],["cfg([1.0], [2.0], 0.0)","[1.0]"]],
h:["w = 1 gives the conditional prediction; w > 1 extrapolates past it."],
sol:R`def ddim_steps(T, n):
    if n == 1:
        return [T - 1]
    return [round((T - 1) * (1 - i / (n - 1))) for i in range(n)]

def cfg(eps_uncond, eps_cond, w):
    return [round(u + w * (c - u), 3) for u, c in zip(eps_uncond, eps_cond)]`,
why:`Diffusion models train on 1000 noise levels but sample with 20–50 by skipping steps (DDIM). Guidance scales above 1 push the image harder toward the prompt at some cost in variety.`,
w:["Running all 1000 denoising steps.","Sample a subset of timesteps; mix conditional and unconditional predictions.",["Evenly spaced timesteps","Extrapolate with weight w"],"w = 0 ignores the prompt entirely."]});

P({id:"zg17",tp:"ml",c:"llm.aicoding",t:"Apply a unified diff from a coding assistant",d:"H",pr:2,p:`Write <code>apply_patch(text, patch)</code>. The patch has hunks starting <code>@@ -a,b +c,d @@</code>, then lines starting with " " (context), "-" (remove) or "+" (add). Lines before the first hunk (like <code>---</code>/<code>+++</code>) are ignored. Apply hunks in order: the old lines (context and removals) must match the text exactly at line a (1-based, adjusted for earlier hunks); raise <code>ValueError("hunk N does not apply")</code> (N from 1) otherwise. Return the new text (lines joined with "\\n").`,
sig:"apply_patch(text, patch)",
setup:R`SRC = "def area(r):\n    return 3.14 * r * r\n\nprint(area(2))"
PATCH = """--- a/geo.py
+++ b/geo.py
@@ -1,2 +1,4 @@
-def area(r):
-    return 3.14 * r * r
+import math
+
+def area(r):
+    return math.pi * r * r
@@ -4,1 +6,1 @@
-print(area(2))
+print(round(area(2), 2))"""
STALE = """@@ -2,1 +2,1 @@
-    return 3 * r * r
+    return 0"""
def stale():
    try:
        apply_patch(SRC, STALE)
    except ValueError as e:
        return str(e)`,
T:[["apply_patch(SRC, PATCH)","'import math\\n\\ndef area(r):\\n    return math.pi * r * r\\n\\nprint(round(area(2), 2))'"],["stale()","'hunk 1 does not apply'"],["apply_patch('a\\nb', '@@ -2,1 +2,2 @@\\n b\\n+c')","'a\\nb\\nc'"]],
h:["Keep an offset = lines added − lines removed so far; old lines start at a − 1 + offset."],
sol:R`import re

def apply_patch(text, patch):
    lines = text.split("\n")
    hunks, cur = [], None
    for ln in patch.split("\n"):
        m = re.match(r"@@ -(\d+)(?:,\d+)? \+\d+(?:,\d+)? @@", ln)
        if m:
            cur = [int(m.group(1)), []]
            hunks.append(cur)
        elif cur is not None and ln[:1] in (" ", "-", "+"):
            cur[1].append(ln)
    offset = 0
    for n, (start, body) in enumerate(hunks, 1):
        old = [l[1:] for l in body if l[0] in " -"]
        new = [l[1:] for l in body if l[0] in " +"]
        at = start - 1 + offset
        if lines[at:at + len(old)] != old:
            raise ValueError(f"hunk {n} does not apply")
        lines[at:at + len(old)] = new
        offset += len(new) - len(old)
    return "\n".join(lines)`,
why:`Coding agents edit files with diffs. Applying them strictly, and refusing a hunk whose context doesn't match, is what prevents an assistant from silently corrupting code it misremembers.`,
w:["Search-and-replace on the first similar line.","Each hunk's old lines must match at a known position; then splice in the new lines.",["Parse hunk headers and bodies","Old = context + removals","New = context + additions","Track the line offset"],"Later hunks' line numbers refer to the original file; adjust by the running offset."]});

P({id:"zg18",tp:"ml",c:"llm.structured",t:"Repair almost-JSON from a model",d:"M",pr:2,p:`Models often wrap JSON in code fences, add text around it, or leave trailing commas. Write <code>repair_json(text)</code>: strip a <code>&#96;&#96;&#96;json … &#96;&#96;&#96;</code> fence if present; take the substring from the first "{" or "[" to the last matching "}" or "]"; remove trailing commas before "}" or "]"; parse with <code>json.loads</code>. Return the parsed value, or raise <code>ValueError</code> if it still doesn't parse.`,
sig:"repair_json(text)",
setup:R`FENCE = chr(96) * 3
def broken():
    try:
        repair_json("no json here")
    except ValueError:
        return "error"`,
T:[["repair_json('Sure! Here it is: {\"name\": \"Ana\", \"tags\": [\"a\", \"b\",],} Hope that helps.')","{'name': 'Ana', 'tags': ['a', 'b']}"],["repair_json(FENCE + 'json\\n[1, 2, 3,]\\n' + FENCE)","[1, 2, 3]"],["broken()","'error'"]],
h:["re.sub(r',\\s*([}\\]])', r'\\1', s) removes trailing commas (careful: also inside strings, acceptable here)."],
sol:R`import json
import re

def repair_json(text):
    fence = chr(96) * 3
    m = re.search(fence + r"(?:json)?\s*(.*?)" + fence, text, re.S)
    if m:
        text = m.group(1)
    starts = [i for i in (text.find("{"), text.find("[")) if i >= 0]
    if not starts:
        raise ValueError("no JSON found")
    start = min(starts)
    end = max(text.rfind("}"), text.rfind("]"))
    s = re.sub(r",\s*([}\]])", r"\1", text[start:end + 1])
    try:
        return json.loads(s)
    except json.JSONDecodeError as e:
        raise ValueError(str(e))`,
why:`Even with JSON mode, model output needs a defensive parser. Repair the common mistakes, validate against a schema, and only then use the data; if parsing still fails, ask the model again with the error.`,
w:["json.loads on the raw reply.","Extract the JSON part, fix common mistakes, then parse.",["Strip code fences","Slice from the first bracket to the last","Remove trailing commas","Parse or raise"],"Don't try to fix everything: unknown damage should fail loudly."]});
