// Practice for the machine learning lessons: every algorithm implemented from scratch in plain
// Python on tiny datasets (no numpy needed), so you see exactly what the library calls do,
// plus design exercises and LeetCode links.

// ---------- ml.intro ----------
P({id:"ml1",tp:"ml",c:"ml.intro",t:"Split the data and beat the baseline",d:"E",pr:1,p:`Write <code>split(rows, test_fraction)</code> that puts the <b>last</b> round(len × fraction) rows in the test set (rows are assumed shuffled already) and returns <code>(train, test)</code>. Then <code>baseline_accuracy(train_labels, test_labels)</code>: predict the most common training label (ties: smallest label) for every test row and return the accuracy rounded to 2 decimals. Any real model must beat this number.`,
sig:"baseline_accuracy(train_labels, test_labels)",st:R`def split(rows, test_fraction):
    pass

def baseline_accuracy(train_labels, test_labels):
    pass`,
T:[["split(list(range(10)), 0.2)","([0, 1, 2, 3, 4, 5, 6, 7], [8, 9])"],["baseline_accuracy(['spam', 'ham', 'ham', 'ham'], ['ham', 'spam', 'ham'])","0.67"],["baseline_accuracy([1, 0, 1, 0], [0, 0, 1])","0.67"],["split([1, 2, 3], 0)","([1, 2, 3], [])"]],
h:[`collections.Counter(...).most_common() gives counts; pick the max count, then the smallest label among ties.`],
sol:R`from collections import Counter
def split(rows, test_fraction):
    n = round(len(rows) * test_fraction)
    return rows[:len(rows) - n], rows[len(rows) - n:]

def baseline_accuracy(train_labels, test_labels):
    counts = Counter(train_labels)
    best = max(counts.values())
    guess = min(l for l in counts if counts[l] == best)
    return round(sum(1 for y in test_labels if y == guess) / len(test_labels), 2)`,
why:`A model that is 95% accurate sounds great until you notice 95% of emails aren't spam. Always compare with a trivial baseline, and always evaluate on data the model never trained on.`,
w:["Reporting training accuracy with no baseline.","Hold out test data; compare against predicting the majority class.",["Last fraction of rows → test","Most common training label","Accuracy of always predicting it"],"Shuffle before splitting in real data, unless it's time-ordered (then split by time)."]});

// ---------- ml.linalg ----------
P({id:"ml2",tp:"ml",c:"ml.linalg",t:"Matrix multiply and transpose",d:"E",pr:1,p:`Matrices are lists of rows. Write <code>transpose(A)</code>, <code>matmul(A, B)</code> (raise <code>ValueError</code> if the inner dimensions don't match) and <code>matvec(A, x)</code>.`,
sig:"matmul(A, B)",st:R`def transpose(A):
    pass

def matmul(A, B):
    pass

def matvec(A, x):
    pass`,
setup:R`def bad():
    try:
        matmul([[1, 2]], [[1, 2]])
        return "no error"
    except ValueError:
        return "ValueError"`,
T:[["transpose([[1, 2, 3], [4, 5, 6]])","[[1, 4], [2, 5], [3, 6]]"],["matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]])","[[19, 22], [43, 50]]"],["matmul([[1, 2, 3]], [[1], [2], [3]])","[[14]]"],["matvec([[2, 0], [0, 3]], [4, 5])","[8, 15]"],["bad()","'ValueError'"]],
h:[`transpose: [list(col) for col in zip(*A)]. matmul: entry (i, j) is the dot product of row i of A and column j of B.`],
sol:R`def transpose(A):
    return [list(col) for col in zip(*A)]

def matmul(A, B):
    if len(A[0]) != len(B):
        raise ValueError("shapes don't match")
    cols = transpose(B)
    return [[sum(a * b for a, b in zip(row, col)) for col in cols] for row in A]

def matvec(A, x):
    return [sum(a * b for a, b in zip(row, x)) for row in A]`,
why:`A neural network layer is a matrix–vector product plus a bias; a batch is a matrix–matrix product. GPUs exist largely to do these fast. (m × n) @ (n × p) → (m × p): the inner dimensions must match.`,
w:["Nested index loops with off-by-one errors.","Rows of A dotted with columns of B.",["Transpose with zip(*A)","Check inner dimensions","Each entry is a dot product"],"Matrix multiplication is not commutative: AB ≠ BA in general."]});

P({id:"ml3",tp:"ml",c:"ml.linalg",t:"Norms and cosine similarity",d:"E",pr:1,p:`Write <code>norm(v)</code> (Euclidean length), <code>cosine(a, b)</code> (dot product divided by both norms, rounded to 4 decimals; 0.0 if either vector is all zeros) and <code>most_similar(query, items)</code> returning the key of the item vector (from a dict) with the highest cosine to query, compared before rounding.`,
sig:"cosine(a, b)",st:R`def norm(v):
    pass

def cosine(a, b):
    pass

def most_similar(query, items):
    pass`,
setup:R`ITEMS = {"cat": [0.9, 0.1, 0.0], "dog": [0.8, 0.3, 0.1], "car": [0.0, 0.2, 0.9]}`,
T:[["norm([3, 4])","5.0"],["cosine([1, 0], [0, 1])","0.0"],["cosine([1, 2], [2, 4])","1.0"],["cosine([1, 1], [-1, -1])","-1.0"],["most_similar([0.1, 0.1, 1.0], ITEMS)","'car'"],["cosine([0, 0], [1, 1])","0.0"]],
h:[`math.sqrt(sum(x * x for x in v)).`],
sol:R`import math
def norm(v):
    return math.sqrt(sum(x * x for x in v))

def _cos(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return sum(x * y for x, y in zip(a, b)) / (na * nb)

def cosine(a, b):
    return round(_cos(a, b), 4)

def most_similar(query, items):
    return max(items, key=lambda k: _cos(query, items[k]))   # not rounded, or close vectors would tie`,
why:`Cosine similarity compares direction, not length: the core of embedding search, recommendations and RAG retrieval. Normalising vectors once lets you use a plain dot product.`,
w:["Comparing raw distances favours short vectors.","Compare angles: dot product over the product of lengths.",["norm = √(Σx²)","cos = a·b / (|a||b|)","Pick the highest"],"Guard against zero vectors (division by zero)."]});

// ---------- ml.probability ----------
P({id:"ml4",tp:"ml",c:"ml.probability",t:"Bayes' rule: the medical test",d:"E",pr:1,p:`A disease affects <code>prevalence</code> of people. A test detects it with probability <code>sensitivity</code> (true positive rate) and wrongly flags healthy people with probability <code>false_positive_rate</code>. Write <code>p_disease_given_positive(prevalence, sensitivity, false_positive_rate)</code>, rounded to 4 decimals. If nobody can test positive, return 0.0.`,
sig:"p_disease_given_positive(prevalence, sensitivity, false_positive_rate)",
T:[["p_disease_given_positive(0.01, 0.99, 0.05)","0.1667"],["p_disease_given_positive(0.5, 0.9, 0.1)","0.9"],["p_disease_given_positive(0.001, 1.0, 0.01)","0.091"],["p_disease_given_positive(0, 0.9, 0.1)","0.0"]],
h:[`P(D|+) = P(+|D)·P(D) / P(+), and P(+) = P(+|D)·P(D) + P(+|healthy)·P(healthy).`],
sol:R`def p_disease_given_positive(prevalence, sensitivity, false_positive_rate):
    tp = sensitivity * prevalence
    fp = false_positive_rate * (1 - prevalence)
    return round(tp / (tp + fp), 4) if tp + fp else 0.0`,
why:`Even a 99% sensitive test is usually wrong when it says "positive" for a rare disease, because healthy people vastly outnumber sick ones. The same base-rate effect makes fraud and anomaly detectors flood you with false alarms.`,
w:["Thinking a 99%-accurate test means a 99% chance you're sick.","Weigh true positives against false positives from the much larger healthy group.",["True positives = sensitivity × prevalence","False positives = FPR × (1 − prevalence)","Posterior = TP / (TP + FP)"],"Picture 10,000 people: 100 sick (99 flagged), 9,900 healthy (495 flagged)."]});

