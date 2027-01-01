// More runnable practice for machine learning (ml.*) and data engineering (data.*), in plain Python.

// ---------- ml ----------
P({id:"za1",tp:"ml",c:"ml.intro",t:"A stable train/test split by hashing ids",d:"E",pr:2,p:`Random splits change every run and leak when new data arrives. Write <code>split(ids, test_pct)</code> returning <code>(train, test)</code> lists (input order kept): an id goes to test when <code>int(md5(str(id)).hexdigest(), 16) % 100 &lt; test_pct</code>. The same id always lands on the same side, even as the dataset grows.`,
sig:"split(ids, test_pct)",
T:[["split(list(range(10)), 30)","([0, 3, 5, 7, 9], [1, 2, 4, 6, 8])"],["len(split(list(range(1000)), 20)[1])","209"],["split(list(range(10)), 30)[1] == [i for i in split(list(range(50)), 30)[1] if i < 10]","True"]],
h:["hashlib.md5(str(i).encode()).hexdigest()."],
sol:R`import hashlib

def split(ids, test_pct):
    train, test = [], []
    for i in ids:
        bucket = int(hashlib.md5(str(i).encode()).hexdigest(), 16) % 100
        (test if bucket < test_pct else train).append(i)
    return train, test`,
why:`Hash-based splits are reproducible and stable: when you retrain next month, last month's test users are still in the test set, so you never evaluate on data the model trained on.`,
w:["random.shuffle every time.","Decide each item's side from a hash of its id.",["Hash the id","Take it modulo 100","Compare with the test percentage"],"Python's hash() is randomised per process; use a real hash function."]});

P({id:"za2",tp:"ml",c:"ml.linreg",t:"Multiple linear regression with the normal equations",d:"H",pr:2,p:`Write <code>fit(X, y)</code> for rows of features: add a column of 1s for the intercept, form <code>XᵀX</code> and <code>Xᵀy</code>, and solve the system with Gaussian elimination (partial pivoting). Return the coefficients <code>[intercept, w1, w2, …]</code> rounded to 3 decimals. Also write <code>r2(X, y, coef)</code> rounded to 3.`,
sig:"fit(X, y)",st:R`def fit(X, y):
    pass

def r2(X, y, coef):
    pass`,
setup:R`X = [[1, 2], [2, 1], [3, 4], [4, 3], [5, 5]]
Y = [3 + 2 * a - b for a, b in X]
NOISY = [9.1, 8.0, 20.3, 17.8, 26.0]`,
T:[["fit(X, Y)","[3.0, 2.0, -1.0]"],["fit(X, NOISY)","[1.107, 1.622, 3.422]"],["r2(X, NOISY, fit(X, NOISY))","0.997"]],
h:["Build the augmented matrix [A | b], eliminate column by column, then back-substitute."],
sol:R`def solve(A, b):
    n = len(A)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        for r in range(c + 1, n):
            f = M[r][c] / M[c][c]
            for k in range(c, n + 1):
                M[r][k] -= f * M[c][k]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        x[r] = (M[r][n] - sum(M[r][k] * x[k] for k in range(r + 1, n))) / M[r][r]
    return x

def fit(X, y):
    A = [[1.0] + list(r) for r in X]
    m = len(A[0])
    XtX = [[sum(a[i] * a[j] for a in A) for j in range(m)] for i in range(m)]
    Xty = [sum(a[i] * t for a, t in zip(A, y)) for i in range(m)]
    return [round(v, 3) for v in solve(XtX, Xty)]

def r2(X, y, coef):
    pred = [coef[0] + sum(w * v for w, v in zip(coef[1:], r)) for r in X]
    mean = sum(y) / len(y)
    ss_res = sum((t - p) ** 2 for t, p in zip(y, pred))
    ss_tot = sum((t - mean) ** 2 for t in y)
    return round(1 - ss_res / ss_tot, 3)`,
why:`Least squares has a closed-form answer: solve (XᵀX)w = Xᵀy. Libraries use QR or SVD instead because XᵀX can be badly conditioned, but the idea is the same.`,
w:["Gradient descent for a tiny problem.","Set the gradient to zero: that's a linear system you can solve directly.",["Add the bias column","Build XᵀX and Xᵀy","Gaussian elimination with pivoting","R² from residuals"],"Without pivoting, a zero on the diagonal crashes the solve."]});

P({id:"za3",tp:"ml",c:"ml.gd",t:"Learning rates: converge, oscillate or diverge",d:"E",pr:2,p:`Minimise <code>f(x) = (x - 3)²</code> with gradient descent from x0. Write <code>gd(lr, steps, x0=0)</code> returning the list of x values (including x0) rounded to 4 decimals, and <code>behaviour(lr)</code> returning "converges" (0 &lt; lr &lt; 0.5, steady approach), "oscillates" (0.5 &lt; lr &lt; 1, overshoots but shrinks), "stuck" (lr = 1, bounces forever), "diverges" (lr &gt; 1) or "exact" (lr = 0.5, lands in one step), decided by simulating 50 steps.`,
sig:"gd(lr, steps, x0=0)",st:R`def gd(lr, steps, x0=0):
    pass

def behaviour(lr):
    pass`,
T:[["gd(0.1, 3)","[0, 0.6, 1.08, 1.464]"],["[behaviour(lr) for lr in (0.1, 0.5, 0.8, 1.0, 1.1)]","['converges', 'exact', 'oscillates', 'stuck', 'diverges']"],["gd(0.5, 2, 10)","[10, 3.0, 3.0]"]],
h:["x ← x − lr · 2(x − 3). Look at the error e = x − 3: it's multiplied by (1 − 2·lr) each step."],
sol:R`def gd(lr, steps, x0=0):
    xs = [round(x0, 4)]
    x = x0
    for _ in range(steps):
        x = x - lr * 2 * (x - 3)
        xs.append(round(x, 4))
    return xs

def behaviour(lr):
    xs = gd(lr, 50)
    errs = [x - 3 for x in xs]
    if abs(errs[1]) < 1e-9:
        return "exact"
    if abs(errs[-1]) > abs(errs[0]):
        return "diverges"
    if abs(abs(errs[-1]) - abs(errs[0])) < 1e-9:
        return "stuck"
    return "oscillates" if errs[1] * errs[0] < 0 else "converges"`,
why:`The error is multiplied by (1 − 2·lr) every step. Too small is slow, too big overshoots, and past a threshold training blows up: the same story as a loss curve that turns into NaN.`,
w:["Picking a learning rate by luck.","Simulate and look at how the error changes sign and size.",["Gradient of (x−3)² is 2(x−3)","Update x","Compare errors across steps"],"An oscillating run still converges; watch the size, not only the sign."]});

