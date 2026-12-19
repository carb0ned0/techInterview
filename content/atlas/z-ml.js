// Machine learning, in the lesson layout: the opening problem (hook), objectives, level names, common mistakes,
// Test yourself (multiple choice, output and code questions), the Learn exercise, summary, glossary, extra
// interview questions, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "StatQuest with Josh Starmer": { w: "Josh Starmer, a former genetics and biostatistics researcher at UNC Chapel Hill, explains statistics and machine learning one small step at a time; author of The StatQuest Illustrated Guide to Machine Learning.",
    l: [["StatQuest video index", "https://statquest.org/video-index/", "every StatQuest video, grouped by topic"]] },
  "Andrej Karpathy": { w: "a founding member of OpenAI and former director of AI at Tesla who created Stanford's CS231n course; his Neural Networks: Zero to Hero series builds everything from scratch in code.",
    l: [["Neural Networks: Zero to Hero", "https://karpathy.ai/zero-to-hero.html", "the full free course, from backprop to GPT"], ["micrograd on GitHub", "https://github.com/karpathy/micrograd", "a tiny autograd engine in about 100 lines"]] },
  "Artificial Intelligence - All in One": { w: "a channel that re-hosts complete university lecture series; the lecture used here is from Stanford's Mining Massive Datasets course by Jure Leskovec, Anand Rajaraman and Jeff Ullman.",
    l: [["Mining of Massive Datasets (free book)", "http://www.mmds.org/", "the course textbook; chapter 9 covers recommender systems"]] }
});
{
MORE({id:"ml.intro",
hook:{s:`<p>Your team's spam filter is 400 hand-written rules: "subject contains FREE", "more than three exclamation marks", "sender domain ends in .xyz". Every week spammers change their wording and someone adds ten more rules. Meanwhile you have two million emails that users already marked as spam or not spam.</p>`,
 q:`Could the computer write the rules itself from those labelled emails, and how would you know whether its rules are any good?`,
 a:`machine learning learns the mapping from examples instead of hand-written rules. You'll learn the kinds of learning (supervised, unsupervised, self-supervised, reinforcement), the train/validation/test workflow, and why every model is compared with a baseline.`},
obj:["Tell supervised, unsupervised, self-supervised and reinforcement learning apart, with an example of each","Describe the ML workflow from problem and metric to deployment and monitoring","Split data correctly, compute a baseline, and spot data leakage"],
lvn:["Learn from examples","Split and baseline","Leakage and honesty"],
pit:["Evaluating on the data the model was trained or tuned on, which reports memorisation as skill.","Celebrating 99% accuracy on a problem where 99% of examples belong to one class: the 'always say no' baseline scores the same.","Using features that are only known after the thing you predict (a refund flag to predict churn): perfect offline, useless in production.","Reaching for a complex model before a simple baseline shows whether the problem is learnable at all."],
mcq:[["A model predicts a house's sale price from its size and location, trained on past sales. What kind of task is it?",["Unsupervised clustering","Supervised regression","Supervised classification","Reinforcement learning"],1,"Each training example has a known answer (the price), so it's supervised; the answer is a number, so it's regression. Predicting a category (spam / not spam) would be classification."],
 ["A language model is trained to predict the next word of billions of web pages. Nobody labelled anything. What kind of learning is that?",["Supervised, with human labels","Self-supervised: the labels come from the data itself","Reinforcement learning","Clustering"],1,"The next word is already in the text, so the data supplies its own labels. That's self-supervised learning, the way LLMs are pretrained."],
 ["Why keep a test set that you never use for tuning?",["To make training faster","Because choices tuned on validation data fit that data a little; only untouched data gives an honest final score","Test sets are only needed for neural networks"],1,"Every decision you make by looking at validation scores leaks a bit of information. The test set, used once at the end, estimates how the model will do on new data."],
 ["A fraud model scores 99.5% accuracy. Fraud is 0.5% of transactions. What should you conclude?",["It's excellent","Nothing yet: always predicting 'not fraud' also scores 99.5%, so compare with that baseline and look at precision and recall","It must be overfitting"],1,"With imbalanced classes accuracy hides everything. The majority-class baseline sets the bar; for fraud you'd look at how many frauds are caught (recall) and how many alerts are real (precision)."],
 {k:"out",code:R`from collections import Counter
train = ["ham", "spam", "ham", "ham"]
test = ["spam", "ham", "ham", "spam", "ham"]
guess = Counter(train).most_common(1)[0][0]
acc = sum(y == guess for y in test) / len(test)
print(guess, acc)`,a:"ham 0.6",why:"The majority-class baseline learns one thing from the training labels: the most common one, <code>ham</code>. Predicting <code>ham</code> for every test email is right 3 times out of 5. Any real spam model has to beat 0.6."},
 {k:"out",code:R`rows = list(range(10))
n_test = round(len(rows) * 0.2)
train, test = rows[:len(rows) - n_test], rows[len(rows) - n_test:]
print(len(train), test)`,a:"8 [8, 9]",why:"20% of 10 rows is 2, so the last two rows form the test set and the first eight are for training. Splitting by position assumes the rows were shuffled first (or are in time order, if you want to test on the future)."},
 {k:"val",q:"This code \"learns\" a height threshold (predict 1 when height ≥ t) by trying every height. Which threshold <code>best</code> does it pick?",code:R`data = [(150, 0), (160, 0), (165, 1), (170, 0), (180, 1), (185, 1)]

def acc(t):
    return sum((h >= t) == bool(y) for h, y in data)

best = max(sorted({h for h, _ in data}), key=acc)`,a:"165",ev:"best",why:"Thresholds 165 and 180 both get 5 of 6 right (each misclassifies one example); <code>max</code> returns the first of the tied values in the order it sees them, so 165. This is learning in its simplest form: search a family of models for the one that fits the training data best."},
 {k:"pick",q:"A model predicts whether a customer will cancel next month. Which feature leaks the answer?",code:R`row = {
    "plan": "basic",
    "logins_last_30d": 3,
    "support_tickets": 2,
    "cancellation_reason": "price",
}`,o:["line 2: plan","line 3: logins_last_30d","line 4: support_tickets","line 5: cancellation_reason"],a:3,why:"A cancellation reason only exists after the customer has cancelled. Training with it gives near-perfect offline scores and a model that can't work in production, where the value is always missing. That's data leakage."}],
sum:`<p>Machine learning builds a model from examples instead of hand-written rules. <b>Supervised</b> learning maps inputs to known answers (classification for categories, regression for numbers); <b>unsupervised</b> learning finds structure without labels; <b>self-supervised</b> learning makes labels from the data itself (next-word prediction for LLMs); <b>reinforcement</b> learning learns actions from rewards.</p><p>The workflow matters as much as the algorithm: define the goal and metric, split data into train, validation and test, compute a baseline, train, evaluate on held-out data, then deploy and monitor. Most failures in practice come from leakage, a bad split or a missing baseline, not from picking the wrong model.</p>`,
gl:[["supervised learning","Learning a mapping from inputs to known answers (labels)."],["unsupervised learning","Finding structure, such as clusters, in data without labels."],["self-supervised learning","Creating labels from the data itself, like predicting a hidden word."],["reinforcement learning","Learning which actions to take from rewards received over time."],["training / validation / test set","Data used to fit the model, to choose between models, and to report the final score once."],["baseline","The score of a trivial model (such as always predicting the majority class) that any real model must beat."],["data leakage","Information in the training features that wouldn't be available at prediction time, making offline scores too good."]],
q:[{q:"What is data leakage? Give two examples and say how you'd catch them.",a:`<p>Leakage is when training data contains information that won't exist when the model is used, so offline scores are too optimistic. Examples: a feature recorded after the outcome (a refund flag when predicting churn); fitting a scaler or encoder on the whole dataset before splitting; random splits of time-series data so the model trains on the future; the same user appearing in both train and test.</p><p>Catch it by checking when each feature becomes known, splitting by time or by user, fitting preprocessing inside the training fold only, and being suspicious of any score that looks too good or any single feature with huge importance.</p>`},
 {q:"Your manager says \"use AI to reduce churn\". How do you start?",a:`<p>Turn it into a concrete problem: who counts as churned, over what window, and what action will the prediction drive (a discount, a call)? Pick a metric tied to that action, such as precision among the top 5% of risk scores if the retention team can call 500 people a week.</p><p>Then check the data (labels, history, which features exist at prediction time), build a baseline (a rule like "no login for 14 days"), and only then try models. Finally plan how to measure real impact: an A/B test of the intervention, not just offline accuracy.</p>`}],
exr:"xg1",
vbest:{y:"Gv9_4yMHFhI",t:"A Gentle Introduction to Machine Learning",c:"StatQuest with Josh Starmer",m:"12:45"},
vmore:[["Stanford CS229: Machine Learning, Lecture 1 (Andrew Ng) (video)","https://www.youtube.com/watch?v=jGwO_UgTS7I","the classic university course's first lecture; opens on YouTube"],["Machine Learning Fundamentals: Bias and Variance (video)","https://www.youtube.com/watch?v=EuBBz3bI-aA","StatQuest's next step: why models fail on new data"]]});

MORE({id:"ml.linalg",
hook:{s:`<p>Your movie recommender stores every film as a list of 128 numbers and every user's taste as another list of 128 numbers. To score a batch of 32 users against all films you call <code>users @ films</code>, and PyTorch stops with <code>RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x128 and 5000x128)</code>.</p>`,
 q:`What are these lists of numbers, what does multiplying them mean, and why do the shapes have to line up?`,
 a:`vectors, dot products, norms and matrix multiplication are the language of ML. You'll learn what each operation means (similarity, weighted sums, transformations), how shapes work, and where eigenvectors show up.`},
obj:["Compute dot products, norms and cosine similarity, and explain what each measures","Multiply matrices, predict the output shape, and explain why a neural layer is X·W + b","Explain eigenvectors as directions a matrix only stretches, and where ML uses them (PCA, low-rank methods)"],
lvn:["Vectors and dots","Matrices and shapes","Eigen-directions"],
pit:["Multiplying (32 × 128) by (5000 × 128) without transposing: the inner sizes must match, so you need the second matrix's transpose.","Comparing embeddings with the raw dot product when their lengths differ a lot; cosine similarity removes length.","Confusing element-wise multiplication (<code>*</code> in NumPy) with matrix multiplication (<code>@</code>).","Mixing up the L1 norm (sum of absolute values) and the L2 norm (square root of the sum of squares)."],
mcq:[["X has shape (32, 128) and W has shape (128, 10). What is the shape of X·W?",["(128, 128)","(32, 10)","(10, 32)","It can't be multiplied"],1,"The inner sizes (128 and 128) match and disappear; the outer ones remain: 32 rows (one per example) and 10 columns (one per output)."],
 ["Two document embeddings point in the same direction but one is twice as long. What is their cosine similarity?",["0.5","1","2","It depends on the dimension"],1,"Cosine similarity only measures the angle. Scaling a vector doesn't change its direction, so the cosine is 1. That's why it's preferred when vector lengths vary for reasons unrelated to meaning."],
 ["Why are GPUs so good for deep learning?",["They store more data","A neural network is mostly matrix multiplications, which are millions of independent multiply-adds a GPU runs in parallel","They run Python faster"],1,"Every output entry of a matrix product is an independent dot product, so thousands of cores can work at once."],
 ["What does an eigenvector of a matrix A satisfy?",["A·v = 0","A·v = λ·v: A only stretches or flips it, without changing its direction","v is perpendicular to every row of A"],1,"Eigenvectors are the directions a transformation leaves pointing the same way. For a covariance matrix, the top eigenvector is the direction of greatest variance, which is PCA's first component."],
 {k:"out",code:R`import math
a, b = [3, 4], [4, 3]
dot = sum(x * y for x, y in zip(a, b))
na = math.sqrt(sum(x * x for x in a))
nb = math.sqrt(sum(x * x for x in b))
print(dot, na, round(dot / (na * nb), 2))`,a:"24 5.0 0.96",why:"The dot product is 3·4 + 4·3 = 24. Both vectors have length 5 (a 3-4-5 triangle). The cosine is 24 / 25 = 0.96: nearly the same direction."},
 {k:"out",code:R`A = [[1, 2], [3, 4], [5, 6]]
B = [[1, 0, 2], [0, 1, 1]]
C = [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]
print(len(C), len(C[0]), C[0])`,a:"3 3 [1, 2, 4]",why:"A is 3 × 2 and B is 2 × 3, so A·B is 3 × 3. The first row is [1, 2] dotted with each column of B: [1, 0] → 1, [0, 1] → 2, [2, 1] → 4."},
 {k:"val",q:"What is <code>l1 - l2</code>, the L1 norm minus the L2 norm of <code>v</code>?",code:R`v = [3, -4]
l1 = sum(abs(x) for x in v)
l2 = sum(x * x for x in v) ** 0.5`,a:["2","2.0"],ev:"l1 - l2",why:"L1 = |3| + |−4| = 7; L2 = √(9 + 16) = 5; the difference is 2.0. L1 penalties (Lasso) push weights to exactly zero; L2 penalties (Ridge) shrink them smoothly."},
 {k:"pick",q:"This layer should compute one output per column of W. Which line is wrong?",code:R`def layer(x, W, b):
    out = []
    for j, col in enumerate(W):
        z = sum(xi * wi for xi, wi in zip(x, col)) + b[j]
        out.append(max(0, z))
    return out`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Iterating over <code>W</code> walks its rows, not its columns. Line 3 should loop over <code>zip(*W)</code>. With a square W the code even runs and silently computes the wrong thing."}],
sum:`<p>A <b>vector</b> is a list of numbers describing one thing (a house, a word, a user). The <b>dot product</b> is a weighted sum and a similarity score; dividing by both lengths gives <b>cosine similarity</b>, the standard way to compare embeddings. A <b>matrix</b> holds a dataset (rows × features) or a layer's weights, and <b>matrix multiplication</b> applies a layer to a whole batch at once: (batch × in) · (in × out) → (batch × out).</p><p>Norms measure size (L1 for sparsity penalties, L2 for distance), and <b>eigenvectors</b> are the directions a matrix only stretches, which is how PCA finds the axes of greatest variance. In practice most bugs are shape mismatches: always know the shape of every array.</p>`,
gl:[["vector","An ordered list of numbers, such as a data point or an embedding."],["dot product","The sum of element-wise products; a weighted sum and an (unnormalised) similarity."],["cosine similarity","The dot product divided by both vectors' lengths: the cosine of the angle between them."],["matrix multiplication","Combining an (n × k) and a (k × m) matrix into (n × m); entry (i, j) is row i dotted with column j."],["norm","A vector's size: L2 is the Euclidean length, L1 the sum of absolute values."],["transpose","A matrix with rows and columns swapped."],["eigenvector","A direction that a matrix only scales (by its eigenvalue) without rotating."]],
q:[{q:"What is the difference between element-wise multiplication and matrix multiplication? When do you use each in a neural network?",a:`<p>Element-wise multiplication multiplies matching entries of two same-shaped arrays (<code>a * b</code>); matrix multiplication combines rows with columns (<code>a @ b</code>) and changes the shape. A dense layer is a matrix multiplication (inputs @ weights). Element-wise products appear in gates (an LSTM's forget gate times the cell state), masks, dropout and attention-weighting.</p>`},
 {q:"How many multiply-adds does multiplying an (n × k) matrix by a (k × m) matrix take, and why does that matter for LLMs?",a:`<p>n·k·m: each of the n·m output entries is a dot product of length k. For a transformer layer with hidden size d, the projections cost on the order of d² per token, so doubling d roughly quadruples the compute. That's why model size, batch size and sequence length dominate training and inference cost, and why GPUs built for dense matrix products are essential.</p>`}],
exr:"xg2",
vbest:{y:"fNk_zzaMoSs",t:"Vectors | Chapter 1, Essence of linear algebra",c:"3Blue1Brown",m:"9:52"},
vmore:[["Dot products and duality | Chapter 9 (video)","https://www.youtube.com/watch?v=LyGKycYT2v0","why the dot product measures alignment"],["Essence of linear algebra (series page)","https://www.3blue1brown.com/topics/linear-algebra","all chapters, including matrix multiplication and eigenvectors"]]});

MORE({id:"ml.probability",
hook:{s:`<p>An airport scanner catches 99% of real threats and wrongly flags only 1% of harmless bags. Real threats are about one bag in a million. The alarm goes off on your bag, and the officer says "this machine is 99% accurate".</p>`,
 q:`How likely is it that your bag really contains a threat?`,
 a:`probability lets you reason about uncertainty, and Bayes' rule says the answer is tiny because the base rate dominates. You'll learn distributions, expectation and variance, Bayes' rule, maximum likelihood, and how these ideas sit underneath every ML loss function.`},
obj:["Apply Bayes' rule and explain why base rates matter","Use the common distributions (Bernoulli, binomial, normal) and compute means, variances and probabilities","Explain maximum likelihood estimation and how minimising cross-entropy maximises likelihood"],
lvn:["Chance and Bayes","Distributions and MLE","Updating beliefs"],
pit:["Confusing P(positive | disease) with P(disease | positive): ignoring the base rate.","Reading a p-value as the probability that the null hypothesis is true; it's the probability of data this extreme if the null were true.","Dividing by n instead of n − 1 for a sample variance (and vice versa) without knowing which one you need.","Treating correlated events as independent, so that multiplied probabilities come out far too small."],
mcq:[["A disease affects 1 in 1,000 people. A test catches 99% of cases and has a 1% false positive rate. Roughly how likely is a positive tester to be sick?",["99%","About 9%","50%","1%"],1,"Out of 100,000 people, 100 are sick and 99 test positive; of the 99,900 healthy, about 999 test positive. So 99 / (99 + 999) ≈ 9%. The base rate dominates."],
 ["You flip a coin 10 times and see 7 heads. What is the maximum-likelihood estimate of P(heads)?",["0.5","0.7","0.35","It can't be estimated from 10 flips"],1,"The likelihood θ⁷(1 − θ)³ is largest at θ = 7/10. MLE picks the parameter that makes the observed data most probable."],
 ["What does the central limit theorem say?",["Every dataset is normally distributed","The mean of many independent samples is approximately normally distributed, whatever the original distribution","Large samples have no variance"],1,"Averages of many independent draws tend toward a normal distribution with spread σ/√n. That's why confidence intervals and A/B tests can use normal approximations."],
 ["How is minimising cross-entropy loss related to probability?",["It isn't","Minimising cross-entropy is the same as maximising the likelihood of the training labels under the model","It maximises the model's accuracy directly"],1,"Cross-entropy is the negative log-likelihood of the true labels. Lowering it raises the probability the model assigns to what really happened."],
 {k:"out",code:R`prior = 0.001
sens, fpr = 0.99, 0.01
p_pos = sens * prior + fpr * (1 - prior)
print(round(sens * prior / p_pos, 3))`,a:"0.09",why:"P(sick | positive) = 0.00099 / (0.00099 + 0.00999) ≈ 0.090. Bayes' rule in three lines: the evidence term adds true and false positives."},
 {k:"out",code:R`import math
n, p = 4, 0.5
probs = [math.comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n + 1)]
print(probs)
print(sum(k * q for k, q in enumerate(probs)))`,a:"[0.0625, 0.25, 0.375, 0.25, 0.0625]\n2.0",why:"The number of heads in 4 fair flips is binomial: C(4, k)/16 for k = 0..4. The probabilities sum to 1 and the expected value is n·p = 2."},
 {k:"val",q:"What is the expected value <code>ev</code> of this loaded die?",code:R`probs = {1: 0.1, 2: 0.1, 3: 0.1, 4: 0.1, 5: 0.1, 6: 0.5}
ev = sum(face * p for face, p in probs.items())`,a:["4.5","4.50"],ev:"round(ev, 2)",why:"0.1 × (1 + 2 + 3 + 4 + 5) + 0.5 × 6 = 1.5 + 3 = 4.5. Expectation weighs each outcome by its probability."},
 {k:"pick",q:"This should compute the <b>sample</b> variance of a small sample. Which line is wrong?",code:R`def sample_var(xs):
    n = len(xs)
    mean = sum(xs) / n
    squares = [(x - mean) ** 2 for x in xs]
    return sum(squares) / n`,o:["line 2","line 3","line 4","line 5"],a:3,why:"The sample variance divides by n − 1 (Bessel's correction), because deviations from the sample's own mean are slightly too small. Dividing by n gives the population variance."}],
sum:`<p>Probability describes uncertainty. <b>Distributions</b> say how likely each outcome is (Bernoulli for one yes/no, binomial for counts, normal for sums and averages); <b>expectation</b> and <b>variance</b> summarise their centre and spread. <b>Bayes' rule</b>, P(H | E) = P(E | H)·P(H) / P(E), updates a belief with evidence, and the prior (the base rate) often matters more than the test's accuracy.</p><p>Learning is estimation: <b>maximum likelihood</b> picks the parameters that make the observed data most probable, and minimising cross-entropy is exactly that. Model outputs are probabilities to calibrate and threshold, not certainties, and correlation in data never proves causation.</p>`,
gl:[["probability distribution","A rule giving how likely each possible outcome is."],["expectation","The probability-weighted average outcome."],["variance","The expected squared distance from the mean; its square root is the standard deviation."],["Bayes' rule","P(H | E) = P(E | H)·P(H) / P(E): how evidence updates a belief."],["prior / posterior","The belief before seeing evidence, and the updated belief after."],["likelihood","How probable the observed data is under a given parameter value."],["maximum likelihood estimation","Choosing parameters that make the observed data most probable."],["central limit theorem","Averages of many independent samples are approximately normally distributed."]],
q:[{q:"What is the difference between a probability and a likelihood?",a:`<p>A probability fixes the parameters and asks how likely different data are: given a fair coin, P(7 heads in 10) ≈ 0.117. A likelihood fixes the observed data and asks how well different parameter values explain it: L(θ) = θ⁷(1 − θ)³. Likelihoods over θ don't need to sum to 1; we only compare them, and maximum likelihood picks the best θ.</p>`},
 {q:"Explain the central limit theorem and why it matters for A/B testing.",a:`<p>The CLT says the mean of n independent samples is approximately normal with standard deviation σ/√n, regardless of the original distribution (if its variance is finite). In an A/B test each group's conversion rate is a mean of many 0/1 outcomes, so the difference between groups is approximately normal. That lets you compute z-scores, p-values and confidence intervals, and shows why the noise shrinks only with the square root of the sample size.</p>`}],
exr:"xg3",
vbest:{y:"HZGCoVF3YvM",t:"Bayes theorem, the geometry of changing beliefs",c:"3Blue1Brown",m:"15:11"},
vmore:[["The quick proof of Bayes' theorem (video)","https://www.youtube.com/watch?v=U_85TaXbeIo","the same idea in under four minutes"],["Bayes' Theorem, Clearly Explained (StatQuest, video)","https://www.youtube.com/watch?v=9wCnvr7Xw4E","a second, step-by-step explanation"]]});

MORE({id:"ml.linreg",
hook:{s:`<p>You fit a line to predict house prices from size, bedrooms and bathrooms. It predicts well, but one coefficient says each extra bedroom <i>lowers</i> the price by $12,000. The product manager wants to put "bedrooms hurt value" in a report.</p>`,
 q:`How does linear regression find its coefficients, and when can you trust what they say?`,
 a:`linear regression fits the line that minimises squared error. You'll learn the closed-form solution and gradient descent, R² and the error metrics, regularisation (Ridge and Lasso), and why correlated features make coefficients misleading.`},
obj:["Fit a line by least squares (closed form) and explain what it minimises","Evaluate a regression with MAE, RMSE and R², and read residuals","Explain Ridge and Lasso regularisation and how correlated features (multicollinearity) distort coefficients"],
lvn:["Fit a line","Measure the fit","Regularise it"],
pit:["Reading a coefficient as a causal effect when features are correlated: size and bedrooms move together, so their coefficients share the credit unpredictably.","Judging the model by R² on training data only; a high R² can still mean poor predictions on new data.","Forgetting to scale features before Ridge or Lasso, so the penalty hits features unevenly.","Extrapolating far outside the range of the training x values."],
mcq:[["What does ordinary least squares minimise?",["The sum of absolute errors","The sum of squared errors between predictions and targets","The number of wrong predictions","The size of the coefficients"],1,"Squaring makes errors positive and punishes big misses more. Its closed form is slope = Sxy / Sxx; MAE (absolute errors) would be more robust to outliers but has no simple closed form."],
 ["What does an R² of 0 mean on the training data?",["Perfect predictions","The model does no better than always predicting the mean of y","The model is always wrong","The slope is 1"],1,"R² = 1 − SS_res / SS_tot. If the model's squared error equals that of predicting the mean, the ratio is 1 and R² is 0."],
 ["You want a model that ignores most of 500 features. Which regularisation helps most?",["Ridge (L2)","Lasso (L1)","No regularisation","Adding more features"],1,"The L1 penalty pushes many coefficients to exactly zero, so Lasso performs feature selection. Ridge shrinks all coefficients but rarely makes them zero."],
 ["Size and bedrooms are strongly correlated. What happens to their coefficients?",["Nothing","They become unstable: small data changes swing them, and signs can flip, while predictions stay fine","Both become zero","The model can't be fitted"],1,"With multicollinearity many coefficient combinations fit almost equally well. Predictions are stable; individual coefficients aren't interpretable. Ridge, dropping one feature, or combining them helps."],
 {k:"out",code:R`xs = [1, 2, 3, 4]
ys = [2, 4, 5, 8]
mx, my = sum(xs) / 4, sum(ys) / 4
slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
print(slope, my - slope * mx)`,a:"1.9 0.0",why:"x̄ = 2.5, ȳ = 4.75; Sxy = 9.5 and Sxx = 5, so the slope is 1.9 and the intercept is 4.75 − 1.9 × 2.5 = 0.0. The fitted line always passes through (x̄, ȳ)."},
 {k:"out",code:R`ys = [3, 5, 7, 10]
preds = [3, 5, 7, 9]
errs = [y - p for y, p in zip(ys, preds)]
mae = sum(abs(e) for e in errs) / len(errs)
rmse = (sum(e * e for e in errs) / len(errs)) ** 0.5
print(mae, rmse)`,a:"0.25 0.5",why:"Only the last prediction misses, by 1. MAE averages absolute errors (1 / 4); RMSE takes the square root of the mean squared error (√0.25). RMSE is larger whenever errors are uneven, because it emphasises big misses."},
 {k:"val",q:"What is <code>r2</code>, rounded to 2 decimals?",code:R`ys = [1, 2, 3, 4]
preds = [1.5, 1.5, 3.5, 3.5]
my = sum(ys) / len(ys)
ss_res = sum((y - p) ** 2 for y, p in zip(ys, preds))
ss_tot = sum((y - my) ** 2 for y in ys)
r2 = 1 - ss_res / ss_tot`,a:"0.8",ev:"round(r2, 2)",why:"SS_res = 4 × 0.25 = 1; SS_tot = 2.25 + 0.25 + 0.25 + 2.25 = 5. R² = 1 − 1/5 = 0.8: the model explains 80% of the variance in y."},
 {k:"pick",q:"Which line makes this least-squares fit wrong?",code:R`def fit(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    slope = sxy / sxx
    return slope, mx - slope * my`,o:["line 4","line 5","line 6","line 7"],a:3,why:"The intercept is ȳ − slope·x̄, so that the line passes through the point of means. Line 7 swaps x̄ and ȳ."}],
sum:`<p>Linear regression predicts ŷ = w·x + b and chooses w and b to minimise the sum of <b>squared errors</b>. With one feature the answer has a closed form (slope = Sxy / Sxx, intercept through the means); with many it's the normal equations, or gradient descent at scale. Evaluate with <b>MAE</b> (typical error), <b>RMSE</b> (punishes big misses) and <b>R²</b> (share of variance explained), always on held-out data, and look at residuals for patterns the line misses.</p><p><b>Regularisation</b> adds a penalty on coefficient size: <b>Ridge</b> (L2) shrinks them, <b>Lasso</b> (L1) zeroes many out. When features are correlated, predictions can be good while individual coefficients are unstable, so don't read them as causal effects.</p>`,
gl:[["least squares","Choosing parameters that minimise the sum of squared residuals."],["residual","The difference between a true value and the model's prediction."],["R² (coefficient of determination)","1 − SS_res / SS_tot: the fraction of variance in y the model explains."],["RMSE","Root mean squared error; in the units of y, sensitive to large errors."],["MAE","Mean absolute error; the typical size of a miss, robust to outliers."],["Ridge (L2) regularisation","Adds λ·Σw² to the loss, shrinking coefficients."],["Lasso (L1) regularisation","Adds λ·Σ|w| to the loss, setting some coefficients exactly to zero."],["multicollinearity","Strong correlation between features, which makes individual coefficients unstable."]],
q:[{q:"Derive the closed-form slope for simple linear regression.",a:`<p>Minimise L = Σ(y − (w·x + b))². Setting ∂L/∂b = 0 gives b = ȳ − w·x̄, so the line passes through the means. Substituting and setting ∂L/∂w = 0 gives w = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)², the covariance of x and y over the variance of x. In matrix form for many features: w = (XᵀX)⁻¹Xᵀy, the normal equations.</p>`},
 {q:"When would you prefer gradient descent over the closed-form solution for linear regression?",a:`<p>The normal equations need XᵀX (d × d) and its inverse, which costs about O(n·d² + d³): fine for a few thousand features, too slow or memory-hungry for millions, and numerically fragile when features are nearly collinear. Gradient descent (or SGD on mini-batches) scales to huge n and d, works with data streamed from disk, and extends to models with no closed form, such as logistic regression and neural networks.</p>`}],
exr:"xg4",
vbest:{y:"7ArmBVF2dCs",t:"Linear Regression, Clearly Explained!!!",c:"StatQuest with Josh Starmer",m:"27:27"},
vmore:[["The Essence of Linear Regression (video)","https://www.youtube.com/watch?v=aFDOzpTeg0s","how regression, t-tests and ANOVA are the same idea"],["Gradient Descent, Step-by-Step (video)","https://www.youtube.com/watch?v=sDv4f4s2SB8","fitting the same line iteratively"]]});

MORE({id:"ml.gd",
hook:{s:`<p>You start training a model. With learning rate 0.1 the loss prints <code>2.31, 5.87, 41.2, 3.1e4, nan</code>. With 0.0001 it prints <code>2.31, 2.31, 2.30, 2.30</code> for an hour. A colleague changes it to 0.003 and adds "momentum 0.9", and the loss falls smoothly.</p>`,
 q:`How does gradient descent move toward a minimum, and why does one number decide between exploding, crawling and working?`,
 a:`gradient descent repeatedly steps against the gradient of the loss. You'll learn the update rule, how the learning rate controls stability, batch vs mini-batch vs stochastic updates, and how momentum and Adam speed things up.`},
obj:["Write the gradient descent update and explain the role of the learning rate","Compare batch, stochastic and mini-batch gradient descent","Explain momentum, Adam and learning-rate schedules, and diagnose a diverging or stalled loss"],
lvn:["Step downhill","Tune the step","Momentum and batches"],
pit:["Adding the gradient instead of subtracting it, which climbs the loss.","Using one learning rate for features on wildly different scales; unscaled features make the loss surface a narrow valley.","Stopping the moment the loss plateaus: in high dimensions plateaus and saddle points are common and training often resumes.","Comparing optimisers at a single learning rate; each needs its own tuning."],
mcq:[["The loss jumps to NaN after a few steps. What's the most likely cause?",["The learning rate is too small","The learning rate is too large, so each step overshoots and the error grows","Too few epochs","The batch size is 1"],1,"An oversized step lands further from the minimum each time, so the loss grows exponentially until it overflows. Lower the learning rate (and check for bad inputs)."],
 ["Why is mini-batch gradient descent the standard?",["It computes the exact gradient","It balances cost and noise: cheap updates that use GPU parallelism, with less noise than single examples","It never needs a learning rate"],1,"Full-batch steps are exact but expensive; single-example steps are cheap but very noisy. Batches of 32–4096 give stable, parallel updates."],
 ["What does momentum add to gradient descent?",["A random jump","A running velocity, so consistent gradient directions build up speed and zig-zags cancel out","Per-feature feature scaling","Early stopping"],1,"Velocity v = β·v + g accumulates past gradients. Along a long valley the steps add up; across it, alternating signs cancel."],
 ["What makes Adam different from plain SGD?",["It uses second derivatives","It keeps per-parameter running averages of the gradient and its square, giving each parameter its own adaptive step","It doesn't use gradients"],1,"Adam combines momentum (the first moment) with RMS scaling (the second moment). AdamW, with decoupled weight decay, is the default for transformers."],
 {k:"out",code:R`x, lr = 0.0, 0.25
path = []
for _ in range(3):
    grad = 2 * (x - 4)
    x = x - lr * grad
    path.append(x)
print(path)`,a:"[2.0, 3.0, 3.5]",why:"Minimising (x − 4)²: each step multiplies the distance to 4 by 1 − 2·lr = 0.5. From 0: 2, 3, 3.5. Halving the error every step is steady convergence."},
 {k:"out",code:R`for lr in (0.5, 1.0, 1.5):
    x = 0.0
    for _ in range(4):
        x -= lr * 2 * (x - 1)
    print(lr, x)`,a:"0.5 1.0\n1.0 0.0\n1.5 -15.0",why:"For f(x) = (x − 1)² the error is multiplied by (1 − 2·lr) each step. lr = 0.5 lands exactly on the minimum; lr = 1.0 multiplies by −1 and bounces between 0 and 2 forever; lr = 1.5 multiplies by −2 and diverges: error −1 → 2 → −4 → 8 → −16, so x = −15."},
 {k:"val",q:"How many steps does the loop take (<code>steps</code>) before the gradient is small?",code:R`x, steps = 10.0, 0
while abs(2 * x) >= 1:
    x -= 0.25 * (2 * x)
    steps += 1`,a:"5",ev:"steps",why:"Minimising x²: each step halves x (10 → 5 → 2.5 → 1.25 → 0.625 → 0.3125). The gradient 2x first drops below 1 after 5 steps (2 × 0.3125 = 0.625)."},
 {k:"pick",q:"This loop should minimise the loss. Which line is wrong?",code:R`w = 0.0
for step in range(100):
    pred = w * 3.0
    grad = 2 * (pred - 6.0) * 3.0
    w = w + 0.01 * grad`,o:["line 3","line 4","line 5","line 1"],a:2,why:"Gradient descent moves against the gradient: <code>w = w - lr * grad</code>. With a plus sign, w moves away from the answer 2.0 and the loss grows every step."}],
sum:`<p>Gradient descent minimises a loss by repeating <b>w ← w − lr·∇L(w)</b>: compute the slope, step downhill. The <b>learning rate</b> is the most important knob: too large overshoots and diverges, too small crawls. Real training uses <b>mini-batches</b> (a noisy but cheap gradient estimate per step, parallel on GPUs) rather than the whole dataset or single examples.</p><p><b>Momentum</b> accumulates a velocity to roll through narrow valleys; <b>Adam/AdamW</b> adds per-parameter step sizes and is the default for deep networks, usually with warm-up and a decaying schedule. Feature scaling, gradient clipping and watching the loss curve are what make it work in practice.</p>`,
gl:[["gradient","The vector of partial derivatives; it points in the direction of steepest increase."],["learning rate","The step size multiplying the gradient in each update."],["epoch","One full pass over the training data."],["mini-batch","A small subset of examples used to estimate the gradient for one update."],["stochastic gradient descent (SGD)","Updating from one example or a small batch at a time instead of the full dataset."],["momentum","A running average of past gradients that smooths and speeds up the updates."],["Adam / AdamW","An optimiser with momentum and per-parameter adaptive step sizes; AdamW decouples weight decay."],["learning-rate schedule","A plan for changing the learning rate during training, such as warm-up then cosine decay."]],
q:[{q:"What is a learning-rate warm-up and why do transformers use it?",a:`<p>Warm-up starts with a tiny learning rate and increases it linearly over the first few hundred or thousand steps, then decays it. At initialisation the gradients are large and Adam's running estimates of their scale are unreliable, so full-size steps can push the model into a bad region or make the loss spike. Warm-up lets the statistics settle first; the decay later allows fine convergence.</p>`},
 {q:"How do you tell from the loss curve whether the learning rate is too high or too low?",a:`<p>Too high: the loss spikes, oscillates wildly or goes to NaN, or drops fast then plateaus at a poor value. Too low: the loss decreases very slowly and almost linearly. A good rate drops quickly at first, then flattens. A learning-rate range test (increase the rate every batch and plot loss against it) helps pick a value a bit below where the loss starts to blow up.</p>`}],
exr:"xg5",
vbest:{y:"sDv4f4s2SB8",t:"Gradient Descent, Step-by-Step",c:"StatQuest with Josh Starmer",m:"23:54"},
vmore:[["Gradient descent, how neural networks learn (3Blue1Brown, video)","https://www.youtube.com/watch?v=IHZwWFHWa-w","the same idea for a whole network"],["Stochastic Gradient Descent, Clearly Explained (video)","https://www.youtube.com/watch?v=vMh0zPT0tLI","StatQuest on the mini-batch version"]]});
}
{
MORE({id:"ml.logreg",
hook:{s:`<p>A bank wants to flag loan applications likely to default. A linear regression on 0/1 labels predicts values like −0.3 and 1.4 for some applicants, which can't be probabilities. The risk team also says a missed default costs ten times more than a wrongly rejected applicant.</p>`,
 q:`How do you get proper probabilities out of a linear model, and how do you turn them into yes/no decisions that respect those costs?`,
 a:`logistic regression passes a linear score through the sigmoid to get a probability and is trained with log loss. You'll learn the model, why log loss beats squared error here, how to read coefficients as log-odds, softmax for many classes, and how to choose the threshold.`},
obj:["Explain how the sigmoid turns a linear score into a probability and how log loss trains it","Interpret coefficients as changes in log-odds and extend to many classes with softmax","Choose a decision threshold from the costs of false positives and false negatives"],
lvn:["Score to probability","Train with log loss","Thresholds and classes"],
pit:["Leaving the threshold at 0.5 when the classes are imbalanced or the error costs differ.","Training with mean squared error on probabilities: the loss is non-convex with sigmoid outputs and gradients vanish when the model is confidently wrong.","Reading a coefficient as a change in probability; it's a change in log-odds, so its effect on probability depends on where you start.","Forgetting to scale features, which slows gradient descent and makes regularisation uneven."],
mcq:[["What does the sigmoid function do in logistic regression?",["It selects features","It maps any real-valued score to a probability between 0 and 1","It computes the loss","It normalises the inputs"],1,"σ(z) = 1 / (1 + e^(−z)) is 0.5 at z = 0, approaches 1 for large z and 0 for very negative z. The model's linear score becomes a probability."],
 ["Why is log loss preferred over squared error for classification?",["It's faster to compute","It's convex for logistic regression and punishes confident wrong answers heavily, giving strong gradients","It always gives higher accuracy","It doesn't need labels"],1,"Predicting 0.01 for a true positive costs −ln(0.01) ≈ 4.6 under log loss but at most 1 under squared error. Log loss's gradient with respect to the score is simply p − y."],
 ["A coefficient for 'number of late payments' is 0.7. What does it mean?",["Each late payment raises the default probability by 0.7","Each late payment multiplies the odds of default by e^0.7 ≈ 2, holding other features fixed","The feature explains 70% of defaults"],1,"Logistic regression is linear in the log-odds. Adding 0.7 to the log-odds multiplies the odds by about 2.01."],
 ["Missing a default costs 10 times more than rejecting a good applicant. How should the threshold move?",["Up, above 0.5","Down, below 0.5, so more applicants are flagged","It shouldn't change"],1,"Flag when p × 10 > (1 − p) × 1, i.e. when p > 1/11 ≈ 0.09. When misses are expensive you accept more false alarms."],
 {k:"out",code:R`import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))
w, b = 2.0, -4.0
for x in (1, 2, 3):
    print(x, round(sigmoid(w * x + b), 3))`,a:"1 0.119\n2 0.5\n3 0.881",why:"The scores are −2, 0 and 2. The sigmoid gives 0.119, exactly 0.5 at the decision boundary x = 2 (where w·x + b = 0), and 0.881. The curve is symmetric around the boundary."},
 {k:"out",code:R`import math
ys = [1, 1, 0]
ps = [0.9, 0.6, 0.2]
losses = [-(y * math.log(p) + (1 - y) * math.log(1 - p)) for y, p in zip(ys, ps)]
print([round(l, 3) for l in losses], round(sum(losses) / 3, 3))`,a:"[0.105, 0.511, 0.223] 0.28",why:"Each loss is −ln of the probability given to the true class: −ln 0.9, −ln 0.6 and −ln 0.8. The least confident correct answer (0.6) costs the most. The mean is the log loss."},
 {k:"val",q:"Using the expected-cost rule, what is the smallest threshold <code>t</code> (as a fraction) at which flagging is worth it?",code:R`cost_fn = 10   # missing a real default
cost_fp = 1    # rejecting a good applicant
# flag when p * cost_fn >= (1 - p) * cost_fp
t = cost_fp / (cost_fp + cost_fn)`,a:["1/11","0.0909","0.091","0.09"],ev:"round(t, 2)",why:"Solving p·10 ≥ (1 − p)·1 gives p ≥ 1/11 ≈ 0.09. The cost ratio, not 0.5, decides the threshold."},
 {k:"pick",q:"This gradient step for logistic regression is wrong. Which line?",code:R`import math
def step(w, b, xs, ys, lr):
    ps = [1 / (1 + math.exp(-(w * x + b))) for x in xs]
    dw = sum((y - p) * x for p, y, x in zip(ps, ys, xs)) / len(xs)
    db = sum(p - y for p, y in zip(ps, ys)) / len(xs)
    return w - lr * dw, b - lr * db`,o:["line 3","line 4","line 5","line 6"],a:1,why:"The gradient of log loss is (p − y)·x. Line 4 uses (y − p), the negative gradient, so subtracting it moves w uphill while b moves downhill. The two parameters drift apart and the loss gets worse."}],
sum:`<p>Logistic regression computes a linear score w·x + b and passes it through the <b>sigmoid</b> to get P(y = 1). It's trained by minimising <b>log loss</b> (cross-entropy), whose gradient is simply (p − y)·x; coefficients are changes in <b>log-odds</b>, so e^w is an odds ratio. For more than two classes, <b>softmax</b> gives one probability per class: that's exactly the last layer of a neural classifier.</p><p>The model outputs probabilities; the <b>threshold</b> is a business decision. Set it from the costs of false positives and false negatives, or from a precision/recall target on validation data. Logistic regression is fast, interpretable and well calibrated, so it's the baseline to beat on almost any classification problem.</p>`,
gl:[["sigmoid","σ(z) = 1 / (1 + e^(−z)), mapping a score to (0, 1)."],["log loss (cross-entropy)","The mean of −ln(probability given to the true class)."],["logit / log-odds","ln(p / (1 − p)); logistic regression models it as a linear function."],["odds ratio","e^w: how much a one-unit increase in a feature multiplies the odds."],["decision threshold","The probability above which a prediction counts as positive."],["softmax","Turns k scores into k probabilities that sum to 1."],["decision boundary","The set of inputs where the model is exactly undecided (score 0, probability 0.5)."]],
q:[{q:"Is logistic regression a linear model? What can't it learn?",a:`<p>Yes: its decision boundary w·x + b = 0 is a straight line (a hyperplane), even though the output passes through a sigmoid. It can't separate classes that need a curved boundary, such as XOR or a ring inside a ring, unless you add features: interaction terms, polynomial features, or learned features (which is what a neural network's hidden layers provide).</p>`},
 {q:"How would you handle a heavily imbalanced dataset with logistic regression?",a:`<p>Keep the model's probabilities honest and change the decision instead: tune the threshold on validation data for the precision/recall you need, and evaluate with PR-AUC rather than accuracy. Options during training: class weights (weight positive examples more in the loss), resampling (over-sample positives or under-sample negatives), and collecting more positive examples. If you reweight or resample, re-calibrate the probabilities afterwards.</p>`}],
exr:"xg6",
vbest:{y:"yIYKR4sgzI8",t:"StatQuest: Logistic Regression",c:"StatQuest with Josh Starmer",m:"8:48"},
vmore:[["Logistic Regression Details Pt1: Coefficients (video)","https://www.youtube.com/watch?v=vN5cNN2-HWE","how to read the coefficients as log-odds"]]});

MORE({id:"ml.metrics",
hook:{s:`<p>Your cancer-screening model is 99.2% accurate on the test set. Then a doctor points out that 99.2% of the scans in it are healthy, so a model that always says "healthy" scores the same, and misses every patient who needs treatment.</p>`,
 q:`Which numbers actually tell you whether a classifier is useful, and how do you pick between them?`,
 a:`every metric answers a different question. You'll learn the confusion matrix, precision, recall, F1, ROC-AUC and PR-AUC, the regression metrics, ranking metrics, and how to choose based on the cost of each kind of mistake.`},
obj:["Build a confusion matrix and compute precision, recall, F1 and accuracy from it","Explain ROC-AUC and PR-AUC and when each is misleading","Choose metrics from the business cost of false positives vs false negatives, including regression and ranking metrics"],
lvn:["The confusion matrix","Curves and AUC","Pick the right metric"],
pit:["Reporting accuracy on imbalanced data.","Swapping false positives and false negatives (and with them precision and recall).","Trusting ROC-AUC for very rare positives, where a model can look excellent while most of its alerts are false.","Optimising an offline metric that doesn't move the business metric you actually care about."],
mcq:[["A spam filter marks 100 emails as spam; 90 really are. What is its precision?",["0.1","0.9","It depends on how much spam was missed","1.0"],1,"Precision = true positives / predicted positives = 90 / 100. How much spam slipped through is recall, which needs the number of missed spam emails."],
 ["For cancer screening, which metric matters most?",["Precision","Recall: missing a real case is far worse than a false alarm that a follow-up test clears","Accuracy","Training loss"],1,"A false negative means an untreated patient. Screening tolerates false positives (they get a second test) to keep recall high."],
 ["What does an ROC-AUC of 0.5 mean?",["Half the predictions are right","The model ranks a random positive above a random negative only half the time: no better than chance","Perfect ranking","The threshold is 0.5"],1,"AUC is the probability that a random positive scores higher than a random negative. 0.5 is coin-flipping; 1.0 is a perfect ranking."],
 ["Fraud is 0.1% of transactions. Why prefer PR-AUC over ROC-AUC?",["PR-AUC is easier to compute","ROC's false-positive rate divides by the huge number of negatives, so thousands of false alarms barely move it; precision exposes them","ROC-AUC can't handle probabilities"],1,"With 1,000,000 negatives, 5,000 false alarms is a 0.5% false-positive rate (looks great) but precision may be under 20%. PR curves focus on the rare class."],
 {k:"out",code:R`y_true = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 0, 0, 1, 1, 0, 1, 0]
tp = sum(t == 1 and p == 1 for t, p in zip(y_true, y_pred))
fp = sum(t == 0 and p == 1 for t, p in zip(y_true, y_pred))
fn = sum(t == 1 and p == 0 for t, p in zip(y_true, y_pred))
print(tp, fp, fn, round(tp / (tp + fp), 2), round(tp / (tp + fn), 2))`,a:"3 1 1 0.75 0.75",why:"Three positives were found, one negative was wrongly flagged and one positive was missed. Precision 3/4 and recall 3/4 happen to be equal here."},
 {k:"out",code:R`labels = [0] * 95 + [1] * 5
always_no = [0] * 100
acc = sum(a == b for a, b in zip(labels, always_no)) / 100
caught = sum(1 for a, b in zip(labels, always_no) if a == 1 and b == 1)
print(acc, caught / 5)`,a:"0.95 0.0",why:"The do-nothing model is 95% accurate and has zero recall. Accuracy rewards it for the 95 easy negatives; recall shows it catches none of what matters."},
 {k:"val",q:"What is the F1 score <code>f1</code>, rounded to 2 decimals?",code:R`precision, recall = 0.9, 0.3
f1 = 2 * precision * recall / (precision + recall)`,a:"0.45",ev:"round(f1, 2)",why:"2 × 0.27 / 1.2 = 0.45. The harmonic mean sits close to the smaller value, so a model can't get a good F1 by excelling at only one of precision and recall (the plain average would be 0.6)."},
 {k:"pick",q:"Which metric is computed wrongly?",code:R`def report(tp, fp, fn, tn):
    precision = tp / (tp + fp)
    recall = tp / (tp + fp)
    specificity = tn / (tn + fp)
    accuracy = (tp + tn) / (tp + fp + fn + tn)
    return precision, recall, specificity, accuracy`,o:["line 2: precision","line 3: recall","line 4: specificity","line 5: accuracy"],a:1,why:"Recall is tp / (tp + fn): the share of real positives that were found. Line 3 repeats the precision formula."}],
sum:`<p>The <b>confusion matrix</b> (TP, FP, FN, TN) is the source of most classification metrics. <b>Precision</b> asks how many flagged items are real; <b>recall</b> asks how many real items were flagged; <b>F1</b> balances them. <b>Accuracy</b> is misleading when classes are imbalanced. <b>ROC-AUC</b> measures ranking quality across all thresholds; <b>PR-AUC</b> is more honest for rare positives. Regression uses MAE, RMSE and R²; ranking uses precision@k, recall@k and NDCG.</p><p>Choosing the metric is a product decision: what does each kind of mistake cost? Fraud and screening care about recall; spam and alerts care about precision. Validate that the offline metric tracks the online one with an A/B test.</p>`,
gl:[["confusion matrix","A table of true positives, false positives, false negatives and true negatives."],["precision","TP / (TP + FP): the share of predicted positives that are correct."],["recall (sensitivity)","TP / (TP + FN): the share of actual positives that were found."],["F1 score","The harmonic mean of precision and recall."],["specificity","TN / (TN + FP): the share of actual negatives correctly rejected."],["ROC-AUC","The probability that a random positive scores higher than a random negative."],["PR-AUC / average precision","The area under the precision–recall curve; focuses on the positive class."],["NDCG","A ranking metric that rewards relevant items near the top of a list."]],
q:[{q:"Explain the precision–recall trade-off with a concrete example.",a:`<p>Lowering the threshold flags more items: recall rises (fewer misses) but precision falls (more false alarms); raising it does the opposite. For a content-moderation model, a low threshold removes almost all harmful posts but also many harmless ones and floods human reviewers; a high threshold keeps reviewers' queues clean but lets harmful posts through. You pick the point using the cost of each error, often as "maximise recall subject to precision ≥ 90%".</p>`},
 {q:"Which metrics would you use for a regression model predicting delivery times, and why?",a:`<p>MAE in minutes is easy to explain ("we're off by 4 minutes on average") and robust to a few extreme delays. RMSE punishes big misses more, useful if a 30-minute miss is much worse than three 10-minute misses. Because customers care more about late than early deliveries, also track an asymmetric metric (the share of orders later than promised, or a quantile/pinball loss) and look at errors per segment (city, time of day), not just the average.</p>`}],
exr:"xg7",
vbest:{y:"4jRBRDbJemM",t:"ROC and AUC, Clearly Explained!",c:"StatQuest with Josh Starmer",m:"16:17"},
vmore:[["Machine Learning Fundamentals: The Confusion Matrix (video)","https://www.youtube.com/watch?v=Kdsp6soqA7o","where every metric comes from"],["Machine Learning Fundamentals: Sensitivity and Specificity (video)","https://www.youtube.com/watch?v=vP06aMoz4v8","recall and its counterpart for negatives"]]});

MORE({id:"ml.overfit",
hook:{s:`<p>Your new model reaches 99% accuracy on the training data after an hour of training. On the validation set it gets 71%, worse than last week's simple model. A teammate suggests "train it longer so it learns more".</p>`,
 q:`Why does a model that's nearly perfect on training data fail on new data, and is training longer the fix?`,
 a:`the gap between training and validation error is overfitting, the variance side of the bias–variance trade-off. You'll learn to diagnose underfitting and overfitting from learning curves, and the fixes: more data, regularisation, simpler models, early stopping and cross-validation.`},
obj:["Diagnose underfitting (high bias) and overfitting (high variance) from training and validation error","Apply the fixes for each: model capacity, more data, regularisation, dropout, early stopping","Use k-fold cross-validation to estimate performance and choose hyperparameters"],
lvn:["Bias or variance?","Regularise and stop","Validate properly"],
pit:["Training longer to fix overfitting: it usually widens the gap.","Tuning hyperparameters on the test set, which turns it into a second validation set and inflates the final score.","Adding regularisation to a model that is underfitting (it makes bias worse).","Shuffling time-series data into random folds, so the model validates on the past after training on the future."],
mcq:[["Training error 2%, validation error 25%. What's the diagnosis?",["High bias (underfitting)","High variance (overfitting)","A good fit","A bug in the metric"],1,"The model fits training data almost perfectly but fails to generalise. Fixes: more data, augmentation, regularisation, a simpler model, early stopping."],
 ["Training error 30%, validation error 31%, and humans get 5%. What's the diagnosis?",["High variance","High bias: the model can't even fit the training data","A good fit","Data leakage"],1,"Both errors are high and close together. More data won't help much; you need a more expressive model, better features, or longer training."],
 ["How does dropout reduce overfitting?",["It removes training examples","It randomly zeroes units during training, so the network can't rely on any one unit and learns redundant, robust features","It lowers the learning rate","It stops training early"],1,"Each step trains a different random sub-network, a cheap form of ensembling. At inference all units are used, with activations scaled to match."],
 ["Why use k-fold cross-validation instead of one validation split on a small dataset?",["It trains faster","Every example is used for validation once, so the estimate is less noisy and doesn't depend on one lucky or unlucky split","It removes the need for a test set"],1,"With 500 examples a single 100-example validation set gives a jumpy estimate. Averaging over k folds is more reliable; you still keep a final test set."],
 {k:"out",code:R`train = [(1, 1.1), (2, 1.9), (3, 3.2), (4, 3.9)]
val = [(1.5, 1.4), (2.5, 2.6), (3.5, 3.4)]
def memo(x):
    return min(train, key=lambda p: abs(p[0] - x))[1]
def mse(f, data):
    return round(sum((y - f(x)) ** 2 for x, y in data) / len(data), 3)
print(mse(memo, train), mse(memo, val), mse(lambda x: x, val))`,a:"0.0 0.207 0.01",why:"The memoriser copies the nearest training point, so its training error is exactly 0, but its validation error (0.207) is much worse than the plain line y = x (0.01). Zero training error says nothing about new data. (For x = 1.5 and 2.5 the two neighbours are equally close and <code>min</code> keeps the first one, the left neighbour.)"},
 {k:"out",code:R`val_loss = [0.9, 0.7, 0.6, 0.62, 0.65, 0.61, 0.7]
best, wait = 0, 0
for i, loss in enumerate(val_loss):
    if loss < val_loss[best]:
        best, wait = i, 0
    else:
        wait += 1
        if wait == 2:
            break
print(i, best)`,a:"4 2",why:"Validation loss bottoms out at epoch 2 (0.6). Epochs 3 and 4 are worse, so with patience 2 training stops at epoch 4 and keeps the weights from epoch 2. The later 0.61 is never seen, and wouldn't have beaten 0.6 anyway."},
 {k:"val",q:"How many examples are in the third validation fold (index 2), <code>sizes[2]</code>?",code:R`n, k = 10, 4
sizes = [n // k + (1 if i < n % k else 0) for i in range(k)]`,a:"2",ev:"sizes[2]",why:"10 = 4 × 2 + 2, so the first two folds get 3 examples and the last two get 2: sizes are [3, 3, 2, 2]."},
 {k:"pick",q:"This tuning loop is supposed to give an honest final score. Which line breaks that?",code:R`best = None
for lam in [0.01, 0.1, 1, 10]:
    model = fit(train, lam)
    score = evaluate(model, test)
    if best is None or score > best[0]:
        best = (score, lam)
print("final score:", best[0])`,o:["line 3","line 4","line 5","line 7"],a:1,why:"Choosing λ by its score on the test set leaks the test set into the decision, so the reported score is optimistic. Tune on validation data (or cross-validation) and touch the test set once at the end."}],
sum:`<p>A model can fail in two ways. <b>Underfitting</b> (high bias): it's too simple, so training and validation error are both high; fix it with a bigger model, better features or longer training. <b>Overfitting</b> (high variance): it memorises noise, so training error is low and validation error high; fix it with more data, augmentation, <b>regularisation</b> (L1/L2, weight decay, dropout), a simpler model or <b>early stopping</b>.</p><p>Read the two errors together (learning curves), and choose hyperparameters with a validation set or <b>k-fold cross-validation</b>, never the test set. Very large neural networks can fit training data perfectly and still generalise ("double descent"), but the diagnosis from training vs validation error still holds.</p>`,
gl:[["overfitting","Fitting noise in the training data so that performance on new data suffers."],["underfitting","Being too simple to capture the real pattern, so even training error is high."],["bias","Error from wrong or too-simple assumptions in the model."],["variance","Error from sensitivity to the particular training sample."],["regularisation","Any technique that discourages overly complex models, such as weight penalties or dropout."],["early stopping","Stopping training when validation loss stops improving and keeping the best weights."],["k-fold cross-validation","Rotating which of k folds is held out, then averaging the validation scores."],["learning curve","A plot of training and validation error against training time or data size."]],
q:[{q:"Explain the bias–variance trade-off.",a:`<p>Expected error on new data splits into bias² (error from the model's assumptions), variance (how much the fitted model changes with a different training sample) and irreducible noise. Simple models have high bias and low variance; flexible models have low bias and high variance. You tune capacity and regularisation to minimise the total, which validation error estimates. More data reduces variance without adding bias, which is why it's the best fix when you can get it.</p>`},
 {q:"How does adding more training data help with overfitting but not underfitting?",a:`<p>Overfitting means the model latches onto quirks of a small sample; more data makes those quirks average out, so the training curve rises a little and the validation curve falls toward it. Underfitting means the model can't represent the pattern at all: training error is already high and stays high however many examples you add. A learning curve (error vs training-set size) tells you which case you're in before you spend money collecting data.</p>`}],
exr:"xg8",
vbest:{y:"EuBBz3bI-aA",t:"Machine Learning Fundamentals: Bias and Variance",c:"StatQuest with Josh Starmer",m:"6:36"},
vmore:[["Machine Learning Fundamentals: Cross Validation (video)","https://www.youtube.com/watch?v=fSytzGwwBVw","k-fold cross-validation in six minutes"]]});

MORE({id:"ml.trees",
hook:{s:`<p>A loan officer asks why the model rejected an applicant. Your neural network can't say. A colleague's decision tree answers in one line: "income ≤ $32k and existing debt > $15k → reject". But when she retrains it on last month's data, the tree's top split changes completely.</p>`,
 q:`How does a tree choose its questions, why is a single tree so unstable, and how do forests fix that?`,
 a:`a decision tree greedily picks the split that makes its children purest. You'll learn Gini impurity and information gain, how trees overfit, and how random forests average many decorrelated trees to cut variance while keeping most of the strengths.`},
obj:["Compute Gini impurity and information gain, and find the best split for a feature","Explain how a tree is grown recursively, when it stops, and why it overfits","Explain bagging and random feature subsets in random forests, out-of-bag error, and feature importance"],
lvn:["Pick a question","Grow the tree","Forests of trees"],
pit:["Growing trees without a depth or leaf-size limit, so each leaf memorises one example.","Trusting impurity-based feature importance, which favours features with many distinct values; permutation importance is safer.","Scaling or one-hot-encoding everything for trees out of habit: trees don't need scaling, and huge one-hot vectors can hurt.","Expecting a tree to extrapolate: it predicts constants per leaf, so it can't follow a trend beyond the training range."],
mcq:[["A node has 5 'yes' and 5 'no' examples. What is its Gini impurity?",["0","0.5","1","0.25"],1,"1 − (0.5² + 0.5²) = 0.5, the maximum for two classes. A pure node has Gini 0."],
 ["How does a decision tree choose a split?",["At random","It tries features and thresholds and picks the one that most reduces the weighted impurity of the children","It always splits on the first feature","It uses gradient descent"],1,"Growing a tree is greedy: at each node, choose the locally best split, then repeat for each child."],
 ["Why does a random forest generalise better than one deep tree?",["Its trees are shallower","Averaging many trees trained on bootstrap samples with random feature subsets cancels much of each tree's variance","It uses gradient boosting","It scales features"],1,"Each deep tree overfits in its own way. Bootstrapping and random feature subsets make their errors less correlated, so averaging reduces variance a lot."],
 ["What is out-of-bag (OOB) error?",["Error on the test set","Each tree is scored on the training rows its bootstrap sample left out (about a third), giving a free validation estimate","Error from missing values"],1,"A bootstrap sample of n rows drawn with replacement misses about 37% of them. Predicting those with only the trees that didn't see them estimates generalisation without a separate validation set."],
 {k:"out",code:R`from collections import Counter
def gini(labels):
    n = len(labels)
    return round(1 - sum((c / n) ** 2 for c in Counter(labels).values()), 3)
print(gini(["a"] * 4), gini(["a", "b"] * 2), gini(["a", "a", "a", "b"]))`,a:"0.0 0.5 0.375",why:"A pure node has impurity 0, a 50/50 node 0.5, and a 3-to-1 node 1 − (0.5625 + 0.0625) = 0.375."},
 {k:"out",code:R`import math
def H(p):
    return -sum(q * math.log2(q) for q in p if q > 0)
parent = H([0.5, 0.5])
children = 0.5 * H([0.75, 0.25]) + 0.5 * H([0.25, 0.75])
print(round(parent, 3), round(parent - children, 3))`,a:"1.0 0.189",why:"The parent is 50/50, so its entropy is 1 bit. Each child is 75/25 with entropy ≈ 0.811, so the information gain is 1 − 0.811 = 0.189."},
 {k:"val",q:"Which threshold <code>best</code> gives the lowest weighted Gini?",code:R`xs = [1, 2, 3, 4, 5, 6]
ys = [0, 0, 1, 0, 1, 1]
def g(lab):
    n = len(lab)
    return 1 - sum((lab.count(c) / n) ** 2 for c in set(lab))
def score(t):
    left = [y for x, y in zip(xs, ys) if x <= t]
    right = [y for x, y in zip(xs, ys) if x > t]
    return (len(left) * g(left) + len(right) * g(right)) / len(ys)
best = min([1.5, 2.5, 3.5, 4.5, 5.5], key=score)`,a:"2.5",ev:"best",why:"At 2.5 the left side [0, 0] is pure and the right side [1, 0, 1, 1] has Gini 0.375, giving 4 × 0.375 / 6 = 0.25. Splitting at 4.5 is just as good (left [0, 0, 1, 0], right [1, 1]: also 0.25), and <code>min</code> keeps the first threshold that reaches the lowest score."},
 {k:"pick",q:"This bootstrap sampler for a random forest is wrong. Which line?",code:R`import random
def bootstrap(rows, seed):
    rng = random.Random(seed)
    sample = rng.sample(rows, len(rows))
    return sample`,o:["line 2","line 3","line 4","line 5"],a:2,why:"<code>sample</code> draws without replacement, so it just shuffles all the rows and every tree sees the same data. Bagging needs sampling with replacement: <code>rng.choices(rows, k=len(rows))</code>."}],
sum:`<p>A <b>decision tree</b> asks a sequence of yes/no questions about features. It's grown greedily: at each node, pick the feature and threshold that minimise the weighted <b>impurity</b> of the children (Gini or entropy), and recurse until a stopping rule (purity, max depth, min samples per leaf). Trees are interpretable, handle mixed feature types, need no scaling and capture interactions, but a deep tree overfits and changes a lot with small data changes.</p><p>A <b>random forest</b> averages many deep trees, each trained on a <b>bootstrap</b> sample with a random subset of features considered at each split. This decorrelates the trees and cuts variance, gives a free <b>out-of-bag</b> error estimate, and makes a strong default for tabular data. Gradient boosting (the next lesson) builds trees sequentially instead.</p>`,
gl:[["decision tree","A model that predicts by following yes/no feature tests from the root to a leaf."],["Gini impurity","1 − Σ p²: the chance two random labels from a node disagree."],["entropy / information gain","−Σ p log₂ p, and how much a split reduces it."],["leaf","A terminal node that outputs a prediction (majority class or mean)."],["bagging","Training models on bootstrap samples and averaging their predictions."],["bootstrap sample","n rows drawn with replacement from n rows."],["random forest","Bagged trees that also consider a random subset of features at each split."],["out-of-bag error","Validation error computed on the rows each tree didn't see."]],
q:[{q:"How do you stop a decision tree from overfitting?",a:`<p>Pre-pruning limits growth: maximum depth, minimum samples per leaf or per split, a minimum impurity decrease, a maximum number of leaves. Post-pruning grows the full tree then removes branches that don't help on validation data (cost-complexity pruning). In practice the strongest fix is an ensemble: a random forest averages many deep trees, and gradient boosting uses many shallow ones.</p>`},
 {q:"Random forest or gradient boosting for a tabular problem: how do you choose?",a:`<p>Random forests are robust with little tuning, train in parallel and rarely overfit badly as you add trees: a great quick baseline. Gradient boosting (XGBoost, LightGBM, CatBoost) usually wins on accuracy but needs tuning (learning rate, depth, number of trees with early stopping) and can overfit noisy labels. Start with a forest to get a solid number fast, then try boosting if the extra accuracy matters.</p>`}],
exr:"xg9",
vbest:{y:"_L39rN6gz7Y",t:"Decision and Classification Trees, Clearly Explained!!!",c:"StatQuest with Josh Starmer",m:"18:08"},
vmore:[["StatQuest: Random Forests Part 1 - Building, Using and Evaluating (video)","https://www.youtube.com/watch?v=J4Wdy0Wc_xQ","bagging and out-of-bag error"],["Regression Trees, Clearly Explained!!! (video)","https://www.youtube.com/watch?v=g9c66TUylZ4","trees that predict numbers"]]});

MORE({id:"ml.boosting",
hook:{s:`<p>On a Kaggle competition with tabular data (customer records, transactions), the top ten solutions all use XGBoost or LightGBM, not neural networks. Your random forest is solid but stuck 3 points behind. The XGBoost docs mention "learning rate 0.05, 2,000 rounds, early stopping".</p>`,
 q:`What does boosting do differently from a random forest, and why do those settings matter so much?`,
 a:`boosting builds trees one after another, each fitting what the ensemble still gets wrong. You'll learn residuals and pseudo-residuals, the learning rate and number of trees, early stopping, AdaBoost's reweighting, and what XGBoost, LightGBM and CatBoost add.`},
obj:["Explain how gradient boosting fits each new tree to the residuals (negative gradients) of the current ensemble","Explain the roles of learning rate, number of trees, depth and early stopping","Contrast boosting with bagging, and describe AdaBoost, XGBoost, LightGBM and CatBoost"],
lvn:["Fix the residuals","Shrink and stop","Libraries and losses"],
pit:["Using a big learning rate with many trees and no early stopping: boosting keeps fitting noise.","Growing deep trees in boosting; shallow trees (depth 3–8) are the norm because the ensemble adds the complexity.","Tuning the number of trees on the test set instead of with early stopping on validation data.","Assuming boosting is robust to label noise; it chases mislabelled points harder than bagging does."],
mcq:[["How does each new tree in gradient boosting get its training targets?",["It uses the original labels","It fits the residuals (negative gradients of the loss) of the current ensemble","It uses a random bootstrap sample of labels","It copies the previous tree"],1,"Each tree is a correction: it learns what the ensemble so far is still getting wrong. For squared error those targets are exactly y − ŷ."],
 ["Bagging vs boosting: which statement is right?",["Both train trees independently","Bagging trains models independently and averages them (cuts variance); boosting trains them sequentially, each correcting the last (cuts bias)","Boosting can't use trees","Bagging is always more accurate"],1,"Random forests are bagging; XGBoost and friends are boosting. That's why forests like deep trees and boosting uses shallow ones."],
 ["Why pair a small learning rate with early stopping?",["To train faster","Small steps let many trees each contribute a little, which generalises better; early stopping picks how many trees before validation error rises","It removes the need for trees"],1,"Shrinkage is regularisation. With lr = 0.05 you need more rounds, so you watch validation loss and stop where it bottoms out."],
 ["What does LightGBM do to be fast on large data?",["It uses neural networks","It buckets feature values into histograms and grows trees leaf-wise, evaluating far fewer split candidates","It skips the gradients","It trains only one tree"],1,"Histogram binning turns millions of possible thresholds into a few hundred bins. CatBoost's speciality is native handling of categorical features."],
 {k:"out",code:R`ys = [2, 4, 9, 11]
pred = [sum(ys) / len(ys)] * 4
for rnd in range(2):
    res = [y - p for y, p in zip(ys, pred)]
    left = sum(res[:2]) / 2
    right = sum(res[2:]) / 2
    pred = [p + 0.5 * (left if i < 2 else right) for i, p in enumerate(pred)]
    print(rnd, pred)`,a:"0 [4.75, 4.75, 8.25, 8.25]\n1 [3.875, 3.875, 9.125, 9.125]",why:"Start from the mean 6.5. The stump's leaves are the mean residuals (−3.5 on the left, 3.5 on the right); with learning rate 0.5 each round closes half of the remaining gap toward the leaf means 3 and 10."},
 {k:"out",code:R`import math
eps = 0.2
alpha = 0.5 * math.log((1 - eps) / eps)
w_right = 0.25 * math.exp(-alpha)
w_wrong = 0.25 * math.exp(alpha)
print(round(alpha, 3), round(w_wrong / w_right, 1))`,a:"0.693 4.0",why:"With weighted error 0.2, AdaBoost gives the learner α = ½ ln 4 ≈ 0.693. Misclassified examples are multiplied by e^α and correct ones by e^−α, so a wrong example ends up 4 times heavier than a right one and the next learner focuses on it."},
 {k:"val",q:"After how many rounds should you stop? (<code>best_round</code>, counting from 1)",code:R`val_mse = [9.1, 6.0, 4.2, 3.5, 3.4, 3.45, 3.6, 3.9]
best_round = val_mse.index(min(val_mse)) + 1`,a:"5",ev:"best_round",why:"Validation error is lowest after round 5 (3.4) and rises afterwards as the ensemble starts fitting noise. Early stopping keeps the first 5 trees."},
 {k:"pick",q:"In this boosting loop, which line is wrong?",code:R`pred = [mean_y] * n
for _ in range(rounds):
    targets = ys
    tree = fit_tree(xs, targets)
    pred = [p + lr * tree(x) for p, x in zip(pred, xs)]`,o:["line 1","line 3","line 4","line 5"],a:1,why:"Each tree must fit the residuals <code>[y - p for y, p in zip(ys, pred)]</code>. Fitting the raw labels every round just adds the same tree again and again, overshooting instead of correcting."}],
sum:`<p><b>Gradient boosting</b> builds an additive model one small tree at a time. Each tree fits the <b>pseudo-residuals</b>, the negative gradient of the loss at the current predictions (plain residuals for squared error, y − p for log loss), and is added with a <b>learning rate</b> that shrinks its contribution. <b>AdaBoost</b> is the older cousin that reweights misclassified examples instead.</p><p>The key settings are the learning rate, the number of trees (chosen by <b>early stopping</b> on validation data), tree depth, row/column subsampling and leaf regularisation. XGBoost, LightGBM (histograms, leaf-wise growth) and CatBoost (categorical features) are the standard tools, and on tabular data they usually beat neural networks.</p>`,
gl:[["boosting","Training models sequentially, each one correcting the errors of the ensemble so far."],["residual","y − ŷ: what the current model still gets wrong."],["pseudo-residual","The negative gradient of the loss at the current predictions; the target each new tree fits."],["learning rate (shrinkage)","The factor scaling each new tree's contribution."],["stump","A tree with a single split."],["early stopping","Stopping when validation loss stops improving, which chooses the number of trees."],["AdaBoost","Boosting by reweighting: misclassified examples get more weight for the next learner."],["XGBoost / LightGBM / CatBoost","Fast, regularised gradient-boosting libraries for tabular data."]],
q:[{q:"Walk through how gradient boosting makes its first two trees for a regression problem.",a:`<p>Start with a constant prediction: the mean of y. Compute residuals r = y − mean. Fit a shallow tree to predict r from the features; each leaf outputs the average residual of its rows. Add lr × that tree's output to every prediction. Recompute residuals against the new predictions and fit the second tree to those. Each tree is a small correction, and the sum of many corrections approximates the target function.</p>`},
 {q:"Which hyperparameters would you tune first for XGBoost, and how?",a:`<p>Fix a moderate learning rate (0.05–0.1) and use early stopping on a validation set to set the number of trees. Then tune tree complexity (max_depth or num_leaves, min_child_weight), then sampling (subsample and colsample_bytree around 0.7–0.9), then regularisation (lambda, alpha, gamma). Finally lower the learning rate and let early stopping add trees for a last bit of accuracy. Use cross-validation or a time-based split that matches production.</p>`}],
exr:"xg10",
vbest:{y:"3CC4N4z3GJc",t:"Gradient Boost Part 1 (of 4): Regression Main Ideas",c:"StatQuest with Josh Starmer",m:"15:52"},
vmore:[["Gradient Boost Part 2 (of 4): Regression Details (video)","https://www.youtube.com/watch?v=2xudPOBz-vs","the maths behind the residuals"],["XGBoost Part 1 (of 4): Regression (video)","https://www.youtube.com/watch?v=OtD8wVaFm6E","what XGBoost adds on top"]]});
}
{
MORE({id:"ml.kmeans",
hook:{s:`<p>Marketing hands you 200,000 customers with two numbers each, yearly spend and visits per month, and asks for "about five customer segments" so they can write a different email for each. There are no labels: nobody knows what the segments are.</p>`,
 q:`How can a program find natural groups with no labels, and how do you know whether five is the right number?`,
 a:`k-means alternates two simple steps until it settles: assign each point to the nearest centre, then move each centre to the middle of its points. You'll learn the algorithm, its objective (inertia), initialisation, choosing k with the elbow and silhouette, and when to use other clustering methods.`},
obj:["Run k-means by hand: assign to the nearest centroid, update centroids, repeat until stable","Explain inertia, why k-means finds only a local optimum, and why k-means++ initialisation helps","Choose k (elbow, silhouette, business sense), scale features first, and know when DBSCAN or Gaussian mixtures fit better"],
lvn:["Assign and update","Measure clusters","Pick k and init"],
pit:["Clustering unscaled features: spend in dollars dwarfs visits per month, so clusters only reflect spend.","Picking k by the lowest inertia: inertia always falls as k grows (k = n gives 0).","Expecting k-means to find elongated, nested or very unequal clusters; it assumes roughly round, similar-sized groups.","Running it once from one random start; results depend on initialisation, so use k-means++ and several restarts."],
mcq:[["What are the two steps k-means repeats?",["Split and merge","Assign each point to its nearest centroid, then move each centroid to the mean of its points","Compute gradients and update weights","Sort and partition"],1,"This is Lloyd's algorithm. Each step can only lower the total within-cluster squared distance, so it always converges, though possibly to a local optimum."],
 ["Why should you standardise features before k-means?",["It makes the algorithm faster","k-means uses Euclidean distance, so a feature with a large numeric range dominates the clustering","It's needed for the elbow method","Standardising picks k automatically"],1,"Spend ranges over thousands, visits over tens. Without scaling, distance is essentially just spend."],
 ["Inertia keeps going down as k increases. How do you pick k?",["Take the k with the lowest inertia","Look for the elbow where extra clusters stop helping much, check the silhouette score, and ask whether the segments are useful","Always use k = 3","Use the number of features"],1,"More clusters always fit tighter. The elbow and silhouette are heuristics; actionable segments often decide in the end."],
 ["When is DBSCAN a better choice than k-means?",["When you know k exactly","When clusters have arbitrary shapes, you don't know k, and you want outliers labelled as noise","When there are no outliers","When data is one-dimensional"],1,"DBSCAN grows clusters from dense regions, so it finds crescent or ring shapes and leaves isolated points unassigned. It needs a distance radius and a minimum neighbour count instead of k."],
 {k:"out",code:R`points = [1, 2, 3, 10, 11, 12]
cents = [1.0, 2.0]
for _ in range(3):
    labels = [min(range(2), key=lambda k: abs(p - cents[k])) for p in points]
    cents = [sum(p for p, l in zip(points, labels) if l == k) / labels.count(k) for k in range(2)]
    print(cents)`,a:"[1.0, 7.6]\n[2.0, 11.0]\n[2.0, 11.0]",why:"A bad start (both centroids in the left group) is fixed in two rounds. Round 1: only the point 1 is nearest centroid 0, so the other centroid takes the mean of 2, 3, 10, 11, 12 = 7.6. Round 2: 2 and 3 are now closer to 1.0 than to 7.6, so the groups become {1, 2, 3} and {10, 11, 12} with centres 2.0 and 11.0. Round 3 changes nothing: k-means has converged."},
 {k:"out",code:R`pts = [(0, 0), (0, 2), (10, 0), (10, 2)]
labels = [0, 0, 1, 1]
cents = [(0, 1), (10, 1)]
inertia = sum((p[0] - cents[l][0]) ** 2 + (p[1] - cents[l][1]) ** 2 for p, l in zip(pts, labels))
print(inertia)`,a:"4",why:"Each point is distance 1 from its own centroid, so each contributes 1² = 1 and the total is 4. Inertia (within-cluster sum of squares) is exactly what k-means minimises."},
 {k:"val",q:"Using the rule \"stop at the first k whose next drop is under 10% of the first drop\", which k does this pick (<code>best</code>)?",code:R`inertia = [900, 300, 120, 110, 104]   # k = 1..5
first = inertia[0] - inertia[1]
best = next(k for k in range(1, len(inertia)) if inertia[k - 1] - inertia[k] < 0.1 * first)`,a:"3",ev:"best",why:"Drops are 600, 180, 10, 6. The step from 3 to 4 clusters saves only 10 (under 60), so k = 3 is the elbow."},
 {k:"pick",q:"This k-means update step has a bug. Which line?",code:R`def update(points, labels, k):
    cents = []
    for c in range(k):
        members = [p for p, l in zip(points, labels) if l == c]
        cents.append(sum(members) / len(points))
    return cents`,o:["line 3","line 4","line 5","line 6"],a:2,why:"A centroid is the mean of its own members: divide by <code>len(members)</code>. Dividing by the total number of points pulls every centroid toward zero."}],
sum:`<p><b>k-means</b> clusters unlabelled data into k groups by alternating two steps: <b>assign</b> each point to its nearest centroid, then <b>update</b> each centroid to the mean of its points, until the assignments stop changing. It minimises <b>inertia</b> (the within-cluster sum of squared distances) and always converges, but only to a local optimum, so initialisation matters: <b>k-means++</b> spreads the starting centroids out, and libraries run several restarts.</p><p>Scale features first, because it relies on Euclidean distance. Choose k with the <b>elbow</b> method, the <b>silhouette</b> score and, above all, whether the clusters are useful. It suits roughly round, similar-sized clusters; for arbitrary shapes and noise use DBSCAN, for soft assignments Gaussian mixtures, and for a tree of clusters hierarchical clustering.</p>`,
gl:[["clustering","Grouping similar items without labels."],["centroid","The mean point of a cluster."],["inertia (WCSS)","The sum of squared distances from each point to its cluster's centroid."],["Lloyd's algorithm","The assign-then-update loop that k-means repeats."],["k-means++","An initialisation that picks spread-out starting centroids."],["elbow method","Choosing k where adding clusters stops reducing inertia much."],["silhouette score","A −1..1 measure of how well each point fits its cluster versus the next nearest one."],["DBSCAN","Density-based clustering that finds arbitrary shapes and labels outliers as noise."]],
q:[{q:"Why does k-means always converge, and why might it converge to a bad answer?",a:`<p>Both steps never increase inertia: reassigning a point to a nearer centroid lowers its distance, and moving a centroid to its members' mean minimises their squared distances. There are finitely many assignments, so it must stop. But it's a greedy descent on a non-convex objective, so it can stop in a local optimum, for example two centroids sharing one real cluster while another cluster is split. k-means++ initialisation and multiple restarts (keep the lowest inertia) are the standard fixes.</p>`},
 {q:"How would you evaluate a clustering when there are no labels?",a:`<p>Internal metrics: inertia (for comparing k), silhouette score, Davies–Bouldin index. Stability: do similar clusters appear with different random seeds or bootstrap samples? Most importantly, external usefulness: are the clusters interpretable (profile each one's feature averages) and do they behave differently on something you care about (conversion, churn)? If a small labelled sample exists, compare with it using the adjusted Rand index.</p>`}],
exr:"xg11",
vbest:{y:"4b5d3muPQmA",t:"StatQuest: K-means clustering",c:"StatQuest with Josh Starmer",m:"8:30"},
vmore:[["Clustering with DBSCAN, Clearly Explained!!! (video)","https://www.youtube.com/watch?v=RDZUdRSDOok","when clusters aren't round"],["StatQuest: Hierarchical Clustering (video)","https://www.youtube.com/watch?v=7xHsRkOdVwo","building a tree of clusters"]]});

MORE({id:"ml.pca",
hook:{s:`<p>A genetics lab measures 20,000 genes for each of 300 patients and wants a picture showing which patients are similar. You can't plot 20,000 dimensions. Many genes rise and fall together, so most of those numbers repeat the same information.</p>`,
 q:`How can you squeeze thousands of correlated features into two or three numbers without losing what matters?`,
 a:`principal component analysis finds the directions along which the data varies most and projects onto the top few. You'll learn centring and scaling, the covariance matrix and its eigenvectors, explained variance, and when to use t-SNE or UMAP instead.`},
obj:["Explain principal components as orthogonal directions of maximum variance, found from the covariance matrix's eigenvectors (or SVD)","Centre and standardise data, project onto components, and read the explained-variance ratio","Know PCA's uses (visualisation, compression, denoising) and limits, and when to use t-SNE or UMAP"],
lvn:["Directions of spread","Project and explain","Choose components"],
pit:["Forgetting to centre the data, so the first component points at the data's mean instead of along its spread.","Skipping standardisation when features have different units, so PCA just picks the feature with the biggest numbers.","Fitting PCA on all data before the train/test split, which leaks test information into the transform.","Reading distances between clusters in a t-SNE or UMAP plot as meaningful; only local neighbourhoods are preserved."],
mcq:[["What is the first principal component?",["The feature with the largest values","The direction through the data along which the variance is largest","The average of all features","A random projection"],1,"PC1 is the unit vector maximising the variance of the projected data. Each later component maximises the remaining variance while staying perpendicular to the earlier ones."],
 ["How are principal components computed?",["By gradient boosting","As the eigenvectors of the covariance matrix (equivalently, from the SVD of the centred data), ordered by eigenvalue","By k-means","By sorting the features"],1,"Each eigenvalue is the variance along its eigenvector, so sorting by eigenvalue ranks the components."],
 ["The explained-variance ratios are [0.72, 0.18, 0.06, 0.04]. How many components keep 90% of the variance?",["1","2","3","4"],1,"0.72 + 0.18 = 0.90, so two components reach 90%."],
 ["Why can't you interpret the distance between two far-apart clusters in a t-SNE plot?",["t-SNE is random","t-SNE preserves local neighbourhoods, not global distances, so gaps between clusters can be stretched or shrunk arbitrarily","t-SNE only works in 3-D","Because it uses PCA first"],1,"Use t-SNE and UMAP to see which points are neighbours, not how far apart groups are. PCA, being linear, preserves global structure but can miss non-linear patterns."],
 {k:"out",code:R`pts = [(2, 1), (4, 3), (6, 5)]
mx = sum(p[0] for p in pts) / 3
my = sum(p[1] for p in pts) / 3
c = [(x - mx, y - my) for x, y in pts]
cov_xy = sum(a * b for a, b in c) / (len(c) - 1)
print(c, cov_xy)`,a:"[(-2.0, -2.0), (0.0, 0.0), (2.0, 2.0)] 4.0",why:"Centring subtracts the means (4, 3). The points lie on a line, so x and y move together perfectly: the covariance is (4 + 0 + 4) / 2 = 4. All the variance is along the (1, 1) direction."},
 {k:"out",code:R`eig = [5.0, 3.0, 1.5, 0.5]
total = sum(eig)
run = 0
for k, v in enumerate(eig, 1):
    run += v
    print(k, round(run / total, 3))`,a:"1 0.5\n2 0.8\n3 0.95\n4 1.0",why:"Each eigenvalue is the variance along its component. Cumulative ratios show the first two components keep 80% and three keep 95%: the usual way to choose how many to keep."},
 {k:"val",q:"Projecting onto the unit vector <code>v</code>: what is <code>proj[1]</code>?",code:R`v = (0.6, 0.8)
pts = [(1, 0), (3, 4), (-2, 1)]
proj = [round(x * v[0] + y * v[1], 2) for x, y in pts]`,a:["5","5.0"],ev:"proj[1]",why:"3 × 0.6 + 4 × 0.8 = 1.8 + 3.2 = 5.0. (3, 4) points exactly along v, so its whole length (5) survives the projection; that's 1-D PCA coordinates."},
 {k:"pick",q:"This PCA pipeline leaks information from the test set. Which line?",code:R`train, test = split(data)
scaler = fit_scaler(data)
pca = fit_pca(scaler.transform(train), k=10)
X_train = pca.transform(scaler.transform(train))
X_test = pca.transform(scaler.transform(test))`,o:["line 1","line 2","line 3","line 5"],a:1,why:"The scaler is fitted on all the data, so test-set means and standard deviations shape the training features. Fit every preprocessing step (scaler, PCA) on the training data only."}],
sum:`<p><b>PCA</b> finds new axes for the data: the first <b>principal component</b> is the direction of greatest variance, the second the greatest remaining variance perpendicular to it, and so on. They're the <b>eigenvectors</b> of the covariance matrix (or come from the SVD of the centred data), and each eigenvalue is the variance along its component. Projecting onto the top k components gives k numbers per example that keep as much variance as possible.</p><p><b>Centre</b> the data always, <b>standardise</b> when features have different units, fit on training data only, and choose k from the cumulative <b>explained-variance ratio</b>. PCA is great for visualisation, compression, denoising and decorrelating features; for non-linear structure in plots use t-SNE or UMAP, remembering they keep neighbourhoods, not global distances.</p>`,
gl:[["principal component","A direction of maximum remaining variance, orthogonal to the previous ones."],["dimensionality reduction","Representing data with fewer features while keeping most of the information."],["covariance matrix","The matrix of variances (diagonal) and covariances (off-diagonal) of the features."],["eigenvalue","The variance of the data along its eigenvector (principal component)."],["explained-variance ratio","The share of total variance captured by each component."],["projection","A point's coordinate along a direction: its dot product with a unit vector."],["SVD","Singular value decomposition; the numerically preferred way to compute PCA."],["t-SNE / UMAP","Non-linear methods for 2-D maps that preserve local neighbourhoods."]],
q:[{q:"Does PCA always help a downstream model?",a:`<p>No. It keeps directions of high variance, which aren't necessarily the directions that predict the target, so a low-variance feature that matters can be thrown away. It also makes features harder to interpret. It helps when features are many and highly correlated, when data is noisy, when you need speed or memory savings, or for distance-based models suffering from too many dimensions. Treat the number of components as a hyperparameter and validate.</p>`},
 {q:"How is PCA related to the singular value decomposition?",a:`<p>For a centred data matrix X (n × d), the SVD is X = UΣVᵀ. The columns of V are the principal directions, the squared singular values divided by n − 1 are the covariance eigenvalues, and UΣ gives the projected coordinates. Computing the SVD of X directly is more numerically stable than forming XᵀX and eigendecomposing it, and truncated or randomised SVD scales to huge sparse matrices.</p>`}],
exr:"xg12",
vbest:{y:"FgakZw6K1QQ",t:"StatQuest: Principal Component Analysis (PCA), Step-by-Step",c:"StatQuest with Josh Starmer",m:"21:58"},
vmore:[["StatQuest: PCA main ideas in only 5 minutes!!! (video)","https://www.youtube.com/watch?v=HMOI_lkzW08","the short version"],["StatQuest: PCA in Python (video)","https://www.youtube.com/watch?v=Lsue2gEM9D0","doing it with scikit-learn"]]});

MORE({id:"ml.nn",
hook:{s:`<p>You want a program that reads handwritten digits. Writing rules ("a 7 has a horizontal stroke at the top...") fails on messy handwriting. A neural network with about 100,000 adjustable numbers, shown 60,000 labelled examples, gets 98% right without anyone writing a rule.</p>`,
 q:`What is inside that network, and how can stacking simple pieces learn something so complicated?`,
 a:`a neural network is layers of weighted sums followed by non-linear activations. You'll learn neurons, layers and activations, why non-linearity is essential, how to count parameters, and what makes deep networks trainable.`},
obj:["Compute a forward pass: weighted sum plus bias, then an activation, layer by layer","Explain why activations must be non-linear and which ones are used where (ReLU, GELU, sigmoid, softmax)","Count parameters and describe the tools that make deep networks train (initialisation, normalisation, residual connections)"],
lvn:["Neurons and layers","Forward pass","Going deep"],
pit:["Stacking layers without non-linear activations: the whole network collapses into one linear function.","Putting a sigmoid on the output of a regression network, which squashes predictions into (0, 1).","Initialising all weights to the same value, so every neuron in a layer learns the same thing.","Using sigmoid or tanh in deep hidden layers, where they saturate and gradients vanish."],
mcq:[["What does a single neuron compute?",["The average of its inputs","A weighted sum of its inputs plus a bias, passed through an activation function","The maximum input","A random number"],1,"z = w·x + b, then output = activation(z). A layer is many neurons reading the same inputs."],
 ["Why must hidden layers use a non-linear activation?",["To make training faster","Without it, any stack of layers equals a single linear layer, so depth adds nothing","To keep outputs positive","To reduce the number of parameters"],1,"W₂(W₁x + b₁) + b₂ is still linear in x. Non-linearities let networks model curves, interactions and XOR."],
 ["Which activation is the usual default for hidden layers?",["Sigmoid","ReLU (or GELU in transformers)","Softmax","Step function"],1,"ReLU (max(0, z)) is cheap and doesn't saturate for positive inputs, so gradients flow well. Softmax is for multi-class outputs; sigmoid for binary outputs and gates."],
 ["What problem do residual (skip) connections solve?",["Overfitting","Very deep networks becoming hard to train: adding the input to the layer's output gives gradients a direct path back","Too many parameters","Slow inference"],1,"With y = x + F(x), each block only has to learn a correction and gradients pass straight through the addition. ResNets and transformers rely on this."],
 {k:"out",code:R`def relu(z):
    return max(0.0, z)
x = [1.0, 2.0]
W = [[0.5, -1.0], [1.0, 1.0]]
b = [0.5, -2.0]
h = [relu(sum(w * v for w, v in zip(row, x)) + bj) for row, bj in zip(W, b)]
print(h)`,a:"[0.0, 1.0]",why:"Neuron 1: 0.5 − 2 + 0.5 = −1.0, clipped to 0 by ReLU. Neuron 2: 1 + 2 − 2 = 1.0. Each row of W is one neuron's weights."},
 {k:"out",code:R`sizes = [784, 128, 64, 10]
params = [a * b + b for a, b in zip(sizes, sizes[1:])]
print(params, sum(params))`,a:"[100480, 8256, 650] 109386",why:"Each dense layer has in × out weights plus out biases: 784·128 + 128 = 100,480, and so on. Almost all the parameters sit in the first layer, which reads the 784 pixels."},
 {k:"val",q:"Without activations, two layers collapse into one. What single weight <code>w</code> does this two-layer linear network equal?",code:R`w1, b1 = 3.0, 1.0
w2, b2 = 2.0, -4.0
# y = w2 * (w1 * x + b1) + b2 = w * x + b
w = w2 * w1
b = w2 * b1 + b2`,a:["6","6.0"],ev:"w",why:"y = 2(3x + 1) − 4 = 6x − 2. Two linear layers are just one linear layer with w = 6 and b = −2: depth without non-linearity is wasted."},
 {k:"pick",q:"This forward pass is meant for a 3-class classifier. Which line is a problem?",code:R`h = relu(matvec(W1, x) + b1)
h = relu(matvec(W2, h) + b2)
logits = matvec(W3, h) + b3
probs = sigmoid(logits)
label = argmax(probs)`,o:["line 1","line 2","line 3","line 4"],a:3,why:"For mutually exclusive classes use softmax, so the probabilities compete and sum to 1. Independent sigmoids are for multi-label problems, where several classes can be true at once."}],
sum:`<p>A <b>neural network</b> stacks layers; each layer computes weighted sums of its inputs plus biases (a matrix multiplication) and applies a non-linear <b>activation</b>. Without non-linearity, any number of layers equals one linear layer. ReLU and GELU are the hidden-layer defaults; sigmoid gives a probability for binary outputs, softmax a distribution over classes, and a linear output suits regression.</p><p>Training adjusts all the weights by backpropagation and gradient descent to lower a loss. Depth lets networks build features out of features, and a few ideas make deep networks trainable: careful initialisation (He/Xavier), normalisation layers, <b>residual connections</b> and adaptive optimisers. MLPs suit tabular inputs, CNNs images, and transformers language and almost everything else.</p>`,
gl:[["neuron","A unit computing activation(w·x + b)."],["layer","A group of neurons that all read the same inputs; a matrix multiplication plus activation."],["activation function","A non-linear function applied after the weighted sum (ReLU, GELU, sigmoid, tanh)."],["ReLU","max(0, z): the default hidden-layer activation."],["softmax","Converts a vector of scores into probabilities that sum to 1."],["MLP","Multilayer perceptron: a stack of fully connected layers."],["residual connection","Adding a block's input to its output, y = x + F(x), to ease training of deep networks."],["parameters","The weights and biases learned during training."]],
q:[{q:"What's the difference between a parameter and a hyperparameter in a neural network?",a:`<p>Parameters are learned from data by gradient descent: the weights and biases. Hyperparameters are chosen before or around training: number of layers and units, activation, learning rate, batch size, optimiser, regularisation strength, number of epochs. You tune hyperparameters with validation data; the training loop sets the parameters.</p>`},
 {q:"Why do we initialise weights randomly, and why does the scale of the initialisation matter?",a:`<p>If all weights start equal, every neuron in a layer computes the same thing and receives the same gradient, so they stay identical forever; random values break that symmetry. The scale matters because activations and gradients are multiplied layer after layer: too large and they explode, too small and they vanish. He initialisation (variance 2/fan_in) suits ReLU and Xavier/Glorot suits tanh, keeping the signal's variance roughly constant through the layers.</p>`}],
exr:"xg13",
vbest:{y:"aircAruvnKk",t:"But what is a neural network? | Deep learning chapter 1",c:"3Blue1Brown",m:"18:40"},
vmore:[["Gradient descent, how neural networks learn | Chapter 2 (video)","https://www.youtube.com/watch?v=IHZwWFHWa-w","how the network's weights are trained"],["Neural Networks and Deep Learning, by Michael Nielsen (free book)","http://neuralnetworksanddeeplearning.com/","the book this video series recommends for going deeper"]]});

MORE({id:"ml.backprop",
hook:{s:`<p>A network with 10 million weights gets a prediction wrong. To improve it, you need to know, for every single weight, whether nudging it up would make the error smaller or bigger, and by how much. Measuring each weight separately would take 10 million forward passes per training step.</p>`,
 q:`How can you get all 10 million of those derivatives in roughly the time of one extra forward pass?`,
 a:`backpropagation applies the chain rule backward through the computation, reusing intermediate results. You'll learn computational graphs, local derivatives, how gradients flow and accumulate, gradient checking, and why gradients vanish or explode.`},
obj:["Apply the chain rule on a computational graph to get the gradient of the loss for every parameter","Write the backward pass for small networks and verify it with finite differences (gradient checking)","Explain vanishing and exploding gradients and the fixes (ReLU, residuals, normalisation, clipping)"],
lvn:["Chain rule","Backward pass","Healthy gradients"],
pit:["Overwriting gradients instead of adding them when a value is used in several places.","Forgetting to zero the gradients between training steps in frameworks that accumulate them (PyTorch's <code>optimizer.zero_grad()</code>).","Sign errors in hand-written gradients; always gradient-check custom backward code.","Ignoring the activation's derivative: ReLU passes gradient only where its input was positive, sigmoid shrinks it to at most 0.25."],
mcq:[["What does backpropagation compute?",["The model's predictions","The gradient of the loss with respect to every parameter, using the chain rule from the output backward","The best learning rate","The training data's labels"],1,"Forward pass: compute and store intermediate values. Backward pass: start from dL/dL = 1 and multiply local derivatives back to each parameter."],
 ["A value x feeds into two later operations. How is its gradient computed?",["Use only the first path","Add the gradients arriving from both paths","Multiply them","Average them"],1,"By the multivariable chain rule, contributions from every path sum. That's why autograd engines accumulate with +=."],
 ["Why do gradients vanish in deep networks with sigmoid activations?",["Sigmoid is slow to compute","Its derivative is at most 0.25, so multiplying many of them through the layers shrinks the gradient toward zero","Sigmoid has no derivative","The learning rate is too high"],1,"Ten layers can shrink the gradient by 0.25¹⁰ ≈ 10⁻⁶. ReLU, residual connections and normalisation keep gradients a healthy size."],
 ["What is gradient checking?",["Clipping large gradients","Comparing your analytic gradients with finite-difference estimates (f(x + h) − f(x − h)) / 2h to catch bugs","Plotting the loss curve","Checking gradients are positive"],1,"It's too slow for training but perfect for testing a custom backward pass on a few inputs."],
 {k:"out",code:R`x, w, b, y = 2.0, 3.0, 1.0, 5.0
z = w * x + b
loss = (z - y) ** 2
dz = 2 * (z - y)
print(z, loss, dz * x, dz)`,a:"7.0 4.0 8.0 4.0",why:"Forward: z = 7, loss = (7 − 5)² = 4. Backward: dL/dz = 2(z − y) = 4; dz/dw = x = 2 so dL/dw = 8; dz/db = 1 so dL/db = 4."},
 {k:"out",code:R`grad = 1.0
for layer in range(10):
    grad *= 0.25
print(grad < 1e-5, round(grad * 1e6, 2))`,a:"True 0.95",why:"0.25 is the largest possible derivative of the sigmoid. Through 10 such layers the gradient is at most 0.25¹⁰ ≈ 9.5 × 10⁻⁷, so the early layers barely learn: the vanishing-gradient problem."},
 {k:"val",q:"For f = a·b + a with a = 3 and b = 4, what is df/da (<code>da</code>)?",code:R`a, b = 3.0, 4.0
f = a * b + a
# a is used twice: in a*b (local derivative b) and in "+ a" (local derivative 1)
da = b * 1.0 + 1.0`,a:["5","5.0"],ev:"da",why:"a reaches f along two paths, so its gradient is the sum: b (from a·b) + 1 (from + a) = 5. Forgetting one path is the classic accumulation bug."},
 {k:"pick",q:"This backward step for y = relu(w·x) is wrong. Which line?",code:R`z = w * x
y = max(0.0, z)
dy = 1.0
dz = dy * (1.0 if z > 0 else 0.0)
dw = dz * w`,o:["line 1","line 2","line 4","line 5"],a:3,why:"z = w·x, so dz/dw = x and dw = dz · x. Multiplying by w would be the gradient with respect to x."}],
sum:`<p><b>Backpropagation</b> computes the gradient of the loss with respect to every parameter by applying the <b>chain rule</b> backward through the computation graph. The forward pass stores intermediate values; the backward pass starts from the loss and multiplies each node's <b>local derivative</b>, passing gradients to its inputs and <b>adding</b> contributions where a value is used more than once. It costs about as much as one or two forward passes, whatever the number of parameters. PyTorch and JAX do this automatically (autograd).</p><p>Verify hand-written gradients with <b>gradient checking</b>. In deep networks, repeated multiplication can make gradients <b>vanish</b> (sigmoid/tanh saturation) or <b>explode</b>; ReLU-family activations, careful initialisation, normalisation, residual connections and gradient clipping keep them usable.</p>`,
gl:[["backpropagation","Computing all gradients by applying the chain rule from the loss backward."],["chain rule","d(f∘g)/dx = f′(g(x))·g′(x); derivatives of composed functions multiply."],["computational graph","The network's operations as nodes, recording how each value was computed."],["local derivative","How one operation's output changes with its input, used at each node of the backward pass."],["autograd","Automatic differentiation in frameworks like PyTorch and JAX."],["vanishing gradients","Gradients shrinking toward zero through many layers, so early layers stop learning."],["exploding gradients","Gradients growing huge through many layers, making training unstable."],["gradient clipping","Capping the gradient's size before the update step."]],
q:[{q:"Why is reverse-mode differentiation (backprop) used for neural networks rather than forward-mode?",a:`<p>Forward mode computes the derivative of all outputs with respect to one input per pass; reverse mode computes the derivative of one output with respect to all inputs per pass. Training has one scalar loss and millions of parameters, so reverse mode gets every gradient in one backward pass, while forward mode would need one pass per parameter. The cost is memory: reverse mode must keep the forward activations (gradient checkpointing trades recomputation for memory).</p>`},
 {q:"What is gradient checkpointing?",a:`<p>Backpropagation needs the activations from the forward pass, and storing all of them for a large model and long sequences takes a lot of GPU memory. Checkpointing stores only some activations (for example at block boundaries) and recomputes the others during the backward pass. It costs roughly one extra forward pass of compute but can cut activation memory dramatically, allowing bigger models or batches.</p>`}],
exr:"xg14",
vbest:{y:"Ilg3gGewQ5U",t:"Backpropagation, intuitively | Deep Learning Chapter 3",c:"3Blue1Brown",m:"12:47"},
vmore:[["Backpropagation calculus | Chapter 4 (video)","https://www.youtube.com/watch?v=tIeHLnjs5U8","the same idea with the derivatives written out"],["The spelled-out intro to neural networks and backpropagation: building micrograd (Andrej Karpathy, video)","https://www.youtube.com/watch?v=VMj-3S1tku0","build an autograd engine from scratch in Python"]]});

MORE({id:"ml.cnn",
hook:{s:`<p>A 224 × 224 colour photo has 150,528 numbers. A fully connected layer with just 1,000 neurons on top of it needs 150 million weights, and it would have to learn "cat ear" separately for every position in the image. Yet a ResNet recognises cats anywhere in the picture with far fewer weights per layer.</p>`,
 q:`How do convolutional networks see patterns anywhere in an image without a weight for every pixel?`,
 a:`convolutions slide small shared filters across the image. You'll learn kernels, padding, stride, channels and pooling, output-size and parameter arithmetic, receptive fields, and why transfer learning from pretrained CNNs is standard practice.`},
obj:["Compute a convolution with padding and stride, and the output size (n + 2p − k) / s + 1","Explain weight sharing, channels and pooling, and count a conv layer's parameters","Explain receptive fields, the feature hierarchy, and transfer learning from pretrained models"],
lvn:["Slide a filter","Shapes and channels","Deep and pretrained"],
pit:["Getting output sizes wrong by forgetting padding or stride; write the formula down.","Counting conv parameters per pixel: they depend on channels and kernel size only, not on image size.","Training a CNN from scratch on a few thousand images instead of fine-tuning a pretrained one.","Applying augmentations that change the label (flipping digits like 6 and 9, rotating text)."],
mcq:[["Why do CNNs use far fewer parameters than fully connected layers on images?",["They use smaller images","A filter's few weights are shared across every position, instead of one weight per pixel per neuron","They skip the colour channels","They have no biases"],1,"A 3×3 filter on 3 channels has 27 weights + 1 bias, whatever the image size. Sharing also means a pattern learned in one place is detected everywhere."],
 ["What does a 2×2 max-pooling layer with stride 2 do?",["Doubles the resolution","Keeps the largest value in each 2×2 block, halving height and width","Averages all pixels","Adds padding"],1,"Pooling downsamples, which makes later layers cheaper and gives a little tolerance to small shifts. Strided convolutions are a common alternative."],
 ["What do early and late layers of a trained CNN typically detect?",["Both detect whole objects","Early layers detect edges and textures; later layers combine them into parts and objects","Early layers detect objects; later layers edges","They detect colours only"],1,"Each layer's receptive field is larger than the last, so features grow from local edges to object-level patterns."],
 ["You have 2,000 labelled X-ray images. What's the best starting point?",["Train a large CNN from scratch","Fine-tune a CNN pretrained on a large dataset such as ImageNet","Use a fully connected network","Use k-means on the pixels"],1,"Pretrained early layers already detect general visual features. Replacing the final layer and fine-tuning needs far less data and usually beats training from scratch."],
 {k:"out",code:R`def out_size(n, k, s, p):
    return (n + 2 * p - k) // s + 1
print(out_size(32, 3, 1, 1), out_size(32, 5, 1, 0), out_size(224, 7, 2, 3))`,a:"32 28 112",why:"A 3×3 kernel with padding 1 keeps 32 ('same' padding). A 5×5 kernel without padding loses 4 pixels: 28. ResNet's first layer (7×7, stride 2, padding 3) halves 224 to 112."},
 {k:"out",code:R`xs = [3, 3, 3, 9, 9, 9]
k = [-1, 0, 1]
out = [sum(k[j] * xs[i + j] for j in range(3)) for i in range(len(xs) - 2)]
print(out)`,a:"[0, 6, 6, 0]",why:"The kernel [−1, 0, 1] measures how the signal changes across three positions. It's zero on flat regions and 6 around the jump from 3 to 9: an edge detector, the kind of filter first-layer CNNs learn."},
 {k:"val",q:"How many parameters (<code>params</code>) does this conv layer have?",code:R`c_in, c_out, k = 64, 128, 3
params = c_in * c_out * k * k + c_out`,a:"73856",ev:"params",why:"Each of the 128 filters spans all 64 input channels with a 3×3 kernel (576 weights) plus one bias: 128 × 577 = 73,856, independent of the image's height and width."},
 {k:"pick",q:"This 2-D convolution (stride 1, no padding) has a bug. Which line?",code:R`def conv(img, ker):
    k = len(ker)
    n = len(img) - k
    return [[sum(ker[a][b] * img[i + a][j + b] for a in range(k) for b in range(k))
             for j in range(n)] for i in range(n)]`,o:["line 2","line 3","line 4","line 5"],a:1,why:"There are n − k + 1 valid positions along each axis, not n − k. With <code>n = len(img) - k</code> the last row and column of outputs are dropped; it should be <code>len(img) - k + 1</code>."}],
sum:`<p>A <b>convolution</b> slides a small learned filter (kernel) over the image, multiplying and summing at every position. Because the same weights are used everywhere (<b>weight sharing</b>), a pattern learned once is detected anywhere, and the parameter count depends only on kernel size and channels: c_in × c_out × k × k + c_out. <b>Padding</b> and <b>stride</b> control the output size, (n + 2p − k) // s + 1, and <b>pooling</b> or strided convolutions downsample.</p><p>Stacked layers grow the <b>receptive field</b>, so features go from edges to textures to parts to objects. Architectures evolved from LeNet and AlexNet to VGG, ResNet (residual connections), EfficientNet and MobileNet; Vision Transformers now compete. In practice you start from a <b>pretrained</b> backbone, fine-tune it, and use data augmentation.</p>`,
gl:[["convolution","Sliding a small kernel over the input and taking a weighted sum at each position."],["kernel / filter","The small grid of learned weights a convolution applies."],["padding","Zeros added around the border to control output size and keep edge information."],["stride","How many positions the kernel moves at each step."],["channel","One 2-D slice of a feature map (red, green, blue, or a learned feature)."],["pooling","Downsampling by taking the max or average over small windows."],["receptive field","The region of the input that one output value depends on."],["transfer learning","Starting from a model pretrained on a large dataset and fine-tuning it for a new task."]],
q:[{q:"What is the difference between translation equivariance and translation invariance in CNNs?",a:`<p>Convolution is equivariant: shift the input and the feature map shifts by the same amount, because the same filter is applied everywhere. Invariance (the final prediction doesn't change when the object moves) comes from pooling and global pooling, which throw away exact positions, plus data augmentation. Classification wants invariance; detection and segmentation need to keep position information.</p>`},
 {q:"What is a 1×1 convolution used for?",a:`<p>It mixes channels at each pixel without looking at neighbours: effectively a small dense layer applied to every position. It's used to change the number of channels cheaply (bottleneck layers in ResNet and Inception reduce channels before an expensive 3×3 convolution), to add non-linearity between layers, and as the pointwise half of depthwise-separable convolutions in MobileNet.</p>`}],
exr:"xg15",
vbest:{y:"HGwBXDKFk9I",t:"Neural Networks Part 8: Image Classification with Convolutional Neural Networks (CNNs)",c:"StatQuest with Josh Starmer",m:"15:24"},
vmore:[["But what is a convolution? (3Blue1Brown, video)","https://www.youtube.com/watch?v=KuXjwB4LzSA","the operation itself, from probability to image filters"],["CS231n notes: Convolutional Neural Networks","https://cs231n.github.io/convolutional-networks/","Stanford's course notes on layers, shapes and architectures"]]});
}
{
MORE({id:"ml.recsys",
hook:{s:`<p>An online shop has 5 million products and 20 million customers. The home page has room for 12 items and must render in under 200 ms. A new customer who signed up a minute ago should still see something sensible, and the team wants people to buy more, not just click more.</p>`,
 q:`How do you pick 12 items out of 5 million for each person, fast, and know the choice is any good?`,
 a:`recommenders combine collaborative filtering, content features and a multi-stage pipeline. You'll learn user- and item-based filtering, matrix factorisation and embeddings, candidate generation → ranking → re-ranking, cold start, and how to evaluate offline and online.`},
obj:["Explain collaborative filtering (user-based, item-based) and matrix factorisation, and when content-based methods are needed","Describe the multi-stage architecture: candidate generation, ranking, re-ranking","Handle cold start and feedback loops, and evaluate with recall@k, NDCG and A/B tests"],
lvn:["Similar users, items","Factorise and embed","Stages and evaluation"],
pit:["Judging a recommender only by offline accuracy; the online A/B test on the business metric decides.","Ignoring feedback loops: the model only learns from what it showed, so popular items get more popular.","Treating a non-click as a dislike; the user may simply never have seen the item (position and exposure bias).","No plan for new users or new items (cold start)."],
mcq:[["What does collaborative filtering use to make recommendations?",["Only item descriptions","Patterns in user–item interactions: users who behaved alike, or items consumed by the same people","Random sampling","The user's age only"],1,"It needs no knowledge of what the items are, only who interacted with what. That's its power, and why it can't handle brand-new items with no interactions."],
 ["Why are large recommenders built in stages (candidate generation, then ranking)?",["To use more servers","A heavy ranking model can't score millions of items per request, so a cheap retrieval step first narrows them to a few hundred","Because one model can't be trained","For privacy"],1,"Retrieval (embeddings + approximate nearest neighbours, co-occurrence, popularity) is fast and broad; ranking is precise and expensive; re-ranking adds diversity and business rules."],
 ["A brand-new user signs up. What can you recommend?",["Nothing until they buy something","Popular or trending items, items matching onboarding choices or context (location, device), then adapt quickly from their first clicks","Random items only","The same items as the previous user"],1,"That's the cold-start problem. Content and context features plus popularity bridge the gap until interaction data arrives; bandits help explore."],
 ["In matrix factorisation, how is a rating predicted?",["By averaging all ratings","As the dot product of the user's and the item's learned latent vectors","By the nearest neighbour's rating","By the item's price"],1,"Each user and item gets a short embedding; their dot product approximates the rating. Two-tower retrieval models generalise the same idea with neural networks."],
 {k:"out",code:R`hist = {"ann": {"a", "b", "c"}, "bob": {"a", "b"}, "cy": {"b", "d"}}
users = {}
for u, items in hist.items():
    for i in items:
        users.setdefault(i, set()).add(u)
both = users["a"] & users["b"]
print(sorted(both), len(users["b"]))`,a:"['ann', 'bob'] 3",why:"Inverting the history gives item → users. Items a and b share two users (ann and bob), while b has three users in total. Co-occurrence counts like this are the raw material of item-based filtering."},
 {k:"out",code:R`import math
recommended = ["x", "a", "y", "b"]
relevant = {"a", "b"}
dcg = sum(1 / math.log2(i + 2) for i, it in enumerate(recommended) if it in relevant)
ideal = 1 / math.log2(2) + 1 / math.log2(3)
print(round(dcg, 3), round(dcg / ideal, 3))`,a:"1.062 0.651",why:"The hits sit at positions 2 and 4, worth 1/log₂3 + 1/log₂5 ≈ 0.631 + 0.431. The ideal list would put both first (1 + 0.631), so NDCG ≈ 0.651. NDCG rewards putting relevant items near the top."},
 {k:"val",q:"With these latent vectors, what rating does the model predict for ann and the movie (<code>pred</code>)?",code:R`user = {"ann": [1.0, 0.5]}
item = {"heist": [4.0, 2.0]}
pred = sum(u * v for u, v in zip(user["ann"], item["heist"]))`,a:["5","5.0"],ev:"pred",why:"1.0 × 4.0 + 0.5 × 2.0 = 5.0. Matrix factorisation's prediction is just a dot product, which is why it scales: you can search for items with the highest dot product using vector indexes."},
 {k:"pick",q:"This offline evaluation overstates how good the recommender is. Which line is the problem?",code:R`train, test = split_by_time(interactions, cutoff)
model = fit(train)
recs = model.recommend(user, n=10)
hits = [r for r in recs if r in test_items[user] or r in train_items[user]]
recall = len(hits) / len(test_items[user])`,o:["line 1","line 2","line 4","line 5"],a:2,why:"Items the user already interacted with in training count as hits, so recommending what they already have looks great. Exclude seen items from the recommendations and count only test-period items as relevant."}],
sum:`<p>Recommenders predict what a user will want. <b>Collaborative filtering</b> uses interaction patterns: user-based (similar users liked it) or item-based (it's often consumed with what you liked). <b>Matrix factorisation</b> learns a latent vector per user and item so that dot products predict preferences; two-tower neural models extend this. <b>Content-based</b> methods use item features and handle new items.</p><p>Production systems are staged: <b>candidate generation</b> narrows millions of items to hundreds (embeddings + ANN search, co-occurrence, popularity), <b>ranking</b> scores them with a rich model, <b>re-ranking</b> adds diversity, freshness and business rules. Plan for <b>cold start</b>, watch for feedback loops and position bias, measure offline with recall@k and NDCG, and decide with A/B tests on long-term metrics.</p>`,
gl:[["collaborative filtering","Recommending from patterns of user–item interactions, not item content."],["item-based filtering","Recommending items similar to ones the user liked, by co-occurrence."],["matrix factorisation","Learning user and item vectors whose dot products approximate the interaction matrix."],["candidate generation","The fast first stage that retrieves a few hundred items from millions."],["ranking model","The slower second stage that scores candidates precisely with rich features."],["cold start","Making recommendations for new users or items without interaction history."],["implicit feedback","Signals like clicks, views and purchases, as opposed to explicit ratings."],["position bias","Items shown higher get more clicks regardless of relevance."]],
q:[{q:"How would you handle cold start for new items in a recommender?",a:`<p>Use content: embed the item from its text, images, category and price, and place it near similar existing items so retrieval can find it. Give new items controlled exposure (an exploration slot, a bandit, or a boost for fresh items) to gather interactions quickly, then let collaborative signals take over. Track how fast new items reach their first interactions as a health metric.</p>`},
 {q:"What feedback loops can a recommender create, and how do you limit them?",a:`<p>The model learns from clicks on what it chose to show, so it keeps showing similar things: popular items get more popular, niche items never get a chance, and users get narrowed into a bubble. Mitigations: reserve some traffic for exploration (random or bandit slots), log impressions and correct for exposure and position bias (inverse propensity weighting), add diversity in re-ranking, and evaluate long-term metrics such as retention, not just immediate clicks.</p>`}],
exr:"xg16",
vbest:{y:"h9gpufJFF-0",t:"Lecture 43 — Collaborative Filtering | Stanford University",c:"Artificial Intelligence - All in One",m:"20:53"},
vmore:[["Mining of Massive Datasets, chapter 9: Recommendation Systems","http://www.mmds.org/","the free textbook for this Stanford course"],["Recommendation System Infra Basics 1 (Hello Interview, video)","https://www.youtube.com/watch?v=GncgOIiMII8","how the stages fit together in production"]]});

MORE({id:"ml.rl",
hook:{s:`<p>A robot vacuum gets +10 when it finishes a room and −1 for every minute it runs. Nobody tells it which turn to take at each doorway. After thousands of runs it has learned a route; along the way it also discovered that hiding under the sofa ended the episode early.</p>`,
 q:`How can an agent learn good decisions from rewards alone, when the payoff for an action may only come much later?`,
 a:`reinforcement learning learns a policy that maximises long-term reward through trial and error. You'll learn states, actions, rewards and discounting, value functions and Q-learning, exploration vs exploitation, policy gradients, and how RL trains modern language models.`},
obj:["Describe the RL loop (agent, environment, state, action, reward, policy) and compute discounted returns","Explain value functions, the Bellman equation and Q-learning, and the exploration–exploitation trade-off","Contrast value-based and policy-gradient methods, and explain RLHF and reward hacking"],
lvn:["Rewards and returns","Values and Q-learning","Policies and RLHF"],
pit:["Always acting greedily on current estimates, so better actions are never discovered.","Designing a reward that can be gamed (reward hacking): the agent optimises what you measure, not what you meant.","Treating RL as the default for any decision problem; if you have labels, supervised learning is far more sample-efficient.","Forgetting that a terminal state has no future value in the update target."],
mcq:[["What does the discount factor γ (0 ≤ γ < 1) do?",["Speeds up training","Makes rewards further in the future count less, so the return stays finite and the agent prefers sooner rewards","Controls exploration","Sets the learning rate"],1,"The return is r₀ + γr₁ + γ²r₂ + …. γ near 1 makes the agent far-sighted; γ = 0 makes it care only about the immediate reward."],
 ["What is the exploration–exploitation trade-off?",["Choosing between two neural networks","Balancing trying actions to learn more (explore) against using the best action known so far (exploit)","Choosing the discount factor","Splitting data into train and test"],1,"Pure exploitation can lock in a mediocre choice; pure exploration never cashes in. ε-greedy, UCB and Thompson sampling are standard strategies."],
 ["What does a Q-value Q(s, a) represent?",["The immediate reward only","The expected discounted return from taking action a in state s and acting well afterwards","The probability of action a","The number of visits to s"],1,"Q-learning moves Q(s, a) toward r + γ·max Q(s′, ·), the Bellman target. Acting greedily on learned Q-values gives the policy."],
 ["How is RL used to train chat assistants (RLHF)?",["It isn't","A reward model is trained on human preference comparisons, then the language model is optimised (e.g. with PPO) to produce responses the reward model scores highly","RL generates the training text","RL replaces pretraining"],1,"Pretraining and supervised fine-tuning come first; RLHF then nudges the model toward preferred behaviour. RL with verifiable rewards (tests passing, correct maths answers) trains reasoning models."],
 {k:"out",code:R`rewards = [0, 0, 0, 10]
for gamma in (1.0, 0.9, 0.5):
    g = sum(r * gamma ** t for t, r in enumerate(rewards))
    print(gamma, round(g, 3))`,a:"1.0 10.0\n0.9 7.29\n0.5 1.25",why:"The reward arrives after three steps, so it's worth γ³ × 10: 10, 7.29 or 1.25. A small γ makes delayed rewards almost invisible, which is why long-horizon tasks need γ close to 1."},
 {k:"out",code:R`Q = {("s", "left"): 0.0, ("s", "right"): 0.0, ("t", "go"): 4.0}
alpha, gamma = 0.5, 0.9
target = 1.0 + gamma * max(v for (st, a), v in Q.items() if st == "t")
Q[("s", "right")] += alpha * (target - Q[("s", "right")])
print(round(target, 2), round(Q[("s", "right")], 2))`,a:"4.6 2.3",why:"The target is the reward 1 plus γ times the best value in the next state t (4.0): 1 + 3.6 = 4.6. With α = 0.5, Q moves halfway from 0 to 4.6, giving 2.3. That's one Q-learning update."},
 {k:"val",q:"With ε-greedy, the random number <code>u</code> is 0.07 and ε is 0.1. Which action index (<code>action</code>) is taken?",code:R`q = [1.2, 3.4, 0.5]
epsilon, u, random_action = 0.1, 0.07, 2
if u < epsilon:
    action = random_action
else:
    action = q.index(max(q))`,a:"2",ev:"action",why:"0.07 < 0.1, so this step explores and takes the random action 2, even though action 1 has the highest value. About 10% of steps explore like this."},
 {k:"pick",q:"This Q-learning update is wrong. Which line?",code:R`def update(Q, s, a, r, s2, done, alpha, gamma, actions):
    best_next = max(Q[(s2, b)] for b in actions)
    target = r + gamma * best_next
    Q[(s, a)] += alpha * (target - Q[(s, a)])`,o:["line 2","line 3","line 4","line 1"],a:1,why:"When the episode is over (<code>done</code>) there's no future: the target must be just r. Line 3 always adds γ·best_next, leaking value from beyond the end of the episode."}],
sum:`<p>In <b>reinforcement learning</b> an agent observes a state, takes an action, receives a <b>reward</b> and a new state, and learns a <b>policy</b> that maximises the expected <b>discounted return</b>. Value-based methods learn how good states or actions are: <b>Q-learning</b> moves Q(s, a) toward r + γ·max Q(s′, ·) (the Bellman target), and DQN does it with a neural network. Policy-gradient methods (REINFORCE, PPO) adjust the policy directly; actor-critic methods combine both.</p><p>The hard parts are <b>exploration vs exploitation</b>, credit assignment for delayed rewards, sample inefficiency, and <b>reward hacking</b>. RL powers game-playing systems, robotics, bandits for recommendations, and the RLHF and verifiable-reward training that make language models helpful and better at reasoning.</p>`,
gl:[["agent / environment","The learner that acts, and the world it acts in."],["policy","The agent's rule for choosing an action in each state."],["reward","The scalar feedback received after each action."],["return","The (discounted) sum of future rewards."],["discount factor (γ)","How much less a reward counts for each step it is delayed."],["Q-value","The expected return of taking an action in a state and then acting well."],["exploration vs exploitation","Trying new actions to learn versus using the best known one."],["RLHF","Reinforcement learning from human feedback: optimising a model against a reward model trained on human preferences."]],
q:[{q:"When would you use a multi-armed bandit instead of full reinforcement learning?",a:`<p>When actions don't change future states: each decision is independent, like which headline or ad to show to the next visitor. Bandits (ε-greedy, UCB, Thompson sampling) handle exploration vs exploitation without modelling state transitions, learn much faster and are easy to deploy. Contextual bandits add user features. Full RL is needed when actions affect what happens next, as in games, robotics or long user journeys.</p>`},
 {q:"What's the difference between on-policy and off-policy learning?",a:`<p>On-policy methods (SARSA, REINFORCE, PPO) learn about the policy that is generating the data, so old data from earlier policies is of limited use. Off-policy methods (Q-learning, DQN) learn the value of a target policy (for example the greedy one) from data generated by a different behaviour policy, so they can reuse replay buffers and logged data. Off-policy is more sample-efficient but can be less stable.</p>`}],
exr:"xg17",
vbest:{y:"Z-T0iJEXiwM",t:"Reinforcement Learning: Essential Concepts",c:"StatQuest with Josh Starmer",m:"18:13"},
vmore:[["Reinforcement Learning with Neural Networks: Essential Concepts (video)","https://www.youtube.com/watch?v=9hbQieQh7-o","policy gradients with a small neural network"],["Stanford CS234: Reinforcement Learning, Lecture 1 (video)","https://www.youtube.com/watch?v=WsvFL-LjA6U","the university course, for going deeper"]]});

MORE({id:"ml.mlsd",
hook:{s:`<p>The interviewer says: "Design a system that detects harmful posts on a social network with 500 million daily posts." You start describing a transformer classifier. Ten minutes later you haven't mentioned where labels come from, how fast a decision is needed, what happens when the model is unsure, or how you'd know it stopped working.</p>`,
 q:`What does an ML system design answer actually need to cover, and in what order?`,
 a:`ML system design is mostly everything around the model. You'll learn a framework: clarify the goal and metrics, data and labels, features, model choice from baseline up, training and evaluation, serving and latency, A/B testing, and monitoring for drift.`},
obj:["Turn a vague product goal into an ML task with offline metrics, online metrics and guardrails","Design the data, labelling, feature, training and serving pipeline, including multi-stage retrieval and ranking","Plan evaluation (time-based splits, A/B tests) and monitoring (data drift, feedback loops, retraining)"],
lvn:["Frame the problem","Data to serving","Measure and monitor"],
pit:["Jumping to the model before clarifying the objective, scale, latency and what action the prediction drives.","Random train/test splits for data with a time order, which leaks the future into training.","Computing features differently in training and serving (training–serving skew).","Shipping without monitoring: inputs drift, labels change meaning, and accuracy quietly decays."],
mcq:[["What should you do first in an ML system design interview?",["Pick the model architecture","Clarify the business goal, constraints (latency, scale, cost) and how the prediction will be used, then define metrics","Draw the database schema","Discuss GPUs"],1,"The objective decides everything else: the label, the metric, the latency budget, whether you need real-time serving at all."],
 ["Why split training and test data by time for a fraud model?",["It's faster","Production predicts the future from the past; a random split lets the model learn from patterns that only appear later, inflating offline scores","Random splits are illegal","Fraud has no timestamps"],1,"Time-based splits mimic deployment and catch features that drift or leak. Fraud patterns change quickly, so this matters a lot."],
 ["What is training–serving skew?",["The model is too big to serve","Features computed one way in the training pipeline and another way online, so the model sees different inputs in production","Serving uses a GPU and training a CPU","The test set is skewed"],1,"A feature store or shared feature code, plus logging the features actually served and training on those logs, prevents it."],
 ["Offline AUC improved by 2%, but the A/B test shows no change in user reports. What's most likely?",["The A/B test is broken, ship anyway","The offline metric doesn't capture what drives the business metric (or the gain is in a region that doesn't matter); investigate before shipping","AUC is always right","The model needs more layers"],1,"Offline metrics are proxies. Check slices, calibration at the operating threshold, latency effects, and whether the improvement touches the decisions that matter."],
 {k:"out",code:R`dau = 50_000_000
posts_per_user = 2
avg_qps = dau * posts_per_user / 86400
peak_qps = avg_qps * 3
print(round(avg_qps), round(peak_qps))`,a:"1157 3472",why:"100 million posts a day is about 1,160 per second on average; with a 3× evening peak, about 3,500 per second. That decides whether a large model can score every post synchronously or needs a cheap first-pass filter."},
 {k:"out",code:R`import math
lat = [12, 15, 11, 14, 90, 13, 16, 12, 15, 14, 13, 250, 12, 14, 15, 13, 12, 16, 14, 13]
s = sorted(lat)
p50 = s[math.ceil(0.5 * len(s)) - 1]
p95 = s[math.ceil(0.95 * len(s)) - 1]
print(round(sum(lat) / len(lat), 1), p50, p95)`,a:"29.2 14 90",why:"The median request takes 14 ms, but two slow outliers pull the mean to 29.2 ms and the 95th percentile is 90 ms. Latency budgets are written as percentiles because users feel the slow tail."},
 {k:"val",q:"Which feature names leak (known after prediction time)? Give <code>leaks</code> as a list.",code:R`predict_at = 100
known_at = {"account_age": 0, "posts_today": 99, "report_count_next_day": 124, "moderator_label": 130}
leaks = sorted(f for f, t in known_at.items() if t > predict_at)`,a:["['moderator_label', 'report_count_next_day']","moderator_label, report_count_next_day"],ev:"leaks",why:"Reports from the next day and the moderator's decision don't exist when the post is first scored. Using them in training gives a model that looks excellent offline and fails in production."},
 {k:"pick",q:"This monitoring job will miss real problems. Which line is the weak spot?",code:R`def nightly_check(model, live_features, live_labels):
    drift = psi(train_features, live_features)
    if drift > 0.25:
        alert("input drift")
    acc = accuracy(model, live_features, live_labels)
    if acc < 0.5:
        alert("accuracy dropped")`,o:["line 2","line 3","line 5","line 6"],a:3,why:"Accuracy below 0.5 is a useless threshold for an imbalanced problem: a model that flags nothing can still score 99%. Monitor the metrics that matter (precision and recall at the operating threshold, per slice), with thresholds based on the baseline."}],
sum:`<p>ML system design is about the whole loop, not the model alone. A solid answer goes: <b>clarify</b> the goal, users, scale and latency; <b>frame</b> it as an ML task with offline metrics, online metrics and guardrails; design <b>data and labels</b> (sources, quality, leakage, privacy); choose <b>features</b>; start from a <b>baseline</b> model, then justify a better one; plan <b>training</b> (time-based splits, imbalance, retraining cadence) and <b>serving</b> (batch vs real-time, multi-stage retrieval and ranking, caching, latency percentiles).</p><p>Then close the loop: validate with <b>A/B tests</b>, <b>monitor</b> data drift, prediction drift and slice-level performance, watch for feedback loops and training–serving skew, and plan how humans handle uncertain cases. Back-of-the-envelope numbers (QPS, storage, latency budget) make the design concrete.</p>`,
gl:[["offline vs online metrics","Metrics computed on held-out data versus measured on live users (usually by A/B test)."],["guardrail metric","A metric that must not get worse when you ship (latency, complaints, revenue)."],["training–serving skew","Differences between the features seen in training and those computed in production."],["feature store","A system that computes and serves the same features for training and inference."],["data drift","A change in the distribution of model inputs over time."],["concept drift","A change in the relationship between inputs and the label."],["shadow deployment","Running a new model on live traffic without acting on its predictions, to compare safely."],["p95 / p99 latency","The response time that 95% / 99% of requests beat."]],
q:[{q:"Design a fraud detection system for card payments.",a:`<p>Goal: block fraudulent transactions within about 100 ms while keeping false declines low. Labels: chargebacks (arrive weeks later), plus analyst reviews. Features: transaction amount and merchant, velocity features (transactions in the last hour per card and device), geography vs history, device fingerprint, merchant risk. Model: rules plus a gradient-boosted tree scoring in real time from a low-latency feature store; possibly graph features for fraud rings. Decision: score → approve, decline or step-up authentication, with thresholds from cost analysis.</p><p>Evaluation: time-based splits, precision/recall at the operating point, dollars saved vs false-decline cost. Monitoring: drift and attacker adaptation, delayed-label backtesting, and frequent retraining.</p>`},
 {q:"How do you decide between batch and real-time inference?",a:`<p>Batch (precompute predictions on a schedule and look them up) is simpler, cheaper and fine when inputs change slowly or predictions can be a few hours old: daily recommendations, churn scores, email targeting. Real-time inference is needed when the prediction depends on fresh context (the current session, the transaction being made, a search query) or when the item space is too large to precompute for every user. Many systems mix both: batch-computed embeddings and candidates, real-time ranking with fresh features.</p>`}],
exr:"xg18",
vbest:{y:"9KUC_nHydZg",t:"Harmful Content Detection / Content Moderation | ML System Design Problem Breakdown",c:"Hello Interview",m:"53:35"},
vmore:[["Recommendation System Infra Basics 1 (video)","https://www.youtube.com/watch?v=GncgOIiMII8","the infrastructure side of a recommender"]]});

MORE({id:"ml.features",
hook:{s:`<p>Your taxi-fare model gets the pickup time as <code>"2024-03-09 23:47"</code>, the city as one of 900 names, and the trip distance with 3% missing. Fed raw, a linear model can't use the timestamp at all, the city becomes 900 sparse columns, and the code that drops missing rows throws away the airport trips, which are the ones most often missing distance.</p>`,
 q:`How do you turn messy raw columns into features a model can learn from, without leaking information or breaking in production?`,
 a:`feature engineering encodes domain knowledge as numbers. You'll learn transforms for numbers (scaling, logs), categories (one-hot, target encoding, hashing), time (cyclical and recency features) and missing values, and how to do it all leak-free with pipelines.`},
obj:["Choose transforms for numeric, categorical, time and text features (scaling, log, one-hot, target encoding, cyclical encoding)","Handle missing values with imputation and missing indicators","Prevent leakage and training–serving skew by fitting preprocessing on training data only and sharing code with serving"],
lvn:["Numbers and categories","Time and missing data","Leak-free pipelines"],
pit:["Fitting scalers, encoders or imputers on the full dataset before splitting.","Target-encoding categories with their own rows' labels (in-fold), which leaks the answer.","Dropping rows with missing values when missingness carries signal.","Encoding hours or weekdays as plain numbers, so 23 and 0 look far apart."],
mcq:[["Which models generally need feature scaling?",["Decision trees and random forests","Distance-based and gradient-trained models: k-NN, k-means, SVMs, linear models with regularisation, neural networks","None","Only naive Bayes"],1,"Trees split on thresholds, so monotonic rescaling doesn't change them. Distances and gradient descent are sensitive to feature scale."],
 ["How should you encode 'city' with 20,000 distinct values for a gradient-boosted model?",["One-hot encode all 20,000","Out-of-fold target encoding, frequency encoding or the feature-hashing trick (or the library's native categorical support)","Drop the feature","Use the city's alphabetical index"],1,"High-cardinality one-hot is huge and sparse. Target encoding is compact but must be computed out of fold. Neural networks would learn an embedding instead."],
 ["Why add an 'is_missing' indicator when imputing?",["To save memory","Because missingness is often informative (no income reported, no previous orders), and the indicator lets the model use that","It's required by pandas","It removes outliers"],1,"Imputing with the median hides the fact that the value was missing; the flag keeps it."],
 ["What's the safest way to avoid preprocessing leakage?",["Preprocess everything once at the start","Put preprocessing inside a pipeline fitted on each training fold and applied unchanged to validation, test and production data","Never preprocess","Shuffle the data twice"],1,"A scikit-learn Pipeline (or a feature store) ensures the statistics come only from training data and that serving uses identical code."],
 {k:"out",code:R`import math
for h in (0, 6, 23):
    a = 2 * math.pi * h / 24
    print(h, round(math.sin(a), 2) + 0.0, round(math.cos(a), 2) + 0.0)`,a:"0 0.0 1.0\n6 1.0 0.0\n23 -0.26 0.97",why:"Each hour becomes a point on a circle. 23:00 lands at (−0.26, 0.97), right next to midnight's (0, 1), whereas the raw numbers 23 and 0 are as far apart as possible."},
 {k:"out",code:R`ages = [20, None, 40, 30, None]
known = sorted(a for a in ages if a is not None)
median = known[len(known) // 2]
filled = [median if a is None else a for a in ages]
flags = [int(a is None) for a in ages]
print(filled, flags)`,a:"[20, 30, 40, 30, 30] [0, 1, 0, 0, 1]",why:"The median of the known ages (20, 30, 40) is 30. Imputing keeps every row; the flags record which values were invented so the model can still tell them apart."},
 {k:"val",q:"With smoothing m = 2 and a global mean of 0.5, what is the target encoding for a city seen once with target 1 (<code>enc</code>)?",code:R`n, city_mean = 1, 1.0
m, global_mean = 2, 0.5
enc = (n * city_mean + m * global_mean) / (n + m)`,a:["0.667","2/3","0.67"],ev:"round(enc, 3)",why:"(1 × 1 + 2 × 0.5) / 3 = 2/3. One observation isn't trusted much, so the encoding is pulled most of the way toward the global mean instead of claiming a 100% rate."},
 {k:"pick",q:"Which line leaks test information into training?",code:R`train, test = split(df)
mean = df["income"].mean()
std = train["income"].std()
train["income_z"] = (train["income"] - mean) / std
test["income_z"] = (test["income"] - mean) / std`,o:["line 1","line 2","line 3","line 5"],a:1,why:"The mean is computed on the whole dataset, including the test rows. Every statistic used by a transform must come from the training data only."}],
sum:`<p>Models only see numbers, so <b>feature engineering</b> decides what they can learn. Numbers: scale them for distance- and gradient-based models, <b>log-transform</b> skewed values, clip outliers. Categories: <b>one-hot</b> for few values; <b>target encoding</b> (out-of-fold, smoothed), frequency encoding or hashing for many; embeddings in neural networks. Time: weekday, hour, holidays, <b>cyclical</b> sin/cos encodings, recency and rolling aggregates. Missing values: impute and add a <b>missing indicator</b>. Ratios and interactions often carry the domain knowledge.</p><p>Do it without leakage: fit every transform on training data only, inside a pipeline, and use the same code (or a feature store) at serving time to avoid <b>training–serving skew</b>. Good features usually beat a fancier model.</p>`,
gl:[["feature engineering","Turning raw data into informative model inputs."],["standardisation","Rescaling to mean 0 and standard deviation 1."],["one-hot encoding","Representing a category as a vector with a single 1."],["target encoding","Replacing a category with a (smoothed) average of the target for that category."],["feature hashing","Mapping categories into a fixed number of buckets with a hash function."],["imputation","Filling in missing values, for example with the median."],["cyclical encoding","Encoding periodic values (hours, days) as sine and cosine."],["pipeline","A chain of preprocessing and model steps fitted together on training data."]],
q:[{q:"How would you build features for predicting whether a user will make a purchase in the next 7 days?",a:`<p>Anchor every feature at the prediction time and only use data from before it. Recency/frequency/monetary features (days since last visit, sessions and purchases in the last 7/30/90 days, average order value), engagement trends (this week vs last), cart and wishlist activity, product categories viewed, device and acquisition channel, and calendar context (payday, holidays). Compute them with point-in-time joins so training rows never see the future, and keep the same code for serving.</p>`}],
exr:"xg19",
vbest:{y:"589nCGeWG1w",t:"One-Hot, Label, Target and K-Fold Target Encoding, Clearly Explained!!!",c:"StatQuest with Josh Starmer",m:"15:23"}});

MORE({id:"ml.knn",
hook:{s:`<p>A small online shop wants to predict whether a visitor will buy, from two numbers: pages viewed and minutes on site. There are only 400 past visits. A colleague suggests "just look at the five most similar past visitors and go with what most of them did". Another suggests counting how often each word in a support email appeared in past complaints.</p>`,
 q:`Can such simple ideas really work, and when do they break down?`,
 a:`k-nearest neighbours and naive Bayes are the two classic "simple but strong" methods. You'll learn how k-NN votes and why scaling and k matter, the curse of dimensionality, and how naive Bayes applies Bayes' rule with an independence assumption, smoothing and log probabilities.`},
obj:["Predict with k-NN (vote or average), choose k, and explain why features must be scaled","Explain the curse of dimensionality and how k-NN relates to vector search","Train and apply a naive Bayes text classifier with Laplace smoothing and log probabilities"],
lvn:["Ask the neighbours","Count the clues","Choose k and smooth"],
pit:["Running k-NN on unscaled features, so the feature with the largest range decides every distance.","Choosing k = 1, which memorises noise; or a huge k, which predicts the majority class everywhere.","Multiplying many small probabilities in naive Bayes until they underflow to 0; add logs instead.","Forgetting smoothing, so a single unseen word makes a class's probability exactly zero."],
mcq:[["What happens when k = 1 in k-NN?",["The model is very smooth","It copies the label of the single closest example, so it fits noise and has high variance","It always predicts the majority class","It can't make predictions"],1,"Small k means low bias and high variance; large k means smoother, more biased predictions. Pick k by validation."],
 ["Why does k-NN struggle with hundreds of features?",["It runs out of memory","In high dimensions distances between points become similar, so 'nearest' carries little meaning (the curse of dimensionality)","It needs labels for every feature","It only supports two features"],1,"As dimensions grow, data becomes sparse and the nearest and farthest neighbours end up at similar distances. Dimensionality reduction or learned embeddings help."],
 ["Why is naive Bayes called 'naive'?",["It ignores the prior","It assumes features are independent of each other given the class","It only works for two classes","It doesn't use probabilities"],1,"Words in an email are clearly not independent, but the assumption makes the model tiny and fast, and the ranking of classes is often still right."],
 ["What does Laplace (add-one) smoothing fix in naive Bayes?",["Overfitting to long documents","Zero probabilities for words never seen with a class, which would wipe out the whole product","Underflow","Class imbalance"],1,"Adding 1 to every word count (and the vocabulary size to the denominator) gives unseen words a small non-zero probability."],
 {k:"out",code:R`import math
train = [((1, 1), "no"), ((2, 1), "no"), ((6, 5), "yes"), ((7, 6), "yes"), ((2, 2), "no")]
q = (5, 5)
near = sorted(train, key=lambda r: math.dist(r[0], q))[:3]
print([lab for _, lab in near])`,a:"['yes', 'yes', 'no']",why:"The two 'yes' points are closest to (5, 5); the third neighbour is (2, 2). The vote is 2 to 1 for 'yes'. k-NN has no training step: all the work happens at prediction time."},
 {k:"out",code:R`import math
p = [1e-5] * 80
product = 1.0
for x in p:
    product *= x
log_sum = sum(math.log(x) for x in p)
print(product, round(log_sum, 1))`,a:"0.0 -921.0",why:"Multiplying 80 probabilities of 10⁻⁵ gives 10⁻⁴⁰⁰, far below the smallest float, so it underflows to 0.0. The sum of logs (−921.0) is perfectly representable and compares classes the same way."},
 {k:"val",q:"With Laplace smoothing, what is P('free' | spam) (<code>p</code>, rounded to 3)?",code:R`count_free_in_spam = 3
total_words_in_spam = 20
vocab_size = 10
p = (count_free_in_spam + 1) / (total_words_in_spam + vocab_size)`,a:["0.133","2/15"],ev:"round(p, 3)",why:"(3 + 1) / (20 + 10) = 4/30 ≈ 0.133. Adding the vocabulary size to the denominator keeps the smoothed probabilities summing to 1 over the vocabulary."},
 {k:"pick",q:"This k-NN predictor gives bad results on data with income (tens of thousands) and age (tens). Which line should change?",code:R`def predict(train, q, k):
    dists = [(math.dist(x, q), y) for x, y in train]
    dists.sort()
    votes = Counter(y for _, y in dists[:k])
    return votes.most_common(1)[0][0]`,o:["line 2","line 3","line 4","line 5"],a:0,why:"Distances computed on raw features are dominated by income; age barely matters. Scale the features (fitted on training data) before computing distances."}],
sum:`<p><b>k-nearest neighbours</b> stores the training data and predicts by looking at the k closest examples: a majority vote for classification, an average for regression. It needs <b>scaled</b> features, a well-chosen k (small k overfits, large k oversmooths) and fast search for big datasets; in high dimensions the <b>curse of dimensionality</b> makes distances less meaningful. The same "find the nearest vectors" idea powers vector databases and retrieval for LLMs.</p><p><b>Naive Bayes</b> applies Bayes' rule assuming features are independent given the class: score = log P(class) + Σ log P(feature | class). With <b>Laplace smoothing</b> and <b>log probabilities</b> it's tiny, fast, needs little data and is a strong text baseline, though its probabilities are poorly calibrated.</p>`,
gl:[["k-nearest neighbours (k-NN)","Predicting from the k most similar training examples."],["Euclidean distance","The straight-line distance between two feature vectors."],["curse of dimensionality","In many dimensions data becomes sparse and distances lose contrast."],["lazy learning","Doing no work at training time and all the work at prediction time, like k-NN."],["naive Bayes","A classifier using Bayes' rule with the assumption that features are independent given the class."],["Laplace smoothing","Adding one to every count so unseen events get a small non-zero probability."],["log-probability","Working with sums of logs instead of products of probabilities to avoid underflow."]],
q:[{q:"How would you make k-NN fast on 100 million examples?",a:`<p>Exact search compares the query with every point, which is too slow. Reduce dimensions first (PCA or learned embeddings), then use an index: k-d trees or ball trees for low dimensions, and approximate nearest-neighbour indexes for high dimensions, such as HNSW graphs, IVF (cluster then search a few clusters) and product quantisation (compress vectors). Libraries like FAISS and vector databases do this, trading a little recall for orders-of-magnitude speed.</p>`}],
exr:"xg20",
vbest:{y:"HVXime0nQeI",t:"StatQuest: K-nearest neighbors, Clearly Explained",c:"StatQuest with Josh Starmer",m:"5:30"},
vmore:[["Naive Bayes, Clearly Explained!!! (video)","https://www.youtube.com/watch?v=O2L2Uv9pdDA","the other half of this lesson"],["Gaussian Naive Bayes, Clearly Explained!!! (video)","https://www.youtube.com/watch?v=H3EjCKtlVog","naive Bayes for numeric features"]]});

MORE({id:"ml.rnn",
hook:{s:`<p>Before 2017, Google Translate ran on LSTMs that read a sentence word by word. They struggled with long sentences ("The keys that the man who lives next door lost <i>are</i>..."): by the verb, the model had half-forgotten the subject. Training them was also slow, because step 50 can't start until step 49 is done.</p>`,
 q:`How do recurrent networks remember the past, why do they forget, and what did Transformers change?`,
 a:`RNNs carry a hidden state from step to step; LSTMs and GRUs add gates to protect it. You'll learn unrolling and backpropagation through time, vanishing gradients, how gates help, and why attention's direct connections and parallel training won.`},
obj:["Unroll an RNN over a sequence and explain how the same weights are reused at every step","Explain backpropagation through time, vanishing and exploding gradients, and how LSTM/GRU gates help","Explain why Transformers replaced RNNs for language, and where recurrence is coming back (state space models)"],
lvn:["Read step by step","Gates and memory","Why attention won"],
pit:["Thinking an RNN has separate weights per time step; it reuses the same ones, which is why it handles any length.","Expecting a plain RNN to remember dozens of steps back; gradients through many tanh steps vanish.","Forgetting to clip gradients when training RNNs, so occasional exploding gradients wreck training.","Assuming Transformers are better at everything: their cost grows with the square of sequence length, which recurrent and state space models avoid."],
mcq:[["What does an RNN's hidden state hold?",["The model's weights","A running summary of the sequence so far, updated at each step from the new input and the previous state","The final prediction only","The vocabulary"],1,"h_t = f(W·x_t + U·h_{t−1} + b). Everything the network remembers has to fit in that vector."],
 ["Why do plain RNNs forget long-range information?",["Their weights are too small to store it","Backpropagation through time multiplies many per-step derivatives, so gradients from distant steps vanish (or explode)","They can't process long inputs","They don't use activations"],1,"If each step scales the gradient by less than 1, after 50 steps it's essentially zero, so early inputs barely influence learning."],
 ["What does the forget gate in an LSTM do?",["Deletes training examples","Decides, per dimension, how much of the previous cell state to keep, letting information pass through many steps almost unchanged","Resets the weights","Chooses the output word"],1,"c_t = f·c_{t−1} + i·g. When f ≈ 1 the cell state (and its gradient) flows through additively, which avoids vanishing."],
 ["Why did Transformers replace LSTMs for language modelling?",["They use fewer parameters","Self-attention connects every position to every other directly and processes all positions in parallel, so training is faster and long-range dependencies are easier","LSTMs can't be trained on GPUs","Transformers don't need data"],1,"An RNN's path between distant words is many steps long and inherently sequential; attention's path is one step and parallel across the sequence."],
 {k:"out",code:R`import math
h, hs = 0.0, []
for x in [1, 0, 0, 0]:
    h = math.tanh(0.8 * x + 0.5 * h)
    hs.append(round(h, 3))
print(hs)`,a:"[0.664, 0.32, 0.159, 0.079]",why:"The input pulse at step 1 sets h to 0.664; with no new input, each step multiplies by about 0.5 (inside tanh), so the memory halves every step. After a few steps the network has almost forgotten it."},
 {k:"out",code:R`grad = 1.0
for step in range(30):
    grad *= 0.5 * (1 - 0.4 ** 2)
print(f"{grad:.1e}")`,a:"5.0e-12",why:"Each step back through time multiplies the gradient by w_h·(1 − h²) = 0.5 × 0.84 = 0.42. After 30 steps it's 0.42³⁰ ≈ 5 × 10⁻¹²: the first step can no longer be learned from. That's the vanishing gradient."},
 {k:"val",q:"How many parameters does this LSTM layer have (<code>params</code>)?",code:R`x_dim, h_dim = 100, 128
per_gate = h_dim * x_dim + h_dim * h_dim + h_dim
params = 4 * per_gate`,a:"117248",ev:"params",why:"Each of the four blocks (input, forget, output gates and the candidate) has 128×100 input weights, 128×128 recurrent weights and 128 biases: 29,312. Four of them make 117,248, four times a plain RNN."},
 {k:"pick",q:"This RNN loop is wrong. Which line?",code:R`h = [0.0] * H
outputs = []
for x in sequence:
    h = tanh(add(matvec(Wx, x), matvec(Wh, x), b))
    outputs.append(matvec(Wy, h))`,o:["line 1","line 3","line 4","line 5"],a:2,why:"The recurrent term must use the previous hidden state: <code>matvec(Wh, h)</code>. Using x again means the network never sees its own past, so it has no memory at all."}],
sum:`<p>A <b>recurrent neural network</b> reads a sequence one element at a time, updating a <b>hidden state</b> h_t = f(W·x_t + U·h_{t−1} + b) with the same weights at every step. It's trained by <b>backpropagation through time</b>, and the long chain of multiplications makes gradients <b>vanish</b> or <b>explode</b>, so plain RNNs forget long-range context (clipping handles explosions). <b>LSTMs</b> and <b>GRUs</b> add gates that control what to write, keep and read from a cell state, letting information and gradients survive many steps.</p><p><b>Transformers</b> replaced them for language: attention links every position directly and trains in parallel across the sequence. Recurrence is returning in efficient forms, state space models such as Mamba, which offer linear-time processing and constant memory for very long sequences.</p>`,
gl:[["recurrent neural network (RNN)","A network that processes sequences step by step, carrying a hidden state."],["hidden state","The vector summarising everything the RNN has seen so far."],["backpropagation through time","Backpropagation on the RNN unrolled across all time steps."],["vanishing gradient","Gradients shrinking toward zero over many steps, so long-range patterns aren't learned."],["LSTM","Long short-term memory: an RNN cell with input, forget and output gates and a cell state."],["GRU","Gated recurrent unit: a simpler gated cell with update and reset gates."],["gradient clipping","Scaling gradients down when their norm exceeds a limit."],["state space model","A modern recurrent architecture (e.g. Mamba) with linear-time sequence processing."]],
q:[{q:"What is teacher forcing in sequence-to-sequence training, and what problem can it cause?",a:`<p>During training, the decoder is fed the true previous token at each step instead of its own prediction, which makes training faster and more stable. At inference it must consume its own outputs, so an early mistake puts it in situations it never saw during training and errors compound (exposure bias). Remedies include scheduled sampling (gradually feeding the model's own predictions), sequence-level training objectives, and beam search at decoding time. Transformer language models are trained the same way, with causal masking.</p>`}],
exr:"xg21",
vbest:{y:"AsNTP8Kwu80",t:"Recurrent Neural Networks (RNNs), Clearly Explained!!!",c:"StatQuest with Josh Starmer",m:"16:37"},
vmore:[["Long Short-Term Memory (LSTM), Clearly Explained (video)","https://www.youtube.com/watch?v=YCzL96nL7j0","how the gates work"],["Stanford CS224N, Lecture 5: Recurrent Neural Networks (video)","https://www.youtube.com/watch?v=fyc0Jzr74y4","the university lecture; opens on YouTube"]]});
}
