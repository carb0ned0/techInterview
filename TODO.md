# What is still left to do

State of `main` on 30 December 2026, after the walkthrough patches. The numbers come from the project itself; section 10 says how to count them again. Tick a box when a point is done and live.

## 1. The short version

| # | Work | How much is left | Priority |
|---|---|---|---|
| 2 | Decisions and small jobs only the owner can do | 6 points | first |
| 3 | Bring the older interactive parts to the simple style | 106 parts, 54 of them already drafted | high |
| 4 | Start and end text for the interactive parts | 211 parts | high |
| 5 | New interactive parts | 175 lessons | high |
| 6 | Worked example, questions and myths for each lesson | 386 lessons | medium |
| 7 | Small gaps in the lesson text | see the lists | medium |
| 8 | Coding problems: wording and weak tests | about 20 problems | medium |
| 9 | App, sync, tests and documents | 13 points | medium |

**Already finished, so not in this list:** all 398 lessons with text, examples, practice and Test-yourself questions; 2,576 coding problems, each solved again in the fair-tests check; 223 interactive parts; the coding page; sync; the installable website; Android app 1.5; the walkthrough for every lesson.

**By chapter**

| Chapter | Lessons | Interactive | Still to make | Old style | Start and end text missing | Depth missing |
|---|---|---|---|---|---|---|
| 1 How to solve and explain a problem | 11 | 11 | 0 | 0 | 11 | 11 |
| 2 Python from zero | 17 | 17 | 0 | 0 | 17 | 17 |
| 3 Tools of the trade | 7 | 7 | 0 | 7 | 7 | 7 |
| 4 Core patterns | 12 | 12 | 0 | 0 | 0 | 0 |
| 5 Python in depth | 13 | 13 | 0 | 0 | 13 | 13 |
| 6 Trees, graphs, heaps and dynamic programming | 16 | 16 | 0 | 0 | 16 | 16 |
| 7 Advanced algorithms | 10 | 10 | 0 | 0 | 10 | 10 |
| 8 OOP, SOLID and design patterns | 12 | 12 | 0 | 0 | 12 | 12 |
| 9 Low-level design case studies | 20 | 20 | 0 | 0 | 20 | 20 |
| 10 How computers work | 11 | 11 | 0 | 11 | 11 | 11 |
| 11 Operating systems | 16 | 16 | 0 | 12 | 16 | 16 |
| 12 Computer networks | 16 | 16 | 0 | 16 | 16 | 16 |
| 13 Databases and SQL | 17 | 17 | 0 | 17 | 17 | 17 |
| 14 Programming languages and compilers | 11 | 11 | 0 | 11 | 11 | 11 |
| 15 System design fundamentals | 14 | 14 | 0 | 13 | 14 | 14 |
| 16 Distributed systems | 9 | 9 | 0 | 9 | 9 | 9 |
| 17 System design case studies | 29 | 8 | 21 | 8 | 8 | 29 |
| 18 Web development | 17 | 0 | 17 | 0 | 0 | 17 |
| 19 Mobile development | 9 | 0 | 9 | 0 | 0 | 9 |
| 20 Cloud and DevOps | 14 | 0 | 14 | 0 | 0 | 14 |
| 21 Security | 15 | 0 | 15 | 0 | 0 | 15 |
| 22 Engineering practice | 7 | 0 | 7 | 0 | 0 | 7 |
| 23 Data engineering | 13 | 0 | 13 | 0 | 0 | 13 |
| 24 Machine learning | 21 | 1 | 20 | 1 | 1 | 21 |
| 25 LLMs and AI engineering | 22 | 1 | 21 | 1 | 1 | 22 |
| 26 Graphics, games and GPU computing | 12 | 0 | 12 | 0 | 0 | 12 |
| 27 Hardware in depth | 5 | 0 | 5 | 0 | 0 | 5 |
| 28 Behavioural interviews and communication | 14 | 1 | 13 | 0 | 1 | 14 |
| 29 Career and learning | 8 | 0 | 8 | 0 | 0 | 8 |
| **Total** | **398** | **223** | **175** | **106** | **211** | **386** |