P({id:"za4",tp:"ml",c:"ml.boosting",t:"One round of AdaBoost",d:"M",pr:2,p:`Labels and predictions are ±1. Write <code>adaboost_round(weights, y, pred)</code> returning <code>(alpha, new_weights)</code>: weighted error ε = sum of weights where pred ≠ y; α = ½ ln((1 − ε) / ε); multiply each weight by e^(−α·y·pred) and normalise to sum 1. Round α to 4 and weights to 4 decimals.`,
sig:"adaboost_round(weights, y, pred)",
T:[["adaboost_round([0.2] * 5, [1, 1, -1, -1, 1], [1, 1, -1, 1, 1])","(0.6931, [0.125, 0.125, 0.125, 0.5, 0.125])"],["adaboost_round([0.25] * 4, [1, -1, 1, -1], [1, -1, -1, 1])","(0.0, [0.25, 0.25, 0.25, 0.25])"],["sum(adaboost_round([0.1, 0.2, 0.3, 0.4], [1, 1, 1, -1], [1, -1, 1, -1])[1])","1.0"]],
h:["Misclassified points get multiplied by e^α (they grow); correct ones by e^−α."],
sol:R`import math

def adaboost_round(weights, y, pred):
    eps = sum(w for w, t, p in zip(weights, y, pred) if t != p)
    alpha = 0.5 * math.log((1 - eps) / eps)
    new = [w * math.exp(-alpha * t * p) for w, t, p in zip(weights, y, pred)]
    s = sum(new)
    return round(alpha, 4), [round(w / s, 4) for w in new]`,
why:`Boosting makes the next weak learner focus on the examples the current ensemble gets wrong. A learner that is no better than chance (ε = 0.5) gets α = 0: no vote.`,
w:["Retraining on the same uniform data.","Reweight examples by how badly they're misclassified.",["Weighted error","α from the error","Exponential reweighting","Normalise"],"The misclassified point ends with weight 0.5: half the total."]});

P({id:"za5",tp:"ml",c:"ml.kmeans",t:"Silhouette score: is this clustering any good?",d:"M",pr:2,p:`For each point, a = mean distance to the other points in its cluster, b = smallest mean distance to the points of another cluster, s = (b − a) / max(a, b) (s = 0 for a point alone in its cluster). Write <code>silhouette(points, labels)</code> returning the mean s rounded to 3 (Euclidean distance; points are tuples).`,
sig:"silhouette(points, labels)",
setup:R`PTS = [(1, 1), (1.5, 2), (1, 1.5), (8, 8), (8.5, 9), (9, 8)]
GOOD = [0, 0, 0, 1, 1, 1]
BAD = [0, 1, 0, 1, 0, 1]`,
T:[["silhouette(PTS, GOOD)","0.907"],["silhouette(PTS, BAD)","-0.041"],["silhouette(PTS, GOOD) > silhouette(PTS, BAD)","True"]],
h:["math.dist(p, q); group indexes by label first."],
sol:R`import math

def silhouette(points, labels):
    groups = {}
    for i, l in enumerate(labels):
        groups.setdefault(l, []).append(i)
    total = 0
    for i, p in enumerate(points):
        own = [j for j in groups[labels[i]] if j != i]
        if not own:
            continue
        a = sum(math.dist(p, points[j]) for j in own) / len(own)
        b = min(sum(math.dist(p, points[j]) for j in g) / len(g) for l, g in groups.items() if l != labels[i])
        total += (b - a) / max(a, b)
    return round(total / len(points), 3)`,
why:`k-means always returns clusters, even for nonsense k. Silhouette (close to 1 = tight, separated clusters; near 0 or negative = overlapping) is one way to compare choices of k.`,
w:["Judging clusters by eye.","Compare each point's distance to its own cluster vs the nearest other cluster.",["Group points","a: mean distance inside","b: nearest other cluster","Average (b − a)/max"],"Exclude the point itself when computing a."]});

P({id:"za6",tp:"ml",c:"ml.pca",t:"Covariance and how many components to keep",d:"M",pr:2,p:`Write <code>covariance(X)</code> for rows of features: the sample covariance matrix (divide by n − 1), entries rounded to 3. Write <code>components_for(eigenvalues, target)</code> returning the smallest k such that the k largest eigenvalues explain at least <code>target</code> of the variance (compare the exact share, not a rounded one; 1e-9 less is fine), and <code>explained(eigenvalues)</code> returning the cumulative ratios rounded to 3 (largest first).`,
sig:"covariance(X)",st:R`def covariance(X):
    pass

def components_for(eigenvalues, target):
    pass

def explained(eigenvalues):
    pass`,
setup:R`EIG = [0.4, 5.2, 0.1, 2.3]`,
T:[["covariance([[2, 0], [4, 1], [6, 2], [8, 3]])","[[6.667, 3.333], [3.333, 1.667]]"],["explained(EIG)","[0.65, 0.938, 0.988, 1.0]"],["[components_for(EIG, 0.9), components_for(EIG, 0.99), components_for(EIG, 0.5)]","[2, 4, 1]"]],
h:["cov[i][j] = Σ (x_i − mean_i)(x_j − mean_j) / (n − 1)."],
sol:R`def covariance(X):
    n, d = len(X), len(X[0])
    means = [sum(r[j] for r in X) / n for j in range(d)]
    return [[round(sum((r[i] - means[i]) * (r[j] - means[j]) for r in X) / (n - 1), 3) for j in range(d)] for i in range(d)]

def explained(eigenvalues):
    ev = sorted(eigenvalues, reverse=True)
    total, run, out = sum(ev), 0, []
    for v in ev:
        run += v
        out.append(round(run / total, 3))
    return out

def components_for(eigenvalues, target):
    run, need = 0, target * sum(eigenvalues) - 1e-9
    for k, v in enumerate(sorted(eigenvalues, reverse=True), 1):
        run += v
        if run >= need:
            return k
    return len(eigenvalues)`,
why:`PCA finds directions (eigenvectors of the covariance) ordered by variance (eigenvalues). Keeping enough components for 90–99% of the variance is the usual way to pick the dimension.`,
w:["Keeping a fixed number of components.","Sort eigenvalues and keep enough to reach the target share.",["Centre the data","Covariance with n − 1","Sort eigenvalues","Cumulative ratio"],"Eigenvalues must be sorted largest first."]});