P({id:"ml5",tp:"ml",c:"ml.probability",t:"Describe a sample",d:"E",pr:1,p:`Write <code>describe(xs)</code> returning a dict with <code>mean</code>, <code>median</code>, <code>var</code> (sample variance, dividing by n − 1), <code>std</code> and <code>z_max</code> (the z-score of the largest value), all rounded to 2 decimals.`,
sig:"describe(xs)",
T:[["describe([2, 4, 4, 4, 5, 5, 7, 9])","{'mean': 5.0, 'median': 4.5, 'var': 4.57, 'std': 2.14, 'z_max': 1.87}"],["describe([1, 2, 3, 4, 100])","{'mean': 22.0, 'median': 3, 'var': 1902.5, 'std': 43.62, 'z_max': 1.79}"],["describe([5, 5])","{'mean': 5.0, 'median': 5.0, 'var': 0.0, 'std': 0.0, 'z_max': 0.0}"]],
h:[`Median: average the two middle values when n is even. z = (x − mean) / std; define it as 0 when std is 0.`],
sol:R`import math
def describe(xs):
    n = len(xs)
    mean = sum(xs) / n
    s = sorted(xs)
    median = s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2
    var = sum((x - mean) ** 2 for x in xs) / (n - 1)
    std = math.sqrt(var)
    z = (max(xs) - mean) / std if std else 0.0
    return {"mean": round(mean, 2), "median": round(median, 2), "var": round(var, 2),
            "std": round(std, 2), "z_max": round(z, 2)}`,
why:`The second test shows why medians matter: one outlier drags the mean to 22 while the median stays 3. Sample variance divides by n − 1 (Bessel's correction) because the sample mean is fitted to the same data.`,
w:["Reporting only the mean hides skew and outliers.","Centre (mean, median), spread (variance, std) and how unusual a value is (z).",["Mean and median","Sample variance with n − 1","z-score of the maximum"],"statistics.stdev uses n − 1; numpy's std defaults to n."]});

// ---------- ml.linreg ----------
P({id:"ml6",tp:"ml",c:"ml.linreg",t:"Least squares by formula",d:"E",pr:1,p:`Fit y = slope × x + intercept to points with the closed-form least-squares solution: slope = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)². Write <code>fit(xs, ys)</code> returning <code>(slope, intercept, r2)</code> rounded to 3 decimals, where r² = 1 − SS_res / SS_tot. If all the ys are equal, the line goes through every point: r² is 1.0. (Compare the ys themselves for that, because rounding can leave SS_tot a tiny bit above 0.)`,
sig:"fit(xs, ys)",
T:[["fit([1, 2, 3, 4], [3, 5, 7, 9])","(2.0, 1.0, 1.0)"],["fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5])","(0.6, 2.2, 0.6)"],["fit([0, 1, 2], [1, 1, 1])","(0.0, 1.0, 1.0)"]],
h:[`If all ys are equal SS_tot is 0: define r² as 1.0 then (the line fits perfectly). Check that with max(ys) == min(ys): the mean of three 0.1s isn't exactly 0.1, so the computed SS_tot is tiny but not 0.`],
sol:R`def fit(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    intercept = my - slope * mx
    ss_res = sum((y - (slope * x + intercept)) ** 2 for x, y in zip(xs, ys))
    ss_tot = sum((y - my) ** 2 for y in ys)
    r2 = 1 - ss_res / ss_tot if max(ys) > min(ys) else 1.0
    return round(slope, 3), round(intercept, 3), round(r2, 3)`,
why:`Linear regression is the baseline for every numeric prediction. r² says what fraction of the variance the line explains; a high r² still doesn't prove causation or that a straight line is the right shape.`,
w:["Eyeballing a line through the points.","Minimise squared errors; the formula gives the exact answer.",["Means of x and y","Slope from covariance / variance","Intercept from the means; r² from residuals"],"The line always passes through (x̄, ȳ)."]});

// ---------- ml.gd ----------
P({id:"ml7",tp:"ml",c:"ml.gd",t:"Gradient descent for a line",d:"M",pr:1,p:`Fit y = w·x + b by batch gradient descent on mean squared error. Start at w = b = 0; each epoch compute the gradients dw = (2/n) Σ (ŷ − y)·x and db = (2/n) Σ (ŷ − y), then w −= lr·dw and b −= lr·db. Write <code>gd(xs, ys, lr, epochs)</code> returning <code>(w, b, final_mse)</code> rounded to 3 decimals.`,
sig:"gd(xs, ys, lr, epochs)",
setup:R`X = [1, 2, 3, 4]
Y = [3, 5, 7, 9]`,
T:[["gd(X, Y, 0.05, 2000)","(2.0, 1.0, 0.0)"],["gd(X, Y, 0.01, 10)","(1.757, 0.607, 1.073)"],["gd(X, Y, 0.2, 30)[2] > 1000","True"]],
h:[`Compute predictions with the current w and b first, then both gradients, then update both.`],
sol:R`def gd(xs, ys, lr, epochs):
    w = b = 0.0
    n = len(xs)
    for _ in range(epochs):
        err = [w * x + b - y for x, y in zip(xs, ys)]
        dw = 2 / n * sum(e * x for e, x in zip(err, xs))
        db = 2 / n * sum(err)
        w -= lr * dw
        b -= lr * db
    mse = sum((w * x + b - y) ** 2 for x, y in zip(xs, ys)) / n
    return round(w, 3), round(b, 3), round(mse, 3)`,
why:`Gradient descent is how almost every model is trained, from linear regression to GPT. The tests show the learning rate trade-off: too small converges slowly (10 epochs isn't enough), too large diverges (the error explodes).`,
w:["Guessing parameters by hand.","Step downhill along the negative gradient of the loss.",["Predict, compute errors","Gradients for w and b","Update both by lr × gradient"],"Update w and b from the same errors; don't recompute between them."]});

// ---------- ml.logreg ----------
P({id:"ml8",tp:"ml",c:"ml.logreg",t:"Sigmoid, predictions and log loss",d:"E",pr:1,p:`Write <code>sigmoid(z)</code>, <code>predict_proba(w, b, x)</code> = sigmoid(w·x + b) for a feature list x, and <code>log_loss(y_true, p_pred)</code>: the mean of −[y·log(p) + (1 − y)·log(1 − p)], clipping p to [1e−15, 1 − 1e−15], rounded to 4 decimals.`,
sig:"log_loss(y_true, p_pred)",st:R`import math

def sigmoid(z):
    pass

def predict_proba(w, b, x):
    pass

def log_loss(y_true, p_pred):
    pass`,
T:[["sigmoid(0)","0.5"],["round(sigmoid(2), 4)","0.8808"],["round(predict_proba([1, -2], 0.5, [3, 1]), 4)","0.8176"],["log_loss([1, 0], [0.9, 0.1])","0.1054"],["log_loss([1], [0.0])","34.5388"]],
h:[`Clipping stops log(0) from being −infinity.`],
sol:R`import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def predict_proba(w, b, x):
    return sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b)

def log_loss(y_true, p_pred):
    eps = 1e-15
    total = 0.0
    for y, p in zip(y_true, p_pred):
        p = min(max(p, eps), 1 - eps)
        total += -(y * math.log(p) + (1 - y) * math.log(1 - p))
    return round(total / len(y_true), 4)`,
why:`Logistic regression squashes a linear score into a probability. Log loss punishes confident wrong answers enormously (the last test), which is why it's the standard classification loss, and why models learn calibrated probabilities. For z below about −700, e^−z is too big for a float; libraries then use e^z / (1 + e^z), which is the same value.`,
w:["Using squared error for classification gives weak gradients.","Probabilities via sigmoid; penalise with log loss.",["sigmoid(z) = 1 / (1 + e^−z)","Score = w·x + b","Mean negative log-likelihood"],"Predicting exactly 0 for a positive example costs about 34.5 after clipping."]});

