// ==== llm.mcp ====
HZ("xg35",
"MCP is built on JSON-RPC 2.0: every request has an id and a method, every response echoes the id and carries either a result or an error with a standard code. Tool results come back as a list of content blocks, usually text.",
"The version field is the string \"2.0\". Parsing a line of text uses json.loads. A missing tool is None from dict.get. Arguments arrive as a dict, so they are passed with double-star unpacking.",
"Blanks, in order: <code>\"2.0\"</code>, <code>loads</code>, <code>None</code>, <code>**</code>.");
HZ("ng53",
"Protocols evolve, so a connection starts with a handshake: each side states what it supports and they settle on a common version and feature set. Either side then avoids features the other doesn't have.",
"Both functions are set intersections. For versions take the largest common one (date strings compare correctly), or None if there's no overlap. For capabilities sort the common names.",
"<code>common = set(client_versions) &amp; set(server_versions)</code>; <code>return max(common) if common else None</code>. <code>sorted(set(client_caps) &amp; set(server_caps))</code>.");
HZ("ml46",
"MCP servers answer JSON-RPC 2.0 requests: tools/list advertises the available tools and their inputs, tools/call runs one. Responses always carry the request id and either a result or an error with a standard code (−32601 for an unknown method, −32602 for invalid parameters).",
"Build small helpers for success and error responses that include the id. For tools/list, produce name, description and required parameters for each tool, sorted by name. For tools/call, check that the tool exists and every required argument is present, then call it and wrap the result as a text content block. Anything else is an unknown method.",
"<code>ok = lambda r: {'jsonrpc': '2.0', 'id': rid, 'result': r}</code>; <code>err = lambda c, m: {..., 'error': {'code': c, 'message': m}}</code>; list: <code>[{'name': n, 'description': d, 'required': req} for n, (d, req, _) in sorted(tools.items())]</code>; call: validate, then <code>{'content': [{'type': 'text', 'text': str(fn(**args))}]}</code>.");
HZ("zg11",
"Tools declare their arguments with JSON Schema, and a server should validate what the model sends before acting on it: types, required properties, allowed values, ranges, and no unexpected properties. Error messages with paths tell the model exactly what to fix.",
"Recurse with a path. Check the type first (booleans are not numbers) and stop on a mismatch. Then check enum, minimum and maximum. For objects, report missing required properties, recurse into known properties, and report extras when additional properties are forbidden. For arrays, recurse into each item with its index in the path. Sort the errors.",
"<code>TYPES = {'string': str, 'integer': int, 'number': (int, float), ...}</code>; <code>check_args(schema, args, path='')</code>; build sub-paths as <code>f'{path}.{k}' if path else k</code>; collect errors with <code>+=</code> from recursive calls; <code>return sorted(errs)</code>.");
HZ("ng54",
"An MCP server has a lifecycle (initialize before anything else), standard methods for listing and calling tools and reading resources, and two kinds of failure: protocol errors (bad method, invalid parameters) returned as JSON-RPC errors, and tool execution errors returned as a normal result flagged isError so the model can see what went wrong and try again.",
"Store the tools, resources and a ready flag. In handle: return None when the message has no id. Answer initialize and set ready. Reject other requests until ready. For tools/call, look the tool up, then check each declared parameter in sorted order: required ones must be present, and present ones must have the declared type (exclude bool from number and integer). Run the tool inside try/except and wrap the outcome in content blocks.",
"Type check: <code>{'string': str, 'integer': int, 'number': (int, float)}[t]</code> with <code>isinstance</code> and <code>not isinstance(v, bool)</code>. Helpers <code>ok(result)</code> and <code>err(code, message)</code> build responses with the request id. Dispatch with if/elif on the method name.");
// ==== llm.evals ====
HZ("xg36",
"Automated evals start with simple, cheap graders: normalise both strings and compare. Accuracy over a set and per-slice breakdowns (by topic, difficulty or customer type) tell you where a prompt or model change helped or hurt.",
"Only the prediction is normalised in exact, so any reference with capitals or punctuation never matches. In accuracy, round without a digits argument turns 0.667 into 1 and 0.333 into 0.",
"Change <code>normalize(pred) == gold</code> to <code>normalize(pred) == normalize(gold)</code>, and <code>round(... / len(golds))</code> to <code>round(... / len(golds), 3)</code>.");
HZ("ml48",
"Pairwise evaluation asks a judge which of two outputs is better. The win rate counts wins as 1 and ties as half. Judges have position bias (often preferring whichever answer comes first), so good practice judges each pair twice with the order swapped and checks how often the verdict flips.",
"Score each verdict (A = 1, tie = 0.5, B = 0), sum and divide by the count. For position bias, compare the verdicts from the two orderings pair by pair and count disagreements.",
"<code>sum(1 if v == 'A' else 0.5 if v == 'tie' else 0 for v in verdicts) / len(verdicts)</code>; <code>sum(1 for a, b in zip(ab, ba) if a != b) / len(ab)</code>; round both.");
HZ("ml47",
"Question-answering evals often use two scores: exact match after normalisation (strict) and token-level F1 (partial credit for overlapping words). Normalisation removes differences that don't matter: case, punctuation, articles and extra spaces.",
"Normalise by lowercasing, removing punctuation, replacing the articles a/an/the with spaces, and collapsing whitespace. F1 counts the overlap of the token multisets (Counter intersection), computes precision and recall from it, and returns their harmonic mean (0 if no overlap). The overall score averages both metrics across pairs.",
"<code>re.sub(r'[^\\w\\s]', '', s.lower())</code>, then <code>re.sub(r'\\b(a|an|the)\\b', ' ', s)</code>, then <code>' '.join(s.split())</code>. <code>same = sum((Counter(p) &amp; Counter(g)).values())</code>; <code>2 * prec * rec / (prec + rec)</code>.");
HZ("ng55",
"LLM-judge results are only trustworthy if the judge agrees with humans beyond chance, which kappa measures (raw agreement can look high just because most answers pass). Pass rates on small eval sets are noisy: a confidence interval shows the uncertainty, and a two-proportion test says whether a difference between prompt versions is larger than noise.",
"For kappa compute the fraction of positions where the raters agree, then the chance agreement from each label's frequency in each list. For Wilson compute p = k/n and apply the formula. For the z test pool the passes and totals into one rate, compute the standard error √(p(1−p)(1/n1 + 1/n2)) and divide the difference in rates by it.",
"<code>po = sum(x == y) / n</code>; <code>pe = sum(a.count(l) / n * b.count(l) / n for l in set(a) | set(b))</code>. Wilson with <code>denom = 1 + z*z/n</code>. <code>p = (k1 + k2) / (n1 + n2)</code>; <code>se = sqrt(p * (1 - p) * (1/n1 + 1/n2))</code>; <code>z = (k2/n2 - k1/n1) / se</code>.");
// ==== llm.safety ====
HZ("xg38",
"Prompt injection hides instructions in content the model reads (web pages, emails, documents). No prompt fully prevents it, so apps add layers: clearly marking external content as data, and limiting what tools can do, with human confirmation for actions that change things. Anything not explicitly allowed should be denied (least privilege).",
"The replacement turns the escaped form back into a raw bracket instead of escaping raw brackets, so the text can still close the fence. The policy lookup defaults unknown tools to 'read', which allows them; a safe default is to deny.",
"Change <code>text.replace(\"&amp;lt;\", \"&lt;\")</code> to <code>text.replace(\"&lt;\", \"&amp;lt;\")</code>, and <code>policy.get(tool, \"read\")</code> to <code>policy.get(tool)</code> (or any default that ends in \"deny\").");
HZ("ng58",
"Least privilege means an agent gets the narrowest permissions that let it do its job, so a hijacked or confused agent can do limited damage. Scoped grants like resource:action, with wildcards used sparingly, are the usual way to express this.",
"Split the required permission into resource and action. A grant matches if it is identical, or if its resource is the same and its action is the wildcard. Missing permissions are the required ones for which no grant matches.",
"<code>res, act = required.split(':')</code>; <code>any(g == required or g == res + ':*' for g in grants)</code>; <code>sorted(r for r in required_list if not permitted(grants, r))</code>.");
HZ("ml50",
"Untrusted text placed in a prompt should be clearly fenced as data, and the text must not be able to close the fence and pose as instructions. Simple pattern flags can also warn about obvious injection attempts, though attackers easily rephrase them, so they are a signal, not a defence.",
"For fencing, defuse any opening or closing fence tag inside the text (case-insensitive) by escaping its bracket, then wrap the result with the source attribute. For flags, lowercase the text, test each pattern, collect the matching labels in a set and return them sorted.",
"<code>re.sub(r'&lt;(/?untrusted)', r'&amp;lt;\\1', text, flags=re.I)</code>; f-string for the wrapper. Flags: <code>re.search(r'ignore (all )?previous instructions', t)</code>, <code>re.search(r'send.*(password|api key)', t)</code>, <code>'you are now' in t</code>.");
HZ("zg13",
"Before sending user text to an external model, many systems redact personal data: emails, phone numbers and card numbers. Card numbers are checked with the Luhn checksum to avoid redacting random long numbers. Order matters, because a card number also looks like a phone number.",
"Replace card candidates first using a function replacement that strips separators, checks the length and the Luhn checksum, and counts redactions. Then substitute emails, then phone numbers, using subn to count replacements. Only record non-zero counts.",
"Luhn: double every second digit from the right, subtract 9 if over 9, and check the sum mod 10. <code>re.sub(r'\\b\\d(?:[ -]?\\d){12,18}\\b', card, text)</code>; then <code>re.subn</code> for the email and phone patterns, updating counts.");
HZ("ng59",
"Prompt injection becomes a data leak when three things meet in one session: access to private data, exposure to untrusted content that can carry instructions, and a channel to send data out. Since the model can't be trusted to resist injection, the application tracks this state and blocks (or asks a human about) outbound actions once the combination exists.",
"Keep two flags for the session. For each call: unknown tools are denied; external tools are blocked when both flags are set, unless approved; everything else is allowed. After an allowed call, set the flags according to the tool's tags. Blocked and denied calls change nothing.",
"<code>seen_private = seen_untrusted = False</code>; for <code>i, name</code> in enumerate: if name not in tools → 'deny'; tags = tools[name]; if 'external' in tags and both flags and i not in approved → 'block'; else 'allow' and update the flags with <code>'private' in tags</code> / <code>'untrusted' in tags</code>.");
// ==== llm.reasoning ====
HZ("xg39",
"Reasoning improves with more test-time compute, and one cheap way to spend it is to sample several independent chains and take a majority vote. Agreement doubles as a confidence signal. Reasoning models often revise themselves mid-text, so take the last stated answer.",
"Find the last 'Answer:' with the reverse search method. Filter out chains with no answer, count the rest, choose the answer with the highest count (negate the count in the key so alphabetical order breaks ties), and divide its count by the total number of samples.",
"Blanks, in order: <code>rfind</code>, <code>None</code>, <code>-</code>, <code>samples</code>.");
HZ("ml51",
"Self-consistency samples several reasoning chains and takes the majority final answer; the share of chains agreeing is a rough confidence. Use the last 'Answer:' in each chain, since models may revise themselves.",
"Extract each sample's answer by finding the last marker and taking the stripped text after it. Drop samples with no answer, count the rest, find the highest count, and pick the first answer (in sample order) with that count. Agreement is that count over all samples.",
"<code>i = text.rfind('Answer:')</code>; <code>counts = Counter(answers)</code>; <code>best = max(counts.values())</code>; <code>winner = next(a for a in answers if counts[a] == best)</code>; <code>round(best / len(samples), 2)</code>.");
HZ("ng60",
"Voting turns more test-time compute into accuracy, but only when each sample is more likely right than wrong: then the binomial distribution concentrates above one half as n grows. If p is below 0.5, voting makes things worse. Real samples are correlated, so gains are smaller than this idealised model predicts.",
"Sum the binomial probabilities of every count of correct samples that forms a strict majority. For the sample count, try odd values 1, 3, 5, … up to the limit and return the first that reaches the target.",
"<code>sum(math.comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1))</code>. Loop <code>for n in range(1, max_n + 1, 2)</code> with an unrounded helper.");
HZ("zg14",
"Grading reasoning outputs means extracting the final answer reliably: prefer an explicit 'the answer is …' phrase, fall back to the last number, and normalise formatting (currency symbols, thousands separators, trailing periods) before comparing with the key.",
"Search case-insensitively for 'answer is' and capture up to the end of the sentence; otherwise find all numbers and take the last. Clean the result. Accuracy compares cleaned answers with keys as strings and averages.",
"<code>re.search(r'answer is[:\\s]*(.+?)(?:\\.\\s|\\.$|$)', text, re.I)</code>; <code>re.findall(r'-?\\d[\\d,]*(?:\\.\\d+)?', text)</code>; <code>clean</code> strips spaces, a trailing '.', '$' and commas.");
HZ("ng61",
"Problems with a cheap, exact checker can be solved by search: generate candidate steps, explore, and verify the final answer. The same structure (propose, check, backtrack) is what reasoning models learn to do in their chains of thought, and verifiers provide the rewards used to train them. The verifier must be safe: never run arbitrary text with eval.",
"Keep a list of (value, expression) pairs. If one pair is left, check it against the target. Otherwise, for every ordered pair of positions, combine the two values with each operator (skipping division by zero), replace them by the result with a parenthesised expression, and recurse; return as soon as a solution is found. Count every call. For verify, reject any character other than digits, operators and parentheses, then evaluate by tokenising and parsing with precedence using Fractions.",
"Recursive helper <code>go(items)</code> incrementing a counter; ops: <code>a + b</code>, <code>a - b</code>, <code>a * b</code>, <code>a / b</code> if <code>b != 0</code>, expressions <code>'(' + ea + op + eb + ')'</code>. Verify: <code>re.fullmatch(r'[0-9+\\-*/()]+', expr)</code>, tokens via <code>re.findall(r'\\d+|[-+*/()]', expr)</code>, a small recursive-descent parser (expr → term (+|- term)*, term → factor (*|/ factor)*, factor → number | (expr)).");
// ==== llm.multimodal ====
HZ("xg40",
"Multimodal models accept images as another kind of content block. Over JSON APIs, images travel as base64 text (or as URLs or uploaded file references) with their media type. One message can mix several images and text.",
"Lowercase the extension so 'PNG' and 'png' match. base64 encoding produces bytes, which must be decoded to an ASCII string to go into JSON. The question goes in a block of type text, and the message comes from the user.",
"Blanks, in order: <code>lower</code>, <code>decode</code>, <code>\"text\"</code>, <code>\"user\"</code>.");
HZ("ml52",
"Vision models turn an image into a grid of patches, each becoming roughly one token, after shrinking large images to a maximum side length. Token count (and cost) therefore grows with image area, which is why resizing images before sending them saves money.",
"Compute a scale factor that is at most 1 so the longer side fits, scale and round both dimensions (at least 1 pixel each), then count patches along each side with ceiling division and multiply. Cost multiplies tokens per image by the number of images and the price per million.",
"<code>scale = min(1, max_side / max(width, height))</code>; <code>w, h = max(1, round(width * scale)), max(1, round(height * scale))</code>; <code>math.ceil(w / patch) * math.ceil(h / patch)</code>; <code>round(n * tokens * price / 1e6, 4)</code>.");
HZ("zg15",
"Models read video as sampled frames, each costing a fixed number of tokens, so long videos force a lower sampling rate to stay in the context budget. The plan picks the highest frame rate that fits, or spreads as many frames as fit evenly across the video.",
"Try each frame rate from highest to lowest; the frame count is the floor of duration × fps, at least 1; return the first that fits. If none does, use as many frames as the budget allows (integer division) and report the effective rate, or None if not even one frame fits.",
"<code>for fps in fps_options: frames = max(1, int(duration_s * fps))</code>; fits when <code>frames * tokens_per_frame &lt;= max_tokens</code>; fallback <code>frames = max_tokens // tokens_per_frame</code> and <code>round(frames / duration_s, 3)</code>.");
HZ("ng62",
"Contrastive image–text models map both modalities into one embedding space, so zero-shot classification is just retrieval: embed one description per label, compare with the image embedding, and softmax the similarities. The learned temperature (a scale around 100) makes the softmax sharp. Averaging embeddings from several prompt templates gives more robust label vectors.",
"Normalise the image and each label embedding, take dot products, multiply by the scale, and apply a stable softmax. For ensembling, normalise each template embedding, average component-wise, then normalise again. For accuracy, take the label with the highest probability (alphabetical on ties) and compare with the truth.",
"Helper <code>unit(v)</code>; <code>logits = {l: scale * dot(unit(img), unit(e))}</code>; subtract the max, exp, normalise. Ensemble: <code>avg = [sum(col) / len(vs) for col in zip(*map(unit, vs))]</code>, then <code>unit(avg)</code>. Accuracy: <code>min(p, key=lambda l: (-p[l], l))</code>.");
// ==== llm.diffusion ====
HZ("xg41",
"The forward process mixes the clean sample with Gaussian noise: at step t the sample is √ᾱ_t·x₀ + √(1 − ᾱ_t)·ε, where ᾱ_t is the product of (1 − β) up to t. The square roots keep the total variance at 1. A model is trained to predict ε from the noisy sample, and generation runs the process backwards.",
"The running product should multiply the fraction of signal kept at each step, 1 − β, not β itself. The noise coefficient must be the square root of 1 − ᾱ, matching the signal's square root.",
"Change <code>prod *= b</code> to <code>prod *= 1 - b</code>, and <code>(1 - abar) * e</code> to <code>math.sqrt(1 - abar) * e</code>.");
HZ("ng63",
"Running diffusion on full-resolution pixels is very expensive. Latent diffusion first encodes the image with an autoencoder into a much smaller grid (8× smaller per side, a few channels), denoises there, and decodes back to pixels once at the end.",
"The latent shape divides each side by the factor and uses the latent channel count. Compression divides the number of RGB values by the number of latent values. The denoising cost multiplies the latent size by the number of steps.",
"<code>(h // factor, w // factor, channels)</code>; <code>n = (h // factor) * (w // factor) * channels</code>; <code>round(h * w * 3 / n, 1)</code>; <code>n * steps</code>.");
HZ("zg16",
"DDIM sampling skips most timesteps, visiting only n evenly spaced ones, which makes generation many times faster. Classifier-free guidance mixes the model's unconditional and text-conditioned noise predictions, pushing samples further toward the prompt as the weight w grows.",
"Spread n points from T − 1 down to 0 using the given formula (special-case n = 1). For guidance, move from the unconditional prediction toward the conditional one by w times their difference, element by element.",
"<code>[round((T - 1) * (1 - i / (n - 1))) for i in range(n)]</code>; <code>[round(u + w * (c - u), 3) for u, c in zip(eps_uncond, eps_cond)]</code>.");
HZ("ml53",
"The forward diffusion process adds a little Gaussian noise at each step according to a schedule β_t. Because the product ᾱ_t of the kept fractions has a closed form, a noisy sample at any step is √ᾱ_t·x₀ + √(1 − ᾱ_t)·ε, which lets training jump to random noise levels.",
"Loop s from 1 to t computing each β from the linear formula and multiplying ᾱ by 1 − β. Return the square roots of ᾱ and 1 − ᾱ. Applying them combines each clean value with its noise value.",
"<code>beta = beta_start + (beta_end - beta_start) * (s - 1) / (T - 1)</code>; <code>abar *= 1 - beta</code>; <code>round(math.sqrt(abar), 4), round(math.sqrt(1 - abar), 4)</code>; <code>[round(a * x + b * e, 4) ...]</code>.");
HZ("ng64",
"A diffusion model is trained to predict the noise in a noisy sample. Sampling starts from pure noise and repeatedly subtracts the predicted noise (scaled appropriately), adding a little fresh noise except on the last step. With a perfect noise predictor the process lands exactly on the clean sample, which this problem lets you check.",
"Compute α_t and ᾱ_t for the given t from the betas. The step's mean removes β_t/√(1 − ᾱ_t) times the predicted noise from x and divides by √α_t; add σ_t·z unless t is 1. Sampling loops t from T down to 1, calling the predictor on the current x. The oracle inverts the forward formula x_t = √ᾱ·x₀ + √(1 − ᾱ)·ε to recover ε.",
"<code>abar = prod(1 - b for b in bs[:t])</code>; <code>mean = [(xi - bs[t-1] / sqrt(1 - abar) * e) / sqrt(1 - bs[t-1])]</code>; add <code>sqrt(bs[t-1]) * zi</code> if <code>t &gt; 1</code>. Keep an unrounded helper for sample. Oracle: <code>lambda x, t, bs: [(xi - sqrt(abar) * x0i) / sqrt(1 - abar) ...]</code>.");