"Old style" means that the part has no task of its own and shows a general line instead. These parts are included in the next column.

## 2. For the owner

- [ ] **Say if the chapter rule is right.** A chapter now needs every lesson done **and** its checkpoint passed (5 of 6 mixed problems). Chapters that were finished before show "Checkpoint left" until you pass theirs. The rule is one function, `chState` in `js/course.js`.
- [ ] **Say if Learn may still be ticked by hand.** "Did it land?" ticks it, but the box under it still works. To force the question, remove `markHTML(...)` at the end of Learn in `js/atlas.js`.
- [ ] **Say if review feels right after a week.** Got it comes back tomorrow, Shaky or a wrong answer after 4 hours, then after 1, 3, 7, 16, 35 and 90 days. Each lesson adds up to 5 cards.
- [ ] **Make a GitHub release for the Android app** (optional): tag `app-v6`, with the 1.5 APK attached. There is no release yet, so "Check for a new app version" in the app has nothing to find.
- [ ] **Keep the Android signing key safe**, in two private places and never in this repository. Without it no update can be installed over the app that is on your phone.
- [ ] **Try version 1.5 on your phone** with the new lessons: the widget, the daily reminder, the edge swipes, and one lesson from start to end.

## 3. Bring 106 older interactive parts to the simple style

Each needs `task` (what do I do here?), `press` (what does pressing the picture do?), `more: true` on extra tables, and drawings where they help. The rules are in `content/play/README.md`. At the start the picture, the sentence and Next must fit on one phone screen.

**3a. Drafted, not live yet (54).** The drafts give the same results as real Python on every run. In the browser check only `hld.blob` failed: on a phone it is 765 px tall at the end and 690 is the limit.

- **11 Operating systems (12):** `os.linux`, `os.containers`, `os.concurrency`, `os.race`, `os.stackheap`, `os.fs`, `os.semaphore`, `os.deadlock`, `os.vm`, `os.syscalls`, `os.io`, `os.boot`
- **12 Computer networks (16):** `net.internet`, `net.url`, `net.osi`, `net.ip`, `net.dns`, `net.tcpudp`, `net.http`, `net.httpcodes`, `net.handshake`, `net.tls`, `net.proxy`, `net.troubleshoot`, `net.http2`, `net.sockets`, `net.nat`, `net.routing`
- **13 Databases and SQL (17):** `db.intro`, `db.sql`, `db.joins`, `db.groupby`, `db.er`, `db.keys`, `db.window`, `db.cte`, `db.sqlinterview`, `db.normalization`, `db.indexes`, `db.acid`, `db.nosql`, `db.explain`, `db.isolation`, `db.mvcc`, `db.lsm`
- **15 System design fundamentals (9):** `hld.intro`, `hld.scaling`, `hld.estimation`, `hld.lb`, `hld.caching`, `hld.cdn`, `hld.sqlnosql`, `hld.api`, `hld.blob`

- [ ] Shorten `hld.blob` on a phone.
- [ ] Keep the newer label in `net.internet` ("to ben" instead of "next: ben"): the draft is older than that fix.
- [ ] Open each one as a newcomer: is the task clear, and does the sentence match the picture?
- [ ] Merge with `python3 tools/play.py <folder>`, then run `tests/play.js`.

The drafts are not in this repository. They were sent to the owner as `interactive-drafts.zip`.

**3b. Not started (52).**

- **3 Tools of the trade (7):** `swe.cli`, `swe.git`, `swe.vscode`, `swe.clean`, `swe.testing`, `swe.debug`, `swe.agile`
- **10 How computers work (11):** `hw.binary`, `hw.numbers`, `hw.logic`, `hw.transistor`, `hw.cpu`, `hw.chips`, `hw.cache`, `hw.memory`, `hw.storage`, `hw.gpu`, `hw.embedded`
- **14 Programming languages and compilers (11):** `lang.interpreter`, `lang.compiler`, `lang.typing`, `lang.paradigms`, `lang.memory`, `lang.gc`, `lang.c`, `lang.go`, `lang.jvm`, `lang.rust`, `lang.wasm`
- **15 System design fundamentals (4):** `hld.datamodel`, `hld.queues`, `hld.ratelimit`, `hld.url`
- **16 Distributed systems (9):** `dist.intro`, `dist.consistency`, `dist.quorum`, `dist.gossip`, `dist.mapreduce`, `dist.blockchain`, `dist.consensus`, `dist.clocks`, `dist.2pc`
- **17 System design case studies (8):** `hld.sharding`, `hld.replication`, `hld.consistenthash`, `hld.kafka`, `hld.realtime`, `hld.search`, `hld.geo`, `hld.microservices`
- **24 Machine learning (1):** `ml.gd`
- **25 LLMs and AI engineering (1):** `llm.tokens`