P({id:"ml9",tp:"ml",c:"ml.logreg",t:"Train logistic regression",d:"M",pr:1,p:`Train a one-feature logistic regression with gradient descent: start w = b = 0; each epoch p = sigmoid(w·x + b) for every example, dw = mean((p − y)·x), db = mean(p − y), then update with lr. Write <code>train(xs, ys, lr, epochs)</code> returning <code>(w, b)</code> rounded to 3 decimals, and <code>accuracy(xs, ys, w, b)</code> using threshold 0.5. Predict 1 if p ≥ 0.5, and round the accuracy to 2 decimals.`,
sig:"train(xs, ys, lr, epochs)",st:R`import math

def train(xs, ys, lr, epochs):
    pass

def accuracy(xs, ys, w, b):
    pass`,
setup:R`HOURS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]
PASS = [0, 0, 0, 0, 1, 0, 1, 1, 1, 1]`,
T:[["train(HOURS, PASS, 0.2, 1)","(0.115, 0.0)"],["accuracy(HOURS, PASS, *train(HOURS, PASS, 0.5, 3000))","0.8"],["(lambda w, b: round(-b / w, 1))(*train(HOURS, PASS, 0.5, 3000))","2.8"]],
h:[`The gradient of log loss with respect to the score is simply p − y, which is why the update looks like linear regression's.`,`−b/w is the decision boundary: the x where p = 0.5.`],
sol:R`import math

def train(xs, ys, lr, epochs):
    w = b = 0.0
    n = len(xs)
    for _ in range(epochs):
        ps = [1 / (1 + math.exp(-(w * x + b))) for x in xs]
        dw = sum((p - y) * x for p, y, x in zip(ps, ys, xs)) / n
        db = sum(p - y for p, y in zip(ps, ys)) / n
        w -= lr * dw
        b -= lr * db
    return round(w, 3), round(b, 3)

def accuracy(xs, ys, w, b):
    preds = [1 if 1 / (1 + math.exp(-(w * x + b))) >= 0.5 else 0 for x in xs]
    return round(sum(p == y for p, y in zip(preds, ys)) / len(ys), 2)`,
why:`The model learns a boundary near 2.8 hours, so the student who passed with 2.5 hours and the one who failed with 3 hours land on the wrong sides: 80% accuracy. A threshold at 2.25 would score 90%. Logistic regression maximises likelihood (well-calibrated probabilities), not accuracy, and the data isn't perfectly separable.`,
w:["Hand-picking a threshold.","Maximise likelihood with gradient descent.",["Probabilities for all examples","Gradients p − y (times x for w)","Update; threshold at 0.5 to classify"],"With perfectly separable data, w grows forever without regularisation."]});

// ---------- ml.metrics ----------
P({id:"ml10",tp:"ml",c:"ml.metrics",t:"Precision, recall and F1",d:"E",pr:1,p:`Write <code>metrics(y_true, y_pred)</code> for binary labels (1 = positive) returning a dict with <code>tp, fp, fn, tn</code> and <code>precision, recall, f1, accuracy</code> rounded to 3 decimals (use 0.0 when a denominator is 0).`,
sig:"metrics(y_true, y_pred)",
T:[["metrics([1, 1, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0])","{'tp': 2, 'fp': 1, 'fn': 1, 'tn': 2, 'precision': 0.667, 'recall': 0.667, 'f1': 0.667, 'accuracy': 0.667}"],["metrics([0] * 98 + [1, 1], [0] * 100)","{'tp': 0, 'fp': 0, 'fn': 2, 'tn': 98, 'precision': 0.0, 'recall': 0.0, 'f1': 0.0, 'accuracy': 0.98}"],["metrics([1, 1, 1, 0], [1, 1, 1, 1])['recall']","1.0"]],
h:[`precision = tp / (tp + fp); recall = tp / (tp + fn); f1 = 2pr / (p + r).`],
sol:R`def metrics(y_true, y_pred):
    pairs = list(zip(y_true, y_pred))
    tp = sum(1 for t, p in pairs if t == 1 and p == 1)
    fp = sum(1 for t, p in pairs if t == 0 and p == 1)
    fn = sum(1 for t, p in pairs if t == 1 and p == 0)
    tn = sum(1 for t, p in pairs if t == 0 and p == 0)
    div = lambda a, b: a / b if b else 0.0
    prec, rec = div(tp, tp + fp), div(tp, tp + fn)
    f1 = div(2 * prec * rec, prec + rec)
    return {"tp": tp, "fp": fp, "fn": fn, "tn": tn, "precision": round(prec, 3),
            "recall": round(rec, 3), "f1": round(f1, 3), "accuracy": round((tp + tn) / len(pairs), 3)}`,
why:`The second test is the classic trap: a model that never predicts fraud is 98% accurate and completely useless. Precision asks "when I flag, am I right?", recall asks "did I catch them all?"; the business cost of each mistake decides which matters more.`,
w:["Judging an imbalanced classifier by accuracy.","Count the four outcomes and derive precision and recall.",["Confusion matrix counts","Precision and recall","F1 = harmonic mean"],"Guard divisions by zero when the model never predicts positive."]});

P({id:"ml11",tp:"ml",c:"ml.metrics",t:"ROC AUC by ranking",d:"M",pr:1,p:`AUC is the probability that a random positive example gets a higher score than a random negative one (ties count half). Write <code>auc(y_true, scores)</code> by comparing every positive with every negative, rounded to 3 decimals.`,
sig:"auc(y_true, scores)",
T:[["auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8])","0.75"],["auc([0, 1], [0.2, 0.9])","1.0"],["auc([0, 1], [0.9, 0.2])","0.0"],["auc([0, 1, 0, 1], [0.5, 0.5, 0.5, 0.5])","0.5"]],
h:[`Count pairs (pos, neg): +1 if pos score > neg score, +0.5 if equal. Divide by n_pos × n_neg.`],
sol:R`def auc(y_true, scores):
    pos = [s for y, s in zip(y_true, scores) if y == 1]
    neg = [s for y, s in zip(y_true, scores) if y == 0]
    wins = sum(1 if p > n else 0.5 if p == n else 0 for p in pos for n in neg)
    return round(wins / (len(pos) * len(neg)), 3)`,
why:`AUC measures ranking quality independent of any threshold: 0.5 is random, 1.0 is perfect. Choose the operating threshold separately from the precision/recall your product needs. For heavy imbalance, precision–recall AUC is often more informative.`,
w:["Comparing models at one arbitrary threshold.","Measure how well scores rank positives above negatives.",["Separate positive and negative scores","Compare every pair","Wins / pairs"],"The O(n²) pair loop is fine here; sorting gives O(n log n) for big data."]});

// ---------- ml.overfit ----------
P({id:"ml12",tp:"ml",c:"ml.overfit",t:"k-fold cross-validation indexes",d:"E",pr:1,p:`Write <code>kfold(n, k)</code> returning a list of k <code>(train_indexes, val_indexes)</code> pairs. Fold sizes differ by at most one: the first n mod k folds get one extra item. Folds are contiguous blocks of 0..n−1 in order.`,
sig:"kfold(n, k)",
T:[["kfold(6, 3)","[([2, 3, 4, 5], [0, 1]), ([0, 1, 4, 5], [2, 3]), ([0, 1, 2, 3], [4, 5])]"],["[len(v) for _, v in kfold(10, 3)]","[4, 3, 3]"],["kfold(3, 3)[1]","([0, 2], [1])"]],
h:[`Build fold boundaries first: sizes = [n // k + (1 if i &lt; n % k else 0) for i in range(k)].`],
sol:R`def kfold(n, k):
    out, start = [], 0
    for i in range(k):
        size = n // k + (1 if i < n % k else 0)
        val = list(range(start, start + size))
        train = [j for j in range(n) if j < start or j >= start + size]
        out.append((train, val))
        start += size
    return out`,
why:`One train/validation split is noisy, especially with small data. k-fold uses every example for validation exactly once and averages the scores, giving a more reliable estimate for choosing models and hyperparameters.`,
w:["Tuning on a single small validation split overfits to it.","Rotate the validation block through the data.",["Compute fold sizes","Each fold is a contiguous block","Train on everything else"],"For time series, use forward-chaining splits instead (never train on the future)."]});

P({id:"ml13",tp:"ml",c:"ml.overfit",t:"Diagnose bias vs variance",d:"E",pr:1,p:`Write <code>diagnose(train_err, val_err, target_err)</code> returning: "high bias" if train error is more than 1.5 × target; else "high variance" if validation error is more than 1.5 × train error; else "good". Then <code>advice(diagnosis)</code> returns one fix from: high bias → "bigger model or better features", high variance → "more data or regularisation", good → "ship it".`,
sig:"diagnose(train_err, val_err, target_err)",st:R`def diagnose(train_err, val_err, target_err):
    pass

def advice(diagnosis):
    pass`,
T:[["diagnose(0.30, 0.32, 0.05)","'high bias'"],["diagnose(0.02, 0.20, 0.05)","'high variance'"],["diagnose(0.04, 0.05, 0.05)","'good'"],["advice(diagnose(0.02, 0.20, 0.05))","'more data or regularisation'"]],
h:[`Check bias first: if the model can't even fit the training data, more data won't help.`],
sol:R`def diagnose(train_err, val_err, target_err):
    if train_err > 1.5 * target_err:
        return "high bias"
    if val_err > 1.5 * train_err:
        return "high variance"
    return "good"

def advice(diagnosis):
    return {"high bias": "bigger model or better features",
            "high variance": "more data or regularisation",
            "good": "ship it"}[diagnosis]`,
why:`High training error means underfitting (bias); a big gap between training and validation error means overfitting (variance). The fix differs completely, so diagnosing first saves weeks of collecting data that won't help.`,
w:["Throwing more data at every problem.","Compare training error with the target, and validation with training.",["Train error far above target → bias","Validation far above train → variance","Otherwise good"],"The thresholds here are illustrative; in practice compare against human-level or business targets."]});

