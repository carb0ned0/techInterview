// Machine learning, part 2: exercises, new ladder problems and 3-level hints for the remaining lessons
// (recommenders, reinforcement learning, ML system design, features, k-NN and naive Bayes, sequence models).
{
// ---------- ml.recsys ----------
P({id:"xg16",tp:"ml",c:"ml.recsys",t:"Item-to-item recommendations (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`"People who bought this also bought..." in four functions. <code>history</code> maps each user to the set of items they interacted with. <code>item_users(history)</code> inverts it: item → set of users. <code>item_sim(a, b, iu)</code> is the cosine similarity of two items' user sets: |common users| / √(|users of a| · |users of b|), rounded to 3. <code>similar_items(item, iu, n)</code> returns the n other items most similar to <code>item</code> (ties: alphabetical). <code>recall_at_k(recommended, relevant, k)</code> is the share of relevant items found in the first k recommendations, rounded to 3. Fill the blanks.`,
sig:"item_users(history) / item_sim(a, b, iu) / similar_items(item, iu, n) / recall_at_k(recommended, relevant, k)",
st:R`import math

def item_users(history):
    iu = {}
    for user, items in history.items():
        for item in items:
            iu.setdefault(item, set()).add(___)
    return iu

def item_sim(a, b, iu):
    common = len(iu[a] ___ iu[b])
    return round(common / math.sqrt(len(iu[a]) * len(iu[b])), 3)

def similar_items(item, iu, n):
    others = [o for o in iu if o != item]
    return sorted(others, key=lambda o: (___item_sim(item, o, iu), o))[:n]

def recall_at_k(recommended, relevant, k):
    hits = sum(1 for r in recommended[:___] if r in relevant)
    return round(hits / len(relevant), 3)`,
setup:R`H = {"ann": {"tent", "stove", "lamp"}, "bob": {"tent", "stove"}, "cy": {"tent", "boots"}, "dee": {"boots", "socks"}}`,
T:[["sorted(item_users(H)['tent'])","['ann', 'bob', 'cy']"],["item_sim('tent', 'stove', item_users(H))","0.816"],["item_sim('lamp', 'socks', item_users(H))","0.0"],["similar_items('tent', item_users(H), 2)","['stove', 'lamp']"],["similar_items('boots', item_users(H), 1)","['socks']"],["recall_at_k(['a', 'b', 'c', 'd'], {'b', 'd', 'x'}, 3)","0.333"]],
h:["Invert: add the user to the item's set.","Common users are an intersection.","Sort by descending similarity; slice to k."],
hz:["Item-based collaborative filtering says two items are similar when the same users interact with both. Cosine similarity on sets is |A ∩ B| / √(|A|·|B|). Recall@k measures how many of the items a user really wanted appear in the top k.","Inverting the history adds each user to every item they touched. The overlap is the set intersection <code>&amp;</code>. To sort most-similar first, negate the similarity in the key (ties fall back to the name). Recall looks at the first k recommendations only.","Blanks, in order: <code>user</code>, <code>&amp;</code>, <code>-</code>, <code>k</code>."],
sol:R`import math

def item_users(history):
    iu = {}
    for user, items in history.items():
        for item in items:
            iu.setdefault(item, set()).add(user)
    return iu

def item_sim(a, b, iu):
    common = len(iu[a] & iu[b])
    return round(common / math.sqrt(len(iu[a]) * len(iu[b])), 3)

def similar_items(item, iu, n):
    others = [o for o in iu if o != item]
    return sorted(others, key=lambda o: (-item_sim(item, o, iu), o))[:n]

def recall_at_k(recommended, relevant, k):
    hits = sum(1 for r in recommended[:k] if r in relevant)
    return round(hits / len(relevant), 3)`,
why:`This is how "customers also bought" worked at Amazon for years: item-to-item similarity can be precomputed offline, so serving is a quick lookup. Recall@k is the usual offline metric for the candidate-generation stage.`,
w:["Recommend the globally most popular items to everyone.","Invert history to item → users, compare items by cosine of their user sets, and evaluate with recall@k.",["iu[item].add(user)","intersection with &","sort by (−sim, name)","only the first k count"],"Sorting by similarity ascending, which recommends the least related items."]});

P({id:"ng23",tp:"ml",c:"ml.recsys",t:"A popularity baseline recommender",d:"E",pr:1,
p:`Every recommender should be compared with the simplest one: recommend the most popular items the user hasn't seen. <code>events</code> is a list of <code>(user, item)</code> interactions (repeats count). Write <code>popular(events, user, n)</code> returning the n items with the most interactions overall that <code>user</code> has never interacted with, ties broken alphabetically. It also works for a brand-new user (cold start): they've seen nothing.`,
sig:"popular(events, user, n)",st:R`def popular(events, user, n):
    pass`,
cons:["0 ≤ len(events) ≤ 10⁶","1 ≤ n ≤ 100"],
setup:R`E = [("a", "x"), ("b", "x"), ("c", "x"), ("a", "y"), ("b", "y"), ("c", "z"), ("d", "w"), ("d", "z")]`,
T:[["popular(E, 'a', 2)","['z', 'w']"],["popular(E, 'new', 3)","['x', 'y', 'z']"],["popular(E, 'c', 5)","['y', 'w']"],["popular([], 'a', 2)","[]"]],
h:["Count items, collect the user's seen set, then sort."],
hz:["A popularity baseline ignores personal taste and ranks items by how often anyone used them. It's the cold-start fallback for new users and the bar any personalised model must beat.","Count interactions per item with a <code>Counter</code>. Collect the set of items this user has touched. Keep the unseen items and sort them by count descending, then by name.","<code>counts = Counter(i for _, i in events)</code>; <code>seen = {i for u, i in events if u == user}</code>; <code>sorted((i for i in counts if i not in seen), key=lambda i: (-counts[i], i))[:n]</code>."],
sol:R`from collections import Counter

def popular(events, user, n):
    counts = Counter(i for _, i in events)
    seen = {i for u, i in events if u == user}
    return sorted((i for i in counts if i not in seen), key=lambda i: (-counts[i], i))[:n]`,
why:`Popularity is a surprisingly strong baseline, and it's what most systems show new users. A collaborative model that can't beat it on recall@k isn't adding value yet.`,
w:["Start with a complex model and no baseline.","Rank unseen items by global interaction count.",["Counter over items","exclude the user's seen items","sort by (−count, name)"],"Recommending items the user already has."]});

P({id:"ng24",tp:"ml",c:"ml.recsys",t:"Matrix factorisation with SGD",d:"H",pr:2,
p:`Learn a k-dimensional vector for every user and item so that their dot product predicts the rating. Ratings are a list of <code>(user, item, rating)</code>. Initialise every user vector to <code>[0.1] * k</code> and the item vector for the j-th distinct item (in order of first appearance) to <code>[0.1 * (j + 1)] * k</code>. For each epoch, go through the ratings in order: err = r − p·q; then update both vectors from their old values: p += lr·(err·q − reg·p) and q += lr·(err·p − reg·q). Write <code>factorise(ratings, k, lr, reg, epochs)</code> returning <code>(P, Q)</code> dicts, and <code>predict(P, Q, user, item)</code> rounded to 2. Write <code>rmse(P, Q, ratings)</code> rounded to 3.`,
sig:"factorise(ratings, k, lr, reg, epochs) / predict(P, Q, user, item) / rmse(P, Q, ratings)",st:R`def factorise(ratings, k, lr, reg, epochs):
    pass

def predict(P, Q, user, item):
    pass

def rmse(P, Q, ratings):
    pass`,
cons:["1 ≤ len(ratings) ≤ 10⁴","1 ≤ k ≤ 20","epochs ≤ 500"],
setup:R`R = [("ann", "matrix", 5), ("ann", "titanic", 1), ("bob", "matrix", 4), ("bob", "alien", 5), ("cy", "titanic", 5), ("cy", "notebook", 4), ("dan", "alien", 4), ("dan", "matrix", 5)]`,
T:[["predict(*factorise(R, 2, 0.05, 0.02, 0), 'ann', 'matrix')","0.02"],["rmse(*factorise(R, 2, 0.05, 0.02, 0), R)","4.276"],["rmse(*factorise(R, 2, 0.05, 0.02, 300), R) < 0.5","True"],["predict(*factorise(R, 2, 0.05, 0.02, 300), 'ann', 'matrix')","4.77"],["predict(*factorise(R, 2, 0.05, 0.02, 300), 'bob', 'matrix') > predict(*factorise(R, 2, 0.05, 0.02, 300), 'bob', 'titanic')","True"]],
h:["Copy the old user vector before updating, so the item update uses it."],
hz:["Matrix factorisation models the rating matrix as P·Qᵀ: each user and item gets a short vector of latent factors, and a dot product predicts the rating. SGD minimises squared error plus an L2 penalty, one rating at a time, and it only needs the observed ratings.","Set up the initial vectors (users all equal, items different by order of first appearance). For each rating compute the error with the current vectors, then update the user and the item using each other's values from before this update. Prediction is the dot product; RMSE is over the given ratings.","Loop epochs → for (u, i, r): <code>p, q = P[u], Q[i]</code>; <code>err = r - dot(p, q)</code>; <code>P[u] = [pf + lr*(err*qf - reg*pf)]</code>; <code>Q[i] = [qf + lr*(err*pf - reg*qf)]</code> using the old <code>p</code>. <code>rmse</code>: square root of the mean squared error, rounded."],
sol:R`import math

def factorise(ratings, k, lr, reg, epochs):
    P, Q = {}, {}
    for u, i, _ in ratings:
        P.setdefault(u, [0.1] * k)
        if i not in Q:
            Q[i] = [0.1 * (len(Q) + 1)] * k
    for _ in range(epochs):
        for u, i, r in ratings:
            p, q = P[u], Q[i]
            err = r - sum(a * b for a, b in zip(p, q))
            P[u] = [pf + lr * (err * qf - reg * pf) for pf, qf in zip(p, q)]
            Q[i] = [qf + lr * (err * pf - reg * qf) for pf, qf in zip(p, q)]
    return P, Q

def predict(P, Q, user, item):
    return round(sum(a * b for a, b in zip(P[user], Q[item])), 2)

def rmse(P, Q, ratings):
    return round(math.sqrt(sum((r - sum(a * b for a, b in zip(P[u], Q[i]))) ** 2 for u, i, r in ratings) / len(ratings)), 3)`,
why:`This is the model that won the Netflix Prize era and the ancestor of two-tower retrieval: users and items become embeddings, and "how much will this user like this item" becomes a dot product, which approximate nearest-neighbour search can serve at scale.`,
w:["Store the full user × item matrix and fill gaps with averages.","Learn short user and item vectors whose dot products match the observed ratings, by SGD with L2 regularisation.",["init users 0.1, items 0.1·(j+1)","err = r − p·q","update p and q from the old values","predict = dot product"],"Updating q with the already-updated p, which changes the algorithm (and the numbers)."]});

PX("ml22",{cons:["Up to 1,000 users and 10,000 items","ratings are positive numbers"],hz:[
"User-based collaborative filtering recommends what similar users liked. Similarity between two users is the cosine of their rating vectors (missing ratings count as 0). A predicted score for an item is the similarity-weighted average of the neighbours' ratings for it.",
"Compute the cosine between the target user and every other user and keep the top k (ties by name). Candidate items are those any neighbour rated and the user hasn't. For each, average the neighbours' ratings weighted by similarity, using only neighbours who rated it.",
"Write <code>cos(a, b)</code> over the union of items. <code>sims = sorted(((cos, u) ...), key=(-sim, name))[:k]</code>. For each candidate item compute Σ s·r / Σ s over neighbours that rated it. Sort by (−score, item) and return the first n names."]});
PX("ml23",{cons:["1 ≤ k","relevant is non-empty"],hz:[
"Precision@k is the share of the top k that's relevant; recall@k is the share of relevant items in the top k. NDCG@k rewards relevant items near the top: DCG adds 1 / log₂(position + 1) for each hit, divided by the best possible DCG.",
"Mark each of the first k recommendations as hit (1) or miss (0). Precision divides hits by k, recall by the number of relevant items. The ideal DCG puts all relevant items first: sum 1 / log₂(i + 2) for i up to min(k, |relevant|).",
"<code>hits = [1 if item in relevant else 0 for item in recommended[:k]]</code>; <code>dcg = sum(h / log2(i + 2))</code>; <code>ideal = sum(1 / log2(i + 2) for i in range(min(k, len(relevant))))</code>; return the three values rounded to 3."]});

// ---------- ml.rl ----------
P({id:"xg17",tp:"ml",c:"ml.rl",t:"Fix the reinforcement learning helpers",d:"E",pr:1,kind:"bug",
p:`Three building blocks of RL. <code>discounted_return(rewards, gamma)</code> is r₀ + γ·r₁ + γ²·r₂ + …, rounded to 3. <code>epsilon_greedy(q_values, epsilon, u, j)</code> picks an action from a list of values: if the random number <code>u</code> (in [0, 1)) is below epsilon it explores and returns the action index <code>j</code> (given, so the function is testable); otherwise it exploits and returns the index of the highest value (ties: the lowest index). <code>q_update(q, reward, next_best, alpha, gamma, done)</code> returns the new Q-value q + α·(target − q), where target = reward if done else reward + γ·next_best, rounded to 3. The code has three bugs. Find and fix them.`,
sig:"discounted_return(rewards, gamma) / epsilon_greedy(q_values, epsilon, u, j) / q_update(...)",
st:R`def discounted_return(rewards, gamma):
    return round(sum(r * gamma ** (t + 1) for t, r in enumerate(rewards)), 3)

def epsilon_greedy(q_values, epsilon, u, j):
    if u > epsilon:
        return j
    return max(range(len(q_values)), key=lambda a: (q_values[a], -a))

def q_update(q, reward, next_best, alpha, gamma, done):
    target = reward + gamma * next_best
    return round(q + alpha * (target - q), 3)`,
T:[["discounted_return([1, 1, 1], 0.5)","1.75"],["discounted_return([0, 0, 10], 0.9)","8.1"],["epsilon_greedy([0.2, 0.9, 0.9], 0.1, 0.5, 0)","1"],["epsilon_greedy([0.2, 0.9], 0.1, 0.05, 0)","0"],["q_update(0.0, 1.0, 5.0, 0.5, 0.9, False)","2.75"],["q_update(2.0, 10.0, 5.0, 0.5, 0.9, True)","6.0"],["q_update(1.0, 0.0, 0.0, 1.0, 0.9, False)","0.0"]],
h:["The first reward isn't discounted.","Explore when u is below epsilon.","A terminal step has no future value."],
hz:["The return weights a reward t steps away by γᵗ, so the immediate reward has weight 1. ε-greedy explores with probability ε and otherwise takes the best-known action. A Q-learning target is the reward plus the discounted best next value, except at the end of an episode.","The exponent is off by one (t + 1 instead of t). The exploration test is reversed: it explores when u is above ε, which is most of the time. The update ignores <code>done</code>, so terminal steps still add γ·next_best.","Use <code>gamma ** t</code>, test <code>u &lt; epsilon</code>, and set <code>target = reward if done else reward + gamma * next_best</code>."],
sol:R`def discounted_return(rewards, gamma):
    return round(sum(r * gamma ** t for t, r in enumerate(rewards)), 3)

def epsilon_greedy(q_values, epsilon, u, j):
    if u < epsilon:
        return j
    return max(range(len(q_values)), key=lambda a: (q_values[a], -a))

def q_update(q, reward, next_best, alpha, gamma, done):
    target = reward if done else reward + gamma * next_best
    return round(q + alpha * (target - q), 3)`,
why:`Discounting, exploration and the bootstrapped Q target are the three ideas behind tabular Q-learning, DQN and, in a different form, the RL used to fine-tune language models. A missing done check is a common real bug: it lets value leak past the end of an episode.`,
w:["Treat all rewards equally and always act greedily.","Discount by γᵗ, explore with probability ε, and bootstrap only from non-terminal states.",["gamma ** t","u < epsilon explores","target = reward when done"],"Exploring most of the time because the comparison is flipped; the agent never exploits what it learned."]});

P({id:"ng25",tp:"ml",c:"ml.rl",t:"Returns for every step of an episode",d:"E",pr:1,
p:`Monte Carlo RL methods (and REINFORCE) need the return G_t from every time step of a finished episode: G_t = r_t + γ·G_{t+1}, with G after the last step equal to 0. Write <code>returns(rewards, gamma)</code> returning the list of G_t for every t, rounded to 3. Compute it in one backward pass.`,
sig:"returns(rewards, gamma)",st:R`def returns(rewards, gamma):
    pass`,
cons:["0 ≤ len(rewards) ≤ 10⁵","0 ≤ gamma ≤ 1"],
T:[["returns([1, 1, 1], 0.5)","[1.75, 1.5, 1.0]"],["returns([0, 0, 10], 0.9)","[8.1, 9.0, 10.0]"],["returns([], 0.9)","[]"],["returns([1, -1, 2], 1.0)","[2.0, 1.0, 2.0]"]],
h:["Walk the rewards from the end."],
hz:["The return from step t is the reward now plus the discounted return from the next step. That recursion means the last step's return is just its reward, and earlier returns build on later ones.","Start with G = 0 after the episode. Walk the rewards backward, updating G = r + γ·G and recording it. The values come out in reverse order, so reverse the list at the end.","<code>g, out = 0.0, []</code>; for r in reversed(rewards): <code>g = r + gamma * g</code>; append <code>round(g, 3)</code>; return <code>out[::-1]</code>."],
sol:R`def returns(rewards, gamma):
    g, out = 0.0, []
    for r in reversed(rewards):
        g = r + gamma * g
        out.append(round(g, 3))
    return out[::-1]`,
why:`Computing returns backward is O(n) instead of O(n²). It's the first step of REINFORCE and the reason a distant reward still gives credit (shrunk by γ per step) to early actions.`,
w:["Recompute a full discounted sum from every step (O(n²)).","One backward pass: G = r + γ·G.",["G = 0 after the end","walk backward","reverse at the end"],"Forgetting to reverse, so the returns are listed from the last step to the first."]});

PX("ml24",{cons:["Up to 10⁴ transitions"],hz:[
"Q-learning learns the value of each (state, action) pair by repeatedly moving Q(s, a) toward a target: the reward plus γ times the best Q-value available from the next state (just the reward if the episode ended).",
"First collect which actions appear with each state, and start all those Q-values at 0. Then process the transitions in order: compute the best next value (0 if the next state has no known actions), build the target, and move Q(s, a) by α × (target − Q(s, a)).",
"Build <code>actions[s]</code>, init <code>Q</code>; for each (s, a, r, s2, done): <code>future = max((Q[(s2, b)] for b in actions.get(s2, ())), default=0.0)</code>; target; update. Return the Q dict sorted by key with values rounded to 3."]});
PX("za10",{cons:["Up to 100 states","0 ≤ gamma < 1, or episodes always terminate"],hz:[
"Value iteration repeatedly applies the Bellman optimality update V(s) = max over actions of Σ p·(r + γ·V(s′)) until values stop changing. The greedy policy then picks, in each state, the action with the highest expected value.",
"Keep V for every state (terminal states stay 0). Each sweep computes a new V from the old one for every state, then measures the biggest change; stop when it's below eps. Finally evaluate each action's Q-value with the converged V and pick the best (alphabetical on ties).",
"Write <code>q(s, a, V) = Σ p·(r + gamma·V[n])</code>; loop: <code>newV = {s: max(q) or 0.0}</code>, <code>delta</code>, replace V, break if small. Policy: <code>min(acts, key=lambda a: (-round(q(s, a, V), 9), a))</code>. Return rounded values and the policy."]});

// ---------- ml.mlsd ----------
P({id:"xg18",tp:"ml",c:"ml.mlsd",t:"Split, measure, serve and monitor (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four checks from an ML system design. <code>time_split(rows, cutoff)</code> sends rows (dicts with a <code>"ts"</code> key) with ts before the cutoff to train and the rest to test, so the model is tested on the future. <code>recall_at_k(ranked, relevant, k)</code> is the share of relevant items in the top k (rounded to 3). <code>p95(latencies)</code> returns the 95th-percentile latency using the nearest-rank method: sort, then take the value at position ⌈0.95·n⌉ (1-based). <code>drift(train_mean, train_std, live_values, z=3)</code> returns True when the live mean is more than z standard deviations from the training mean. Fill the blanks.`,
sig:"time_split(rows, cutoff) / recall_at_k(ranked, relevant, k) / p95(latencies) / drift(...)",
st:R`import math

def time_split(rows, cutoff):
    train = [r for r in rows if r["ts"] ___ cutoff]
    test = [r for r in rows if r["ts"] >= cutoff]
    return train, test

def recall_at_k(ranked, relevant, k):
    return round(len(set(ranked[:k]) & relevant) / len(___), 3)

def p95(latencies):
    s = sorted(latencies)
    return s[math.___(0.95 * len(s)) - 1]

def drift(train_mean, train_std, live_values, z=3):
    live_mean = sum(live_values) / len(live_values)
    return abs(live_mean - train_mean) > z * ___`,
T:[["[r['ts'] for r in time_split([{'ts': 3}, {'ts': 1}, {'ts': 5}], 3)[0]]","[1]"],["recall_at_k(['a', 'b', 'c'], {'a', 'c', 'z', 'y'}, 2)","0.25"],["p95(list(range(1, 101)))","95"],["p95([10, 200, 30, 40])","200"],["p95([5])","5"],["drift(50, 10, [52, 49, 51])","False"],["drift(50, 2, [60, 61, 59])","True"]],
h:["Training data must come strictly before the cutoff.","Recall divides by the number of relevant items.","Round up for the nearest rank; compare with z standard deviations."],
hz:["Production ML lives on time: you train on the past and are judged on the future. Retrieval stages are measured with recall@k. Latency budgets are stated as tail percentiles (p95, p99), not averages. A simple drift check compares a live statistic with the training distribution.","The train side keeps timestamps strictly less than the cutoff. Recall's denominator is the relevant set. The nearest-rank percentile rounds 0.95·n up with <code>ceil</code>. Drift compares the gap with z times the training standard deviation.","Blanks, in order: <code>&lt;</code>, <code>relevant</code>, <code>ceil</code>, <code>train_std</code>."],
sol:R`import math

def time_split(rows, cutoff):
    train = [r for r in rows if r["ts"] < cutoff]
    test = [r for r in rows if r["ts"] >= cutoff]
    return train, test

def recall_at_k(ranked, relevant, k):
    return round(len(set(ranked[:k]) & relevant) / len(relevant), 3)

def p95(latencies):
    s = sorted(latencies)
    return s[math.ceil(0.95 * len(s)) - 1]

def drift(train_mean, train_std, live_values, z=3):
    live_mean = sum(live_values) / len(live_values)
    return abs(live_mean - train_mean) > z * train_std`,
why:`These four numbers come up in every ML design interview: a leak-free split, an offline metric for the retrieval stage, a tail-latency budget for serving, and a monitor that tells you when the world has moved away from your training data.`,
w:["Random split, accuracy only, average latency, no monitoring.","Split by time, measure recall@k, budget p95 latency, alert on drift.",["ts < cutoff for train","divide by len(relevant)","ceil(0.95·n) − 1 as the index","gap > z·std"],"Reporting mean latency: a few very slow requests hide behind a good average."]});

P({id:"ng26",tp:"ml",c:"ml.mlsd",t:"Back-of-the-envelope serving capacity",d:"E",pr:1,
p:`Before choosing a model, estimate the load. Write <code>capacity(dau, req_per_user, peak_factor, qps_per_server, headroom=0.7)</code>: the average QPS is dau × req_per_user / 86,400; peak QPS is average × peak_factor; each server should run at most <code>headroom</code> of its capacity, so servers = ⌈peak / (qps_per_server × headroom)⌉. Return <code>(avg_qps, peak_qps, servers)</code> with the two rates rounded to 1. Write <code>max_model_ms(budget_ms, other_ms)</code> returning how many milliseconds are left for the model after the other steps in the request path (never below 0); <code>other_ms</code> is a list with the time of each other step, so <code>max_model_ms(100, [30, 20])</code> is 50.`,
sig:"capacity(dau, req_per_user, peak_factor, qps_per_server, headroom=0.7) / max_model_ms(budget_ms, other_ms)",st:R`def capacity(dau, req_per_user, peak_factor, qps_per_server, headroom=0.7):
    pass

def max_model_ms(budget_ms, other_ms):
    pass`,
cons:["1 ≤ dau ≤ 10¹⁰","qps_per_server > 0","0 < headroom ≤ 1"],
T:[["capacity(10_000_000, 20, 3, 500)","(2314.8, 6944.4, 20)"],["capacity(86_400, 1, 1, 10, 1.0)","(1.0, 1.0, 1)"],["capacity(1_000, 1, 2, 1000)","(0.0, 0.0, 1)"],["max_model_ms(200, [20, 35, 15])","130"],["max_model_ms(50, [30, 40])","0"]],
h:["There are 86,400 seconds in a day; round servers up."],
hz:["Capacity planning turns daily users into requests per second: total daily requests divided by seconds per day gives the average, and traffic peaks at a few times the average. You never run servers at 100%, so divide by a headroom factor. A latency budget is shared by every step in the request path.","Average QPS = dau × requests per user / 86,400; multiply by the peak factor; divide by the usable QPS per server (capacity × headroom) and round up with <code>ceil</code>. For the latency budget, subtract the sum of the other steps and clamp at 0.","<code>avg = dau * req / 86400</code>; <code>peak = avg * peak_factor</code>; <code>servers = ceil(peak / (qps_per_server * headroom))</code>; return rounded rates and servers. <code>max_model_ms = max(0, budget - sum(other_ms))</code>."],
sol:R`import math

def capacity(dau, req_per_user, peak_factor, qps_per_server, headroom=0.7):
    avg = dau * req_per_user / 86400
    peak = avg * peak_factor
    return round(avg, 1), round(peak, 1), math.ceil(peak / (qps_per_server * headroom))

def max_model_ms(budget_ms, other_ms):
    return max(0, budget_ms - sum(other_ms))`,
why:`10 million users making 20 requests a day is about 2,300 QPS on average and 7,000 at peak. Numbers like these decide whether a heavy model can run on every request or must be precomputed, cached, or used only on a shortlist.`,
w:["Pick a model first and discover the load later.","Daily requests → average QPS → peak QPS → servers with headroom; latency budget minus other steps.",["÷ 86,400","× peak factor","÷ (capacity × headroom), round up","budget − Σ other steps, ≥ 0"],"Sizing for the average instead of the peak, so the system falls over every evening."]});

P({id:"ng27",tp:"ml",c:"ml.mlsd",t:"Two-stage ranking with a diversity rule",d:"H",pr:2,
p:`A feed is served in stages. Items are dicts with <code>id</code>, <code>author</code>, <code>emb</code> (a vector) and <code>value</code>. Write <code>serve(user_emb, items, k, n, max_per_author, p_click)</code>: (1) <b>retrieval</b>: keep the k items with the highest dot product with <code>user_emb</code> (ties: smaller id); (2) <b>ranking</b>: score each kept item as p_click(item) × item["value"], where <code>p_click</code> is a function you're given; (3) <b>re-ranking</b>: walk the items by score descending (ties: smaller id) and take an item only if fewer than <code>max_per_author</code> items by its author have been taken; stop at n items. Return the list of ids.`,
sig:"serve(user_emb, items, k, n, max_per_author, p_click)",st:R`def serve(user_emb, items, k, n, max_per_author, p_click):
    pass`,
cons:["len(items) ≤ 10⁵","1 ≤ n ≤ k","1 ≤ max_per_author"],
setup:R`ITEMS = [
    {"id": 1, "author": "a", "emb": [1, 0], "value": 1.0},
    {"id": 2, "author": "a", "emb": [0.9, 0.1], "value": 3.0},
    {"id": 3, "author": "a", "emb": [0.8, 0.2], "value": 2.0},
    {"id": 4, "author": "b", "emb": [0.7, 0.3], "value": 1.5},
    {"id": 5, "author": "c", "emb": [0, 1], "value": 9.0},
    {"id": 6, "author": "b", "emb": [0.6, 0.4], "value": 0.5},
]
PC = lambda item: 0.1 * item["id"]`,
T:[["serve([1, 0], ITEMS, 4, 3, 5, PC)","[2, 3, 4]"],["serve([1, 0], ITEMS, 4, 3, 1, PC)","[2, 4]"],["serve([1, 0], ITEMS, 6, 2, 1, PC)","[5, 2]"],["serve([0, 1], ITEMS, 2, 2, 1, PC)","[5, 6]"]],
h:["Do the three stages one after another, each on the previous stage's output."],
hz:["Large recommenders can't run a heavy model on millions of items, so they retrieve a few hundred candidates cheaply (embedding dot products, ANN search), rank those with a better model, then apply business rules such as diversity in a final re-ranking pass.","Retrieval sorts all items by (−dot, id) and keeps k. Ranking computes p_click × value for those k. Re-ranking walks them by (−score, id) and uses a per-author counter to skip authors who have hit the cap, stopping once n items are chosen.","<code>cands = sorted(items, key=lambda it: (-dot(user_emb, it['emb']), it['id']))[:k]</code>; <code>ranked = sorted(cands, key=lambda it: (-p_click(it) * it['value'], it['id']))</code>; loop with a <code>Counter</code> of authors, append ids, break at n."],
sol:R`from collections import Counter

def serve(user_emb, items, k, n, max_per_author, p_click):
    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))
    cands = sorted(items, key=lambda it: (-dot(user_emb, it["emb"]), it["id"]))[:k]
    ranked = sorted(cands, key=lambda it: (-p_click(it) * it["value"], it["id"]))
    taken, per = [], Counter()
    for it in ranked:
        if per[it["author"]] < max_per_author:
            taken.append(it["id"])
            per[it["author"]] += 1
            if len(taken) == n:
                break
    return taken`,
why:`Item 5 has the highest value but never appears for this user because retrieval didn't fetch it: what the first stage misses, no later stage can fix. The author cap shows why re-ranking exists: the best-scoring list is often too repetitive.`,
w:["Score every item with the heavy model.","Retrieve top k by dot product, rank by expected value, re-rank with a per-author cap.",["sort by (−dot, id), keep k","score = p_click × value","walk by (−score, id) with an author counter","stop at n"],"Applying the diversity cap before ranking, which keeps the wrong items from each author."]});

PX("ml25",{cons:["Up to 10⁵ examples","times are comparable numbers"],hz:[
"Label leakage means a feature carries information that only exists after the moment of prediction. Comparing each feature's 'known at' time with the example's prediction time finds such features. A time-based split trains on the past and tests on the future, as production will.",
"For every example and every feature, flag the feature if its known time is later than the prediction time; collect the flagged names in a set so each appears once. For the split, compare each example's prediction time with the cutoff.",
"<code>bad = set()</code>; nested loop over examples and <code>features.items()</code>; add when <code>known &gt; predict_time</code>; return <code>sorted(bad)</code>. <code>time_split</code>: two list comprehensions with <code>&lt; cutoff</code> and <code>&gt;= cutoff</code>."]});
PX("za11",{cons:["len(edges) ≥ 2","both samples non-empty"],hz:[
"The Population Stability Index compares two distributions over the same bins: PSI = Σ (actual% − expected%) · ln(actual% / expected%). Rules of thumb: below 0.1 stable, 0.1–0.25 a moderate shift, above that real drift.",
"Turn each sample into bin proportions: find each value's bin with <code>bisect_right(edges, x) − 1</code>, clamping the top edge into the last bin, then divide counts by the sample size and replace zeros with 0.0001 so the log is defined. Then sum the PSI terms.",
"Write <code>proportions(xs, edges)</code> with bisect and clamping; <code>psi</code> zips the two proportion lists and sums <code>(a - e) * log(a / e)</code>, rounded to 4. <code>verdict</code> is two comparisons."]});

// ---------- ml.features ----------
P({id:"xg19",tp:"ml",c:"ml.features",t:"Fix the feature transforms",d:"E",pr:1,kind:"bug",
p:`Four common feature transforms. <code>log1p_all(xs)</code> returns ln(1 + x) for skewed counts, rounded to 3. <code>min_max(xs)</code> scales values to [0, 1] using the min and max (all 0.0 if they're equal), rounded to 3. <code>hour_cycle(h)</code> encodes an hour 0–23 as <code>(sin, cos)</code> of 2π·h/24, rounded to 3, so 23:00 and 00:00 end up close. <code>impute(xs)</code> replaces <code>None</code> with the median of the known values and returns <code>(values, missing_flags)</code> where each flag is 1 if the value was missing. The code has three bugs. Find and fix them.`,
sig:"log1p_all(xs) / min_max(xs) / hour_cycle(h) / impute(xs)",
st:R`import math

def log1p_all(xs):
    return [round(math.log(x), 3) for x in xs]

def min_max(xs):
    lo, hi = min(xs), max(xs)
    if hi == lo:
        return [0.0] * len(xs)
    return [round((x - lo) / (hi - lo), 3) for x in xs]

def hour_cycle(h):
    a = 2 * math.pi * h / 12
    return round(math.sin(a), 3) + 0.0, round(math.cos(a), 3) + 0.0

def impute(xs):
    known = sorted(x for x in xs if x is not None)
    n = len(known)
    med = known[n // 2] if n % 2 else (known[n // 2 - 1] + known[n // 2]) / 2
    return [med if x is None else x for x in xs], [1 if x is not None else 0 for x in xs]`,
T:[["log1p_all([0, 9])","[0.0, 2.303]"],["min_max([10, 20, 15])","[0.0, 1.0, 0.5]"],["min_max([3, 3])","[0.0, 0.0]"],["hour_cycle(6)","(1.0, 0.0)"],["hour_cycle(0)","(0.0, 1.0)"],["impute([4, None, 1, 10])","([4, 4, 1, 10], [0, 1, 0, 0])"],["impute([None, 2, 3])","([2.5, 2, 3], [1, 0, 0])"]],
h:["log(0) is undefined: that's why the 1 is there.","A full cycle is 24 hours.","The flag marks missing values."],
hz:["Skewed counts are tamed with log(1 + x), which also works at 0. Cyclical features (hour, weekday) are encoded as a point on a circle so the end wraps to the start. Imputing missing values should keep a flag, because missingness itself is often informative.","<code>log1p_all</code> uses ln(x), which fails at 0. <code>hour_cycle</code> divides by 12, so the circle repeats twice a day and 0:00 and 12:00 collide. <code>impute</code>'s flag is inverted: it marks the known values.","Use <code>math.log1p(x)</code> (or <code>log(1 + x)</code>), divide by 24, and flag with <code>1 if x is None else 0</code>."],
sol:R`import math

def log1p_all(xs):
    return [round(math.log1p(x), 3) for x in xs]

def min_max(xs):
    lo, hi = min(xs), max(xs)
    if hi == lo:
        return [0.0] * len(xs)
    return [round((x - lo) / (hi - lo), 3) for x in xs]

def hour_cycle(h):
    a = 2 * math.pi * h / 24
    return round(math.sin(a), 3) + 0.0, round(math.cos(a), 3) + 0.0

def impute(xs):
    known = sorted(x for x in xs if x is not None)
    n = len(known)
    med = known[n // 2] if n % 2 else (known[n // 2 - 1] + known[n // 2]) / 2
    return [med if x is None else x for x in xs], [1 if x is None else 0 for x in xs]`,
why:`Each transform encodes domain knowledge the model can't easily discover: counts are multiplicative (log), hours wrap around (sin/cos), and a missing value means something. In production these must be fitted on training data and applied identically at serving time.`,
w:["Feed raw columns to the model.","log1p for counts, min-max for ranges, sin/cos for cycles, median plus a flag for missing values.",["log1p handles 0","2π·h/24","flag = 1 when missing"],"Encoding the hour as a plain number, so the model thinks 23:00 and 00:00 are far apart."]});

P({id:"ng28",tp:"ml",c:"ml.features",t:"Date and time features",d:"E",pr:1,
p:`A timestamp is useless to most models as a raw string. Write <code>time_features(ts)</code> for a string like <code>"2024-03-09 14:30"</code>, returning a dict with <code>"dow"</code> (day of week, Monday = 0), <code>"weekend"</code> (1 on Saturday or Sunday, else 0), <code>"hour"</code>, <code>"month"</code>, and <code>"days_since"</code>: whole days since a reference date given as a second argument <code>ref</code> (same format).`,
sig:"time_features(ts, ref)",st:R`def time_features(ts, ref):
    pass`,
cons:["timestamps are valid 'YYYY-MM-DD HH:MM' strings","ts is not before ref"],
T:[["time_features('2024-03-09 14:30', '2024-03-01 00:00')","{'dow': 5, 'weekend': 1, 'hour': 14, 'month': 3, 'days_since': 8}"],["time_features('2024-03-11 08:05', '2024-03-11 00:00')","{'dow': 0, 'weekend': 0, 'hour': 8, 'month': 3, 'days_since': 0}"],["time_features('2025-01-01 00:00', '2024-01-01 00:00')['days_since']","366"]],
h:["datetime.strptime parses the string; .weekday() gives Monday = 0."],
hz:["Feature engineering extracts what a model can use from a raw value: weekday, weekend, hour and month capture weekly and seasonal patterns; 'days since' turns an absolute date into recency.","Parse both strings with <code>datetime.strptime(s, \"%Y-%m-%d %H:%M\")</code>. The datetime object gives <code>weekday()</code>, <code>hour</code> and <code>month</code>; subtracting two datetimes gives a timedelta whose <code>.days</code> is the whole-day difference.","<code>t = parse(ts)</code>, <code>r = parse(ref)</code>; return <code>{\"dow\": t.weekday(), \"weekend\": int(t.weekday() &gt;= 5), \"hour\": t.hour, \"month\": t.month, \"days_since\": (t - r).days}</code>."],
sol:R`from datetime import datetime

def time_features(ts, ref):
    fmt = "%Y-%m-%d %H:%M"
    t, r = datetime.strptime(ts, fmt), datetime.strptime(ref, fmt)
    return {"dow": t.weekday(), "weekend": int(t.weekday() >= 5), "hour": t.hour,
            "month": t.month, "days_since": (t - r).days}`,
why:`Demand, fraud and engagement all follow the week and the clock. A tree can split on "weekend = 1" in one step, whereas from a raw Unix timestamp it would need dozens of splits, and a linear model couldn't use it at all.`,
w:["Pass the timestamp string straight to the model.","Parse once and extract weekday, weekend flag, hour, month and recency.",["strptime with the format","weekday(): Monday = 0","weekend = dow ≥ 5","(t − ref).days"],"Using isoweekday() (Monday = 1) and getting every weekday off by one."]});

P({id:"ng29",tp:"ml",c:"ml.features",t:"Out-of-fold target encoding",d:"H",pr:2,
p:`Target encoding replaces a category with the average target for that category, but computing it on the same rows you train on leaks the label. The fix is <b>out-of-fold</b> encoding: split the rows into k contiguous folds (the first n mod k folds get one extra row); each row is encoded using only the rows in the <i>other</i> folds, with smoothing: (count·mean_c + m·global) / (count + m), where count and mean_c are that category's statistics in the other folds and global is the other folds' overall mean target (an unseen category gets global). Write <code>oof_encode(cats, ys, k, m)</code> returning the encodings rounded to 3.`,
sig:"oof_encode(cats, ys, k, m)",st:R`def oof_encode(cats, ys, k, m):
    pass`,
cons:["2 ≤ k ≤ len(cats) ≤ 10⁴","ys are numbers (often 0/1)","m ≥ 0"],
setup:R`C = ["a", "a", "b", "a", "b", "c"]
Y = [1, 0, 1, 1, 0, 1]`,
T:[["oof_encode(C, Y, 3, 0)","[1.0, 1.0, 0.0, 0.5, 1.0, 0.75]"],["oof_encode(C, Y, 3, 2)","[0.833, 0.833, 0.333, 0.5, 0.833, 0.75]"],["oof_encode(['x', 'y'], [1, 0], 2, 0)","[0.0, 1.0]"],["oof_encode(C, Y, 6, 1)","[0.533, 0.933, 0.3, 0.533, 0.9, 0.6]"]],
h:["Build the fold blocks, then for each fold compute statistics from the remaining rows."],
hz:["Target encoding is powerful for high-cardinality categories but leaks: a row's own label is part of its category's mean, so the model can memorise. Computing each row's encoding from other folds removes that leak; smoothing pulls rare categories toward the global mean.","Make k contiguous folds. For each fold, gather the rows outside it, compute the global mean and per-category sums and counts from them, then encode every row inside the fold with the smoothed formula (or the global mean if its category didn't appear outside).","Fold boundaries as in k-fold; for each fold: <code>other = [i not in fold]</code>, <code>g = mean(ys[other])</code>, per-category <code>(sum, count)</code>; for i in fold: <code>(s + m*g) / (c + m)</code> if c else g (note count·mean = sum); round to 3."],
sol:R`def oof_encode(cats, ys, k, m):
    n = len(cats)
    out = [0.0] * n
    start = 0
    for f in range(k):
        size = n // k + (1 if f < n % k else 0)
        fold = range(start, start + size)
        other = [i for i in range(n) if i < start or i >= start + size]
        g = sum(ys[i] for i in other) / len(other)
        stats = {}
        for i in other:
            s, c = stats.get(cats[i], (0, 0))
            stats[cats[i]] = (s + ys[i], c + 1)
        for i in fold:
            s, c = stats.get(cats[i], (0, 0))
            out[i] = round((s + m * g) / (c + m), 3) if c else round(g, 3)
        start += size
    return out`,
why:`With in-fold encoding, a category seen once gets exactly its own label as a feature, a perfect leak. Out-of-fold encoding (as used by CatBoost's ordered statistics and scikit-learn's TargetEncoder) gives each row an honest estimate built without its own label.`,
w:["Encode each category by its mean over all rows, including the row itself.","For each fold, compute smoothed category means from the other folds only.",["contiguous folds","stats from rows outside the fold","(sum + m·g) / (count + m)","unseen → g"],"Computing the global mean over all rows instead of the other folds, which still leaks a little."]});

PX("ml26",{cons:["Up to 10⁵ rows","at least one known age in the training rows"],hz:[
"Preprocessing has state (a median, a mean and standard deviation, a list of categories) that must be learned from training data only and reused unchanged on any later data; otherwise test information leaks in and production sees different features than training did.",
"In <code>fit</code>, compute the median of the known ages, impute missing ages with it, compute mean and population standard deviation of the imputed ages (use 1.0 if it's 0), and store the sorted cities. In <code>transform</code>, apply exactly those stored values: impute, scale, and one-hot against the stored city list (unknown cities get all zeros).",
"<code>fit</code>: sorted known ages → median → imputed list → mean, std → <code>self.cities</code>. <code>transform</code>: for each row, impute with <code>self.median</code>, <code>round((age - mean) / std, 3)</code>, then <code>[1.0 if city == c else 0.0 for c in self.cities]</code>."]});
PX("za12",{cons:["Up to 10⁵ values","m ≥ 0"],hz:[
"One-hot encoding turns a category into a vector with a single 1. Target encoding replaces it with the category's average target, smoothed toward the global mean: (n·mean_c + m·global) / (n + m), so rare categories aren't trusted too much.",
"For one-hot, sort the distinct values and build a 0/1 list per value. For target encoding, compute the global mean, group targets by category, and apply the smoothing formula with each group's size and mean.",
"<code>cats = sorted(set(values))</code>, rows <code>[[1 if v == c else 0 for c in cats] for v in values]</code>. Target: <code>g = mean(targets)</code>, group with <code>setdefault</code>, then <code>round((len(ts) * mean(ts) + m * g) / (len(ts) + m), 3)</code> per category."]});

// ---------- ml.knn ----------
P({id:"xg20",tp:"ml",c:"ml.knn",t:"k-nearest neighbours, both ways (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`k-NN needs no training: it just finds the closest examples. <code>neighbours(train, query, k)</code> returns the k training rows <code>(features, target)</code> nearest to the query by Euclidean distance (ties: earlier rows first). <code>classify(train, query, k)</code> returns the majority label among them (on a tie, the label of the nearest neighbour among the tied labels). <code>regress(train, query, k)</code> returns the mean target of the neighbours, rounded to 3. Fill the blanks.`,
sig:"neighbours(train, query, k) / classify(train, query, k) / regress(train, query, k)",
st:R`import math
from collections import Counter

def neighbours(train, query, k):
    order = sorted(range(len(train)), key=lambda i: (math.dist(train[i][0], ___), i))
    return [train[i] for i in order[:___]]

def classify(train, query, k):
    labels = [y for _, y in neighbours(train, query, k)]
    counts = Counter(labels)
    best = max(counts.___())
    return next(l for l in labels if counts[l] == ___)

def regress(train, query, k):
    near = neighbours(train, query, k)
    return round(sum(y for _, y in near) / len(___), 3)`,
setup:R`TR = [((1, 1), "red"), ((1, 2), "red"), ((5, 5), "blue"), ((6, 5), "blue"), ((5, 6), "blue"), ((2, 1), "red")]
HOUSES = [((50,), 150), ((60,), 180), ((80,), 240), ((100,), 300), ((120,), 330)]`,
T:[["neighbours(TR, (0, 0), 2)","[((1, 1), 'red'), ((1, 2), 'red')]"],["classify(TR, (1.5, 1.5), 3)","'red'"],["classify(TR, (5, 5.5), 3)","'blue'"],["classify(TR, (3, 3), 2)","'red'"],["regress(HOUSES, (70,), 2)","210.0"],["regress(HOUSES, (110,), 3)","290.0"]],
h:["Distance to the query; keep k.","The highest vote count.","Average over the neighbours you kept."],
hz:["k-NN predicts from the k most similar training examples: a vote for classification, an average for regression. Euclidean distance (<code>math.dist</code>) measures similarity, so features must be on comparable scales.","Sort row indexes by (distance to the query, index) and keep the first k. For the vote, find the largest count among the labels; walking the labels in distance order, the first one with that count is the nearest of the tied labels. Regression divides the target sum by the number of neighbours.","Blanks, in order: <code>query</code>, <code>k</code>, <code>values</code>, <code>best</code>, <code>near</code>."],
sol:R`import math
from collections import Counter

def neighbours(train, query, k):
    order = sorted(range(len(train)), key=lambda i: (math.dist(train[i][0], query), i))
    return [train[i] for i in order[:k]]

def classify(train, query, k):
    labels = [y for _, y in neighbours(train, query, k)]
    counts = Counter(labels)
    best = max(counts.values())
    return next(l for l in labels if counts[l] == best)

def regress(train, query, k):
    near = neighbours(train, query, k)
    return round(sum(y for _, y in near) / len(near), 3)`,
why:`k-NN is the idea behind vector search and retrieval-augmented generation: find the nearest stored examples to a query and use them. Its cost is all at prediction time, which is why large systems use approximate nearest-neighbour indexes.`,
w:["Train a model first.","Sort by distance, keep k, then vote or average.",["dist to query","order[:k]","max of counts.values()","first label with that count","divide by len(near)"],"Breaking vote ties by label name instead of by which neighbour is closer."]});

P({id:"ng30",tp:"ml",c:"ml.knn",t:"Choose k by leave-one-out",d:"H",pr:2,
p:`k is k-NN's only real hyperparameter. <b>Leave-one-out</b> validation predicts each training row from all the <i>other</i> rows. Write <code>loo_accuracy(train, k)</code>: for each row, find its k nearest other rows (Euclidean, ties: earlier rows), take the majority label (ties: the label of the nearest among the tied labels), and return the fraction predicted correctly, rounded to 3. Write <code>best_k(train, ks)</code> returning <code>(k, accuracy)</code> for the k with the highest LOO accuracy (ties: the smaller k).`,
sig:"loo_accuracy(train, k) / best_k(train, ks)",st:R`def loo_accuracy(train, k):
    pass

def best_k(train, ks):
    pass`,
cons:["2 ≤ len(train) ≤ 500","1 ≤ k < len(train)"],
setup:R`DATA = [((1, 1), "a"), ((1, 2), "a"), ((2, 1), "a"), ((2, 2), "b"), ((2.4, 2.4), "a"), ((6, 6), "b"), ((6, 7), "b"), ((7, 6), "b"), ((7, 7), "a"), ((7.4, 7.4), "b")]`,
T:[["loo_accuracy(DATA, 1)","0.6"],["loo_accuracy(DATA, 3)","0.8"],["best_k(DATA, [1, 3, 5])","(3, 0.8)"],["best_k(DATA, [7, 5])","(5, 0.8)"],["loo_accuracy([((0,), 'x'), ((1,), 'x'), ((9,), 'y')], 1)","0.667"]],
h:["For row i, search the rows j ≠ i."],
hz:["Hyperparameters must be chosen on data the model didn't see. For k-NN, leave-one-out is cheap and exact: each row is predicted from the rest. Small k follows noise (an isolated mislabelled point wins its neighbourhood); larger k smooths it out.","For each row, build the list of other indexes, sort them by (distance, index), keep k, vote, and compare with the row's own label. Repeat for each candidate k and keep the best accuracy, preferring smaller k on ties.","<code>others = sorted((j for j in range(n) if j != i), key=...)[:k]</code>; vote with <code>Counter</code> and the nearest-tied rule; accuracy = correct / n. <code>best_k</code>: <code>max(ks, key=lambda k: (acc(k), -k))</code>."],
sol:R`import math
from collections import Counter

def loo_accuracy(train, k):
    n, correct = len(train), 0
    for i, (x, y) in enumerate(train):
        others = sorted((j for j in range(n) if j != i), key=lambda j: (math.dist(train[j][0], x), j))[:k]
        labels = [train[j][1] for j in others]
        counts = Counter(labels)
        top = max(counts.values())
        pred = next(l for l in labels if counts[l] == top)
        correct += pred == y
    return round(correct / n, 3)

def best_k(train, ks):
    scores = {k: loo_accuracy(train, k) for k in ks}
    k = max(ks, key=lambda k: (scores[k], -k))
    return k, scores[k]`,
why:`The same pattern (try each candidate, validate on held-out rows, keep the best) chooses every hyperparameter. With mislabelled points like (2, 2) and (7, 7) here, k = 1 copies the noise onto their neighbours, a moderate k votes it down, and a k too large starts mixing in the other cluster.`,
w:["Measure accuracy on the training rows including the row itself (k = 1 is always perfect).","Predict each row from the others, for each k; keep the best.",["exclude row i","sort by (distance, index), keep k","vote with nearest-tie rule","ties in accuracy → smaller k"],"Including the row itself among its neighbours, which makes k = 1 look perfect."]});

PX("ml27",{cons:["1 ≤ k ≤ len(train) ≤ 10⁴"],hz:[
"k-NN classifies a point by the majority label among its k nearest training examples. <code>math.dist</code> gives Euclidean distance; sorting with the index as a tiebreaker keeps the order stable.",
"Sort training indexes by (distance, index) and keep the first k labels in that order. Count them; if several labels share the top count, the winner is the one that appears first in the distance-ordered list, i.e. the nearest.",
"<code>order = sorted(range(len(train)), key=lambda i: (dist, i))[:k]</code>; <code>labels</code>; <code>counts = Counter(labels)</code>; <code>best = max(counts.values())</code>; return the first label with that count."]});
PX("ml28",{cons:["Up to 10⁴ documents","whitespace-separated lowercase words"],hz:[
"Naive Bayes scores each class with log P(class) + Σ log P(word | class), assuming words are independent given the class. Laplace smoothing (add 1 to every count) avoids zero probabilities, and logs avoid underflow from multiplying many small numbers.",
"<code>fit</code> stores class counts, per-class word counters and the vocabulary. <code>predict</code> loops over classes in sorted order, starts from the log prior, and adds log((count(w, c) + 1) / (total words in c + |V|)) for each known word; unknown words are skipped. Keep the strictly better score so ties go alphabetically.",
"In <code>fit</code>: <code>Counter(labels)</code>, <code>defaultdict(Counter)</code> updated with split words, vocab as a set. In <code>predict</code>: for c in sorted classes compute the score as above, track the best <code>(score, c)</code> with a strict &gt;, return its class."]});

// ---------- ml.rnn ----------
P({id:"xg21",tp:"ml",c:"ml.rnn",t:"Unroll a recurrent network (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A scalar RNN reads a sequence one step at a time: h_t = tanh(w_x·x_t + w_h·h_{t−1} + b), starting from h_0 = 0, and outputs y_t = w_y·h_t. <code>rnn_step(x, h, p)</code> returns the new hidden state, where <code>p</code> is a dict of weights. <code>unroll(xs, p)</code> returns the list of outputs (rounded to 4). <code>n_params(x_dim, h_dim, y_dim)</code> counts the parameters of a full vector RNN: input weights, recurrent weights and bias for the hidden state, plus output weights and bias. Fill the blanks.`,
sig:"rnn_step(x, h, p) / unroll(xs, p) / n_params(x_dim, h_dim, y_dim)",
st:R`import math

def rnn_step(x, h, p):
    return math.tanh(p["wx"] * x + p["wh"] * ___ + p["b"])

def unroll(xs, p):
    h, out = ___, []
    for x in xs:
        h = rnn_step(x, h, p)
        out.append(round(p["wy"] * ___, 4))
    return out

def n_params(x_dim, h_dim, y_dim):
    hidden = h_dim * x_dim + h_dim * ___ + h_dim
    output = y_dim * h_dim + ___
    return hidden + output`,
setup:R`P = {"wx": 1.0, "wh": 0.5, "b": 0.0, "wy": 2.0}`,
T:[["round(rnn_step(1.0, 0.0, P), 4)","0.7616"],["unroll([1, 0, 0], P)","[1.5232, 0.7268, 0.3595]"],["unroll([], P)","[]"],["unroll([0, 0], P)","[0.0, 0.0]"],["n_params(10, 20, 5)","725"],["n_params(1, 1, 1)","5"]],
h:["The recurrence feeds back the previous hidden state.","Start from zero; the output reads the current hidden state.","Recurrent weights are hidden × hidden; the output layer has one bias per output."],
hz:["An RNN carries a hidden state from step to step: each new state mixes the current input with the previous state through the same weights, so the number of parameters doesn't grow with the sequence length.","The step multiplies the previous state <code>h</code> by w_h. Unrolling starts with h = 0.0 and outputs w_y times the current h. Parameter count: W_x is h × x, W_h is h × h, b_h is h; the output layer is y × h plus y biases.","Blanks, in order: <code>h</code>, <code>0.0</code>, <code>h</code>, <code>h_dim</code>, <code>y_dim</code>."],
sol:R`import math

def rnn_step(x, h, p):
    return math.tanh(p["wx"] * x + p["wh"] * h + p["b"])

def unroll(xs, p):
    h, out = 0.0, []
    for x in xs:
        h = rnn_step(x, h, p)
        out.append(round(p["wy"] * h, 4))
    return out

def n_params(x_dim, h_dim, y_dim):
    hidden = h_dim * x_dim + h_dim * h_dim + h_dim
    output = y_dim * h_dim + y_dim
    return hidden + output`,
why:`After the input pulse at step 1 the output decays (1.52 → 0.73 → 0.36): the network's memory of the past fades each step, the intuition behind vanishing gradients and the reason LSTMs and attention were invented.`,
w:["Use different weights at each time step.","Reuse the same weights every step, carrying h forward.",["w_h · h","h starts at 0.0","y = w_y · h","h·x + h·h + h, plus y·h + y"],"Forgetting that the recurrent matrix is h × h, not h × x."]});

P({id:"ng31",tp:"ml",c:"ml.rnn",t:"Parameters of RNN, LSTM and GRU layers",d:"E",pr:1,
p:`An LSTM is roughly four RNNs in one (input, forget and output gates plus the candidate cell), and a GRU three (reset and update gates plus the candidate). Each of those blocks has an input weight matrix (h × x), a recurrent matrix (h × h) and a bias (h). Write <code>layer_params(kind, x_dim, h_dim)</code> for kind <code>"rnn"</code>, <code>"lstm"</code> or <code>"gru"</code>, and <code>compare(x_dim, h_dim)</code> returning a dict of all three.`,
sig:"layer_params(kind, x_dim, h_dim) / compare(x_dim, h_dim)",st:R`def layer_params(kind, x_dim, h_dim):
    pass

def compare(x_dim, h_dim):
    pass`,
cons:["1 ≤ x_dim, h_dim ≤ 10⁴"],
T:[["layer_params('rnn', 10, 20)","620"],["layer_params('lstm', 10, 20)","2480"],["layer_params('gru', 10, 20)","1860"],["compare(300, 512)","{'rnn': 416256, 'gru': 1248768, 'lstm': 1665024}"]],
h:["One block = h·x + h·h + h; multiply by the number of blocks."],
hz:["Gated recurrent cells keep the RNN recipe but compute several gates, each a full set of weights reading the input and the previous hidden state. Counting parameters per block and multiplying by the number of blocks gives the layer size.","Write the per-block count once: h·x + h·h + h. A plain RNN has one block, a GRU three, an LSTM four. <code>compare</code> just calls the first function for each kind.","<code>blocks = {\"rnn\": 1, \"gru\": 3, \"lstm\": 4}[kind]</code>; return <code>blocks * (h*x + h*h + h)</code>; <code>compare</code> builds the dict with a comprehension."],
sol:R`def layer_params(kind, x_dim, h_dim):
    blocks = {"rnn": 1, "gru": 3, "lstm": 4}[kind]
    return blocks * (h_dim * x_dim + h_dim * h_dim + h_dim)

def compare(x_dim, h_dim):
    return {k: layer_params(k, x_dim, h_dim) for k in ("rnn", "gru", "lstm")}`,
why:`The gates are what let LSTMs and GRUs remember across long spans, and they cost three to four times the parameters (and compute) of a plain RNN. A GRU is the cheaper compromise. (Frameworks such as PyTorch add a second bias per block, so their counts are slightly higher.)`,
w:["Assume all recurrent layers are the same size.","Count one block (h·x + h·h + h) and multiply by 1, 3 or 4.",["per block: h·x + h·h + h","rnn 1, gru 3, lstm 4"],"Using x·x for the recurrent matrix instead of h·h."]});

PX("ml29",{cons:["0 ≤ len(xs) ≤ 10⁴"],hz:[
"A scalar RNN updates h_t = tanh(w_x·x_t + w_h·h_{t−1} + b) from h_0 = 0. The derivative of h_t with respect to h_{t−1} is w_h·(1 − h_t²), so the influence of h_1 on h_T is the product of those factors for t = 2..T.",
"Write one helper that returns the unrounded hidden states. <code>rnn</code> rounds them. <code>grad_through_time</code> multiplies w_h·(1 − h²) over every state after the first. With |w_h| &lt; 1 and saturated tanh, the product shrinks fast: vanishing gradients.",
"<code>_states</code> loops over xs updating h and collecting it; <code>rnn</code> returns <code>[round(h, 4)]</code>; <code>grad_through_time</code>: <code>g = 1.0</code>, for h in states[1:]: <code>g *= w_h * (1 - h * h)</code>; return <code>round(g, 6)</code>."]});
PX("za13",{cons:["Up to 10⁴ inputs"],hz:[
"An LSTM step computes three sigmoid gates (input i, forget f, output o) and a tanh candidate g from the input and previous hidden state; then c′ = f·c + i·g and h′ = o·tanh(c′). The cell state c is the long-term memory that the forget gate preserves.",
"For each gate, compute w_x·x + w_h·h + b using its weights from the dict. Apply sigmoid to i, f, o and tanh to g. Update c first, then h from the new c. For <code>run</code>, start with h = c = 0 and record h after each input.",
"Write <code>sig</code> and an unrounded <code>_step</code> returning (h′, c′); <code>lstm_step</code> rounds to 4; <code>run</code> loops over xs with <code>h, c = _step(x, h, c, W)</code> and appends <code>round(h, 4)</code>."]});
}
