// Machine learning: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every
// lesson has an understand → use → think-it-through set, and 3-level hints for the older problems.
// Everything runs in plain Python (no numpy), so it works in the browser too.
{
// ---------- ml.intro ----------
P({id:"xg1",tp:"ml",c:"ml.intro",t:"Split, baseline and a first model (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The whole supervised-learning workflow in four small functions. Rows are <code>(height, label)</code> pairs, already shuffled. <code>split3(rows, val_frac, test_frac)</code> returns <code>(train, val, test)</code>: the last <code>round(n × test_frac)</code> rows are the test set and the <code>round(n × val_frac)</code> rows before them are validation. <code>majority(labels)</code> returns the most common label (ties: the smallest label), the "no skill" baseline. <code>accuracy(preds, labels)</code> is the fraction of matches, rounded to 2 decimals. <code>fit_threshold(rows)</code> "learns" a model: it tries every height in the rows as a threshold <code>t</code> (predict 1 when height ≥ t), in ascending order, and keeps the first one with the best accuracy on those rows. Fill the blanks.`,
sig:"split3(rows, val_frac, test_frac) / majority(labels) / accuracy(preds, labels) / fit_threshold(rows)",
st:R`def split3(rows, val_frac, test_frac):
    n = len(rows)
    n_test = round(n * test_frac)
    n_val = round(n * val_frac)
    cut = n - n_val - ___
    return rows[:cut], rows[cut:n - n_test], rows[___:]

def majority(labels):
    return max(sorted(set(labels)), key=labels.___)

def accuracy(preds, labels):
    return round(sum(p == y for p, y in zip(preds, labels)) / ___, 2)

def fit_threshold(rows):
    best_t, best_acc = None, -1
    for t in sorted({h for h, _ in rows}):
        preds = [1 if h >= t else 0 for h, _ in rows]
        acc = accuracy(preds, [y for _, y in rows])
        if acc ___ best_acc:
            best_t, best_acc = t, acc
    return best_t`,
T:[["split3(list(range(10)), 0.2, 0.2)","([0, 1, 2, 3, 4, 5], [6, 7], [8, 9])"],["split3(list(range(5)), 0, 0.4)","([0, 1, 2], [], [3, 4])"],["majority([1, 0, 1, 0])","0"],["majority(['ham', 'spam', 'ham'])","'ham'"],["accuracy([1, 0, 1], [1, 1, 1])","0.67"],["fit_threshold([(150, 0), (160, 0), (165, 1), (170, 0), (180, 1), (185, 1)])","165"],["fit_threshold([(1, 1), (2, 1)])","1"]],
h:["The validation block sits just before the test block.","Counting how often a label appears is a list method.","Keep the first best threshold: only replace it when the new one is strictly better."],
hz:["Supervised learning needs three disjoint sets: train to fit, validation to choose, test to report once. A baseline is the score of a model that ignores the input. Accuracy is matches divided by the number of examples.","The train block ends where validation and test begin, so subtract both sizes from n. The test block starts at <code>n − n_test</code>. The baseline label maximises the count of each label. A strict comparison keeps the earliest threshold on ties.","Blanks, in order: <code>n_test</code>, <code>n - n_test</code>, <code>count</code>, <code>len(labels)</code>, <code>&gt;</code>."],
sol:R`def split3(rows, val_frac, test_frac):
    n = len(rows)
    n_test = round(n * test_frac)
    n_val = round(n * val_frac)
    cut = n - n_val - n_test
    return rows[:cut], rows[cut:n - n_test], rows[n - n_test:]

def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

def accuracy(preds, labels):
    return round(sum(p == y for p, y in zip(preds, labels)) / len(labels), 2)

def fit_threshold(rows):
    best_t, best_acc = None, -1
    for t in sorted({h for h, _ in rows}):
        preds = [1 if h >= t else 0 for h, _ in rows]
        acc = accuracy(preds, [y for _, y in rows])
        if acc > best_acc:
            best_t, best_acc = t, acc
    return best_t`,
why:`Every ML project follows this shape: hold data out, know what "no skill" scores, learn something from the training rows only, and measure it on rows the model never saw. A model that can't beat <code>majority</code> on the test set hasn't learned anything useful.`,
w:["Train and evaluate on the same rows.","Split first, compute the baseline, learn on train, score on held-out rows.",["cut = n − n_val − n_test","test starts at n − n_test","max(..., key=labels.count)","divide by len(labels)","strict > keeps the first best"],"Using rows[-n_test:] when n_test is 0: rows[-0:] is the whole list, not an empty one."]});

P({id:"ng1",tp:"ml",c:"ml.intro",t:"A stratified train/test split",d:"M",pr:1,
p:`With rare classes, a plain split can leave the test set with no positives at all. A <b>stratified</b> split keeps each class's share the same in train and test. Write <code>stratified_split(labels, test_frac)</code> returning <code>(train_idx, test_idx)</code>: for each class separately, take the indexes of its rows in order and put the last <code>round(count × test_frac)</code> of them in the test set. Return both index lists sorted.`,
sig:"stratified_split(labels, test_frac)",st:R`def stratified_split(labels, test_frac):
    pass`,
cons:["0 ≤ len(labels) ≤ 10⁵","0 ≤ test_frac ≤ 1"],
T:[["stratified_split([0, 0, 0, 0, 1, 0, 0, 0, 0, 1], 0.5)","([0, 1, 2, 3, 4], [5, 6, 7, 8, 9])"],["stratified_split(['a', 'b', 'a', 'b', 'a', 'b'], 1/3)","([0, 1, 2, 3], [4, 5])"],["stratified_split([1, 1, 1], 0)","([0, 1, 2], [])"],["stratified_split([], 0.2)","([], [])"],["len(stratified_split([0] * 90 + [1] * 10, 0.2)[1])","20"]],
h:["Group the indexes by label first."],
hz:["Stratification means splitting each class on its own, then combining. A dict from label to the list of its indexes (in order) does the grouping.","For each class, the number of test rows is <code>round(len(idx) × test_frac)</code>; slice that many from the end of the class's list. A slice like <code>idx[len(idx) - k:]</code> is safe when k is 0, unlike <code>idx[-k:]</code>.","Build <code>groups[label].append(i)</code>; for each group compute k, add <code>idx[:len(idx) - k]</code> to train and the rest to test; return both sorted."],
sol:R`def stratified_split(labels, test_frac):
    groups = {}
    for i, y in enumerate(labels):
        groups.setdefault(y, []).append(i)
    train, test = [], []
    for idx in groups.values():
        k = round(len(idx) * test_frac)
        train += idx[:len(idx) - k]
        test += idx[len(idx) - k:]
    return sorted(train), sorted(test)`,
why:`Stratifying keeps rare classes in both sets, so the test score means something. Libraries do the same (scikit-learn's <code>stratify=</code> argument, <code>StratifiedKFold</code>).`,
w:["Take the last 20% of all rows as test.","Split each class separately with the same fraction, then merge.",["group indexes by label","k = round(count × frac) per class","slice from len − k","sort both lists"],"Writing idx[-k:], which returns the whole list when k is 0."]});

P({id:"ng2",tp:"ml",c:"ml.intro",t:"End to end: nearest-centroid model vs the baseline",d:"H",pr:2,
p:`Put the whole workflow together. <code>evaluate(train, test)</code> receives lists of <code>(features, label)</code> where features is a tuple of numbers. Fit a <b>nearest-centroid</b> classifier on the training rows only: each label's centroid is the mean of its feature vectors. Predict each test row as the label whose centroid is closest (squared Euclidean distance; ties: the smallest label). Also compute the majority-class baseline from the training labels (ties: smallest label). Return <code>(model_accuracy, baseline_accuracy)</code> on the test set, both rounded to 2 decimals.`,
sig:"evaluate(train, test)",st:R`def evaluate(train, test):
    pass`,
cons:["1 ≤ len(train), len(test) ≤ 10⁴","All feature tuples have the same length (≤ 20)"],
setup:R`TRAIN = [((1.0, 1.0), "a"), ((1.5, 2.0), "a"), ((2.0, 1.0), "a"), ((6.0, 6.0), "b"), ((7.0, 5.5), "b")]
TEST = [((1.2, 1.4), "a"), ((6.5, 6.0), "b"), ((5.0, 5.0), "b"), ((2.5, 2.0), "a"), ((4.0, 3.9), "b")]`,
T:[["evaluate(TRAIN, TEST)","(1.0, 0.4)"],["evaluate([((0,), 'x'), ((10,), 'y')], [((4,), 'x'), ((6,), 'y'), ((5,), 'x')])","(1.0, 0.67)"],["evaluate([((0, 0), 1), ((0, 0), 1), ((9, 9), 0)], [((8, 8), 0), ((1, 1), 1)])","(1.0, 0.5)"]],
h:["Group feature vectors by label and average each coordinate."],
hz:["A nearest-centroid classifier is the simplest learned model: the mean vector of each class is its whole \"training\". The baseline ignores the features and always predicts the most common training label. Both are scored on the test set only.","Fit: group training vectors by label, average coordinate by coordinate (<code>zip(*vectors)</code>). Predict: compute the squared distance from the test vector to each centroid and take the minimum, breaking ties by label. Baseline: count training labels and pick the most frequent, smallest on ties.","Build <code>centroids = {label: tuple(sum(c) / len(c) for c in zip(*vecs))}</code>; for each test row pick <code>min(sorted(centroids), key=distance)</code>; compare with the true label; do the same counting for the majority label; return both accuracies rounded."],
sol:R`def evaluate(train, test):
    groups = {}
    for x, y in train:
        groups.setdefault(y, []).append(x)
    cents = {y: tuple(sum(c) / len(c) for c in zip(*xs)) for y, xs in groups.items()}
    def predict(x):
        return min(sorted(cents), key=lambda y: sum((a - b) ** 2 for a, b in zip(x, cents[y])))
    counts = {y: len(xs) for y, xs in groups.items()}
    guess = min(sorted(counts), key=lambda y: -counts[y])
    model = sum(predict(x) == y for x, y in test) / len(test)
    base = sum(guess == y for _, y in test) / len(test)
    return round(model, 2), round(base, 2)`,
why:`This is the core loop of applied ML in miniature: fit on training data only, predict unseen rows, and always report the baseline next to the model so you know whether the model adds anything.`,
w:["Report the model's accuracy alone, on the data it was fitted to.","Fit centroids on train, predict test by nearest centroid, and compare with the majority baseline on the same test rows.",["group by label → mean vector","argmin distance, ties by label","majority label from train counts","two accuracies on test"],"Computing the baseline from the test labels, which leaks the answer into the 'no skill' number."]});

PX("ml1",{cons:["1 ≤ len(rows) ≤ 10⁵","0 ≤ test_fraction ≤ 1","test_labels is non-empty"],hz:[
"A held-out test set measures how a model does on data it hasn't seen. The majority-class baseline is what you score without learning anything: always predict the most common training label.",
"<code>split</code> only needs the size of the test part, <code>round(len × fraction)</code>, and slicing from <code>len − n</code> (which also works when n is 0). For the baseline, count the training labels, find the highest count, and pick the smallest label with that count; then score it against the test labels.",
"Split: <code>rows[:len - n]</code> and <code>rows[len - n:]</code>. Baseline: <code>Counter(train_labels)</code>, best count, smallest label with it, then the fraction of test labels equal to it, rounded to 2."]});
PX("za1",{cons:["0 ≤ len(ids) ≤ 10⁵","0 ≤ test_pct ≤ 100"],hz:[
"A hash function maps the same input to the same output every time, so hashing an id gives it a permanent bucket. <code>hashlib.md5(text.encode()).hexdigest()</code> is a hex string you can turn into an int with base 16.",
"Bucket each id into 0–99 with the hash modulo 100. Ids with a bucket below <code>test_pct</code> go to test, the rest to train. Because the bucket depends only on the id, adding new ids never moves old ones across the split.",
"For each id in order: <code>bucket = int(md5(str(i).encode()).hexdigest(), 16) % 100</code>; append to test if <code>bucket &lt; test_pct</code>, else to train; return <code>(train, test)</code>."]});

// ---------- ml.linalg ----------
P({id:"xg2",tp:"ml",c:"ml.linalg",t:"Fix the vector and matrix helpers",d:"E",pr:1,kind:"bug",
p:`Four helpers every ML engineer writes once. <code>dot(a, b)</code> is the sum of element-wise products. <code>norm(v)</code> is the Euclidean (L2) length. <code>cosine(a, b)</code> is the dot product divided by both norms, rounded to 4 decimals (0.0 if either vector is all zeros). <code>matmul(A, B)</code> multiplies a (n × k) matrix by a (k × m) matrix (lists of rows) and raises <code>ValueError</code> if the inner sizes differ. The code has three bugs. Find and fix them.`,
sig:"dot(a, b) / norm(v) / cosine(a, b) / matmul(A, B)",
st:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(v):
    return math.sqrt(sum(abs(x) for x in v))

def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return round(dot(a, b) / (na + nb), 4)

def matmul(A, B):
    if len(A[0]) != len(B):
        raise ValueError("shapes don't match")
    return [[dot(row, col) for col in B] for row in A]`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["dot([1, 2, 3], [4, 5, 6])","32"],["norm([3, 4])","5.0"],["cosine([1, 2], [2, 4])","1.0"],["cosine([1, 0], [0, 3])","0.0"],["matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]])","[[19, 22], [43, 50]]"],["matmul([[1, 2, 3]], [[1], [2], [3]])","[[14]]"],["err(lambda: matmul([[1, 2]], [[1, 2]]))","'ValueError'"]],
h:["The L2 norm squares each component.","Cosine divides by a product, not a sum.","Iterating over B gives rows; you need its columns."],
hz:["The L2 norm is the square root of the sum of squares. Cosine similarity is <code>a·b / (‖a‖ ‖b‖)</code>. Entry (i, j) of A·B is row i of A dotted with column j of B.","<code>norm</code> sums absolute values (that's the L1 norm inside a square root). <code>cosine</code> adds the norms instead of multiplying them. <code>matmul</code> loops over the rows of B, so it dots rows with rows.","Use <code>x * x</code> in <code>norm</code>, <code>na * nb</code> in <code>cosine</code>, and loop over <code>zip(*B)</code> (the columns of B) in <code>matmul</code>."],
sol:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(v):
    return math.sqrt(sum(x * x for x in v))

def cosine(a, b):
    na, nb = norm(a), norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return round(dot(a, b) / (na * nb), 4)

def matmul(A, B):
    if len(A[0]) != len(B):
        raise ValueError("shapes don't match")
    return [[dot(row, col) for col in zip(*B)] for row in A]`,
why:`Dot products, norms and matrix multiplication are almost all the linear algebra a neural network does. Cosine similarity is how embeddings are compared, and shape checks catch the most common bug in ML code.`,
w:["Loop over B directly.","Check shapes, then dot each row of A with each column of B.",["norm: sqrt of sum of squares","cosine: divide by na * nb","columns of B are zip(*B)"],"Testing matmul only on square matrices, where rows-vs-columns mistakes can still give the right shape."]});

P({id:"ng3",tp:"ml",c:"ml.linalg",t:"A dense layer on a batch",d:"M",pr:1,
p:`A neural network layer computes <code>activation(X·W + b)</code> for a whole batch at once. <code>X</code> is a batch of rows (batch × in), <code>W</code> is (in × out) and <code>b</code> has one bias per output. Write <code>dense(X, W, b, act="relu")</code> returning the (batch × out) output with values rounded to 4 decimals; <code>act</code> is <code>"relu"</code> (max(0, z)) or <code>"linear"</code>. Raise <code>ValueError</code> if the row length of X doesn't match the number of rows of W, or if <code>len(b)</code> doesn't match the number of columns of W. Write <code>shape(M)</code> returning <code>(rows, cols)</code>.`,
sig:"dense(X, W, b, act='relu') / shape(M)",st:R`def shape(M):
    pass

def dense(X, W, b, act="relu"):
    pass`,
cons:["1 ≤ batch, in, out ≤ 100"],
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"
W = [[0.5, -1.0], [1.0, 0.0], [0.0, 2.0]]`,
T:[["shape(W)","(3, 2)"],["dense([[1, 2, 3]], W, [0, 0])","[[2.5, 5.0]]"],["dense([[1, 2, 3], [0, 0, 0]], W, [0.5, -1], 'linear')","[[3.0, 4.0], [0.5, -1.0]]"],["dense([[2, 0, 0]], W, [0, 0])","[[1.0, 0.0]]"],["err(lambda: dense([[1, 2]], W, [0, 0]))","'ValueError'"],["err(lambda: dense([[1, 2, 3]], W, [0]))","'ValueError'"]],
h:["Output (i, j) is row i of X dotted with column j of W, plus b[j]."],
hz:["Matrix multiplication of (batch × in) by (in × out) gives (batch × out). The bias is broadcast: the same vector is added to every row. ReLU is applied to each number separately.","Check the shapes first: the inner sizes must agree, and the bias must have one entry per output column. Then, for each row of X and each column of W (<code>zip(*W)</code>), compute the dot product, add the column's bias and apply the activation.","<code>shape</code> returns <code>(len(M), len(M[0]))</code>. In <code>dense</code>: compare <code>len(X[0])</code> with <code>len(W)</code> and <code>len(b)</code> with <code>len(W[0])</code>; then build each output row as <code>[round(f(dot(row, col) + bj), 4) for col, bj in zip(zip(*W), b)]</code>."],
sol:R`def shape(M):
    return len(M), len(M[0])

def dense(X, W, b, act="relu"):
    if len(X[0]) != len(W) or len(b) != len(W[0]):
        raise ValueError("shape mismatch")
    f = (lambda z: max(0.0, z)) if act == "relu" else (lambda z: z)
    cols = list(zip(*W))
    return [[round(f(sum(x * w for x, w in zip(row, col)) + bj), 4) + 0.0 for col, bj in zip(cols, b)] for row in X]`,
why:`Processing a batch as one matrix product is what makes GPUs fast: thousands of dot products run in parallel. Shape errors are the most common bug in deep learning code, so frameworks (and you) check them up front.`,
w:["Loop over examples one at a time and forget the bias shape.","Check shapes, then compute X·W + b row by row with columns from zip(*W), and apply the activation.",["inner sizes must match","len(b) == number of columns","dot(row, column) + b[j]","relu = max(0, z)"],"Adding b[i] (indexed by the row) instead of b[j] (by the output column)."]});

P({id:"ng4",tp:"ml",c:"ml.linalg",t:"Power iteration: the top eigenvector",d:"H",pr:2,
p:`The eigenvector with the largest eigenvalue of a covariance matrix is the first principal component. <b>Power iteration</b> finds it: start with a vector of ones, multiply it by the matrix, divide by its length, and repeat. Write <code>top_eigen(A, iters=200)</code> for a square symmetric matrix (list of rows) returning <code>(eigenvalue, vector)</code>: the vector normalised to length 1 with its first non-zero entry made positive, and the eigenvalue computed as vᵀAv. Round everything to 3 decimals.`,
sig:"top_eigen(A, iters=200)",st:R`def top_eigen(A, iters=200):
    pass`,
cons:["1 ≤ n ≤ 20","A is symmetric with one eigenvalue clearly larger in size than the others"],
T:[["top_eigen([[2, 0], [0, 1]])","(2.0, [1.0, 0.0])"],["top_eigen([[2, 1], [1, 2]])","(3.0, [0.707, 0.707])"],["top_eigen([[4, 1, 0], [1, 3, 0], [0, 0, 1]])","(4.618, [0.851, 0.526, 0.0])"],["top_eigen([[5]])","(5.0, [1.0])"]],
h:["Multiply, normalise, repeat; then measure vᵀAv."],
hz:["An eigenvector v of A satisfies A·v = λ·v: the matrix only stretches it. Repeatedly applying A to almost any start vector makes the direction with the largest |λ| dominate. Normalising each step keeps the numbers from blowing up.","Each iteration computes w = A·v (a matrix-vector product) and sets v = w / ‖w‖. After enough iterations v points along the top eigenvector. The eigenvalue is then vᵀ(Av), since ‖v‖ = 1. Fix the sign at the end so the answer is unique.","Start <code>v = [1.0] * n</code>; loop <code>iters</code> times: <code>w = [dot(row, v) for row in A]</code>, divide by <code>sqrt(sum(x*x))</code>. Flip the sign if the first non-zero entry is negative. Return <code>round(dot(v, Av), 3)</code> and the rounded vector."],
sol:R`import math

def top_eigen(A, iters=200):
    n = len(A)
    v = [1.0] * n
    for _ in range(iters):
        w = [sum(a * x for a, x in zip(row, v)) for row in A]
        length = math.sqrt(sum(x * x for x in w))
        v = [x / length for x in w]
    first = next((x for x in v if abs(x) > 1e-12), 1.0)
    if first < 0:
        v = [-x for x in v]
    Av = [sum(a * x for a, x in zip(row, v)) for row in A]
    lam = sum(x * y for x, y in zip(v, Av))
    return round(lam, 3) + 0.0, [round(x, 3) + 0.0 for x in v]`,
why:`Power iteration is how PCA's first component, Google's original PageRank and many large-scale eigen-solvers work: only matrix-vector products are needed, which scale to huge sparse matrices.`,
w:["Try to solve the characteristic polynomial.","Multiply by A and normalise repeatedly; the top direction wins. Then λ = vᵀAv.",["v = ones","w = A·v; v = w / ‖w‖","fix the sign","λ = v·(A·v)"],"Forgetting to normalise, so the vector's entries grow without bound and overflow."]});

PX("ml2",{cons:["Matrices are non-empty lists of equal-length rows","Sizes up to 100 × 100"],hz:[
"A matrix here is a list of rows. The transpose swaps rows and columns; entry (i, j) of A·B is row i of A dotted with column j of B, which needs A's column count to equal B's row count.",
"<code>zip(*A)</code> walks the columns of A, which is exactly the transpose. With the columns of B in hand, each output entry is one dot product. A matrix-vector product is the same thing with a single column.",
"<code>transpose</code>: <code>[list(c) for c in zip(*A)]</code>. <code>matmul</code>: raise <code>ValueError</code> if <code>len(A[0]) != len(B)</code>, then <code>[[dot(row, col) for col in transpose(B)] for row in A]</code>. <code>matvec</code>: <code>[dot(row, x) for row in A]</code>."]});
PX("ml3",{cons:["Vectors have the same length (≤ 1000)","items is a non-empty dict"],hz:[
"The Euclidean norm is the square root of the sum of squares. Cosine similarity is the dot product divided by the product of the norms: 1 for the same direction, 0 for perpendicular, −1 for opposite.",
"Compute the two norms first; if either is zero the angle is undefined, so return 0.0. Otherwise divide the dot product by their product and round. The most similar item is the key whose vector has the largest cosine with the query.",
"<code>norm</code> = <code>sqrt(sum(x*x))</code>; <code>cosine</code> = zero check, then <code>round(dot / (na * nb), 4)</code>; <code>most_similar</code> = <code>max(items, key=lambda k: cosine(query, items[k]))</code>."]});

// ---------- ml.probability ----------
P({id:"xg3",tp:"ml",c:"ml.probability",t:"Bayes, binomial and the coin MLE (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four building blocks of probability for ML. <code>posterior(prior, p_e_given_h, p_e_given_not_h)</code> applies Bayes' rule: P(H | E) = P(E | H)·P(H) / P(E), where P(E) sums over H and not H; round to 4. <code>binom_pmf(n, k, p)</code> is the probability of exactly k successes in n independent trials, rounded to 4. <code>mean_var(xs)</code> returns the mean and the <b>sample</b> variance (divide by n − 1), both rounded to 3. <code>coin_mle(flips)</code> returns the maximum-likelihood estimate of P(heads) from a string like <code>"HHTH"</code>. Fill the blanks.`,
sig:"posterior(...) / binom_pmf(n, k, p) / mean_var(xs) / coin_mle(flips)",
st:R`import math

def posterior(prior, p_e_given_h, p_e_given_not_h):
    evidence = p_e_given_h * prior + p_e_given_not_h * (___)
    return round(p_e_given_h * prior / ___, 4)

def binom_pmf(n, k, p):
    return round(math.___(n, k) * p ** k * (1 - p) ** (___), 4)

def mean_var(xs):
    m = sum(xs) / len(xs)
    var = sum((x - m) ** 2 for x in xs) / (___)
    return round(m, 3), round(var, 3)

def coin_mle(flips):
    return flips.count("H") / ___`,
T:[["posterior(0.01, 0.9, 0.05)","0.1538"],["posterior(0.5, 0.8, 0.2)","0.8"],["binom_pmf(4, 2, 0.5)","0.375"],["binom_pmf(10, 0, 0.1)","0.3487"],["mean_var([2, 4, 4, 4, 5, 5, 7, 9])","(5.0, 4.571)"],["coin_mle('HHTHTHHH')","0.75"]],
h:["P(not H) = 1 − P(H).","Choose k of n, then multiply the chances of k successes and n − k failures.","Sample variance divides by one less than the count."],
hz:["Bayes' rule turns P(E | H) into P(H | E) using the prior and the total chance of the evidence. The binomial distribution counts arrangements with <code>math.comb</code>. The MLE of a coin's bias is the fraction of heads.","The evidence term adds the two ways E can happen: with H (weight P(H)) and without H (weight 1 − P(H)); the posterior divides the first way by that total. The binomial exponent for failures is <code>n − k</code>. The sample variance uses <code>len(xs) − 1</code>.","Blanks, in order: <code>1 - prior</code>, <code>evidence</code>, <code>comb</code>, <code>n - k</code>, <code>len(xs) - 1</code>, <code>len(flips)</code>."],
sol:R`import math

def posterior(prior, p_e_given_h, p_e_given_not_h):
    evidence = p_e_given_h * prior + p_e_given_not_h * (1 - prior)
    return round(p_e_given_h * prior / evidence, 4)

def binom_pmf(n, k, p):
    return round(math.comb(n, k) * p ** k * (1 - p) ** (n - k), 4)

def mean_var(xs):
    m = sum(xs) / len(xs)
    var = sum((x - m) ** 2 for x in xs) / (len(xs) - 1)
    return round(m, 3), round(var, 3)

def coin_mle(flips):
    return flips.count("H") / len(flips)`,
why:`Bayes' rule explains why rare events produce many false alarms; the binomial models counts of yes/no outcomes (clicks, conversions); sample variance is the n − 1 version used for estimates; and "the fraction of heads" is the simplest maximum-likelihood estimate, the same principle behind minimising cross-entropy loss.`,
w:["Treat the test's accuracy as the chance of having the disease.","Weigh the evidence by the prior on both sides, count arrangements with comb, and estimate parameters from data.",["evidence = P(E|H)P(H) + P(E|¬H)(1 − P(H))","comb(n, k) p^k (1−p)^(n−k)","divide by n − 1","heads / flips"],"Forgetting the (1 − prior) weight on the false-positive term, which hides the base-rate effect."]});

P({id:"ng5",tp:"ml",c:"ml.probability",t:"At least k successes",d:"M",pr:1,
p:`An email campaign has a 4% click rate. What's the chance that at least 10 of 200 people click? Write <code>p_at_least(n, k, p)</code>: the probability of k or more successes in n independent trials with success probability p, rounded to 4 decimals. Write <code>mean_sd(n, p)</code> returning the binomial mean n·p and standard deviation √(n·p·(1 − p)), both rounded to 3.`,
sig:"p_at_least(n, k, p) / mean_sd(n, p)",st:R`def p_at_least(n, k, p):
    pass

def mean_sd(n, p):
    pass`,
cons:["0 ≤ k ≤ n ≤ 1000","0 ≤ p ≤ 1"],
T:[["p_at_least(3, 2, 0.5)","0.5"],["p_at_least(10, 0, 0.3)","1.0"],["p_at_least(200, 10, 0.04)","0.2808"],["p_at_least(5, 5, 0.9)","0.5905"],["mean_sd(200, 0.04)","(8.0, 2.771)"],["mean_sd(10, 0.5)","(5.0, 1.581)"]],
h:["Sum the binomial probabilities, or use 1 minus the probability of fewer than k."],
hz:["The binomial distribution gives P(exactly j successes) = C(n, j)·p^j·(1 − p)^(n − j). \"At least k\" is a sum of these over j = k..n. Its mean is n·p and its variance n·p·(1 − p).","Either add the terms for j from k to n, or (often fewer terms) compute 1 − Σ over j &lt; k. Both give the same number up to rounding; the complement is useful when k is small.","Loop j over <code>range(k, n + 1)</code> adding <code>comb(n, j) * p**j * (1-p)**(n-j)</code>; round to 4. <code>mean_sd</code>: <code>round(n*p, 3)</code> and <code>round(sqrt(n*p*(1-p)), 3)</code>."],
sol:R`import math

def p_at_least(n, k, p):
    return round(sum(math.comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1)), 4)

def mean_sd(n, p):
    return round(n * p, 3), round(math.sqrt(n * p * (1 - p)), 3)`,
why:`Counting successes in repeated trials is the model behind conversion rates, click-through rates and A/B tests. The mean and standard deviation tell you how much a count naturally wobbles before you call a change real.`,
w:["Multiply p by itself k times and stop.","Sum the binomial probabilities from k to n.",["P(j) = comb(n, j) p^j (1 − p)^(n − j)","sum for j ≥ k","mean = np, sd = √(np(1 − p))"],"Summing from k + 1 and missing the 'exactly k' term."]});

P({id:"ng6",tp:"ml",c:"ml.probability",t:"Bayesian updating of a coin's bias",d:"H",pr:2,
p:`Instead of a single estimate, keep a whole belief over possible biases. <code>grid</code> is a list of candidate values for P(heads) and <code>prior</code> their prior probabilities. Write <code>update(grid, prior, flips)</code> returning the posterior after observing the string of flips (<code>"H"</code>/<code>"T"</code>): multiply each prior weight by the likelihood θ^heads·(1 − θ)^tails and normalise to sum 1; round each to 4. Write <code>summary(grid, post)</code> returning <code>(map_value, posterior_mean)</code>: the grid value with the highest posterior (ties: the smaller value) and Σ θ·posterior rounded to 3.`,
sig:"update(grid, prior, flips) / summary(grid, post)",st:R`def update(grid, prior, flips):
    pass

def summary(grid, post):
    pass`,
cons:["1 ≤ len(grid) ≤ 1000","prior sums to 1 and has at least one non-zero weight with non-zero likelihood","len(flips) ≤ 200"],
setup:R`G = [0.1, 0.3, 0.5, 0.7, 0.9]
U = [0.2] * 5`,
T:[["update(G, U, '')","[0.2, 0.2, 0.2, 0.2, 0.2]"],["update(G, U, 'HHT')","[0.0212, 0.1482, 0.2941, 0.3459, 0.1906]"],["summary(G, update(G, U, 'HHT'))","(0.7, 0.607)"],["summary(G, update(G, [0.05, 0.05, 0.8, 0.05, 0.05], 'HHHH'))","(0.5, 0.662)"],["update([0.0, 1.0], [0.5, 0.5], 'H')","[0.0, 1.0]"]],
h:["Posterior ∝ prior × likelihood; divide by the total."],
hz:["Bayes' rule over a grid: posterior(θ) ∝ prior(θ) × P(data | θ). For independent flips the likelihood is θ raised to the number of heads times (1 − θ) raised to the number of tails. Normalising makes the weights sum to 1.","Count heads and tails once. Multiply each prior weight by its likelihood, sum those products, and divide each by the sum. The MAP estimate is the most probable grid point; the posterior mean averages the grid values weighted by the posterior.","<code>h, t = flips.count('H'), flips.count('T')</code>; <code>w = [p * th**h * (1-th)**t for th, p in zip(grid, prior)]</code>; return <code>[round(x / sum(w), 4) for x in w]</code>. <code>summary</code>: pick the index with the largest weight (smallest value on ties) and compute the weighted sum."],
sol:R`def update(grid, prior, flips):
    h, t = flips.count("H"), flips.count("T")
    w = [p * th ** h * (1 - th) ** t for th, p in zip(grid, prior)]
    s = sum(w)
    return [round(x / s, 4) + 0.0 for x in w]

def summary(grid, post):
    best = min(range(len(grid)), key=lambda i: (-post[i], grid[i]))
    return grid[best], round(sum(th * p for th, p in zip(grid, post)), 3)`,
why:`This is Bayesian inference in its plainest form: beliefs are probability distributions, and evidence reshapes them. A strong prior (the second test) needs more data to move, which is exactly how priors act as regularisation in ML.`,
w:["Return heads / flips and ignore the prior.","Multiply prior by likelihood on every grid point, normalise, then summarise with the MAP and the mean.",["count heads and tails","w = prior × θ^h (1 − θ)^t","normalise","MAP = argmax; mean = Σ θ·post"],"Forgetting to normalise, so the 'posterior' doesn't sum to 1 and the mean is wrong."]});

PX("ml4",{cons:["0 ≤ prevalence, sensitivity, false_positive_rate ≤ 1"],hz:[
"Bayes' rule: P(disease | positive) = P(positive | disease)·P(disease) / P(positive). The denominator counts every way to test positive: sick people caught and healthy people wrongly flagged.",
"True positives are <code>sensitivity × prevalence</code>; false positives are <code>false_positive_rate × (1 − prevalence)</code>. The answer is the share of positives that are true. With a rare disease the false positives dominate even for a good test.",
"Compute <code>tp</code> and <code>fp</code> as above; if their sum is 0 return 0.0, otherwise <code>round(tp / (tp + fp), 4)</code>."]});
PX("ml5",{cons:["2 ≤ len(xs) ≤ 10⁵"],hz:[
"The mean is the average; the median is the middle of the sorted values (the average of the two middle ones for even counts); the sample variance divides squared deviations by n − 1; the standard deviation is its square root; a z-score is (x − mean) / std.",
"Compute the mean first, because the variance and z-score need it. Sort a copy for the median. Guard the z-score: if every value is equal the standard deviation is 0, so use 0.0.",
"<code>mean = sum/n</code>; median from <code>sorted(xs)</code> by odd/even n; <code>var = Σ(x − mean)² / (n − 1)</code>; <code>std = sqrt(var)</code>; <code>z = (max − mean) / std</code> or 0.0; round each to 2 in a dict."]});

// ---------- ml.linreg ----------
P({id:"xg4",tp:"ml",c:"ml.linreg",t:"Fix the least-squares line",d:"E",pr:1,kind:"bug",
p:`<code>fit(xs, ys)</code> should return the least-squares line <code>(slope, intercept)</code>, using slope = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² and intercept = ȳ − slope·x̄. <code>predict(model, x)</code> returns slope·x + intercept. <code>r2(model, xs, ys)</code> returns 1 − SS_res / SS_tot rounded to 3, where SS_res is the sum of squared residuals and SS_tot the sum of squared deviations of y from its mean. The code has three bugs. Find and fix them.`,
sig:"fit(xs, ys) / predict(model, x) / r2(model, xs, ys)",
st:R`def fit(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    slope = sxx / sxy
    intercept = my - slope * mx
    return slope, intercept

def predict(model, x):
    slope, intercept = model
    return slope * x + intercept

def r2(model, xs, ys):
    my = sum(ys) / len(ys)
    ss_res = sum((y - predict(model, x)) for x, y in zip(xs, ys))
    ss_tot = sum((y - my) ** 2 for y in ys)
    return round(ss_res / ss_tot, 3)`,
T:[["fit([1, 2, 3, 4], [3, 5, 7, 9])","(2.0, 1.0)"],["predict(fit([0, 2], [1, 5]), 3)","7.0"],["fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5])","(0.6, 2.2)"],["r2(fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]), [1, 2, 3, 4, 5], [2, 4, 5, 4, 5])","0.6"],["r2((2, 1), [1, 2, 3], [3, 5, 7])","1.0"],["r2((0, 4), [1, 2, 3], [3, 4, 5])","0.0"]],
h:["Slope is covariance over variance, not the other way round.","Residuals must be squared before summing.","R² is one minus the ratio."],
hz:["Least squares minimises the sum of squared residuals. Its slope is Sxy / Sxx; the line always passes through (x̄, ȳ). R² compares the model's squared error with the error of always predicting the mean.","The slope fraction is upside down. In <code>r2</code>, positive and negative residuals cancel because they aren't squared, and the function returns SS_res / SS_tot instead of 1 minus it.","Use <code>slope = sxy / sxx</code>, square the residual <code>(y - predict(model, x)) ** 2</code>, and return <code>round(1 - ss_res / ss_tot, 3)</code>."],
sol:R`def fit(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    slope = sxy / sxx
    intercept = my - slope * mx
    return slope, intercept

def predict(model, x):
    slope, intercept = model
    return slope * x + intercept

def r2(model, xs, ys):
    my = sum(ys) / len(ys)
    ss_res = sum((y - predict(model, x)) ** 2 for x, y in zip(xs, ys))
    ss_tot = sum((y - my) ** 2 for y in ys)
    return round(1 - ss_res / ss_tot, 3)`,
why:`The closed-form line and R² are the first things an interviewer asks you to derive. Squaring the residuals is the whole point of least squares: it stops errors cancelling and punishes big misses most.`,
w:["Average the slopes between neighbouring points.","Slope = Sxy / Sxx, intercept through the means, R² = 1 − SS_res / SS_tot.",["slope = sxy / sxx","square each residual","1 − ratio"],"Leaving residuals unsquared: for any least-squares line they sum to zero, so R² looks perfect."]});

P({id:"ng7",tp:"ml",c:"ml.linreg",t:"Ridge regression and test error",d:"M",pr:1,
p:`Ridge regression adds a penalty λ·w² to the squared error, which shrinks the slope toward zero. For one feature (with the intercept left unpenalised) the solution is slope = Σ(x − x̄)(y − ȳ) / (Σ(x − x̄)² + λ) and intercept = ȳ − slope·x̄. Write <code>ridge_fit(xs, ys, lam)</code> returning <code>(slope, intercept)</code> rounded to 3, and <code>test_rmse(train, test, lam)</code> where train and test are lists of <code>(x, y)</code>: fit on train, return the root mean squared error on test rounded to 3 (use the unrounded fit for predictions).`,
sig:"ridge_fit(xs, ys, lam) / test_rmse(train, test, lam)",st:R`def ridge_fit(xs, ys, lam):
    pass

def test_rmse(train, test, lam):
    pass`,
cons:["2 ≤ len(xs) ≤ 10⁴","lam ≥ 0","the xs are not all equal when lam is 0"],
setup:R`TRAIN = [(1, 2.0), (2, 2.4), (3, 7.0), (4, 3.6)]
TEST = [(5, 4.1), (6, 4.4)]`,
T:[["ridge_fit([1, 2, 3, 4], [3, 5, 7, 9], 0)","(2.0, 1.0)"],["ridge_fit([1, 2, 3, 4], [3, 5, 7, 9], 5)","(1.0, 3.5)"],["ridge_fit([1, 2, 3], [5, 5, 5], 10)","(0.0, 5.0)"],["test_rmse(TRAIN, TEST, 0)","2.342"],["test_rmse(TRAIN, TEST, 5)","0.914"],["test_rmse(TRAIN, TEST, 5) < test_rmse(TRAIN, TEST, 0)","True"]],
h:["Same as least squares, with λ added to the denominator."],
hz:["Regularisation trades a little training error for a simpler model. With an L2 penalty on the slope, the closed form only changes the denominator: Sxx + λ. RMSE is the square root of the mean squared error.","Compute the means and Sxy, Sxx as for ordinary least squares, then divide Sxy by Sxx + λ. The intercept still passes through the means. For the test error, fit on the training pairs, predict each test x, and average the squared misses.","<code>ridge_fit</code>: means → sxy, sxx → <code>slope = sxy / (sxx + lam)</code>, <code>b = my - slope * mx</code>. <code>test_rmse</code>: unzip train, fit (keep full precision), then <code>sqrt(mean((y - (s*x + b))**2))</code> over test, rounded to 3."],
sol:R`import math

def _fit(xs, ys, lam):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    slope = sxy / (sxx + lam)
    return slope, my - slope * mx

def ridge_fit(xs, ys, lam):
    s, b = _fit(xs, ys, lam)
    return round(s, 3) + 0.0, round(b, 3) + 0.0

def test_rmse(train, test, lam):
    s, b = _fit([x for x, _ in train], [y for _, y in train], lam)
    return round(math.sqrt(sum((y - (s * x + b)) ** 2 for x, y in test) / len(test)), 3)`,
why:`The noisy point at x = 3 pulls the unregularised line too steeply, and that hurts on new x values. Shrinking the slope gives a worse training fit but a better test error: the bias–variance trade-off in one example.`,
w:["Pick λ by looking at training error (λ = 0 always wins there).","Add λ to the denominator, fit on train, measure RMSE on test, and compare λ values on held-out data.",["slope = Sxy / (Sxx + λ)","intercept = ȳ − slope·x̄","RMSE on test only"],"Rounding the fitted slope before predicting, which changes the test error in the last digits."]});

PX("ml6",{cons:["2 ≤ len(xs) ≤ 10⁵","the xs are not all equal"],hz:[
"Least squares picks the line that minimises the sum of squared residuals. Its slope is the covariance of x and y over the variance of x, and the line passes through (x̄, ȳ). R² = 1 − SS_res / SS_tot.",
"Compute the means first; then Sxy and Sxx give the slope, and <code>ȳ − slope·x̄</code> the intercept. Use the fitted line to get residuals for SS_res; SS_tot uses deviations from ȳ. If every y is equal SS_tot is 0, so define r² as 1.0.",
"Means → slope = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² → intercept → SS_res and SS_tot → r² (1.0 if SS_tot is 0) → return the three values rounded to 3."]});
PX("za2",{cons:["2 ≤ number of rows ≤ 1000","1 ≤ number of features ≤ 10","XᵀX is invertible"],hz:[
"Multiple regression solves the normal equations (XᵀX)·w = Xᵀy. A column of ones in X gives the intercept. Gaussian elimination with partial pivoting solves a linear system: swap in the row with the largest pivot, eliminate below it, then back-substitute.",
"Prepend 1.0 to every row. Build the m × m matrix XᵀX (entry i, j = Σ a_i·a_j over rows) and the vector Xᵀy. Solve with elimination: for each column pick the largest pivot, subtract multiples of that row from the rows below, then solve from the last row upward. R² compares the residuals of the fitted coefficients with the variance of y.",
"Write <code>solve(A, b)</code> on an augmented matrix (pivot, eliminate, back-substitute). <code>fit</code>: build A, XᵀX, Xᵀy, call <code>solve</code>, round to 3. <code>r2</code>: predictions <code>coef[0] + Σ w·x</code>, then 1 − SS_res / SS_tot rounded to 3."]});

// ---------- ml.gd ----------
P({id:"xg5",tp:"ml",c:"ml.gd",t:"Gradient descent with a stopping rule (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>minimize(grad, x0, lr, tol=1e-6, max_steps=10000)</code> runs gradient descent on a one-variable function: repeat x ← x − lr·grad(x) until |grad(x)| &lt; tol (checked before each step) or <code>max_steps</code> steps have been taken. Return <code>(round(x, 4), steps_taken)</code>. <code>batches(n, size)</code> returns the index lists of consecutive mini-batches of <code>range(n)</code> (the last one may be smaller). <code>num_grad(f, x, h=1e-5)</code> estimates the derivative with a central difference, rounded to 4. Fill the blanks.`,
sig:"minimize(grad, x0, lr, tol=1e-6, max_steps=10000) / batches(n, size) / num_grad(f, x, h=1e-5)",
st:R`def minimize(grad, x0, lr, tol=1e-6, max_steps=10000):
    x, steps = x0, 0
    while steps < max_steps and abs(grad(x)) >= ___:
        x = x ___ lr * grad(x)
        steps += 1
    return round(x, 4), steps

def batches(n, size):
    return [list(range(i, min(i + size, ___))) for i in range(0, n, ___)]

def num_grad(f, x, h=1e-5):
    return round((f(x + h) - f(x - h)) / (___), 4)`,
T:[["minimize(lambda x: 2 * (x - 3), 0, 0.5)","(3.0, 1)"],["minimize(lambda x: 2 * (x - 3), 3, 0.1)","(3, 0)"],["minimize(lambda x: 2 * (x - 3), 0, 0.1)[0]","3.0"],["minimize(lambda x: 2 * (x - 3), 0, 1.1, max_steps=5)[1]","5"],["batches(5, 2)","[[0, 1], [2, 3], [4]]"],["batches(4, 4)","[[0, 1, 2, 3]]"],["num_grad(lambda x: x ** 3, 2)","12.0"]],
h:["Keep going while the gradient is still large.","Step against the gradient.","A central difference spans two steps of size h."],
hz:["Gradient descent moves opposite to the slope, scaled by the learning rate, and stops when the slope is nearly flat. Mini-batches are consecutive slices of the data. A central difference estimates a derivative from points on both sides.","The loop condition continues while |grad| is at least the tolerance. The update subtracts. Each batch ends at the earlier of i + size and n, and batch starts step by the batch size. The central difference divides by the distance between x − h and x + h.","Blanks, in order: <code>tol</code>, <code>-</code>, <code>n</code>, <code>size</code>, <code>2 * h</code>."],
sol:R`def minimize(grad, x0, lr, tol=1e-6, max_steps=10000):
    x, steps = x0, 0
    while steps < max_steps and abs(grad(x)) >= tol:
        x = x - lr * grad(x)
        steps += 1
    return round(x, 4), steps

def batches(n, size):
    return [list(range(i, min(i + size, n))) for i in range(0, n, size)]

def num_grad(f, x, h=1e-5):
    return round((f(x + h) - f(x - h)) / (2 * h), 4)`,
why:`These are the moving parts of every training loop: an update rule against the gradient, a stopping rule, mini-batches of the data, and a numeric derivative you can use to check analytic gradients.`,
w:["Run a fixed number of steps and add the gradient.","Subtract lr × gradient until the gradient is tiny; slice data into batches; check derivatives numerically.",["continue while |grad| ≥ tol","x − lr·grad","min(i + size, n), step size","divide by 2h"],"Adding the gradient, which climbs uphill and makes the loss grow."]});

P({id:"ng8",tp:"ml",c:"ml.gd",t:"Mini-batch SGD with momentum for a line",d:"H",pr:2,
p:`Fit y = w·x + b with mini-batch gradient descent and momentum. Start with w = b = 0 and velocities vw = vb = 0. Each epoch walks the data in order in batches of <code>batch</code> rows (the last may be smaller). For each batch compute the mean-squared-error gradients over that batch, gw = (2/m)·Σ(ŷ − y)·x and gb = (2/m)·Σ(ŷ − y), then update vw = beta·vw + gw, vb = beta·vb + gb, w −= lr·vw, b −= lr·vb. Write <code>sgd(xs, ys, lr, beta, batch, epochs)</code> returning <code>(w, b, mse)</code> rounded to 3, where mse is over the whole data at the end.`,
sig:"sgd(xs, ys, lr, beta, batch, epochs)",st:R`def sgd(xs, ys, lr, beta, batch, epochs):
    pass`,
cons:["1 ≤ len(xs) ≤ 10⁴","1 ≤ batch","0 ≤ beta < 1"],
setup:R`X = [0, 1, 2, 3, 4, 5]
Y = [1, 3, 5, 7, 9, 11]`,
T:[["sgd(X, Y, 0.01, 0.0, 6, 1)","(0.417, 0.12, 30.721)"],["sgd(X, Y, 0.01, 0.0, 2, 1)","(1.093, 0.324, 11.062)"],["sgd(X, Y, 0.02, 0.9, 2, 200)","(2.0, 1.0, 0.0)"],["sgd(X, Y, 0.02, 0.0, 6, 50)[2] > sgd(X, Y, 0.02, 0.9, 6, 50)[2]","True"]],
h:["One update per batch, not per epoch."],
hz:["Mini-batch gradient descent updates the parameters once per batch using the batch's average gradient. Momentum keeps a running velocity: each step adds the new gradient to beta times the old velocity, so consistent directions speed up.","Inside each epoch, slice the data into consecutive batches. For a batch, compute predictions with the current w and b, the errors ŷ − y, and the two gradients averaged over the batch size m. Update the velocities first, then move w and b by lr × velocity. After all epochs, compute the MSE over all the data.","Loop epochs → loop <code>i</code> in <code>range(0, n, batch)</code> → errors for rows i..i+batch → <code>gw</code>, <code>gb</code> → <code>vw = beta*vw + gw</code> etc. → <code>w -= lr*vw</code>. Return the rounded w, b and final MSE."],
sol:R`def sgd(xs, ys, lr, beta, batch, epochs):
    w = b = vw = vb = 0.0
    n = len(xs)
    for _ in range(epochs):
        for i in range(0, n, batch):
            bx, by = xs[i:i + batch], ys[i:i + batch]
            m = len(bx)
            err = [w * x + b - y for x, y in zip(bx, by)]
            gw = 2 / m * sum(e * x for e, x in zip(err, bx))
            gb = 2 / m * sum(err)
            vw = beta * vw + gw
            vb = beta * vb + gb
            w -= lr * vw
            b -= lr * vb
    mse = sum((w * x + b - y) ** 2 for x, y in zip(xs, ys)) / n
    return round(w, 3) + 0.0, round(b, 3) + 0.0, round(mse, 3)`,
why:`Real training loops are exactly this: batches in order, a gradient per batch, and an optimiser with state (momentum here; Adam adds per-parameter scaling). The last test shows momentum reaching a lower loss in the same number of steps.`,
w:["Compute one gradient for the whole dataset per epoch.","Update once per mini-batch, smoothing the direction with a velocity.",["batches of rows i..i+batch","gradients averaged over m","v = beta·v + g","w −= lr·v"],"Dividing by the full n instead of the batch size m, which shrinks the last (smaller) batch's step."]});

PX("ml7",{cons:["1 ≤ len(xs) ≤ 10⁴","0 < lr","epochs ≤ 10⁴"],hz:[
"Batch gradient descent uses every example for each update. For mean squared error the gradients are dw = (2/n)·Σ(ŷ − y)·x and db = (2/n)·Σ(ŷ − y), and each step moves against them: w −= lr·dw.",
"Each epoch: compute the error ŷ − y for every point with the current w and b, form both gradients from those same errors, then update both parameters together. A learning rate that's too large makes the loss explode instead of shrink.",
"Start <code>w = b = 0.0</code>; repeat <code>epochs</code> times: errors → dw, db → update. Finally compute the MSE and return w, b and the MSE rounded to 3."]});
PX("za3",{cons:["0 < lr ≤ 2","0 ≤ steps ≤ 1000"],hz:[
"For f(x) = (x − 3)² the gradient is 2(x − 3), so a step is x ← x − lr·2(x − 3). The error x − 3 is multiplied by (1 − 2·lr) each step: that factor decides converging, oscillating or diverging.",
"<code>gd</code> just records x after every step (rounded). For <code>behaviour</code>, simulate 50 steps and look at the errors: zero after one step means exact; a final error larger than the first means diverging; equal size means stuck; otherwise a sign change between the first two errors means oscillating, else converging.",
"Write <code>gd</code> as a loop appending <code>round(x, 4)</code>. In <code>behaviour</code>, compute <code>errs = [x - 3 for x in gd(lr, 50)]</code> and test in the order exact → diverges → stuck → oscillates/converges."]});
}
{
// ---------- ml.logreg ----------
P({id:"xg6",tp:"ml",c:"ml.logreg",t:"Logistic regression from scratch (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A complete one-feature logistic regression. <code>sigmoid(z)</code> squashes a score into (0, 1). <code>log_loss(ys, ps)</code> is the mean of −[y·ln p + (1 − y)·ln(1 − p)], rounded to 4. <code>step(w, b, xs, ys, lr)</code> does one gradient-descent step: with p = sigmoid(w·x + b) for every example, the gradients are mean((p − y)·x) and mean(p − y); it returns the new <code>(w, b)</code>. <code>classify(w, b, x, threshold=0.5)</code> returns 1 if the probability is at least the threshold, else 0. Fill the blanks.`,
sig:"sigmoid(z) / log_loss(ys, ps) / step(w, b, xs, ys, lr) / classify(w, b, x, threshold=0.5)",
st:R`import math

def sigmoid(z):
    return 1 / (1 + math.exp(___))

def log_loss(ys, ps):
    total = sum(y * math.log(p) + (1 - y) * math.log(___) for y, p in zip(ys, ps))
    return round(___ / len(ys), 4)

def step(w, b, xs, ys, lr):
    ps = [sigmoid(w * x + b) for x in xs]
    n = len(xs)
    dw = sum((p - y) * x for p, y, x in zip(ps, ys, xs)) / n
    db = sum(p - y for p, y in zip(ps, ys)) / n
    return w ___ lr * dw, b - lr * db

def classify(w, b, x, threshold=0.5):
    return 1 if sigmoid(w * x + b) ___ threshold else 0`,
T:[["sigmoid(0)","0.5"],["round(sigmoid(3), 4)","0.9526"],["log_loss([1, 0], [0.9, 0.1])","0.1054"],["log_loss([1], [0.5])","0.6931"],["step(0.0, 0.0, [1, 2], [0, 1], 1.0)","(0.25, 0.0)"],["classify(1.0, -2.0, 2.0)","1"],["classify(1.0, -2.0, 2.0, threshold=0.6)","0"]],
h:["The sigmoid uses e to the minus z.","Log loss is the negative mean log-likelihood.","Step against the gradient; compare with ≥."],
hz:["Logistic regression passes a linear score through the sigmoid to get a probability, trains by minimising log loss (cross-entropy) with gradient descent, and turns probabilities into labels with a threshold.","The sigmoid is 1 / (1 + e^(−z)). The log of the probability of class 0 is ln(1 − p). The sum of log-likelihoods is negative, so the loss negates it. Gradient descent subtracts. A probability exactly at the threshold counts as positive.","Blanks, in order: <code>-z</code>, <code>1 - p</code>, <code>-total</code>, <code>-</code>, <code>&gt;=</code>."],
sol:R`import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def log_loss(ys, ps):
    total = sum(y * math.log(p) + (1 - y) * math.log(1 - p) for y, p in zip(ys, ps))
    return round(-total / len(ys), 4)

def step(w, b, xs, ys, lr):
    ps = [sigmoid(w * x + b) for x in xs]
    n = len(xs)
    dw = sum((p - y) * x for p, y, x in zip(ps, ys, xs)) / n
    db = sum(p - y for p, y in zip(ps, ys)) / n
    return w - lr * dw, b - lr * db

def classify(w, b, x, threshold=0.5):
    return 1 if sigmoid(w * x + b) >= threshold else 0`,
why:`The gradient of log loss with respect to the score is simply p − y, which is why logistic regression (and a neural network's final softmax layer) trains so cleanly. The threshold is a separate business decision, not part of the model.`,
w:["Fit a straight line to 0/1 labels with squared error.","Sigmoid for probabilities, log loss to train, gradient steps, then a threshold.",["exp(−z)","ln(1 − p) for class 0","negate the mean","w − lr·dw","≥ threshold"],"Forgetting the minus sign in the loss, so 'minimising' it drives probabilities the wrong way."]});

P({id:"ng9",tp:"ml",c:"ml.logreg",t:"Softmax regression for three classes",d:"H",pr:2,
p:`Multiclass logistic regression uses one weight vector per class and a softmax over the scores. Write <code>train(X, y, k, lr, epochs)</code>: X is a list of feature tuples, y a list of class indexes 0..k−1. Start every weight and bias at 0. Each epoch, for every example compute p = softmax(W·x + b); the gradient for class c is the mean over examples of (p_c − [y == c])·x for the weights and (p_c − [y == c]) for the bias; update all classes at once with <code>lr</code>. Return <code>(W, b)</code> unrounded. Write <code>predict(W, b, x)</code> returning the class with the highest score (ties: smallest index).`,
sig:"train(X, y, k, lr, epochs) / predict(W, b, x)",st:R`def train(X, y, k, lr, epochs):
    pass

def predict(W, b, x):
    pass`,
cons:["1 ≤ len(X) ≤ 1000","2 ≤ k ≤ 10","epochs ≤ 1000"],
setup:R`X = [(0, 0), (1, 0), (0, 1), (5, 5), (6, 5), (5, 6), (0, 6), (1, 6), (0, 7)]
Y = [0, 0, 0, 1, 1, 1, 2, 2, 2]
def acc(W, b):
    return sum(predict(W, b, x) == t for x, t in zip(X, Y)) / len(X)`,
T:[["predict([[0, 0], [0, 0]], [0, 0], (3, 4))","0"],["[round(v, 4) for v in train(X, Y, 3, 0.1, 1)[1]]","[0.0, 0.0, 0.0]"],["acc(*train(X, Y, 3, 0.1, 200))","1.0"],["[predict(*train(X, Y, 3, 0.1, 200), x) for x in [(1, 1), (6, 6), (1, 8)]]","[0, 1, 2]"]],
h:["Write a stable softmax first (subtract the max)."],
hz:["Softmax turns k scores into probabilities that sum to 1. With cross-entropy loss, the gradient of the loss with respect to class c's score is p_c − 1 for the true class and p_c for the others, exactly as in binary logistic regression.","Keep W as k lists of length d and b as k numbers. In each epoch, accumulate gradients over all examples: for each example compute the scores, the softmax probabilities, and add (p_c − target_c)·x_j to grad W[c][j]. Divide by n and update every weight. Prediction is an argmax over the scores.","Write <code>softmax(z)</code> with max-subtraction. Loop epochs → zero gradient arrays → for each (x, t): scores → probs → add <code>(p[c] - (c == t)) * x[j]</code> → after the loop subtract <code>lr * g / n</code>. <code>predict</code>: <code>max(range(k), key=lambda c: (score, -c))</code>."],
sol:R`import math

def softmax(z):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    s = sum(e)
    return [v / s for v in e]

def train(X, y, k, lr, epochs):
    d, n = len(X[0]), len(X)
    W = [[0.0] * d for _ in range(k)]
    b = [0.0] * k
    for _ in range(epochs):
        gW = [[0.0] * d for _ in range(k)]
        gb = [0.0] * k
        for x, t in zip(X, y):
            p = softmax([sum(w * v for w, v in zip(W[c], x)) + b[c] for c in range(k)])
            for c in range(k):
                err = p[c] - (1 if c == t else 0)
                gb[c] += err
                for j in range(d):
                    gW[c][j] += err * x[j]
        for c in range(k):
            b[c] -= lr * gb[c] / n
            for j in range(d):
                W[c][j] -= lr * gW[c][j] / n
    return W, b

def predict(W, b, x):
    scores = [sum(w * v for w, v in zip(row, x)) + bc for row, bc in zip(W, b)]
    return max(range(len(scores)), key=lambda c: (scores[c], -c))`,
why:`Softmax regression is exactly the last layer of every classifier network: a linear map to one score per class, softmax, cross-entropy. The p − y gradient is the same simple form as in the binary case.`,
w:["Train k separate yes/no models and hope their probabilities agree.","One weight vector per class, softmax over scores, gradient p_c − [y == c] for every class at once.",["stable softmax","accumulate gradients over all examples","divide by n, then update","argmax to predict"],"Updating the weights inside the example loop, which turns full-batch descent into a different algorithm and changes the numbers."]});

PX("ml8",{cons:["Inputs are finite floats","len(y_true) == len(p_pred) ≥ 1"],hz:[
"The sigmoid 1 / (1 + e^(−z)) maps any score to (0, 1). A prediction is the sigmoid of the weighted sum plus bias. Log loss is the mean negative log-probability of the true labels.",
"<code>predict_proba</code> is a dot product, plus b, through the sigmoid. For log loss, the term per example is −ln(p) if y = 1 and −ln(1 − p) if y = 0; clip p away from 0 and 1 first so <code>log(0)</code> never happens.",
"Write <code>sigmoid</code>; <code>predict_proba = sigmoid(sum(w*x) + b)</code>; in <code>log_loss</code> loop over pairs, clip p to [1e−15, 1 − 1e−15], add the negative log-likelihood, divide by n and round to 4."]});
PX("ml9",{cons:["1 ≤ len(xs) ≤ 1000","epochs ≤ 10⁴"],hz:[
"Logistic regression is trained by gradient descent on log loss. For one feature the gradients are dw = mean((p − y)·x) and db = mean(p − y), where p = sigmoid(w·x + b). Accuracy compares thresholded predictions with labels.",
"Each epoch, compute every p with the current w and b, then both gradients from those same p values, then update w and b together. For accuracy, predict 1 when p ≥ 0.5 and count matches.",
"Start <code>w = b = 0.0</code>; loop epochs: <code>ps</code> → dw, db → update; return the rounded pair. <code>accuracy</code>: build the 0/1 predictions and return the matched fraction rounded to 2."]});

// ---------- ml.metrics ----------
P({id:"xg7",tp:"ml",c:"ml.metrics",t:"Fix the confusion-matrix metrics",d:"E",pr:1,kind:"bug",
p:`<code>confusion(y_true, y_pred)</code> returns <code>(tp, fp, fn, tn)</code> for binary labels (1 = positive). <code>precision</code> is tp / (tp + fp), <code>recall</code> is tp / (tp + fn), and <code>f1</code> is their harmonic mean 2·P·R / (P + R); each returns 0.0 when its denominator is 0 and rounds to 3. The code has three bugs. Find and fix them.`,
sig:"confusion(y_true, y_pred) / precision(c) / recall(c) / f1(c)",
st:R`def confusion(y_true, y_pred):
    tp = fp = fn = tn = 0
    for t, p in zip(y_true, y_pred):
        if t == 1 and p == 1:
            tp += 1
        elif t == 1 and p == 0:
            fp += 1
        elif t == 0 and p == 1:
            fn += 1
        else:
            tn += 1
    return tp, fp, fn, tn

def precision(c):
    tp, fp, fn, tn = c
    return round(tp / (tp + fp), 3) if tp + fp else 0.0

def recall(c):
    tp, fp, fn, tn = c
    return round(tp / (tp + tn), 3) if tp + tn else 0.0

def f1(c):
    p, r = precision(c), recall(c)
    return round(2 * p * r / (p + r), 3) if p + r else 0.0`,
T:[["confusion([1, 1, 0, 0, 1], [1, 0, 1, 0, 1])","(2, 1, 1, 1)"],["confusion([0, 0, 0], [1, 1, 0])","(0, 2, 0, 1)"],["precision((2, 1, 1, 1))","0.667"],["recall((3, 0, 1, 5))","0.75"],["recall((0, 0, 0, 9))","0.0"],["f1((2, 1, 1, 1))","0.667"],["f1(confusion([1, 0, 1, 0], [1, 1, 1, 1]))","0.667"]],
h:["A false positive is a real negative predicted positive.","Recall's denominator is every real positive.","Two of the bugs are a swapped pair."],
hz:["Each prediction lands in one of four cells: true positive (said yes, was yes), false positive (said yes, was no), false negative (said no, was yes), true negative. Precision asks \"of my yeses, how many were right?\"; recall asks \"of the real yeses, how many did I find?\"","In <code>confusion</code> the false-positive and false-negative branches are swapped: t == 1, p == 0 is a miss (false negative). In <code>recall</code> the denominator uses true negatives, but real positives are tp + fn.","Swap the two increments (<code>fn += 1</code> for t = 1, p = 0 and <code>fp += 1</code> for t = 0, p = 1) and use <code>tp + fn</code> in <code>recall</code>."],
sol:R`def confusion(y_true, y_pred):
    tp = fp = fn = tn = 0
    for t, p in zip(y_true, y_pred):
        if t == 1 and p == 1:
            tp += 1
        elif t == 1 and p == 0:
            fn += 1
        elif t == 0 and p == 1:
            fp += 1
        else:
            tn += 1
    return tp, fp, fn, tn

def precision(c):
    tp, fp, fn, tn = c
    return round(tp / (tp + fp), 3) if tp + fp else 0.0

def recall(c):
    tp, fp, fn, tn = c
    return round(tp / (tp + fn), 3) if tp + fn else 0.0

def f1(c):
    p, r = precision(c), recall(c)
    return round(2 * p * r / (p + r), 3) if p + r else 0.0`,
why:`Mixing up false positives and false negatives is the classic interview slip, and it flips which metric you're optimising. Precision matters when alerts are expensive (spam filters); recall matters when misses are expensive (fraud, cancer screening).`,
w:["Use accuracy for everything.","Fill the four cells correctly, then precision = tp/(tp+fp), recall = tp/(tp+fn), F1 = harmonic mean.",["t=1, p=0 is a false negative","t=0, p=1 is a false positive","recall uses tp + fn"],"Testing only symmetric examples where fp and fn are equal, so the swap goes unnoticed."]});

P({id:"ng10",tp:"ml",c:"ml.metrics",t:"Average precision and the best F1 threshold",d:"H",pr:2,
p:`A model outputs scores; you pick the threshold. Write <code>average_precision(y_true, scores)</code>: sort examples by score, highest first (ties: original order); walking down the list, every time you meet a positive record the precision so far (positives seen / items seen); AP is the mean of those precisions, rounded to 3 (0.0 if there are no positives). Write <code>best_threshold(y_true, scores)</code>: try every distinct score t as a threshold (predict 1 when score ≥ t) and return <code>(t, f1)</code> with the highest F1 rounded to 3; on ties prefer the higher threshold (fewer alerts).`,
sig:"average_precision(y_true, scores) / best_threshold(y_true, scores)",st:R`def average_precision(y_true, scores):
    pass

def best_threshold(y_true, scores):
    pass`,
cons:["1 ≤ len(y_true) ≤ 10⁴","labels are 0 or 1","at least one positive for best_threshold"],
T:[["average_precision([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1])","0.833"],["average_precision([0, 1], [0.9, 0.1])","0.5"],["average_precision([1, 1, 0], [0.9, 0.8, 0.1])","1.0"],["average_precision([0, 0], [0.5, 0.4])","0.0"],["best_threshold([1, 0, 1, 0, 1], [0.9, 0.8, 0.7, 0.3, 0.2])","(0.2, 0.75)"],["best_threshold([1, 1, 0, 0], [0.9, 0.8, 0.4, 0.1])","(0.8, 1.0)"]],
h:["Sort indexes by (−score, index)."],
hz:["Average precision summarises the precision–recall curve: it averages precision at each point where a new positive is retrieved, so ranking positives early is rewarded. F1 at a threshold balances precision and recall; the threshold is a choice you make after training.","For AP, walk the sorted list keeping a count of items seen and positives seen; at each positive, add positives_seen / items_seen to a list. For the threshold, compute the confusion counts for each candidate score and the F1 from them; compare candidates by (F1, threshold) so ties go to the higher threshold.","AP: <code>order = sorted(range(n), key=lambda i: (-scores[i], i))</code> → accumulate → mean. Best threshold: for each <code>t</code> in the set of scores, tp/fp/fn → F1 → keep the max of <code>(round(f1, 3), t)</code>; return <code>(t, f1)</code>."],
sol:R`def average_precision(y_true, scores):
    order = sorted(range(len(scores)), key=lambda i: (-scores[i], i))
    hits, precs = 0, []
    for rank, i in enumerate(order, 1):
        if y_true[i] == 1:
            hits += 1
            precs.append(hits / rank)
    return round(sum(precs) / len(precs), 3) if precs else 0.0

def best_threshold(y_true, scores):
    best = None
    for t in sorted(set(scores)):
        pred = [1 if s >= t else 0 for s in scores]
        tp = sum(1 for y, p in zip(y_true, pred) if y == 1 and p == 1)
        fp = sum(1 for y, p in zip(y_true, pred) if y == 0 and p == 1)
        fn = sum(1 for y, p in zip(y_true, pred) if y == 1 and p == 0)
        f1 = 2 * tp / (2 * tp + fp + fn) if tp else 0.0
        key = (round(f1, 3), t)
        if best is None or key > best:
            best = key
    return best[1], best[0]`,
why:`For rare positives (fraud, disease) PR-AUC/average precision is more informative than ROC-AUC, and choosing the operating threshold on validation data is a standard last step before deployment.`,
w:["Leave the threshold at 0.5.","Rank by score for AP; scan every distinct score as a threshold and keep the best F1.",["sort by (−score, index)","precision at each positive, then mean","F1 = 2tp / (2tp + fp + fn)","ties → higher threshold"],"Averaging precision over every rank instead of only the ranks where a positive appears."]});

PX("ml10",{cons:["1 ≤ len(y_true) ≤ 10⁵","labels are 0 or 1"],hz:[
"The confusion matrix counts true positives, false positives, false negatives and true negatives. Precision = tp / (tp + fp); recall = tp / (tp + fn); F1 is their harmonic mean; accuracy = (tp + tn) / n.",
"Pair each true label with its prediction and count the four combinations. Each ratio can have a zero denominator (no predicted positives, or no real positives), so use a small helper that returns 0.0 in that case. F1 uses the unrounded precision and recall.",
"Count tp, fp, fn, tn with four generator sums over <code>zip(y_true, y_pred)</code>; <code>div(a, b)</code> returns a / b or 0.0; compute precision, recall, F1 = <code>div(2pr, p + r)</code>, accuracy; return the dict with ratios rounded to 3."]});
PX("ml11",{cons:["At least one positive and one negative","len ≤ 2000 (the pairwise loop is O(P·N))"],hz:[
"ROC-AUC equals the probability that a randomly chosen positive gets a higher score than a randomly chosen negative. Ties count as half a win.",
"Split the scores into positives and negatives. Compare every positive score with every negative score: 1 if higher, 0.5 if equal, 0 if lower. The AUC is the total divided by the number of pairs.",
"<code>pos</code> and <code>neg</code> lists → <code>wins = sum(1 if p &gt; n else 0.5 if p == n else 0 for p in pos for n in neg)</code> → <code>round(wins / (len(pos) * len(neg)), 3)</code>."]});

// ---------- ml.overfit ----------
P({id:"xg8",tp:"ml",c:"ml.overfit",t:"Regularisation and early stopping (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three tools against overfitting. <code>ridge_loss(mse, weights, lam)</code> adds the L2 penalty λ·Σw² to a data loss, rounded to 3. <code>diagnose(train_err, val_err, target)</code> returns <code>"underfit"</code> if the training error is above the target, otherwise <code>"overfit"</code> if the validation error exceeds the training error by more than the target, otherwise <code>"good"</code>. <code>early_stop(val_losses, patience)</code> walks the validation loss per epoch and stops after <code>patience</code> epochs in a row without a new best; it returns the index of the best epoch seen. Fill the blanks.`,
sig:"ridge_loss(mse, weights, lam) / diagnose(train_err, val_err, target) / early_stop(val_losses, patience)",
st:R`def ridge_loss(mse, weights, lam):
    return round(mse + lam * sum(w ___ 2 for w in weights), 3)

def diagnose(train_err, val_err, target):
    if train_err > ___:
        return "underfit"
    if val_err - ___ > target:
        return "overfit"
    return "good"

def early_stop(val_losses, patience):
    best, best_i, waited = float("inf"), 0, 0
    for i, loss in enumerate(val_losses):
        if loss < best:
            best, best_i, waited = loss, i, ___
        else:
            waited += 1
            if waited ___ patience:
                break
    return best_i`,
T:[["ridge_loss(1.0, [1, -2], 0.1)","1.5"],["ridge_loss(2.0, [3], 0)","2.0"],["diagnose(0.30, 0.31, 0.05)","'underfit'"],["diagnose(0.01, 0.20, 0.05)","'overfit'"],["diagnose(0.03, 0.05, 0.05)","'good'"],["early_stop([5, 4, 3, 3.5, 3.2, 3.1, 2.0], 3)","2"],["early_stop([5, 4, 3, 3.5, 2.5, 2.8], 3)","4"]],
h:["Square each weight.","Compare the gap between validation and training error.","Reset the counter when a new best appears; stop when it reaches patience."],
hz:["Regularisation adds a cost for large weights. High training error means the model can't even fit the data (bias); a large gap between validation and training error means it fits noise (variance). Early stopping keeps the epoch with the best validation loss.","The penalty sums the squared weights. The underfit test compares training error with the target; the overfit test looks at the gap <code>val_err − train_err</code>. In <code>early_stop</code>, a new best resets the waiting counter to 0, and the loop breaks once the counter equals patience.","Blanks, in order: <code>**</code>, <code>target</code>, <code>train_err</code>, <code>0</code>, <code>&gt;=</code>."],
sol:R`def ridge_loss(mse, weights, lam):
    return round(mse + lam * sum(w ** 2 for w in weights), 3)

def diagnose(train_err, val_err, target):
    if train_err > target:
        return "underfit"
    if val_err - train_err > target:
        return "overfit"
    return "good"

def early_stop(val_losses, patience):
    best, best_i, waited = float("inf"), 0, 0
    for i, loss in enumerate(val_losses):
        if loss < best:
            best, best_i, waited = loss, i, 0
        else:
            waited += 1
            if waited >= patience:
                break
    return best_i`,
why:`Reading training and validation error together is how you decide between "bigger model" and "more data or regularisation". Early stopping is the cheapest regulariser there is: it never lets training run past the point where validation stops improving. In the first test it stops at epoch 5 and never sees the 2.0 at epoch 6, which is the price of patience 3.`,
w:["Train for a fixed number of epochs and keep the last model.","Penalise large weights, diagnose from the train/validation pair, keep the best validation epoch.",["w ** 2","train_err > target → underfit","val − train > target → overfit","reset waited to 0","stop when waited ≥ patience"],"Never resetting the patience counter, so training stops too early after any bump."]});

P({id:"ng11",tp:"ml",c:"ml.overfit",t:"The memoriser vs the line",d:"M",pr:1,
p:`Overfitting in one picture. A <b>memoriser</b> predicts each x with the y of the nearest training x (ties: the smaller x), so it reproduces the training set perfectly. A <b>line</b> is the least-squares fit. Write <code>compare(train, val)</code> where both are lists of <code>(x, y)</code>, returning a dict <code>{"memo": (train_mse, val_mse), "line": (train_mse, val_mse)}</code> with every number rounded to 3.`,
sig:"compare(train, val)",st:R`def compare(train, val):
    pass`,
cons:["2 ≤ len(train) ≤ 1000","the training xs are not all equal","1 ≤ len(val) ≤ 1000"],
setup:R`TRAIN = [(0, 0.2), (1, 1.9), (2, 2.1), (3, 3.8), (4, 4.0), (5, 5.3)]
VAL = [(0.5, 0.6), (1.5, 1.4), (2.5, 2.6), (3.5, 3.5), (4.5, 4.4)]`,
T:[["compare(TRAIN, VAL)","{'memo': (0.0, 0.182), 'line': (0.113, 0.153)}"],["compare(TRAIN, VAL)['memo'][0]","0.0"],["compare([(0, 0), (2, 2)], [(1, 1)])","{'memo': (0.0, 1.0), 'line': (0.0, 0.0)}"]],
h:["Write predict functions for both models, then one mse helper."],
hz:["A model that memorises the training data has zero training error but can do badly on new points; a simpler model has some training error but generalises. Mean squared error is the average of squared misses.","The memoriser's prediction for x is the y of the training point minimising (|x − x_i|, x_i). The line comes from the closed-form slope and intercept. Write one <code>mse(model, data)</code> helper and call it four times.","<code>memo(x) = min(train, key=lambda p: (abs(p[0] - x), p[0]))[1]</code>; fit slope and intercept; <code>mse = mean((y - f(x))**2)</code>; return the dict of rounded pairs."],
sol:R`def compare(train, val):
    def memo(x):
        return min(train, key=lambda p: (abs(p[0] - x), p[0]))[1]
    xs, ys = [x for x, _ in train], [y for _, y in train]
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    slope = sum((x - mx) * (y - my) for x, y in train) / sum((x - mx) ** 2 for x in xs)
    b = my - slope * mx
    def line(x):
        return slope * x + b
    def mse(f, data):
        return round(sum((y - f(x)) ** 2 for x, y in data) / len(data), 3)
    return {"memo": (mse(memo, train), mse(memo, val)), "line": (mse(line, train), mse(line, val))}`,
why:`The memoriser has zero training error and the worst validation error: it learned the noise. That gap between training and validation error is the definition of overfitting, and it's why you never judge a model on its training score.`,
w:["Pick the model with the lowest training error.","Score both models on both sets and compare the validation column.",["memo = nearest training point's y","line = closed-form fit","same mse helper for all four numbers"],"Choosing the memoriser because its training MSE is 0."]});

P({id:"ng12",tp:"ml",c:"ml.overfit",t:"Choose λ by k-fold cross-validation",d:"H",pr:2,
p:`Pick the regularisation strength with cross-validation. Split the indexes 0..n−1 into k contiguous folds (the first n mod k folds get one extra item). For each candidate λ, for each fold: fit one-feature ridge regression on the other folds (slope = Sxy / (Sxx + λ), intercept = ȳ − slope·x̄) and compute the MSE on the held-out fold; average over folds. Write <code>cv_ridge(xs, ys, lams, k)</code> returning <code>(best_lam, scores)</code> where scores maps each λ to its mean MSE rounded to 3 and best_lam has the lowest score (ties: the larger λ, the simpler model).`,
sig:"cv_ridge(xs, ys, lams, k)",st:R`def cv_ridge(xs, ys, lams, k):
    pass`,
cons:["2 ≤ k ≤ len(xs) ≤ 1000","every training part has at least two distinct xs"],
setup:R`XS = [1, 2, 3, 4, 5, 6, 7, 8]
YS = [1.2, 1.9, 3.4, 3.8, 5.6, 5.9, 7.3, 7.7]
NOISY = [2.0, 0.5, 3.0, 1.0, 2.5, 1.5, 2.0, 1.8]`,
T:[["cv_ridge(XS, YS, [0, 10, 100], 4)","(0, {0: 0.129, 10: 1.286, 100: 6.369})"],["cv_ridge(XS, NOISY, [0, 10, 100], 4)","(100, {0: 0.858, 10: 0.766, 100: 0.66})"],["cv_ridge([1, 2, 3, 4], [2, 4, 6, 8], [0, 1], 2)[0]","0"]],
h:["Write fold boundaries, a ridge fit, and an mse helper separately."],
hz:["Cross-validation estimates generalisation by rotating which fold is held out, so every point is used for validation exactly once. Regularisation strength is a hyperparameter: you choose it by validation error, never by training error.","For fold i, the validation indexes are a contiguous block; training is everything else. Fit ridge on the training pairs (means, Sxy, Sxx + λ), predict the block, and record its MSE. A λ's score is the mean over the k folds. Compare candidates by (score, −λ).","Build fold blocks as in k-fold (sizes n//k plus one for the first n%k). For each λ: <code>mean(mse(fit(train_part, λ), val_part) for each fold)</code>. Return <code>min(lams, key=lambda l: (scores[l], -l))</code> and the rounded dict."],
sol:R`def cv_ridge(xs, ys, lams, k):
    n = len(xs)
    folds, start = [], 0
    for i in range(k):
        size = n // k + (1 if i < n % k else 0)
        folds.append(range(start, start + size))
        start += size
    def fit(idx, lam):
        mx = sum(xs[i] for i in idx) / len(idx)
        my = sum(ys[i] for i in idx) / len(idx)
        sxy = sum((xs[i] - mx) * (ys[i] - my) for i in idx)
        sxx = sum((xs[i] - mx) ** 2 for i in idx)
        s = sxy / (sxx + lam)
        return s, my - s * mx
    scores = {}
    for lam in lams:
        errs = []
        for f in folds:
            train = [i for i in range(n) if i not in f]
            s, b = fit(train, lam)
            errs.append(sum((ys[i] - (s * xs[i] + b)) ** 2 for i in f) / len(f))
        scores[lam] = round(sum(errs) / len(errs), 3)
    best = min(lams, key=lambda l: (scores[l], -l))
    return best, scores`,
why:`When the data really is linear, the unregularised fit wins; when it's mostly noise, heavy shrinkage wins. Cross-validation finds that out from the data instead of guessing, which is how every hyperparameter should be chosen.`,
w:["Choose the λ with the lowest training error (always λ = 0).","Rotate the held-out fold, fit on the rest, average validation MSE per λ, pick the lowest.",["contiguous folds","fit ridge on the other folds","mean MSE per λ","ties → larger λ"],"Fitting the model once on all the data and then 'validating' on each fold, which leaks every validation point into training."]});

PX("ml12",{cons:["1 ≤ k ≤ n ≤ 10⁵"],hz:[
"k-fold cross-validation splits the data into k parts; each part is the validation set once while the others train. When n isn't divisible by k, the first n mod k folds get one extra item.",
"Walk a <code>start</code> pointer through 0..n−1. Fold i has size n // k plus 1 if i &lt; n % k; its validation indexes are <code>range(start, start + size)</code> and the training indexes are everything outside that block.",
"Loop i in range(k): compute size, build <code>val</code>, build <code>train</code> from indexes before start or at/after start + size, append the pair, advance start by size."]});
PX("ml13",{cons:["Errors are non-negative floats"],hz:[
"High bias (underfitting) shows as high error even on training data; high variance (overfitting) shows as a large gap between validation and training error.",
"Check bias first: if training error is far above what's achievable (more than 1.5 × target), the model is too simple. Only if it fits training data well does the validation gap matter: validation error above 1.5 × training error means variance. Map each diagnosis to its standard fix.",
"<code>diagnose</code>: two <code>if</code> checks in that order, else \"good\". <code>advice</code>: a dict from diagnosis to the fix string, indexed by the argument."]});

// ---------- ml.trees ----------
P({id:"xg9",tp:"ml",c:"ml.trees",t:"Fix the tree-split helpers",d:"E",pr:1,kind:"bug",
p:`Helpers for growing a decision tree. <code>gini(labels)</code> is 1 − Σ p² over the label proportions (0.0 for an empty list). <code>split(rows, f, t)</code> sends rows whose feature <code>f</code> is ≤ t to the left list and the others to the right; rows are <code>(features, label)</code>. <code>weighted_gini(left, right)</code> is the size-weighted average of the two children's Gini, rounded to 3. <code>leaf(rows)</code> returns the majority label (ties: smallest). The code has three bugs. Find and fix them.`,
sig:"gini(labels) / split(rows, f, t) / weighted_gini(left, right) / leaf(rows)",
st:R`from collections import Counter

def gini(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    return 1 - sum(c / n for c in Counter(labels).values()) ** 2

def split(rows, f, t):
    left = [r for r in rows if r[0][f] < t]
    right = [r for r in rows if r[0][f] > t]
    return left, right

def weighted_gini(left, right):
    n = len(left) + len(right)
    g = len(left) * gini([y for _, y in left]) + len(right) * gini([y for _, y in right])
    return round(g / n, 3)

def leaf(rows):
    counts = Counter(y for _, y in rows)
    return max(counts, key=lambda y: counts[y])`,
setup:R`ROWS = [((1, 5), "a"), ((2, 4), "a"), ((3, 3), "b"), ((4, 2), "b"), ((2, 1), "b")]`,
T:[["round(gini(['a', 'a', 'b', 'b']), 3)","0.5"],["gini(['a', 'a', 'a'])","0.0"],["split(ROWS, 0, 2)","([((1, 5), 'a'), ((2, 4), 'a'), ((2, 1), 'b')], [((3, 3), 'b'), ((4, 2), 'b')])"],["weighted_gini(*split(ROWS, 1, 3.5))","0.0"],["weighted_gini(*split(ROWS, 0, 2))","0.267"],["leaf([((0,), 'b'), ((0,), 'a')])","'a'"],["leaf(ROWS)","'b'"]],
h:["Square each proportion, then sum.","Rows equal to the threshold must go somewhere.","On a tie, the smallest label should win."],
hz:["Gini impurity is 1 − Σ p_k²: 0 for a pure node, 0.5 for a 50/50 binary node. A split must put every row on exactly one side. A leaf predicts the most common label.","<code>gini</code> squares the sum of proportions (which is always 1) instead of summing the squares. <code>split</code> uses &lt; and &gt;, so rows exactly at t vanish. <code>leaf</code>'s <code>max</code> over a Counter returns whichever tied label was seen first, not the smallest.","Use <code>sum((c / n) ** 2 ...)</code>, change the left test to <code>&lt;= t</code>, and take <code>max(sorted(counts), key=...)</code> so ties go to the smallest label."],
sol:R`from collections import Counter

def gini(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    return 1 - sum((c / n) ** 2 for c in Counter(labels).values())

def split(rows, f, t):
    left = [r for r in rows if r[0][f] <= t]
    right = [r for r in rows if r[0][f] > t]
    return left, right

def weighted_gini(left, right):
    n = len(left) + len(right)
    g = len(left) * gini([y for _, y in left]) + len(right) * gini([y for _, y in right])
    return round(g / n, 3)

def leaf(rows):
    counts = Counter(y for _, y in rows)
    return max(sorted(counts), key=lambda y: counts[y])`,
why:`A tree is built by repeating exactly these steps: try splits, measure the weighted impurity of the children, keep the best, and stop at a leaf that predicts the majority. Losing rows at the threshold is a real bug that silently shrinks the data.`,
w:["Square the total once.","Sum squared proportions; every row goes left (≤ t) or right; ties in the vote go to the smallest label.",["sum of (c/n)²","left uses <=","max over sorted labels"],"Testing gini only on pure nodes, where both formulas give 0."]});

P({id:"ng13",tp:"ml",c:"ml.trees",t:"Grow a decision tree and predict",d:"H",pr:2,
p:`Build a classification tree recursively. Rows are <code>(features, label)</code> with numeric features. <code>build(rows, max_depth)</code>: if the node is pure, depth has reached <code>max_depth</code>, or no split reduces the Gini impurity, return a leaf (majority label, ties: smallest). Otherwise try every feature f and every threshold halfway between consecutive distinct sorted values of that feature; pick the split with the lowest weighted Gini (ties: smaller f, then smaller threshold), and return a node <code>(f, t, left_subtree, right_subtree)</code> where left gets x[f] ≤ t. A leaf is just the label. Write <code>predict(tree, x)</code> too.`,
sig:"build(rows, max_depth) / predict(tree, x)",st:R`def build(rows, max_depth):
    pass

def predict(tree, x):
    pass`,
cons:["1 ≤ len(rows) ≤ 300","1 ≤ number of features ≤ 5","0 ≤ max_depth ≤ 10"],
setup:R`ROWS = [((1, 1), "no"), ((2, 1), "no"), ((1, 3), "no"), ((5, 1), "yes"), ((6, 2), "yes"), ((5, 5), "yes"), ((2, 5), "yes"), ((1, 6), "yes")]`,
T:[["build(ROWS, 0)","'yes'"],["build(ROWS, 1)","(0, 3.5, 'no', 'yes')"],["build(ROWS, 3)","(0, 3.5, (1, 4.0, 'no', 'yes'), 'yes')"],["[predict(build(ROWS, 3), x) for x in [(0, 0), (7, 0), (0, 9), (3, 2)]]","['no', 'yes', 'yes', 'no']"],["build([((1,), 'a'), ((1,), 'b')], 5)","'a'"]],
h:["A best_split helper returning (score, f, t) or None keeps build short."],
hz:["A decision tree is built top-down by greedy splitting: at each node choose the feature and threshold that make the children purest (lowest size-weighted Gini), then recurse on each side. Stopping rules (purity, depth, no improvement) keep it from growing forever.","Write <code>gini</code>, a <code>best_split(rows)</code> that scans features and midpoints and returns the lowest (weighted_gini, f, t), and a <code>leaf</code>. In <code>build</code>, return a leaf if the node is pure, depth is used up, there is no split, or the best split's impurity isn't lower than the node's own. Otherwise partition the rows and recurse with max_depth − 1.","<code>build</code>: stop checks → <code>best_split</code> → compare with <code>gini(node)</code> → <code>(f, t, build(left, d-1), build(right, d-1))</code>. <code>predict</code>: while the tree is a tuple, go left if <code>x[f] &lt;= t</code> else right; return the leaf label."],
sol:R`from collections import Counter

def gini(labels):
    n = len(labels)
    return 1 - sum((c / n) ** 2 for c in Counter(labels).values())

def leaf(rows):
    counts = Counter(y for _, y in rows)
    return max(sorted(counts), key=lambda y: counts[y])

def best_split(rows):
    best = None
    for f in range(len(rows[0][0])):
        vals = sorted({x[f] for x, _ in rows})
        for a, b in zip(vals, vals[1:]):
            t = (a + b) / 2
            left = [y for x, y in rows if x[f] <= t]
            right = [y for x, y in rows if x[f] > t]
            g = (len(left) * gini(left) + len(right) * gini(right)) / len(rows)
            if best is None or g < best[0] - 1e-12:
                best = (g, f, t)
    return best

def build(rows, max_depth):
    labels = [y for _, y in rows]
    if len(set(labels)) == 1 or max_depth == 0:
        return leaf(rows)
    best = best_split(rows)
    if best is None or best[0] >= gini(labels) - 1e-12:
        return leaf(rows)
    _, f, t = best
    left = [r for r in rows if r[0][f] <= t]
    right = [r for r in rows if r[0][f] > t]
    return (f, t, build(left, max_depth - 1), build(right, max_depth - 1))

def predict(tree, x):
    while isinstance(tree, tuple):
        f, t, left, right = tree
        tree = left if x[f] <= t else right
    return tree`,
why:`This greedy recursive split is what scikit-learn's DecisionTreeClassifier does (with more stopping options). Limiting the depth is the main defence against a tree memorising its training set, and random forests average many such trees grown on resampled data.`,
w:["Search all possible trees for the best one.","Greedy: best split at each node, recurse, stop on purity, depth or no gain.",["best_split over features × midpoints","stop if pure, depth 0, or no improvement","node = (f, t, left, right)","predict walks until a leaf"],"Forgetting the 'no improvement' stop, so identical feature values with different labels recurse forever (here there's simply no split to make)."]});

PX("ml14",{cons:["1 ≤ len(xs) ≤ 10⁴"],hz:[
"Gini impurity is 1 − Σ p² over class proportions. A split sends x ≤ t left and x &gt; t right; its quality is the size-weighted average of the two sides' impurity. Candidate thresholds sit halfway between consecutive distinct sorted values.",
"Sort the distinct x values and form midpoints. For each, partition the labels, compute the weighted Gini, and keep the lowest; use a strict comparison (with a tiny tolerance) so the earliest threshold wins ties. If there's only one distinct value, no split exists.",
"<code>vals = sorted(set(xs))</code>; for each consecutive pair compute <code>t</code>, the left/right labels and the weighted Gini; track <code>best</code>; return <code>(round(t, 3), round(g, 3))</code> or <code>None</code>."]});
PX("ml15",{cons:["Groups partition the labels","len(labels) ≤ 10⁵"],hz:[
"Entropy is −Σ p·log₂ p over class proportions: 0 when pure, 1 for a 50/50 binary split. Information gain is the parent's entropy minus the size-weighted entropy of the child groups.",
"Write one unrounded helper for entropy using <code>Counter</code>. The child term weights each group's entropy by len(group) / len(labels). Round only the final answers (adding 0.0 turns −0.0 into 0.0).",
"<code>_h(labels) = -sum(c/n * log2(c/n))</code>; <code>entropy</code> rounds it; <code>info_gain = _h(labels) - sum(len(g)/n * _h(g))</code>, rounded to 3."]});

// ---------- ml.boosting ----------
P({id:"xg10",tp:"ml",c:"ml.boosting",t:"One boosting round by hand (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Gradient boosting for squared error, one piece at a time. <code>residuals(ys, preds)</code> returns y − prediction for each example. <code>fit_stump(xs, rs, t)</code> fits a one-split tree at threshold t: it returns <code>(t, left, right)</code> where left is the mean residual of the points with x ≤ t and right the mean of the others. <code>stump_out(stump, x)</code> returns left or right. <code>boost_round(xs, ys, preds, t, lr)</code> fits a stump to the current residuals and returns the new predictions, each moved by <code>lr ×</code> the stump's output (rounded to 3). Fill the blanks.`,
sig:"residuals(ys, preds) / fit_stump(xs, rs, t) / stump_out(stump, x) / boost_round(xs, ys, preds, t, lr)",
st:R`def residuals(ys, preds):
    return [y ___ p for y, p in zip(ys, preds)]

def fit_stump(xs, rs, t):
    left = [r for x, r in zip(xs, rs) if x <= t]
    right = [r for x, r in zip(xs, rs) if x > t]
    return t, sum(left) / len(left), sum(right) / ___

def stump_out(stump, x):
    t, left, right = stump
    return left if x ___ t else right

def boost_round(xs, ys, preds, t, lr):
    stump = fit_stump(xs, residuals(ys, ___), t)
    return [round(p + ___ * stump_out(stump, x), 3) for p, x in zip(preds, xs)]`,
T:[["residuals([3, 5], [4, 4])","[-1, 1]"],["fit_stump([1, 2, 3, 4], [-2, -2, 1, 3], 2.5)","(2.5, -2.0, 2.0)"],["stump_out((2.5, -2.0, 2.0), 2.5)","-2.0"],["boost_round([1, 2, 3, 4], [1, 1, 5, 7], [3.5] * 4, 2.5, 1.0)","[1.0, 1.0, 6.0, 6.0]"],["boost_round([1, 2, 3, 4], [1, 1, 5, 7], [3.5] * 4, 2.5, 0.1)","[3.25, 3.25, 3.75, 3.75]"],["boost_round([1, 2], [2, 2], [2, 2], 1.5, 0.5)","[2.0, 2.0]"]],
h:["A residual is what's still missing.","The right mean divides by its own count.","Pass the current predictions; shrink the step by the learning rate."],
hz:["Boosting adds models one at a time, each trained on what the ensemble still gets wrong. For squared error the 'what's wrong' is the residual y − ŷ, which is also the negative gradient of the loss. A learning rate shrinks each new tree's contribution.","Residuals subtract the prediction from the target. The right leaf is the average of the right residuals. The stump sends x ≤ t left. A round fits the stump to the residuals of the current predictions and adds lr times its output.","Blanks, in order: <code>-</code>, <code>len(right)</code>, <code>&lt;=</code>, <code>preds</code>, <code>lr</code>."],
sol:R`def residuals(ys, preds):
    return [y - p for y, p in zip(ys, preds)]

def fit_stump(xs, rs, t):
    left = [r for x, r in zip(xs, rs) if x <= t]
    right = [r for x, r in zip(xs, rs) if x > t]
    return t, sum(left) / len(left), sum(right) / len(right)

def stump_out(stump, x):
    t, left, right = stump
    return left if x <= t else right

def boost_round(xs, ys, preds, t, lr):
    stump = fit_stump(xs, residuals(ys, preds), t)
    return [round(p + lr * stump_out(stump, x), 3) for p, x in zip(preds, xs)]`,
why:`With lr = 1 one stump fixes as much as it can at once; with lr = 0.1 it only moves a tenth of the way, so many more trees are needed but the ensemble generalises better. That's the trade-off behind XGBoost's <code>eta</code> and early stopping.`,
w:["Fit each new tree to the original targets.","Fit each new tree to the residuals of the current ensemble and add a shrunken copy.",["residual = y − pred","leaf value = mean residual","x ≤ t goes left","pred += lr × stump(x)"],"Fitting the stump to ys instead of residuals, so every round repeats the first tree."]});

P({id:"ng14",tp:"ml",c:"ml.boosting",t:"Pseudo-residuals for different losses",d:"E",pr:1,
p:`Gradient boosting works for any differentiable loss: each new tree fits the <b>negative gradient</b> of the loss with respect to the current raw scores (the pseudo-residuals). Write <code>pseudo_residuals(ys, scores, loss)</code> rounded to 3: for <code>"squared"</code> (loss ½(y − f)²) it is y − f; for <code>"log"</code> (binary log loss on raw scores f, with y in {0, 1}) it is y − sigmoid(f); for <code>"absolute"</code> (|y − f|) it is the sign of y − f (1, −1, or 0).`,
sig:"pseudo_residuals(ys, scores, loss)",st:R`def pseudo_residuals(ys, scores, loss):
    pass`,
cons:["len(ys) == len(scores) ≤ 10⁵","loss is 'squared', 'log' or 'absolute'"],
T:[["pseudo_residuals([3, 5], [4, 4], 'squared')","[-1, 1]"],["pseudo_residuals([1, 0], [0, 0], 'log')","[0.5, -0.5]"],["pseudo_residuals([1, 0, 1], [2.0, -1.0, -3.0], 'log')","[0.119, -0.269, 0.953]"],["pseudo_residuals([3, 5, 4], [4, 4, 4], 'absolute')","[-1, 1, 0]"]],
h:["Differentiate each loss with respect to f and negate."],
hz:["Gradient boosting is gradient descent in function space: the next tree approximates the negative gradient of the loss at the current predictions. For squared error that's the ordinary residual; other losses give other targets.","−∂/∂f of ½(y − f)² is y − f. For log loss with p = sigmoid(f), −∂/∂f is y − p. For absolute error it is the sign of the residual, which is why it's robust to outliers (every error pulls with the same strength).","Compute the per-example value with a branch on <code>loss</code>: <code>y - f</code>, <code>y - 1/(1+exp(-f))</code>, or <code>(y &gt; f) - (y &lt; f)</code>; round to 3."],
sol:R`import math

def pseudo_residuals(ys, scores, loss):
    out = []
    for y, f in zip(ys, scores):
        if loss == "squared":
            g = y - f
        elif loss == "log":
            g = y - 1 / (1 + math.exp(-f))
        else:
            g = (y > f) - (y < f)
        out.append(round(g, 3) + 0)
    return out`,
why:`This is the "gradient" in gradient boosting. XGBoost and LightGBM take a custom loss as just its gradient (and second derivative), which is why the same library does regression, classification and ranking.`,
w:["Always fit trees to y − f, whatever the loss.","Fit each tree to the negative gradient of the chosen loss.",["squared → y − f","log → y − sigmoid(f)","absolute → sign(y − f)"],"Using y − f for log loss, which mixes probabilities with raw scores."]});

PX("ml16",{cons:["2 ≤ len(xs) ≤ 200","xs are not all equal","rounds ≤ 200"],hz:[
"Gradient boosting for squared error starts from the mean and repeatedly adds a small tree fitted to the residuals. A stump is a one-split tree: each side predicts the mean residual of its points; the best stump has the lowest squared error on the residuals.",
"Write <code>best_stump(xs, residuals)</code> that tries each midpoint between sorted distinct xs and returns the threshold and two leaf values with the lowest squared error (earliest on ties). Each round: residuals from current predictions → best stump → every prediction moves by lr × the stump's output for its x.",
"<code>pred = [mean(ys)] * n</code>; repeat <code>rounds</code> times: <code>rs = [y - p]</code>, <code>t, lv, rv = best_stump(xs, rs)</code>, <code>pred = [p + lr * (lv if x &lt;= t else rv)]</code>; return predictions rounded to 2."]});
PX("za4",{cons:["0 < weighted error < 1","labels and predictions are ±1"],hz:[
"AdaBoost reweights examples after each weak learner: the learner's weight α = ½·ln((1 − ε)/ε) grows as its weighted error ε shrinks, and misclassified examples get heavier so the next learner focuses on them.",
"ε is the total weight on wrong predictions. Multiply each weight by e^(−α·y·pred): y·pred is +1 when right (weight shrinks) and −1 when wrong (weight grows). Then normalise so the weights sum to 1.",
"<code>eps = sum(w for wrong ones)</code>; <code>alpha = 0.5 * log((1 - eps) / eps)</code>; <code>new = [w * exp(-alpha * y * p)]</code>; divide by <code>sum(new)</code>; round α and the weights to 4."]});
}
{
// ---------- ml.kmeans ----------
P({id:"xg11",tp:"ml",c:"ml.kmeans",t:"Fix one k-means iteration",d:"E",pr:1,kind:"bug",
p:`The two steps of k-means, plus its objective. Points and centroids are tuples of numbers. <code>assign(points, cents)</code> returns, for each point, the index of the nearest centroid by squared Euclidean distance (ties: lowest index). <code>update(points, labels, cents)</code> returns the new centroids: the mean of each cluster's points, rounded to 3 (an empty cluster keeps its old centroid). <code>inertia(points, labels, cents)</code> is the sum of squared distances from each point to its own centroid, rounded to 3. The code has three bugs. Find and fix them.`,
sig:"assign(points, cents) / update(points, labels, cents) / inertia(points, labels, cents)",
st:R`def d2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))

def assign(points, cents):
    return [max(range(len(cents)), key=lambda k: d2(p, cents[k])) for p in points]

def update(points, labels, cents):
    new = []
    for k in range(len(cents)):
        members = [p for p, l in zip(points, labels) if l == k]
        if not members:
            new.append(cents[k])
            continue
        new.append(tuple(round(sum(c) / len(points), 3) for c in zip(*members)))
    return new

def inertia(points, labels, cents):
    return round(sum(d2(p, cents[0]) for p, l in zip(points, labels)), 3)`,
setup:R`PTS = [(1, 1), (1, 2), (8, 8), (9, 8)]`,
T:[["assign(PTS, [(0, 0), (10, 10)])","[0, 0, 1, 1]"],["assign([(5, 5)], [(4, 5), (6, 5)])","[0]"],["update(PTS, [0, 0, 1, 1], [(0, 0), (10, 10)])","[(1.0, 1.5), (8.5, 8.0)]"],["update(PTS, [0, 0, 0, 0], [(0, 0), (10, 10)])","[(4.75, 4.75), (10, 10)]"],["inertia(PTS, [0, 0, 1, 1], [(1.0, 1.5), (8.5, 8.0)])","1.0"],["inertia(PTS, [0, 0, 1, 1], [(0, 0), (10, 10)])","20"]],
h:["Nearest means smallest distance.","Average over the cluster's members, not over all points.","Each point is measured against its own centroid."],
hz:["k-means alternates two steps: assign every point to its nearest centroid, then move every centroid to the mean of its points. Inertia (the within-cluster sum of squares) is the quantity both steps reduce.","<code>assign</code> picks the farthest centroid because it uses <code>max</code>. <code>update</code> divides each coordinate sum by the total number of points instead of the cluster's size. <code>inertia</code> always measures against centroid 0 instead of the point's own label.","Use <code>min</code> in <code>assign</code>, divide by <code>len(members)</code> in <code>update</code>, and use <code>cents[l]</code> in <code>inertia</code>."],
sol:R`def d2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))

def assign(points, cents):
    return [min(range(len(cents)), key=lambda k: d2(p, cents[k])) for p in points]

def update(points, labels, cents):
    new = []
    for k in range(len(cents)):
        members = [p for p, l in zip(points, labels) if l == k]
        if not members:
            new.append(cents[k])
            continue
        new.append(tuple(round(sum(c) / len(members), 3) for c in zip(*members)))
    return new

def inertia(points, labels, cents):
    return round(sum(d2(p, cents[l]) for p, l in zip(points, labels)), 3)`,
why:`Assign-then-update can never increase inertia, which is why k-means always converges (to a local optimum). Handling empty clusters is a real detail: libraries re-seed them, and here we simply keep the old centroid.`,
w:["Move each centroid toward all the points.","Nearest centroid for each point, then each centroid to its members' mean; inertia sums each point's distance to its own centroid.",["min distance, lowest index on ties","divide by len(members)","cents[l], not cents[0]"],"Dividing by the number of all points, which drags every centroid toward the origin."]});

P({id:"ng15",tp:"ml",c:"ml.kmeans",t:"Pick k with the elbow rule",d:"E",pr:1,
p:`You ran k-means for k = 1, 2, 3, … and recorded the inertia for each (it always goes down as k grows). The <b>elbow</b> is where adding a cluster stops helping much. Write <code>elbow(inertias, frac=0.1)</code>: the drop from k to k + 1 is inertias[k−1] − inertias[k]; return the smallest k whose next drop is less than <code>frac</code> × the first drop (inertias[0] − inertias[1]). If no drop is that small, return the largest k in the list.`,
sig:"elbow(inertias, frac=0.1)",st:R`def elbow(inertias, frac=0.1):
    pass`,
cons:["2 ≤ len(inertias) ≤ 100","inertias are non-increasing"],
T:[["elbow([1000, 400, 100, 90, 85, 82])","3"],["elbow([500, 100, 95, 92])","2"],["elbow([100, 80, 60, 40])","4"],["elbow([1000, 400, 100, 90, 85, 82], 0.5)","3"],["elbow([10, 10])","2"]],
h:["Compute the drops, then find the first small one."],
hz:["Inertia (within-cluster sum of squares) always decreases as k grows, so you can't just pick the minimum. The elbow method looks for diminishing returns: the k after which each extra cluster removes only a little inertia.","Measure each drop relative to the first one, which is the biggest improvement you'll see. Walk k from 1 upward; the answer is the first k whose following drop falls below the fraction. The drop after k sits at positions k − 1 and k (k counted from 1).","Compute <code>first = inertias[0] - inertias[1]</code>; for <code>k</code> from 1 to <code>len − 1</code>, the drop after k clusters is <code>inertias[k-1] - inertias[k]</code>; return k as soon as that drop is below <code>frac * first</code>. If nothing qualifies, return <code>len(inertias)</code>."],
sol:R`def elbow(inertias, frac=0.1):
    first = inertias[0] - inertias[1]
    for k in range(1, len(inertias)):
        if inertias[k - 1] - inertias[k] < frac * first:
            return k
    return len(inertias)`,
why:`The elbow is a heuristic, not a law: real curves are often smooth. It's still the standard first look, usually alongside the silhouette score and, most importantly, whether the clusters are useful to the business.`,
w:["Pick the k with the lowest inertia (always the largest k).","Find where the improvement from one more cluster becomes small compared with the first improvement.",["first drop = I1 − I2","drop after k clusters = I(k) − I(k+1)","return the first k whose drop is small"],"Returning the k after the small drop: the elbow is the last k that was still worth adding."]});

P({id:"ng16",tp:"ml",c:"ml.kmeans",t:"Farthest-first initialisation, then k-means",d:"H",pr:2,
p:`Bad starting centroids make k-means converge to poor clusters; k-means++ spreads them out. Use its deterministic cousin, <b>farthest-first</b>: the first centroid is <code>points[0]</code>; each next centroid is the point whose squared distance to its nearest already-chosen centroid is largest (ties: the earliest point). Then run Lloyd's algorithm (assign to nearest centroid, ties lowest index; move each centroid to its members' mean; an empty cluster keeps its centroid) until the assignments stop changing. Write <code>cluster(points, k)</code> returning <code>(centroids, labels, inertia)</code> with centroid coordinates and inertia rounded to 2.`,
sig:"cluster(points, k)",st:R`def cluster(points, k):
    pass`,
cons:["1 ≤ k ≤ len(points) ≤ 1000","points are 2-D or 3-D tuples"],
setup:R`PTS = [(1, 1), (1.5, 2), (1, 0), (8, 8), (9, 8.5), (8, 9.5), (1, 9), (2, 9.5), (1.5, 8)]`,
T:[["cluster(PTS, 1)","([(3.67, 6.17)], [0, 0, 0, 0, 0, 0, 0, 0, 0], 224.0)"],["cluster(PTS, 3)","([(1.17, 1.0), (8.33, 8.67), (1.5, 8.83)], [0, 0, 0, 1, 1, 1, 2, 2, 2], 5.67)"],["cluster(PTS, 2)[2] > cluster(PTS, 3)[2]","True"],["cluster([(0, 0), (0, 0), (5, 5)], 2)","([(0.0, 0.0), (5.0, 5.0)], [0, 0, 1], 0.0)"]],
h:["Write init, assign and update as separate helpers."],
hz:["k-means only finds a local optimum, so initialisation matters. Spreading the initial centroids far apart (k-means++, farthest-first) usually lands in a much better optimum than random starts. After initialisation it's the usual assign/update loop until nothing changes.","Initialise with points[0], then repeatedly add the point with the largest distance to its nearest chosen centroid. Then loop: compute labels; stop if they equal the previous labels; otherwise recompute each centroid from its members. Finally sum each point's squared distance to its centroid.","<code>cents = [points[0]]</code>; while fewer than k: <code>max(range(n), key=lambda i: (min(d2(p_i, c) for c in cents), -i))</code>. Loop assign/update until labels repeat. Return rounded centroids, labels and inertia."],
sol:R`def cluster(points, k):
    def d2(a, b):
        return sum((x - y) ** 2 for x, y in zip(a, b))
    cents = [tuple(map(float, points[0]))]
    while len(cents) < k:
        i = max(range(len(points)), key=lambda i: (min(d2(points[i], c) for c in cents), -i))
        cents.append(tuple(map(float, points[i])))
    labels = None
    while True:
        new = [min(range(k), key=lambda j: d2(p, cents[j])) for p in points]
        if new == labels:
            break
        labels = new
        for j in range(k):
            members = [p for p, l in zip(points, labels) if l == j]
            if members:
                cents[j] = tuple(sum(c) / len(members) for c in zip(*members))
    inertia = sum(d2(p, cents[l]) for p, l in zip(points, labels))
    return [tuple(round(v, 2) + 0.0 for v in c) for c in cents], labels, round(inertia, 2)`,
why:`Farthest-first picks one point from each blob, so Lloyd's algorithm converges in a couple of rounds to the obvious clusters. Random starts can place two centroids in one blob and none in another; that's why libraries default to k-means++ and several restarts.`,
w:["Use the first k points as centroids.","Spread the initial centroids with farthest-first, then alternate assign and update until stable.",["first centroid = points[0]","next = farthest from its nearest chosen centroid","assign/update until labels repeat","inertia = Σ distance² to own centroid"],"Measuring 'farthest' from the first centroid only, instead of from the nearest chosen one, which can pick two points in the same far blob."]});

PX("ml17",{cons:["1 ≤ len(points) ≤ 10⁴","1 ≤ len(centroids) ≤ 20"],hz:[
"Lloyd's algorithm for k-means alternates two steps: assign each point to the nearest centroid, then move each centroid to the mean of its assigned points. It stops when the assignments stop changing.",
"Keep the centroids as floats and the previous labels. Each iteration computes the new labels (nearest centroid, lowest index on ties); if they equal the old ones, you've converged. Otherwise update every centroid that has members; an empty cluster keeps its position.",
"Loop up to <code>max_iter</code>: <code>new = [argmin distance]</code>; break if <code>new == labels</code>; set labels; recompute means per cluster. Return centroids rounded to 2 as tuples, and the labels."]});
PX("za5",{cons:["2 ≤ number of clusters","len(points) ≤ 1000"],hz:[
"The silhouette of a point compares a (mean distance to its own cluster's other points) with b (the smallest mean distance to another cluster): s = (b − a) / max(a, b). Near 1 means well clustered, near 0 on a border, negative means probably in the wrong cluster.",
"Group point indexes by label first. For each point, compute a over its cluster-mates (skip points alone in their cluster: s = 0), and b as the minimum over the other clusters of the mean distance to their points. Average s over all points, counting singletons as 0.",
"Build <code>groups</code>; loop over points: <code>own</code> = cluster-mates; if empty continue; <code>a</code> = mean <code>math.dist</code>; <code>b</code> = min over other groups; add <code>(b - a) / max(a, b)</code>; return <code>round(total / len(points), 3)</code>."]});

// ---------- ml.pca ----------
P({id:"xg12",tp:"ml",c:"ml.pca",t:"Centre, covariance and projection (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The ingredients of PCA for 2-D points. <code>centre(points)</code> subtracts the mean of each coordinate. <code>cov2(points)</code> returns the 2×2 sample covariance matrix (divide by n − 1) of already-centred points as <code>[[cxx, cxy], [cxy, cyy]]</code>, rounded to 3. <code>project(points, v)</code> returns each point's coordinate along the unit vector v (a dot product), rounded to 3. <code>explained(cov, v)</code> is the share of the total variance (the trace) captured along v: vᵀ·C·v / (cxx + cyy), rounded to 3. Fill the blanks.`,
sig:"centre(points) / cov2(points) / project(points, v) / explained(cov, v)",
st:R`def centre(points):
    n = len(points)
    mx = sum(p[0] for p in points) / n
    my = sum(p[1] for p in points) / n
    return [(x - mx, y - ___) for x, y in points]

def cov2(points):
    n = len(points)
    cxx = sum(x * x for x, _ in points) / (n - 1)
    cyy = sum(y * y for _, y in points) / (n - 1)
    cxy = sum(___ for x, y in points) / (n - 1)
    return [[round(cxx, 3), round(cxy, 3)], [round(cxy, 3), round(cyy, 3)]]

def project(points, v):
    return [round(x * v[0] + y * ___, 3) for x, y in points]

def explained(cov, v):
    cv = [cov[0][0] * v[0] + cov[0][1] * v[1], cov[1][0] * v[0] + cov[1][1] * v[1]]
    var = v[0] * cv[0] + v[1] * cv[1]
    return round(var / (cov[0][0] + ___), 3)`,
T:[["centre([(1, 2), (3, 4)])","[(-1.0, -1.0), (1.0, 1.0)]"],["cov2(centre([(1, 1), (2, 2), (3, 3)]))","[[1.0, 1.0], [1.0, 1.0]]"],["cov2(centre([(0, 0), (2, 0), (1, 1), (1, -1)]))","[[0.667, 0.0], [0.0, 0.667]]"],["project([(1, 1), (-1, -1)], (0.6, 0.8))","[1.4, -1.4]"],["explained([[1.0, 1.0], [1.0, 1.0]], (0.7071, 0.7071))","1.0"],["explained([[4.0, 0.0], [0.0, 1.0]], (1, 0))","0.8"]],
h:["Centring subtracts each coordinate's own mean.","Covariance multiplies the two coordinates.","Total variance is the sum of the diagonal."],
hz:["PCA works on centred data. The covariance matrix holds each coordinate's variance on the diagonal and the covariance off it. Projecting onto a unit vector is a dot product, and the variance along that vector is vᵀCv; its share of the trace is the explained-variance ratio.","The y coordinate subtracts the y mean. The off-diagonal entry averages x·y over centred points. The projection's second term uses v's second component. The trace is cxx + cyy.","Blanks, in order: <code>my</code>, <code>x * y</code>, <code>v[1]</code>, <code>cov[1][1]</code>."],
sol:R`def centre(points):
    n = len(points)
    mx = sum(p[0] for p in points) / n
    my = sum(p[1] for p in points) / n
    return [(x - mx, y - my) for x, y in points]

def cov2(points):
    n = len(points)
    cxx = sum(x * x for x, _ in points) / (n - 1)
    cyy = sum(y * y for _, y in points) / (n - 1)
    cxy = sum(x * y for x, y in points) / (n - 1)
    return [[round(cxx, 3), round(cxy, 3)], [round(cxy, 3), round(cyy, 3)]]

def project(points, v):
    return [round(x * v[0] + y * v[1], 3) for x, y in points]

def explained(cov, v):
    cv = [cov[0][0] * v[0] + cov[0][1] * v[1], cov[1][0] * v[0] + cov[1][1] * v[1]]
    var = v[0] * cv[0] + v[1] * cv[1]
    return round(var / (cov[0][0] + cov[1][1]), 3)`,
why:`Every PCA implementation does these steps: centre, build the covariance, find its top eigenvectors, project. Points on a line have all their variance along one direction (explained ratio 1.0), so one coordinate describes them fully.`,
w:["Project the raw, uncentred points.","Centre, build the covariance, project with dot products, and measure vᵀCv over the trace.",["subtract my","cxy = Σxy / (n − 1)","x·v0 + y·v1","trace = cxx + cyy"],"Skipping centring, so the 'variance' is dominated by how far the data sits from the origin."]});

P({id:"ng17",tp:"ml",c:"ml.pca",t:"Standardise features before PCA",d:"E",pr:1,
p:`PCA chases variance, so a feature measured in metres (values in the thousands) swamps one measured in rooms (values under ten). Write <code>standardise(rows)</code> for a list of feature lists: for each column subtract its mean and divide by its <b>population</b> standard deviation (÷ n); a column with zero spread becomes all 0.0. Return the new rows rounded to 3. Write <code>variances(rows)</code> returning each column's population variance rounded to 3.`,
sig:"standardise(rows) / variances(rows)",st:R`def standardise(rows):
    pass

def variances(rows):
    pass`,
cons:["1 ≤ len(rows) ≤ 10⁴","all rows have the same length (≤ 100)"],
T:[["variances([[1000, 2], [3000, 4]])","[1000000.0, 1.0]"],["standardise([[1000, 2], [3000, 4]])","[[-1.0, -1.0], [1.0, 1.0]]"],["standardise([[1, 5], [2, 5], [3, 5]])","[[-1.225, 0.0], [0.0, 0.0], [1.225, 0.0]]"],["variances(standardise([[10, 1], [20, 3], [60, 2]]))","[1.0, 1.0]"]],
h:["Work column by column with zip(*rows)."],
hz:["Standardising (z-scoring) rescales each feature to mean 0 and standard deviation 1, so every feature has the same variance and PCA (or any distance-based method) treats them equally.","Transpose with <code>zip(*rows)</code> to get columns. For each column compute the mean and the population standard deviation. Map each value to (x − mean) / std, or 0.0 when std is 0. Transpose back to rows.","<code>cols = list(zip(*rows))</code>; per column <code>m</code>, <code>sd = sqrt(mean((x - m)**2))</code>; build scaled columns; <code>return [list(r) for r in zip(*scaled)]</code> with rounding. <code>variances</code> is the same mean of squared deviations, rounded."],
sol:R`import math

def variances(rows):
    out = []
    for col in zip(*rows):
        m = sum(col) / len(col)
        out.append(round(sum((x - m) ** 2 for x in col) / len(col), 3))
    return out

def standardise(rows):
    scaled = []
    for col in zip(*rows):
        m = sum(col) / len(col)
        sd = math.sqrt(sum((x - m) ** 2 for x in col) / len(col))
        scaled.append([round((x - m) / sd, 3) + 0.0 if sd else 0.0 for x in col])
    return [list(r) for r in zip(*scaled)]`,
why:`Before standardising, the first feature's variance is a million times the second's, so PCA's first component would just be "the first feature". After it, both have variance 1 and PCA finds real correlations.`,
w:["Run PCA on raw units.","Z-score every column so all features have variance 1.",["columns via zip(*rows)","population mean and std","0.0 for constant columns","transpose back"],"Dividing by a zero standard deviation for a constant column."]});

PX("ml18",{cons:["2 ≤ len(points) ≤ 10⁴","the data is not all one point"],hz:[
"The first principal component is the top eigenvector of the covariance matrix. Power iteration finds it: repeatedly multiply a vector by the matrix and normalise it. The variance along a unit vector v is vᵀCv; dividing by the trace gives the explained ratio.",
"Centre the points, compute cxx, cyy and cxy dividing by n − 1. Start at [1, 1], apply the 2×2 matrix and normalise 100 times. Fix the sign so the first non-zero coordinate is positive (eigenvectors are only defined up to sign). Then compute vᵀCv / (cxx + cyy).",
"Means → centred list → three covariance sums → loop 100 times <code>w = C·v; v = w / |w|</code> → flip sign if needed → <code>var</code> → return the rounded component and ratio (adding 0.0 avoids −0.0)."]});
PX("za6",{cons:["2 ≤ n ≤ 10⁴ rows","eigenvalues are non-negative"],hz:[
"The sample covariance matrix has entries Σ(xᵢ − x̄ᵢ)(xⱼ − x̄ⱼ) / (n − 1). Each eigenvalue of it is the variance along one principal component, so sorted eigenvalues divided by their total give explained-variance ratios.",
"Compute the column means once, then fill every (i, j) entry. For <code>explained</code>, sort eigenvalues largest first and keep a running sum divided by the total. <code>components_for</code> walks those cumulative ratios and returns the first k that reaches the target.",
"Nested comprehension for the covariance with rounding; <code>explained</code>: sorted descending, running total, append rounded ratios; <code>components_for</code>: <code>enumerate(explained(...), 1)</code> and return the first k with ratio ≥ target."]});

// ---------- ml.nn ----------
P({id:"xg13",tp:"ml",c:"ml.nn",t:"Neurons, layers and parameter counts (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The pieces of a multilayer perceptron. <code>neuron(w, b, x, act)</code> computes act(w·x + b) where act is <code>"relu"</code>, <code>"sigmoid"</code> or <code>"linear"</code>. <code>layer(W, b, x, act)</code> applies one neuron per row of W and returns the list of outputs. <code>mlp(layers, x)</code> passes x through a list of <code>(W, b, act)</code> layers in order and rounds the final outputs to 4. <code>n_params(sizes)</code> counts weights and biases of fully connected layers with the given sizes, e.g. <code>[3, 4, 2]</code> is 3→4→2. Fill the blanks.`,
sig:"neuron(w, b, x, act) / layer(W, b, x, act) / mlp(layers, x) / n_params(sizes)",
st:R`import math

ACT = {"relu": lambda z: max(0.0, z), "sigmoid": lambda z: 1 / (1 + math.exp(-z)), "linear": lambda z: z}

def neuron(w, b, x, act):
    return ACT[act](sum(wi * xi for wi, xi in zip(w, x)) ___ b)

def layer(W, b, x, act):
    return [neuron(row, bj, x, act) for row, bj in zip(W, ___)]

def mlp(layers, x):
    for W, b, act in layers:
        x = layer(W, b, ___, act)
    return [round(v, 4) for v in x]

def n_params(sizes):
    return sum(a * b + ___ for a, b in zip(sizes, sizes[1:]))`,
setup:R`XOR = [([[20, 20], [-20, -20]], [-10, 30], "sigmoid"), ([[20, 20]], [-30], "sigmoid")]`,
T:[["neuron([1, -1], 0.5, [2, 1], 'linear')","1.5"],["neuron([1, -1], 0.5, [0, 3], 'relu')","0.0"],["layer([[1, 0], [0, 1]], [0, 1], [3, 4], 'linear')","[3, 5]"],["mlp([([[1, 1]], [0], 'relu'), ([[2]], [1], 'linear')], [1, 2])","[7.0]"],["[round(mlp(XOR, x)[0]) for x in [[0, 0], [0, 1], [1, 0], [1, 1]]]","[0, 1, 1, 0]"],["n_params([3, 4, 2])","26"],["n_params([784, 128, 10])","101770"]],
h:["Add the bias to the weighted sum.","Each row of W pairs with one bias.","Each layer's output is the next layer's input; each output unit has one bias."],
hz:["A neuron is a weighted sum plus a bias, passed through a non-linear activation. A layer is many neurons reading the same input. A network feeds each layer's output into the next. A dense layer from a to b units has a·b weights and b biases.","The bias is added to the dot product. <code>layer</code> zips each weight row with its bias from <code>b</code>. In <code>mlp</code>, the input to each layer is the current <code>x</code>, which is then replaced by the layer's output. <code>n_params</code> adds one bias per output unit, b.","Blanks, in order: <code>+</code>, <code>b</code>, <code>x</code>, <code>b</code>."],
sol:R`import math

ACT = {"relu": lambda z: max(0.0, z), "sigmoid": lambda z: 1 / (1 + math.exp(-z)), "linear": lambda z: z}

def neuron(w, b, x, act):
    return ACT[act](sum(wi * xi for wi, xi in zip(w, x)) + b)

def layer(W, b, x, act):
    return [neuron(row, bj, x, act) for row, bj in zip(W, b)]

def mlp(layers, x):
    for W, b, act in layers:
        x = layer(W, b, x, act)
    return [round(v, 4) for v in x]

def n_params(sizes):
    return sum(a * b + b for a, b in zip(sizes, sizes[1:]))`,
why:`The XOR network shows why hidden layers matter: no single neuron can compute XOR (it isn't linearly separable), but two hidden sigmoid units (OR and NAND) plus an AND output can. The MNIST-sized count (784→128→10) shows where parameters live: almost all in the first weight matrix.`,
w:["Forget the bias or the activation.","Neuron = act(w·x + b); layer = one neuron per row; network = layers in sequence.",["+ b","zip rows with biases","feed x forward","a·b weights + b biases"],"Counting biases per input instead of per output unit."]});

P({id:"ng18",tp:"ml",c:"ml.nn",t:"Parameters and compute of an MLP",d:"E",pr:1,
p:`Before training a network you should know its size. For a fully connected network with layer sizes <code>sizes</code> (input first), write <code>summary(sizes, batch)</code> returning a dict: <code>"params"</code> (all weights and biases), <code>"per_layer"</code> (list of each layer's parameter count), <code>"flops"</code> (multiply-adds for one forward pass of a batch: batch × Σ in·out over layers), and <code>"mb"</code> (megabytes to store the parameters as 4-byte floats, params × 4 / 1,000,000, rounded to 2).`,
sig:"summary(sizes, batch)",st:R`def summary(sizes, batch):
    pass`,
cons:["2 ≤ len(sizes) ≤ 50","1 ≤ each size ≤ 10⁵","1 ≤ batch ≤ 10⁴"],
T:[["summary([3, 4, 2], 1)","{'params': 26, 'per_layer': [16, 10], 'flops': 20, 'mb': 0.0}"],["summary([784, 128, 10], 32)","{'params': 101770, 'per_layer': [100480, 1290], 'flops': 3252224, 'mb': 0.41}"],["summary([1000, 1000, 1000, 1000], 1)['mb']","12.01"]],
h:["Layer i maps sizes[i] to sizes[i+1]."],
hz:["A dense layer from a inputs to b outputs has an a × b weight matrix and b biases. A forward pass costs one multiply-add per weight per example. Memory for parameters is the count times the bytes per number.","Pair consecutive sizes with <code>zip(sizes, sizes[1:])</code>. For each pair, the layer's parameters are a·b + b and its multiply-adds are a·b per example. Sum both, multiply the multiply-adds by the batch size, and convert parameters to megabytes.","<code>per = [a*b + b for a, b in pairs]</code>; <code>params = sum(per)</code>; <code>flops = batch * sum(a*b)</code>; <code>mb = round(params * 4 / 1e6, 2)</code>; return the dict."],
sol:R`def summary(sizes, batch):
    pairs = list(zip(sizes, sizes[1:]))
    per = [a * b + b for a, b in pairs]
    return {"params": sum(per), "per_layer": per, "flops": batch * sum(a * b for a, b in pairs),
            "mb": round(sum(per) * 4 / 1_000_000, 2)}`,
why:`Parameter counts drive memory, multiply-adds drive time. The same arithmetic, scaled up, tells you that a 7-billion-parameter model needs 28 GB in 32-bit floats (14 GB in 16-bit) before you've even started.`,
w:["Guess the model size from the number of layers.","For each consecutive pair of sizes, count a·b + b parameters and a·b multiply-adds.",["pairs = zip(sizes, sizes[1:])","params = Σ(a·b + b)","flops = batch × Σ a·b","MB = params × 4 / 10⁶"],"Counting the input layer as having parameters of its own."]});

P({id:"ng19",tp:"ml",c:"ml.nn",t:"The perceptron, and why XOR needs a hidden layer",d:"H",pr:2,
p:`The perceptron is the original single neuron: predict 1 if w·x + b &gt; 0, else 0. Its learning rule: for each misclassified example, add (y − prediction)·x to w and (y − prediction) to b. Write <code>perceptron(data, max_epochs)</code> where data is a list of <code>(x_tuple, label)</code> with labels 0/1 and integer features. Start with zeros; each epoch goes through the data in order and updates on mistakes. Return <code>(w, b, epochs)</code> as soon as a whole epoch has no mistakes (epochs counts that clean epoch), or <code>None</code> if <code>max_epochs</code> pass without a clean epoch (the data isn't linearly separable, or needs more time).`,
sig:"perceptron(data, max_epochs)",st:R`def perceptron(data, max_epochs):
    pass`,
cons:["1 ≤ len(data) ≤ 1000","integer features","max_epochs ≤ 1000"],
setup:R`AND = [((0, 0), 0), ((0, 1), 0), ((1, 0), 0), ((1, 1), 1)]
OR = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 1)]
XOR = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 0)]`,
T:[["perceptron(AND, 100)","([2, 1], -2, 6)"],["perceptron(OR, 100)","([1, 1], 0, 4)"],["perceptron(XOR, 100)","None"],["perceptron([((2,), 1), ((-1,), 0)], 10)","([2], 1, 2)"]],
h:["Track whether any update happened in the epoch."],
hz:["A single neuron with a threshold draws one straight line (hyperplane) through the input space. The perceptron learning rule nudges that line toward each misclassified point and is guaranteed to stop if some line separates the classes. XOR can't be separated by one line, so it never stops.","Loop over epochs; inside, loop over the examples, compute the prediction with a strict &gt; 0 test, and if it's wrong, add the error times x to the weights and the error to the bias, and mark the epoch as dirty. After the epoch, if nothing changed, return the weights and the epoch number.","<code>w = [0] * d; b = 0</code>; for <code>e in range(1, max_epochs + 1)</code>: <code>mistakes = 0</code>; for each (x, y): <code>p = 1 if dot + b &gt; 0 else 0</code>; if p != y update and count. If <code>mistakes == 0</code> return <code>(w, b, e)</code>. After the loop return <code>None</code>."],
sol:R`def perceptron(data, max_epochs):
    w = [0] * len(data[0][0])
    b = 0
    for epoch in range(1, max_epochs + 1):
        mistakes = 0
        for x, y in data:
            p = 1 if sum(wi * xi for wi, xi in zip(w, x)) + b > 0 else 0
            if p != y:
                err = y - p
                w = [wi + err * xi for wi, xi in zip(w, x)]
                b += err
                mistakes += 1
        if mistakes == 0:
            return w, b, epoch
    return None`,
why:`AND and OR are linearly separable, so the perceptron converges in a few epochs; XOR isn't, so it cycles forever. That limitation (Minsky and Papert, 1969) is why networks need hidden layers with non-linear activations: the hidden layer re-maps XOR's inputs into a space where one line works.`,
w:["Keep adding layers without knowing why.","Run the perceptron rule; it stops on separable data and never on XOR.",["predict with w·x + b > 0","update by (y − p)·x on mistakes","stop after a clean epoch","None if max_epochs pass"],"Counting epochs from 0, or returning before checking a full clean pass."]});

PX("ml19",{cons:["Up to 10 layers of up to 100 units"],hz:[
"Each layer computes, for every output neuron (a row of W), the weighted sum of the inputs plus the neuron's bias, then applies the layer's activation. The output of one layer is the input of the next.",
"Map activation names to functions once. Loop over the layers, replacing x by the list of activated outputs: one entry per (row, bias) pair. Round only at the end.",
"<code>act = {\"relu\": ..., \"sigmoid\": ..., \"linear\": ...}</code>; for each <code>(W, b, a)</code>: <code>x = [act[a](sum(w*xi) + bi) for row, bi in zip(W, b)]</code>; return <code>[round(v, 4) for v in x]</code>."]});
PX("za7",{cons:["1 ≤ len(logits) ≤ 10⁵","logits are finite floats"],hz:[
"Softmax turns scores into probabilities: exp(zᵢ) / Σ exp(zⱼ). Subtracting the maximum from every score doesn't change the result but keeps exp from overflowing. Cross-entropy for the true class is −log(softmax[target]) = logsumexp(z) − z[target].",
"Compute m = max(logits) and use exp(z − m) everywhere. For the loss, logsumexp(z) = m + log Σ exp(z − m); subtracting the target's logit gives the cross-entropy without ever forming a tiny probability and taking its log.",
"<code>softmax</code>: <code>e = [exp(z - m)]</code>, divide by the sum, round to 4. <code>cross_entropy</code>: <code>lse = m + log(sum(exp(z - m)))</code>, return <code>round(lse - logits[target], 4)</code>."]});

// ---------- ml.backprop ----------
P({id:"xg14",tp:"ml",c:"ml.backprop",t:"Fix the hand-written backward pass",d:"E",pr:1,kind:"bug",
p:`A tiny network: h = relu(w1·x + b1), ŷ = w2·h + b2, loss = (ŷ − y)². <code>forward(p, x)</code> returns <code>(z1, h, yhat)</code>. <code>backward(p, x, y)</code> returns the gradient dict <code>{"w1", "b1", "w2", "b2"}</code> by the chain rule: dL/dŷ = 2(ŷ − y); dL/dw2 = dL/dŷ·h; dL/db2 = dL/dŷ; dL/dh = dL/dŷ·w2; dL/dz1 = dL/dh if z1 &gt; 0 else 0; dL/dw1 = dL/dz1·x; dL/db1 = dL/dz1. Parameters are a dict <code>p</code>. The code has three bugs. Find and fix them.`,
sig:"forward(p, x) / backward(p, x, y)",
st:R`def forward(p, x):
    z1 = p["w1"] * x + p["b1"]
    h = max(0.0, z1)
    yhat = p["w2"] * h + p["b2"]
    return z1, h, yhat

def backward(p, x, y):
    z1, h, yhat = forward(p, x)
    d_yhat = 2 * (y - yhat)
    d_w2 = d_yhat * h
    d_b2 = d_yhat
    d_h = d_yhat * p["w1"]
    d_z1 = d_h if z1 > 0 else 0.0
    return {"w1": d_z1, "b1": d_z1, "w2": d_w2, "b2": d_b2}`,
setup:R`P = {"w1": 2.0, "b1": -1.0, "w2": 3.0, "b2": 0.5}
def numeric(name, x, y, h=1e-6):
    q = dict(P); q[name] += h
    up = (forward(q, x)[2] - y) ** 2
    q[name] -= 2 * h
    down = (forward(q, x)[2] - y) ** 2
    return round((up - down) / (2 * h), 3)`,
T:[["forward(P, 1.0)","(1.0, 1.0, 3.5)"],["backward(P, 1.0, 2.0)","{'w1': 9.0, 'b1': 9.0, 'w2': 3.0, 'b2': 3.0}"],["backward(P, 2.0, 0.0)['w1'] == numeric('w1', 2.0, 0.0)","True"],["backward(P, 2.0, 0.0)['w2'] == numeric('w2', 2.0, 0.0)","True"],["backward(P, 0.0, 1.0)","{'w1': 0.0, 'b1': 0.0, 'w2': 0.0, 'b2': -1.0}"]],
h:["The loss derivative is 2(ŷ − y), not 2(y − ŷ).","dL/dh goes through w2, the weight that multiplies h.","dL/dw1 needs the input x."],
hz:["Backpropagation multiplies local derivatives from the loss backward to each parameter. A weight's gradient is the upstream gradient times the value it multiplied. ReLU passes the gradient through only where its input was positive.","Three local derivatives are wrong: the loss derivative has the wrong sign; dL/dh uses w1 instead of w2 (h is multiplied by w2); and dL/dw1 is missing its factor of x (z1 = w1·x + b1).","Use <code>2 * (yhat - y)</code>, <code>d_h = d_yhat * p[\"w2\"]</code>, and return <code>\"w1\": d_z1 * x</code>."],
sol:R`def forward(p, x):
    z1 = p["w1"] * x + p["b1"]
    h = max(0.0, z1)
    yhat = p["w2"] * h + p["b2"]
    return z1, h, yhat

def backward(p, x, y):
    z1, h, yhat = forward(p, x)
    d_yhat = 2 * (yhat - y)
    d_w2 = d_yhat * h
    d_b2 = d_yhat
    d_h = d_yhat * p["w2"]
    d_z1 = d_h if z1 > 0 else 0.0
    return {"w1": d_z1 * x, "b1": d_z1, "w2": d_w2, "b2": d_b2}`,
why:`Every bug here is a classic: a sign error, using the wrong weight, and forgetting the input factor. The numeric-gradient tests are how you catch them in practice: a finite difference agrees with a correct backward pass to several decimals.`,
w:["Guess the gradients from the shape of the formula.","Walk backward multiplying local derivatives, and check against finite differences.",["dL/dŷ = 2(ŷ − y)","dL/dh = dL/dŷ · w2","ReLU gate on z1 > 0","dL/dw1 = dL/dz1 · x"],"Not testing a case where ReLU is off (z1 ≤ 0), where the first-layer gradients must be exactly 0."]});

P({id:"ng20",tp:"ml",c:"ml.backprop",t:"Gradients of a linear neuron over a batch",d:"E",pr:1,
p:`For a linear neuron ŷ = w·x + b with mean squared error over a batch, L = (1/n)·Σ(ŷ − y)², the chain rule gives dL/dwⱼ = (2/n)·Σ(ŷ − y)·xⱼ and dL/db = (2/n)·Σ(ŷ − y). Write <code>grads(w, b, X, Y)</code> where X is a list of feature tuples, returning <code>(dw_list, db)</code> rounded to 4. Write <code>numeric_db(w, b, X, Y, h=1e-6)</code> estimating dL/db with a central difference, rounded to 4, so you can check your formula.`,
sig:"grads(w, b, X, Y) / numeric_db(w, b, X, Y, h=1e-6)",st:R`def grads(w, b, X, Y):
    pass

def numeric_db(w, b, X, Y, h=1e-6):
    pass`,
cons:["1 ≤ len(X) ≤ 10⁴","1 ≤ features ≤ 100"],
T:[["grads([1.0], 0.0, [(1,), (2,)], [1, 2])","([0.0], 0.0)"],["grads([2.0, -1.0], 0.5, [(1, 0), (0, 1), (1, 1)], [3, 1, 2])","([-0.6667, -1.3333], -1.6667)"],["numeric_db([2.0, -1.0], 0.5, [(1, 0), (0, 1), (1, 1)], [3, 1, 2]) == grads([2.0, -1.0], 0.5, [(1, 0), (0, 1), (1, 1)], [3, 1, 2])[1]","True"]],
h:["Compute the errors ŷ − y once and reuse them."],
hz:["The chain rule splits dL/dw into dL/dŷ (which is 2(ŷ − y)/n for each example) times dŷ/dw (which is x). Averaging over the batch gives the gradient. A central difference (L(b + h) − L(b − h)) / 2h estimates the same derivative numerically.","Compute every prediction and error first. Each weight's gradient sums error × that feature; the bias gradient sums the errors. For the numeric check write a small loss function and evaluate it at b + h and b − h.","<code>err = [dot(w, x) + b - y]</code>; <code>dw = [2/n * sum(e * x[j]) for j]</code>; <code>db = 2/n * sum(err)</code>; round. <code>numeric_db</code>: <code>(L(b + h) - L(b - h)) / (2h)</code>, rounded."],
sol:R`def _loss(w, b, X, Y):
    return sum((sum(wi * xi for wi, xi in zip(w, x)) + b - y) ** 2 for x, y in zip(X, Y)) / len(X)

def grads(w, b, X, Y):
    n = len(X)
    err = [sum(wi * xi for wi, xi in zip(w, x)) + b - y for x, y in zip(X, Y)]
    dw = [round(2 / n * sum(e * x[j] for e, x in zip(err, X)), 4) + 0.0 for j in range(len(w))]
    return dw, round(2 / n * sum(err), 4) + 0.0

def numeric_db(w, b, X, Y, h=1e-6):
    return round((_loss(w, b + h, X, Y) - _loss(w, b - h, X, Y)) / (2 * h), 4) + 0.0`,
why:`This is the smallest backward pass there is, and it's exactly what autograd computes for a linear layer. Checking an analytic gradient against a finite difference is the standard way to debug a hand-written backward pass.`,
w:["Differentiate each example separately and forget to average.","Errors once; dw_j = (2/n)Σ e·x_j; db = (2/n)Σ e; check with a central difference.",["err = ŷ − y","multiply by x_j for weights","average with 2/n","numeric: (L(b+h) − L(b−h)) / 2h"],"Dropping the factor 2 from the derivative of the square."]});

PX("ml20",{cons:["Graphs of up to a few thousand nodes"],hz:[
"Reverse-mode autodiff records, for every operation, its inputs and a local rule for passing gradients back. backward() visits nodes from the output to the inputs (reverse topological order) and applies each rule; a value used twice receives the sum of both contributions.",
"Each operator creates an output Value with its inputs as children and a closure that adds out.grad × (local derivative) to each child's grad: 1 for addition, the other operand's data for multiplication, 1 − tanh² for tanh. Wrap plain numbers in Value so 2 * v and v + 1 work (__radd__, __rmul__).",
"Implement <code>__add__</code>, <code>__mul__</code>, <code>tanh</code> with <code>_backward</code> closures using <code>+=</code>. In <code>backward</code>, build a topological order with a DFS over <code>_prev</code> and a visited set, set <code>self.grad = 1.0</code>, then call <code>_backward</code> on nodes in reverse order."]});
PX("za8",{cons:["1 ≤ len(x) ≤ 1000"],hz:[
"A central difference estimates a partial derivative as (f(x + h·eᵢ) − f(x − h·eᵢ)) / 2h, which is accurate to about h². Comparing it with an analytic gradient (gradient checking) catches backpropagation bugs.",
"For each coordinate, copy x twice, nudge that coordinate up in one copy and down in the other, evaluate f on both, and divide the difference by 2h. In <code>check</code>, compare every analytic component with the numeric one using a tolerance scaled by the size of the values.",
"<code>numeric_grad</code>: loop over i, build <code>a</code> and <code>b</code>, append the rounded central difference. <code>check</code>: <code>all(abs(a - n) &lt;= tol * max(1, abs(n)) + 1e-4 for a, n in zip(grad_f(x), numeric_grad(f, x)))</code>."]});

// ---------- ml.cnn ----------
P({id:"xg15",tp:"ml",c:"ml.cnn",t:"Convolution in one dimension (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A 1-D convolution (cross-correlation, as deep-learning libraries compute it) slides a kernel along a signal, multiplying and summing. <code>out_len(n, k, stride, pad)</code> is (n + 2·pad − k) // stride + 1. <code>conv1d(xs, kernel, stride=1, pad=0)</code> zero-pads <code>pad</code> values on both ends and returns the outputs. <code>maxpool1d(xs, size)</code> takes the max of each non-overlapping window (dropping a short tail). <code>relu(xs)</code> clamps negatives to 0. Fill the blanks.`,
sig:"out_len(n, k, stride, pad) / conv1d(xs, kernel, stride=1, pad=0) / maxpool1d(xs, size) / relu(xs)",
st:R`def out_len(n, k, stride, pad):
    return (n + 2 * pad - k) // ___ + 1

def conv1d(xs, kernel, stride=1, pad=0):
    padded = [0] * pad + list(xs) + [0] * ___
    k = len(kernel)
    n_out = out_len(len(xs), k, stride, pad)
    return [sum(kernel[j] * padded[i * ___ + j] for j in range(k)) for i in range(n_out)]

def maxpool1d(xs, size):
    return [max(xs[i:i + size]) for i in range(0, len(xs) - size + 1, ___)]

def relu(xs):
    return [___(0, x) for x in xs]`,
T:[["out_len(10, 3, 1, 0)","8"],["out_len(10, 3, 2, 1)","5"],["conv1d([1, 2, 3, 4], [1, 1])","[3, 5, 7]"],["conv1d([0, 0, 5, 5, 0], [-1, 1])","[0, 5, 0, -5]"],["conv1d([1, 2, 3], [1, 1, 1], pad=1)","[3, 6, 5]"],["conv1d([1, 2, 3, 4, 5], [1, 0, -1], stride=2)","[-2, -2]"],["maxpool1d(relu([1, -3, 2, 5, -1, 0, 7]), 2)","[1, 5, 0]"]],
h:["Stride divides the free length.","Pad both ends.","Window i starts at i × stride; pooling windows step by their size."],
hz:["A convolution applies the same small kernel at every position: shared weights detect the same pattern anywhere. Padding keeps edges in play; stride skips positions and shrinks the output. Pooling keeps the strongest response in each window.","The output length divides the slidable length by the stride. Padding adds <code>pad</code> zeros on the right as well as the left. Output i reads the padded signal starting at <code>i × stride</code>. Non-overlapping pooling windows step by <code>size</code>. ReLU is the max of 0 and x.","Blanks, in order: <code>stride</code>, <code>pad</code>, <code>stride</code>, <code>size</code>, <code>max</code>."],
sol:R`def out_len(n, k, stride, pad):
    return (n + 2 * pad - k) // stride + 1

def conv1d(xs, kernel, stride=1, pad=0):
    padded = [0] * pad + list(xs) + [0] * pad
    k = len(kernel)
    n_out = out_len(len(xs), k, stride, pad)
    return [sum(kernel[j] * padded[i * stride + j] for j in range(k)) for i in range(n_out)]

def maxpool1d(xs, size):
    return [max(xs[i:i + size]) for i in range(0, len(xs) - size + 1, size)]

def relu(xs):
    return [max(0, x) for x in xs]`,
why:`The kernel [−1, 1] is an edge detector: it outputs +5 where the signal steps up and −5 where it steps down, wherever that happens. That's translation equivariance, the core reason CNNs work for images (and audio).`,
w:["Write a separate weight for every position (a fully connected layer).","Slide one shared kernel with padding and stride, then ReLU and pool.",["(n + 2p − k) // s + 1","pad both ends","start at i × stride","pool step = size","relu = max(0, x)"],"Forgetting the right-hand padding, which drops the last outputs."]});

P({id:"ng21",tp:"ml",c:"ml.cnn",t:"Receptive field of a CNN",d:"E",pr:1,
p:`Each output of a deep CNN "sees" a window of the input called its <b>receptive field</b>. For a stack of layers given as <code>(kernel, stride)</code> pairs, it grows as follows: start with r = 1 and jump = 1; for each layer, r += (kernel − 1) × jump, then jump ×= stride. Write <code>receptive_field(layers)</code> returning <code>(r, jump)</code>, where jump is how far apart (in input pixels) neighbouring outputs of the last layer are.`,
sig:"receptive_field(layers)",st:R`def receptive_field(layers):
    pass`,
cons:["0 ≤ len(layers) ≤ 100","1 ≤ kernel ≤ 15, 1 ≤ stride ≤ 4"],
T:[["receptive_field([])","(1, 1)"],["receptive_field([(3, 1)])","(3, 1)"],["receptive_field([(3, 1)] * 3)","(7, 1)"],["receptive_field([(3, 1), (2, 2), (3, 1), (2, 2), (3, 1)])","(18, 4)"],["receptive_field([(7, 2), (3, 2)] + [(3, 1)] * 4)","(43, 4)"]],
h:["Apply the two update rules layer by layer."],
hz:["Stacking small kernels grows the area each output depends on. A layer with kernel k adds k − 1 input steps to the receptive field, but each step is measured in the previous layer's spacing (the jump), and strides multiply that spacing.","Keep two numbers: the receptive field r and the jump (the input distance between neighbouring outputs). For each layer, grow r by (k − 1) times the current jump, then multiply the jump by the layer's stride. Order matters: use the jump from before the stride.","<code>r, jump = 1, 1</code>; for <code>k, s</code> in layers: <code>r += (k - 1) * jump</code>; <code>jump *= s</code>; return <code>(r, jump)</code>."],
sol:R`def receptive_field(layers):
    r, jump = 1, 1
    for k, s in layers:
        r += (k - 1) * jump
        jump *= s
    return r, jump`,
why:`Three 3×3 convolutions see 7×7 pixels with fewer parameters than one 7×7 layer (the VGG insight), and strides or pooling make the field grow much faster. Deep layers can recognise whole objects because their receptive fields cover large parts of the image.`,
w:["Add up the kernel sizes.","Grow r by (k − 1) × jump, then multiply jump by the stride, layer by layer.",["r = 1, jump = 1","r += (k − 1)·jump","jump *= stride"],"Updating the jump before growing r, which overcounts the field after a strided layer."]});

P({id:"ng22",tp:"ml",c:"ml.cnn",t:"A multi-channel convolution layer",d:"H",pr:2,
p:`Real conv layers read several input channels (red, green, blue) and produce several output channels, one per filter. The input is <code>image[c][i][j]</code> with C channels; each filter is <code>filt[c][a][b]</code> with the same C and a k×k kernel, plus one bias. Output channel f at (i, j) is bias[f] + Σ over c, a, b of filt[c][a][b] · image[c][i + a][j + b] (no padding, stride 1), then ReLU. Write <code>conv_layer(image, filters, biases)</code> returning <code>out[f][i][j]</code>, and <code>shape(t)</code> returning the dimensions of a nested list as a tuple.`,
sig:"conv_layer(image, filters, biases) / shape(t)",st:R`def conv_layer(image, filters, biases):
    pass

def shape(t):
    pass`,
cons:["1 ≤ channels ≤ 8","image up to 32 × 32","kernel ≤ image size"],
setup:R`IMG = [[[1, 2, 0], [0, 1, 3], [2, 1, 0]],
       [[0, 1, 1], [1, 0, 2], [1, 1, 1]]]
F_SUM = [[[1, 1], [1, 1]], [[1, 1], [1, 1]]]
F_DIFF = [[[1, 0], [0, 0]], [[-1, 0], [0, 0]]]`,
T:[["shape(IMG)","(2, 3, 3)"],["conv_layer(IMG, [F_SUM], [0])","[[[6, 10], [7, 9]]]"],["conv_layer(IMG, [F_SUM, F_DIFF], [-10, 0])","[[[0, 0], [0, 0]], [[1, 1], [0, 1]]]"],["shape(conv_layer(IMG, [F_SUM, F_DIFF, F_SUM], [0, 0, 0]))","(3, 2, 2)"]],
h:["Sum over channels and kernel positions for each output pixel."],
hz:["A convolution filter spans all input channels: it's a C × k × k block of weights, and it produces one output channel. A layer with F filters produces F channels. The output height is H − k + 1 with no padding and stride 1. ReLU follows.","Read C, H, W from the image and k from the filter. For each filter, for each output position (i, j), add the bias to the sum of filter × image over every channel c and kernel offset (a, b), then clamp at 0. <code>shape</code> descends into the first element while the value is a list.","Nested comprehension: <code>[[[relu(bias + sum(...)) for j in range(W - k + 1)] for i in range(H - k + 1)] for filt, bias in zip(filters, biases)]</code>. <code>shape</code>: loop <code>while isinstance(t, list)</code>, append <code>len(t)</code>, set <code>t = t[0]</code>."],
sol:R`def shape(t):
    dims = []
    while isinstance(t, list):
        dims.append(len(t))
        t = t[0]
    return tuple(dims)

def conv_layer(image, filters, biases):
    C, H, W = len(image), len(image[0]), len(image[0][0])
    k = len(filters[0][0])
    return [[[max(0, bias + sum(filt[c][a][b] * image[c][i + a][j + b]
                                for c in range(C) for a in range(k) for b in range(k)))
              for j in range(W - k + 1)] for i in range(H - k + 1)]
            for filt, bias in zip(filters, biases)]`,
why:`This is the full conv layer of a CNN, just without batches: each filter mixes all input channels into one feature map. Its parameter count is F × (C·k·k + 1), independent of the image size, which is why convolutions scale to big images where dense layers can't.`,
w:["Convolve each channel separately and keep them apart.","Each filter sums over all channels and kernel offsets, adds its bias and applies ReLU; F filters give F output channels.",["out size H − k + 1","Σ over c, a, b","+ bias, then ReLU","one output channel per filter"],"Producing C × F outputs by not summing over input channels."]});

PX("ml21",{cons:["Images up to 64 × 64","kernel no larger than the padded image"],hz:[
"Deep-learning convolution slides the kernel (without flipping it) across the image, multiplying overlapping entries and summing. Padding adds zeros around the border; stride skips positions. Max pooling takes the maximum of each window. The output size is (n + 2p − k) // s + 1.",
"First build a padded copy of the image. The output has <code>out_size</code> rows and columns; output (i, j) reads the window whose top-left corner is (i·stride, j·stride). For pooling, step through the image in blocks of <code>size</code> and take each block's max.",
"Write <code>out_size</code>; in <code>conv2d</code> create the zero-padded grid, compute oh and ow, and fill each output with the double sum over kernel offsets; in <code>maxpool</code> use ranges stepping by <code>size</code>."]});
PX("za9",{cons:["Up to 50 layers","sizes stay positive"],hz:[
"Output size of a conv or pool layer: floor((n + 2·pad − dilation·(k − 1) − 1) / stride) + 1. A conv layer has c_in · c_out · k · k weights plus c_out biases; pooling layers have no parameters and keep the channel count.",
"Track the current height and channel count, starting from h and 3. For a conv layer, add its parameters using the current channels, then update height and channels. For a pool layer, only the height changes (no padding, dilation 1).",
"Write <code>out_size</code> and <code>conv_params</code> from the formulas. In <code>network</code>, loop over layers, branching on the first element, and return <code>(h, c, params)</code>."]});
}