// ---------- ml.trees ----------
P({id:"ml14",tp:"ml",c:"ml.trees",t:"Find the best split with Gini impurity",d:"M",pr:1,p:`Write <code>gini(labels)</code> (1 − Σ p², not rounded) and <code>best_split(xs, ys)</code> for one numeric feature: try thresholds halfway between consecutive distinct sorted x values; a split sends x ≤ t left. Return <code>(threshold, weighted_gini)</code> of the split with the lowest weighted impurity (earliest threshold on ties; two impurities less than 1e-9 apart are a tie), both rounded to 3 decimals, or None if no split is possible.`,
sig:"best_split(xs, ys)",st:R`def gini(labels):
    pass

def best_split(xs, ys):
    pass`,
T:[["gini(['a', 'a', 'b', 'b'])","0.5"],["gini(['a', 'a'])","0.0"],["best_split([1, 2, 3, 4, 5, 6], [0, 0, 0, 1, 1, 1])","(3.5, 0.0)"],["best_split([1, 2, 3], [0, 1, 0])","(1.5, 0.333)"],["best_split([5, 5], [0, 1])","None"]],
h:[`weighted = (len(left) × gini(left) + len(right) × gini(right)) / n.`],
sol:R`from collections import Counter
def gini(labels):
    n = len(labels)
    return 1 - sum((c / n) ** 2 for c in Counter(labels).values()) if n else 0.0

def best_split(xs, ys):
    vals = sorted(set(xs))
    best = None
    for a, b in zip(vals, vals[1:]):
        t = (a + b) / 2
        left = [y for x, y in zip(xs, ys) if x <= t]
        right = [y for x, y in zip(xs, ys) if x > t]
        g = (len(left) * gini(left) + len(right) * gini(right)) / len(ys)
        if best is None or g < best[1] - 1e-12:
            best = (round(t, 3), g)
    return (best[0], round(best[1], 3)) if best else None`,
why:`A decision tree is built by greedily choosing the split that makes children purest, then recursing. Random forests average many trees trained on random samples and feature subsets to cut the variance a single deep tree has.`,
w:["Trying arbitrary thresholds.","Candidate thresholds are midpoints between sorted distinct values.",["Gini of a node = 1 − Σp²","For each midpoint, weighted child impurity","Keep the lowest"],"Trees need no feature scaling: only the order of values matters."]});

P({id:"ml15",tp:"ml",c:"ml.trees",t:"Entropy and information gain",d:"E",pr:2,p:`Write <code>entropy(labels)</code> (−Σ p log₂ p) and <code>info_gain(labels, groups)</code>: the parent's entropy minus the size-weighted entropy of the groups it's split into. Round both to 3 decimals, but only at the end: <code>info_gain</code> must use unrounded entropies.`,
sig:"info_gain(labels, groups)",st:R`import math

def entropy(labels):
    pass

def info_gain(labels, groups):
    pass`,
setup:R`PLAY = ["yes"] * 9 + ["no"] * 5
BY_OUTLOOK = [["yes", "yes", "no", "no", "no"], ["yes"] * 4, ["yes", "yes", "yes", "no", "no"]]`,
T:[["entropy(['a', 'b'])","1.0"],["entropy(PLAY)","0.94"],["info_gain(PLAY, BY_OUTLOOK)","0.247"],["info_gain(['a', 'a'], [['a'], ['a']])","0.0"]],
h:[`Use Counter for class counts; skip zero counts (0 · log 0 is treated as 0).`,`Round only the final answers: rounding each child's entropy first shifts the gain in the third decimal.`],
sol:R`import math
from collections import Counter

def _h(labels):
    n = len(labels)
    return -sum(c / n * math.log2(c / n) for c in Counter(labels).values())

def entropy(labels):
    return round(_h(labels), 3) + 0.0

def info_gain(labels, groups):
    n = len(labels)
    child = sum(len(g) / n * _h(g) for g in groups)
    return round(_h(labels) - child, 3) + 0.0`,
why:`This is the classic "play tennis" dataset: splitting on outlook gains 0.247 bits, the most of any feature, so ID3 puts it at the root. Gini and entropy usually pick the same splits; Gini is slightly cheaper to compute.`,
w:["Choosing splits by intuition.","Measure how much a split reduces uncertainty.",["Entropy of the parent","Weighted entropy of the children","Gain = difference"],"A pure node has entropy 0; a 50/50 node has entropy 1 bit."]});

// ---------- ml.boosting ----------
P({id:"ml16",tp:"ml",c:"ml.boosting",t:"Gradient boosting with stumps",d:"H",pr:1,p:`Boost one-split regression trees ("stumps") on a single feature. Start every prediction at the mean of y. Each round: compute residuals r = y − prediction; find the stump (threshold between consecutive sorted distinct x values; left value = mean residual of x ≤ t, right = mean of x > t) with the lowest squared error on the residuals; add <code>lr</code> × the stump's output to every prediction. Write <code>boost(xs, ys, rounds, lr)</code> returning the final predictions rounded to 2 decimals.`,
sig:"boost(xs, ys, rounds, lr)",
setup:R`X = [1, 2, 3, 4, 5, 6]
Y = [1, 1, 2, 2, 8, 8]`,
T:[["boost(X, Y, 0, 0.5)","[3.67, 3.67, 3.67, 3.67, 3.67, 3.67]"],["boost(X, Y, 1, 1.0)","[1.5, 1.5, 1.5, 1.5, 8.0, 8.0]"],["boost(X, Y, 50, 0.5)","[1.0, 1.0, 2.0, 2.0, 8.0, 8.0]"],["boost(X, Y, 1, 0.5)","[2.58, 2.58, 2.58, 2.58, 5.83, 5.83]"]],
h:[`Write a helper best_stump(xs, residuals) returning (t, left_value, right_value).`],
sol:R`def best_stump(xs, rs):
    vals = sorted(set(xs))
    best = None
    for a, b in zip(vals, vals[1:]):
        t = (a + b) / 2
        left = [r for x, r in zip(xs, rs) if x <= t]
        right = [r for x, r in zip(xs, rs) if x > t]
        lv, rv = sum(left) / len(left), sum(right) / len(right)
        err = sum((r - lv) ** 2 for r in left) + sum((r - rv) ** 2 for r in right)
        if best is None or err < best[0] - 1e-12:
            best = (err, t, lv, rv)
    return best[1:]

def boost(xs, ys, rounds, lr):
    pred = [sum(ys) / len(ys)] * len(ys)
    for _ in range(rounds):
        rs = [y - p for y, p in zip(ys, pred)]
        t, lv, rv = best_stump(xs, rs)
        pred = [p + lr * (lv if x <= t else rv) for p, x in zip(pred, xs)]
    return [round(p, 2) for p in pred]`,
why:`Each new tree fits the mistakes (residuals, the negative gradient of squared error) of the ensemble so far; the learning rate shrinks each step so many small trees generalise better than a few big ones. XGBoost and LightGBM add regularisation, second-order gradients and very fast split finding.`,
w:["One big tree overfits; averaging (bagging) doesn't fix bias.","Add small trees that each correct the remaining error.",["Start at the mean","Fit a stump to the residuals","Add lr × stump; repeat"],"Smaller lr needs more rounds but usually generalises better."]});