P({id:"za7",tp:"ml",c:"ml.nn",t:"Softmax and cross-entropy without overflow",d:"M",pr:2,p:`Write <code>softmax(logits)</code> (subtract the max before exponentiating so large logits don't overflow) with values rounded to 4, and <code>cross_entropy(logits, target)</code> computed as <code>logsumexp(logits) − logits[target]</code> (stable), rounded to 4.`,
sig:"softmax(logits)",st:R`def softmax(logits):
    pass

def cross_entropy(logits, target):
    pass`,
T:[["softmax([1, 2, 3])","[0.09, 0.2447, 0.6652]"],["softmax([1000, 1001, 1002]) == softmax([1, 2, 3])","True"],["[cross_entropy([2, 1, 0.1], 0), cross_entropy([1000, 0, 0], 1)]","[0.417, 1000.0]"]],
h:["logsumexp(z) = m + log(Σ exp(z − m)) with m = max(z)."],
sol:R`import math

def softmax(logits):
    m = max(logits)
    e = [math.exp(z - m) for z in logits]
    s = sum(e)
    return [round(v / s, 4) for v in e]

def cross_entropy(logits, target):
    m = max(logits)
    lse = m + math.log(sum(math.exp(z - m) for z in logits))
    return round(lse - logits[target], 4)`,
why:`exp(1000) overflows to infinity, and log(softmax) underflows to log(0). Every deep-learning library fuses softmax and cross-entropy this way for numerical stability.`,
w:["exp(z) / sum(exp(z)) directly.","Shift by the max; compute the loss in log space.",["Subtract max","Exponentiate and normalise","Loss = logsumexp − correct logit"],"Computing log(softmax(...)) separately gives -inf for confident wrong answers."]});

P({id:"za8",tp:"ml",c:"ml.backprop",t:"Gradient check: compare analytic and numeric gradients",d:"M",pr:2,p:`Write <code>numeric_grad(f, x, h=1e-5)</code> using central differences for a function of a list of floats, returning the gradient list rounded to 4. Write <code>check(f, grad_f, x, tol=1e-4)</code> returning True if every component of the analytic gradient matches the numeric one within <code>tol</code> (relative to max(1, |value|)).`,
sig:"numeric_grad(f, x, h=1e-5)",st:R`def numeric_grad(f, x, h=1e-5):
    pass

def check(f, grad_f, x, tol=1e-4):
    pass`,
setup:R`import math
def f(v): return v[0] ** 2 * v[1] + math.sin(v[1])
def good(v): return [2 * v[0] * v[1], v[0] ** 2 + math.cos(v[1])]
def buggy(v): return [2 * v[0] * v[1], v[0] ** 2 - math.cos(v[1])]`,
T:[["numeric_grad(f, [1.5, 0.5])","[1.5, 3.1276]"],["[check(f, good, [1.5, 0.5]), check(f, buggy, [1.5, 0.5])]","[True, False]"],["numeric_grad(lambda v: 3 * v[0], [2.0])","[3.0]"]],
h:["(f(x + h·e_i) − f(x − h·e_i)) / (2h) for each i."],
sol:R`def slopes(f, x, h):
    g = []
    for i in range(len(x)):
        a, b = list(x), list(x)
        a[i] += h
        b[i] -= h
        g.append((f(a) - f(b)) / (2 * h))
    return g

def numeric_grad(f, x, h=1e-5):
    return [round(s, 4) for s in slopes(f, x, h)]

def check(f, grad_f, x, tol=1e-4):
    return all(abs(a - n) <= tol * max(1, abs(n)) for a, n in zip(grad_f(x), slopes(f, x, 1e-5)))`,
why:`Hand-written backprop is easy to get subtly wrong (a sign, a missing term). A numeric gradient check catches it; it's the first test to write for any custom layer.`,
w:["Trusting the training loss to reveal gradient bugs.","Compare the analytic gradient with a finite-difference estimate.",["Perturb each input up and down","Central difference","Compare within tolerance"],"One-sided differences are less accurate than central ones."]});

P({id:"za9",tp:"ml",c:"ml.cnn",t:"Output shapes and parameter counts of conv layers",d:"M",pr:2,p:`Write <code>out_size(n, k, stride=1, pad=0, dilation=1)</code>: <code>floor((n + 2·pad − dilation·(k − 1) − 1) / stride) + 1</code>. Write <code>conv_params(c_in, c_out, k, bias=True)</code>. Then <code>network(h, layers)</code> where layers are <code>("conv", c_out, k, stride, pad)</code> or <code>("pool", k, stride)</code>, starting from an h×h image with 3 channels; return <code>(final_h, final_channels, total_params)</code>.`,
sig:"network(h, layers)",st:R`def out_size(n, k, stride=1, pad=0, dilation=1):
    pass

def conv_params(c_in, c_out, k, bias=True):
    pass

def network(h, layers):
    pass`,
setup:R`NET = [("conv", 32, 3, 1, 1), ("pool", 2, 2), ("conv", 64, 3, 1, 1), ("pool", 2, 2), ("conv", 128, 3, 2, 1)]`,
T:[["[out_size(224, 7, 2, 3), out_size(32, 3), out_size(32, 3, dilation=2)]","[112, 30, 28]"],["conv_params(3, 64, 3)","1792"],["network(64, NET)","(8, 128, 93248)"]],
h:["A pool layer changes size but not channels and has no parameters."],
sol:R`def out_size(n, k, stride=1, pad=0, dilation=1):
    return (n + 2 * pad - dilation * (k - 1) - 1) // stride + 1

def conv_params(c_in, c_out, k, bias=True):
    return c_in * c_out * k * k + (c_out if bias else 0)

def network(h, layers):
    c, params = 3, 0
    for layer in layers:
        if layer[0] == "conv":
            _, c_out, k, s, p = layer
            params += conv_params(c, c_out, k)
            h, c = out_size(h, k, s, p), c_out
        else:
            _, k, s = layer
            h = out_size(h, k, s)
    return h, c, params`,
why:`Shape errors are the most common bug when building CNNs. "Same" padding (pad = k // 2, stride 1) keeps the size; stride 2 or pooling halves it.`,
w:["Trial and error until the shapes match.","Apply the output-size formula layer by layer.",["Formula for one layer","Params = in × out × k² + bias","Walk the network"],"Pooling layers have no parameters."]});

