// The domains of tech. Every concept belongs to one domain and one level (L0–L4).
// tutors: [name, why they're good] — the best English teachers for the domain.
{
DOM({id:"method",ic:"🧭",grp:"Start here",n:"The interview method",
blurb:"How to think, talk and stay calm in any technical round. The skill that keeps you from going blank.",
why:"Interviewers score <b>how</b> you solve as much as <b>whether</b> you solve. A clear method (clarify → examples → brute force → improve → code → test) turns panic into steps, and talking through it gives the interviewer something to give credit for and hint at.",
tutors:[["NeetCode","Calm, structured explanations of how to approach problems."],["Exponent","Real mock interviews with commentary on what interviewers look for."],["interviewing.io","Anonymised real interviews: see what good and bad look like."],["A Life Engineered","Honest advice from a senior engineer about interviews and careers."]]});

DOM({id:"py",ic:"🐍",grp:"Programming",n:"Python from zero",
blurb:"Programming itself, in Python: variables, loops, functions, lists, dicts and the built-ins interviews use.",
why:"Every coding round assumes you can write correct Python without thinking about syntax. If syntax costs you attention, you have none left for the problem. This domain makes the basics automatic.",
tutors:[["Corey Schafer","The clearest Python tutorials on YouTube, from basics to advanced."],["CS50 (Harvard)","The best intro to programming anywhere, with a Python lecture."],["Programming with Mosh","Beginner-friendly, fast-paced full courses."],["freeCodeCamp.org","Full-length free courses on almost everything."]]});

DOM({id:"pydeep",ic:"🔬",grp:"Programming",n:"Python in depth",
blurb:"How Python really works: references, OOP, decorators, generators, the GIL, async, memory and testing.",
why:"Python-heavy roles ask “what happens when…” questions: mutable default arguments, shallow vs deep copy, GIL vs multiprocessing, generators vs lists. Knowing the internals is what makes you look senior.",
tutors:[["mCoding","Deep, precise Python internals and gotchas."],["ArjanCodes","Clean code, design and modern Python practices."],["Corey Schafer","Decorators, generators, context managers done right."],["PyCon talks","Conference talks by core developers (e.g. Ned Batchelder on names and values)."]]});

DOM({id:"lang",ic:"⚙️",grp:"Programming",n:"Languages & compilers",
blurb:"How code becomes something a machine runs: compilers, interpreters, types, memory and garbage collection.",
why:"Asked as “compiled vs interpreted?”, “stack vs heap?”, “how does garbage collection work?”. It also lets you pick up any new language (Go, Rust, Java) in days instead of months.",
tutors:[["Core Dumped","Beautifully animated explanations of how software meets hardware."],["Computerphile","University researchers explain CS ideas simply."],["Fireship","Any language or tool in 100 seconds, then deeper."],["Low Level","Systems programming, memory and security."]]});

DOM({id:"swe",ic:"🛠️",grp:"Programming",n:"Engineering practices & tools",
blurb:"Git, the terminal, testing, debugging, clean code, code review, agile and design docs.",
why:"Teams hire people who can ship safely with others. Expect questions like “how do you test this?”, “merge vs rebase?”, “how do you debug a production issue?”, and practical rounds that assume you know Git and the shell.",
tutors:[["Fireship","Fast, accurate overviews of tools."],["Continuous Delivery (Dave Farley)","Testing, CI/CD and engineering discipline from a pioneer."],["freeCodeCamp.org","Full Git and testing courses."],["The Pragmatic Engineer","How real engineering teams work."]]});

DOM({id:"dsa",ic:"🧩",grp:"Coding interviews",n:"Data structures & algorithms",
blurb:"The patterns behind coding interviews: hashing, two pointers, windows, stacks, trees, graphs, heaps, DP.",
why:"DSA is still the core of most software interviews, from service companies to big tech, even in the AI era. You don't need 1,000 problems: you need about 20 patterns, each practised until you recognise it in a new problem.",
links:[["⚔️ All coding problems","#arena"],["📚 Pattern notes","#topics"],["🗺️ DSA roadmap","#roadmap"]],
tutors:[["NeetCode","The standard: clear Python solutions for the top 150 interview problems."],["Abdul Bari","The best algorithm lectures for real understanding (sorting, DP, graphs)."],["WilliamFiset","Graph theory and data structures, beautifully explained."],["take U forward (Striver)","Complete, pattern-by-pattern DSA series."],["Back To Back SWE","Deep intuition for why algorithms work."],["MIT OpenCourseWare 6.006","The university course, when you want rigour."]]});

DOM({id:"lld",ic:"🧱",grp:"Design",n:"OOP & low-level design",
blurb:"Object-oriented design: classes, SOLID, design patterns, and machine-coding problems like parking lot and elevator.",
why:"Product companies and most SDE-2 loops have an LLD or machine-coding round: design and code a working system in 60–90 minutes. They test clean classes, patterns used for a reason, and extensibility when requirements change.",
links:[["🏗️ Runnable designs","#designs"],["📐 LLD recipe","#lld"],["🧩 Patterns","#patterns"]],
tutors:[["Christopher Okhravi","The best explanations of design patterns, with the reasoning behind each."],["Geekific","Short, clear pattern and LLD videos."],["ArjanCodes","Design principles and patterns in real Python."],["AlgoMaster (Ashish Pratap Singh)","Interview-focused LLD walkthroughs."],["Udit Agarwal","Machine-coding style LLD solutions."]]});

DOM({id:"hld",ic:"🏗️",grp:"Design",n:"System design (HLD)",
blurb:"Designing large systems: scaling, caching, databases, queues, and step-by-step case studies.",
why:"Asked at SDE-2 and above everywhere, and increasingly as a light round for SDE-1. You're scored on structure (requirements → estimates → API → data → architecture → deep dives) and on explaining trade-offs, not on one right answer.",
tutors:[["ByteByteGo (Alex Xu)","Short animated explanations of every building block."],["Hello Interview","Ex-FAANG interviewers walking through real interview answers."],["Gaurav Sen","Intuition-first system design."],["Hussein Nasser","Backend and database internals, in depth."],["Jordan has no life","Detailed design deep dives."],["Martin Kleppmann","Author of “Designing Data-Intensive Applications”; distributed systems lectures."]]});

DOM({id:"dist",ic:"🕸️",grp:"Design",n:"Distributed systems",
blurb:"What happens when one computer isn't enough: consistency, consensus, clocks, replication, transactions.",
why:"The theory under system design. Senior interviews probe it directly (“how does Raft elect a leader?”, “what's the difference between eventual and strong consistency?”); every backend job uses it.",
tutors:[["Martin Kleppmann","The Cambridge distributed systems course: the best free resource."],["MIT 6.824 (MIT OpenCourseWare)","The classic graduate course with labs."],["ByteByteGo","Clear diagrams of the key ideas."],["Hussein Nasser","Practical, production-minded explanations."]]});

DOM({id:"db",ic:"🗄️",grp:"Core computer science",n:"Databases & SQL",
blurb:"Tables, keys, SQL queries, joins, indexes, transactions, isolation and how databases store data.",
why:"SQL rounds are common (service companies, data roles, backend), and every design round touches databases: “which database and why?”, “how does an index work?”, “what is ACID?”.",
tutors:[["CMU Database Group (Andy Pavlo)","The best database internals course in the world, free."],["Hussein Nasser","Database engineering explained by a practitioner."],["techTFQ","SQL query practice and window functions."],["Alex The Analyst","Friendly SQL from zero."],["Decomplexify","Normalisation and keys, crystal clear."]]});

DOM({id:"os",ic:"🖥️",grp:"Core computer science",n:"Operating systems",
blurb:"Processes, threads, scheduling, locks, deadlocks, memory, file systems, and Linux.",
why:"“Process vs thread”, “what is a deadlock”, “what is virtual memory” are standard interview questions at every level, and OS knowledge explains performance bugs in real systems.",
tutors:[["Core Dumped","The clearest animated OS explanations online."],["Neso Academy","Complete OS course, topic by topic."],["Jacob Sorber","Practical systems programming in C."],["MIT OpenCourseWare","Operating system engineering lectures."]]});

DOM({id:"net",ic:"🌐",grp:"Core computer science",n:"Computer networks",
blurb:"How the internet works: IP, TCP/UDP, DNS, HTTP, TLS, and what happens when you type a URL.",
why:"“What happens when you type google.com?” is one of the most asked questions ever. Networking also underpins every system design answer: latency, load balancers, CDNs, WebSockets.",
tutors:[["Ben Eater","Networking from the wires up."],["PowerCert Animated Videos","Simple animated networking basics."],["Practical Networking","Precise, deep networking explanations."],["Hussein Nasser","HTTP, TCP and proxies from a backend engineer."],["Computerphile","The ideas behind the protocols."]]});

DOM({id:"hw",ic:"🔌",grp:"Core computer science",n:"Hardware & computer architecture",
blurb:"From transistors and logic gates to CPUs, caches, GPUs, memory, storage and how chips are made.",
why:"Asked less directly, but it explains everything else: why cache-friendly code is faster, why GPUs power AI, what “64-bit” means. Hardware-adjacent roles (embedded, chips, GPU, ML infra) ask it in depth.",
tutors:[["Ben Eater","Builds a computer from scratch on breadboards. Legendary."],["Branch Education","Stunning 3D animations of how hardware works."],["Crash Course Computer Science","The whole stack, from gates to AI, in short episodes."],["Onur Mutlu Lectures","University computer architecture lectures, for depth."],["Asianometry","The semiconductor industry and chip history."]]});

DOM({id:"ml",ic:"📊",grp:"AI",n:"Machine learning foundations",
blurb:"How machines learn from data: regression, classification, trees, neural networks, evaluation, ML system design.",
why:"AI is part of almost every product now. ML engineer interviews ask these directly, and software engineers increasingly get “how would you evaluate this model?” or ML system design questions.",
tutors:[["3Blue1Brown","Visual intuition for neural networks and linear algebra. Unmatched."],["StatQuest (Josh Starmer)","Every ML algorithm explained step by step, with humour."],["Andrej Karpathy","Neural networks from scratch, by a founding member of OpenAI."],["Stanford Online (CS229)","Andrew Ng's classic machine learning course."],["Welch Labs","Beautiful explanations of how learning works."]]});

DOM({id:"llm",ic:"🤖",grp:"AI",n:"LLMs & AI engineering",
blurb:"How large language models work and how to build with them: prompting, RAG, embeddings, agents, MCP, evals.",
why:"The fastest-growing area in tech. Even non-AI roles now ask “how would you build a chatbot over our docs?” or “how do you stop hallucinations?”. Knowing this puts you ahead of most candidates.",
tutors:[["Andrej Karpathy","“Intro to LLMs” and “Let's build GPT”: the best explanations there are."],["3Blue1Brown","Visual series on transformers and attention."],["Anthropic","Official guides on prompting, agents and the Model Context Protocol."],["DeepLearning.AI","Short practical courses on RAG, agents and evals."],["James Briggs","Hands-on RAG and vector search."]]});

DOM({id:"web",ic:"🕸",grp:"Building products",n:"Web development",
blurb:"How websites work end to end: HTML/CSS/JS, browsers, frontend frameworks, backend APIs in Python, auth.",
why:"Most software is delivered over the web. Full-stack and backend roles ask about REST, authentication, CORS and performance, and practical rounds may ask you to build a small API.",
tutors:[["Fireship","Every web technology explained fast and accurately."],["Web Dev Simplified","Clear explanations of web concepts."],["Kevin Powell","The CSS teacher everyone recommends."],["Traversy Media","Practical crash courses."],["Hussein Nasser","Backend and HTTP in depth."]]});

DOM({id:"mobile",ic:"📱",grp:"Building products",n:"Mobile development",
blurb:"How mobile apps are built: native Android and iOS, cross-platform (Flutter, React Native), PWAs, mobile system design.",
why:"Mobile roles test platform knowledge (lifecycles, threading, offline storage) and mobile system design. For everyone else it's useful breadth: how your API is consumed on a phone with bad network.",
tutors:[["Philipp Lackner","The go-to Android/Kotlin teacher."],["Sean Allen","iOS and Swift, interview-aware."],["CodeWithChris","iOS from zero."],["Fireship","Flutter, React Native and PWAs in 100 seconds."]]});

DOM({id:"cloud",ic:"☁️",grp:"Building products",n:"Cloud & DevOps",
blurb:"Running software in production: cloud basics, Docker, Kubernetes, CI/CD, infrastructure as code, observability, SRE.",
why:"Every company deploys to the cloud. Interviews ask “how would you deploy this?”, “what is a container?”, “how do you know your service is healthy?”. DevOps/SRE roles go much deeper.",
tutors:[["TechWorld with Nana","The best DevOps teacher: Docker, Kubernetes, CI/CD."],["KodeKloud","Hands-on DevOps labs."],["IBM Technology","Short whiteboard explanations of cloud concepts."],["Fireship","Quick overviews of each tool."]]});

DOM({id:"sec",ic:"🔐",grp:"Building products",n:"Security",
blurb:"Keeping systems safe: hashing vs encryption, passwords, OWASP Top 10 (SQL injection, XSS, CSRF), auth, network security.",
why:"Security questions appear in backend, full-stack and design rounds (“how do you store passwords?”, “what's SQL injection?”). Getting these wrong is a red flag; getting them right shows maturity.",
tutors:[["Computerphile","Crypto and security ideas explained by researchers."],["PwnFunction","Animated web security attacks."],["LiveOverflow","Deep hacking and security education."],["John Hammond","Practical cybersecurity."],["Professor Messer","Security+ level fundamentals."]]});

DOM({id:"data",ic:"🧮",grp:"Building products",n:"Data engineering & analytics",
blurb:"Moving and analysing data at scale: ETL, warehouses and lakes, modelling, Spark, streaming, orchestration, stats.",
why:"Data engineering is one of the biggest job markets, and analytics/statistics questions (A/B tests, metrics) show up in product and ML interviews.",
tutors:[["Seattle Data Guy","Data engineering careers and concepts from a practitioner."],["Darshil Parmar","Hands-on data engineering projects."],["Zach Wilson","Data engineering at big-tech scale."],["StatQuest","Statistics that finally makes sense."],["Confluent","Kafka and streaming, from the creators."]]});

DOM({id:"gfx",ic:"🎮",grp:"Building products",n:"Graphics, games & GPU computing",
blurb:"How images, 3D graphics, games and video work: the rendering pipeline, shaders, ray tracing, compression, CUDA.",
why:"Graphics and GPU knowledge powers games, AR/VR, video, and today's AI hardware. Specialist roles ask it deeply; for everyone else it's the most fun way to understand maths and performance.",
tutors:[["Sebastian Lague","Coding adventures: graphics and simulations explained beautifully."],["Branch Education","How GPUs and graphics cards render a frame."],["Acerola","Shaders and rendering techniques, in depth."],["Freya Holmér","Maths for game developers, gorgeous visuals."],["javidx9 (OneLoneCoder)","Graphics engines from scratch."]]});

DOM({id:"behav",ic:"🗣️",grp:"People & career",n:"Behavioural & communication",
blurb:"Telling your story: STAR answers, conflict, failure, leadership, explaining technical ideas simply.",
why:"Every company has a behavioural round, and at many (Amazon especially) it can sink an otherwise strong loop. It's also where communication, the thing that went wrong today, is tested directly.",
links:[["🗣️ Story templates","#behav"]],
tutors:[["Exponent","Model behavioural answers and mock interviews."],["Jeff H Sipe","Practical interview coaching for engineers."],["Dan Croitor","Behavioural interviews from a big-tech interviewer."],["A Life Engineered","Career and communication advice from a senior engineer."]]});

DOM({id:"career",ic:"🚀",grp:"People & career",n:"Career & learning",
blurb:"Resume, projects, levels, referrals, learning how to learn, and staying ahead of tech.",
why:"The best preparation fails if your resume doesn't get calls or you burn out. This domain is about the long game: learning efficiently and building value that compounds.",
links:[["📡 Tech & AI trends","#trends"]],
tutors:[["The Pragmatic Engineer (Gergely Orosz)","How the tech industry actually works."],["A Life Engineered","Career growth for engineers."],["Ali Abdaal","Evidence-based learning and productivity."],["Fireship","What's new in tech, every week, in minutes."]]});
}