// ---------- ml.kmeans ----------
P({id:"ml17",tp:"ml",c:"ml.kmeans",t:"k-means clustering",d:"M",pr:1,p:`Write <code>kmeans(points, centroids, max_iter=100)</code> for 2-D points: assign each point to the nearest centroid (lowest index on ties), move each centroid to the mean of its points (an empty cluster keeps its centroid), and repeat until assignments stop changing. Return <code>(centroids rounded to 2 decimals as tuples, labels)</code>.`,
sig:"kmeans(points, centroids, max_iter=100)",
setup:R`P = [(1, 1), (1.5, 2), (3, 4), (5, 7), (3.5, 5), (4.5, 5), (3.5, 4.5)]`,
T:[["kmeans(P, [(1, 1), (5, 7)])","([(1.25, 1.5), (3.9, 5.1)], [0, 0, 1, 1, 1, 1, 1])"],["kmeans([(0, 0), (10, 10)], [(0, 0), (1, 1)])","([(0.0, 0.0), (10.0, 10.0)], [0, 1])"],["kmeans([(0, 0), (0, 2)], [(0, 1), (50, 50)])","([(0.0, 1.0), (50.0, 50.0)], [0, 0])"]],
h:[`Squared distance is enough for comparing. Loop: compute labels; if they equal the previous labels, stop; else recompute centroids.`],
sol:R`def kmeans(points, centroids, max_iter=100):
    cents = [tuple(map(float, c)) for c in centroids]
    labels = None
    for _ in range(max_iter):
        new = [min(range(len(cents)), key=lambda k: (p[0] - cents[k][0]) ** 2 + (p[1] - cents[k][1]) ** 2)
               for p in points]
        if new == labels:
            break
        labels = new
        for k in range(len(cents)):
            members = [p for p, l in zip(points, labels) if l == k]
            if members:
                cents[k] = (sum(p[0] for p in members) / len(members), sum(p[1] for p in members) / len(members))
    return [(round(x, 2), round(y, 2)) for x, y in cents], labels`,
why:`k-means alternates two easy steps that each lower the within-cluster distance, so it always converges, but to a local optimum that depends on the starting centroids (hence k-means++ initialisation and multiple restarts). You must choose k (elbow method, silhouette score).`,
w:["Grouping points by eye doesn't scale.","Alternate: assign to nearest centre, move centres to the mean.",["Assign each point to its nearest centroid","Recompute centroids","Stop when nothing changes"],"Scale features first, or the feature with the biggest range dominates distances."]});

// ---------- ml.pca ----------
P({id:"ml18",tp:"ml",c:"ml.pca",t:"PCA in two dimensions",d:"H",pr:2,p:`Write <code>pca2(points)</code> for 2-D data: centre the data, compute the 2×2 covariance matrix (divide by n − 1), find the first principal component with power iteration (start at [1, 1], multiply by the covariance and normalise, 100 times; make the first non-zero coordinate positive), and return <code>(component, explained_ratio)</code> rounded to 3 decimals, where explained_ratio = the component's variance (vᵀCv) ÷ total variance (trace of C).`,
sig:"pca2(points)",
T:[["pca2([(1, 2), (2, 4), (3, 6), (4, 8)])","((0.447, 0.894), 1.0)"],["pca2([(2.5, 2.4), (0.5, 0.7), (2.2, 2.9), (1.9, 2.2), (3.1, 3.0), (2.3, 2.7), (2, 1.6), (1, 1.1), (1.5, 1.6), (1.1, 0.9)])","((0.678, 0.735), 0.963)"],["pca2([(0, 0), (1, 0), (2, 0)])","((1.0, 0.0), 1.0)"]],
h:[`cov[i][j] = Σ (a_i − mean_i)(a_j − mean_j) / (n − 1). Power iteration converges to the eigenvector with the largest eigenvalue.`],
sol:R`import math
def pca2(points):
    n = len(points)
    mx = sum(p[0] for p in points) / n
    my = sum(p[1] for p in points) / n
    c = [(p[0] - mx, p[1] - my) for p in points]
    cxx = sum(a * a for a, _ in c) / (n - 1)
    cyy = sum(b * b for _, b in c) / (n - 1)
    cxy = sum(a * b for a, b in c) / (n - 1)
    v = [1.0, 1.0]
    for _ in range(100):
        w = [cxx * v[0] + cxy * v[1], cxy * v[0] + cyy * v[1]]
        norm = math.hypot(*w)
        v = [w[0] / norm, w[1] / norm]
    if v[0] < 0 or (v[0] == 0 and v[1] < 0):
        v = [-v[0], -v[1]]
    var = v[0] * (cxx * v[0] + cxy * v[1]) + v[1] * (cxy * v[0] + cyy * v[1])
    return (round(v[0], 3) + 0.0, round(v[1], 3) + 0.0), round(var / (cxx + cyy), 3)`,
why:`PCA finds the directions of greatest variance (eigenvectors of the covariance matrix). Projecting onto the top few compresses data, removes correlated features and helps visualisation; the explained variance ratio tells you how much information you keep.`,
w:["Dropping features at random loses information unevenly.","Rotate to the directions of maximum variance and keep the top ones.",["Centre the data","Covariance matrix","Power iteration for the top eigenvector; variance ratio"],"Standardise features first when their units differ. Real code starts with a random vector: a start at right angles to the component never finds it."]});

// ---------- ml.nn ----------
P({id:"ml19",tp:"ml",c:"ml.nn",t:"Forward pass of a neural network",d:"M",pr:1,p:`A network is a list of layers <code>(W, b, activation)</code>, where W is a list of rows (one per output neuron), b a list, and activation "relu", "sigmoid" or "linear". Write <code>forward(layers, x)</code> returning the output vector rounded to 4 decimals. Then the tests check a hand-built network that computes XOR.`,
sig:"forward(layers, x)",
setup:R`XOR = [([[20, 20], [-20, -20]], [-10, 30], "sigmoid"), ([[20, 20]], [-30], "sigmoid")]`,
T:[["forward([([[1, -1], [2, 0]], [0, -1], 'relu')], [3, 1])","[2.0, 5.0]"],["forward([([[1, 1]], [-5], 'relu')], [1, 1])","[0.0]"],["[round(forward(XOR, x)[0]) for x in [[0, 0], [0, 1], [1, 0], [1, 1]]]","[0, 1, 1, 0]"],["forward([([[0.5]], [0], 'linear'), ([[2]], [1], 'sigmoid')], [0])","[0.7311]"]],
h:[`For each layer: z_i = Σ W[i][j]·x[j] + b[i], then apply the activation; the output becomes the next layer's input.`],
sol:R`import math
def forward(layers, x):
    act = {"relu": lambda z: max(0.0, z), "sigmoid": lambda z: 1 / (1 + math.exp(-z)), "linear": lambda z: z}
    for W, b, a in layers:
        x = [act[a](sum(w * xi for w, xi in zip(row, x)) + bi) for row, bi in zip(W, b)]
    return [round(v, 4) for v in x]`,
why:`XOR can't be separated by a single line, so no single neuron learns it, but one hidden layer (an OR neuron and a NAND neuron feeding an AND) does. Non-linear activations between layers are what make deep networks more powerful than one big linear model.`,
w:["Stacking linear layers with no activation collapses into one linear layer.","Linear transform then non-linearity, layer by layer.",["z = Wx + b per layer","Apply the activation","Feed forward to the next layer"],"Hidden neuron 1 is OR, neuron 2 is NAND; the output is their AND."]});

// ---------- ml.backprop ----------
P({id:"ml20",tp:"ml",c:"ml.backprop",t:"A tiny autograd engine",d:"H",pr:1,p:`Write a <code>Value</code> class (like micrograd) that records how it was computed: support <code>+</code>, <code>*</code> (with Values or numbers on either side), <code>tanh()</code>, and <code>backward()</code> which fills <code>.grad</code> on every value in the graph using the chain rule (topological order, output grad = 1). Gradients must accumulate when a value is used more than once.`,
sig:"Value(data)",st:R`import math

class Value:
    def __init__(self, data, children=()):
        self.data = data
        self.grad = 0.0`,
setup:R`def neuron():
    x1, x2, w1, w2, b = Value(2.0), Value(0.0), Value(-3.0), Value(1.0), Value(6.8813735870195432)
    o = (x1 * w1 + x2 * w2 + b).tanh()
    o.backward()
    return round(o.data, 4), [round(v.grad, 4) for v in (x1, x2, w1, w2)]
def reuse():
    a = Value(3.0)
    b = a * a + a
    b.backward()
    return b.data, a.grad
def consts():
    a = Value(2.0)
    c = 3 * a + 1
    c.backward()
    return c.data, a.grad`,
T:[["neuron()","(0.7071, [-1.5, 0.5, 1.0, 0.0])"],["reuse()","(12.0, 7.0)"],["consts()","(7.0, 3.0)"]],
h:[`Each operation creates a new Value with its inputs as children and a _backward closure that adds its local gradient × out.grad into each child.`,`backward(): build a topological order with DFS, set self.grad = 1, then call _backward in reverse order. Define __radd__ and __rmul__ for numbers on the left.`],
sol:R`import math

class Value:
    def __init__(self, data, children=()):
        self.data = data
        self.grad = 0.0
        self._prev = children
        self._backward = lambda: None

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other))
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other))
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    __radd__ = __add__
    __rmul__ = __mul__

    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,))
        def _backward():
            self.grad += (1 - t * t) * out.grad
        out._backward = _backward
        return out

    def backward(self):
        order, seen = [], set()
        def build(v):
            if id(v) not in seen:
                seen.add(id(v))
                for c in v._prev:
                    build(c)
                order.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(order):
            v._backward()`,
why:`This is how PyTorch's autograd works at heart: every operation remembers its inputs and its local derivative, and backward applies the chain rule from the output back through the graph. Gradients accumulate (+=) because a value used twice gets gradient from both paths.`,
w:["Deriving gradients by hand for every model.","Record the computation graph; apply the chain rule in reverse.",["Each op stores children and a local-gradient closure","Topologically sort the graph","Run the closures in reverse with output grad 1"],"Using = instead of += breaks values used more than once (the reuse test)."]});