P({id:"za10",tp:"ml",c:"ml.rl",t:"Value iteration on a tiny MDP",d:"H",pr:2,p:`An MDP is a dict state → action → list of <code>(prob, next_state, reward)</code>; terminal states have no actions. Write <code>value_iteration(mdp, gamma, eps=1e-6)</code> returning <code>(values, policy)</code>: values rounded to 3 and the best action per non-terminal state (ties: alphabetically first action). Iterate V(s) = max over actions of Σ p·(r + γ·V(s')) until the largest change is below eps.`,
sig:"value_iteration(mdp, gamma, eps=1e-6)",
setup:R`MDP = {
    "start": {"safe": [(1.0, "mid", 1)], "risky": [(0.5, "goal", 10), (0.5, "pit", -6)]},
    "mid": {"walk": [(1.0, "goal", 2)], "wait": [(1.0, "mid", 0)]},
    "goal": {},
    "pit": {},
}`,
T:[["value_iteration(MDP, 0.9)","({'start': 2.8, 'mid': 2.0, 'goal': 0.0, 'pit': 0.0}, {'start': 'safe', 'mid': 'walk'})"],["value_iteration(MDP, 0.0)[1]","{'start': 'risky', 'mid': 'walk'}"],["value_iteration({'end': {}}, 0.9)","({'end': 0.0}, {})"]],
h:["Terminal states keep V = 0. Use the previous sweep's values (synchronous updates)."],
sol:R`def value_iteration(mdp, gamma, eps=1e-6):
    V = {s: 0.0 for s in mdp}
    def q(s, a, V):
        return sum(p * (r + gamma * V[n]) for p, n, r in mdp[s][a])
    while True:
        newV = {s: (max(q(s, a, V) for a in acts) if acts else 0.0) for s, acts in mdp.items()}
        delta = max(abs(newV[s] - V[s]) for s in mdp)
        V = newV
        if delta < eps:
            break
    policy = {s: min(acts, key=lambda a: (-round(q(s, a, V), 9), a)) for s, acts in mdp.items() if acts}
    return {s: round(v, 3) for s, v in V.items()}, policy`,
why:`Value iteration is the core idea behind RL: a state's value is the best immediate reward plus discounted future value. The discount γ decides how much the agent cares about later rewards.`,
w:["Greedy one-step decisions.","Repeatedly apply the Bellman update until values settle; then act greedily.",["Initialise V = 0","Bellman update for every state","Stop when changes are tiny","Pick the argmax action"],"With γ = 0 only immediate reward matters, so the policy changes."]});

P({id:"za11",tp:"ml",c:"ml.mlsd",t:"Detect feature drift with PSI",d:"M",pr:2,p:`The Population Stability Index compares a feature's distribution in production with training. Given bin edges, write <code>psi(expected, actual, edges)</code>: bucket each list into bins <code>[edges[i], edges[i+1])</code> (the last bin includes its right edge), take proportions (use 0.0001 for empty bins), and sum <code>(a − e) · ln(a / e)</code>. Round to 4. Write <code>verdict(v)</code>: "stable" below 0.1, "moderate" below 0.25, else "drift".`,
sig:"psi(expected, actual, edges)",st:R`def psi(expected, actual, edges):
    pass

def verdict(v):
    pass`,
setup:R`EDGES = [0, 20, 40, 60, 80, 100]
TRAIN = [10, 25, 30, 45, 50, 55, 65, 70, 85, 95, 35, 42, 58, 61, 22]
SAME = [12, 26, 31, 44, 52, 57, 66, 72, 88, 99, 36, 41, 59, 62, 21]
SHIFT = [70, 75, 80, 85, 90, 95, 99, 100, 88, 82, 77, 66, 91, 93, 97]`,
T:[["[psi(TRAIN, SAME, EDGES), verdict(psi(TRAIN, SAME, EDGES))]","[0.0, 'stable']"],["[psi(TRAIN, SHIFT, EDGES), verdict(psi(TRAIN, SHIFT, EDGES))]","[6.2808, 'drift']"],["[verdict(0.15), verdict(0.25)]","['moderate', 'drift']"]],
h:["Use bisect_right on the inner edges to find each value's bin."],
sol:R`import bisect
import math

def proportions(xs, edges):
    counts = [0] * (len(edges) - 1)
    for x in xs:
        i = min(bisect.bisect_right(edges, x) - 1, len(counts) - 1)
        counts[i] += 1
    return [max(c / len(xs), 0.0001) for c in counts]

def psi(expected, actual, edges):
    e, a = proportions(expected, edges), proportions(actual, edges)
    return round(sum((ai - ei) * math.log(ai / ei) for ai, ei in zip(a, e)), 4)

def verdict(v):
    return "stable" if v < 0.1 else "moderate" if v < 0.25 else "drift"`,
why:`Models degrade when inputs drift away from the training data. Monitoring PSI per feature is a standard alarm in production ML systems, often before accuracy can even be measured.`,
w:["Only watching model accuracy, which needs delayed labels.","Compare binned input distributions between training and production.",["Bin both samples","Proportions with a floor","Sum (a−e)·ln(a/e)","Threshold"],"An empty bin would make ln(0): use a small floor."]});

P({id:"za12",tp:"ml",c:"ml.features",t:"One-hot and smoothed target encoding",d:"M",pr:2,p:`Write <code>one_hot(values)</code> returning <code>(categories, rows)</code> with sorted categories and a 0/1 list per value. Write <code>target_encode(values, targets, m)</code>: each category is encoded as <code>(n·mean_c + m·global_mean) / (n + m)</code> where n is the category count, rounded to 3; return a dict category → encoding. Smoothing pulls rare categories toward the global mean.`,
sig:"one_hot(values)",st:R`def one_hot(values):
    pass

def target_encode(values, targets, m):
    pass`,
setup:R`CITY = ["paris", "rome", "paris", "oslo", "rome", "paris"]
BOUGHT = [1, 0, 1, 1, 0, 0]`,
T:[["one_hot(['b', 'a', 'b'])","(['a', 'b'], [[0, 1], [1, 0], [0, 1]])"],["target_encode(CITY, BOUGHT, 0)","{'paris': 0.667, 'rome': 0.0, 'oslo': 1.0}"],["target_encode(CITY, BOUGHT, 2)","{'paris': 0.6, 'rome': 0.25, 'oslo': 0.667}"]],
h:["Group targets by category; compute the global mean once."],
sol:R`def one_hot(values):
    cats = sorted(set(values))
    return cats, [[1 if v == c else 0 for c in cats] for v in values]

def target_encode(values, targets, m):
    g = sum(targets) / len(targets)
    groups = {}
    for v, t in zip(values, targets):
        groups.setdefault(v, []).append(t)
    return {c: round((len(ts) * (sum(ts) / len(ts)) + m * g) / (len(ts) + m), 3) for c, ts in groups.items()}`,
why:`One-hot explodes with thousands of categories; target encoding is compact but leaks the label and overfits rare categories. Smoothing (and computing it on training folds only) controls both.`,
w:["One-hot for a million user ids.","Replace a category by its (smoothed) average target.",["Global mean","Per-category mean and count","Blend by count and m"],"With m = 0, a category seen once gets a perfect 0 or 1: overfitting."]});