- [ ] When all 106 are done, make `task` obligatory in `tests/play.js`.

## 4. Start and end text for 211 interactive parts

Chapter 4 is the model: `content/play/dsa1.js` and `dsa2.js`. Each part needs three short texts:

- `watch`: what to look at while it runs
- `got`: what you just saw, for the end card
- `quiz`: one question about the idea, with the reason for the answer

Until then the start and end cards borrow a line from "How to think", and there is no question at the end. Do this together with section 3 where a part needs both.

Suggested order, by how often the topic comes up in interviews:

1. [ ] Chapters 6 and 7: trees, graphs, heaps, dynamic programming, advanced algorithms (26)
2. [ ] Chapters 15 and 17: system design (22)
3. [ ] Chapter 13: databases and SQL (17)
4. [ ] Chapters 8 and 9: object-oriented and low-level design (32)
5. [ ] Chapters 1, 2 and 5: the method, Python, Python in depth (41)
6. [ ] Chapters 11, 12 and 16: operating systems, networks, distributed systems (41)
7. [ ] Chapters 3, 10, 14, 24, 25 and 28: tools, computers, languages, and three single parts (32)

- [ ] At the end, make the three texts obligatory in `tests/play.js`.

## 5. Make 175 new interactive parts

Each is a small program with its own picture, two views (Everyday and Code), three challenges, and a check against real Python. Write them in the new style from the start, with `task`, `press`, `watch`, `got` and `quiz`. Parts without code can copy `behav.star`.

In this order:

**Chapter 17, System design case studies (21)**

- [ ] `hld.cqrs` CQRS and event sourcing
- [ ] `hld.availability` Availability, reliability and fault tolerance
- [ ] `hld.metrics` Monitoring at scale: metrics, logs, traces and SLOs
- [ ] `hld.kvstore` Design a distributed key-value store
- [ ] `hld.idgen` Unique ID generation
- [ ] `hld.chat` Case study: chat app (WhatsApp / Messenger)
- [ ] `hld.feed` Case study: news feed (Twitter / Instagram)
- [ ] `hld.youtube` Case study: video streaming (YouTube / Netflix)
- [ ] `hld.uber` Case study: ride-hailing (Uber / Lyft)
- [ ] `hld.notification` Case study: notification system
- [ ] `hld.scheduler` Case study: distributed job scheduler (cron at scale)
- [ ] `hld.crawler` Case study: web crawler
- [ ] `hld.typeahead` Case study: search autocomplete (typeahead)
- [ ] `hld.dropbox` Case study: file storage and sync (Dropbox / Google Drive)
- [ ] `hld.docs` Case study: collaborative editing (Google Docs)
- [ ] `hld.ticketmaster` Case study: ticket booking at scale (Ticketmaster)
- [ ] `hld.payment` Case study: payment system
- [ ] `hld.leaderboard` Case study: real-time leaderboard / top-K
- [ ] `hld.ratelimiter` Case study: distributed rate limiter
- [ ] `hld.llmapp` Case study: an LLM chat product (ChatGPT-like)
- [ ] `hld.bloom` Probabilistic structures: Bloom filters, HyperLogLog and Count-Min

**Chapter 25, LLMs and AI engineering (21)**

