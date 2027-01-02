// Constraints for problems, System design case studies and Web development (first 16 lessons). One line each: "problem id: limit | limit" (see cons-1.js).
CNS(`
xd9: every logical shard is in mapping | keys can be empty
lh5: every follower's position is ≤ leader_pos | max_lag ≥ 0 | there can be no followers
bhld-replication-1: n ≥ 0 | a key can be written many times
bhld-replication-2: min_pos can be higher than every follower's position
bhld-replication-3: there is at least one follower
xd10: n ≥ 0 | a key can be written many times | there is at least one follower
xd11: every node name is unique | vnodes ≥ 1 | k can be more than the number of nodes
sd18: at least one partition | 0 ≤ committed ≤ end offset
bhld-kafka-1: partitions ≥ 1 | key is text
bhld-kafka-2: offset ≥ 0 | max_records ≥ 0 | offset can be past the end
bhld-kafka-3: 0 ≤ offset ≤ records in the partition | a group can have no commits yet
xd14: partitions ≥ 1 | there can be more consumers than partitions
zh12: timeout > 0 | heartbeats can be empty | times is sorted
lh45: since can miss a room: then it counts as 0 | a user can be in several rooms or none
bhld-realtime-2: events is sorted and can have equal times | timeout > 0
bhld-realtime-3: timeout > 0 | last_seen can be empty
xd16: seq starts at 1 | last_seq ≥ 0 | a user can connect again to another server
sd23: upper and lower case count the same | every doc_id is added once
zh14: upper and lower case count the same | docs can be empty
lh10: text can be empty | stopwords are lower case
lh47: a and b can be empty | the index can have no term that fits
bhld-search-1: upper and lower case count the same | docs can be empty
bhld-search-2: query can be empty or have words that no doc contains
bhld-search-3: upper and lower case count the same | a query word can be in every doc or in none
xd18: a query can be empty or have only stop words
sd31: −90 ≤ lat ≤ 90 | −180 ≤ lon ≤ 180 | precision ≥ 1
sd32: k ≥ 1 | cell > 0 | there can be fewer than k drivers near the rider
lh23: −90 ≤ lat ≤ 90 | −180 ≤ lon ≤ 180
lh65: every point is inside the box | cap ≥ 1 | several points can be in the same place
bhld-geo-1: −90 ≤ lat ≤ 90 | −180 ≤ lon ≤ 180 | precision ≥ 1
bhld-geo-2: h has at least one character, all from the base32 alphabet
bhld-geo-3: points can be empty | precision ≥ 1
xd38: size > 0 | radius ≥ 0 | k ≥ 1 | x and y can be negative
sd24: threshold ≥ 1 | cooldown > 0 | now never goes back
zh15: deps can be empty | the dependencies can form a cycle
lh11: budget ≥ 0 | every duration is ≥ 0 | calls can be empty
lh48: 0 ≤ pivot < len(steps) | every step has at least one try
bhld-microservices-1: threshold ≥ 1 | ok is True or False
bhld-microservices-2: threshold ≥ 1 | cooldown > 0 | now never goes back
bhld-microservices-3: cache can be None | now never goes back
xd19: threshold ≥ 1 | cooldown > 0 | now never goes back
sd33: amounts are ≥ 0 | upto is None or ≥ 0 | "opened" is an account's first event
zh26: events can be empty, repeated or out of order | a gap can stay open for good | the amount of an opened event is always 0
lh24: don't change the input dict | an event can have any type
lh66: every ≥ 1 | 0 ≤ n ≤ len(events) | snaps always has 0
bhld-cqrs-1: qty ≥ 1 | an sku to remove can be missing from the cart | don't change the input cart
bhld-cqrs-2: log can be empty | a cart can end up empty
bhld-cqrs-3: seq ≥ 1 | an event can come more than once
xd39: snapshot_every ≥ 1 | upto is None or ≥ 0 | a command can be refused
sd25: every availability is from 0 to 1 | specs can be nested
zh16: 0 < sla_percent ≤ 100 | period is "year", "month" or "week" | incidents can be empty
lh30: every availability is from 0 to 1 | specs can be nested
lh49: 0 < slo < 1 | long ≥ short ≥ 1
bhld-availability-1: 0 ≤ avail ≤ 1
bhld-availability-2: 0 < slo < 1 | 0 ≤ failed ≤ total
bhld-availability-3: 0 < slo < 1 | 0 ≤ days_left ≤ days_in_window
xd20: every availability is from 0 to 1 | specs can be nested
sd34: values has at least one item | 0 < p ≤ 100 | latencies_ms and errors have the same length | 0 < target < 1
lh67: 0 < q ≤ 1 | at least one server | all servers have the same bounds | every server has at least one request
bhld-metrics-1: every sample is later than the one before | values are ≥ 0 | there can be fewer than 2 samples
bhld-metrics-2: bounds is sorted | v can be higher than every bound
bhld-metrics-3: bounds can be empty | nothing may have been observed yet
xd40: bounds is sorted | all histograms to merge have the same bounds | 0 < q ≤ 1
sd28: 1 ≤ r ≤ len(replicas) | the same version always has the same value
zh17: buckets ≥ 1 | keys and values can be printed as text
lh13: ring is sorted and not empty | n ≥ 1 | n can be more than the number of nodes
bhld-kvstore-1: limit ≥ 1 | keys are text | a value is never None
bhld-kvstore-2: limit ≥ 1 | keys are text | a value is never None
bhld-kvstore-3: there can be no tables | a key can be in many tables
xd22: 1 ≤ W, R ≤ N ≤ n_nodes | any node can be down
sd29: 0 ≤ ms < 2⁴¹ | 0 ≤ machine < 1024 | 0 ≤ seq < 4096
lh51: 0 ≤ worker < 2 ** worker_bits | the clock can go backwards
bhld-idgen-2: 0 ≤ ms < 62⁸ | 0 ≤ rand < 62⁴
bhld-idgen-3: block ≥ 1 | any number of servers
xd23: machine can be outside 0–1023: then an error is raised | the clock can go backwards
sd38: seq starts at 1 | the same message can come twice
sd39: every sender is a member of the group | online can be empty
lh15: latest[c] ≥ 1 | read can have chats that aren't in latest
lh53: log is sorted by seq | limit ≥ 1 | a message can be edited or deleted after it was sent
bhld-chat-1: after ≥ 0 | text can be anything
bhld-chat-2: client_id can be None: then it's always a new message
bhld-chat-3: seq ≥ 1 | a user can have read nothing
xd25: the same client_id can come more than once | a conversation can have no online members
sd40: n ≥ 1 | a followed user can have no timeline | every timeline is sorted, newest first
sd41: followers ≥ 0 | posts can be empty | an author can post several times
lh54: every timeline is sorted, newest first | limit ≥ 1 | before is None or a timestamp
bhld-feed-1: posts can be empty and in any order | an author can have no followers
bhld-feed-2: k ≥ 1 | the user may follow nobody
bhld-feed-3: k ≥ 1 | threshold ≥ 0 | an author can have no followers
xd26: threshold ≥ 0 | cap ≥ 1 | ts only goes up from one post to the next
sd42: bitrates is sorted and not empty | throughput_kbps > 0 | buffer_s ≥ 0
zh19: source_height ≥ 1 | minutes ≥ 0
lh16: duration ≥ 0, can have decimals | seg > 0
lh55: rates are sorted from low to high | every bandwidth is > 0
bhld-youtube-1: source_height ≥ 1
bhld-youtube-2: duration ≥ 0 | seg > 0 | height ≥ 1
bhld-youtube-3: kbps has every rendition | renditions can be empty
xd27: source_height ≥ 1 | duration ≥ 0 | seg > 0
sd43: "done" only comes for a driver that is busy | there can be no free driver
zh20: requests ≥ 0 | drivers ≥ 0 | a zone can be missing from drivers
lh56: 1 ≤ len(riders) ≤ len(drivers) ≤ 8
bhld-uber-1: −90 ≤ lat ≤ 90 | −180 ≤ lon ≤ 180 | size > 0
bhld-uber-2: size > 0 | a driver can stay in the same cell
bhld-uber-3: k ≥ 1 | there can be fewer than k drivers near the point
xd28: −90 ≤ lat ≤ 90 | −180 ≤ lon ≤ 180 | there can be no available driver nearby
zh21: window > 0 | events are sorted by time and can be empty
lh17: 0 ≤ hour, start, end ≤ 23
lh57: sends is sorted | every capacity is ≥ 1 | several providers can be down at the same time
bhld-notification-1: data can have names the template doesn't use
bhld-notification-2: a user can be missing from prefs | a list of channels can be empty
bhld-notification-3: window > 0 | events are sorted by time and can be empty
xd29: 0 ≤ hour ≤ 23 | a user can be missing from prefs
sd57: interval ≥ 1 | jobs can be empty | several jobs can run at the same time
sd58: n ≥ 0 | lease > 0 | events are sorted by time
lh26: every ≥ 1 | now can be before start
lh69: the expression is always valid | the next run is never more than a few years away
bhld-scheduler-1: jobs can have the same run_at | due can be called with nothing planned
bhld-scheduler-2: every is None or ≥ 1 | now never goes back
bhld-scheduler-3: lease > 0 | now never goes back | a job can be one nobody claimed
xd42: lease > 0 | limit ≥ 1 | now never goes back
sd45: max_pages ≥ 0 | a host can be missing from disallow | pages can link to each other in a circle
zh22: url is a full http or https address | a parameter can have an empty value | hosts are plain names: no user name, no IPv6 address
lh18: path starts with "/" | rules can be empty
lh58: workers ≥ 1 | delay ≥ 1 | urls can be empty
bhld-crawler-1: href values are in double quotes | a link can be relative or have another scheme
bhld-crawler-2: max_pages ≥ 1 | max_depth ≥ 0 | pages can link to each other in a circle
bhld-crawler-3: pages can be empty
xd30: max_depth ≥ 0 | delay ≥ 0 | pages can link to each other in a circle
sd46: count ≥ 1 | the same query can be added many times | there can be fewer than k matches
zh23: day can be later than now | k ≥ 1 | half_life > 0
lh59: k ≥ 1 | words are lower case | there can be fewer than k matches
bhld-typeahead-1: count ≥ 1 | prefix can be empty: then every word fits
bhld-typeahead-2: k ≥ 1 | there can be fewer than k matches
bhld-typeahead-3: k ≥ 1 | the same word can be added many times
xd31: day ≤ now | k ≥ 1 | half_life > 0
sd47: size ≥ 1 | the last chunk can be shorter | server_hashes can be empty
sd48: 1 ≤ base_version ≤ the server's version | uploads can be empty
lh20: size ≥ 1 | the lists can have different lengths
lh60: 1 ≤ lo ≤ hi | m ≥ 1 | w ≥ 1
bhld-dropbox-1: either snapshot can be empty
bhld-dropbox-2: a path can be missing on one, two or all but one of the sides
bhld-dropbox-3: the file name can have no dot | a folder name can have dots
xd32: size ≥ 1 | the same chunk can be in several files
sd59: 0 ≤ pos ≤ len(doc) | the two sites have different ids
zh28: two entries for the same key never have the same (timestamp, replica_id) and different values | don't change a or b
lh27: every position is inside the text | text and ops can be empty
bhld-docs-1: every position is inside the document
bhld-docs-2: 0 ≤ pos | the inserted text isn't empty
bhld-docs-3: every position is inside the document | both edits are made on the same version
xd43: 0 ≤ version ≤ len(log) | every position is inside that version of the text
sd50: start ≥ 0 | mode is "naive" or "atomic" | every request reads before it writes
lh61: ttl > 0 | now never goes back | a seat or hold id can be unknown
bhld-ticketmaster-1: any user can join twice | a user can be one who never joined
bhld-ticketmaster-2: n ≥ 0 | fewer than n users can be waiting
bhld-ticketmaster-3: window > 0 | a user can be one who was never admitted
xd33: ttl > 0 | now never goes back | a seat or hold id can be unknown
sd51: the same txn_id can come more than once | "external" can go below 0
sd52: amounts are whole numbers of cents | either dict can be empty
lh62: the same event_id can come more than once | events can come in any order
bhld-payment-1: amount > 0 | the same key can come many times
bhld-payment-2: the same key can come with the same amount or another one
bhld-payment-3: amount can be 0 or negative: then an error is raised | an account can be new
xd34: 0 ≤ fee_pct ≤ 100 | cents can be 0 or negative: then an error is raised
sd53: points can be added many times to the same player | a player can be unknown
zh24: k ≥ 0 | a player can be unknown | several players can have the same points
lh21: player is always in scores | several players can have the same score
lh63: bounds is sorted | every score is ≥ bounds[0] | several players can have the same score
bhld-leaderboard-1: k ≥ 1 | scores can be empty | several players can have the same score
bhld-leaderboard-2: a player can be one without a score | k ≥ 1
bhld-leaderboard-3: n ≥ 0 | player is always on the board
xd35: window ≥ 1 | k ≥ 1 | n ≥ 1 | time never goes back
sd54: limit ≥ 1 | window ≥ 1 | now never goes back
zh25: rate > 0 | burst ≥ 0 | t never goes back for a key
lh22: now ≥ 0 | window ≥ 1
bhld-ratelimiter-1: seconds > 0 | now never goes back | a key can have no expiry time
bhld-ratelimiter-2: limit ≥ 0 | window ≥ 1 | now never goes back
bhld-ratelimiter-3: limit ≥ 0 | window ≥ 1 | now never goes back
xd36: limit ≥ 0 | window ≥ 1 | now never goes back
sd55: at least one message | only the first message can be the "system" one
sd56: a line can be split over several chunks | chunks can be empty
lh64: requests can be empty | tokens ≥ 1 | a request can be too big for every model
bhld-llmapp-1: size ≥ 1 | 0 ≤ overlap < size | text can be empty
bhld-llmapp-2: k ≥ 1 | the query can have no word that fits
bhld-llmapp-3: query_k ≥ 1 | budget ≥ 0
xd37: 0 ≤ reserve ≤ budget | history and docs can be empty
sd35: m ≥ 1 | k ≥ 1 | item can be printed as text
sd36: width ≥ 1 | depth ≥ 1 | n ≥ 1
lh25: m, n and k are ≥ 1
lh68: 1 ≤ b ≤ 16 | the same item can come many times
bhld-bloom-1: m ≥ 1 | k ≥ 1 | item is text
bhld-bloom-2: m ≥ 1 | k ≥ 1 | the filter can be empty
bhld-bloom-3: m ≥ 1 | k ≥ 1 | item can be one that was never added
xd41: n ≥ 1 | 0 < fp < 1 | item is text
wb2: headers can be None | body can be empty | lines end with "\\r\\n"
xh1: raw is always a complete request | the text can have letters like ö: count bytes
wb4: s can be empty | items can be empty
xh2: a name can have <, & or quotes | cards can be empty
wb24: colours look like "#777777": "#" and 6 hex digits
wb25: html is text that HTMLParser can read | an id can be used by a label anywhere on the page
xh15: at least one item | a key that has no meaning changes nothing
xh3: a selector is one tag, one .class or one #id | an element can have no id and no classes
wb7: programs can be nested | program can be empty
xh4: names can be empty | a microtask can queue more microtasks
nh5: fn can take any arguments and return any value, also None
nh6: resolve can be called more than once | then can be called before or after the promise is fulfilled
wb26: types can be nested | value can have extra keys | True isn't a number
ze7: sample can be empty | lists can be empty | dicts can be nested
xh16: None stands for undefined | True and False aren't numbers here
nh24: union and cases can be empty | the kinds in union are unique
wb13: the first route that fits wins | a path can fit no route
wb14: event is one of the 12 names above | code is a valid HTTP status code
xh8: body can be None or miss the title | the id can be unknown
wb27: a field can be missing from obj | selections can be nested
wb28: the same key can be loaded many times | dispatch can be called with nothing queued
xh17: max_depth ≥ 1 | posts can share an author
nh26: dicts can be nested | needed can be empty
wb10: a node can have no handlers | target is always in parent
xh5: ops has only "w" and "r" | target is always in parent
wb11: hooks are called in the same order in every render
ze1: renders can be empty (then return []) | deps is None or a list | every render has the same effects
xh6: don't change the old state | an action can have any type
wb15: data can miss fields or have a wrong type | True isn't a number
wb16: the dependencies never form a cycle | target is always in providers
xh9: every value in query is text | the path can be unknown
nh13: every value in query is text | query can have names that aren't in spec
wb17: token can be changed by an attacker | payload can be turned into JSON
ze3: idle > 0 | absolute > 0 | sid can be unknown | t never goes back
xh10: cookie can have other values or no session | now is in seconds
nh15: token can have the wrong number of parts | exp can be missing
wb19: header names can be in any case | methods are in capital letters
ze5: header names can be in any case | headers can be empty
xh12: header names can be in any case | the port can be missing from the url
ze2: trees can be nested | a node can have no children
xh7: all times are in ms and ≥ 0
nh10: changes is "never", "hourly" or "always" | pages can be empty
wb18: verifier is text | a code works only once
ze4: a code works only once | code can be unknown
xh11: verifier is text | the callback can have an error or the wrong state
nh16: scopes has at least one scope | the callback can have an error or the wrong state
ze6: attempts ≥ 0 | base > 0 | cap > 0 | jitter is None or has one number from 0 to 1 per attempt
`);