P({id:"za13",tp:"ml",c:"ml.rnn",t:"One step of an LSTM cell",d:"H",pr:2,p:`For scalar input x and state (h, c), with weights a dict of gate → <code>(w_x, w_h, b)</code> for gates "i", "f", "o" (sigmoid) and "g" (tanh): i, f, o = σ(w_x·x + w_h·h + b), g = tanh(...); c' = f·c + i·g; h' = o·tanh(c'). Write <code>lstm_step(x, h, c, W)</code> returning <code>(h', c')</code> rounded to 4, and <code>run(xs, W)</code> returning the list of h after each input (each rounded to 4) starting from h = c = 0. Inside <code>run</code>, pass the unrounded h and c on to the next step.`,
sig:"lstm_step(x, h, c, W)",st:R`def lstm_step(x, h, c, W):
    pass

def run(xs, W):
    pass`,
setup:R`W = {"i": (1.0, 0.5, 0.0), "f": (0.0, 0.0, 3.0), "o": (0.0, 0.0, 5.0), "g": (1.0, 0.0, 0.0)}
FORGET = dict(W, f=(0.0, 0.0, -5.0))`,
T:[["lstm_step(1.0, 0.0, 0.0, W)","(0.5022, 0.5568)"],["run([1, 0, 0, 0], W)","[0.5022, 0.4824, 0.4631, 0.4443]"],["run([1, 0, 0, 0], FORGET)[-1] < run([1, 0, 0, 0], W)[-1]","True"]],
h:["Keep full precision inside run; round only what you return."],
sol:R`import math

def sig(z):
    return 1 / (1 + math.exp(-z))

def _step(x, h, c, W):
    gate = {k: w[0] * x + w[1] * h + w[2] for k, w in W.items()}
    i, f, o = sig(gate["i"]), sig(gate["f"]), sig(gate["o"])
    g = math.tanh(gate["g"])
    c2 = f * c + i * g
    return o * math.tanh(c2), c2

def lstm_step(x, h, c, W):
    h2, c2 = _step(x, h, c, W)
    return round(h2, 4), round(c2, 4)

def run(xs, W):
    h = c = 0.0
    out = []
    for x in xs:
        h, c = _step(x, h, c, W)
        out.append(round(h, 4))
    return out`,
why:`The cell state c is updated additively and scaled by the forget gate, so information (and gradients) can survive many steps. With a forget gate near 1, the first input is still remembered after three zeros.`,
w:["A plain RNN, whose memory fades fast.","Gates decide what to write, keep and output.",["Compute four gate pre-activations","Sigmoid for i, f, o; tanh for g","Update c","h from c"],"A forget gate near 0 wipes the memory every step."]});

// ---------- data ----------
P({id:"za14",tp:"ml",c:"data.intro",t:"Profile a dataset before analysing it",d:"E",pr:1,p:`Write <code>profile(rows)</code> for a list of dicts (missing keys count as null, as does <code>None</code> and <code>""</code>). Return a dict column → <code>{"nulls": n, "distinct": n, "top": most common non-null value}</code> over the union of all columns (ties for top: the value seen first).`,
sig:"profile(rows)",
setup:R`ROWS = [{"id": 1, "country": "FR", "age": 31}, {"id": 2, "country": "", "age": None}, {"id": 3, "country": "FR"}, {"id": 4, "country": "DE", "age": 31}, {"id": 5, "country": "DE", "age": 40}]`,
T:[["profile(ROWS)","{'id': {'nulls': 0, 'distinct': 5, 'top': 1}, 'country': {'nulls': 1, 'distinct': 2, 'top': 'FR'}, 'age': {'nulls': 2, 'distinct': 2, 'top': 31}}"],["profile([])","{}"],["profile([{'a': None}])['a']","{'nulls': 1, 'distinct': 0, 'top': None}"]],
h:["Collect non-null values per column in order; Counter.most_common keeps first-seen order for ties."],
sol:R`from collections import Counter

def profile(rows):
    cols = []
    for r in rows:
        for k in r:
            if k not in cols:
                cols.append(k)
    out = {}
    for c in cols:
        vals = [r.get(c) for r in rows]
        good = [v for v in vals if v is not None and v != ""]
        top = Counter(good).most_common(1)
        out[c] = {"nulls": len(vals) - len(good), "distinct": len(set(good)), "top": top[0][0] if top else None}
    return out`,
why:`Every analysis should start with a profile: how many values are missing, how many distinct values, what's most common. It catches broken joins, empty strings pretending to be data, and columns that are constant.`,
w:["Jumping straight to averages.","Count nulls, distinct values and the mode for each column.",["Collect all columns","Treat missing, None and empty as null","Count distinct and the top value"],"Empty strings are nulls in disguise."]});

