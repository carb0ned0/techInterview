// ==== mobile.intro ====
HZ("xi27",
"Version strings must be compared numerically part by part: as strings, '5.9' sorts after '5.10'. A two-level policy (soft prompt, hard block) lets you nudge users before forcing them, and measuring how many users a block would hit tells you when it's safe.",
"parse splits on dots, converts to ints and pads to three parts. older compares tuples with <code>&lt;</code>. action checks the hard minimum first, then the soft one. share_blocked sums the users on versions older than hard_min.",
"Blanks, in order: <code>3</code>, <code>&lt;</code>, <code>hard_min</code>, <code>older(v, hard_min)</code>.");
HZ("zf31",
"Every network request wakes the phone's cellular radio, which then stays in a high-power state for several seconds (the 'tail'). Frequent polling, especially in the background, is a major battery drain, which is why apps batch requests and use push instead.",
"Split the day into foreground and background minutes. Foreground requests = foreground seconds ÷ interval (floored); background requests = background minutes ÷ background interval (or 0 when it's disabled). Radio time is requests × tail seconds in minutes.",
"requests_per_day: fg = fg_minutes·60 // fg_interval_s; bg = (1440 − fg_minutes) // bg_interval_min if bg_interval_min else 0; return fg + bg. radio_minutes: round(requests·tail_s / 60, 1).");
HZ("zf30",
"Android and iOS lay out in density-independent units (dp/pt) so things are the same physical size on any screen. Material's window size classes group widths into compact (phones), medium (small tablets, foldables) and expanded (tablets, desktop), each with a typical column count and navigation style.",
"layout is a chain of threshold checks returning a tuple. dp divides pixels by the density and rounds.",
"layout: if width &lt; 600: ('compact', 4, 'bottom bar'); elif width &lt; 840: ('medium', 8, 'navigation rail'); else ('expanded', 12, 'navigation drawer'). dp: round(px / density, 1).");
HZ("ni42",
"A percentage rollout must be sticky: the same user must see the same result on every launch and device, so the decision comes from a hash of the user id, not from randomness. Including the flag name in the hash keeps different experiments independent.",
"bucket hashes 'flag:user' with SHA-256 and takes the integer value mod 100. is_on evaluates the rules in priority order and returns at the first that decides. rollout_share counts users for whom is_on is True.",
"bucket: int(hashlib.sha256((flag_name + ':' + user_id).encode()).hexdigest(), 16) % 100. is_on: if not config.get('enabled', True): False; if user_id in config.get('allow', ()): True; if 'min_version' in config and ver(app_version) &lt; ver(config['min_version']): False; return bucket(...) &lt; config.get('percent', 100). ver pads to 3 integer parts.");
HZ("ni43",
"Compatibility is asymmetric. Old clients read responses, so the server may add response fields but not remove or retype them. Old clients send requests, so the server may add optional request fields but not require new ones or drop ones it used to accept.",
"Recursively walk the old response: for each field, if it's missing in the new one it's removed; if one side is an object and the other isn't, or the scalar types differ, it's a type change; if both are objects, recurse with the dotted path. For the request, compare old fields against new fields, then look for newly required names.",
"resp(o, n, prefix): for k in o: path = prefix + k; if k not in n: removed; elif isinstance(o[k], dict) and isinstance(n[k], dict): resp(o[k], n[k], path + '.'); elif isinstance(o[k], dict) or isinstance(n[k], dict) or o[k] != n[k]: type changed. Request: for k in old fields: removed if missing, type changed if different. For k in set(new required) − set(old required): 'now required'. Return sorted.");
// ==== mobile.pwa ====
HZ("xi33",
"Each deploy gets a new cache name so old and new files never mix; the activate step deletes the old caches. Content hashes let an update download only what changed, which matters on mobile data.",
"stale_caches filters by prefix and excludes the current name. precache_plan compares hashes: new or changed files are downloaded; files missing from the new build are removed. bytes_saved sums the sizes of new-build files that weren't in the download list.",
"Blanks, in order: <code>prefix</code>, <code>!=</code>, <code>!=</code>, <code>new</code>, <code>plan_download</code>.");
HZ("zf37",
"A browser offers to install a web app only if it's served securely, has a service worker, and its manifest provides a name, a start URL, an app-like display mode and icons in the sizes used for the home screen and splash screen (192 and 512 px).",
"Check each requirement in turn and append a problem string when it fails; collect all icon sizes into one string to test for 192x192 and 512x512. Sort the result.",
"p = []; not https → 'not https'; not has_sw → 'no service worker'; neither name nor short_name → 'missing name'; no start_url → 'missing start_url'; display not in (standalone, fullscreen, minimal-ui) → 'bad display'; sizes = ' '.join(icon sizes); for s in ('192', '512'): if s + 'x' + s not in sizes: 'missing ' + s + ' icon'. Return sorted(p).");
HZ("en44",
"A service worker sits between the page and the network and decides per request where the answer comes from. Cache-first favours speed (static assets), network-first favours freshness with an offline fallback, and stale-while-revalidate answers from the cache and refreshes it in the background.",
"Compute the fresh value (only if online) and the cached value up front. Then follow each strategy's order of preference, storing network responses in the cache when you use or fetch them, and return an error tuple when neither is available.",
"fresh = network.get(url) if online else None; cached = cache.get(url). cache-first: cached → (cached, 'cache'); fresh → store, (fresh, 'network'). network-first: fresh → store, network; cached → cache. SWR: cached → (store fresh if any), return cached; else fresh → store, network. Else (None, 'error').");
HZ("ni53",
"A new service worker installs in the background but waits until no page is still controlled by the old one, so a running page never has its code swapped mid-session. skipWaiting plus clients.claim skip the wait and take over open pages immediately, which is fast but can mix old page code with a new worker.",
"Process events while tracking state; after each event run the 'can the waiting worker activate?' check: no open tab is controlled by an older version. Uncontrolled tabs (opened before any worker) don't block activation.",
"open: n += 1; tabs[n] = active. close: del tabs[t]. deploy: if active is None: active = v else waiting = v. skip_waiting: if waiting: active, waiting = waiting, None; every tab → active. After each event: if waiting and not any(c is not None and c &lt; waiting for c in tabs.values()): active, waiting = waiting, None. Return (active, waiting, dict(tabs)).");
// ==== mobile.ios ====
HZ("xi28",
"Optionals make 'there might be no value' part of the type, so the compiler makes you deal with it. Optional chaining short-circuits to nil, ?? supplies a default only for nil, and guard let unwraps several values at once or exits early.",
"chain walks the keys and bails out with None when it meets None. coalesce tests identity with None (not truthiness). guard_all returns the tuple of values when all are present. greeting combines them, with an early exit for a missing user.",
"Blanks, in order: <code>None</code>, <code>is</code>, <code>values</code>, <code>\"address\", \"city\"</code>.");
HZ("ni44",
"iOS lays out in points; a point is 2 or 3 pixels on Retina screens. Dynamic Type scales text by a category the user picks, up to accessibility sizes over three times larger, so layouts must grow with the text. Small tap targets are hard to hit, so 44 pt is the minimum.",
"scaled is a dictionary lookup and a multiply. tap_ok checks both dimensions. to_px multiplies and rounds. audit filters buttons that fail tap_ok and sorts their names.",
"FACTORS = {...}; scaled: round(base_pt·FACTORS[category], 1). tap_ok: w ≥ 44 and h ≥ 44. to_px: round(pt·scale). audit: sorted(n for n, w, h in buttons if not tap_ok(w, h)).");
HZ("zf32",
"Image loading on mobile uses tiers: a small, fast memory cache, a larger disk cache that survives restarts, and the network as a last resort. Each tier is an LRU cache: when full, it evicts the least recently used entry. Hits in a slower tier are promoted to the faster one.",
"Build a small LRU class (OrderedDict with move_to_end and popitem(last=False)). get checks memory, then disk (copying a disk hit into memory), then fetches and stores in both tiers, logging which tier answered.",
"LRU.get: if present, move_to_end and return (True, value). LRU.put: set, move_to_end, evict the oldest if over capacity. ImageCache.get: mem hit → log 'mem'; disk hit → log 'disk', mem.put; else v = fetch(url), log 'net', put in both. Return v.");
HZ("en39",
"A navigation stack is a list with the root screen at the bottom; pushing adds a screen, popping removes the top one (never the root). Deep links describe a destination as a URL, and the app rebuilds the stack that leads there, starting from the root.",
"Keep a list starting with 'home'. push appends, pop removes and returns the last element only when there's more than one, pop_to_root truncates. open_url strips the scheme, splits the path, matches known routes and rebuilds the stack, returning False without changes for unknown routes.",
"pop: return stack.pop() if len(stack) &gt; 1 else None. pop_to_root: del stack[1:]. open_url: parts = url.removeprefix('myapp://').split('/'); 'product' with an id → pop_to_root, push 'product:' + id, and 'reviews' if parts[2] == 'reviews'; 'settings' → pop_to_root, push 'settings'; else return False.");
HZ("ni45",
"Reference counting can't free cycles: in a cycle every object has a strong reference from another, so no count reaches zero even when nothing outside can reach them. Making one reference in the cycle weak (it doesn't add to the count) breaks it, which is what [weak self] does.",
"arc: compute counts from strong edges plus roots, then process a worklist of zero-count objects, decrementing the targets of their strong edges and adding newly zero ones. leaks: compute the set reachable from the roots along strong edges; leaked = alive − reachable. fix: for each strong edge, rebuild refs with that edge weak and check leaks is empty.",
"counts = {o: 1 if o in roots else 0}; for strong (s, d): counts[d] += 1. queue = zero-count objects; while queue: o = pop; freed.add(o); for strong (o, d): counts[d] −= 1; if 0 and d not freed and not queued: push. leaks: seen = BFS from roots via strong edges; return sorted(set(alive) − seen). fix: [(s, d) for i, (s, d, k) in enumerate(refs) if k == 'strong' and not leaks(objects, refs[:i] + [(s, d, 'weak')] + refs[i + 1:], roots)], sorted.");
// ==== mobile.android ====
HZ("xi29",
"In unidirectional data flow the ViewModel owns one immutable state object; every event produces a new state, and the UI renders whatever the latest state is. Keeping the old items during an error lets the screen show stale data with an error banner instead of a blank page.",
"Copy the incoming state, change only the fields the event affects, and return the copy. visible derives the filtered list from state instead of storing it, so it can never be out of sync.",
"Blanks, in order: <code>dict</code>, <code>\"error\"</code>, <code>event[1]</code>, <code>i.lower()</code>.");
HZ("ni46",
"Compose's snapshot system records which state objects each composable reads during composition. When some change, only those composables are invalidated. Reading fast-changing state (scroll offset, animation values) high in the tree causes large parts of the UI to recompose every frame.",
"For each composable count frames whose changed set intersects its read set. busiest picks the maximum. hoist_gain computes the count with the old and the new read set and subtracts.",
"recompositions: {c: sum(1 for ch in changes if r &amp; ch) for c, r in reads.items()}. busiest: min(counts, key=lambda c: (−counts[c], c)). hoist_gain: count with reads[name] − count with new_reads.");
HZ("zf33",
"Android ships images in density buckets (mdpi = 160 dpi is the baseline, xxhdpi = 480 is 3×). The system picks the closest suitable bucket, preferring a larger one to scale down (sharp) over a smaller one to scale up (blurry).",
"Sort the available buckets by dpi, return the first whose dpi is at least the device's, and fall back to the largest. A dp value scales by bucket dpi ÷ 160.",
"DPI = {...}; ordered = sorted(available, key=DPI.get); for b in ordered: if DPI[b] ≥ device_dpi: return b; return ordered[−1]. scaled_px: round(dp·DPI[bucket]/160).");
HZ("en40",
"A reducer is a pure function (state, action) → new state: no mutation, no side effects. A ViewModel built around one makes every screen state reproducible and testable, and the UI simply renders the current state.",
"Copy the state, branch on the action type, and change only the relevant fields: typing sets the field and clears the error; submit validates in order and either sets an error or starts loading; success and failure end loading. can_submit derives a boolean from the state.",
"s = dict(state); 'email'/'password': s[kind] = text, s['error'] = None. 'submit': '@' missing → 'Invalid email'; len(password) &lt; 8 → 'Password too short'; else loading True, error None. 'success': loading False, logged_in True. 'failure': loading False, error = message. can_submit: bool(email and password) and not loading.");
HZ("ni47",
"Structured concurrency means a coroutine can't outlive the scope that launched it: cancelling a scope cancels everything inside, and an unhandled failure cancels the siblings and the parent so no half-finished work is left. SupervisorJob (used by viewModelScope) contains failures so one failed request doesn't kill the whole screen.",
"Represent the tree with parent and children maps. Cancelling is a recursive (or stack-based) walk that marks active jobs cancelled. Failing marks the job failed, cancels its subtree, then climbs: each non-supervisor active parent is cancelled (with its subtree) and the climb continues; a supervisor stops it.",
"launch: state = 'active' if parent is None or state[parent] == 'active' else 'cancelled'; record children. complete: if active and no child is active → 'completed'. _cancel_tree(n): stack walk; active → 'cancelled'. fail: if active: state 'failed'; cancel children's trees; p = parent; while p and state[p] == 'active' and not supervisor[p]: _cancel_tree(p); p = parent[p].");
// ==== mobile.lifecycle ====
HZ("xi30",
"Expensive resources (GPS, camera, sensors) should follow the lifecycle: acquire when the screen becomes active, release when it stops being active. Forgetting to release keeps the hardware running in the background. State that must survive is saved when the screen stops, because after that the process can be killed without warning.",
"Track the time of the last resume; on each pause add the elapsed time and clear it; at the end, add any open interval. The leaky version is simply 'from creation to end'. saved_draft takes, at each stop, the latest draft at or before that time.",
"Blanks, in order: <code>t</code>, <code>None</code>, <code>end</code>, <code>\"create\"</code>.");
HZ("ni48",
"iOS moves an app to inactive briefly (a call, Control Center, the app switcher) and to background when the user leaves. Saving belongs to entering background; refreshing data belongs to coming back from background; inactive is the time to pause media and timers.",
"Walk consecutive pairs of phases and map each (previous, new) pair to an action with a few checks. Count 'save' actions for saves.",
"For prev, new in zip(phases, phases[1:]): new == 'background' and prev != 'background' → 'save'; (prev, new) == ('background', 'active') → 'refresh'; ('active', 'inactive') → 'pause media'; ('inactive', 'active') → 'resume media'; else None. saves: actions(phases).count('save').");
HZ("zf34",
"Screen time is measured between a screen's resume (visible and active) and its next pause. Each screen needs its own open timer, and an unmatched resume (no pause yet) contributes nothing.",
"Keep a dict of screen → time of the open resume and a dict of totals. On resume, (re)start the timer; on pause, if a timer is open, add the elapsed time and remove it.",
"open_ = {}; total = {}; for t, screen, ev: 'resume' → open_[screen] = t; 'pause' and screen in open_ → total[screen] = total.get(screen, 0) + t − open_.pop(screen). Return total.");
HZ("en41",
"An activity's lifecycle is a state machine: only certain events are valid in each state (you can't resume a stopped activity without starting it). Deferred jobs run when all their constraints hold, which is a subset test against the conditions at each time.",
"Encode the transition table as a dict from (state, event) to the next state; walk the events, raising ValueError on a missing entry. For scheduling, find for each job the first condition whose satisfied set contains all its constraints.",
"T = {('created', 'start'): 'started', ...}; for e in events: if (state, e) not in T: raise ValueError; state = T[(state, e)]; out.append(state). schedule: {j['name']: next((t for t, ok in conditions if j['constraints'] &lt;= ok), None)}, sorted by name.");
HZ("ni49",
"Deferred background work on mobile runs only when constraints hold (network, charging) and is retried with growing delays when it fails, so a flaky server or network isn't hammered and the battery is spared. Exponential backoff with a cap is the default.",
"A helper finds the earliest allowed start time at or after a given time: if t is inside a window, t itself; otherwise the start of the next window. The main loop: find the slot for the scheduled time, record the attempt, read the result; on retry, increase n, compute the backoff and set the next scheduled time.",
"next_slot(t): for s, e in windows: if t &lt; e: return max(t, s); return None. Loop: when = 0; n = 0; for each result: slot = next_slot(when); None → pending; append slot; success → succeeded; failure → failed; retry: n += 1; delay = base·n or base·2^(n−1), min with max_backoff; when = slot + delay. Out of results → pending.");
// ==== mobile.push ====
HZ("xi35",
"A device token identifies one app install, not a person. Users have several devices, tokens change, and a phone can switch accounts, so the backend keys tokens by (user, device), replaces a device's old token on refresh, and makes sure a token belongs to only one account at a time.",
"register first removes the same token from any other (user, device) entry, then stores it under this device, which also replaces the device's previous token. invalidate removes entries holding that token. targets filters by user.",
"Blanks, in order: <code>(user, device)</code>, <code>token</code>, <code>==</code>, <code>user</code>.");
HZ("zf39",
"When a phone reconnects, the notifications queued while it was offline arrive together. Collapse keys keep only the latest per key, and a display limit with priorities decides what the user actually sees: high-priority first, newest first within each group.",
"Collect indexes of notifications without a collapse key plus, for each key, the index of its latest occurrence. Order the survivors newest first, then split into high and normal priority, concatenate and cut to max_visible.",
"latest = {}; keep = []; for i, n: None key → keep.append(i) else latest[key] = i. keep += latest.values(); items = [queue[i] for i in sorted(keep, reverse=True)]; high = ids with priority 'high'; normal = the rest; return (high + normal)[:max_visible].");
HZ("en46",
"Polite delivery combines several rules: a newer notification with the same collapse key replaces an older one, invalid tokens are dropped for good, and during a device's quiet hours only high-priority notifications go out while the rest are deferred. Quiet hours like 22–7 wrap past midnight.",
"First remove notifications that a later one with the same (user, collapse_key) supersedes. Then for each remaining notification, loop over the user's devices: skip and remember invalid tokens, defer non-high notifications in quiet hours, otherwise send.",
"last[(user, key)] = index of the latest; keep the others only if they have no key or are the latest. quiet(s, e): False if s == e; s ≤ h &lt; e if s &lt; e else h ≥ s or h &lt; e. For n in keep, for (token, s, e): invalid → removed.add, continue; quiet and priority != 'high' → deferred; else sent. Return sent, deferred, sorted(removed).");
HZ("ni55",
"A sliding-window rate limiter remembers recent send times per user and allows a new one only if fewer than k remain in the window. Only notifications actually sent count, so rejected ones don't extend the block.",
"For each event, take the user's deque of send times, pop times that fell out of the window, and allow if fewer than k remain, appending t. sent_counts counts allowed events per user.",
"dq = defaultdict(deque); for t, u: while dq[u] and dq[u][0] ≤ t − window: popleft; ok = len(dq[u]) &lt; k; if ok: dq[u].append(t); out.append(ok). sent_counts: count users of allowed events.");
HZ("ni56",
"A notification's 'night' depends on the recipient's time zone, so quiet hours must be checked in local time, then converted back to UTC for sending. Holding non-urgent notifications and releasing them together as a digest is gentler than a burst of pings at 7:00.",
"For each event compute local time and hour. High priority or not quiet → send now. Otherwise compute the release: the earliest local time ≥ local whose clock reads end:00 (end + 24·d for the right day d), convert back to UTC (minus tz), and add the event to a group keyed by (user, release). After processing, turn each group into one entry with the right text.",
"local = t + tz; hour = floor(local) % 24; quiet as in the hint. Release: day = floor(local // 24); r = day·24 + end; if r ≤ local: r += 24; release_utc = r − tz. groups[(user, release_utc)].append(text). Output: immediate sends plus, per group, (round(release, 2), user, text if one else str(n) + ' updates'); sort.");
// ==== mobile.rn ====
HZ("xi31",
"Virtualised lists keep memory and render cost proportional to what's near the screen rather than to the list length. windowSize trades blank areas during fast scrolling (small window) against memory and render work (large window). Stable, unique keys let React match rows to data across renders.",
"Compute the window in pixels (viewport plus extra above and below, clamped to the content height), then convert to row indexes: round <code>top / row_h</code> down for the first row; round <code>bottom / row_h</code> up and take one off for the last. Count duplicates with a Counter.",
"Blanks, in order: <code>viewport_h</code>, <code>row_h</code>, <code>1</code>, <code>&gt;</code>.");
HZ("zf35",
"React.memo skips re-rendering when the new props are shallowly equal to the old ones: same keys, and each value either the identical object or an equal primitive. A new object with the same contents is not equal, which is why inline objects and functions defeat memoisation.",
"shallow_equal first compares the key sets, then each value: identical (is) passes; equal primitives pass; anything else fails. renders counts the first render plus every step where consecutive props aren't shallowly equal.",
"PRIMS = (int, float, str, bool, type(None)); keys differ → False; for each k: x is y → continue; both PRIMS and x == y → continue; else False. renders: 1 for the first + count of i ≥ 1 where not shallow_equal(history[i − 1], history[i]).");
HZ("en42",
"Virtualised lists render only the rows that intersect the viewport, plus a few extra (overscan) for smooth scrolling. With variable row heights, prefix sums give each row's top offset, and binary search finds the first and last visible rows in O(log n).",
"Build the list of top offsets with a running sum. The first visible row is the last one whose top is ≤ scroll_y; the last visible row is the last one whose top is before the viewport's bottom edge. Extend both by overscan and clamp to the list.",
"tops = [0] + accumulate(heights)[:-1]; first = max(0, bisect_right(tops, scroll_y) − 1); last = max(first, bisect_left(tops, scroll_y + viewport_h) − 1); return (max(0, first − overscan), min(n − 1, last + overscan)).");
HZ("ni50",
"Keys let the renderer recognise the same item after inserts, deletes and reorders, so it can move existing native views instead of re-rendering rows with different data. Prepending one item without keys changes every row; with keys it's one mount.",
"Split keys into mounted, unmounted and kept using set membership. For the kept keys in new order, take their old positions; the items forming a longest increasing subsequence of those positions are already in order, and every other kept item must move.",
"old_pos = {k: i}; mount = [k for k in new if k not in old_pos]; unmount = [k for k in old if k not in new_set]; seq = [old_pos[k] for k in new if k in old_pos]; LIS with tails and bisect_left; moves = len(seq) − len(tails). naive: sum(old[i] != new[i] for i in range(min)) + abs(len(old) − len(new)).");
// ==== mobile.flutter ====
HZ("xi32",
"A parent never tells a child its size directly; it passes a range (constraints) and the child picks a size inside it. Tight constraints leave no choice; loose ones allow anything up to the maximum. A Column gives its children unbounded height, so if they're taller than the column can be, the excess overflows.",
"constrain clamps each dimension. tight sets min and max equal. loosen zeroes the minima. column sums the children, clamps the sum to get its own height, and reports how far the sum exceeds the maximum height.",
"Blanks, in order: <code>max_w</code>, <code>w</code>, <code>0</code>, <code>c[3]</code>.");
HZ("ni51",
"Hot reload swaps code into the running Dart VM and re-runs build methods, but code that already ran (initState, global and static initialisers, main) isn't re-run, so its changes need a restart. Anything outside Dart (native code, plugins, the manifest) needs a new binary.",
"needed checks membership in the restart and rebuild sets. needed_for maps each change to a rank and returns the name of the highest.",
"RESTART = {...}; REBUILD = {...}; needed: 'full rebuild' if in REBUILD, 'hot restart' if in RESTART, else 'hot reload'. RANK = {'hot reload': 1, 'hot restart': 2, 'full rebuild': 3}; needed_for: 'nothing' if empty else max(map(needed, changes), key=RANK.get).");
HZ("en43",
"A Row lays out fixed-size children first, then splits the remaining width among flexible children in proportion to their flex factors. Integer pixel division leaves a remainder, which is handed out one pixel at a time so the total is exact.",
"First pass: give each fixed child min(width, remaining) and subtract it. Second pass: each flex child gets remaining·flex // total_flex; then distribute the leftover pixels to the earliest flex children.",
"widths = [0]·n; remaining = max_width; fixed: widths[i] = min(w, remaining); remaining −= widths[i]. flex = [(i, f)]; total = Σf; if total: widths[i] = remaining·f // total; given = Σ; for i, _ in flex[:remaining − given]: widths[i] += 1.");
HZ("zf36",
"setState marks one widget dirty; it and everything it builds below rebuild, except subtrees rooted at const widgets, which are canonical instances that Flutter can skip entirely.",
"Walk the tree from the changed widget with a stack or recursion. Skip any const widget other than the changed one itself (and don't descend into it). Collect the visited names.",
"out, stack = [], [changed]; while stack: w = pop; if w != changed and w in const_widgets: continue; out.append(w); stack.extend(tree.get(w, [])). Return sorted(out).");
HZ("ni52",
"Flutter keeps State objects in elements, and an element survives a rebuild only if the new widget at that spot can update it: same type and key. Without keys, matching is positional, so removing the first item of a list of stateful tiles makes each tile inherit its neighbour's state and the last one's state is discarded. Keys fix this by matching by identity.",
"First pass: for each keyed new child, look up an unused old child with the same (type, key) and record an update, or a create. Second pass: for each unkeyed new child at index i, check old[i] for the positional rule. Old indexes never used are removed.",
"by_key = {(t, k): i for i, (t, k) in enumerate(old) if k is not None}; used = set(); actions = [None]·len(new). Keyed pass: i = by_key.get(child); if i is not None and i not in used: update, used.add(i); else create. Unkeyed pass: if i &lt; len(old) and old[i][1] is None and old[i][0] == t and i not in used: update(i) else create. removed = sorted(set(range(len(old))) − used).");
