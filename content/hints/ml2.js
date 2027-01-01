// ==== ml.overfit ====
HZ("xg8",
"Regularisation adds a cost for large weights. High training error means the model can't even fit the data (bias); a large gap between validation and training error means it fits noise (variance). Early stopping keeps the epoch with the best validation loss.",
"The penalty sums the squared weights. The underfit test compares training error with the target; the overfit test looks at the gap <code>val_err − train_err</code>. In <code>early_stop</code>, a new best resets the waiting counter to 0, and the loop breaks once the counter equals patience.",
"Blanks, in order: <code>**</code>, <code>target</code>, <code>train_err</code>, <code>0</code>, <code>&gt;=</code>.");
HZ("ml12",
"k-fold cross-validation splits the data into k parts; each part is the validation set once while the others train. When n isn't divisible by k, the first n mod k folds get one extra item.",
"Walk a <code>start</code> pointer through 0..n−1. Fold i has size n // k plus 1 if i &lt; n % k; its validation indexes are <code>range(start, start + size)</code> and the training indexes are everything outside that block.",
"Loop i in range(k): compute size, build <code>val</code>, build <code>train</code> from indexes before start or at/after start + size, append the pair, advance start by size.");
HZ("ml13",
"High bias (underfitting) shows as high error even on training data; high variance (overfitting) shows as a large gap between validation and training error.",
"Check bias first: if training error is far above what's achievable (more than 1.5 × target), the model is too simple. Only if it fits training data well does the validation gap matter: validation error above 1.5 × training error means variance. Map each diagnosis to its standard fix.",
"<code>diagnose</code>: two <code>if</code> checks in that order, else \"good\". <code>advice</code>: a dict from diagnosis to the fix string, indexed by the argument.");
HZ("ng11",
"A model that memorises the training data has zero training error but can do badly on new points; a simpler model has some training error but generalises. Mean squared error is the average of squared misses.",
"The memoriser's prediction for x is the y of the training point minimising (|x − x_i|, x_i). The line comes from the closed-form slope and intercept. Write one <code>mse(model, data)</code> helper and call it four times.",
"<code>memo(x) = min(train, key=lambda p: (abs(p[0] - x), p[0]))[1]</code>; fit slope and intercept; <code>mse = mean((y - f(x))**2)</code>; return the dict of rounded pairs.");
HZ("ng12",
"Cross-validation estimates generalisation by rotating which fold is held out, so every point is used for validation exactly once. Regularisation strength is a hyperparameter: you choose it by validation error, never by training error.",
"For fold i, the validation indexes are a contiguous block; training is everything else. Fit ridge on the training pairs (means, Sxy, Sxx + λ), predict the block, and record its MSE. A λ's score is the mean over the k folds. Compare candidates by (score, −λ).",
"Build fold blocks as in k-fold (sizes n//k plus one for the first n%k). For each λ: <code>mean(mse(fit(train_part, λ), val_part) for each fold)</code>. Return <code>min(lams, key=lambda l: (scores[l], -l))</code> and the rounded dict.");
// ==== ml.features ====
HZ("xg19",
"Skewed counts are tamed with log(1 + x), which also works at 0. Cyclical features (hour, weekday) are encoded as a point on a circle so the end wraps to the start. Imputing missing values should keep a flag, because missingness itself is often informative.",
"<code>log1p_all</code> uses ln(x), which fails at 0. <code>hour_cycle</code> divides by 12, so the circle repeats twice a day and 0:00 and 12:00 collide. <code>impute</code>'s flag is inverted: it marks the known values.",
"Use <code>math.log1p(x)</code> (or <code>log(1 + x)</code>), divide by 24, and flag with <code>1 if x is None else 0</code>.");
HZ("ng28",
"Feature engineering extracts what a model can use from a raw value: weekday, weekend, hour and month capture weekly and seasonal patterns; 'days since' turns an absolute date into recency.",
"Parse both strings with <code>datetime.strptime(s, \"%Y-%m-%d %H:%M\")</code>. The datetime object gives <code>weekday()</code>, <code>hour</code> and <code>month</code>; subtracting two datetimes gives a timedelta whose <code>.days</code> is the whole-day difference.",
"<code>t = parse(ts)</code>, <code>r = parse(ref)</code>; return <code>{\"dow\": t.weekday(), \"weekend\": int(t.weekday() &gt;= 5), \"hour\": t.hour, \"month\": t.month, \"days_since\": (t - r).days}</code>.");
HZ("za12",
"One-hot encoding turns a category into a vector with a single 1. Target encoding replaces it with the category's average target, smoothed toward the global mean: (n·mean_c + m·global) / (n + m), so rare categories aren't trusted too much.",
"For one-hot, sort the distinct values and build a 0/1 list per value. For target encoding, compute the global mean, group targets by category, and apply the smoothing formula with each group's size and mean.",
"<code>cats = sorted(set(values))</code>, rows <code>[[1 if v == c else 0 for c in cats] for v in values]</code>. Target: <code>g = mean(targets)</code>, group with <code>setdefault</code>, then <code>round((len(ts) * mean(ts) + m * g) / (len(ts) + m), 3)</code> per category.");
HZ("ml26",
"Preprocessing has state (a median, a mean and standard deviation, a list of categories) that must be learned from training data only and reused unchanged on any later data; otherwise test information leaks in and production sees different features than training did.",
"In <code>fit</code>, compute the median of the known ages, impute missing ages with it, compute mean and population standard deviation of the imputed ages (use 1.0 if it's 0), and store the sorted cities. In <code>transform</code>, apply exactly those stored values: impute, scale, and one-hot against the stored city list (unknown cities get all zeros).",
"<code>fit</code>: sorted known ages → median → imputed list → mean, std → <code>self.cities</code>. <code>transform</code>: for each row, impute with <code>self.median</code>, <code>round((age - mean) / std, 3)</code>, then <code>[1.0 if city == c else 0.0 for c in self.cities]</code>.");
HZ("ng29",
"Target encoding is powerful for high-cardinality categories but leaks: a row's own label is part of its category's mean, so the model can memorise. Computing each row's encoding from other folds removes that leak; smoothing pulls rare categories toward the global mean.",
"Make k contiguous folds. For each fold, gather the rows outside it, compute the global mean and per-category sums and counts from them, then encode every row inside the fold with the smoothed formula (or the global mean if its category didn't appear outside).",
"Fold boundaries as in k-fold; for each fold: <code>other = [i not in fold]</code>, <code>g = mean(ys[other])</code>, per-category <code>(sum, count)</code>; for i in fold: <code>(s + m*g) / (c + m)</code> if c else g (note count·mean = sum); round to 3.");
// ==== ml.trees ====
HZ("xg9",
"Gini impurity is 1 − Σ p_k²: 0 for a pure node, 0.5 for a 50/50 binary node. A split must put every row on exactly one side. A leaf predicts the most common label.",
"<code>gini</code> squares the sum of proportions (which is always 1) instead of summing the squares. <code>split</code> uses &lt; and &gt;, so rows exactly at t vanish. <code>leaf</code>'s <code>max</code> over a Counter returns whichever tied label was seen first, not the smallest.",
"Use <code>sum((c / n) ** 2 ...)</code>, change the left test to <code>&lt;= t</code>, and take <code>max(sorted(counts), key=...)</code> so ties go to the smallest label.");
HZ("ml15",
"Entropy is −Σ p·log₂ p over class proportions: 0 when pure, 1 for a 50/50 binary split. Information gain is the parent's entropy minus the size-weighted entropy of the child groups.",
"Write one unrounded helper for entropy using <code>Counter</code>. The child term weights each group's entropy by len(group) / len(labels). Round only the final answers (adding 0.0 turns −0.0 into 0.0).",
"<code>_h(labels) = -sum(c/n * log2(c/n))</code>; <code>entropy</code> rounds it; <code>info_gain = _h(labels) - sum(len(g)/n * _h(g))</code>, rounded to 3.");
HZ("ml14",
"Gini impurity is 1 − Σ p² over class proportions. A split sends x ≤ t left and x &gt; t right; its quality is the size-weighted average of the two sides' impurity. Candidate thresholds sit halfway between consecutive distinct sorted values.",
"Sort the distinct x values and form midpoints. For each, partition the labels, compute the weighted Gini from unrounded values, and keep the lowest; use a strict comparison (with a tiny tolerance) so the earliest threshold wins ties. If there's only one distinct value, no split exists.",
"<code>vals = sorted(set(xs))</code>; for each consecutive pair compute <code>t</code>, the left/right labels and the weighted Gini; track <code>best</code>; return <code>(round(t, 3), round(g, 3))</code> or <code>None</code>.");
HZ("ng13",
"A decision tree is built top-down by greedy splitting: at each node choose the feature and threshold that make the children purest (lowest size-weighted Gini), then recurse on each side. Stopping rules (purity, depth, no improvement) keep it from growing forever.",
"Write <code>gini</code>, a <code>best_split(rows)</code> that scans features and midpoints and returns the lowest (weighted_gini, f, t), and a <code>leaf</code>. In <code>build</code>, return a leaf if the node is pure, depth is used up, there is no split, or the best split's impurity isn't lower than the node's own. Otherwise partition the rows and recurse with max_depth − 1.",
"<code>build</code>: stop checks → <code>best_split</code> → compare with <code>gini(node)</code> → <code>(f, t, build(left, d-1), build(right, d-1))</code>. <code>predict</code>: while the tree is a tuple, go left if <code>x[f] &lt;= t</code> else right; return the leaf label.");
// ==== ml.knn ====
HZ("xg20",
"k-NN predicts from the k most similar training examples: a vote for classification, an average for regression. Euclidean distance (<code>math.dist</code>) measures similarity, so features must be on comparable scales.",
"Sort row indexes by (distance to the query, index) and keep the first k. For the vote, find the largest count among the labels; walking the labels in distance order, the first one with that count is the nearest of the tied labels. Regression divides the target sum by the number of neighbours.",
"Blanks, in order: <code>query</code>, <code>k</code>, <code>values</code>, <code>best</code>, <code>near</code>.");
HZ("ml27",
"k-NN classifies a point by the majority label among its k nearest training examples. <code>math.dist</code> gives Euclidean distance; sorting with the index as a tiebreaker keeps the order stable.",
"Sort training indexes by (distance, index) and keep the first k labels in that order. Count them; if several labels share the top count, the winner is the one that appears first in the distance-ordered list, i.e. the nearest.",
"<code>order = sorted(range(len(train)), key=lambda i: (dist, i))[:k]</code>; <code>labels</code>; <code>counts = Counter(labels)</code>; <code>best = max(counts.values())</code>; return the first label with that count.");
HZ("ml28",
"Naive Bayes scores each class with log P(class) + Σ log P(word | class), assuming words are independent given the class. Laplace smoothing (add 1 to every count) avoids zero probabilities, and logs avoid underflow from multiplying many small numbers.",
"<code>fit</code> stores class counts, per-class word counters and the vocabulary. <code>predict</code> loops over classes in sorted order, starts from the log prior, and adds log((count(w, c) + 1) / (total words in c + |V|)) for each known word; unknown words are skipped. Keep the strictly better score so ties go alphabetically.",
"In <code>fit</code>: <code>Counter(labels)</code>, <code>defaultdict(Counter)</code> updated with split words, vocab as a set. In <code>predict</code>: for c in sorted classes compute the score as above, track the best <code>(score, c)</code> with a strict &gt;, return its class.");
HZ("ng30",
"Hyperparameters must be chosen on data the model didn't see. For k-NN, leave-one-out is cheap and exact: each row is predicted from the rest. Small k follows noise (an isolated mislabelled point wins its neighbourhood); larger k smooths it out.",
"For each row, build the list of other indexes, sort them by (distance, index), keep k, vote, and compare with the row's own label. Repeat for each candidate k and keep the best accuracy, preferring smaller k on ties.",
"<code>others = sorted((j for j in range(n) if j != i), key=...)[:k]</code>; vote with <code>Counter</code> and the nearest-tied rule; accuracy = correct / n. <code>best_k</code>: <code>max(ks, key=lambda k: (acc(k), -k))</code>.");
// ==== ml.kmeans ====
HZ("xg11",
"k-means alternates two steps: assign every point to its nearest centroid, then move every centroid to the mean of its points. Inertia (the within-cluster sum of squares) is the quantity both steps reduce.",
"<code>assign</code> picks the farthest centroid because it uses <code>max</code>. <code>update</code> divides each coordinate sum by the total number of points instead of the cluster's size. <code>inertia</code> always measures against centroid 0 instead of the point's own label.",
"Use <code>min</code> in <code>assign</code>, divide by <code>len(members)</code> in <code>update</code>, and use <code>cents[l]</code> in <code>inertia</code>.");
HZ("ng15",
"Inertia (within-cluster sum of squares) always decreases as k grows, so you can't just pick the minimum. The elbow method looks for diminishing returns: the k after which each extra cluster removes only a little inertia.",
"Measure each drop relative to the first one, which is the biggest improvement you'll see. Walk k from 1 upward; the answer is the first k whose following drop falls below the fraction. The drop after k sits at positions k − 1 and k (k counted from 1).",
"Compute <code>first = inertias[0] - inertias[1]</code>; for <code>k</code> from 1 to <code>len − 1</code>, the drop after k clusters is <code>inertias[k-1] - inertias[k]</code>; return k as soon as that drop is below <code>frac * first</code>. If nothing qualifies, return <code>len(inertias)</code>.");
HZ("ml17",
"Lloyd's algorithm for k-means alternates two steps: assign each point to the nearest centroid, then move each centroid to the mean of its assigned points. It stops when the assignments stop changing.",
"Keep the centroids as floats and the previous labels. Each iteration computes the new labels (nearest centroid, lowest index on ties); if they equal the old ones, you've converged. Otherwise update every centroid that has members; an empty cluster keeps its position.",
"Loop up to <code>max_iter</code>: <code>new = [argmin distance]</code>; break if <code>new == labels</code>; set labels; recompute means per cluster. Return centroids rounded to 2 as tuples, and the labels.");
HZ("za5",
"The silhouette of a point compares a (mean distance to its own cluster's other points) with b (the smallest mean distance to another cluster): s = (b − a) / max(a, b). Near 1 means well clustered, near 0 on a border, negative means probably in the wrong cluster.",
"Group point indexes by label first. For each point, compute a over its cluster-mates (skip points alone in their cluster: s = 0), and b as the minimum over the other clusters of the mean distance to their points. Average s over all points, counting singletons as 0.",
"Build <code>groups</code>; loop over points: <code>own</code> = cluster-mates; if empty continue; <code>a</code> = mean <code>math.dist</code>; <code>b</code> = min over other groups; add <code>(b - a) / max(a, b)</code>; return <code>round(total / len(points), 3)</code>.");
HZ("ng16",
"k-means only finds a local optimum, so initialisation matters. Spreading the initial centroids far apart (k-means++, farthest-first) usually lands in a much better optimum than random starts. After initialisation it's the usual assign/update loop until nothing changes.",
"Initialise with points[0], then repeatedly add the point with the largest distance to its nearest chosen centroid. Then loop: compute labels; stop if they equal the previous labels; otherwise recompute each centroid from its members. Finally sum each point's squared distance to its centroid.",
"<code>cents = [points[0]]</code>; while fewer than k: <code>max(range(n), key=lambda i: (min(d2(p_i, c) for c in cents), -i))</code>. Loop assign/update until labels repeat. Return rounded centroids, labels and inertia.");
// ==== ml.backprop ====
HZ("xg14",
"Backpropagation multiplies local derivatives from the loss backward to each parameter. A weight's gradient is the upstream gradient times the value it multiplied. ReLU passes the gradient through only where its input was positive.",
"Three local derivatives are wrong: the loss derivative has the wrong sign; dL/dh uses w1 instead of w2 (h is multiplied by w2); and dL/dw1 is missing its factor of x (z1 = w1·x + b1).",
"Use <code>2 * (yhat - y)</code>, <code>d_h = d_yhat * p[\"w2\"]</code>, and return <code>\"w1\": d_z1 * x</code>.");
HZ("ng20",
"The chain rule splits dL/dw into dL/dŷ (which is 2(ŷ − y)/n for each example) times dŷ/dw (which is x). Averaging over the batch gives the gradient. A central difference (L(b + h) − L(b − h)) / 2h estimates the same derivative numerically.",
"Compute every prediction and error first. Each weight's gradient sums error × that feature; the bias gradient sums the errors. For the numeric check write a small loss function and evaluate it at b + h and b − h.",
"<code>err = [dot(w, x) + b - y]</code>; <code>dw = [2/n * sum(e * x[j]) for j]</code>; <code>db = 2/n * sum(err)</code>; round. <code>numeric_db</code>: <code>(L(b + h) - L(b - h)) / (2h)</code>, rounded.");
HZ("za8",
"A central difference estimates a partial derivative as (f(x + h·eᵢ) − f(x − h·eᵢ)) / 2h, which is accurate to about h². Comparing it with an analytic gradient (gradient checking) catches backpropagation bugs.",
"For each coordinate, copy x twice, nudge that coordinate up in one copy and down in the other, evaluate f on both, and divide the difference by 2h. In <code>check</code>, compare every analytic component with the numeric one before rounding, using a tolerance scaled by the size of the value.",
"A helper <code>slopes(f, x, h)</code>: loop over i, build <code>a</code> and <code>b</code>, append the central difference. <code>numeric_grad</code> rounds them. <code>check</code>: <code>all(abs(a - n) &lt;= tol * max(1, abs(n)) for a, n in zip(grad_f(x), slopes(f, x, 1e-5)))</code>.");
HZ("ml20",
"Reverse-mode autodiff records, for every operation, its inputs and a local rule for passing gradients back. backward() visits nodes from the output to the inputs (reverse topological order) and applies each rule; a value used twice receives the sum of both contributions.",
"Each operator creates an output Value with its inputs as children and a closure that adds out.grad × (local derivative) to each child's grad: 1 for addition, the other operand's data for multiplication, 1 − tanh² for tanh. Wrap plain numbers in Value so 2 * v and v + 1 work (__radd__, __rmul__).",
"Implement <code>__add__</code>, <code>__mul__</code>, <code>tanh</code> with <code>_backward</code> closures using <code>+=</code>. In <code>backward</code>, build a topological order with a DFS over <code>_prev</code> and a visited set, set <code>self.grad = 1.0</code>, then call <code>_backward</code> on nodes in reverse order.");
// ==== ml.cnn ====
HZ("xg15",
"A convolution applies the same small kernel at every position: shared weights detect the same pattern anywhere. Padding keeps edges in play; stride skips positions and shrinks the output. Pooling keeps the strongest response in each window.",
"The output length divides the slidable length by the stride. Padding adds <code>pad</code> zeros on the right as well as the left. Output i reads the padded signal starting at <code>i × stride</code>. Non-overlapping pooling windows step by <code>size</code>. ReLU is the max of 0 and x.",
"Blanks, in order: <code>stride</code>, <code>pad</code>, <code>stride</code>, <code>size</code>, <code>max</code>.");
HZ("ng21",
"Stacking small kernels grows the area each output depends on. A layer with kernel k adds k − 1 input steps to the receptive field, but each step is measured in the previous layer's spacing (the jump), and strides multiply that spacing.",
"Keep two numbers: the receptive field r and the jump (the input distance between neighbouring outputs). For each layer, grow r by (k − 1) times the current jump, then multiply the jump by the layer's stride. Order matters: use the jump from before the stride.",
"<code>r, jump = 1, 1</code>; for <code>k, s</code> in layers: <code>r += (k - 1) * jump</code>; <code>jump *= s</code>; return <code>(r, jump)</code>.");
HZ("za9",
"Output size of a conv or pool layer: floor((n + 2·pad − dilation·(k − 1) − 1) / stride) + 1. A conv layer has c_in · c_out · k · k weights plus c_out biases; pooling layers have no parameters and keep the channel count.",
"Track the current height and channel count, starting from h and 3. For a conv layer, add its parameters using the current channels, then update height and channels. For a pool layer, only the height changes (no padding, dilation 1).",
"Write <code>out_size</code> and <code>conv_params</code> from the formulas. In <code>network</code>, loop over layers, branching on the first element, and return <code>(h, c, params)</code>.");
HZ("ml21",
"Deep-learning convolution slides the kernel (without flipping it) across the image, multiplying overlapping entries and summing. Padding adds zeros around the border; stride skips positions. Max pooling takes the maximum of each window. The output size is (n + 2p − k) // s + 1.",
"First build a padded copy of the image. The output has <code>out_size</code> rows and columns; output (i, j) reads the window whose top-left corner is (i·stride, j·stride). For pooling, step through the image in blocks of <code>size</code> and take each block's max.",
"Write <code>out_size</code>; in <code>conv2d</code> create the zero-padded grid, compute oh and ow, and fill each output with the double sum over kernel offsets; in <code>maxpool</code> use ranges stepping by <code>size</code>.");
HZ("ng22",
"A convolution filter spans all input channels: it's a C × k × k block of weights, and it produces one output channel. A layer with F filters produces F channels. The output height is H − k + 1 with no padding and stride 1. ReLU follows.",
"Read C, H, W from the image and k from the filter. For each filter, for each output position (i, j), add the bias to the sum of filter × image over every channel c and kernel offset (a, b), then clamp at 0. <code>shape</code> descends into the first element while the value is a list.",
"Nested comprehension: <code>[[[relu(bias + sum(...)) for j in range(W - k + 1)] for i in range(H - k + 1)] for filt, bias in zip(filters, biases)]</code>. <code>shape</code>: loop <code>while isinstance(t, list)</code>, append <code>len(t)</code>, set <code>t = t[0]</code>.");
// ==== ml.rnn ====
HZ("xg21",
"An RNN carries a hidden state from step to step: each new state mixes the current input with the previous state through the same weights, so the number of parameters doesn't grow with the sequence length.",
"The step multiplies the previous state <code>h</code> by w_h. Unrolling starts with h = 0.0 and outputs w_y times the current h. Parameter count: W_x is h × x, W_h is h × h, b_h is h; the output layer is y × h plus y biases.",
"Blanks, in order: <code>h</code>, <code>0.0</code>, <code>h</code>, <code>h_dim</code>, <code>y_dim</code>.");
HZ("ng31",
"Gated recurrent cells keep the RNN recipe but compute several gates, each a full set of weights reading the input and the previous hidden state. Counting parameters per block and multiplying by the number of blocks gives the layer size.",
"Write the per-block count once: h·x + h·h + h. A plain RNN has one block, a GRU three, an LSTM four. <code>compare</code> just calls the first function for each kind.",
"<code>blocks = {\"rnn\": 1, \"gru\": 3, \"lstm\": 4}[kind]</code>; return <code>blocks * (h*x + h*h + h)</code>; <code>compare</code> builds the dict with a comprehension.");
HZ("ml29",
"A scalar RNN updates h_t = tanh(w_x·x_t + w_h·h_{t−1} + b) from h_0 = 0. The derivative of h_t with respect to h_{t−1} is w_h·(1 − h_t²), so the influence of h_1 on h_T is the product of those factors for t = 2..T.",
"Write one helper that returns the unrounded hidden states. <code>rnn</code> rounds them. <code>grad_through_time</code> multiplies w_h·(1 − h²) over every state after the first. With |w_h| &lt; 1 and saturated tanh, the product shrinks fast: vanishing gradients.",
"<code>_states</code> loops over xs updating h and collecting it; <code>rnn</code> returns <code>[round(h, 4)]</code>; <code>grad_through_time</code>: <code>g = 1.0</code>, for h in states[1:]: <code>g *= w_h * (1 - h * h)</code>; return <code>round(g, 6)</code>.");
HZ("za13",
"An LSTM step computes three sigmoid gates (input i, forget f, output o) and a tanh candidate g from the input and previous hidden state; then c′ = f·c + i·g and h′ = o·tanh(c′). The cell state c is the long-term memory that the forget gate preserves.",
"For each gate, compute w_x·x + w_h·h + b using its weights from the dict. Apply sigmoid to i, f, o and tanh to g. Update c first, then h from the new c. For <code>run</code>, start with h = c = 0 and record h after each input.",
"Write <code>sig</code> and an unrounded <code>_step</code> returning (h′, c′); <code>lstm_step</code> rounds to 4; <code>run</code> loops over xs with <code>h, c = _step(x, h, c, W)</code> and appends <code>round(h, 4)</code>.");