P({id:"za15",tp:"ml",c:"data.intro",t:"Clean messy numbers and dates",d:"M",pr:2,p:`Write <code>to_number(s)</code>: strip spaces, currency symbols ($ € £), thousands commas and a trailing %, treat <code>(123)</code> as negative, return a float or None if it can't be parsed. Write <code>to_date(s)</code> accepting <code>YYYY-MM-DD</code>, <code>DD/MM/YYYY</code> and <code>Mon D, YYYY</code> (e.g. "Mar 5, 2024") and returning ISO <code>YYYY-MM-DD</code> or None. Both functions ignore spaces around the text.`,
sig:"to_number(s)",st:R`def to_number(s):
    pass

def to_date(s):
    pass`,
T:[["[to_number(x) for x in ('$1,234.50', ' 12% ', '(300)', '€0.5', 'n/a', '')]","[1234.5, 12.0, -300.0, 0.5, None, None]"],["[to_date(x) for x in ('2024-03-05', '05/03/2024', 'Mar 5, 2024', '2024/03/05')]","['2024-03-05', '2024-03-05', '2024-03-05', None]"],["to_number('-7')","-7.0"]],
h:["datetime.strptime with each format in turn."],
sol:R`from datetime import datetime

def to_number(s):
    t = s.strip().replace(",", "")
    for sym in "$€£":
        t = t.replace(sym, "")
    t = t.rstrip("%").strip()
    neg = t.startswith("(") and t.endswith(")")
    if neg:
        t = t[1:-1]
    try:
        v = float(t)
    except ValueError:
        return None
    return -v if neg else v

def to_date(s):
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%b %d, %Y"):
        try:
            return datetime.strptime(s.strip(), fmt).strftime("%Y-%m-%d")
        except ValueError:
            pass
    return None`,
why:`Real data arrives as text in many formats. Cleaning it into typed values, and returning None rather than guessing, is most of the work in any data project.`,
w:["float(s) and hope.","Normalise the text, try known formats, return None when unsure.",["Strip symbols and separators","Handle accounting negatives","Try each date format"],"05/03/2024 is 5 March in most of the world but May 3 in the US: decide and document."]});

P({id:"za16",tp:"ml",c:"data.pandas",t:"A left join with default values",d:"E",pr:2,p:`Write <code>left_join(left, right, on, defaults)</code> for lists of dicts: every left row appears once per matching right row (or once with <code>defaults</code> filled in if there's no match). Right columns overwrite nothing on the left except new keys. This is <code>pd.merge(how="left")</code> followed by <code>fillna</code>.`,
sig:"left_join(left, right, on, defaults)",
setup:R`ORDERS = [{"oid": 1, "cid": "a", "amt": 30}, {"oid": 2, "cid": "b", "amt": 5}, {"oid": 3, "cid": "z", "amt": 9}]
CUSTOMERS = [{"cid": "a", "name": "Ana", "tier": "gold"}, {"cid": "b", "name": "Bo", "tier": "free"}]`,
T:[["left_join(ORDERS, CUSTOMERS, 'cid', {'name': 'unknown', 'tier': 'free'})","[{'oid': 1, 'cid': 'a', 'amt': 30, 'name': 'Ana', 'tier': 'gold'}, {'oid': 2, 'cid': 'b', 'amt': 5, 'name': 'Bo', 'tier': 'free'}, {'name': 'unknown', 'tier': 'free', 'oid': 3, 'cid': 'z', 'amt': 9}]"],["len(left_join(ORDERS, CUSTOMERS + [{'cid': 'a', 'name': 'Ana2', 'tier': 'x'}], 'cid', {}))","4"],["left_join([], CUSTOMERS, 'cid', {})","[]"]],
h:["Index right rows by key into lists; for each left row, extend with each match or with defaults."],
sol:R`def left_join(left, right, on, defaults):
    idx = {}
    for r in right:
        idx.setdefault(r[on], []).append(r)
    out = []
    for l in left:
        matches = idx.get(l[on])
        if not matches:
            out.append({**defaults, **l})
            continue
        for r in matches:
            row = dict(l)
            for k, v in r.items():
                row.setdefault(k, v)
            out.append(row)
    return out`,
why:`Left joins keep every row of the main table; duplicate keys on the right multiply rows, which silently inflates sums. Checking row counts before and after a merge catches it.`,
w:["Nested loops over both tables.","Index the right table by key, then look up each left row.",["Build the index","Append matches or defaults","Don't overwrite left columns"],"A duplicated key on the right duplicates left rows."]});

P({id:"za17",tp:"ml",c:"data.etl",t:"Upsert: keep the latest version of each record",d:"M",pr:2,p:`Write <code>upsert(target, batch, key, ts)</code>: both are lists of dicts. For each key, keep the record with the greatest <code>ts</code> field across target and batch (on a tie the record that comes later wins, and the batch comes after the target); records with <code>"_deleted": True</code> remove the key if they are the latest. Return the result sorted by key.`,
sig:"upsert(target, batch, key, ts)",
setup:R`TARGET = [{"id": 1, "email": "a@x", "updated": 5}, {"id": 2, "email": "b@x", "updated": 5}, {"id": 3, "email": "c@x", "updated": 9}]
BATCH = [{"id": 1, "email": "a@new", "updated": 7}, {"id": 2, "email": "b@old", "updated": 3}, {"id": 3, "updated": 10, "_deleted": True}, {"id": 4, "email": "d@x", "updated": 1}, {"id": 1, "email": "a@newer", "updated": 8}]`,
T:[["upsert(TARGET, BATCH, 'id', 'updated')","[{'id': 1, 'email': 'a@newer', 'updated': 8}, {'id': 2, 'email': 'b@x', 'updated': 5}, {'id': 4, 'email': 'd@x', 'updated': 1}]"],["upsert([], [], 'id', 'updated')","[]"],["upsert([{'id': 1, 'v': 'old', 't': 2}], [{'id': 1, 'v': 'new', 't': 2}], 'id', 't')","[{'id': 1, 'v': 'new', 't': 2}]"]],
h:["Put the target rows into a dict by key. Then walk the batch: a row replaces the stored one when its ts is at least as large."],
sol:R`def upsert(target, batch, key, ts):
    latest = {}
    for r in target:
        latest[r[key]] = r
    for r in batch:
        cur = latest.get(r[key])
        if cur is None or r[ts] >= cur[ts]:
            latest[r[key]] = r
    return [r for k, r in sorted(latest.items()) if not r.get("_deleted")]`,
why:`Pipelines receive late, duplicated and out-of-order updates. A MERGE keyed on id with a "newer wins" rule makes loads idempotent: running the same batch twice changes nothing.`,
w:["Appending every batch, which duplicates rows.","For each key keep the newest version; deletions are versions too.",["Index the target","Apply batch rows if newer","Drop tombstones"],"An older update (b@old) must not overwrite a newer row."]});

