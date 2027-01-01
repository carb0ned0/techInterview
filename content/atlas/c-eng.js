// Domains: web, cloud & DevOps, security, data engineering, software engineering practice.
{
const K = (d) => (id, lv, n, eli5, body, keys, q, c, extra) => CON(Object.assign({id: d + "." + id, d, lv, pr: lv <= 1 ? 1 : lv <= 2 ? 2 : 3, n, eli5, body, keys, q, rel: {c: c || []}}, extra || {}));
const WEB = K("web"), CL = K("cloud"), SEC = K("sec"), DATA = K("data"), SWE = K("swe");

// ---------- Web ----------
WEB("how",0,"How the web works",
`A website is a set of files and programs on a computer somewhere (a server). Your browser asks for them, gets them back, and turns them into the page you see.`,
`<p><b>Client</b> (browser, app) ↔ <b>HTTP</b> ↔ <b>server</b>. The <b>front end</b> runs in the browser: HTML (structure), CSS (style), JavaScript (behaviour). The <b>back end</b> runs on servers: handles requests, business logic, databases, auth, and exposes APIs (often JSON). Static sites serve fixed files; dynamic apps build responses per request. Full-stack = both.</p>`,
["HTML structure, CSS style, JS behaviour.","Front end in the browser; back end on servers.","APIs connect them (usually JSON over HTTP)."],
[{q:"What is the difference between front end and back end?",a:`<p>The front end is everything the user interacts with, running in the browser or app (UI, rendering, client-side logic). The back end runs on servers: it stores and processes data, enforces business rules and security, and serves APIs the front end calls.</p>`,f:[]}],
["net.url","web.html"]);

WEB("html",0,"HTML",
`HTML is the skeleton of a web page: headings, paragraphs, images, links and buttons, each wrapped in labelled tags.`,
`<p>Elements like <code>&lt;h1&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;a href&gt;</code>, <code>&lt;img alt&gt;</code>, <code>&lt;form&gt;</code>, <code>&lt;button&gt;</code>. Use <b>semantic</b> elements (<code>header, nav, main, article, section, footer</code>) for accessibility and SEO. Forms send data to servers. Accessibility basics: alt text, labels for inputs, headings in order, keyboard-usable controls.</p>`,
["Semantic tags over generic divs.","Every input needs a label; images need alt text.","HTML is parsed into the DOM."],
[{q:"Why does semantic HTML matter?",a:`<p>Screen readers and search engines understand the page structure (navigation, main content, headings), making it accessible and better indexed; it also makes code easier to read and style.</p>`,f:[]}],
["web.css","web.dom"]);

WEB("css",1,"CSS and layout",
`If HTML is the skeleton, CSS is the clothing and the furniture arrangement: colours, fonts, spacing, and where everything sits on the screen.`,
`<p>Selectors target elements; the <b>cascade</b> and <b>specificity</b> decide which rule wins. The <b>box model</b>: content, padding, border, margin. Layout: <b>Flexbox</b> (one dimension: rows or columns), <b>Grid</b> (two dimensions). <b>Responsive design</b> with media queries and relative units. Modern CSS: custom properties (variables), container queries, :has(). Frameworks: Tailwind, component libraries.</p>`,
["Box model.","Flexbox for 1-D, Grid for 2-D.","Mobile-first responsive design.","Specificity decides conflicts."],
[{q:"When would you use Flexbox vs CSS Grid?",a:`<p>Flexbox for laying out items along a single axis (a navbar, a row of buttons, centring); Grid for two-dimensional layouts with rows and columns (page layouts, card galleries).</p>`,f:[]}],
["web.html"]);

WEB("js",1,"JavaScript essentials",
`JavaScript is the language that makes web pages do things: react to clicks, fetch new data and update the page without reloading.`,
`<p>Know these basics: <code>let/const</code>, functions and arrow functions, objects and arrays, <b>closures</b>, <code>this</code>, prototypes and classes, the <b>event loop</b> (call stack, task and microtask queues), <b>promises</b> and <code>async/await</code>, <code>fetch</code>, modules, and equality (<code>===</code>). TypeScript adds static types and is standard in industry. Node.js runs JS on servers.</p>`,
["Single-threaded with an event loop.","Promises/async-await for async work.","Use === and TypeScript.","Closures capture variables."],
[{q:"Explain the JavaScript event loop.",a:`<p>JS runs on one thread with a call stack. Async operations (timers, network) are handled by the browser or Node, and their callbacks are queued. When the stack is empty, the event loop runs all microtasks (promise callbacks) first, then the next macrotask (timers, I/O), so long synchronous code blocks everything, including rendering.</p>`,f:[["How is this similar to Python's asyncio?","Both are single-threaded event loops scheduling callbacks/coroutines when I/O is ready; async/await syntax works similarly."]]}],
["pydeep.async","web.dom"]);

WEB("dom",2,"How browsers render pages",
`The browser reads the HTML recipe, builds a tree of every element, works out each one's style and position, then paints the pixels.`,
`<p>Parse HTML → <b>DOM</b>; parse CSS → <b>CSSOM</b>; combine into the render tree → <b>layout</b> (geometry) → <b>paint</b> → <b>composite</b> layers (GPU). JavaScript can block parsing (use <code>defer</code>/<code>async</code>). Changing layout properties triggers reflow (expensive); transforms and opacity are composited cheaply. Performance metrics: LCP, INP, CLS (Core Web Vitals).</p>`,
["DOM + CSSOM → layout → paint → composite.","Scripts block parsing unless deferred.","Avoid layout thrashing; animate transform/opacity."],
[{q:"Why can a page feel slow even if the server responds quickly?",a:`<p>Render-blocking CSS and JS, large JavaScript bundles to parse and execute, many network requests, unoptimised images, layout thrashing, or long main-thread tasks blocking interaction.</p>`,f:[]}],
["web.perf","net.url"]);

WEB("react",2,"React and component frameworks",
`Build pages from LEGO-like components (a Button, a Card, a Feed). When the data changes, React works out the smallest set of changes to the page.`,
`<p>React describes UI as a function of state: components return JSX; <b>props</b> pass data down; <b>state</b> (useState) and <b>effects</b> (useEffect) handle interactivity and side effects. React reconciles a virtual representation and updates the DOM efficiently. Ecosystem: Next.js (routing, server rendering, server components), state management, data fetching (React Query). Alternatives: Vue, Svelte, Angular, Solid.</p>`,
["UI = f(state).","Props down, events up.","Effects for side effects; keep components pure.","Next.js for full-stack React."],
[{q:"What problem do frameworks like React solve?",a:`<p>Manually syncing UI with changing data through DOM manipulation becomes error-prone as apps grow. React lets you declare what the UI should look like for a given state and handles updating the DOM, with reusable composable components.</p>`,f:[]}],
["web.ssr","web.js"]);

WEB("ssr",3,"Rendering strategies: CSR, SSR, SSG, ISR",
`Should the restaurant cook your meal when you order (server rendering), serve a pre-made one (static), or hand you ingredients to cook at your table (client rendering)?`,
`<p><b>CSR:</b> the browser downloads JS and renders: rich interactivity, slow first load, weaker SEO. <b>SSR:</b> the server renders HTML per request, then JS “hydrates” it: fast first paint, good SEO, server cost. <b>SSG:</b> pages pre-built at deploy time: fastest, for content that rarely changes. <b>ISR:</b> static pages regenerated periodically. <b>Server components / streaming</b> mix these per component.</p>`,
["CSR for app-like dashboards behind login.","SSR/SSG for SEO and fast first paint.","Hydration cost is the trade-off."],
[{q:"Which rendering strategy for a blog vs a logged-in analytics dashboard?",a:`<p>Blog: static generation (or ISR) for speed and SEO. Dashboard: client-side rendering or SSR with heavy client interactivity; SEO is irrelevant and data is per-user.</p>`,f:[]}],
["web.react","web.perf"]);

WEB("rest",1,"REST APIs",
`A REST API is a menu of URLs where each thing (user, order) has an address, and standard verbs say what to do: GET to read, POST to create, DELETE to remove.`,
`<p>Resources identified by URLs; HTTP methods for actions; JSON bodies; status codes for outcomes; statelessness (each request carries auth); pagination, filtering and sorting via query parameters; versioning; idempotency for retries; consistent error format. Document with OpenAPI.</p>`,
["Nouns in URLs, verbs as HTTP methods.","Correct status codes.","Paginate lists; version the API.","OpenAPI docs."],
[{q:"Design REST endpoints for a todo app.",a:`<p><code>GET /todos?status=open&amp;cursor=…</code>, <code>POST /todos</code> (201 + Location), <code>GET /todos/{id}</code>, <code>PATCH /todos/{id}</code>, <code>DELETE /todos/{id}</code> (204). Errors return JSON {code, message}; auth via bearer tokens.</p>`,f:[]}],
["hld.api","net.http"]);

WEB("fastapi",2,"Building APIs in Python (FastAPI)",
`FastAPI lets you write a Python function, add a decorator, and instantly get a web API with automatic validation and documentation.`,
`<p>FastAPI uses type hints and Pydantic models for request validation and serialisation, generates OpenAPI docs automatically, and supports async endpoints. Dependency injection handles auth and database sessions. Alternatives: Flask (minimal), Django (batteries included: ORM, admin, auth). Deploy with Uvicorn/Gunicorn behind a reverse proxy, or in containers.</p>`,
["Type hints + Pydantic = validation.","async def for I/O-bound endpoints.","Dependencies for auth and DB sessions.","Django for full-featured apps."],
[{q:"Flask vs Django vs FastAPI: when would you use each?",a:`<p>FastAPI for modern, typed JSON APIs and async I/O; Django for full web apps needing an ORM, admin, auth and conventions out of the box; Flask for small or highly custom services where you choose your own components.</p>`,f:[]}],
["pydeep.async","pydeep.typing","web.rest"]);

WEB("auth",2,"Authentication: sessions vs tokens (JWT)",
`A session is a cloakroom ticket: the server keeps your coat and you hold a number. A JWT is a signed wristband: everything is written on it, and the bouncer just checks the signature.`,
`<p><b>Session auth:</b> after login the server stores a session and sets a cookie with its id; easy revocation; needs a shared session store when scaling. <b>Token auth (JWT):</b> the server issues a signed token with claims; stateless verification; hard to revoke before expiry (use short-lived access tokens + refresh tokens). Store tokens securely (HttpOnly, Secure, SameSite cookies). Hash passwords; add MFA; consider passkeys.</p>`,
["Sessions: server state, easy logout.","JWT: stateless, short expiry + refresh tokens.","HttpOnly secure cookies over localStorage.","Passwords hashed with bcrypt/argon2."],
[{q:"Sessions vs JWTs: trade-offs?",a:`<p>Sessions keep state on the server (a lookup per request, easy to revoke, small cookie). JWTs are self-contained and verified with a key (no lookup, good across services) but can't easily be revoked before expiry and can grow large. Many systems use short-lived JWT access tokens with server-side refresh tokens.</p>`,f:[]}],
["web.oauth","sec.passwords","sec.authz"]);

WEB("oauth",3,"OAuth 2.0 and OpenID Connect",
`“Sign in with Google” lets an app check who you are, or access some of your Google data, without ever seeing your Google password. You hand it a limited, revocable pass.`,
`<p><b>OAuth 2.0</b> is delegated <b>authorisation</b>: a user grants an app limited access (scopes) to resources via an authorisation server issuing access tokens. The <b>authorisation code flow with PKCE</b> is standard for web and mobile apps. <b>OpenID Connect</b> adds <b>authentication</b> on top (an ID token saying who the user is). Roles: resource owner, client, authorisation server, resource server.</p>`,
["OAuth = authorisation (access); OIDC = authentication (identity).","Authorisation code + PKCE flow.","Scopes limit access; tokens expire."],
[{q:"Walk through what happens when you click “Sign in with Google”.",a:`<p>The app redirects you to Google with its client id, requested scopes, redirect URI and a PKCE challenge. You log in and consent; Google redirects back with a short-lived authorisation code; the app's back end exchanges the code (plus the PKCE verifier) for an ID token and access token; the app verifies the ID token's signature and claims, then creates its own session for you.</p>`,f:[]}],
["web.auth","sec.authz"]);

WEB("cors",2,"CORS and the same-origin policy",
`Browsers won't let a script on one website freely read data from another website, unless that other site explicitly says “that's fine”.`,
`<p>The <b>same-origin policy</b> stops scripts on origin A reading responses from origin B (origin = scheme + host + port). <b>CORS</b> lets servers opt in with headers (<code>Access-Control-Allow-Origin</code>, methods, headers, credentials). Non-simple requests trigger a <b>preflight</b> OPTIONS request. CORS is a browser protection; it doesn't secure your API against non-browser clients.</p>`,
["Origin = scheme + host + port.","Server opts in via Access-Control-* headers.","Preflight for non-simple requests.","CORS is not an auth mechanism."],
[{q:"Your front end at app.com gets a CORS error calling api.com. How do you fix it?",a:`<p>Configure api.com to return <code>Access-Control-Allow-Origin: https://app.com</code> (not * if sending credentials), allow the needed methods and headers, handle OPTIONS preflights, and set Allow-Credentials if cookies are used. Alternatively, proxy API calls through the same origin.</p>`,f:[]}],
["sec.csrf","web.auth"]);

WEB("websockets",3,"WebSockets",
`A normal web request is sending a letter and waiting for a reply. A WebSocket is keeping a phone line open so both sides can talk any time.`,
`<p>A WebSocket starts as an HTTP request with an Upgrade header, then becomes a persistent, full-duplex TCP connection carrying messages both ways. Used for chat, live dashboards, multiplayer games and collaborative editing. Scaling: stateful connections, sticky routing or a connection registry, pub/sub between servers, heartbeats, reconnection with backoff. For server-to-client only, SSE is simpler.</p>`,
["Upgrade from HTTP → persistent two-way channel.","Stateful: plan routing and pub/sub.","Heartbeats + reconnect logic."],
[{q:"When would you choose WebSockets over Server-Sent Events?",a:R`<p>When the browser also has something to say all the time, and it has to arrive fast: in a chat, a game, a text that several people write together, or with a voice assistant that you can interrupt.</p>
<p>If only the server has news, such as scores, notifications or the words of an AI's answer, I take SSE. It's a normal HTTP response that stays open. So it works with the servers and logins that I already have, and the browser connects again by itself. With a WebSocket, I have to build the reconnecting myself.</p>
<p>SSE has limits too. It carries only text. And the browser's <code>EventSource</code> can only send a GET, without headers of my own. So many apps that stream an AI's answer send a POST with <code>fetch</code> and read the response bit by bit. Then the reconnecting is my job again.</p>`,f:[]}],
["hld.realtime"]);

WEB("perf",3,"Web performance",
`A fast website is like a well-run shop: the door opens immediately, the most important things are at the front, and nothing makes you wait for things you didn't ask for.`,
`<p>Measure with Lighthouse and real-user monitoring (Core Web Vitals: LCP for loading, INP for responsiveness, CLS for visual stability). Techniques: compress and cache assets (CDN, long-lived hashed files), code-split and lazy-load JS, optimise images (modern formats, responsive sizes, lazy loading), preload critical resources, reduce third-party scripts, server-side rendering for first paint, and HTTP/2/3.</p>`,
["Measure first: Core Web Vitals.","Ship less JavaScript.","Optimise images; use a CDN.","Cache aggressively with hashed filenames."],
[{q:"How would you speed up a slow-loading web page?",a:`<p>Profile with Lighthouse and the network panel, then: reduce and split JS bundles, defer non-critical scripts, compress and resize images, serve static assets from a CDN with long caching, inline critical CSS, preconnect to key origins, and render the initial view server-side.</p>`,f:[]}],
["web.dom","hld.cdn"]);

// ---------- Cloud & DevOps ----------
CL("intro",0,"Cloud computing",
`Instead of buying and running your own computers, you rent them from a giant provider by the minute, and get more instantly when you need them.`,
`<p>Cloud providers (AWS, Azure, Google Cloud) offer on-demand compute, storage, databases, networking and managed services. Models: <b>IaaS</b> (virtual machines), <b>PaaS</b> (managed platforms: app engines, managed databases), <b>SaaS</b> (finished software). Benefits: elasticity, pay-as-you-go, global reach, managed operations. Concerns: cost management, vendor lock-in, shared responsibility for security. Regions and availability zones provide fault isolation.</p>`,
["IaaS, PaaS, SaaS.","Regions and availability zones.","Shared responsibility model.","Watch costs (egress, idle resources)."],
[{q:"What's the difference between IaaS, PaaS and SaaS?",a:`<p>IaaS rents raw infrastructure (VMs, networks) that you manage from the OS up. PaaS provides a managed platform where you deploy code or use managed services without managing servers. SaaS is complete software you use (Gmail, Slack).</p>`,f:[]}],
["cloud.aws","cloud.vm"]);

CL("aws",1,"Core cloud services (AWS as the example)",
`A huge hardware store where every aisle is a ready-made building block: computers, storage, databases, queues, all rented by the hour.`,
`<p>The essential building blocks (with typical equivalents on Azure/GCP): <b>compute</b> EC2 (VMs), Lambda (functions), ECS/EKS (containers); <b>storage</b> S3 (objects), EBS (block); <b>databases</b> RDS/Aurora (SQL), DynamoDB (NoSQL), ElastiCache (Redis); <b>messaging</b> SQS, SNS, Kinesis; <b>networking</b> VPC, subnets, security groups, ALB, Route 53, CloudFront; <b>identity</b> IAM; <b>observability</b> CloudWatch. System design answers map naturally onto these.</p>`,
["Know one cloud's core services well.","IAM least privilege.","Managed services reduce operational burden."],
[{q:"Map a typical web app's architecture onto cloud services.",a:`<p>Route 53 (DNS) → CloudFront (CDN) → ALB (load balancer) → containers on ECS/EKS or EC2 auto-scaling group across zones → ElastiCache (Redis) → RDS/Aurora (with replicas); S3 for files; SQS + workers for background jobs; CloudWatch for metrics and logs; IAM roles for permissions; all inside a VPC with private subnets.</p>`,f:[]}],
["cloud.intro","hld.scaling"]);

CL("vm",1,"Virtual machines vs containers",
`A virtual machine is a whole house built inside a building, with its own plumbing. A container is an apartment that shares the building's plumbing: lighter, quicker to set up.`,
`<p><b>VMs</b> virtualise hardware: each runs a full OS on a hypervisor, with strong isolation, heavier weight and slower boots. <b>Containers</b> virtualise the OS: processes isolated with Linux namespaces and cgroups, sharing the host kernel, so they're lightweight, start in milliseconds and package the app with its dependencies. Containers often run inside VMs in the cloud.</p>`,
["VM = own kernel; container = shared kernel.","Containers: fast, light, portable.","Namespaces (isolation) + cgroups (limits)."],
[{q:"Containers vs virtual machines?",a:R`<p>The difference is the kernel. A virtual machine is a whole computer in software: a hypervisor gives it virtual hardware, and it runs its own operating system with its own kernel. A container is an ordinary process on the host. All containers use the host's kernel. Namespaces limit what each one sees, and cgroups limit what it may use.</p>
<p>The rest follows from that. A VM often takes up gigabytes and needs some seconds, or even minutes, until its system has booted. A container brings only the program and its files, and starts in a fraction of a second. So many more of them fit on one server.</p>
<p>But the wall is thinner: a hole in the shared kernel can let a program out. So for code from strangers, or for another operating system, I take a VM. In between, there are microVMs such as Firecracker. They have their own kernel, and still start in a fraction of a second.</p>`,f:[]}],
["cloud.docker","os.process"]);

CL("docker",1,"Docker",
`Docker packs your app and everything it needs into a sealed box, so it runs the same on your laptop, your colleague's laptop and the server: no more “works on my machine”.`,
`<p>A <b>Dockerfile</b> describes how to build an <b>image</b> (base image, dependencies, code, start command) in cached layers; a <b>container</b> is a running image. Registries store images. Best practices: small base images, multi-stage builds, pin versions, don't run as root, one process per container, configuration via environment variables, no secrets in images. docker compose runs multi-container setups locally.</p>`,
["Image = recipe result; container = running instance.","Layer caching: copy dependency files before code.","Multi-stage builds for small images.","No secrets in images."],
[{q:"Write a Dockerfile for a Python web app and explain the choices.",a:`<pre><code>FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]</code></pre><p>A slim base for size; copying requirements first so dependency layers are cached when only code changes; no pip cache; a non-root user; one process started by CMD.</p>`,f:[]}],
["cloud.vm","cloud.k8s"]);

CL("k8s",2,"Kubernetes",
`Kubernetes is an orchestra conductor for containers: you say “I want 5 copies of this running”, and it keeps them running, replaces broken ones and spreads them across machines.`,
`<p>Declarative container orchestration. Key objects: <b>Pod</b> (one or more containers), <b>Deployment</b> (desired replicas, rolling updates), <b>Service</b> (stable networking and load balancing), <b>Ingress</b> (HTTP routing), <b>ConfigMap/Secret</b>, <b>HorizontalPodAutoscaler</b>, <b>StatefulSet</b> (databases), namespaces. Controllers continuously reconcile actual state to desired state. Managed offerings: EKS, GKE, AKS. Powerful but complex: smaller teams often prefer simpler platforms.</p>`,
["Declarative desired state + reconciliation loops.","Deployment → Pods; Service → stable endpoint.","Liveness/readiness probes.","Complexity is a real cost."],
[{q:"How does Kubernetes do a zero-downtime deployment?",a:`<p>A Deployment's rolling update creates new pods gradually; readiness probes ensure a pod receives traffic only when ready; old pods are terminated gradually (respecting maxUnavailable/maxSurge), with graceful shutdown handling in-flight requests. Failed rollouts can be rolled back.</p>`,f:[["The new version starts, but its pods never become ready. What do the users notice?","Hardly anything: Kubernetes takes away more old pods only when new ones are ready, and by default at least three quarters of them keep serving. But the rollout is stuck, and it doesn't go back by itself. By default, Kubernetes reports after ten minutes that nothing is moving, so let your pipeline watch for that and run <code>kubectl rollout undo</code>."]]}],
["cloud.docker","cloud.gitops"]);

CL("serverless",2,"Serverless",
`Serverless is like paying for taxi rides instead of owning a car: you only pay when your code actually runs, and someone else handles the vehicle.`,
`<p>Functions as a service (AWS Lambda, Cloud Functions, Cloudflare Workers) run code in response to events with automatic scaling to zero and per-invocation billing; also managed serverless databases and queues. Pros: no server management, elastic, cheap for spiky or low traffic. Cons: cold starts, execution time limits, vendor lock-in, harder local testing and debugging, costly at sustained high load.</p>`,
["Event-driven, scales to zero, pay per use.","Cold starts and time limits.","Great for glue code, webhooks, spiky workloads."],
[{q:"When is serverless a poor fit?",a:`<p>For long-running or steady high-throughput workloads (cost), latency-sensitive paths that suffer from cold starts, workloads needing persistent connections or local state, or heavy compute beyond time and memory limits.</p>`,f:[]}],
["cloud.intro"]);

CL("cicd",1,"CI/CD",
`Every time someone changes the code, a robot automatically builds it, tests it and, if everything passes, ships it, so releasing becomes boring and safe.`,
`<p><b>Continuous integration:</b> every push runs build, lint, tests and security scans; merge only when green. <b>Continuous delivery/deployment:</b> automatically release to staging/production with strategies like <b>rolling</b>, <b>blue-green</b> and <b>canary</b>, plus feature flags and fast rollback. Tools: GitHub Actions, GitLab CI, Jenkins, CircleCI, Argo CD. Keep pipelines fast and reliable.</p>`,
["CI: test every change.","CD: automated, small, frequent releases.","Canary + feature flags + rollback.","Fast pipelines keep people using them."],
[{q:"Blue-green vs canary deployments?",a:`<p>Blue-green runs two full environments and switches all traffic at once (instant rollback by switching back). Canary sends a small percentage of traffic to the new version, watches metrics, then gradually increases, limiting the blast radius of bugs.</p>`,f:[]}],
["swe.testing","cloud.gitops"]);

CL("terraform",2,"Infrastructure as code (Terraform)",
`Instead of clicking around a cloud console, you write down your whole setup in files, review it like code, and a tool builds exactly that, the same way every time.`,
`<p>Declarative IaC tools (Terraform/OpenTofu, Pulumi, CloudFormation) describe resources in code; <code>plan</code> shows the diff; <code>apply</code> makes changes; <b>state</b> tracks what exists (stored remotely with locking). Benefits: reproducibility, code review, versioning, environment parity. Practices: modules, remote state, no secrets in code, drift detection.</p>`,
["Declarative desired state.","Always review the plan.","Remote, locked state.","Modules for reuse."],
[{q:"Why use infrastructure as code instead of the cloud console?",a:`<p>Repeatable environments, peer review of changes, version history and rollback, automation in CI, documentation by code, and less configuration drift and human error.</p>`,f:[]}],
["cloud.gitops"]);

CL("gitops",3,"GitOps",
`Git becomes the single remote control for production: change a file in the repository, and the system automatically makes reality match.`,
`<p>GitOps uses Git as the source of truth for declarative infrastructure and app config. An agent (Argo CD, Flux) in the cluster continuously compares the live state with the repository and reconciles differences. Changes happen via pull requests (review, audit trail), and rollback is a git revert.</p>`,
["Git = source of truth.","Pull-based reconciliation (Argo CD, Flux).","PRs for every change; revert to roll back."],
[{q:"What are the benefits of GitOps?",a:`<p>Auditable, reviewable changes; easy rollback; drift detection and self-healing; consistent environments; and less direct access to production clusters.</p>`,f:[]}],
["cloud.k8s","cloud.cicd"]);

CL("observability",2,"Observability: logs, metrics, traces",
`If your system is a patient, metrics are the vital signs, logs are the doctor's notes, and traces are the full journey of one blood cell through the body.`,
`<p><b>Metrics:</b> numeric time series (rates, errors, latency percentiles, saturation), cheap and good for alerting. <b>Logs:</b> structured events with context, for debugging. <b>Traces:</b> follow a request across services (spans), for finding latency and failures in distributed systems. <b>OpenTelemetry</b> standardises collection. Methods: RED (rate, errors, duration) for services, USE (utilisation, saturation, errors) for resources. Alert on symptoms users feel (SLOs), not on every cause.</p>`,
["Metrics alert; logs explain; traces locate.","Structured logs with request ids.","Watch p95/p99 latency, not just averages.","OpenTelemetry as the standard."],
[{q:"Users report the app is slow, but average latency looks fine. What's going on, and how would you investigate?",a:`<p>Averages hide tail latency: some users are hitting slow paths. Look at p95/p99 latency by endpoint, region and customer; use distributed traces for slow requests to find which service or query dominates; correlate with logs and resource saturation (database, GC pauses, a slow dependency).</p>`,f:[]}],
["cloud.sre","lld.logger"]);

CL("sre",3,"Site reliability engineering",
`SRE treats keeping a service up as an engineering problem: decide exactly how reliable it needs to be, measure it, and spend the “allowed failures” wisely on shipping faster.`,
`<p>Key ideas: <b>SLIs</b> (measured indicators like success rate, latency), <b>SLOs</b> (targets like 99.9% over 30 days), <b>error budgets</b> (allowed unreliability; when exhausted, slow releases and fix reliability), reducing <b>toil</b> through automation, on-call practices, <b>incident response</b> (roles, communication, mitigation first), and <b>blameless postmortems</b>. Capacity planning and chaos engineering.</p>`,
["SLI → SLO → error budget.","Mitigate first, investigate later.","Blameless postmortems with action items.","Automate toil."],
[{q:"What is an error budget and how is it used?",a:`<p>If the SLO is 99.9% availability, the error budget is the 0.1% allowed failure (~43 minutes/month). While budget remains, teams ship freely; if it's exhausted, releases slow or freeze and engineering focuses on reliability, balancing velocity and stability with data.</p>`,f:[["For a year, your team has hardly touched its error budget. Is that good news?","Only partly. Perhaps the team is too careful, with one release a month and days of tests before each: then it pays for a safety that nobody has asked for. Or the goal is too low. People have got used to 99.99% by now, and at 99.9% they'd complain, although that's all you have promised. So either release more often, or raise the goal."]]}],
["hld.availability","cloud.observability"]);

// ---------- Security ----------
SEC("intro",1,"Security fundamentals",
`Security is like protecting a house: strong locks (authentication), rules about who can enter which rooms (authorisation), alarms (monitoring), and no spare keys under the doormat (secrets).`,
`<p>The <b>CIA triad</b>: confidentiality, integrity, availability. Principles: <b>least privilege</b>, <b>defence in depth</b>, secure defaults, fail safely, minimise attack surface, never trust input, keep secrets out of code, patch dependencies, and log security events. <b>Threat modelling</b> (e.g. STRIDE) asks what can go wrong for each part of a system.</p>`,
["Confidentiality, integrity, availability.","Least privilege + defence in depth.","Validate all input; encode all output.","Threat-model designs."],
[{q:"An alert says that one of your admins has just logged in from another continent. What do you do in the first ten minutes?",a:R`<p>I ring the admin, on a number that I know. An email is no good, because whoever has the account can perhaps read it too. "Are you travelling? Is that you?" If so, I write it down, and we're done.</p>
<p>If they say no, or nobody picks up, I lock the account and end all its open sessions. A new password alone isn't enough: a thief who is already in often stays in. If I'm wrong, somebody can't work for half an hour. If I wait, it can cost the whole company.</p>
<p>Then I look at what the account has done since that login. New users, new keys, changed rights: that's how a thief makes sure they can come back. I switch these off too.</p>
<p>I delete nothing, because we need the traces later. And I tell the person in charge of such cases at once, not when I'm finished.</p>`,f:[["The login had the right password, and the second factor on the phone was right too. How is that possible?","Perhaps the admin typed the password and the code into a fake page, which passed both on to the real one within seconds. Or a request came up on their phone again and again, until they pressed yes. A passkey stops both: it only works on the real website, and there's no code to give away and no request to wave through."],["It's the fifth false alarm this week. What do you do?","I repair the alarm, or soon nobody will look at it any more. Often the reason is a VPN, which makes a login look as if it came from far away. So I add a second sign, for example a new device, or two places that are too far apart for the time in between."]]}],
["sec.owasp","sec.authz"]);

SEC("owasp",2,"OWASP Top 10",
`OWASP's top 10 is the list of the most common ways web apps get broken into, like a burglar's favourite tricks, so you can check your locks against each.`,
`<p>The list of 2025: <b>broken access control</b> (users reach other people's data: the #1 risk, and <b>SSRF</b> is now part of it), security misconfiguration, software supply chain failures (outdated or manipulated packages), <b>cryptographic failures</b>, <b>injection</b> (SQL, commands, LDAP), insecure design, authentication failures, software or data integrity failures, too little logging and alerting, and badly handled errors. There's also an OWASP Top 10 for LLM applications.</p>`,
["Broken access control is #1: check authorisation server-side.","Injection: parameterise.","Patch dependencies.","Log and monitor security events."],
[{q:"What is an IDOR vulnerability and how do you prevent it?",a:`<p>Insecure direct object reference: changing an id in a URL (/orders/124 → /orders/125) exposes another user's data because the server doesn't check ownership. Prevent it by checking on every request that the authenticated user is authorised for that specific object, and using non-guessable ids as defence in depth.</p>`,f:[]}],
["sec.sqli","sec.xss","sec.authz"]);

SEC("sqli",2,"SQL injection",
`If a form asks for your name and you type a sentence that the database mistakes for a command (“…and delete everything”), the database might obey.`,
`<p>Injection happens when untrusted input is concatenated into a query, so it's interpreted as code: <code>"SELECT * FROM users WHERE name = '" + name + "'"</code> with <code>' OR '1'='1</code>. Prevent with <b>parameterised queries</b> (placeholders), ORMs used correctly, input validation, and least-privilege database accounts. The same idea applies to OS commands, LDAP and template injection.</p>`,
["Never build queries with string concatenation.","Parameterised queries everywhere.","Least-privilege DB users."],
[{q:"Show how SQL injection works and how to prevent it in Python.",a:R`<p>It works when a program glues what somebody typed into the SQL text. Then the input can change the command:</p><pre><code>name = "' OR '1'='1"

# unsafe
cur.execute("SELECT * FROM users"
  " WHERE name = '" + name + "'")

# safe
cur.execute("SELECT * FROM users"
  " WHERE name = ?", (name,))</code></pre><p>In the unsafe version, the database reads <code>WHERE name = '' OR '1'='1'</code>. That's true for every row, so it returns all users.</p><p>The cure is the placeholder, here the <code>?</code>. The value never becomes part of the command: most databases even receive it separately. So the safe version looks for a user with this strange name, and finds nobody.</p><p>Two more layers help, but they don't replace the placeholder. The database user of the program gets only the rights it needs. And I check whether the input makes sense, for example whether a year is a number.</p>`,f:[]}],
["sec.owasp","db.sql"],{code:R`import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE users(name TEXT, secret TEXT); INSERT INTO users VALUES ('ann','a1'),('bob','b2');")
evil = "x' OR '1'='1"
print("unsafe:", db.execute(f"SELECT * FROM users WHERE name = '{evil}'").fetchall())
print("safe:  ", db.execute("SELECT * FROM users WHERE name = ?", (evil,)).fetchall())`});

SEC("xss",2,"Cross-site scripting (XSS)",
`An attacker sneaks a script into a comment on a website. Everyone who views the comment runs the attacker's script in their browser, as if the website itself sent it.`,
`<p>XSS injects script into pages viewed by other users. <b>Stored</b> (saved in the database), <b>reflected</b> (in a URL parameter), <b>DOM-based</b> (client-side JS writes untrusted data into the DOM). Impact: stealing sessions, acting as the user. Prevent with context-aware <b>output encoding</b> (frameworks escape by default; avoid innerHTML and dangerouslySetInnerHTML with untrusted data), sanitising HTML when needed, <b>Content Security Policy</b>, and HttpOnly cookies.</p>`,
["Escape output by context.","Avoid innerHTML with untrusted data.","CSP as defence in depth.","HttpOnly cookies limit damage."],
[{q:"How do you prevent XSS?",a:`<p>Treat all user data as untrusted: encode it for the context where it's placed (HTML, attribute, JS, URL), use frameworks' auto-escaping, sanitise any allowed HTML with a vetted library, set a strict Content-Security-Policy, and mark session cookies HttpOnly.</p>`,f:[]}],
["sec.csrf","sec.owasp"]);

SEC("csrf",3,"CSRF",
`While you're logged into your bank, a sneaky website makes your browser quietly send a “transfer money” request to the bank, and the browser helpfully attaches your login cookie.`,
`<p>Cross-site request forgery tricks a logged-in user's browser into sending a state-changing request to a site that trusts its cookies. Defences: <b>SameSite</b> cookies (Lax/Strict), anti-CSRF tokens in forms, checking Origin/Referer headers, requiring re-authentication for sensitive actions, and never changing state with GET.</p>`,
["Exploits automatically attached cookies.","SameSite cookies + CSRF tokens.","No state changes on GET."],
[{q:"Why are APIs using bearer tokens in headers less vulnerable to CSRF?",a:`<p>Browsers automatically attach cookies to cross-site requests but not custom Authorization headers, so a malicious site can't make the browser send the token.</p>`,f:[]}],
["sec.xss","web.cors"]);

SEC("authz",2,"Authentication vs authorisation",
`Authentication is the bouncer checking your ID. Authorisation is the list saying which rooms you're allowed into once inside.`,
`<p><b>Authentication (authN):</b> who are you? Passwords, MFA, passkeys, SSO (SAML, OIDC). <b>Authorisation (authZ):</b> what may you do? Models: <b>RBAC</b> (roles), <b>ABAC</b> (attributes and policies), <b>ReBAC</b> (relationships, as in Google Zanzibar, for sharing). Enforce authorisation on the server for every request, centralise policy, and log decisions.</p>`,
["AuthN = identity; AuthZ = permissions.","RBAC vs ABAC vs ReBAC.","Check on the server, every request."],
[{q:"Design authorisation for a document-sharing app (owner, editor, viewer, shared with groups).",a:`<p>Relationship-based access control: store tuples like (doc:42, editor, user:7) and (doc:42, viewer, group:eng) with group membership tuples; a permission check walks the relationships (owner implies editor implies viewer). Centralise checks in an authorisation service, cache results, and audit changes.</p>`,f:[]}],
["web.auth","web.oauth"]);

SEC("passwords",2,"Storing passwords",
`Never keep the actual passwords. Keep a fingerprint made by a deliberately slow machine, with a pinch of random salt, so even a stolen list is nearly useless.`,
`<p>Store passwords with a slow, salted <b>password hashing</b> algorithm: <b>Argon2id</b> (preferred), bcrypt or scrypt. Never plain text, never reversible encryption, never fast hashes (MD5, SHA-256) alone. A unique <b>salt</b> per password defeats rainbow tables; work factors slow brute force. Add rate limiting, breach checks, MFA, and consider passkeys.</p>`,
["Argon2id / bcrypt with per-user salt.","Fast hashes are for integrity, not passwords.","Rate-limit logins; offer MFA and passkeys."],
[{q:"Why not just hash passwords with SHA-256?",a:`<p>SHA-256 is designed to be fast: attackers can test billions of guesses per second on GPUs. Password hashes like Argon2 and bcrypt are deliberately slow, and each user gets a salt of their own. Argon2 also needs a lot of memory for every guess. That makes large-scale cracking impractical.</p>`,f:[]}],
["sec.hashing","web.auth"]);

SEC("hashing",2,"Hashing, encryption and signatures",
`Hashing is a blender: easy to make a smoothie, impossible to get the fruit back, but the same fruit always gives the same smoothie. Encryption is a locked box with a key. A signature is a wax seal only you can make.`,
`<p><b>Cryptographic hashes</b> (SHA-256, BLAKE3): fixed-size fingerprints; one-way and collision-resistant. Used for integrity, deduplication and content addressing. <b>HMAC</b>: a hash with a secret key for message authentication (webhooks, APIs). <b>Symmetric encryption</b> (AES-GCM): same key to encrypt and decrypt. <b>Asymmetric</b> (RSA, elliptic curves): public/private keys. <b>Digital signatures</b>: sign with the private key, verify with the public key (authenticity and integrity).</p>`,
["Hash ≠ encryption (one-way vs reversible).","HMAC to verify webhooks.","Sign with private, verify with public.","Never roll your own crypto."],
[{q:"How would you verify that a webhook really came from Stripe?",a:`<p>Stripe signs the payload with an HMAC using a shared secret and sends the signature in a header (with a timestamp). Recompute the HMAC over the raw body with your secret, compare in constant time, and reject old timestamps to prevent replays.</p>`,f:[]}],
["sec.publickey","sec.passwords"],{code:R`import hashlib, hmac
print(hashlib.sha256(b"hello").hexdigest()[:16], hashlib.sha256(b"hellO").hexdigest()[:16])
secret, body = b"whsec_123", b'{"amount": 500}'
sig = hmac.new(secret, body, hashlib.sha256).hexdigest()
print("valid:", hmac.compare_digest(sig, hmac.new(secret, body, hashlib.sha256).hexdigest()))`});

SEC("publickey",3,"Public-key cryptography",
`Everyone can have a copy of your open padlock (public key) to lock messages for you, but only you have the key (private key) that opens it.`,
`<p>Asymmetric crypto uses mathematically linked key pairs. Uses: <b>key exchange</b> (Diffie-Hellman, ECDH: agree on a shared secret over an open channel), <b>encryption</b> to a public key, and <b>signatures</b>. Built on hard problems (factoring for RSA; discrete logs on elliptic curves), which large quantum computers could break, hence <b>post-quantum</b> algorithms (ML-KEM, ML-DSA) being rolled out. <b>PKI</b>: certificate authorities sign certificates binding public keys to identities.</p>`,
["Public encrypts/verifies; private decrypts/signs.","Diffie-Hellman for key agreement.","Certificates bind keys to identities.","Post-quantum migration is under way."],
[{q:"How can two parties agree on a secret key over a public channel?",a:`<p>Diffie-Hellman: each picks a private value and sends a public value derived from it; each combines their private value with the other's public value to compute the same shared secret, which an eavesdropper can't feasibly compute. Authentication (certificates/signatures) prevents man-in-the-middle attacks.</p>`,f:[]}],
["net.tls","sec.hashing"]);

SEC("ddos",3,"DDoS and abuse protection",
`Thousands of fake customers crowd a shop's door so real customers can't get in.`,
`<p>Distributed denial-of-service floods a service from many sources: volumetric (bandwidth), protocol (SYN floods), or application-layer (expensive HTTP requests). Defences: CDNs/anycast networks that absorb traffic (Cloudflare, AWS Shield), rate limiting, WAF rules, bot detection, caching, autoscaling with limits, and making expensive endpoints cheap or authenticated.</p>`,
["Absorb at the edge (CDN/anycast).","Rate limit + WAF + bot detection.","Protect expensive endpoints."],
[{q:"How would you protect a login endpoint from abuse?",a:`<p>Rate limit per IP and per account with exponential backoff, add CAPTCHA after failures, detect credential stuffing (breached-password checks, anomaly detection), use MFA, and put the endpoint behind a WAF/CDN.</p>`,f:[]}],
["hld.ratelimit","sec.firewall"]);

SEC("firewall",2,"Firewalls, VPNs and network security",
`A firewall is a gatekeeper deciding which traffic may come in or go out. A VPN is a private tunnel through the public internet.`,
`<p>Firewalls filter traffic by rules (IP, port, protocol, state); cloud security groups and network ACLs do the same. Segment networks (public vs private subnets, bastion hosts). VPNs encrypt traffic between networks or for remote users; WireGuard is modern and simple. Web application firewalls inspect HTTP for attacks. Modern practice moves towards identity-based zero-trust access.</p>`,
["Default deny; open only what's needed.","Private subnets for databases.","VPN vs zero-trust access."],
[{q:"Why should a database never be directly reachable from the internet?",a:`<p>It massively increases the attack surface (brute force, exploits for unpatched vulnerabilities, data exfiltration). Place databases in private subnets, allow access only from application servers' security groups, and use bastions or SSO-based access for admins.</p>`,f:[]}],
["sec.zerotrust","net.nat"]);

SEC("zerotrust",3,"Zero trust",
`Old security was a castle with a moat: once inside, you were trusted. Zero trust checks your badge at every single door, every time.`,
`<p>Never trust based on network location; verify every request with strong identity (users and services), device posture and context, with least-privilege, short-lived access. Practices: SSO + MFA, mTLS between services (service mesh), per-request authorisation, micro-segmentation, continuous monitoring. Examples: Google BeyondCorp, identity-aware proxies.</p>`,
["Verify explicitly, every request.","Least privilege, short-lived credentials.","Assume breach: segment and monitor."],
[{q:"What does zero trust change compared with a VPN-based approach?",a:`<p>A VPN grants broad network access once connected. Zero trust grants access per application per request, based on verified user and device identity and policy, limiting lateral movement if an account or device is compromised.</p>`,f:[]}],
["sec.firewall","sec.authz"]);

SEC("supply",3,"Software supply chain security",
`Your app is built from hundreds of other people's packages. If one ingredient is poisoned, so is your dish, as in the xz backdoor that nearly reached millions of Linux servers.`,
`<p>Risks: compromised or malicious packages (typosquatting, maintainer takeover), vulnerable dependencies, tampered build pipelines, leaked secrets. Defences: lockfiles and pinned versions, dependency scanning (Dependabot, pip-audit), minimal dependencies, SBOMs, signed artifacts (Sigstore), SLSA build provenance, protected CI secrets, code review for dependency updates.</p>`,
["Pin and lock dependencies.","Scan for known vulnerabilities.","Sign builds; record provenance.","Fewer dependencies = smaller attack surface."],
[{q:"How do you reduce the risk from third-party packages?",a:`<p>Prefer well-maintained, widely used packages; pin versions with lockfiles and hashes; scan continuously for vulnerabilities; review updates; restrict install scripts; generate SBOMs; and limit CI secrets exposure.</p>`,f:[]}],
["swe.semver","sec.owasp"]);

// ---------- Data engineering & analytics ----------
DATA("intro",0,"Data careers and the data stack",
`Data teams turn raw clicks, sales and logs into trustworthy numbers and models that help people decide what to do.`,
`<p>Roles: <b>data analyst</b> (SQL, dashboards, questions → answers), <b>data engineer</b> (pipelines, warehouses, data quality), <b>analytics engineer</b> (modelled datasets with dbt), <b>data scientist</b> (statistics, experiments, models), <b>ML engineer</b> (production ML). The modern stack: sources → ingestion (Fivetran, Kafka) → storage (warehouse or lakehouse: Snowflake, BigQuery, Databricks) → transformation (dbt, Spark) → BI (Looker, Power BI) and ML, plus orchestration (Airflow, Dagster) and quality/observability.</p>`,
["SQL is the universal data skill.","Ingest → store → transform → serve.","Data quality and definitions matter most."],
[{q:"What does a data engineer do, compared with a data scientist?",a:`<p>Data engineers build and run reliable pipelines and storage so data is available, correct and timely; data scientists analyse that data, run experiments and build models to answer questions and make predictions.</p>`,f:[]}],
["data.warehouse","db.sql"]);

DATA("pandas",1,"pandas for data analysis",
`pandas is a spreadsheet you control with Python code: load a table, filter rows, group, summarise and plot, all reproducibly.`,
`<p>Core: <code>DataFrame</code> and <code>Series</code>; reading data (<code>read_csv</code>, <code>read_parquet</code>); selecting (<code>df[cols]</code>, <code>.loc</code>, <code>.iloc</code>, boolean masks); cleaning (missing values, types, duplicates); <code>groupby().agg()</code>; <code>merge</code> (joins); pivot tables; time series. Vectorise instead of looping. For large data, consider Polars or DuckDB.</p>`,
["Vectorise; avoid row loops.","groupby + agg = SQL GROUP BY.","merge = SQL JOIN.","Polars/DuckDB for bigger data."],
[{q:"How would you find the top 3 products by revenue per category in pandas?",a:`<p><code>df.assign(rev=df.price * df.qty).groupby(["category", "product"], as_index=False).rev.sum().sort_values("rev", ascending=False).groupby("category").head(3)</code>.</p>`,f:[]}],
["db.groupby"]);

DATA("stats",2,"Statistics for analysts",
`Statistics helps you tell a real pattern from a lucky coincidence.`,
`<p>Descriptive statistics (mean vs median, variance, percentiles), distributions, sampling and the central limit theorem, confidence intervals, hypothesis testing (null hypothesis, p-values, type I/II errors, power), correlation vs causation, regression basics, and pitfalls: Simpson's paradox, survivorship bias, multiple comparisons, selection bias.</p>`,
["Median is robust to outliers.","p-value is not P(hypothesis is true).","Correlation ≠ causation.","Beware Simpson's paradox."],
[{q:"What does a p-value of 0.03 mean?",a:`<p>If there were truly no effect, results at least this extreme would occur about 3% of the time. It's not the probability that the null hypothesis is true, and it says nothing about effect size.</p>`,f:[]}],
["ml.probability","data.abtest"]);

DATA("abtest",2,"A/B testing",
`Show half your users the old button and half a new one, then measure which group buys more, fairly, without fooling yourself.`,
`<p>Randomise users into control and treatment, pick a primary metric and guardrail metrics, compute the sample size from the minimum detectable effect and power before starting, run for full business cycles, and avoid peeking (or use sequential methods). Watch for novelty effects, sample ratio mismatch, interference between users, and multiple testing.</p>`,
["Define the metric and sample size up front.","Randomise by user.","Don't stop early on a good-looking result.","Check sample ratio mismatch."],
[{q:"How would you test whether a new checkout flow increases conversion?",a:`<p>Randomise users 50/50; primary metric: conversion rate; guardrails: revenue per user, errors, latency. Compute the sample size for the smallest uplift worth detecting at 80% power and α = 0.05; run at least a full week; check randomisation balance; analyse with a two-proportion test or a confidence interval; segment only with pre-registered hypotheses.</p>`,f:[["What is peeking and why is it a problem?","Repeatedly checking significance and stopping when p < 0.05 inflates false positives far above 5%."]]}],
["data.stats","ml.metrics"]);

DATA("etl",2,"ETL vs ELT and data pipelines",
`Like a kitchen: get ingredients (extract), prepare them (transform), and plate them (load). Modern kitchens often plate first and prepare inside the restaurant (ELT).`,
`<p><b>ETL:</b> transform before loading into the warehouse. <b>ELT:</b> load raw data into a scalable warehouse, then transform with SQL (dbt), now the common pattern. Pipeline qualities: idempotent (re-runnable), incremental, tested (schema and data quality checks), observable, with documented lineage. Batch vs streaming; change data capture (CDC) from databases.</p>`,
["ELT with dbt is the modern default.","Idempotent, incremental pipelines.","Data quality tests and lineage."],
[{q:"How do you make a data pipeline reliable?",a:`<p>Make tasks idempotent (overwrite partitions instead of appending duplicates), process incrementally, validate schemas and data quality at each stage, add retries and alerting, track lineage, and backfill safely.</p>`,f:[]}],
["data.airflow","data.warehouse"]);

DATA("warehouse",2,"Data warehouses, lakes and lakehouses",
`A warehouse is a tidy library of cleaned, organised data. A lake is a huge storage room of raw files. A lakehouse tries to give you library-quality organisation on top of the cheap storage room.`,
`<p><b>Warehouses</b> (Snowflake, BigQuery, Redshift): columnar, SQL, optimised for analytics (OLAP). <b>Data lakes:</b> cheap object storage with raw files (Parquet, JSON). <b>Lakehouses</b> (Databricks, Iceberg, Delta Lake): table formats adding transactions, schemas and time travel on lake storage. OLTP (transactional databases) vs OLAP (analytics) workloads differ fundamentally.</p>`,
["OLTP vs OLAP.","Columnar storage for analytics.","Lakehouse table formats: Iceberg, Delta."],
[{q:"Why not run analytics queries directly on the production database?",a:`<p>Heavy analytical scans compete with transactional traffic and can slow the product; row-oriented OLTP stores are inefficient for aggregating a few columns over billions of rows; and analytics needs history and data joined from many sources. Replicate into a columnar warehouse instead.</p>`,f:[]}],
["data.star","data.parquet"]);

DATA("star",3,"Dimensional modelling: star schemas",
`At the centre, a big table of events (sales). Around it, small lookup tables describing who, what, where and when. It looks like a star.`,
`<p><b>Fact tables</b> hold measurable events at a defined grain (one row per order line) with foreign keys to <b>dimension tables</b> (customer, product, date, store) holding descriptive attributes. Star schemas make analytics queries simple and fast. Slowly changing dimensions (SCD type 2) keep history of attribute changes.</p>`,
["Define the grain first.","Facts = numbers; dimensions = context.","SCD type 2 for history."],
[{q:"Design a star schema for an online store's sales analytics.",a:`<p>fact_order_line(order_id, date_key, customer_key, product_key, channel_key, quantity, revenue, discount) at order-line grain; dim_date, dim_customer (SCD2 for address/segment), dim_product (category, brand), dim_channel.</p>`,f:[]}],
["data.warehouse","db.normalization"]);

DATA("parquet",3,"Columnar formats: Parquet",
`Instead of storing a table row by row, store each column together. To add up “price” you only read the price column, which compresses beautifully too.`,
`<p>Parquet stores data by column with compression and encoding (dictionary, run-length), plus statistics per row group that let engines skip data (predicate pushdown). Analytics reads only needed columns, making it much faster and cheaper. Partition files (by date) for pruning. ORC is similar; Arrow is the in-memory columnar format.</p>`,
["Columnar = read only needed columns.","Compression + skipping via statistics.","Partition by common filters."],
[{q:"Why is Parquet faster than CSV for analytics?",a:`<p>Engines read only the required columns, data is compressed and typed (no parsing), and row-group statistics allow skipping irrelevant chunks, so far less I/O and CPU per query.</p>`,f:[]}],
["data.warehouse"]);

DATA("spark",3,"Apache Spark",
`Spark splits a huge dataset across many computers, does the work on each piece in parallel, and combines the results.`,
`<p>Distributed processing with DataFrames/SQL APIs (PySpark), lazy evaluation building a DAG optimised by Catalyst, executed across a cluster. Concepts: partitions, transformations vs actions, shuffles (expensive), broadcast joins, caching, skew handling. Use when data truly exceeds one machine; otherwise DuckDB/Polars may be simpler and faster.</p>`,
["Lazy DAG, optimised before running.","Shuffles are the main cost.","Broadcast small tables in joins.","Don't use Spark for small data."],
[{q:"A Spark job is slow because of one huge task. What's likely happening?",a:`<p>Data skew: a few keys hold most of the data, so one partition does most of the work after a shuffle. Fixes: salt hot keys, broadcast the smaller side of a join, enable adaptive query execution's skew handling, or pre-aggregate.</p>`,f:[]}],
["dist.mapreduce","data.etl"]);

DATA("streaming",3,"Stream processing",
`Instead of counting the day's visitors at midnight, keep a live counter that updates as each visitor walks in.`,
`<p>Process events continuously as they arrive (Kafka + Flink, Spark Structured Streaming, Kafka Streams). Concepts: event time vs processing time, <b>windows</b> (tumbling, sliding, session), watermarks for late data, state management, exactly-once processing via checkpoints and transactional sinks. Uses: real-time dashboards, fraud detection, alerting, feature computation.</p>`,
["Event time vs processing time.","Windows + watermarks for late events.","Checkpointed state for recovery."],
[{q:"How do you count events per minute when some events arrive late?",a:`<p>Use event-time tumbling windows with a watermark (e.g. allow 2 minutes of lateness): windows close only when the watermark passes, late events within the bound update results, and very late events go to a side output.</p>`,f:[]}],
["hld.kafka","data.etl"]);

DATA("airflow",3,"Orchestration: Airflow",
`Airflow is the project manager for data jobs: it knows which job must finish before the next starts, runs them on schedule, and retries the ones that fail.`,
`<p>Workflows are DAGs of tasks defined in Python, scheduled and monitored, with retries, dependencies, backfills and alerting. Keep tasks idempotent and small, pass references (not big data) between tasks, and use sensors carefully. Alternatives: Dagster (asset-centric), Prefect, cloud-native schedulers.</p>`,
["DAG of idempotent tasks.","Schedules, retries, backfills.","Orchestrate; don't process data in the scheduler."],
[{q:"What makes an Airflow task safe to retry or backfill?",a:`<p>Idempotency: running it twice for the same logical date produces the same result, e.g. overwriting a date partition rather than appending, and deterministic inputs based on the run's data interval rather than “now”.</p>`,f:[]}],
["data.etl"]);

// ---------- Software engineering practice ----------
SWE("cli",0,"The command line",
`The command line is talking to the computer by typing short instructions instead of clicking: faster, repeatable and scriptable.`,
`<p>Learn: navigating directories, files, pipes and redirection, environment variables and PATH, running programs and scripts, permissions, process control, SSH, package managers, and a few power tools (grep/ripgrep, find/fd, jq, curl). Python devs: virtual environments (<code>python -m venv</code>, uv), pip, and running modules.</p>`,
["Pipes and redirection.","PATH and environment variables.","Virtual environments for Python projects."],
[{q:"You want to sort a file and type <code>sort names.txt &gt; names.txt</code>. What's in the file afterwards?",a:R`<p>Nothing. The file is empty, and the names are gone. The <code>&gt;</code> isn't part of <code>sort</code>: the shell takes care of it, and it opens and empties the output file <b>before</b> it starts the program. So <code>sort</code> reads an empty file, sorts nothing, and reports no error. It's the same with every other program: some complain, but by then the file is already empty.</p>
<p>The safe way goes through a second file: <code>sort names.txt &gt; sorted.txt &amp;&amp; mv sorted.txt names.txt</code>. The <code>&amp;&amp;</code> matters: the old file is only replaced if <code>sort</code> worked. If the disk is full, I still have my names.</p>
<p>For exactly this case, <code>sort</code> has an option of its own. <code>sort -o names.txt names.txt</code> reads everything before it opens the file for writing.</p>`,f:[["<code>sort names.txt | tee names.txt</code> worked when you tried it. Is it safe?","No, that was luck. The shell starts both programs at the same time, and <code>tee</code> empties the file as soon as it opens it. If it does that before <code>sort</code> has read the file, the names are gone. In a script that runs every night, that happens sooner or later."],["How can you protect yourself from this?","In bash, after <code>set -o noclobber</code>, <code>&gt;</code> refuses to overwrite a file that already exists. If I really want it, I write <code>&gt;|</code>. And before a command changes a file that matters, I look at its output on the screen first."]]}],
["os.linux","swe.git"]);

SWE("git",0,"Git basics",
`Git is a time machine and collaboration tool for code: save snapshots, go back, try ideas on side branches, and merge work from many people.`,
`<p>Core workflow: <code>git clone</code>, <code>status</code>, <code>add</code>, <code>commit</code>, <code>push</code>, <code>pull</code>; <b>branches</b> for features; <b>pull requests</b> for review; merge conflicts resolved by editing and committing. Concepts: the working tree, staging area and repository; commits as snapshots with parents; remotes. Write clear commit messages explaining why.</p>`,
["Small, focused commits with good messages.","Branch per feature; PR for review.","Pull often; resolve conflicts carefully."],
[{q:"How do you resolve a merge conflict?",a:`<p>Git marks conflicting sections in files; open them, decide the correct combined content (talking to the other author if needed), remove the markers, run the tests, then add and commit (or continue the rebase).</p>`,f:[]}],
["swe.gitadv"]);

SWE("gitadv",2,"Git in depth: rebase, merge, bisect",
`Merging joins two storylines with a knot; rebasing rewrites your storyline as if you'd started after the latest chapter.`,
`<p><b>Merge</b> preserves history with a merge commit; <b>rebase</b> replays your commits on top of another branch for a linear history (never rebase shared branches others have pulled). Interactive rebase cleans commits before review. <b>git bisect</b> binary-searches history to find the commit that introduced a bug. Also: cherry-pick, reflog (recover “lost” work), stash, tags, and fast-forward merges.</p>`,
["Don't rewrite shared history.","bisect = binary search for bugs.","reflog recovers mistakes."],
[{q:"A bug appeared sometime in the last 200 commits. How do you find the culprit quickly?",a:`<p><code>git bisect start</code>, mark a known bad and a known good commit, then test the midpoints Git checks out (or automate with <code>git bisect run ./test.sh</code>); it finds the first bad commit in about log₂(200) ≈ 8 steps.</p>`,f:[]}],
["swe.git","dsa.bsearch"]);

SWE("clean",1,"Clean code",
`Code is read far more often than it's written. Clean code reads like a clear story, so the next person (often future you) understands it immediately.`,
`<p>Meaningful names; small functions that do one thing; avoid deep nesting (early returns); no magic numbers; DRY but not prematurely abstract; clear error handling; comments explaining why, not what; consistent formatting (black/ruff); tests as documentation. In interviews, clean code with good names is noticed.</p>`,
["Names reveal intent.","Small functions, early returns.","Comment the why.","Use a formatter and linter."],
[{q:"What makes code readable to you?",a:`<p>Descriptive names, short functions with single responsibilities, shallow nesting, consistent style, explicit error handling, small modules with clear interfaces, and tests showing how it's meant to be used.</p>`,f:[]}],
["lld.solid","swe.review"]);

SWE("testing",1,"Software testing",
`Tests are automatic checklists that check, every time you change your code, whether it still does what it should.`,
`<p>The test pyramid: many fast <b>unit tests</b>, fewer <b>integration tests</b> (components together, real databases), few <b>end-to-end tests</b> (the whole system through the UI). Good tests are fast, deterministic, independent and check behaviour, not implementation details. Use fakes or mocks at boundaries; test edge cases and failure paths; measure coverage as a guide, not a goal. In Python: pytest, fixtures, parametrisation, hypothesis (property-based).</p>`,
["Pyramid: many unit, fewer integration, few E2E.","Deterministic, independent tests.","Test behaviour and edge cases.","Mock only at boundaries."],
[{q:"How would you test a function that calls an external payment API?",a:`<p>Inject the API client so unit tests can pass a fake returning success, failure and timeout responses; test retries and idempotency logic; write a few integration tests against the provider's sandbox; and contract-test the request format.</p>`,f:[]}],
["pydeep.pytest","swe.tdd","method.testing"]);

SWE("tdd",2,"Test-driven development",
`Write the exam question before studying: first a failing test describing what you want, then just enough code to pass it, then tidy up.`,
`<p>Red → green → refactor: write a failing test, make it pass with the simplest code, then refactor with tests as a safety net. Benefits: testable design, confidence to refactor, living documentation. Works best for logic-heavy code with clear behaviour. In coding interviews, a lightweight version (write examples first, then check against them) shows discipline.</p>`,
["Red, green, refactor.","Small steps.","Tests drive the interface design."],
[{q:"What are the benefits and drawbacks of TDD?",a:`<p>Benefits: better-designed, testable code, regression safety, and clear requirements. Drawbacks: slower initially, hard for exploratory or UI-heavy work, and tests can couple to implementation if written poorly.</p>`,f:[]}],
["swe.testing"]);

SWE("debug",1,"Debugging systematically",
`Debugging is detective work: gather clues, form a theory, test it, and narrow down until there's only one suspect left.`,
`<p>Process: <b>reproduce</b> reliably; read the full error and stack trace; <b>isolate</b> (smallest failing input, binary search through code or history); form a hypothesis and test it (prints/logging, a debugger with breakpoints such as pdb or IDE debuggers, assertions); fix the root cause, not the symptom; add a regression test. Rubber-duck explaining helps. Check assumptions: inputs, environment, versions, recent changes.</p>`,
["Reproduce first.","Binary-search the problem space.","Change one thing at a time.","Add a regression test."],
[{q:"Walk me through how you debug a failing feature you didn't write.",a:`<p>Reproduce it and read the error and logs; find the entry point and trace the data flow; check recent changes (git log, bisect); narrow down with logging or a debugger and a minimal failing case; form and test hypotheses one at a time; fix the root cause; add a test; and explain the cause in the PR.</p>`,f:[]}],
["swe.gitadv","py.errors"]);

SWE("regex",2,"Regular expressions",
`A regex is a tiny pattern language for searching text: “find every word that looks like an email address”.`,
`<p>Basics: literals, character classes (<code>[a-z]</code>, <code>\\d</code>, <code>\\w</code>, <code>\\s</code>), quantifiers (<code>*, +, ?, {m,n}</code>), anchors (<code>^, $, \\b</code>), groups and alternation, greedy vs lazy (<code>.*?</code>), named groups. In Python: <code>re.search</code>, <code>findall</code>, <code>sub</code>, compiled patterns, raw strings. Don't parse HTML or complex grammars with regex.</p>`,
["Use raw strings in Python.","Greedy vs lazy quantifiers.","Test patterns on examples (regex101)."],
[{q:"Extract all hashtags from a tweet in Python.",a:`<p><code>re.findall(r"#(\\w+)", text)</code> returns the tag words; add <code>\\b</code> or lookarounds to refine edge cases.</p>`,f:[]}],
["py.strings"],{code:R`import re
text = "Learning #python and #DSA today! #100DaysOfCode"
print(re.findall(r"#(\w+)", text))
print(re.sub(r"\d+", "N", "call 555-1234 at 9"))`});

SWE("review",2,"Code review",
`Code review is a second pair of eyes before anything ships: catching bugs, sharing knowledge and keeping the codebase consistent.`,
`<p>As an author: small PRs, a clear description (what, why, how tested), self-review first. As a reviewer: check correctness, design, readability, tests, security and performance; be kind and specific; distinguish blocking issues from nits; ask questions instead of making demands. Automate style with linters so humans focus on substance.</p>`,
["Small PRs get better reviews.","Explain why; describe testing.","Kind, specific, prioritised feedback."],
[{q:"What do you look for when reviewing code?",a:`<p>Whether it solves the right problem correctly (edge cases, error handling, concurrency), whether the design fits the codebase, readability and naming, adequate tests, security issues (input validation, secrets, authorisation), performance pitfalls, and documentation, while keeping feedback constructive.</p>`,f:[]}],
["swe.clean"]);

SWE("designdoc",3,"Design docs",
`Before building a bridge, engineers write down the plan and let others poke holes in it. A design doc does that for software.`,
`<p>Typical sections: context and problem, goals and non-goals, proposed design (diagrams, APIs, data model), alternatives considered and why rejected, risks and trade-offs, rollout and migration plan, monitoring, security and privacy, open questions. Writing clarifies thinking and builds alignment; it's also excellent preparation for system design interviews and behavioural stories.</p>`,
["Goals and non-goals.","Alternatives considered.","Rollout + monitoring plan.","Write to align people, not to impress."],
[{q:"Why write a design doc instead of just starting to code?",a:`<p>It surfaces problems and disagreements early, when they're cheap to fix, aligns stakeholders, documents decisions and trade-offs for the future, and helps plan rollout and risk.</p>`,f:[]}],
["hld.intro","behav.project"]);

SWE("agile",1,"Agile and Scrum",
`Instead of planning a whole year and hoping, teams build in short cycles, show working results, learn, and adjust.`,
`<p>Agile values working software, collaboration and responding to change. <b>Scrum:</b> sprints (1–4 weeks), backlog, sprint planning, daily stand-ups, reviews, retrospectives; roles: product owner, scrum master, team. <b>Kanban:</b> continuous flow with WIP limits. Concepts: user stories, estimation, velocity, definition of done.</p>`,
["Short iterations with feedback.","Retrospectives drive improvement.","Kanban limits work in progress."],
[{q:"How does your team plan and track work?",a:`<p>Answer concretely: e.g. two-week sprints, a prioritised backlog groomed with the product manager, stories broken into small tasks, daily stand-ups to unblock, demos at sprint end, and retrospectives with action items, and how you personally estimate and flag risks early.</p>`,f:[]}],
["behav.project"]);

SWE("semver",2,"Versioning and dependency management",
`A version number like 2.4.1 is a promise: the first number changes when things break, the second when new features arrive, the third for fixes.`,
`<p><b>Semantic versioning:</b> MAJOR.MINOR.PATCH. Pin dependencies with lockfiles for reproducible builds (uv.lock, poetry.lock, pip-tools); use version ranges carefully in libraries; update regularly with automation (Dependabot/Renovate) and tests; avoid dependency hell by minimising dependencies; and deprecate before removing APIs.</p>`,
["MAJOR breaks; MINOR adds; PATCH fixes.","Lockfiles for apps.","Automate updates with tests."],
[{q:"What does a version bump from 1.4.2 to 2.0.0 tell you?",a:`<p>A major version change: breaking API changes, so upgrading may require code changes; read the changelog and migration guide before upgrading.</p>`,f:[]}],
["py.modules","sec.supply"]);

SWE("vscode",0,"Your editor and tools",
`A carpenter keeps their tools sharp. An engineer's editor, shortcuts and debugger are the tools they use every day.`,
`<p>Learn your editor deeply (VS Code, PyCharm, Vim/Neovim): multi-cursor, go-to-definition, find references, rename symbol, integrated terminal, debugger with breakpoints, formatter and linter on save (ruff, black), type checking (mypy, pyright), Git integration, and AI assistants. Small speed-ups compound over a career.</p>`,
["Learn navigation and refactoring shortcuts.","Format and lint on save.","Use the debugger, not just print."],
[{q:"How do you set up a new Python project for quality?",a:R`<p>I put the whole setup into the repository, so that every laptop and CI run the same checks:</p>
<ul><li>a lock file, from which everybody builds the same virtual environment (with uv, for example)</li>
<li><code>pyproject.toml</code> with the dependencies and the settings of all tools</li>
<li>ruff to format and lint, mypy or pyright for the type hints, pytest for the tests</li>
<li>pre-commit hooks for the quick checks, and a CI workflow that runs all of them on every pull request, because a hook can be skipped</li>
<li>a README with one command for the setup and one for the tests</li></ul>
<p>I do this on the first day. In an empty project, a strict rule costs nothing. Later, every new rule comes with a long list of old code to fix.</p>`}],
["swe.cli","swe.debug"]);
}