- [ ] `llm.intro` What a large language model is
- [ ] `llm.embeddings` Embeddings
- [ ] `llm.prompting` Prompt engineering
- [ ] `llm.structured` Structured outputs: getting reliable JSON from LLMs
- [ ] `llm.aicoding` AI-assisted coding (and interviews in the AI era)
- [ ] `llm.attention` Attention
- [ ] `llm.transformer` The Transformer architecture
- [ ] `llm.rag` Retrieval-augmented generation (RAG)
- [ ] `llm.vectordb` Vector databases
- [ ] `llm.agents` AI agents and tool use
- [ ] `llm.hallucination` Hallucinations and grounding
- [ ] `llm.gpt` Build GPT from scratch (deep dive)
- [ ] `llm.training` How LLMs are trained: pretraining, SFT, RLHF
- [ ] `llm.finetune` Fine-tuning, LoRA and when to use it
- [ ] `llm.inference` Inference optimisation and serving
- [ ] `llm.mcp` Model Context Protocol (MCP)
- [ ] `llm.evals` Evaluating LLM applications
- [ ] `llm.safety` AI safety and security: prompt injection and more
- [ ] `llm.reasoning` Reasoning models
- [ ] `llm.multimodal` Multimodal models
- [ ] `llm.diffusion` Diffusion models (image generation)

**Chapter 24, Machine learning (20)**

- [ ] `ml.intro` What machine learning is
- [ ] `ml.linalg` Linear algebra for ML
- [ ] `ml.probability` Probability and statistics for ML
- [ ] `ml.linreg` Linear regression
- [ ] `ml.nn` Neural networks
- [ ] `ml.logreg` Logistic regression and classification
- [ ] `ml.metrics` Evaluation metrics
- [ ] `ml.overfit` Overfitting, underfitting, bias and variance
- [ ] `ml.features` Feature engineering and data preparation
- [ ] `ml.trees` Decision trees and random forests
- [ ] `ml.knn` k-nearest neighbours and naive Bayes
- [ ] `ml.kmeans` Clustering: k-means
- [ ] `ml.backprop` Backpropagation
- [ ] `ml.cnn` Convolutional neural networks
- [ ] `ml.rnn` Sequence models: RNNs, LSTMs and why Transformers won
- [ ] `ml.boosting` Gradient boosting (XGBoost, LightGBM)
- [ ] `ml.pca` Dimensionality reduction: PCA
- [ ] `ml.recsys` Recommender systems
- [ ] `ml.rl` Reinforcement learning
- [ ] `ml.mlsd` ML system design interviews

**Chapter 18, Web development (17)**

- [ ] `web.how` How the web works
- [ ] `web.html` HTML
- [ ] `web.a11y` Accessibility (a11y): building for everyone
- [ ] `web.css` CSS and layout
- [ ] `web.js` JavaScript essentials
- [ ] `web.typescript` TypeScript: JavaScript with types
- [ ] `web.rest` REST APIs
- [ ] `web.graphql` GraphQL and gRPC: alternatives to REST
- [ ] `web.dom` How browsers render pages
- [ ] `web.react` React and component frameworks
- [ ] `web.fastapi` Building APIs in Python (FastAPI)
- [ ] `web.auth` Authentication: sessions vs tokens (JWT)
- [ ] `web.cors` CORS and the same-origin policy
- [ ] `web.ssr` Rendering strategies: CSR, SSR, SSG, ISR
- [ ] `web.oauth` OAuth 2.0 and OpenID Connect
- [ ] `web.websockets` WebSockets
- [ ] `web.perf` Web performance

**Chapter 21, Security (15)**

- [ ] `sec.intro` Security fundamentals
- [ ] `sec.threatmodel` Threat modelling with STRIDE
- [ ] `sec.owasp` OWASP Top 10
- [ ] `sec.sqli` SQL injection
- [ ] `sec.xss` Cross-site scripting (XSS)
- [ ] `sec.authz` Authentication vs authorisation
- [ ] `sec.passwords` Storing passwords
- [ ] `sec.hashing` Hashing, encryption and signatures
- [ ] `sec.firewall` Firewalls, VPNs and network security
- [ ] `sec.csrf` CSRF
- [ ] `sec.publickey` Public-key cryptography
- [ ] `sec.ddos` DDoS and abuse protection
- [ ] `sec.zerotrust` Zero trust
- [ ] `sec.supply` Software supply chain security
- [ ] `sec.secrets` Secrets management