P({id:"za18",tp:"ml",c:"data.warehouse",t:"Partition pruning: which files does a query read?",d:"E",pr:2,p:`A table is partitioned by day into files <code>dt=YYYY-MM-DD/part-N</code>. Write <code>prune(files, start, end)</code> returning the files whose date is in [start, end] (inclusive), keeping input order, and <code>scanned_mb(files, sizes, start, end)</code> returning <code>(pruned_mb, full_mb)</code>.`,
sig:"prune(files, start, end)",st:R`def prune(files, start, end):
    pass

def scanned_mb(files, sizes, start, end):
    pass`,
setup:R`FILES = ["dt=2024-05-01/part-0", "dt=2024-05-01/part-1", "dt=2024-05-02/part-0", "dt=2024-05-03/part-0", "dt=2024-05-10/part-0"]
SIZES = dict(zip(FILES, [120, 80, 150, 140, 300]))`,
T:[["prune(FILES, '2024-05-02', '2024-05-03')","['dt=2024-05-02/part-0', 'dt=2024-05-03/part-0']"],["scanned_mb(FILES, SIZES, '2024-05-01', '2024-05-01')","(200, 790)"],["prune(FILES, '2024-06-01', '2024-06-30')","[]"]],
h:["The date is the text between 'dt=' and '/'."],
sol:R`def prune(files, start, end):
    return [f for f in files if start <= f.split("/")[0][3:] <= end]

def scanned_mb(files, sizes, start, end):
    return sum(sizes[f] for f in prune(files, start, end)), sum(sizes[f] for f in files)`,
why:`Warehouses (BigQuery, Snowflake, Hive) charge and run by bytes scanned. A WHERE clause on the partition column lets the engine skip whole files; a function around it (DATE(ts)) often doesn't.`,
w:["Filtering after reading every file.","Use the partition value in the path to skip files.",["Parse the date from the path","Keep files in range","Compare scanned size"],"ISO dates compare correctly as strings."]});

P({id:"za19",tp:"ml",c:"data.star",t:"Query a star schema: revenue by category and month",d:"M",pr:2,p:`Facts are <code>(date_key, product_key, qty, price)</code>; <code>dim_date</code> maps date_key → dict with <code>month</code>; <code>dim_product</code> maps product_key → dict with <code>category</code>. Write <code>revenue(facts, dim_date, dim_product)</code> returning a sorted list of <code>(month, category, revenue)</code> (qty × price summed, rounded to 2).`,
sig:"revenue(facts, dim_date, dim_product)",
setup:R`DD = {20240501: {"month": "2024-05"}, 20240502: {"month": "2024-05"}, 20240601: {"month": "2024-06"}}
DP = {1: {"category": "books"}, 2: {"category": "games"}, 3: {"category": "books"}}
FACTS = [(20240501, 1, 2, 10.0), (20240502, 3, 1, 25.5), (20240502, 2, 1, 60.0), (20240601, 1, 3, 10.0), (20240601, 2, 2, 55.0)]`,
T:[["revenue(FACTS, DD, DP)","[('2024-05', 'books', 45.5), ('2024-05', 'games', 60.0), ('2024-06', 'books', 30.0), ('2024-06', 'games', 110.0)]"],["revenue([], DD, DP)","[]"],["revenue(FACTS[:1], DD, DP)","[('2024-05', 'books', 20.0)]"]],
h:["Look up both dimensions for each fact and add into a dict keyed by (month, category)."],
sol:R`def revenue(facts, dim_date, dim_product):
    out = {}
    for d, p, qty, price in facts:
        k = (dim_date[d]["month"], dim_product[p]["category"])
        out[k] = out.get(k, 0) + qty * price
    return sorted((m, c, round(v, 2)) for (m, c), v in out.items())`,
why:`In a star schema, facts hold numbers and keys; dimensions hold the descriptive attributes you group by. Every BI query is "join facts to a few dimensions, group, sum".`,
w:["Storing category and month on every fact row.","Join each fact to its dimensions, then aggregate.",["Look up date and product","Group by (month, category)","Sum qty × price"],"Facts must never be counted twice: one row per sale."]});

P({id:"za20",tp:"ml",c:"data.parquet",t:"Skip row groups with min/max statistics",d:"M",pr:2,p:`Parquet stores min and max per column for each row group. Row groups are dicts like <code>{"rows": 1000, "stats": {"price": (3, 80), "country": ("DE", "FR")}}</code>. Write <code>to_read(groups, col, op, value)</code> returning the indexes of row groups that might contain matches for <code>col op value</code> with op in <code>"=", "&lt;", "&gt;", "&lt;=", "&gt;="</code>, and <code>rows_skipped(groups, col, op, value)</code>.`,
sig:"to_read(groups, col, op, value)",st:R`def to_read(groups, col, op, value):
    pass

def rows_skipped(groups, col, op, value):
    pass`,
setup:R`RG = [{"rows": 1000, "stats": {"price": (3, 80), "country": ("DE", "FR")}},
      {"rows": 1000, "stats": {"price": (50, 200), "country": ("AT", "BE")}},
      {"rows": 500, "stats": {"price": (210, 900), "country": ("US", "US")}}]`,
T:[["[to_read(RG, 'price', '>', 200), to_read(RG, 'price', '<', 50), to_read(RG, 'price', '=', 80)]","[[2], [0], [0, 1]]"],["[to_read(RG, 'country', '=', 'US'), rows_skipped(RG, 'country', '=', 'CH')]","[[2], 2500]"],["to_read(RG, 'price', '>=', 900)","[2]"]],
h:["A group can be skipped if its [min, max] range can't satisfy the predicate, e.g. for '>' when max ≤ value."],
sol:R`def might(lo, hi, op, v):
    if op == "=":
        return lo <= v <= hi
    if op == "<":
        return lo < v
    if op == "<=":
        return lo <= v
    if op == ">":
        return hi > v
    return hi >= v

def to_read(groups, col, op, value):
    return [i for i, g in enumerate(groups) if might(*g["stats"][col], op, value)]

def rows_skipped(groups, col, op, value):
    keep = set(to_read(groups, col, op, value))
    return sum(g["rows"] for i, g in enumerate(groups) if i not in keep)`,
why:`Predicate pushdown with min/max stats is why sorted or clustered Parquet files are so fast to query: most row groups are skipped without being read. Unsorted data gives wide ranges and little skipping.`,
w:["Reading every row and then filtering.","Use each group's min and max to rule it out.",["Get the column's range","Test whether any value in range can match","Sum rows of skipped groups"],"min/max can only prove absence, never presence."]});

