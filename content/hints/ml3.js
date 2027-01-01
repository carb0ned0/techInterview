// ==== ml.boosting ====
HZ("xg10",
"Boosting adds models one at a time, each trained on what the ensemble still gets wrong. For squared error the 'what's wrong' is the residual y − ŷ, which is also the negative gradient of the loss. A learning rate shrinks each new tree's contribution.",
"Residuals subtract the prediction from the target. The right leaf is the average of the right residuals. The stump sends x ≤ t left. A round fits the stump to the residuals of the current predictions and adds lr times its output.",
"Blanks, in order: <code>-</code>, <code>len(right)</code>, <code>&lt;=</code>, <code>preds</code>, <code>lr</code>.");
HZ("ng14",
"Gradient boosting is gradient descent in function space: the next tree approximates the negative gradient of the loss at the current predictions. For squared error that's the ordinary residual; other losses give other targets.",
"−∂/∂f of ½(y − f)² is y − f. For log loss with p = sigmoid(f), −∂/∂f is y − p. For absolute error it is the sign of the residual, which is why it's robust to outliers (every error pulls with the same strength).",
"Compute the per-example value with a branch on <code>loss</code>: <code>y - f</code>, <code>y - 1/(1+exp(-f))</code>, or <code>(y &gt; f) - (y &lt; f)</code>; round to 3.");
HZ("za4",
"AdaBoost reweights examples after each weak learner: the learner's weight α = ½·ln((1 − ε)/ε) grows as its weighted error ε shrinks, and misclassified examples get heavier so the next learner focuses on them.",
"ε is the total weight on wrong predictions. Multiply each weight by e^(−α·y·pred): y·pred is +1 when right (weight shrinks) and −1 when wrong (weight grows). Then normalise so the weights sum to 1.",
"<code>eps = sum(w for wrong ones)</code>; <code>alpha = 0.5 * log((1 - eps) / eps)</code>; <code>new = [w * exp(-alpha * y * p)]</code>; divide by <code>sum(new)</code>; round α and the weights to 4.");
HZ("ml16",
"Gradient boosting for squared error starts from the mean and repeatedly adds a small tree fitted to the residuals. A stump is a one-split tree: each side predicts the mean residual of its points; the best stump has the lowest squared error on the residuals.",
"Write <code>best_stump(xs, residuals)</code> that tries each midpoint between sorted distinct xs and returns the threshold and two leaf values with the lowest squared error (earliest on ties). Each round: residuals from current predictions → best stump → every prediction moves by lr × the stump's output for its x.",
"<code>pred = [mean(ys)] * n</code>; repeat <code>rounds</code> times: <code>rs = [y - p]</code>, <code>t, lv, rv = best_stump(xs, rs)</code>, <code>pred = [p + lr * (lv if x &lt;= t else rv)]</code>; return predictions rounded to 2.");
// ==== ml.pca ====
HZ("xg12",
"PCA works on centred data. The covariance matrix holds each coordinate's variance on the diagonal and the covariance off it. Projecting onto a unit vector is a dot product, and the variance along that vector is vᵀCv; its share of the trace is the explained-variance ratio.",
"The y coordinate subtracts the y mean. The off-diagonal entry averages x·y over centred points. The projection's second term uses v's second component. The trace is cxx + cyy.",
"Blanks, in order: <code>my</code>, <code>x * y</code>, <code>v[1]</code>, <code>cov[1][1]</code>.");
HZ("ng17",
"Standardising (z-scoring) rescales each feature to mean 0 and standard deviation 1, so every feature has the same variance and PCA (or any distance-based method) treats them equally.",
"Transpose with <code>zip(*rows)</code> to get columns. For each column compute the mean and the population standard deviation. Map each value to (x − mean) / std, or 0.0 when std is 0. Transpose back to rows.",
"<code>cols = list(zip(*rows))</code>; per column <code>m</code>, <code>sd = sqrt(mean((x - m)**2))</code>; build scaled columns; <code>return [list(r) for r in zip(*scaled)]</code> with rounding. <code>variances</code> is the same mean of squared deviations, rounded.");
HZ("za6",
"The sample covariance matrix has entries Σ(xᵢ − x̄ᵢ)(xⱼ − x̄ⱼ) / (n − 1). Each eigenvalue of it is the variance along one principal component, so sorted eigenvalues divided by their total give explained-variance ratios.",
"Compute the column means once, then fill every (i, j) entry. For <code>explained</code>, sort eigenvalues largest first and keep a running sum divided by the total. <code>components_for</code> walks the same running sum, before any rounding, and returns the first k that reaches the target.",
"Nested comprehension for the covariance with rounding; <code>explained</code>: sorted descending, running total, append rounded ratios; <code>components_for</code>: add up the sorted eigenvalues and return the first k whose sum is at least <code>target * total - 1e-9</code>.");
HZ("ml18",
"The first principal component is the top eigenvector of the covariance matrix. Power iteration finds it: repeatedly multiply a vector by the matrix and normalise it. The variance along a unit vector v is vᵀCv; dividing by the trace gives the explained ratio.",
"Centre the points, compute cxx, cyy and cxy dividing by n − 1. Start at [1, 1], apply the 2×2 matrix and normalise 100 times. Fix the sign so the first non-zero coordinate is positive (eigenvectors are only defined up to sign). Then compute vᵀCv / (cxx + cyy).",
"Means → centred list → three covariance sums → loop 100 times <code>w = C·v; v = w / |w|</code> → flip sign if needed → <code>var</code> → return the rounded component and ratio (adding 0.0 avoids −0.0).");
// ==== ml.recsys ====
HZ("xg16",
"Item-based collaborative filtering says two items are similar when the same users interact with both. Cosine similarity on sets is |A ∩ B| / √(|A|·|B|). Recall@k measures how many of the items a user really wanted appear in the top k.",
"Inverting the history adds each user to every item they touched. The overlap is the set intersection <code>&amp;</code>. To sort most-similar first, negate the similarity in the key (ties fall back to the name). Recall looks at the first k recommendations only.",
"Blanks, in order: <code>user</code>, <code>&amp;</code>, <code>-</code>, <code>k</code>.");
HZ("ng23",
"A popularity baseline ignores personal taste and ranks items by how often anyone used them. It's the cold-start fallback for new users and the bar any personalised model must beat.",
"Count interactions per item with a <code>Counter</code>. Collect the set of items this user has touched. Keep the unseen items and sort them by count descending, then by name.",
"<code>counts = Counter(i for _, i in events)</code>; <code>seen = {i for u, i in events if u == user}</code>; <code>sorted((i for i in counts if i not in seen), key=lambda i: (-counts[i], i))[:n]</code>.");
HZ("ml23",
"Precision@k is the share of the top k that's relevant; recall@k is the share of relevant items in the top k. NDCG@k rewards relevant items near the top: DCG adds 1 / log₂(position + 1) for each hit, divided by the best possible DCG.",
"Mark each of the first k recommendations as hit (1) or miss (0). Precision divides hits by k, recall by the number of relevant items. The ideal DCG puts all relevant items first: sum 1 / log₂(i + 2) for i up to min(k, |relevant|).",
"<code>hits = [1 if item in relevant else 0 for item in recommended[:k]]</code>; <code>dcg = sum(h / log2(i + 2))</code>; <code>ideal = sum(1 / log2(i + 2) for i in range(min(k, len(relevant))))</code>; return the three values rounded to 3.");
HZ("ml22",
"User-based collaborative filtering recommends what similar users liked. Similarity between two users is the cosine of their rating vectors (missing ratings count as 0). A predicted score for an item is the similarity-weighted average of the neighbours' ratings for it.",
"Compute the cosine between the target user and every other user and keep the top k (ties by name). Candidate items are those any neighbour rated and the user hasn't. For each, average the neighbours' ratings weighted by similarity, using only neighbours who rated it.",
"Write <code>cos(a, b)</code> over the union of items. <code>sims = sorted(((cos, u) ...), key=(-sim, name))[:k]</code>. For each candidate item compute Σ s·r / Σ s over neighbours that rated it. Sort by (−score, item) and return the first n names. Two equal scores can differ in the last digit, so sort by the score rounded to 9 decimals.");
HZ("ng24",
"Matrix factorisation models the rating matrix as P·Qᵀ: each user and item gets a short vector of latent factors, and a dot product predicts the rating. SGD minimises squared error plus an L2 penalty, one rating at a time, and it only needs the observed ratings.",
"Set up the initial vectors (users all equal, items different by order of first appearance). For each rating compute the error with the current vectors, then update the user and the item using each other's values from before this update. Prediction is the dot product; RMSE is over the given ratings.",
"Loop epochs → for (u, i, r): <code>p, q = P[u], Q[i]</code>; <code>err = r - dot(p, q)</code>; <code>P[u] = [pf + lr*(err*qf - reg*pf)]</code>; <code>Q[i] = [qf + lr*(err*pf - reg*qf)]</code> using the old <code>p</code>. <code>rmse</code>: square root of the mean squared error, rounded.");
// ==== ml.rl ====
HZ("xg17",
"The return weights a reward t steps away by γᵗ, so the immediate reward has weight 1. ε-greedy explores with probability ε and otherwise takes the best-known action. A Q-learning target is the reward plus the discounted best next value, except at the end of an episode.",
"The exponent is off by one (t + 1 instead of t). The exploration test is reversed: it explores when u is above ε, which is most of the time. The update ignores <code>done</code>, so terminal steps still add γ·next_best.",
"Use <code>gamma ** t</code>, test <code>u &lt; epsilon</code>, and set <code>target = reward if done else reward + gamma * next_best</code>.");
HZ("ng25",
"The return from step t is the reward now plus the discounted return from the next step. That recursion means the last step's return is just its reward, and earlier returns build on later ones.",
"Start with G = 0 after the episode. Walk the rewards backward, updating G = r + γ·G and recording it. The values come out in reverse order, so reverse the list at the end.",
"<code>g, out = 0.0, []</code>; for r in reversed(rewards): <code>g = r + gamma * g</code>; append <code>round(g, 3)</code>; return <code>out[::-1]</code>.");
HZ("ml24",
"Q-learning learns the value of each (state, action) pair by repeatedly moving Q(s, a) toward a target: the reward plus γ times the best Q-value available from the next state (just the reward if the episode ended).",
"First collect which actions appear with each state, and start all those Q-values at 0. Then process the transitions in order: compute the best next value (0 if the next state has no known actions), build the target, and move Q(s, a) by α × (target − Q(s, a)).",
"Build <code>actions[s]</code>, init <code>Q</code>; for each (s, a, r, s2, done): <code>future = max((Q[(s2, b)] for b in actions.get(s2, ())), default=0.0)</code>; target; update. Return the Q dict sorted by key with values rounded to 3.");
HZ("za10",
"Value iteration repeatedly applies the Bellman optimality update V(s) = max over actions of Σ p·(r + γ·V(s′)) until values stop changing. The greedy policy then picks, in each state, the action with the highest expected value.",
"Keep V for every state (terminal states stay 0). Each sweep computes a new V from the old one for every state, then measures the biggest change; stop when it's below eps. Finally evaluate each action's Q-value with the converged V and pick the best (alphabetical on ties).",
"Write <code>q(s, a, V) = Σ p·(r + gamma·V[n])</code>; loop: <code>newV = {s: max(q) or 0.0}</code>, <code>delta</code>, replace V, break if small. Policy: <code>min(acts, key=lambda a: (-round(q(s, a, V), 9), a))</code>. Return rounded values and the policy.");
// ==== ml.mlsd ====
HZ("xg18",
"Production ML lives on time: you train on the past and are judged on the future. Retrieval stages are measured with recall@k. Latency budgets are stated as tail percentiles (p95, p99), not averages. A simple drift check compares a live statistic with the training distribution.",
"The train side keeps timestamps strictly less than the cutoff. Recall's denominator is the relevant set. The nearest-rank percentile rounds 0.95·n up with <code>ceil</code>. Drift compares the gap with z times the training standard deviation.",
"Blanks, in order: <code>&lt;</code>, <code>relevant</code>, <code>ceil</code>, <code>train_std</code>.");
HZ("ng26",
"Capacity planning turns daily users into requests per second: total daily requests divided by seconds per day gives the average, and traffic peaks at a few times the average. You never run servers at 100%, so divide by a headroom factor. A latency budget is shared by every step in the request path.",
"Average QPS = dau × requests per user / 86,400; multiply by the peak factor; divide by the usable QPS per server (capacity × headroom) and round up with <code>ceil</code>. For the latency budget, subtract the sum of the other steps and clamp at 0.",
"<code>avg = dau * req / 86400</code>; <code>peak = avg * peak_factor</code>; <code>servers = ceil(peak / (qps_per_server * headroom))</code>; return rounded rates and servers. <code>max_model_ms = max(0, budget - sum(other_ms))</code>.");
HZ("ml25",
"Label leakage means a feature carries information that only exists after the moment of prediction. Comparing each feature's 'known at' time with the example's prediction time finds such features. A time-based split trains on the past and tests on the future, as production will.",
"For every example and every feature, flag the feature if its known time is later than the prediction time; collect the flagged names in a set so each appears once. For the split, compare each example's prediction time with the cutoff.",
"<code>bad = set()</code>; nested loop over examples and <code>features.items()</code>; add when <code>known &gt; predict_time</code>; return <code>sorted(bad)</code>. <code>time_split</code>: two list comprehensions with <code>&lt; cutoff</code> and <code>&gt;= cutoff</code>.");
HZ("za11",
"The Population Stability Index compares two distributions over the same bins: PSI = Σ (actual% − expected%) · ln(actual% / expected%). Rules of thumb: below 0.1 stable, 0.1–0.25 a moderate shift, above that real drift.",
"Turn each sample into bin proportions: find each value's bin with <code>bisect_right(edges, x) − 1</code>, clamping the top edge into the last bin, then divide counts by the sample size and replace zeros with 0.0001 so the log is defined. Then sum the PSI terms.",
"Write <code>proportions(xs, edges)</code> with bisect and clamping; <code>psi</code> zips the two proportion lists and sums <code>(a - e) * log(a / e)</code>, rounded to 4. <code>verdict</code> is two comparisons.");
HZ("ng27",
"Large recommenders can't run a heavy model on millions of items, so they retrieve a few hundred candidates cheaply (embedding dot products, ANN search), rank those with a better model, then apply business rules such as diversity in a final re-ranking pass.",
"Retrieval sorts all items by (−dot, id) and keeps k. Ranking computes p_click × value for those k. Re-ranking walks them by (−score, id) and uses a per-author counter to skip authors who have hit the cap, stopping once n items are chosen.",
"<code>cands = sorted(items, key=lambda it: (-dot(user_emb, it['emb']), it['id']))[:k]</code>; <code>ranked = sorted(cands, key=lambda it: (-p_click(it) * it['value'], it['id']))</code>; loop with a <code>Counter</code> of authors, append ids, break at n.");