**Chapter 20, Cloud and DevOps (14)**

- [ ] `cloud.intro` Cloud computing
- [ ] `cloud.aws` Core cloud services (AWS as the example)
- [ ] `cloud.vpc` Cloud networking: VPCs, subnets and security groups
- [ ] `cloud.iam` Cloud identity and access management (IAM)
- [ ] `cloud.vm` Virtual machines vs containers
- [ ] `cloud.docker` Docker
- [ ] `cloud.cicd` CI/CD
- [ ] `cloud.k8s` Kubernetes
- [ ] `cloud.serverless` Serverless
- [ ] `cloud.terraform` Infrastructure as code (Terraform)
- [ ] `cloud.observability` Observability: logs, metrics, traces
- [ ] `cloud.gitops` GitOps
- [ ] `cloud.sre` Site reliability engineering
- [ ] `cloud.cost` Cloud cost optimisation (FinOps)

**Chapter 28, Behavioural interviews and communication (13)**

- [ ] `behav.explain` Explaining your thinking clearly
- [ ] `behav.tellme` “Tell me about yourself”
- [ ] `behav.whyus` “Why this company?” and “Why this role?”
- [ ] `behav.questions` Questions to ask your interviewers
- [ ] `behav.conflict` Conflict and disagreement
- [ ] `behav.failure` Failures and mistakes
- [ ] `behav.project` Your projects, deep dive
- [ ] `behav.leadership` Leadership without authority and mentoring
- [ ] `behav.ambiguity` Ambiguity, prioritisation and pressure
- [ ] `behav.amazon` Leadership principles and values-based interviews
- [ ] `behav.feedback` Giving and receiving feedback
- [ ] `behav.weakness` Weaknesses, gaps and tricky questions
- [ ] `behav.salary` Offers and salary negotiation

**Chapter 23, Data engineering (13)**

- [ ] `data.intro` Data careers and the data stack
- [ ] `data.pandas` pandas for data analysis
- [ ] `data.stats` Statistics for analysts
- [ ] `data.abtest` A/B testing
- [ ] `data.metrics` Product metrics: funnels, retention and North Star metrics
- [ ] `data.etl` ETL vs ELT and data pipelines
- [ ] `data.quality` Data quality and data contracts
- [ ] `data.warehouse` Data warehouses, lakes and lakehouses
- [ ] `data.star` Dimensional modelling: star schemas
- [ ] `data.parquet` Columnar formats: Parquet
- [ ] `data.spark` Apache Spark
- [ ] `data.streaming` Stream processing
- [ ] `data.airflow` Orchestration: Airflow

**Chapter 22, Engineering practice (7)**

- [ ] `swe.gitadv` Git in depth: rebase, merge, bisect
- [ ] `swe.tdd` Test-driven development
- [ ] `swe.regex` Regular expressions
- [ ] `swe.review` Code review
- [ ] `swe.semver` Versioning and dependency management
- [ ] `swe.refactor` Refactoring safely
- [ ] `swe.designdoc` Design docs

**Chapter 19, Mobile development (9)**

- [ ] `mobile.intro` Mobile development landscape
- [ ] `mobile.pwa` Progressive web apps
- [ ] `mobile.ios` iOS with Swift and SwiftUI
- [ ] `mobile.android` Android with Kotlin and Jetpack Compose
- [ ] `mobile.lifecycle` App lifecycle and background work
- [ ] `mobile.push` Push notifications end to end
- [ ] `mobile.rn` React Native
- [ ] `mobile.flutter` Flutter
- [ ] `mobile.sd` Mobile system design

**Chapter 29, Career and learning (8)**

- [ ] `career.resume` Résumé that gets interviews
- [ ] `career.learning` Learning how to learn
- [ ] `career.projects` Side projects that teach and impress
- [ ] `career.network` Referrals and networking
- [ ] `career.process` The hiring process end to end
- [ ] `career.trends` Staying ahead: tech trends without drowning
- [ ] `career.levels` Engineering levels and growing beyond SDE-1
- [ ] `career.onboarding` Your first 90 days in a new role