P({id:"za21",tp:"ml",c:"data.spark",t:"How many partitions, and is there skew?",d:"E",pr:2,p:`Write <code>partitions_for(total_mb, target_mb=128)</code> = ceil(total / target) (at least 1). Write <code>skew(sizes_mb)</code> returning <code>(max/median ratio rounded to 1, list of indexes of partitions larger than 3× the median)</code>. One huge partition makes a whole stage wait for one task.`,
sig:"partitions_for(total_mb, target_mb=128)",st:R`def partitions_for(total_mb, target_mb=128):
    pass

def skew(sizes_mb):
    pass`,
T:[["[partitions_for(10000), partitions_for(50), partitions_for(0)]","[79, 1, 1]"],["skew([120, 130, 110, 900, 125, 118, 400])","(7.2, [3, 6])"],["skew([100, 100, 100])","(1.0, [])"]],
h:["statistics.median."],
sol:R`import math
import statistics

def partitions_for(total_mb, target_mb=128):
    return max(1, math.ceil(total_mb / target_mb))

def skew(sizes_mb):
    med = statistics.median(sizes_mb)
    return round(max(sizes_mb) / med, 1), [i for i, s in enumerate(sizes_mb) if s > 3 * med]`,
why:`A Spark stage finishes when its slowest task does. Partitions of ~100–200 MB keep tasks balanced; a skewed key (one customer with half the data) needs salting or adaptive query execution.`,
w:["Leaving the default 200 shuffle partitions for every job.","Size partitions from the data and watch for outliers.",["Ceil total / target","Median partition size","Ratio of max to median","Flag big outliers"],"Use the median, not the mean: the outlier itself inflates the mean."]});

P({id:"za22",tp:"ml",c:"data.streaming",t:"Sliding windows: counts per window",d:"M",pr:2,p:`Write <code>sliding_counts(events, size, slide)</code>: windows start at multiples of <code>slide</code> and cover <code>[start, start + size)</code>; an event at time t belongs to every window containing t. Return a sorted list of <code>(window_start, count)</code> for windows with at least one event (window starts may be negative only if t &lt; size; ignore negative starts).`,
sig:"sliding_counts(events, size, slide)",
T:[["sliding_counts([1, 4, 6, 11, 12], 10, 5)","[(0, 3), (5, 3), (10, 2)]"],["sliding_counts([0, 1, 2], 3, 3)","[(0, 3)]"],["sliding_counts([], 10, 5)","[]"]],
h:["For each event, the window starts are the multiples of slide in (t − size, t]."],
sol:R`def sliding_counts(events, size, slide):
    counts = {}
    for t in events:
        start = (t // slide) * slide
        while start > t - size:
            if start >= 0:
                counts[start] = counts.get(start, 0) + 1
            start -= slide
    return sorted(counts.items())`,
why:`Sliding windows ("events in the last 10 minutes, updated every 5") overlap, so each event is counted in size/slide windows. Tumbling windows are the special case slide = size.`,
w:["Assigning each event to one window.","An event belongs to every window whose range contains it.",["Latest window start ≤ t","Walk back by slide while the window still contains t","Count"],"The window [start, start + size) excludes its end."]});

P({id:"za23",tp:"ml",c:"data.airflow",t:"Which runs does a backfill need?",d:"E",pr:2,p:`Write <code>backfill(start, end, done, every="day")</code> returning the logical dates (ISO strings for days, <code>YYYY-MM-DDTHH</code> for "hour") from start to end inclusive that are not in <code>done</code>, in order. start and end use the same format as the output.`,
sig:"backfill(start, end, done, every='day')",
T:[["backfill('2024-05-01', '2024-05-06', {'2024-05-02', '2024-05-05'})","['2024-05-01', '2024-05-03', '2024-05-04', '2024-05-06']"],["backfill('2024-05-01T22', '2024-05-02T01', set(), 'hour')","['2024-05-01T22', '2024-05-01T23', '2024-05-02T00', '2024-05-02T01']"],["backfill('2024-02-28', '2024-03-01', set())","['2024-02-28', '2024-02-29', '2024-03-01']"]],
h:["Parse with datetime.strptime, step with timedelta, format back."],
sol:R`from datetime import datetime, timedelta

def backfill(start, end, done, every="day"):
    fmt, step = ("%Y-%m-%d", timedelta(days=1)) if every == "day" else ("%Y-%m-%dT%H", timedelta(hours=1))
    t, stop, out = datetime.strptime(start, fmt), datetime.strptime(end, fmt), []
    while t <= stop:
        s = t.strftime(fmt)
        if s not in done:
            out.append(s)
        t += step
    return out`,
why:`Orchestrators run each interval as its own task with a logical date. A backfill fills the missing intervals, which only works if tasks are idempotent and parameterised by that date, not by "now".`,
w:["Rerunning everything from scratch.","Enumerate intervals and skip the ones already done.",["Parse the range","Step by the schedule","Skip completed runs"],"Use real date arithmetic: 2024 is a leap year."]});

P({id:"za24",tp:"ml",c:"data.quality",t:"Alert on an unusual daily row count",d:"M",pr:2,p:`Write <code>anomalies(counts, window=7, z=3.0)</code> for a list of daily row counts: for each day with at least <code>window</code> previous days, compute the mean and population standard deviation of the previous <code>window</code> days; flag the day if <code>|count − mean| &gt; z · std</code> (if std is 0, flag any change). Return the flagged day indexes.`,
sig:"anomalies(counts, window=7, z=3.0)",
T:[["anomalies([100, 104, 98, 101, 99, 103, 97, 100, 40, 102])","[8]"],["anomalies([5] * 8 + [6])","[8]"],["anomalies([10, 12])","[]"]],
h:["statistics.pstdev on the trailing window."],
sol:R`import statistics

def anomalies(counts, window=7, z=3.0):
    out = []
    for i in range(window, len(counts)):
        prev = counts[i - window:i]
        m, s = statistics.mean(prev), statistics.pstdev(prev)
        if (s == 0 and counts[i] != m) or (s > 0 and abs(counts[i] - m) > z * s):
            out.append(i)
    return out`,
why:`A pipeline that "succeeds" but loads 40% of the usual rows is worse than one that fails loudly. Volume checks against a trailing baseline catch silent upstream breakages.`,
w:["Only checking that the job finished.","Compare each day's count with the recent mean and spread.",["Trailing window","Mean and std","Flag beyond z standard deviations"],"After an anomaly, the bad day sits in the next windows and widens the std."]});
