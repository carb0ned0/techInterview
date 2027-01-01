// ==== ml.intro ====
HZ("xg1",
"Supervised learning needs three disjoint sets: train to fit, validation to choose, test to report once. A baseline is the score of a model that ignores the input. Accuracy is matches divided by the number of examples.",
"The train block ends where validation and test begin, so subtract both sizes from n. The test block starts at <code>n − n_test</code>. The baseline label maximises the count of each label. A strict comparison keeps the earliest threshold on ties.",
"Blanks, in order: <code>n_test</code>, <code>n - n_test</code>, <code>count</code>, <code>len(labels)</code>, <code>&gt;</code>.");
HZ("ml1",
"A held-out test set measures how a model does on data it hasn't seen. The majority-class baseline is what you score without learning anything: always predict the most common training label.",
"<code>split</code> only needs the size of the test part, <code>round(len × fraction)</code>, and slicing from <code>len − n</code> (which also works when n is 0). For the baseline, count the training labels, find the highest count, and pick the smallest label with that count; then score it against the test labels.",
"Split: <code>rows[:len - n]</code> and <code>rows[len - n:]</code>. Baseline: <code>Counter(train_labels)</code>, best count, smallest label with it, then the fraction of test labels equal to it, rounded to 2.");
HZ("ng1",
"Stratification means splitting each class on its own, then combining. A dict from label to the list of its indexes (in order) does the grouping.",
"For each class, the number of test rows is <code>round(len(idx) × test_frac)</code>; slice that many from the end of the class's list. A slice like <code>idx[len(idx) - k:]</code> is safe when k is 0, unlike <code>idx[-k:]</code>.",
"Build <code>groups[label].append(i)</code>; for each group compute k, add <code>idx[:len(idx) - k]</code> to train and the rest to test; return both sorted.");
HZ("za1",
"A hash function maps the same input to the same output every time, so hashing an id gives it a permanent bucket. <code>hashlib.md5(text.encode()).hexdigest()</code> is a hex string you can turn into an int with base 16.",
"Bucket each id into 0–99 with the hash modulo 100. Ids with a bucket below <code>test_pct</code> go to test, the rest to train. Because the bucket depends only on the id, adding new ids never moves old ones across the split.",
"For each id in order: <code>bucket = int(md5(str(i).encode()).hexdigest(), 16) % 100</code>; append to test if <code>bucket &lt; test_pct</code>, else to train; return <code>(train, test)</code>.");
HZ("ng2",
"A nearest-centroid classifier is the simplest learned model: the mean vector of each class is its whole \"training\". The baseline ignores the features and always predicts the most common training label. Both are scored on the test set only.",
"Fit: group training vectors by label, average coordinate by coordinate (<code>zip(*vectors)</code>). Predict: compute the squared distance from the test vector to each centroid and take the minimum, breaking ties by label. Baseline: count training labels and pick the most frequent, smallest on ties.",
"Build <code>centroids = {label: tuple(sum(c) / len(c) for c in zip(*vecs))}</code>; for each test row pick <code>min(sorted(centroids), key=distance)</code>; compare with the true label; do the same counting for the majority label; return both accuracies rounded.");
// ==== ml.linalg ====
HZ("xg2",
"The L2 norm is the square root of the sum of squares. Cosine similarity is <code>a·b / (‖a‖ ‖b‖)</code>. Entry (i, j) of A·B is row i of A dotted with column j of B.",
"<code>norm</code> sums absolute values (that's the L1 norm inside a square root). <code>cosine</code> adds the norms instead of multiplying them. <code>matmul</code> loops over the rows of B, so it dots rows with rows.",
"Use <code>x * x</code> in <code>norm</code>, <code>na * nb</code> in <code>cosine</code>, and loop over <code>zip(*B)</code> (the columns of B) in <code>matmul</code>.");
HZ("ml2",
"A matrix here is a list of rows. The transpose swaps rows and columns; entry (i, j) of A·B is row i of A dotted with column j of B, which needs A's column count to equal B's row count.",
"<code>zip(*A)</code> walks the columns of A, which is exactly the transpose. With the columns of B in hand, each output entry is one dot product. A matrix-vector product is the same thing with a single column.",
"<code>transpose</code>: <code>[list(c) for c in zip(*A)]</code>. <code>matmul</code>: raise <code>ValueError</code> if <code>len(A[0]) != len(B)</code>, then <code>[[dot(row, col) for col in transpose(B)] for row in A]</code>. <code>matvec</code>: <code>[dot(row, x) for row in A]</code>.");
HZ("ml3",
"The Euclidean norm is the square root of the sum of squares. Cosine similarity is the dot product divided by the product of the norms: 1 for the same direction, 0 for perpendicular, −1 for opposite.",
"Compute the two norms first; if either is zero the angle is undefined, so return 0.0. Otherwise divide the dot product by their product and round. The most similar item is the key whose vector has the largest cosine with the query; compare the values before rounding.",
"<code>norm</code> = <code>sqrt(sum(x*x))</code>; <code>cosine</code> = zero check, then <code>round(dot / (na * nb), 4)</code>; <code>most_similar</code> = <code>max(items, key=...)</code> with the cosine that isn't rounded, so put that into a small helper both can use.");
HZ("ng3",
"Matrix multiplication of (batch × in) by (in × out) gives (batch × out). The bias is broadcast: the same vector is added to every row. ReLU is applied to each number separately.",
"Check the shapes first: the inner sizes must agree, and the bias must have one entry per output column. Then, for each row of X and each column of W (<code>zip(*W)</code>), compute the dot product, add the column's bias and apply the activation.",
"<code>shape</code> returns <code>(len(M), len(M[0]))</code>. In <code>dense</code>: compare <code>len(X[0])</code> with <code>len(W)</code> and <code>len(b)</code> with <code>len(W[0])</code>; then build each output row as <code>[round(f(dot(row, col) + bj), 4) for col, bj in zip(zip(*W), b)]</code>.");
HZ("ng4",
"An eigenvector v of A satisfies A·v = λ·v: the matrix only stretches it. Repeatedly applying A to almost any start vector makes the direction with the largest |λ| dominate. Normalising each step keeps the numbers from blowing up.",
"Each iteration computes w = A·v (a matrix-vector product) and sets v = w / ‖w‖. After enough iterations v points along the top eigenvector. The eigenvalue is then vᵀ(Av), since ‖v‖ = 1. Fix the sign at the end so the answer is unique.",
"Start <code>v = [1.0] * n</code>; loop <code>iters</code> times: <code>w = [dot(row, v) for row in A]</code>, divide by <code>sqrt(sum(x*x))</code>. Flip the sign if the first non-zero entry is negative. Return <code>round(dot(v, Av), 3)</code> and the rounded vector.");
// ==== ml.probability ====
HZ("xg3",
"Bayes' rule turns P(E | H) into P(H | E) using the prior and the total chance of the evidence. The binomial distribution counts arrangements with <code>math.comb</code>. The MLE of a coin's bias is the fraction of heads.",
"The evidence term adds the two ways E can happen: with H (weight P(H)) and without H (weight 1 − P(H)); the posterior divides the first way by that total. The binomial exponent for failures is <code>n − k</code>. The sample variance uses <code>len(xs) − 1</code>.",
"Blanks, in order: <code>1 - prior</code>, <code>evidence</code>, <code>comb</code>, <code>n - k</code>, <code>len(xs) - 1</code>, <code>len(flips)</code>.");
HZ("ml4",
"Bayes' rule: P(disease | positive) = P(positive | disease)·P(disease) / P(positive). The denominator counts every way to test positive: sick people caught and healthy people wrongly flagged.",
"True positives are <code>sensitivity × prevalence</code>; false positives are <code>false_positive_rate × (1 − prevalence)</code>. The answer is the share of positives that are true. With a rare disease the false positives dominate even for a good test.",
"Compute <code>tp</code> and <code>fp</code> as above; if their sum is 0 return 0.0, otherwise <code>round(tp / (tp + fp), 4)</code>.");
HZ("ml5",
"The mean is the average; the median is the middle of the sorted values (the average of the two middle ones for even counts); the sample variance divides squared deviations by n − 1; the standard deviation is its square root; a z-score is (x − mean) / std.",
"Compute the mean first, because the variance and z-score need it. Sort a copy for the median. Guard the z-score: if every value is equal the standard deviation is 0, so use 0.0.",
"<code>mean = sum/n</code>; median from <code>sorted(xs)</code> by odd/even n; <code>var = Σ(x − mean)² / (n − 1)</code>; <code>std = sqrt(var)</code>; <code>z = (max − mean) / std</code> or 0.0; round each to 2 in a dict.");
HZ("ng5",
"The binomial distribution gives P(exactly j successes) = C(n, j)·p^j·(1 − p)^(n − j). \"At least k\" is a sum of these over j = k..n. Its mean is n·p and its variance n·p·(1 − p).",
"Either add the terms for j from k to n, or (often fewer terms) compute 1 − Σ over j &lt; k. Both give the same number up to rounding; the complement is useful when k is small.",
"Loop j over <code>range(k, n + 1)</code> adding <code>comb(n, j) * p**j * (1-p)**(n-j)</code>; round to 4. <code>mean_sd</code>: <code>round(n*p, 3)</code> and <code>round(sqrt(n*p*(1-p)), 3)</code>.");
HZ("ng6",
"Bayes' rule over a grid: posterior(θ) ∝ prior(θ) × P(data | θ). For independent flips the likelihood is θ raised to the number of heads times (1 − θ) raised to the number of tails. Normalising makes the weights sum to 1.",
"Count heads and tails once. Multiply each prior weight by its likelihood, sum those products, and divide each by the sum. The MAP estimate is the most probable grid point; the posterior mean averages the grid values weighted by the posterior.",
"<code>h, t = flips.count('H'), flips.count('T')</code>; <code>w = [p * th**h * (1-th)**t for th, p in zip(grid, prior)]</code>; return <code>[round(x / sum(w), 4) for x in w]</code>. <code>summary</code>: pick the index with the largest weight (smallest value on ties) and compute the weighted sum.");
// ==== ml.linreg ====
HZ("xg4",
"Least squares minimises the sum of squared residuals. Its slope is Sxy / Sxx; the line always passes through (x̄, ȳ). R² compares the model's squared error with the error of always predicting the mean.",
"The slope fraction is upside down. In <code>r2</code>, positive and negative residuals cancel because they aren't squared, and the function returns SS_res / SS_tot instead of 1 minus it.",
"Use <code>slope = sxy / sxx</code>, square the residual <code>(y - predict(model, x)) ** 2</code>, and return <code>round(1 - ss_res / ss_tot, 3)</code>.");
HZ("ml6",
"Least squares picks the line that minimises the sum of squared residuals. Its slope is the covariance of x and y over the variance of x, and the line passes through (x̄, ȳ). R² = 1 − SS_res / SS_tot.",
"Compute the means first; then Sxy and Sxx give the slope, and <code>ȳ − slope·x̄</code> the intercept. Use the fitted line to get residuals for SS_res; SS_tot uses deviations from ȳ. If every y is equal SS_tot is 0, so define r² as 1.0 (test <code>max(ys) == min(ys)</code>, because the computed SS_tot can be tiny instead of 0).",
"Means → slope = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² → intercept → SS_res and SS_tot → r² (1.0 if SS_tot is 0) → return the three values rounded to 3.");
HZ("ng7",
"Regularisation trades a little training error for a simpler model. With an L2 penalty on the slope, the closed form only changes the denominator: Sxx + λ. RMSE is the square root of the mean squared error.",
"Compute the means and Sxy, Sxx as for ordinary least squares, then divide Sxy by Sxx + λ. The intercept still passes through the means. For the test error, fit on the training pairs, predict each test x, and average the squared misses.",
"<code>ridge_fit</code>: means → sxy, sxx → <code>slope = sxy / (sxx + lam)</code>, <code>b = my - slope * mx</code>. <code>test_rmse</code>: unzip train, fit (keep full precision), then <code>sqrt(mean((y - (s*x + b))**2))</code> over test, rounded to 3.");
HZ("za2",
"Multiple regression solves the normal equations (XᵀX)·w = Xᵀy. A column of ones in X gives the intercept. Gaussian elimination with partial pivoting solves a linear system: swap in the row with the largest pivot, eliminate below it, then back-substitute.",
"Prepend 1.0 to every row. Build the m × m matrix XᵀX (entry i, j = Σ a_i·a_j over rows) and the vector Xᵀy. Solve with elimination: for each column pick the largest pivot, subtract multiples of that row from the rows below, then solve from the last row upward. R² compares the residuals of the fitted coefficients with the variance of y.",
"Write <code>solve(A, b)</code> on an augmented matrix (pivot, eliminate, back-substitute). <code>fit</code>: build A, XᵀX, Xᵀy, call <code>solve</code>, round to 3. <code>r2</code>: predictions <code>coef[0] + Σ w·x</code>, then 1 − SS_res / SS_tot rounded to 3.");
// ==== ml.gd ====
HZ("xg5",
"Gradient descent moves opposite to the slope, scaled by the learning rate, and stops when the slope is nearly flat. Mini-batches are consecutive slices of the data. A central difference estimates a derivative from points on both sides.",
"The loop condition continues while |grad| is at least the tolerance. The update subtracts. Each batch ends at the earlier of i + size and n, and batch starts step by the batch size. The central difference divides by the distance between x − h and x + h.",
"Blanks, in order: <code>tol</code>, <code>-</code>, <code>n</code>, <code>size</code>, <code>2 * h</code>.");
HZ("za3",
"For f(x) = (x − 3)² the gradient is 2(x − 3), so a step is x ← x − lr·2(x − 3). The error x − 3 is multiplied by (1 − 2·lr) each step: that factor decides converging, oscillating or diverging.",
"<code>gd</code> just records x after every step (rounded). For <code>behaviour</code>, simulate 50 steps and look at the errors: zero after one step means exact; a final error larger than the first means diverging; equal size means stuck; otherwise a sign change between the first two errors means oscillating, else converging.",
"Write <code>gd</code> as a loop appending <code>round(x, 4)</code>, starting with <code>round(x0, 4)</code>. In <code>behaviour</code>, compute <code>errs = [x - 3 for x in gd(lr, 50)]</code> and test in the order exact → diverges → stuck → oscillates/converges.");
HZ("ml7",
"Batch gradient descent uses every example for each update. For mean squared error the gradients are dw = (2/n)·Σ(ŷ − y)·x and db = (2/n)·Σ(ŷ − y), and each step moves against them: w −= lr·dw.",
"Each epoch: compute the error ŷ − y for every point with the current w and b, form both gradients from those same errors, then update both parameters together. A learning rate that's too large makes the loss explode instead of shrink.",
"Start <code>w = b = 0.0</code>; repeat <code>epochs</code> times: errors → dw, db → update. Finally compute the MSE and return w, b and the MSE rounded to 3.");
HZ("ng8",
"Mini-batch gradient descent updates the parameters once per batch using the batch's average gradient. Momentum keeps a running velocity: each step adds the new gradient to beta times the old velocity, so consistent directions speed up.",
"Inside each epoch, slice the data into consecutive batches. For a batch, compute predictions with the current w and b, the errors ŷ − y, and the two gradients averaged over the batch size m. Update the velocities first, then move w and b by lr × velocity. After all epochs, compute the MSE over all the data.",
"Loop epochs → loop <code>i</code> in <code>range(0, n, batch)</code> → errors for rows i..i+batch → <code>gw</code>, <code>gb</code> → <code>vw = beta*vw + gw</code> etc. → <code>w -= lr*vw</code>. Return the rounded w, b and final MSE.");
// ==== ml.nn ====
HZ("xg13",
"A neuron is a weighted sum plus a bias, passed through a non-linear activation. A layer is many neurons reading the same input. A network feeds each layer's output into the next. A dense layer from a to b units has a·b weights and b biases.",
"The bias is added to the dot product. <code>layer</code> zips each weight row with its bias from <code>b</code>. In <code>mlp</code>, the input to each layer is the current <code>x</code>, which is then replaced by the layer's output. <code>n_params</code> adds one bias per output unit, b.",
"Blanks, in order: <code>+</code>, <code>b</code>, <code>x</code>, <code>b</code>.");
HZ("ng18",
"A dense layer from a inputs to b outputs has an a × b weight matrix and b biases. A forward pass costs one multiply-add per weight per example. Memory for parameters is the count times the bytes per number.",
"Pair consecutive sizes with <code>zip(sizes, sizes[1:])</code>. For each pair, the layer's parameters are a·b + b and its multiply-adds are a·b per example. Sum both, multiply the multiply-adds by the batch size, and convert parameters to megabytes.",
"<code>per = [a*b + b for a, b in pairs]</code>; <code>params = sum(per)</code>; <code>flops = batch * sum(a*b)</code>; <code>mb = round(params * 4 / 1e6, 2)</code>; return the dict.");
HZ("ml19",
"Each layer computes, for every output neuron (a row of W), the weighted sum of the inputs plus the neuron's bias, then applies the layer's activation. The output of one layer is the input of the next.",
"Map activation names to functions once. Loop over the layers, replacing x by the list of activated outputs: one entry per (row, bias) pair. Round only at the end.",
"<code>act = {\"relu\": ..., \"sigmoid\": ..., \"linear\": ...}</code>; for each <code>(W, b, a)</code>: <code>x = [act[a](sum(w*xi) + bi) for row, bi in zip(W, b)]</code>; return <code>[round(v, 4) for v in x]</code>.");
HZ("za7",
"Softmax turns scores into probabilities: exp(zᵢ) / Σ exp(zⱼ). Subtracting the maximum from every score doesn't change the result but keeps exp from overflowing. Cross-entropy for the true class is −log(softmax[target]) = logsumexp(z) − z[target].",
"Compute m = max(logits) and use exp(z − m) everywhere. For the loss, logsumexp(z) = m + log Σ exp(z − m); subtracting the target's logit gives the cross-entropy without ever forming a tiny probability and taking its log.",
"<code>softmax</code>: <code>e = [exp(z - m)]</code>, divide by the sum, round to 4. <code>cross_entropy</code>: <code>lse = m + log(sum(exp(z - m)))</code>, return <code>round(lse - logits[target], 4)</code>.");
HZ("ng19",
"A single neuron with a threshold draws one straight line (hyperplane) through the input space. The perceptron learning rule nudges that line toward each misclassified point and is guaranteed to stop if some line separates the classes. XOR can't be separated by one line, so it never stops.",
"Loop over epochs; inside, loop over the examples, compute the prediction with a strict &gt; 0 test, and if it's wrong, add the error times x to the weights and the error to the bias, and mark the epoch as dirty. After the epoch, if nothing changed, return the weights and the epoch number.",
"<code>w = [0] * d; b = 0</code>; for <code>e in range(1, max_epochs + 1)</code>: <code>mistakes = 0</code>; for each (x, y): <code>p = 1 if dot + b &gt; 0 else 0</code>; if p != y update and count. If <code>mistakes == 0</code> return <code>(w, b, e)</code>. After the loop return <code>None</code>.");
// ==== ml.logreg ====
HZ("xg6",
"Logistic regression passes a linear score through the sigmoid to get a probability, trains by minimising log loss (cross-entropy) with gradient descent, and turns probabilities into labels with a threshold.",
"The sigmoid is 1 / (1 + e^(−z)). The log of the probability of class 0 is ln(1 − p). The sum of log-likelihoods is negative, so the loss negates it. Gradient descent subtracts. A probability exactly at the threshold counts as positive.",
"Blanks, in order: <code>-z</code>, <code>1 - p</code>, <code>-total</code>, <code>-</code>, <code>&gt;=</code>.");
HZ("ml8",
"The sigmoid 1 / (1 + e^(−z)) maps any score to (0, 1). A prediction is the sigmoid of the weighted sum plus bias. Log loss is the mean negative log-probability of the true labels.",
"<code>predict_proba</code> is a dot product, plus b, through the sigmoid. For log loss, the term per example is −ln(p) if y = 1 and −ln(1 − p) if y = 0; clip p away from 0 and 1 first so <code>log(0)</code> never happens.",
"Write <code>sigmoid</code>; <code>predict_proba = sigmoid(sum(w*x) + b)</code>; in <code>log_loss</code> loop over pairs, clip p to [1e−15, 1 − 1e−15], add the negative log-likelihood, divide by n and round to 4.");
HZ("ml9",
"Logistic regression is trained by gradient descent on log loss. For one feature the gradients are dw = mean((p − y)·x) and db = mean(p − y), where p = sigmoid(w·x + b). Accuracy compares thresholded predictions with labels.",
"Each epoch, compute every p with the current w and b, then both gradients from those same p values, then update w and b together. For accuracy, predict 1 when p ≥ 0.5 and count matches.",
"Start <code>w = b = 0.0</code>; loop epochs: <code>ps</code> → dw, db → update; return the rounded pair. <code>accuracy</code>: build the 0/1 predictions and return the matched fraction rounded to 2.");
HZ("ng9",
"Softmax turns k scores into probabilities that sum to 1. With cross-entropy loss, the gradient of the loss with respect to class c's score is p_c − 1 for the true class and p_c for the others, exactly as in binary logistic regression.",
"Keep W as k lists of length d and b as k numbers. In each epoch, accumulate gradients over all examples: for each example compute the scores, the softmax probabilities, and add (p_c − target_c)·x_j to grad W[c][j]. Divide by n and update every weight. Prediction is an argmax over the scores.",
"Write <code>softmax(z)</code> with max-subtraction. Loop epochs → zero gradient arrays → for each (x, t): scores → probs → add <code>(p[c] - (c == t)) * x[j]</code> → after the loop subtract <code>lr * g / n</code>. <code>predict</code>: <code>max(range(k), key=lambda c: (score, -c))</code>.");
// ==== ml.metrics ====
HZ("xg7",
"Each prediction lands in one of four cells: true positive (said yes, was yes), false positive (said yes, was no), false negative (said no, was yes), true negative. Precision asks \"of my yeses, how many were right?\"; recall asks \"of the real yeses, how many did I find?\"",
"In <code>confusion</code> the false-positive and false-negative branches are swapped: t == 1, p == 0 is a miss (false negative). In <code>recall</code> the denominator uses true negatives, but real positives are tp + fn.",
"Swap the two increments (<code>fn += 1</code> for t = 1, p = 0 and <code>fp += 1</code> for t = 0, p = 1) and use <code>tp + fn</code> in <code>recall</code>.");
HZ("ml10",
"The confusion matrix counts true positives, false positives, false negatives and true negatives. Precision = tp / (tp + fp); recall = tp / (tp + fn); F1 is their harmonic mean; accuracy = (tp + tn) / n.",
"Pair each true label with its prediction and count the four combinations. Each ratio can have a zero denominator (no predicted positives, or no real positives), so use a small helper that returns 0.0 in that case. F1 uses the unrounded precision and recall.",
"Count tp, fp, fn, tn with four generator sums over <code>zip(y_true, y_pred)</code>; <code>div(a, b)</code> returns a / b or 0.0; compute precision, recall, F1 = <code>div(2pr, p + r)</code>, accuracy; return the dict with ratios rounded to 3.");
HZ("ml11",
"ROC-AUC equals the probability that a randomly chosen positive gets a higher score than a randomly chosen negative. Ties count as half a win.",
"Split the scores into positives and negatives. Compare every positive score with every negative score: 1 if higher, 0.5 if equal, 0 if lower. The AUC is the total divided by the number of pairs.",
"<code>pos</code> and <code>neg</code> lists → <code>wins = sum(1 if p &gt; n else 0.5 if p == n else 0 for p in pos for n in neg)</code> → <code>round(wins / (len(pos) * len(neg)), 3)</code>.");
HZ("ng10",
"Average precision summarises the precision–recall curve: it averages precision at each point where a new positive is retrieved, so ranking positives early is rewarded. F1 at a threshold balances precision and recall; the threshold is a choice you make after training.",
"For AP, walk the sorted list keeping a count of items seen and positives seen; at each positive, add positives_seen / items_seen to a list. For the threshold, compute the confusion counts for each candidate score and the F1 from them; compare candidates by (F1, threshold) so ties go to the higher threshold.",
"AP: <code>order = sorted(range(n), key=lambda i: (-scores[i], i))</code> → accumulate → mean. Best threshold: for each <code>t</code> in the set of scores, tp/fp/fn → F1 → keep the max of <code>(round(f1, 3), t)</code>; return <code>(t, f1)</code>.");