**Chapter 26, Graphics, games and GPU computing (12)**

- [ ] `gfx.color` Pixels, colour and images
- [ ] `gfx.jpeg` Image compression (JPEG, PNG, WebP, AVIF)
- [ ] `gfx.video` Video compression and streaming
- [ ] `gfx.pipeline` The real-time graphics pipeline
- [ ] `gfx.math` Maths for graphics and games
- [ ] `gfx.gameloop` The game loop
- [ ] `gfx.shaders` Shaders
- [ ] `gfx.physics` Game physics and collision detection
- [ ] `gfx.raytracing` Ray tracing and path tracing
- [ ] `gfx.bezier` Curves and vector graphics
- [ ] `gfx.cuda` GPU programming (CUDA)
- [ ] `gfx.ar` VR and AR

**Chapter 27, Hardware in depth (5)**

- [ ] `hw.ai` AI accelerators: TPUs, NPUs and friends
- [ ] `hw.isa` Instruction sets: x86, ARM, RISC-V
- [ ] `hw.pipeline` Pipelining and branch prediction
- [ ] `hw.8bit` Build a computer from scratch (8-bit)
- [ ] `hw.quantum` Quantum computing (what it is and isn't)

## 6. Depth for 386 lessons

A worked example step by step (`wk`), questions people ask (`faq`) and mistaken ideas (`myth`). Chapter 4 has them (`content/atlas/w-dsa.js`), and `CONTRIBUTING.md` explains the format.

- [ ] Use the order of section 4, then the chapters of section 5.
- [ ] Run every number in a worked example. `tests/practice.py` runs its code.
- [ ] After each chapter, add it to `FULL` in `tests/content.js`, so that the tests insist on it.

## 7. Small gaps in the lesson text

- [ ] **A question for "Did it land?"** 167 lessons have check questions (`chk`) and ask one there. The other 231 only ask for a rating.
- [ ] **A short version for Quick** (`tl`). No lesson has its own yet, and the plain-words opening stands in. Write one where that opening is too thin.
- [ ] **Detailed explanation** (`deep`), missing in 55 lessons:

- **1 How to solve and explain a problem (2):** `method.edgecases`, `method.mock`
- **2 Python from zero (3):** `py.files`, `py.venv`, `py.classes`
- **6 Trees, graphs, heaps and dynamic programming (2):** `dsa.fastslow`, `dsa.quickselect`
- **7 Advanced algorithms (5):** `dsa.shortest`, `dsa.mst`, `dsa.strmatch`, `dsa.knapsack`, `dsa.twoheaps`
- **9 Low-level design case studies (5):** `lld.proxy`, `lld.template`, `lld.composite`, `lld.chess`, `lld.hotel`
- **10 How computers work (1):** `hw.numbers`
- **11 Operating systems (3):** `os.ipc`, `os.containers`, `os.io`
- **12 Computer networks (2):** `net.httpcodes`, `net.troubleshoot`
- **13 Databases and SQL (2):** `db.keys`, `db.sqlinterview`
- **14 Programming languages and compilers (1):** `lang.jvm`
- **16 Distributed systems (1):** `dist.gossip`
- **17 System design case studies (6):** `hld.geo`, `hld.cqrs`, `hld.metrics`, `hld.scheduler`, `hld.docs`, `hld.bloom`
- **18 Web development (3):** `web.a11y`, `web.typescript`, `web.graphql`
- **19 Mobile development (1):** `mobile.push`
- **20 Cloud and DevOps (3):** `cloud.vpc`, `cloud.iam`, `cloud.cost`
- **21 Security (2):** `sec.threatmodel`, `sec.secrets`
- **22 Engineering practice (1):** `swe.refactor`
- **23 Data engineering (2):** `data.metrics`, `data.quality`
- **24 Machine learning (3):** `ml.features`, `ml.knn`, `ml.rnn`
- **25 LLMs and AI engineering (1):** `llm.structured`
- **28 Behavioural interviews and communication (4):** `behav.leadership`, `behav.ambiguity`, `behav.feedback`, `behav.weakness`
- **29 Career and learning (2):** `career.process`, `career.onboarding`

- [ ] **A video or lecture for `lld.library`**, the only lesson with neither.
- [ ] **Videos that play without YouTube.** 228 lessons have a lecture from another site, 170 don't.
- [ ] **Search example** (`hld.search`): the lesson says queries intersect the word lists (AND), but the example joins them (OR). Say why, or make them agree. See `content/atlas/c-hld.js` and `x-hld1.js`.
- [ ] **Links that rot.** Run `npm run videos:check` once a month.

## 8. Coding problems

No right answer is known to be rejected. These points came up in the check.

**Tests that are too easy to pass:**

- [ ] `bme-framework-3`: every test expects `[]`, so an answer that only returns `[]` passes. Add a test with another result.
- [ ] Next step for all problems: try typical wrong answers (off by one, empty input forgotten) and see which ones pass. So far only answers that always return the same value have been tried.

**Text that can be read in two ways.** No test depends on it, so nobody is rejected. One more sentence would help:

- [ ] `tr15`: the new value goes in as a leaf
- [ ] `in4`: can a meeting start when another ends?
- [ ] `wb22`: a stale answer when the ETag also matches
- [ ] `sd21`, `sd37`, `sd58`: messages after the last poll; a link shortened again after it expired; a worker with two jobs
- [ ] `ml4`, `ml6`: no positive test possible; r² when all values are equal
- [ ] `lo38`: the last day of a hold that was passed on
- [ ] `lh1`, `lh19`, `lh20`: a server with no checks; the next key exactly `wait` ms later; extra chunks in the old list
- [ ] `blld-notify-2`, `blld-hotel-3`, `blld-movie-3`: full ties; skip a film that doesn't fit, or stop?
- [ ] `bhld-crawler-2`, `bhld-bloom-2`: does a failed fetch count? is the rounded value used?
- [ ] `nw19`: "the six names below" stand above

**Also:**

- [ ] `xc26`: the quiet-hours blank only works for hours that cross midnight. Say so.

## 9. App, sync, tests and documents

**Website and sync**

- [ ] Try the site in Safari (iPhone and Mac) and Firefox. All checks run in Chromium only.
- [ ] Install it on an iPhone and test offline use, sync and Python there.
- [ ] Use a screen reader once through a whole lesson: the start card, "Did it land?", the recall box and the end card are new.
- [ ] Sync the review schedule by the later review. Today, when both devices reviewed the same card, the device that saved last wins, even if its review was the older one.

**Android**

- [ ] The widget and reminder say "reviews due". That number now includes the recall cards. Check that it isn't too high, and change the wording if it is.
- [ ] Next version: test on a real phone, raise `versionCode` in `android/app/build.gradle.kts`, build, sign with the same key.

**Tests**

- [ ] Serve the page from `http://127.0.0.1` in `tests/e2e.js` for the checks that reload it. Under load, Chromium sometimes gives a reloaded `file://` page an empty storage.
- [ ] Watch the interactive tests on GitHub. The known causes of earlier failures (substitute fonts, one label, the random button) are fixed.
- [ ] Add a check for the time and size of the first load. The page loads all lesson text at the start, and it grows with every point in section 6.
- [ ] Decide on `package-lock.json`: commit it for repeatable installs, or ignore it.

**Documents**

- [ ] README: "being added to every lesson" (interactive parts) and "Chapter 4 so far" (depth) must follow the real state.
- [ ] README: the numbers of lessons, problems and videos after larger changes.
- [ ] At the end: a last look at every page on a phone and a computer, in light and dark.

## 10. Count again and ship

```bash
node tests/play.js --report --no-browser    # which parts miss task, press, watch, got or quiz
PRACTICE_STRICT=1 node tests/content.js     # lessons, questions, videos and links are complete
python3 tests/practice.py                   # every reference answer and every worked example
node tests/play.js --part=1/4               # interactive parts in the browser (also 2/4, 3/4, 4/4)
npm run test:walk && npm run test:quick     # the walkthrough and the main pages
```

A point is done when its tests pass, someone has looked at it on a phone and a computer in light and dark, GitHub's checks are green, and it is on the live site. A push to `main` runs the tests and puts the site live, so run the tests first.
