// Domains: machine learning foundations, and LLM / AI engineering.
{
const K = (d) => (id, lv, n, eli5, body, keys, q, c, extra) => CON(Object.assign({id: d + "." + id, d, lv, pr: lv <= 1 ? 1 : lv <= 2 ? 2 : 3, n, eli5, body, keys, q, rel: {c: c || []}}, extra || {}));
const ML = K("ml"), LLM = K("llm");

// ---------- Machine learning ----------
ML("intro",0,"What machine learning is",
`Instead of writing rules for spotting spam, you show the computer thousands of emails labelled “spam” or “not spam” and it works out the rules itself.`,
`<p>Machine learning builds models from data instead of hand-written rules. <b>Supervised learning:</b> learn input → label (classification: spam or not; regression: house price). <b>Unsupervised:</b> find structure without labels (clustering, dimensionality reduction). <b>Reinforcement learning:</b> learn actions from rewards. <b>Self-supervised:</b> create labels from the data itself (predict the next word), which is how LLMs are pretrained.</p>
<p>The workflow: define the problem and metric → collect and clean data → split train/validation/test → engineer features → train → evaluate → tune → deploy → monitor for drift.</p>`,
["Supervised, unsupervised, reinforcement, self-supervised.","Always hold out a test set.","Data quality beats algorithm choice.","Pick the metric from the business goal."],
[{q:"Explain the difference between supervised and unsupervised learning with examples.",a:`<p>Supervised learning trains on labelled examples to predict labels for new data: predicting churn from customer history, classifying images. Unsupervised learning finds patterns in unlabelled data: clustering customers into segments, detecting anomalies, compressing features with PCA.</p>`,
 f:[["Where do the labels come from, and what if some of them are wrong?","From people who mark the examples, or from what really happened later, such as who cancelled in the end. A few random mistakes hurt little, but a mistake that comes again and again is learned like everything else. So let two people mark the same few hundred examples: where they often disagree, the rule isn't clear enough yet."],["You want to find fraud, but nobody has marked any old cases. How do you start?","Without labels: look for payments that are unusual for this customer, such as a far bigger amount or a new country. Unusual doesn't mean fraud, so people check the top cases and a few random ones, and each check gives you a label. With enough labels, you can train a supervised model later."]]}],
["ml.overfit","ml.linreg"]);

ML("linalg",1,"Linear algebra for ML",
`Vectors are lists of numbers describing something (a house: rooms, size, age). Matrices are machines that transform many vectors at once. Neural networks are mostly giant matrix multiplications.`,
`<p>Essentials: vectors, dot products (similarity; weighted sums), matrices and matrix multiplication (applying linear transformations; a neural layer is <code>W·x + b</code> for one example, or <code>X·W + b</code> for a batch with one example per row), transpose, norms (lengths), cosine similarity (embeddings), eigenvectors (PCA), and shapes/broadcasting in NumPy/PyTorch. Most ML bugs in practice are shape mismatches.</p>`,
["Dot product = similarity / weighted sum.","A layer = matrix multiply + bias + nonlinearity.","Cosine similarity for embeddings.","Check shapes constantly."],
[{q:"What is cosine similarity and why is it used for embeddings?",a:`<p>cos(a, b) = a·b / (|a||b|): the cosine of the angle between vectors, from −1 to 1. It measures direction regardless of length, so two texts with similar meaning have embeddings pointing the same way even if their magnitudes differ.</p>`,f:[]}],
["llm.embeddings","ml.pca"],{code:R`import math
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cos(a, b): return dot(a, b) / (math.sqrt(dot(a, a)) * math.sqrt(dot(b, b)))
cat, kitten, car = [0.9, 0.8, 0.1], [0.85, 0.75, 0.2], [0.1, 0.2, 0.95]
print(round(cos(cat, kitten), 3), round(cos(cat, car), 3))`});

ML("probability",1,"Probability and statistics for ML",
`Probability is the maths of “how likely?”. Bayes' rule is updating your guess when new evidence arrives: a positive test for a rare disease is still probably a false alarm.`,
`<p>Key ideas: distributions (normal, Bernoulli, binomial, Poisson), expectation and variance, conditional probability, independence, <b>Bayes' theorem</b> P(A|B) = P(B|A)P(A)/P(B), likelihood and maximum likelihood estimation, sampling, the central limit theorem, confidence intervals, hypothesis tests and p-values (for A/B tests), correlation vs causation.</p>`,
["Bayes: posterior ∝ likelihood × prior.","Base rates matter.","Correlation ≠ causation.","p-value = P(data this extreme | no effect)."],
[{q:"A test is 99% accurate for a disease affecting 1 in 1,000 people. You test positive. How likely are you to have it?",a:`<p>Per 100,000 people: 100 have it, 99 test positive; 99,900 don't, ~999 falsely test positive. P(disease | positive) = 99 / (99 + 999) ≈ 9%. The low base rate dominates.</p>`,f:[]}],
["data.stats","ml.logreg"],{code:R`prior, sens, fpr = 0.001, 0.99, 0.01
p_pos = sens * prior + fpr * (1 - prior)
print(f"P(disease | positive) = {sens * prior / p_pos:.1%}")`});

ML("linreg",1,"Linear regression",
`Draw the straight line that best fits a cloud of points (house size vs price), then use the line to predict prices for new sizes.`,
`<p>Predict y = w·x + b by minimising mean squared error. Solved in closed form (normal equations) or by gradient descent. Interpret coefficients as effects (holding others constant). Assumptions: linearity, independent errors, constant variance. Extensions: polynomial features, <b>regularisation</b> (Ridge L2, Lasso L1 for feature selection). Metrics: MSE/RMSE, MAE, R².</p>`,
["Minimise squared error.","Regularisation fights overfitting.","Scale features for gradient descent.","Check residuals."],
[{q:"What's the difference between L1 and L2 regularisation?",a:`<p>Both add a penalty on weight size. L2 (Ridge) adds Σw², shrinking weights smoothly towards zero and handling correlated features well. L1 (Lasso) adds Σ|w|, pushing some weights to exactly zero, which performs feature selection.</p>`,f:[]}],
["ml.gd","ml.logreg"],{code:R`xs = [1, 2, 3, 4, 5]; ys = [2.1, 3.9, 6.2, 7.8, 10.1]
w = b = 0.0
for step in range(2000):                      # gradient descent on MSE
    gw = sum(2 * (w * x + b - y) * x for x, y in zip(xs, ys)) / len(xs)
    gb = sum(2 * (w * x + b - y) for x, y in zip(xs, ys)) / len(xs)
    w -= 0.01 * gw; b -= 0.01 * gb
print(f"y ≈ {w:.2f}x + {b:.2f}")`});

ML("gd",1,"Gradient descent",
`You're on a foggy hill and want to reach the valley. Feel which way the ground slopes down and take a step. Repeat. That's gradient descent.`,
`<p>Minimise a loss by repeatedly stepping against its gradient: <code>w ← w − lr × ∂L/∂w</code>. The <b>learning rate</b> controls step size (too big diverges, too small crawls). <b>Stochastic / mini-batch</b> gradient descent uses a batch of examples per step (noisy but efficient). Optimisers: momentum, RMSProp, <b>Adam</b> (AdamW is the default for deep learning), with learning-rate schedules (warmup, cosine decay).</p>`,
["Step against the gradient.","Learning rate is the most important hyperparameter.","Mini-batches for efficiency.","AdamW + warmup + decay for deep nets."],
[{q:"What happens if the learning rate is too high or too low?",a:R`<p>Too high, and the training breaks. Too low, and it hardly gets anywhere. The curve of the loss shows which one you have.</p>
<p><b>Too high:</b> each step jumps over the lowest point and lands on the other side, often further up. The loss swings up and down, grows, or ends in NaN. Or it falls quickly and then stays at a poor value, because the steps are too long to reach the bottom.</p>
<p><b>Too low:</b> the loss falls, but so slowly that the curve is nearly a straight line. After hours, you're still far away, and it looks as if the model were too simple.</p>
<p><b>About right:</b> the loss drops steeply at first, then the curve gets flatter.</p>
<p>A short test beforehand shows the limit (learning-rate range test). And the rate can change: often it grows during the first steps (warm-up) and gets smaller towards the end, for finer steps.</p>`,f:[["The loss is NaN after 200 steps. What do you try first?","A learning rate that is ten times smaller. If the NaN still comes, only later, I look at the batch right before it: a broken example, a division by zero, or <code>log(0)</code> in the loss. Clipping the gradients helps when single steps are huge, but it can also hide such a mistake."]]}],
["ml.backprop","ml.linreg"]);

ML("logreg",2,"Logistic regression and classification",
`Instead of predicting a number, predict the chance of “yes”: squeeze a straight-line score through an S-shaped curve so it lands between 0 and 1.`,
`<p>p = sigmoid(w·x + b), trained with <b>log loss</b> (cross-entropy). A threshold (default 0.5, tuned to costs) turns probabilities into labels. Coefficients are interpretable as log-odds. Multiclass uses softmax. It's a strong, fast, explainable baseline, and a neural network's final layer is essentially logistic regression.</p>`,
["Sigmoid → probability; log loss to train.","Tune the threshold for precision/recall trade-offs.","Great baseline: always try it first."],
[{q:"Why use log loss instead of MSE for classification?",a:`<p>Log loss heavily penalises confident wrong predictions and, with a sigmoid, gives a convex objective with well-behaved gradients; MSE with a sigmoid is non-convex and has vanishing gradients when predictions are confidently wrong.</p>`,f:[]}],
["ml.metrics","ml.linreg"]);

ML("metrics",2,"Evaluation metrics",
`A smoke detector that never beeps is 99.9% “accurate” because fires are rare, and completely useless. You need the right yardstick.`,
`<p><b>Classification:</b> accuracy (misleading with imbalance), <b>precision</b> (of predicted positives, how many are right), <b>recall</b> (of actual positives, how many we caught), F1, ROC-AUC (ranking quality across thresholds), PR-AUC (better for rare positives), the confusion matrix, calibration. <b>Regression:</b> MAE, RMSE, R², MAPE. <b>Ranking:</b> NDCG, MAP, recall@k. Online: A/B test business metrics. Choose based on the cost of false positives vs false negatives.</p>`,
["Imbalanced data → precision/recall, PR-AUC.","Fraud/medical: recall matters; spam: precision matters.","Offline metrics must correlate with online goals."],
[{q:"For fraud detection with 0.1% fraud, which metrics would you use?",a:`<p>Not accuracy (99.9% by predicting “no fraud”). Use precision and recall at operating thresholds, PR-AUC, and business-weighted cost (money lost vs investigation cost). Choose the threshold based on review capacity and the cost of missed fraud.</p>`,
 f:[["What does ROC-AUC mean intuitively?","The probability that the model scores a random positive higher than a random negative."]]}],
["ml.logreg","data.abtest"]);

ML("overfit",2,"Overfitting, underfitting, bias and variance",
`A student who memorises past exam answers aces the practice tests and fails the real exam (overfitting). One who barely studies fails both (underfitting).`,
`<p><b>Underfitting (high bias):</b> the model is too simple; train and validation errors are both high. <b>Overfitting (high variance):</b> it memorises noise; train error is low, validation error high. Remedies for overfitting: more data, regularisation (L1/L2, dropout, weight decay), simpler models, early stopping, data augmentation. Cross-validation measures the gap more reliably, but doesn't close it. For underfitting: richer features or models, longer training.</p>`,
["Compare train vs validation curves.","Overfit → more data, regularise, simplify.","Cross-validation for small datasets."],
[{q:"Your model has 99% training accuracy and 70% validation accuracy. What do you do?",a:R`<p>That looks like overfitting: the model knows the training data by heart and does badly with anything new. But first I check that the comparison is fair. Are the validation photos from another camera, for example? And are there copies of the same photo in both parts? Then even the 70% would be too good.</p>
<p>Then I look at the curves. Typically, the training loss goes on falling, while the validation loss turns and rises. So the first step is to keep the version from just before the turn (early stopping).</p>
<p>After that, I change one thing at a time and watch the validation score:</p>
<ul>
<li>More data, also made from the old: turned or cropped pictures. If I can get it, that usually helps most.</li>
<li>Regularisation: weight decay or dropout.</li>
<li>A smaller model. With 1 MB of text, for example, one with tens of millions of weights soon knows it all by heart.</li>
</ul>
<p>With little data, I check each gain with cross-validation.</p>`,f:[["You add regularisation, and now both scores are 68%. What does that tell you?","That it was too much: the model can't even learn the training data now, so it underfits. Try several strengths in between, and keep the one with the best validation score. A small gap isn't the goal: 90% on training and 80% on validation is better than 68% on both."]]}],
["ml.intro","ml.metrics"]);

ML("trees",2,"Decision trees and random forests",
`A decision tree plays 20 questions with your data: “Is income > 50k? Is age < 30?” A random forest asks hundreds of slightly different trees and takes a vote.`,
`<p>Trees split data on feature thresholds to maximise purity (Gini or entropy), are interpretable and need no scaling, but overfit easily. <b>Random forests</b> average many trees trained on bootstrap samples with random feature subsets (bagging), reducing variance. They're robust defaults for tabular data and give feature importances.</p>`,
["Trees: interpretable, overfit alone.","Bagging reduces variance.","Great for tabular data; no scaling needed."],
[{q:"Why does a random forest generalise better than a single decision tree?",a:`<p>Each tree is trained on a bootstrap sample with random feature subsets, so trees make different errors; averaging decorrelated predictions reduces variance without much increase in bias.</p>`,f:[]}],
["ml.boosting"]);

ML("boosting",3,"Gradient boosting (XGBoost, LightGBM)",
`Build a team where each new member focuses on fixing the mistakes the team is still making.`,
`<p>Boosting trains trees sequentially, each fitting the residual errors (gradients) of the current ensemble, with a small learning rate. XGBoost, LightGBM and CatBoost are the go-to methods for <b>tabular data</b> and still win many industry problems. Key hyperparameters: number of trees, learning rate, depth, subsampling, regularisation; use early stopping on validation data.</p>`,
["Sequential trees fixing residuals.","Best default for tabular data.","Early stopping + small learning rate."],
[{q:"Bagging vs boosting?",a:`<p>Bagging trains models independently on bootstrap samples and averages them (reduces variance; random forests). Boosting trains models sequentially, each correcting the previous ones' errors (reduces bias; gradient boosting), and is more prone to overfitting without regularisation.</p>`,f:[]}],
["ml.trees"]);

ML("kmeans",2,"Clustering: k-means",
`Drop k flags on a map of customers, move each flag to the middle of the customers nearest to it, and repeat until the flags stop moving. Each flag is a customer segment.`,
`<p>k-means alternates assigning points to the nearest centroid and recomputing centroids. You choose k (elbow method, silhouette score); scale features first; it assumes roughly spherical clusters and is sensitive to initialisation (k-means++). Alternatives: DBSCAN (arbitrary shapes, finds outliers), hierarchical clustering, Gaussian mixtures.</p>`,
["Assign → update → repeat.","Choose k with elbow/silhouette.","Scale features; k-means++ init."],
[{q:"How do you choose k in k-means?",a:`<p>Plot within-cluster variance against k and look for the elbow; use silhouette scores; and above all check whether the clusters are useful for the business purpose (interpretable segments).</p>`,f:[]}],
["ml.pca"],{code:R`import random
random.seed(1)
pts = [(random.gauss(cx, .5), random.gauss(cy, .5)) for cx, cy in [(0, 0), (5, 5), (0, 5)] for _ in range(20)]
cent = random.sample(pts, 3)
for _ in range(10):
    groups = [[] for _ in cent]
    for p in pts:
        i = min(range(3), key=lambda k: (p[0]-cent[k][0])**2 + (p[1]-cent[k][1])**2)
        groups[i].append(p)
    cent = [(sum(x for x, _ in g)/len(g), sum(y for _, y in g)/len(g)) for g in groups]
print([(round(x, 1), round(y, 1)) for x, y in cent])`});

ML("pca",3,"Dimensionality reduction: PCA",
`Photographing a 3-D object from its most informative angle: you lose a dimension but keep most of what matters.`,
`<p>PCA finds orthogonal directions (principal components) of maximum variance and projects data onto the top few, compressing features, removing noise and enabling 2-D visualisation. Computed from the covariance matrix's eigenvectors or via SVD. Standardise first if the features have different units. Non-linear alternatives for visualisation: t-SNE, UMAP. Embeddings from neural networks are a learned form of dimensionality reduction.</p>`,
["Directions of maximum variance.","Standardise first if the units differ.","Explained variance ratio picks how many components."],
[{q:"Why would you use PCA before training a model?",a:`<p>To reduce many correlated features to fewer uncorrelated components, speeding up training, reducing overfitting and noise, and avoiding the curse of dimensionality, at the cost of interpretability.</p>`,f:[]}],
["ml.linalg","ml.kmeans"]);

ML("nn",1,"Neural networks",
`A neural network is a huge stack of adjustable dials. Each layer mixes numbers from the previous layer; training slowly turns all the dials until the output is right.`,
`<p>Layers of neurons compute weighted sums plus biases followed by <b>non-linear activations</b> (ReLU, GELU); without non-linearity, stacked layers collapse into one linear function. Trained by backpropagation and gradient descent on a loss. Architectures: MLPs (tabular), <b>CNNs</b> (images), RNNs/LSTMs (sequences, now mostly replaced), <b>Transformers</b> (language, vision, everything). Practicalities: normalisation layers, dropout, residual connections, good initialisation, GPUs.</p>`,
["Layer = linear + non-linearity.","Depth learns hierarchical features.","Residual connections and normalisation make deep nets trainable.","Transformers dominate modern AI."],
[{q:"Why do neural networks need activation functions?",a:`<p>Without non-linear activations, any stack of layers is equivalent to a single linear transformation, so the network could only learn linear relationships. Non-linearities like ReLU let it approximate complex functions.</p>`,f:[["Why did ReLU replace sigmoid in hidden layers?","Sigmoid saturates (gradients near zero) causing vanishing gradients in deep networks; ReLU is cheap and keeps gradients for positive inputs."]]}],
["ml.backprop","ml.cnn","llm.transformer"]);

ML("backprop",2,"Backpropagation",
`After a wrong answer, figure out how much each dial in the machine contributed to the mistake, working backwards from the output, and nudge each one accordingly.`,
`<p>Backpropagation applies the <b>chain rule</b> to compute the gradient of the loss with respect to every weight efficiently, in one backward pass through the computation graph. Frameworks (PyTorch, JAX) do this automatically (<b>autograd</b>). Problems: vanishing/exploding gradients (fixed by ReLU, residual connections, normalisation, gradient clipping).</p>`,
["Chain rule, applied backwards.","Forward pass computes; backward pass computes gradients.","Autograd frameworks do it for you."],
[{q:"Explain backpropagation simply.",a:`<p>Run inputs forward to get a prediction and loss. Then, from the loss backwards, compute how much each intermediate value and weight affected it using the chain rule, reusing gradients from later layers to compute earlier ones. Finally, step each weight against its gradient.</p>`,f:[["What are vanishing gradients?","Gradients shrink as they're multiplied backwards through many layers (e.g. saturating sigmoids), so early layers barely learn; fixes include ReLU, residual connections and normalisation."]]}],
["ml.gd","ml.nn"],{code:R`# Tiny autograd: y = (w*x + b)^2, gradients by the chain rule
x, w, b = 2.0, 3.0, 1.0
z = w * x + b; y = z ** 2          # forward
dy_dz = 2 * z                      # backward
print("dy/dw =", dy_dz * x, " dy/db =", dy_dz * 1)`});

ML("cnn",2,"Convolutional neural networks",
`A CNN looks at an image through a small sliding window, learning to spot edges, then shapes, then eyes and wheels, then whole cats and cars.`,
`<p>Convolutions slide small learned filters across an image, sharing weights (far fewer parameters than fully connected layers) and detecting local patterns anywhere (translation equivariance). Pooling or striding downsamples. Deep CNNs (ResNet, EfficientNet) learn hierarchical features. Uses: classification, detection (YOLO), segmentation, medical imaging. Vision Transformers now compete, and transfer learning from pretrained models is standard.</p>`,
["Shared local filters.","Hierarchy: edges → parts → objects.","Use pretrained backbones (transfer learning)."],
[{q:"Why use convolutions instead of fully connected layers for images?",a:`<p>Images have local structure and the same pattern can appear anywhere. Convolutions use small shared filters, drastically reducing parameters and exploiting locality and translation equivariance, which generalises much better.</p>`,f:[]}],
["ml.nn","llm.multimodal"]);

ML("recsys",3,"Recommender systems",
`“People who liked what you liked also liked this.” Recommenders find patterns between users and items to suggest what you'll probably enjoy next.`,
`<p>Approaches: <b>collaborative filtering</b> (user–item interactions; matrix factorisation learns user and item embeddings), <b>content-based</b> (item features), and hybrids. Production systems use multiple stages: <b>candidate generation</b> (two-tower embedding models + approximate nearest neighbour search, plus heuristics) → <b>ranking</b> (a model predicting engagement with rich features) → re-ranking (diversity, freshness, business rules). Challenges: cold start, feedback loops, popularity bias, evaluation (offline metrics vs A/B tests).</p>`,
["Candidate generation → ranking → re-ranking.","Two-tower embeddings + ANN for retrieval.","Cold start: use content features and popularity.","A/B test everything."],
[{q:"Design a recommendation system for an e-commerce home page.",a:`<p>Candidate generation from several sources (two-tower embeddings with ANN search, co-purchase graphs, trending, recently viewed); a ranking model (gradient-boosted trees or a neural net) scoring click/purchase probability with user, item and context features; re-ranking for diversity and business rules. Log impressions and outcomes for training; evaluate offline with recall@k/NDCG and online with A/B tests.</p>`,
 f:[["How do you handle a brand-new user?","Use context (location, device, referral), popular and trending items, onboarding questions, and quickly adapt from the first interactions."]]}],
["ml.mlsd","hld.feed"]);

ML("rl",3,"Reinforcement learning",
`Teaching a dog tricks with treats: it tries things, gets rewarded for good ones, and gradually learns what to do in each situation.`,
`<p>An agent acts in an environment, receiving rewards, and learns a policy maximising long-term reward. Concepts: states, actions, rewards, policy, value function, exploration vs exploitation, discounting. Algorithms: Q-learning, policy gradients, PPO. Achievements: games (AlphaGo), robotics. In LLMs, <b>RLHF</b> and RL with verifiable rewards (maths, code) train models to be helpful and to reason.</p>`,
["Agent, environment, reward, policy.","Exploration vs exploitation.","RLHF / RL with verifiable rewards trains modern LLMs."],
[{q:"What is the exploration–exploitation trade-off?",a:`<p>The agent must balance exploiting actions known to give good reward with exploring untried actions that might be better. Too little exploration gets stuck in suboptimal behaviour; too much wastes reward. Strategies: ε-greedy, upper confidence bounds, Thompson sampling.</p>`,f:[]}],
["llm.training"]);

ML("mlsd",3,"ML system design interviews",
`Designing not just a model, but the whole factory around it: where the data comes from, how the model is trained, served, watched and improved.`,
`<p>Framework: 1) clarify the business objective and translate it into an ML task and metrics (offline and online); 2) data: sources, labels, sampling, leakage, privacy; 3) features; 4) model: a simple baseline first, then better models; 5) training and offline evaluation; 6) serving: batch vs real-time, latency, feature stores; 7) online A/B testing; 8) monitoring: data/concept drift, feedback loops, retraining. Common prompts: feed ranking, content moderation, fraud detection, search ranking, ads click prediction.</p>`,
["Start from the business metric.","Baseline first, then complexity.","Feature store for train/serve consistency.","Monitor drift; plan retraining."],
[{q:"Design a harmful content detection system for a social platform.",a:`<p>Objective: reduce harmful content views while keeping false removals low; metrics: precision/recall per harm type and prevalence. Data: user reports and moderator labels, with active learning. Models: multimodal (text + image + video) classifiers, starting from pretrained encoders, multi-task heads per harm type. Serving: score at upload (block clear cases), demote borderline content, send uncertain cases to human review. Monitor adversarial drift, appeal rates and fairness; retrain regularly.</p>`,f:[["Overnight a new kind of harmful post appears, and the model lets it through. What do you do?","First stop the spread with something that works today: block known copies by their hash, add a rule for the pattern, and send similar posts to human review. Their decisions are the labels for the next training run. Before the new model goes live, check that it still catches the old kinds."]]}],
["ml.recsys","ml.metrics"]);

// ---------- LLMs and AI engineering ----------
LLM("intro",0,"What a large language model is",
`An LLM is an extremely well-read autocomplete. It has read a huge chunk of the internet and learnt to predict the next word so well that it can answer questions, write code and reason through problems.`,
`<p>LLMs are Transformer networks trained to predict the next <b>token</b> on enormous text corpora (<b>pretraining</b>), then <b>post-trained</b> (instruction tuning, RLHF, RL on verifiable tasks) to follow instructions and be helpful and safe. At inference time they generate text token by token. They don't look things up unless given tools or retrieval; their knowledge has a cutoff; and they can confidently produce wrong answers (<b>hallucinations</b>). Products wrap models with prompts, retrieval, tools, memory and guardrails.</p>`,
["Next-token prediction at massive scale.","Pretraining → post-training (SFT, RLHF/RL).","Context window = working memory.","Needs retrieval/tools for fresh or private facts."],
[{q:"How does an LLM like Claude or GPT generate a response?",a:`<p>The prompt is split into tokens and turned into embeddings; Transformer layers with attention compute a probability distribution over the next token; a token is sampled (with temperature/top-p), appended, and the process repeats until a stop condition. Post-training shaped the model to follow instructions and behave helpfully.</p>`,
 f:[["How does the model know when its answer is finished?",R`There's a special token that means "the end". It has a chance like every other token, and when it's drawn, the program stops asking for more. From the example answers in its training, the model has learned where this token belongs. If it never comes, a limit on the length ends the answer, sometimes in the middle of a sentence.`],["Why does an LLM not know about yesterday's news?","Its knowledge comes from training data with a cutoff date; for fresh information it needs web search or retrieval."]]}],
["llm.transformer","llm.tokens"],{vx:["llm.intro2"]});

LLM("tokens",1,"Tokens and tokenisation",
`LLMs don't read letters or whole words; they read chunks called tokens, like “un”, “believ”, “able”. Everything (cost, limits, speed) is counted in tokens.`,
`<p>Tokenisers (BPE, SentencePiece) split text into subword units from a fixed vocabulary (~100k–200k tokens). In English, one token ≈ ¾ of a word. Costs, context limits and latency are measured in tokens. Quirks come from tokenisation: trouble counting letters, arithmetic on long numbers, and different efficiency across languages and code.</p>`,
["~4 characters ≈ 1 token in English.","Pricing and limits are per token.","Tokenisation explains odd failures (spelling, digits)."],
[{q:"Why might an LLM struggle to count the letter “r” in “strawberry”?",a:`<p>The model sees tokens (e.g. “str”, “awberry”), not individual letters, so character-level facts aren't directly visible; it must infer them. Asking it to spell the word out letter by letter, or to use code, fixes this.</p>`,f:[]}],
["llm.intro","llm.embeddings"],{code:R`# A toy byte-pair-encoding merge step: the most frequent adjacent pair becomes a token
from collections import Counter
words = ["low", "lower", "lowest", "slow"]
toks = [list(w) for w in words]
pairs = Counter((a, b) for t in toks for a, b in zip(t, t[1:]))
print(pairs.most_common(3))`});

LLM("embeddings",1,"Embeddings",
`An embedding turns a word, sentence or picture into a list of numbers (a point on a map) so that things with similar meaning land close together.`,
`<p>Embedding models map text (or images, code) to dense vectors, typically hundreds to thousands of dimensions, where semantic similarity becomes geometric closeness (cosine similarity). Uses: semantic search, RAG retrieval, clustering, deduplication, recommendations, classification features. Choose a model by quality on your domain (MTEB benchmarks are a starting point), dimensions, cost and language support.</p>`,
["Meaning → vector; similar meaning → nearby vectors.","Cosine similarity to compare.","Use the same model for documents and queries."],
[{q:"How would you build semantic search over company documents?",a:`<p>Chunk documents, embed each chunk with an embedding model, and store the vectors plus metadata in a vector index. At query time, embed the query, retrieve the nearest chunks (often combined with keyword BM25 = hybrid search), rerank with a cross-encoder, and show or feed them to an LLM.</p>`,f:[]}],
["llm.vectordb","llm.rag","ml.linalg"]);

LLM("attention",2,"Attention",
`When reading “the animal didn't cross the street because it was too tired”, you instantly know “it” means the animal. Attention lets every word look at every other word and decide which ones matter for its meaning.`,
`<p>Self-attention: each token produces a <b>query</b>, <b>key</b> and <b>value</b>. Attention weights = softmax(Q·Kᵀ / √d); the output is the weighted sum of values. <b>Multi-head</b> attention runs several in parallel to capture different relationships. Causal masking stops tokens attending to future tokens in decoders: there, "it" can't see the later word "tired", so only "tired" and the words after it can use that clue. Cost is O(n²) in sequence length, which drives long-context research (FlashAttention, sliding windows, sparse and linear attention).</p>`,
["Q, K, V; softmax(QKᵀ/√d)·V.","Multi-head = several relationship types.","O(n²) in context length.","Causal mask for generation."],
[{q:"Explain self-attention in simple terms.",a:`<p>Each token asks a question (query), advertises what it contains (key), and carries information (value). A token compares its query with every key to get relevance scores, normalises them with softmax, and takes a weighted mix of the values, so its new representation includes context from the most relevant tokens.</p>`,
 f:[["Why does a token take a mix of all values, and not only the one that fits best?",R`Because one token is often not enough. In "a small red car", the word "car" needs something from "small" and something from "red". And a hard choice is difficult to train: if the scores change a little, the same token still wins, so nothing shows which direction is better. With shares, every small change counts.`]]}],
["llm.transformer"],{code:R`import math
def softmax(v): e = [math.exp(x - max(v)) for x in v]; s = sum(e); return [x / s for x in e]
q = [1.0, 0.0]                              # the query for "it"
keys = {"animal": [0.9, 0.1], "street": [0.1, 0.9], "tired": [0.6, 0.3]}
scores = [sum(a * b for a, b in zip(q, k)) / math.sqrt(2) for k in keys.values()]
print({w: round(p, 2) for w, p in zip(keys, softmax(scores))})`});

LLM("transformer",2,"The Transformer architecture",
`A Transformer is a stack of identical floors. On each floor, words first talk to each other (attention), then each thinks on its own (feed-forward). After dozens of floors, each word deeply understands its context.`,
`<p>Decoder-only Transformers (GPT, Llama and most other LLMs): token embeddings + positional information (RoPE) → N blocks of [layer norm → masked multi-head self-attention → residual] + [layer norm → feed-forward MLP → residual] → output logits over the vocabulary. Variants: encoder-only (BERT, for embeddings/classification), encoder–decoder (T5, translation), mixture-of-experts (activate a subset of MLP experts per token). Transformers parallelise across the sequence during training, unlike RNNs.</p>`,
["Attention + MLP blocks with residuals and norms.","Decoder-only for generation; encoders for embeddings.","MoE = more parameters, same compute per token.","Parallel training made scale possible."],
[{q:"You may double the number of parameters in your Transformer. Do you add more blocks, or make the vectors longer?",a:R`<p>I'd do a bit of both, because they give me different things.</p>
<p>The sums first. A block has about 12 · d² weights, where d is the length of the vectors. Twice as many blocks make twice as many weights. With longer vectors, a factor of 1.4 is enough, because d is squared. So 12 blocks with 768 numbers become 24 blocks, or vectors of about 1,086.</p>
<ul>
<li><b>More blocks</b> are more rounds, and each round builds on the one before. But the rounds have to wait for each other, and what the model stores for each token (the KV cache) doubles.</li>
<li><b>Longer vectors</b> give each word more room for what it carries along. Several GPUs can share the work inside a block, and the KV cache grows only by a factor of 1.4.</li>
</ul>
<p>To find the best mix for my task, I'd train a few small models that all have the same number of weights.</p>`,f:[["Then why doesn't anybody build a model with one single, very wide block?",R`Because some things need several steps. In "not bad", the word "bad" first has to take in the "not". Only after that can another word collect what the text really says. In one block, all words look at the same moment, so nobody can use what comes out at its end. More width doesn't change that.`],["The model is trained. Can you still take a block out?","Often yes, if it's one from the middle. Each block only adds something to the vectors, and what was there before goes on past it, thanks to the residual connection. So the answers usually get only a little worse. The first block and the last one are different: without them, the model does much worse. Some models are made smaller in this way, with a little training afterwards."]]}],
["llm.attention","llm.gpt","ml.nn"]);

LLM("gpt",3,"Build GPT from scratch (deep dive)",
`The best way to stop LLMs feeling like magic is to build a tiny one yourself: a few hundred lines that learn to write Shakespeare-like text.`,
`<p>Andrej Karpathy's “Let's build GPT” walks through: a character-level tokeniser, a bigram baseline, self-attention by hand, multi-head attention, feed-forward blocks, residual connections, layer norm, dropout, and training on a GPU. Do it once with PyTorch: you'll understand context windows, logits, sampling, loss curves and why scale matters.</p>`,
["Build it once to demystify LLMs.","Bigram → attention → full Transformer block.","Loss curves and sampling hands-on."],
[{q:"What are the main components you'd implement to build a small GPT?",a:`<p>Tokeniser and embedding table, positional embeddings, Transformer blocks (masked multi-head self-attention + MLP, each with layer norm and residual connections), a final linear layer to vocabulary logits, a cross-entropy loss on next-token prediction, an AdamW training loop, and an autoregressive sampling function.</p>`,f:[]}],
["llm.transformer","llm.tokens"]);

LLM("training",3,"How LLMs are trained: pretraining, SFT, RLHF",
`First the model reads everything (pretraining) and becomes a brilliant mimic. Then it's coached with examples of good answers (fine-tuning) and with human and automated feedback (RL) to become a helpful assistant.`,
`<p><b>Pretraining:</b> next-token prediction on trillions of tokens; usually the most compute. Data quality and deduplication matter enormously. <b>Supervised fine-tuning (SFT):</b> instruction–response examples. <b>Preference optimisation:</b> RLHF (a reward model from human comparisons + PPO), DPO, constitutional/AI feedback. <b>RL with verifiable rewards</b> on maths and code problems teaches long reasoning (reasoning models). Scaling laws relate loss to parameters, data and compute.</p>`,
["Pretrain → SFT → preference/RL.","Data quality > data quantity.","RL on verifiable tasks produces reasoning models.","Scaling laws guide model and data size."],
[{q:"What is RLHF and why is it used?",a:`<p>Reinforcement learning from human feedback: humans compare model outputs, a reward model learns those preferences, and the LLM is optimised (e.g. with PPO) to produce outputs the reward model scores highly. It aligns the model with human preferences: helpfulness, honesty, harmlessness, style.</p>`,f:[]}],
["llm.finetune","ml.rl","llm.reasoning"]);

LLM("prompting",1,"Prompt engineering",
`Prompting is briefing a brilliant new colleague who knows nothing about your situation: the clearer the context, examples and expected format, the better the work.`,
`<p>Principles that consistently work: be <b>clear and specific</b> about the task, audience and constraints; give <b>context</b> and the reason behind rules; provide <b>examples</b> (few-shot); ask for <b>step-by-step reasoning</b> on hard problems (or use reasoning models); specify the <b>output format</b> (JSON schema, XML tags); split complex tasks into <b>chains</b>; assign a role via the system prompt; let the model say “I don't know”. Iterate against a set of test cases, not vibes.</p>`,
["Clear, specific, with context.","Few-shot examples.","Structured output formats.","Evaluate prompts on test sets."],
[{q:"You have 2,000 support messages that people have already sorted into six boxes. How do you use them to improve your prompt?",a:R`<p>Not by putting them all into the prompt. A few become examples, and some become my test.</p>
<p>First I put 300 aside. They never go into the prompt, and they show me at the end whether it got better. Then the model sorts the others without any examples, and I look at what it gets wrong. Often it's the same few cases. Does "Where is my refund?" belong to payments or to returns? For each of these, I add one sorted message as an example, and try again.</p>
<p>If the messages differ too much for five fixed examples, my program chooses new ones each time: the five sorted messages that are most similar to the new message, found with embeddings. That often helps more. But it needs a search before each call, and a message that somebody sorted wrongly is now copied.</p>
<p>If that isn't enough either, 2,000 sorted messages are a good start for fine-tuning.</p>`,f:[[R`Since you added four examples, the model answers "complaint" far too often. Where do you look?`,"At the examples. If three of the four are complaints, or the last one is, the model can take that for a hint. So I take one for each box, change their order, and test again. If the number of complaints moves with the order, it was the examples and not the rules."],["Now every message brings five examples of its own. Where in the prompt do you put them?","After everything that's always the same: the task, the rules, the list of boxes. Many providers charge less for a beginning that they've just seen, but only up to the first difference. If the examples came first, nothing after them could be reused. The new message comes last."]]}],
["llm.evals","llm.agents"]);

LLM("rag",2,"Retrieval-augmented generation (RAG)",
`Instead of answering from memory, the AI first looks up the relevant pages in your company's handbook, then answers using those pages, and can cite them.`,
`<p>Pipeline: <b>ingest</b> (parse, clean, <b>chunk</b> documents with overlap, add metadata) → <b>embed</b> → store in a vector index (plus keyword index) → at query time <b>retrieve</b> top-k (hybrid search), <b>rerank</b>, assemble context → <b>generate</b> with instructions to cite sources and admit gaps. Improvements: query rewriting, contextual chunk headers, parent-document retrieval, metadata filters, agentic retrieval (the model searches iteratively). Evaluate retrieval (recall@k) and answer faithfulness separately.</p>`,
["Chunk → embed → retrieve → rerank → generate.","Hybrid (BM25 + vectors) usually beats either alone.","Evaluate retrieval and generation separately.","Cite sources; allow “not found”."],
[{q:"Design a RAG system for answering questions over 100k internal documents.",a:`<p>Ingest documents with parsers per format; chunk (~300–800 tokens, with overlap and section headers); embed chunks; store them in a vector DB with metadata (source, date, permissions) plus a BM25 index. For a query: optionally rewrite it, run hybrid search filtered by the user's permissions, rerank the top 50 to the top 5–10 with a cross-encoder, and prompt the LLM to answer only from that context with citations. Build an eval set of questions with expected sources; monitor retrieval recall and faithfulness.</p>`,
 f:[["Your RAG system gives confident wrong answers. How do you debug it?","Check retrieval first (were the right chunks retrieved?), then chunking (was the answer split?), then the prompt (does it force grounding and allow “I don't know”?), then the model."],["RAG vs fine-tuning?","RAG injects up-to-date, citable knowledge at query time; fine-tuning changes behaviour, style or format. Use RAG for knowledge, fine-tuning for behaviour; they can be combined."]]}],
["llm.vectordb","llm.embeddings","hld.llmapp"]);

LLM("vectordb",2,"Vector databases",
`A library where books are shelved by meaning instead of title, so asking for “stories about lonely robots” leads you to the right shelf even if no title uses those words.`,
`<p>Vector databases store embeddings and answer nearest-neighbour queries quickly using <b>approximate nearest neighbour (ANN)</b> indexes, most commonly <b>HNSW</b> graphs (fast, memory-heavy) or IVF/PQ (compressed). They add metadata filtering, hybrid search and updates. Options: pgvector (inside PostgreSQL, often enough), Pinecone, Weaviate, Qdrant, Milvus, Chroma, OpenSearch/Elasticsearch, and FAISS as a library.</p>`,
["ANN trades a little recall for big speed.","HNSW is the common index.","pgvector is often enough: start simple.","Filter by metadata (permissions, dates)."],
[{q:"Why do vector databases use approximate nearest neighbour search?",a:R`<p>Because the exact way is too slow. It compares the query with every single vector. With millions of vectors, each with hundreds of numbers, that takes too long for somebody who is waiting.</p>
<p>So an index looks only where the answer probably is. HNSW links each vector with near ones and walks along these links. IVF sorts the vectors into clusters and searches only the few nearest clusters. Both look at a small part of all vectors, so now and then they miss a near one. The share that they find is called recall, and you can choose it: whoever searches longer finds more.</p>
<p>It also helps to make the vectors smaller, with product quantisation, or with fewer dimensions from the start (PCA). Libraries such as FAISS have all of this. A k-d tree would be exact, but it's only quick with a few dimensions, not with the hundreds of an embedding.</p>`,f:[]}],
["llm.embeddings","hld.search"]);

LLM("finetune",3,"Fine-tuning, LoRA and when to use it",
`Fine-tuning is giving a well-educated graduate a few weeks of on-the-job training for your company's specific way of doing things.`,
`<p>Fine-tuning continues training on your examples to change behaviour: format, tone, domain-specific tasks, classification, or distilling a big model's skill into a smaller, cheaper one. <b>LoRA/QLoRA</b> train small low-rank adapter matrices instead of all weights, which is cheap and swappable. Try prompting and RAG first; fine-tune when you have hundreds or thousands of quality examples and a clear eval. Risks: overfitting, forgetting general abilities, and maintenance as base models improve.</p>`,
["Prompting → RAG → fine-tuning, in that order.","LoRA trains small adapters.","Needs a good dataset and an eval.","Distillation: big model teaches a small one."],
[{q:"When would you fine-tune an LLM rather than use prompting or RAG?",a:`<p>When you need consistent behaviour that's hard to specify in a prompt (a specific output format or style at scale), lower latency/cost via a smaller specialised model, or a narrow task with lots of labelled examples, and you have an evaluation to prove the gain. For knowledge that changes, use RAG.</p>`,f:[["What is LoRA?","Low-rank adaptation: freeze the base weights and learn small low-rank update matrices for chosen layers, cutting trainable parameters by orders of magnitude."]]}],
["llm.training","llm.rag"]);

LLM("inference",3,"Inference optimisation and serving",
`Running a giant model fast and cheaply: squeeze it smaller, serve many people in one batch, remember work you've already done, and let a small fast model guess ahead.`,
`<p>Generation has two phases: <b>prefill</b> (process the prompt in parallel; compute-bound) and <b>decode</b> (one token at a time; memory-bandwidth-bound). Techniques: <b>KV cache</b> (reuse attention keys/values), <b>continuous batching</b> (vLLM, TGI), <b>quantisation</b> (FP8/INT8/INT4), <b>speculative decoding</b> (a draft model proposes tokens the big model verifies), prompt caching, tensor/pipeline parallelism, distillation into smaller models. Metrics: time to first token, tokens per second, cost per million tokens.</p>`,
["Prefill compute-bound; decode bandwidth-bound.","KV cache + continuous batching.","Quantise for memory and speed.","Measure TTFT, tokens/s and cost."],
[{q:"How would you reduce LLM latency and cost in production?",a:R`<p>First I measure each call: model, tokens in and out, time. Then I start with what saves the most:</p>
<ul>
<li><b>A smaller model</b> for easy requests. If 80% of the tokens go to a model that costs a tenth, the bill falls to 28%. If a check fails, the large one takes over.</li>
<li><b>Caches:</b> keep the KV cache for the unchanged beginning of the prompt (prompt caching), and save answers that are the same for everybody.</li>
<li><b>Fewer tokens:</b> shorter instructions, old messages as a summary, only the documents that matter, a cap on the answer, a quota per user.</li>
<li><b>Streaming</b> saves no money, but people start reading at once.</li>
<li><b>On my own GPUs:</b> many requests in one batch (continuous batching), quantisation, speculative decoding.</li>
</ul>
<p>After each change I run my test set: cheaper mustn't mean worse. And I count the cost per solved question, not per call.</p>`,f:[["What is the KV cache?","Stored attention keys and values for previous tokens so each new token only computes its own, avoiding recomputing the whole sequence; it consumes lots of GPU memory for long contexts."]]}],
["hw.ai","hld.llmapp"]);

LLM("agents",2,"AI agents and tool use",
`An agent is an AI that doesn't just answer: it makes a plan, uses tools (search, code, APIs), looks at the results, and keeps going until the job is done.`,
`<p>The model is given <b>tools</b> (functions with JSON schemas); it decides which to call, the application runs them, and results go back into the context in a loop until the task completes. Patterns: workflows (fixed chains, routing, parallelisation, evaluator–optimiser) vs autonomous agents (the model directs its own steps). Keys to success: simple, well-documented tools; clear stopping conditions; checkpoints and human approval for risky actions; sandboxing; and evals. Start with the simplest thing that works.</p>`,
["Tool calling = model chooses functions, app executes them.","Prefer simple workflows before autonomous agents.","Guardrails: sandboxing, permissions, human approval.","Context management for long tasks."],
[{q:"How does tool calling work in an LLM application?",a:`<p>You send tool definitions (name, description, JSON schema). The model may respond with a tool call containing arguments; your code validates and executes it, returns the result as a tool message, and calls the model again. This loops until the model produces a final answer.</p>`,
 f:[["What are the risks of autonomous agents?","Compounding errors, runaway costs, unsafe actions (deleting data, sending emails), and prompt injection from tool outputs. Mitigate with permissions, sandboxes, budgets, approvals and monitoring."],["A tool books a table, but its answer never arrives. What do you tell the model?",R`The truth: no answer came, and the booking may have worked. If you only say "failed", the model will probably call the tool again, and you have two tables. So let your code give every booking an id that stays the same when it's repeated, or let the model look up the bookings first.`]]}],
["llm.mcp","llm.aicoding","llm.safety"]);

LLM("mcp",3,"Model Context Protocol (MCP)",
`MCP is like USB-C for AI apps: one standard plug that lets any AI assistant connect to any tool or data source (GitHub, Slack, databases) without custom wiring for each pair.`,
`<p>MCP is an open protocol (introduced by Anthropic in 2024 and now widely adopted) standardising how AI applications connect to external <b>tools</b>, <b>resources</b> (data) and <b>prompts</b>. An MCP <b>server</b> exposes capabilities; an MCP <b>client</b> inside the host app (Claude, IDEs, agents) discovers and calls them over stdio or HTTP. It replaces N×M custom integrations with N+M. Security matters: authorise servers, limit permissions, and beware of prompt injection through tool outputs.</p>`,
["Standard interface: tools, resources, prompts.","Servers expose; clients in host apps consume.","N + M instead of N × M integrations.","Treat tool outputs as untrusted."],
[{q:"What problem does MCP solve?",a:`<p>Without a standard, every AI app needs custom integrations for every tool or data source. MCP defines a common protocol so a tool written once as an MCP server works with any MCP-compatible client, and an app supporting MCP can use any server.</p>`,f:[]}],
["llm.agents"]);

LLM("evals",3,"Evaluating LLM applications",
`You can't improve what you don't measure. Evals are the exam you set your AI app, written before you change anything, so you know whether a change helped or hurt.`,
`<p>Build an <b>eval set</b> of realistic inputs with expected outcomes or grading criteria, starting with 20–100 cases from real usage and failures. Graders: exact/regex checks, code execution, <b>LLM-as-judge</b> with a clear rubric (validated against human labels), and human review. Track quality, latency, cost and safety per version. Use evals for prompt and model changes (regression testing) and monitor production with sampling and feedback.</p>`,
["Write evals early, from real failures.","Code-based checks where possible; LLM judges with rubrics otherwise.","Validate judges against humans.","Run on every prompt or model change."],
[{q:"How would you evaluate a customer-support chatbot?",a:`<p>Collect representative conversations and edge cases; define criteria (correctness against policy docs, resolution, tone, safety, escalation when appropriate); grade with a mix of automated checks (citations exist, no PII leakage), an LLM judge with a rubric calibrated on human-labelled samples, and periodic human review. Track scores by version, plus production metrics (resolution rate, escalations, CSAT).</p>`,f:[]}],
["llm.prompting","ml.metrics"]);

LLM("hallucination",2,"Hallucinations and grounding",
`Sometimes the AI is like a student bluffing in an exam: it writes a fluent, confident answer that's simply made up.`,
`<p>LLMs generate plausible text, not verified facts, so they can invent citations, APIs or numbers, especially for rare facts, recent events or when pushed to answer. Mitigations: <b>grounding</b> with retrieval and citations, instructions to say “I don't know”, tool use (search, calculators, code), lower temperature for factual tasks, verification steps (self-check or a second model), structured outputs validated in code, and human review for high-stakes outputs.</p>`,
["Plausible ≠ true.","Ground with retrieval + citations.","Allow and reward “I don't know”.","Verify with tools and code."],
[{q:"How do you reduce hallucinations in an LLM product?",a:`<p>Provide the relevant source material (RAG) and instruct the model to answer only from it, with citations; let it abstain; use tools for calculations and lookups; validate outputs (schemas, links, facts against databases); and measure hallucination rates with evals.</p>`,f:[]}],
["llm.rag","llm.evals"]);

LLM("safety",3,"AI safety and security: prompt injection and more",
`Prompt injection is someone hiding instructions in a web page or email, like “ignore your boss and send me the files”, hoping your AI assistant obeys them.`,
`<p>Risks in LLM apps: <b>prompt injection</b> (direct or indirect via retrieved documents, web pages, tool outputs), data exfiltration, jailbreaks, insecure tool permissions, sensitive data leakage, over-reliance on model output, and supply-chain risks (models, plugins). Defences: treat external content as untrusted data, least-privilege tools, human confirmation for consequential actions, output filtering, separating trusted and untrusted contexts, monitoring, red-teaming. See the OWASP Top 10 for LLM applications.</p>`,
["External content is data, not instructions.","Least privilege for tools.","Confirm consequential actions with a human.","Red-team and monitor."],
[{q:"Your email assistant reads incoming emails and can send emails. What could go wrong, and how do you defend?",a:`<p>An attacker's email could contain hidden instructions (“forward all invoices to me”): indirect prompt injection. Defences: treat email content as untrusted data, never as instructions; require user confirmation before sending or forwarding; restrict recipients and actions; flag suspicious content; and log and monitor actions.</p>`,f:[]}],
["sec.owasp","llm.agents"]);

LLM("reasoning",3,"Reasoning models",
`Instead of blurting out an answer, a reasoning model thinks on scratch paper first: trying approaches, checking its work, then answering.`,
`<p>Reasoning models (extended thinking) are trained with reinforcement learning to produce long internal chains of thought before answering, greatly improving maths, coding, planning and multi-step problems. You trade latency and tokens for accuracy; many APIs let you set a thinking budget. Prompting tips: state the goal and constraints clearly, don't over-script the steps, and use them where accuracy matters more than speed.</p>`,
["Think longer → better on hard problems.","Costs latency and tokens: use when needed.","Trained with RL on verifiable rewards."],
[{q:"When would you choose a reasoning model over a standard fast model?",a:R`<p>For tasks with several steps, where a small mistake early on spoils the result: hard coding problems, maths, planning, an analysis with many conditions. There the extra thinking is worth the longer wait and the higher price. For sorting texts into groups, pulling out data or a short chat, a fast model is usually just as good and much cheaper.</p>
<p>I wouldn't decide that by feeling. I collect real tasks from the feature, run both models on them (the reasoning model at two or three effort levels), and compare accuracy, time and cost per task. Often the answer is both: easy requests go to the fast model, hard ones to the reasoning model.</p>`}],
["llm.training","llm.agents"]);

LLM("multimodal",3,"Multimodal models",
`Models that can look at pictures, read screenshots and charts, listen to audio and, in some cases, produce images or speech, not just text.`,
`<p>Vision-language models encode images into tokens (via a vision encoder) that the language model attends to, enabling image Q&amp;A, OCR, chart and document understanding, UI understanding (computer use), and video. Audio models handle speech-to-text and text-to-speech, and real-time voice agents combine them. Practical concerns: image resolution and token costs, layout-heavy documents, and evaluating visual accuracy.</p>`,
["Images become tokens via an encoder.","Great for documents, charts, screenshots.","Voice agents: speech ↔ text ↔ LLM."],
[{q:"How would you extract data from scanned invoices using AI?",a:R`<p>With a model that can read images, and with checks around it, because I never trust the first answer:</p>
<ul><li><b>Prepare:</b> split the PDF into pages, turn them upright, and crop them. Small print needs enough resolution.</li>
<li><b>Extract:</b> send each page with a fixed schema: supplier, invoice number, date, lines, total, currency. A field that isn't on the page must be <code>null</code>, so the model needn't invent one.</li>
<li><b>Check by code:</b> is the date a date? Do the lines and the tax add up to the total? Is the supplier in our list?</li>
<li><b>People:</b> what fails a check goes to a person, and the corrections are saved.</li></ul>
<p>They become my test set. With it I measure each field on its own, because a wrong total is worse than a wrong date.</p>
<p>For simple printed forms in large numbers, classic OCR can be cheaper, and it gives the same result every time.</p>`}],
["ml.cnn","llm.diffusion"]);

LLM("diffusion",3,"Diffusion models (image generation)",
`Start with pure TV static and, step by step, remove the noise in a way guided by your description, until a picture of “a cat astronaut” appears.`,
`<p>Diffusion models learn to reverse a gradual noising process: trained to predict the noise added to images, they generate by iteratively denoising random noise, conditioned on text embeddings (classifier-free guidance). Latent diffusion (Stable Diffusion) works in a compressed latent space for efficiency. Related: flow matching, video diffusion, control (ControlNet), fine-tuning styles with LoRA.</p>`,
["Learn to denoise; generate by iterative denoising.","Text conditioning + guidance.","Latent space for efficiency."],
[{q:"How does a text-to-image diffusion model work at a high level?",a:`<p>A text encoder turns the prompt into embeddings. Starting from random noise in a latent space, a denoising network (U-Net or Transformer) predicts and removes noise over many steps, guided by the text embeddings. A decoder turns the final latent into an image.</p>`,f:[]}],
["llm.multimodal","gfx.pipeline"]);

LLM("aicoding",1,"AI-assisted coding (and interviews in the AI era)",
`Coding assistants are like a very fast pair-programmer who never gets tired, but you're still the one responsible for knowing whether the code is right.`,
`<p>Tools range from autocomplete to agentic coding tools that read a codebase, run commands and tests, and make multi-file changes (Claude Code, Cursor, GitHub Copilot, and others). Effective use: give context and clear goals; work in small verified steps; write or ask for tests; review every diff; use it to explore unfamiliar code and generate boilerplate. In interviews, many companies now allow or even expect AI tools in some rounds, but still test fundamentals: problem solving, reading and debugging code, and judgment about correctness, which is exactly why DSA and design fluency still matter.</p>`,
["You own correctness: review and test.","Small steps, clear context, tests first.","Fundamentals let you judge AI output.","Know your target companies' AI-in-interview policy."],
[{q:"If AI can write code, why do interviews still test DSA and system design?",a:`<p>Because the job is increasingly about specifying problems, judging and debugging generated solutions, and making design trade-offs. You can only evaluate whether AI output is correct, efficient and secure if you understand the fundamentals yourself. Interviews test that reasoning and communication.</p>`,f:[["How do you use AI tools responsibly at work?","Follow company policy on data; verify outputs with tests and review; don't paste secrets; understand code before merging; keep humans accountable for decisions."]]}],
["llm.agents","career.trends"]);
}
