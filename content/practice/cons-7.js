// Constraints for problems, Web development (end) and every chapter after it, up to Career and learning. One line each: "problem id: limit | limit" (see cons-1.js).
CNS(`
xh13: header names are lower case | the key can be missing | now is in seconds
nh20: header names can be in any case | any header can be missing
wb21: conns ≥ 1 | durations are > 0 | the dependencies never form a cycle
wb22: headers can be empty | age ≥ 0 | header names are lower case
wb23: every list has at least one value | values can be in any order
xh14: a name has an extension | values has at least one number, in any order
xi27: a version has 1 to 3 numbers with dots between them | versions are compared as numbers, not as text
xi33: names can have caches of other apps | old and new can be empty
xi28: None stands for nil | an empty string and 0 are real values
xi29: don't change the old state | items can be empty
xi30: events are in time order | the app can be killed: then "destroy" is missing
xi35: a user can have several devices | tokens and users can be unknown
xi31: n ≥ 1 | row_h > 0 | scroll_y ≥ 0 | scroll_y < n × row_h
xi32: minimum ≤ maximum for both width and height
xi34: every key is unique | a request can time out after the server applied it
en1: 0 ≤ hours_per_day ≤ 24 | the price per hour is > 0, the others are ≥ 0 | server_years ≥ 1
ze8: every region has a latency for every country | allowed has at least one region
xh18: every availability is from 0 to 1 | any number of parts, also none
en2: sizes and ages are ≥ 0 | delete_after can be None: then nothing is deleted
ze9: the signature is checked before the time | url can be changed by an attacker
xh19: the same message can come more than once | the queue can be empty
en13: hosts ≥ 1 | the subnets may not all fit: then an error is raised
ze18: rules can be in any order | the reply goes to client_port
xh29: rules can be empty | 1 ≤ lo ≤ hi ≤ 65535
nh47: cidr is a valid IPv4 range like "10.0.1.0/24"
en14: policies can be empty | wildcards are * and ? | upper and lower case matter
ze19: logs can be empty | the same pair can come many times
xh30: policies can be empty | wildcards are * and ? | upper and lower case matter
nh49: the resource part can have colons and slashes | arn can be invalid: then an error is raised
en3: cpu and mem are > 0 | a container can be too big for any machine: then an error is raised
ze10: mem_mb > 0 | bw_mbps > 0 | dirty_mbps ≥ 0
xh20: cores > 0 | types can have no machine that is big enough
nh31: n ≥ 0 | parallel ≥ 1 | memory is in MB
en4: changed can be empty | a step can read no files
ze11: line numbers start at 1 | one line can have several problems
xh21: cmd is a list with at least one word
nh33: the tag, the registry and the digest can each be missing
en8: every needed job exists | the jobs never need each other in a circle | changed_files can be empty
ze13: every needed job exists | the jobs never need each other in a circle | minutes are ≥ 0
xh24: commit has at least 7 characters | a step that is missing from results succeeds
nh38: 0 ≤ errors ≤ requests | the baseline can have no requests
en5: replicas ≥ 0 | pod names are unique | status is "Running", "Pending" or "Failed"
en6: replicas ≥ 1 | max_surge and max_unavailable are ≥ 0 and not both 0
xh22: replicas ≥ 0 | target > 0 | 1 ≤ lo ≤ hi
nh35: a quantity always has a valid format | pods can be empty
en7: times is sorted | duration > 0 | cold ≥ 0 | idle_timeout ≥ 0 | an instance that finishes at time t is free for a request at t
ze12: rps > 0 | duration_ms > 0 | limit ≥ 0
xh23: rps, times and prices are ≥ 0 | event can be any value
en9: desired and state can be empty | an address looks like "type.name"
ze14: the references never form a circle | a resource can have no attributes
xh25: desired and state can be empty
nh40: a resource can have no tags at all | an empty tag counts as missing
en11: there is exactly one root | child spans don't overlap
ze16: a line can be a comment | labels can be in any order | seconds > 0
xh27: at least one request | 0 < p ≤ 100 | seconds > 0
nh44: latencies has at least one value, in any order
en10: manifests can be nested | an object can be missing on one side
ze15: tags look like "1.4.2" | env can be unknown | don't change the input state
xh26: history has at least one commit, two for revert | git and live can be empty
nh42: tags can have names that aren't versions | there can be no tag that fits
en12: 0 < slo < 1 | 0 ≤ errors ≤ total | total can be 0
ze17: incidents can be empty | start ≤ detected ≤ resolved
xh28: 0 ≤ good ≤ total | total can be 0 | 0 < slo < 1
en15: size is one of the four in SIZES | 0 ≤ cpu_p95_percent ≤ 100
ze20: usage has at least one hour | usage and commit are ≥ 0
xh31: instances can be empty: then the cost is 0 | hourly_usage has at least one item | cpu is in percent
nh51: items can be empty | team is None for a resource without a tag
nh52: at least one option fits | hot, warm and retention are whole days, 0 or more
sc18: a description can fit several properties or none | descriptions can have upper and lower case letters
ze21: 1 ≤ likelihood, impact ≤ 5 | risks can be empty
xh32: 1 ≤ likelihood, impact ≤ 5 | a layer's chance is from 0 to 1 | lists can be empty
nh53: 0 ≤ likelihood ≤ 1 | 1 ≤ impact ≤ 5 | 0 ≤ stops ≤ 1
sc17: kind is one of the four above | 1 ≤ likelihood, impact ≤ 5 | elements can be empty
ze31: costs are ≥ 0 | an "or" or "and" node has at least one child
xh45: costs are ≥ 0 | an "or" or "and" node has at least one child
nh74: every component has a trust level | flows can be empty
sc15: user_path comes from the user, so it can be anything | an http or https url has a host that resolve knows | the url has no backslash (a browser reads one as a slash, Python's urlsplit doesn't)
ze22: next_url comes from the user, so it can be anything, also empty
xh33: an order id can be unknown | role can have any value
nh55: a doc id can be unknown | shared can be empty
sc1: name and pw come from the user, so they can be anything
ze23: columns, operators, table and order_by can be values that aren't allowed
xh34: city, name and token come from the user | sort can be a column that isn't allowed
nh57: term can be empty or have the characters %, _ and \\
sc2: html comes from the user, so it can have any tag or attribute
sc3: csp can be empty | kind is "script", "img", "style" or "connect"
xh35: text and url come from the user, so they can be anything
nh59: context can be one that isn't known: then an error is raised | s can be empty
sc5: a role can be unknown | shared_with can be empty
ze25: policies can be empty | an attribute can be missing from ctx
xh37: the token can be unknown | a role can be unknown
nh62: roles can inherit from each other in a circle | a role can be unknown
sc6: iterations ≥ 1 | salt is bytes
sc7: pw can be empty | breached has only lower case passwords
xh38: n ≥ 1 | salt is bytes
nh64: n ≥ 1 | salt is bytes | a record is in one of the three formats
sc8: tolerance ≥ 0 | the header is well formed, but it can be false
ze26: data is bytes and can be empty | alg is sha256, sha384 or sha512
xh39: sig can be anything | ts can be before or after now
sc12: port is a number or "*" | rules can be empty
ze28: direction is "in" or "out" | an inbound packet can come before any outbound one
xh42: port is a number or "*" | rules can be empty
nh69: source is a CIDR range or the name of a group | rules can be empty
sc4: samesite is "Strict", "Lax" or "None" | a token can be missing
ze24: origin and referer can be None | a token can be empty
xh36: samesite is "Strict", "Lax" or "None" | a token or the origin can be missing
nh60: a host can be an IP address or a suffix itself | several suffixes can fit a host
sc9: p and q are different primes | 0 ≤ m < p · q | e has an inverse mod φ
sc10: p is prime | secrets are ≥ 1
xh40: p and q are different primes | 0 ≤ m < p · q | secrets are ≥ 1
nh66: upper and lower case count the same | not_before ≤ not_after
sc11: max_failures ≥ 1 | window > 0 | ban > 0 | t never goes back
ze27: events are sorted by time and can be empty | an ACK can come without an open SYN
xh41: rate > 0 | capacity ≥ 1 | now ≥ 0 and never goes back
nh67: limit ≥ 0 | window ≥ 1 | t ≥ 0
sc13: app can be unknown | risk is "low", "medium" or "high"
ze29: os can be missing from min_os | versions are compared as numbers
xh43: app can be missing from the policy | mfa times are in minutes
sc14: versions are numbers with dots | a package can have no advisory
ze30: deps can be empty | names can be in any case and use "-", "_" or "."
xh44: versions are numbers with dots | downloads can miss a package
nh72: text can have blank lines and comments | one line can have several problems
sc16: line numbers start at 1 | a line can have no secret
ze32: text can be empty | min_len ≥ 1
xh46: keys can be in any case | a line can have several secrets or none
nh76: obj can be nested and can have None | don't change the input
xi3: at least 2 commits | once a commit is bad, all later ones are bad
en21: s can be empty | numbers can be negative: then an error is raised
xi6: rolls is a complete, valid game | 0 ≤ rolls[i] ≤ 10
en23: line can have another format: then return None | bytes can be "-"
zf8: text can have no date, time or duration
xi8: a line can have another format | s can have other characters than digits
en24: source is valid Python | one line can have several problems
zf9: diff is a unified diff and can have several files
xi9: diff is a unified diff | one line can have several problems
en26: versions are MAJOR.MINOR.PATCH with an optional pre-release | versions are compared as numbers
zf13: current looks like "1.4.2" | commits can be empty
xi12: versions are MAJOR.MINOR.PATCH with an optional pre-release | versions are compared as numbers
zf16: src is valid Python | old and new are valid names
zf17: size ≥ 1 | src can have blank lines and comments
xi14: amount can be 0 or negative | kind can be unknown: then an error is raised
zf10: every option has a score from 1 to 5 for every criterion | weights are > 0
zf11: dates look like "2024-01-31" | bake_days ≥ 1 | start_day can be a weekend or a holiday
xi10: headings can be in any case | text can be empty
xg44: a row can miss keys | rows can be empty for columns and duplicates
xg45: every row has the needed columns | keys can repeat on both sides of the join
xg46: xs can be in any order | sample_std needs at least 2 values
xg47: 0 < ca, cb | ca ≤ na | cb ≤ nb
xg55: the same event can come more than once | days are whole numbers
xg48: an id can have several rows | source can have no new rows
xg56: a row can miss a column, but not the one given to dup_keys | 0 and "" are real values
xg49: all rows have the same keys | rows can be empty
xg50: every customer and product has a key | qty ≥ 1
xg51: group_size ≥ 1 | lo ≤ hi | all rows have the same columns
xg52: n ≥ 1 | keys are text | parts can be empty
xg53: t ≥ 0 | size ≥ 1 | events can come out of order
xg54: the dependencies never form a cycle | ds looks like "2024-01-31"
xg1: val_frac + test_frac < 1 | rows are already shuffled
xg2: vectors in one call have the same length | matrices can have sizes that don't fit: then an error is raised
xg3: probabilities are from 0 to 1 | 0 ≤ k ≤ n | flips has only H and T
xg4: xs and ys have the same length, at least 2 | the xs aren't all equal
xg5: lr > 0 | tol > 0 | n ≥ 0 | size ≥ 1
xg13: act is "relu", "sigmoid" or "linear" | the sizes of the layers fit together
xg6: ys has only 0 and 1 | 0 < p < 1 | the lists have the same length
xg7: labels are 0 or 1 | both lists have the same length | there can be no positives
xg8: lam ≥ 0 | patience ≥ 1 | val_losses has at least one value
xg19: 0 ≤ h ≤ 23 | counts are ≥ 0 | at least one value isn't None
xg9: labels can be empty for gini | every row has the same number of features
xg20: 1 ≤ k ≤ len(train) | every point has the same number of features
xg11: at least one centroid | a cluster can end up empty
xg14: p has w1, b1, w2 and b2 | all values are plain numbers
xg15: stride ≥ 1 | pad ≥ 0 | the kernel fits in the padded signal
xg21: xs can be empty | every size is ≥ 1
xg10: at least one x is ≤ t and one is > t | the lists have the same length
xg12: at least 2 points | v has length 1
xg16: every item has at least one user | k ≥ 1 | n ≥ 1
xg17: 0 ≤ gamma ≤ 1 | 0 ≤ epsilon ≤ 1 | 0 ≤ u < 1
xg18: latencies can be in any order | relevant has at least one item | k ≥ 1
xg22: max_tokens ≥ 0 | a token can have no next token
xg23: a word has at least one symbol | counts are ≥ 1
xg24: no vector is all zeros | k can be more than the number of vectors
xg29: examples can be empty | text can have several lines
xg43: text can have no JSON or broken JSON | keys can be missing
xg42: n ≥ 1 | items can be empty | s can have spaces and punctuation
xg25: q and the keys have the same length | 0 ≤ i < len(keys) | xs can have very large numbers
xg26: the sizes of x, W1 and W2 fit together | all values in x can be equal
xg30: 0 ≤ overlap < size | k ≥ 1 | upper and lower case count the same
xg31: all vectors have the same length | an id can be unknown | k ≥ 1
xg34: a tool can be unknown or raise an error | max_steps ≥ 1
xg37: answer can have no citations | n_sources ≥ 0
xg27: every character is in the vocabulary | start + block < len(ids)
xg28: 0 < p ≤ 1 | at least one probability | params ≥ 1
xg32: r ≥ 1 | the sizes of W, A, B and x fit together
xg33: prompt_len ≥ 1 | new_tokens ≥ 1 | speeds are > 0
xg35: line can be broken JSON | the method or the tool can be unknown
xg36: preds and golds have the same length, at least 1 | extra spaces and case don't count
xg38: text comes from outside, so it can be anything | tool can be missing from the policy
xg39: a sample can have no answer | samples has at least one item
xg40: the extension can be in any case or unknown | images can be empty
xg41: T ≥ 2 | 0 < β < 1 | 0 ≤ abar ≤ 1
xi15: 0 ≤ v ≤ 255 | 0 ≤ t ≤ 1 | a colour looks like "#ff8000"
xi16: 1 ≤ quality ≤ 100 | both lists have the same length
xi17: the block is inside cur | n ≥ 1 | r ≥ 0
xi18: to_ndc never gets w = 0 | width and height are ≥ 1
xi20: vectors in one call have the same length | no vector is all zeros where a direction is needed
xi21: ms has at least one frame | fps > 0 | every frame time is > 0
xi19: w and h are ≥ 1 | n ≥ 1 | e0 < e1
xi22: masses are > 0 | 0 ≤ e ≤ 1
xi23: d and n aren't all zeros | r > 0 | spheres can be empty
xi24: 0 ≤ x1, x2 ≤ 1 | 0 ≤ x ≤ 1
xi25: 0 ≤ tx < bdx | 0 ≤ ty < bdy | 0 ≤ tid < total
xi26: 0 ≤ t ≤ 1 | no quaternion is all zeros | the axis isn't all zeros
xf42: bits ≥ 2 | xs has at least one value and can have only zeros
xf43: registers are 0 to 31 | the program has no jumps
xf44: k ≥ 1 | n ≥ 1 | outcomes can be empty
xf46: ram has at most 16 bytes | 0 ≤ ram[i] ≤ 255
xf47: |a|² + |b|² = 1 | 0 ≤ r < 1
xj1: points can have 0 or more than 3 items: then an error is raised
xj3: wpm > 0 | past can be empty | a higher priority is more important
xj4: upper and lower case count the same | names can be empty
xj9: per_person ≥ 1 | loop can be empty | two interviewers can have the same role
xj2: at least one part has time > 0 | any part can be missing
xj5: weights are > 0 | an option can miss a score: then an error is raised
xj6: all times are on the same day, in order | an event can come more than once
xj7: per_day ≥ 0 | peak_factor ≥ 1 | replicas ≥ 1
xj11: teams can be empty | a week is None for a team that hasn't adopted yet
xj12: days are ≥ 1 | capacity ≥ 0 | features are in order of priority
xj8: need ≥ 1 | a story can show values that aren't in the list | a value can have no story
xj13: severity can be unknown: then an error is raised | dates look like "2024-03-01"
xj14: before isn't 0 | steps can be empty: then an error is raised
xj10: step ≥ 1 | walk_away ≤ target | competing can be None
xj15: result can have no number: then an error is raised | limit ≥ 1
xj19: start is a date | the lists can have different lengths
xj16: any key can be missing | section names can be in any case
xj17: limit ≥ 1 | fit_lines can have the wrong number of lines: then an error is raised
xj21: any stage can be missing | dates look like "2024-10-21"
xj20: any answer can be missing | extra answers don't count
xj18: 1 ≤ rating ≤ 5 | k ≥ 1 | ratings has at least one item
xj22: timebox ≥ 0 | log and entries can be empty and in any order
`);