// ---------- ml.cnn ----------
P({id:"ml21",tp:"ml",c:"ml.cnn",t:"Convolution and max pooling",d:"M",pr:1,p:`Write <code>conv2d(image, kernel, stride=1, padding=0)</code> (cross-correlation as deep learning libraries do it: slide the kernel without flipping, multiply and sum; zero-pad the border by <code>padding</code>), <code>maxpool(image, size)</code> (non-overlapping windows; incomplete ones at the right and bottom edge are dropped) and <code>out_size(n, k, stride, padding)</code> = (n + 2p − k) // s + 1.`,
sig:"conv2d(image, kernel, stride=1, padding=0)",st:R`def conv2d(image, kernel, stride=1, padding=0):
    pass

def maxpool(image, size):
    pass

def out_size(n, k, stride, padding):
    pass`,
setup:R`IMG = [[1, 2, 3, 0], [0, 1, 2, 3], [3, 0, 1, 2], [2, 3, 0, 1]]
EDGE = [[1, 0], [0, -1]]`,
T:[["conv2d(IMG, EDGE)","[[0, 0, 0], [0, 0, 0], [0, 0, 0]]"],["conv2d(IMG, [[1, 1], [1, 1]], stride=2)","[[4, 8], [8, 4]]"],["conv2d([[1]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]], padding=1)","[[1]]"],["maxpool(IMG, 2)","[[2, 3], [3, 2]]"],["out_size(224, 3, 1, 1)","224"],["out_size(32, 5, 2, 0)","14"]],
h:[`Pad by building a bigger grid of zeros and copying the image into the middle. Output size from out_size; output[i][j] sums kernel × the patch starting at (i·stride, j·stride).`],
sol:R`def out_size(n, k, stride, padding):
    return (n + 2 * padding - k) // stride + 1

def conv2d(image, kernel, stride=1, padding=0):
    h, w = len(image), len(image[0])
    img = [[0] * (w + 2 * padding) for _ in range(h + 2 * padding)]
    for i in range(h):
        for j in range(w):
            img[i + padding][j + padding] = image[i][j]
    k = len(kernel)
    oh, ow = out_size(h, k, stride, padding), out_size(w, len(kernel[0]), stride, padding)
    return [[sum(kernel[a][b] * img[i * stride + a][j * stride + b]
                 for a in range(k) for b in range(len(kernel[0])))
             for j in range(ow)] for i in range(oh)]

def maxpool(image, size):
    return [[max(image[i + a][j + b] for a in range(size) for b in range(size))
             for j in range(0, len(image[0]) - size + 1, size)]
            for i in range(0, len(image) - size + 1, size)]`,
why:`A convolution applies the same small filter everywhere, so it detects a pattern (an edge, a texture) wherever it appears, with very few parameters. The diagonal-difference kernel gives all zeros here because this image is constant along its diagonals. Pooling shrinks feature maps and adds a little translation invariance.`,
w:["A fully connected layer on a 224×224 image needs millions of weights per neuron row.","Slide one small shared filter across the image.",["Zero-pad, compute the output size","Each output = sum of kernel × patch","Max-pool in non-overlapping windows"],"Output size = (n + 2p − k) / s + 1: 'same' padding for k=3 is p=1."]});

// ---------- ml.recsys ----------
P({id:"ml22",tp:"ml",c:"ml.recsys",t:"User-based collaborative filtering",d:"M",pr:1,p:`Ratings are a dict user → {item: rating}. Write <code>recommend(ratings, user, k=2, n=2)</code>: find the k users most similar to <code>user</code> by cosine similarity over all items (missing = 0; ties by name), score every item the user hasn't rated as the similarity-weighted average of those neighbours' ratings (only neighbours who rated it), and return the top n items by score (ties by name). Leave an item out if all the neighbours who rated it have a similarity of 0.`,
sig:"recommend(ratings, user, k=2, n=2)",
setup:R`R = {"ann": {"matrix": 5, "inception": 4, "titanic": 1},
     "bob": {"matrix": 4, "inception": 5, "interstellar": 5, "notebook": 1},
     "cy": {"titanic": 5, "notebook": 5, "matrix": 1},
     "dan": {"matrix": 5, "interstellar": 4, "alien": 4}}`,
T:[["recommend(R, 'ann')","['interstellar', 'alien']"],["recommend(R, 'ann', k=3, n=3)","['interstellar', 'alien', 'notebook']"],["recommend(R, 'cy', k=1, n=1)","['inception']"]],
h:[`cosine over the union of items with .get(item, 0). Score(item) = Σ sim·rating / Σ sim over neighbours who rated it.`],
sol:R`import math
def recommend(ratings, user, k=2, n=2):
    def cos(a, b):
        items = set(a) | set(b)
        dot = sum(a.get(i, 0) * b.get(i, 0) for i in items)
        na = math.sqrt(sum(v * v for v in a.values()))
        nb = math.sqrt(sum(v * v for v in b.values()))
        return dot / (na * nb) if na and nb else 0.0
    me = ratings[user]
    sims = sorted(((cos(me, ratings[u]), u) for u in ratings if u != user), key=lambda t: (-round(t[0], 9), t[1]))[:k]   # equal scores can differ in the last digit
    scores = {}
    for item in {i for _, u in sims for i in ratings[u]} - set(me):
        rated = [(s, ratings[u][item]) for s, u in sims if item in ratings[u]]
        total = sum(s for s, _ in rated)
        if total:
            scores[item] = sum(s * r for s, r in rated) / total
    return [i for i, _ in sorted(scores.items(), key=lambda t: (-round(t[1], 9), t[0]))][:n]`,
why:`"People like you liked this" needs no knowledge of the items themselves. Its weaknesses are cold start (new users and items have no ratings) and scale; production systems use matrix factorisation or two-tower neural models plus content features.`,
w:["Recommending globally popular items to everyone.","Find similar users; recommend what they liked.",["Cosine similarity between users","Top-k neighbours","Weighted average of their ratings for unseen items"],"Ann and Dan both love The Matrix, so Dan's picks score highly for Ann."]});

P({id:"ml23",tp:"ml",c:"ml.recsys",t:"Precision@k, recall@k and NDCG",d:"M",pr:2,p:`Write <code>rank_metrics(recommended, relevant, k)</code> returning <code>{"precision", "recall", "ndcg"}</code> at k, rounded to 3 decimals. NDCG@k = DCG / ideal DCG, with DCG = Σ rel_i / log₂(i + 1) over positions i = 1..k (rel is 1 if the item is relevant).`,
sig:"rank_metrics(recommended, relevant, k)",
T:[["rank_metrics(['a', 'b', 'c', 'd'], {'a', 'c', 'x'}, 3)","{'precision': 0.667, 'recall': 0.667, 'ndcg': 0.704}"],["rank_metrics(['x', 'y'], {'x', 'y'}, 2)","{'precision': 1.0, 'recall': 1.0, 'ndcg': 1.0}"],["rank_metrics(['q', 'x'], {'x'}, 2)['ndcg']","0.631"]],
h:[`Ideal DCG puts all relevant items first: Σ 1/log₂(i + 1) for i = 1..min(k, len(relevant)).`],
sol:R`import math
def rank_metrics(recommended, relevant, k):
    top = recommended[:k]
    hits = [1 if item in relevant else 0 for item in top]
    dcg = sum(h / math.log2(i + 2) for i, h in enumerate(hits))
    ideal = sum(1 / math.log2(i + 2) for i in range(min(k, len(relevant))))
    return {"precision": round(sum(hits) / k, 3), "recall": round(sum(hits) / len(relevant), 3),
            "ndcg": round(dcg / ideal, 3) if ideal else 0.0}`,
why:`For rankings, position matters: a relevant item at #1 is worth more than at #10. NDCG captures that; precision@k and recall@k don't. Offline metrics then need confirming with online A/B tests on real engagement.`,
w:["Measuring recommendations with plain accuracy.","Score the top k, weighting higher positions more.",["Hits in the top k","precision = hits/k, recall = hits/|relevant|","NDCG = DCG / ideal DCG"],"Position i (1-based) is discounted by log₂(i + 1)."]});

// ---------- ml.rl ----------
P({id:"ml24",tp:"ml",c:"ml.rl",t:"Q-learning updates",d:"M",pr:1,p:`Write <code>q_learn(transitions, alpha, gamma)</code>: start with Q = 0 for every (state, action) seen; for each transition <code>(s, a, reward, s_next, done)</code> apply Q[s,a] += alpha × (target − Q[s,a]), where target = reward if done else reward + gamma × max over actions of Q[s_next, ·] (0 if s_next has no known actions). Actions available in each state are the ones appearing with it anywhere in transitions. Return Q as a dict {(s, a): value} rounded to 3 decimals, sorted by key.`,
sig:"q_learn(transitions, alpha, gamma)",
setup:R`T1 = [("A", "right", 0, "B", False), ("B", "right", 10, "END", True), ("A", "right", 0, "B", False), ("A", "left", -1, "A", False)]`,
T:[["q_learn(T1, 0.5, 0.9)","{('A', 'left'): 0.512, ('A', 'right'): 2.25, ('B', 'right'): 5.0}"],["q_learn([('s', 'a', 1, 's', True)], 1.0, 0.9)","{('s', 'a'): 1.0}"],["q_learn(T1 * 20, 0.5, 0.9)[('A', 'right')]","9.0"]],
h:[`Precompute actions[state] = set of actions seen with that state. Q starts at 0.0 for all seen pairs.`],
sol:R`def q_learn(transitions, alpha, gamma):
    actions = {}
    for s, a, _, _, _ in transitions:
        actions.setdefault(s, set()).add(a)
    Q = {(s, a): 0.0 for s in actions for a in actions[s]}
    for s, a, r, s2, done in transitions:
        future = max((Q[(s2, b)] for b in actions.get(s2, ())), default=0.0)
        target = r if done else r + gamma * future
        Q[(s, a)] += alpha * (target - Q[(s, a)])
    return {k: round(v, 3) for k, v in sorted(Q.items())}`,
why:`Q-learning learns the value of each action from experience alone, with no model of the environment: the reward of 10 at B propagates back to "go right from A", discounted by gamma. Deep Q-networks replace the table with a neural network for huge state spaces.`,
w:["Hand-coding a policy for every situation.","Learn action values from rewards and bootstrapped future values.",["Target = r + γ max Q(next)","Move Q towards the target by α","Repeat over experience"],"With repeated experience Q(A, right) converges to 0 + 0.9 × 10 = 9."]});

// ---------- ml.mlsd ----------
P({id:"ml25",tp:"ml",c:"ml.mlsd",t:"Catch label leakage in a feature set",d:"M",pr:1,p:`A training example is predicted at <code>predict_time</code>; each feature has the time its value became known. Write <code>leaky_features(examples)</code>: each example is <code>{"predict_time": t, "features": {name: known_at_time}}</code>. Return the sorted list of feature names that, in at least one example, became known after the prediction time (they wouldn't be available in production). Then <code>time_split(examples, cutoff)</code> returns (train, test): examples with predict_time &lt; cutoff train, others test.`,
sig:"leaky_features(examples)",st:R`def leaky_features(examples):
    pass

def time_split(examples, cutoff):
    pass`,
setup:R`EX = [{"predict_time": 10, "features": {"age": 0, "num_orders": 9, "refund_issued": 12}},
      {"predict_time": 20, "features": {"age": 0, "num_orders": 19, "refund_issued": 15, "support_call": 21}},
      {"predict_time": 30, "features": {"age": 0, "num_orders": 29}}]`,
T:[["leaky_features(EX)","['refund_issued', 'support_call']"],["[e['predict_time'] for e in time_split(EX, 20)[1]]","[20, 30]"],["leaky_features([])","[]"]],
h:[`A feature is leaky if known_at > predict_time anywhere.`],
sol:R`def leaky_features(examples):
    bad = set()
    for e in examples:
        for name, known in e["features"].items():
            if known > e["predict_time"]:
                bad.add(name)
    return sorted(bad)

def time_split(examples, cutoff):
    train = [e for e in examples if e["predict_time"] < cutoff]
    test = [e for e in examples if e["predict_time"] >= cutoff]
    return train, test`,
why:`Leakage is the most common reason a model looks brilliant offline and fails in production: "refund issued" perfectly predicts "will churn" because it happens after the customer already left. Point-in-time correct features (feature stores do this) and time-based splits prevent it.`,
w:["Random splits and features computed with today's data.","Only use what was known at prediction time; split by time.",["Compare each feature's known time with predict time","Collect any that come later","Train on the past, test on the future"],"A suspiciously high offline score is a leakage alarm."]});

// ---------- ml.features ----------
P({id:"ml26",tp:"ml",c:"ml.features",t:"Fit preprocessing on train only",d:"M",pr:1,p:`Write <code>Prep</code> with <code>fit(rows)</code> and <code>transform(rows)</code>. Rows are dicts with a numeric "age" (may be None) and a categorical "city". fit learns, from training rows only: the median age (for imputation), the mean and standard deviation (population, ÷ n) of age after imputation, and the sorted list of cities, stored in <code>self.cities</code>. transform returns lists <code>[scaled_age, one-hot cities...]</code> with scaled age rounded to 3 decimals; unseen cities get all zeros.`,
sig:"Prep()",st:R`class Prep:
    def fit(self, rows):
        pass

    def transform(self, rows):
        pass`,
setup:R`TRAIN = [{"age": 20, "city": "paris"}, {"age": None, "city": "rome"}, {"age": 40, "city": "paris"}, {"age": 30, "city": "oslo"}]
TEST = [{"age": None, "city": "rome"}, {"age": 50, "city": "tokyo"}]
def run():
    p = Prep()
    p.fit(TRAIN)
    return p.transform(TEST)`,
T:[["run()","[[0.0, 0.0, 0.0, 1.0], [2.828, 0.0, 0.0, 0.0]]"],["(lambda p: (p.fit(TRAIN), p.cities)[1])(Prep())","['oslo', 'paris', 'rome']"],["(lambda p: (p.fit(TRAIN), p.transform([{'age': 30, 'city': 'paris'}]))[1])(Prep())","[[0.0, 0.0, 1.0, 0.0]]"]],
h:[`Median of the known ages; fill missing ones with it before computing mean and std.`],
sol:R`import math
class Prep:
    def fit(self, rows):
        known = sorted(r["age"] for r in rows if r["age"] is not None)
        n = len(known)
        self.median = known[n // 2] if n % 2 else (known[n // 2 - 1] + known[n // 2]) / 2
        ages = [r["age"] if r["age"] is not None else self.median for r in rows]
        self.mean = sum(ages) / len(ages)
        self.std = math.sqrt(sum((a - self.mean) ** 2 for a in ages) / len(ages)) or 1.0
        self.cities = sorted({r["city"] for r in rows})

    def transform(self, rows):
        out = []
        for r in rows:
            age = r["age"] if r["age"] is not None else self.median
            out.append([round((age - self.mean) / self.std, 3) + 0.0] + [1.0 if r["city"] == c else 0.0 for c in self.cities])
        return out`,
why:`Computing medians, means or category lists on the full dataset (including test) leaks test information into training. Fitting on train and applying the same transform everywhere (sklearn's fit/transform, Pipelines) mirrors production, where future data is unknown.`,
w:["Scaling the whole dataset before splitting leaks test statistics.","Learn preprocessing parameters on train only; reuse them.",["Median for missing values","Mean and std for scaling","Category list for one-hot; unknown → zeros"],"Unseen categories at serving time must not crash the model."]});

// ---------- ml.knn ----------
P({id:"ml27",tp:"ml",c:"ml.knn",t:"k-nearest neighbours",d:"E",pr:1,p:`Write <code>knn(train, query, k)</code>: train is a list of <code>(features, label)</code>. Find the k nearest examples by Euclidean distance (ties by original order) and return the majority label among them (on a vote tie, the label of the nearest example among the tied labels).`,
sig:"knn(train, query, k)",
setup:R`TR = [((1, 1), "red"), ((1, 2), "red"), ((5, 5), "blue"), ((6, 5), "blue"), ((5, 6), "blue"), ((2, 1), "red")]`,
T:[["knn(TR, (1.5, 1.5), 3)","'red'"],["knn(TR, (5, 5.5), 3)","'blue'"],["knn(TR, (3.5, 3.5), 6)","'blue'"],["knn(TR, (3, 3), 2)","'red'"]],
h:[`Sort indexes by (distance, index). Count labels among the first k; among the labels with the max count, return the one that appears first in the sorted neighbour list.`],
sol:R`import math
from collections import Counter
def knn(train, query, k):
    order = sorted(range(len(train)), key=lambda i: (math.dist(train[i][0], query), i))[:k]
    labels = [train[i][1] for i in order]
    counts = Counter(labels)
    best = max(counts.values())
    return next(l for l in labels if counts[l] == best)`,
why:`kNN has no training step: it stores the data and votes at prediction time, so predictions get slow on big datasets (which is why approximate nearest neighbour indexes exist). Features must be scaled, or the largest-range feature dominates the distance.`,
w:["Writing rules by hand for each region of feature space.","Predict what the closest known examples are.",["Distances to every training example","Take the k nearest","Majority vote, ties to the nearest"],"Choose odd k for two classes to avoid ties."]});

P({id:"ml28",tp:"ml",c:"ml.knn",t:"Naive Bayes spam filter",d:"M",pr:1,p:`Write <code>NaiveBayes</code> with <code>fit(docs, labels)</code> and <code>predict(doc)</code>. Words are lowercase whitespace-split tokens. Score each class with log P(class) + Σ log P(word | class) over the document's words, using Laplace smoothing: P(w | c) = (count(w, c) + 1) / (total words in c + vocabulary size). Ignore words not in the training vocabulary. Return the class with the highest score (ties: alphabetical).`,
sig:"NaiveBayes()",st:R`import math

class NaiveBayes:
    def fit(self, docs, labels):
        pass

    def predict(self, doc):
        pass`,
setup:R`D = ["win money now", "cheap money offer", "meeting at noon", "project meeting notes", "win a cheap offer now", "lunch at noon"]
L = ["spam", "spam", "ham", "ham", "spam", "ham"]
def nb():
    m = NaiveBayes()
    m.fit(D, L)
    return m`,
T:[["nb().predict('cheap money')","'spam'"],["nb().predict('meeting notes at noon')","'ham'"],["nb().predict('totally unknown words')","'ham'"],["nb().predict('win lunch')","'spam'"]],
h:[`Store word counts per class, total words per class, class counts, and the vocabulary set.`],
sol:R`import math
from collections import Counter, defaultdict

class NaiveBayes:
    def fit(self, docs, labels):
        self.class_counts = Counter(labels)
        self.words = defaultdict(Counter)
        for d, l in zip(docs, labels):
            self.words[l].update(d.lower().split())
        self.vocab = {w for c in self.words.values() for w in c}
        self.n = len(labels)

    def predict(self, doc):
        best = None
        for c in sorted(self.class_counts):
            total = sum(self.words[c].values())
            score = math.log(self.class_counts[c] / self.n)
            for w in doc.lower().split():
                if w in self.vocab:
                    score += math.log((self.words[c][w] + 1) / (total + len(self.vocab)))
            if best is None or score > best[0] + 1e-9:   # equal scores can differ in the last digit
                best = (score, c)
        return best[1]`,
why:`Naive Bayes assumes words are independent given the class, which is wrong but works surprisingly well for text, trains in one pass and needs little data. Logs avoid multiplying many tiny probabilities into 0; smoothing stops one unseen word zeroing a class. With only unknown words, only the priors count; they tie 3–3 here, so the alphabetically first class (ham) wins.`,
w:["Keyword rules break as spammers change words.","Learn word probabilities per class; combine them with Bayes' rule.",["Count words per class","Log prior + smoothed log likelihoods","Pick the highest score"],"Without smoothing, a word never seen in ham makes P(ham) exactly 0."]});

// ---------- ml.rnn ----------
P({id:"ml29",tp:"ml",c:"ml.rnn",t:"An RNN step and vanishing gradients",d:"M",pr:2,p:`A scalar RNN updates h_t = tanh(w_x·x_t + w_h·h_{t−1} + b) from h_0 = 0. Write <code>rnn(xs, w_x, w_h, b)</code> returning the list of hidden states rounded to 4 decimals. Then <code>grad_through_time(xs, w_x, w_h, b)</code> returns ∂h_T/∂h_1 = Π over t = 2..T of w_h·(1 − h_t²), rounded to 6 decimals (use the unrounded hidden states): how much the first step can still influence the last.`,
sig:"rnn(xs, w_x, w_h, b)",st:R`import math

def rnn(xs, w_x, w_h, b):
    pass

def grad_through_time(xs, w_x, w_h, b):
    pass`,
T:[["rnn([1, 0, 0], 1.0, 0.5, 0.0)","[0.7616, 0.3634, 0.1797]"],["grad_through_time([1, 0, 0], 1.0, 0.5, 0.0)","0.209976"],["grad_through_time([1] * 30, 1.0, 0.5, 0.0) < 1e-6","True"],["rnn([], 1, 1, 0)","[]"]],
h:[`Keep the unrounded states for the gradient; each step multiplies by the local derivative w_h × (1 − h_t²).`],
sol:R`import math

def _states(xs, w_x, w_h, b):
    h, out = 0.0, []
    for x in xs:
        h = math.tanh(w_x * x + w_h * h + b)
        out.append(h)
    return out

def rnn(xs, w_x, w_h, b):
    return [round(h, 4) for h in _states(xs, w_x, w_h, b)]

def grad_through_time(xs, w_x, w_h, b):
    hs = _states(xs, w_x, w_h, b)
    g = 1.0
    for h in hs[1:]:
        g *= w_h * (1 - h * h)
    return round(g, 6)`,
why:`Backpropagating through many time steps multiplies many factors below 1, so the gradient from early inputs vanishes and plain RNNs forget long-range context. LSTMs and GRUs add gated paths that preserve gradients; Transformers sidestep it with attention connecting every position directly.`,
w:["Expecting a plain RNN to remember something from 100 steps ago.","Watch the product of per-step derivatives shrink.",["Unroll h_t = tanh(w_x x + w_h h + b)","Local derivative per step: w_h(1 − h²)","Multiply them across time"],"Factors above 1 cause the opposite problem: exploding gradients (fixed with gradient clipping)."]});

// ---------- practice sets ----------
PRAC("ml.intro", {x:[["Frame a problem as ML", "A food delivery app wants to reduce late deliveries. Frame this as a machine learning problem: what exactly would you predict, what's the label, which features, what's the baseline, how do you measure success, and should you use ML at all?", "<b>Prediction:</b> at order time, predict delivery duration (regression), or whether it'll exceed the promised time (classification). <b>Label:</b> actual delivery minutes from historical orders. <b>Features:</b> restaurant prep-time history, distance, time of day, weather, courier availability, order size, current backlog. <b>Baseline:</b> the restaurant's average prep time + distance ÷ average speed. <b>Metrics:</b> offline MAE and share of orders within ±5 min; online, the share of late deliveries and customer complaints in an A/B test. <b>Use:</b> show better ETAs and assign couriers earlier. <b>ML at all?</b> Yes, since there are many interacting factors and lots of historical data, but start with the simple heuristic baseline and only keep ML if it clearly wins."]]});
PRAC("ml.mlsd", {x:[["ML system design: fraud detection", "Design a real-time card fraud detection system: transactions must be approved or declined within 100 ms. Cover the problem framing, data, features, model, serving, evaluation and monitoring.", "<b>Framing:</b> binary classification of each transaction as fraud, outputting a risk score; thresholds give approve / step-up verification / decline. <b>Labels:</b> chargebacks and confirmed fraud reports, which arrive weeks later, so handle label delay. <b>Features:</b> transaction (amount, merchant category, country), user history aggregates (spend in last hour/day, usual locations and merchants, time since last transaction), device and IP signals, velocity features, computed by a streaming pipeline into an online feature store, point-in-time correct for training. <b>Model:</b> gradient-boosted trees (fast, strong on tabular), plus rules for known patterns. <b>Imbalance:</b> fraud is ~0.1%: weight classes, evaluate with PR-AUC and dollar-weighted recall at a fixed false-positive rate. <b>Serving:</b> low-latency model server, features fetched from a key-value store, fallback rules if the model times out. <b>Evaluation:</b> time-based splits; shadow mode before launch; A/B test with careful guardrails. <b>Monitoring:</b> feature drift, score distribution, decline rate, fraud loss, and fast retraining as fraudsters adapt."]]});
