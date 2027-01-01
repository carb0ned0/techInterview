// ==== dist.2pc ====
HZ("xe6",
"2PC commits only on unanimous yes; anything else (a no, a timeout) means abort. The decision goes to every participant, because a prepared participant can't finish without it. Saga compensations run in reverse order of the completed steps.",
"<code>any</code> commits as soon as one participant says yes. Sending only to yes-voters leaves a participant whose reply was lost stuck in \"prepared\" forever. Looping over <code>done</code> forwards undoes the oldest step first.",
"Use <code>all(...)</code> for the decision; call <code>p.finish(decision)</code> for every p (no condition); loop over <code>reversed(done)</code>.");
HZ("lq4",
"Saga compensations undo completed steps, newest first. The step that failed made no change, so it has nothing to undo.",
"The completed steps are exactly those before the failed index. Reverse them and take each one's compensation. If nothing failed, nothing is undone.",
"If failed is None return []. Otherwise return <code>[comp for _, comp in reversed(steps[:failed])]</code>.");
HZ("bdist-2pc-1",
"A saga runs its steps one after another and stops at the first failure.",
"Keep a list of the names that succeeded. On a failing step, report its name together with what was done so far.",
"Loop over (name, ok): if not ok return <code>(\"failed:\" + name, done)</code>; else append name. After the loop return <code>(\"done\", done)</code>.");
HZ("sd67",
"Two-phase commit decides <b>commit</b> only if every participant voted yes in the prepare phase; a no or a timeout means <b>abort</b>. Phase two sends that one decision to every participant.",
"The decision is a single all-yes check over the votes. The messages list pairs every participant (including ones that timed out) with the same decision, sorted.",
"decision = \"commit\" if <code>all(v == \"yes\" ...)</code> else \"abort\". Return <code>(decision, sorted((p, decision) for p in votes))</code>.");
HZ("sd68",
"A saga runs local steps in order. When a step fails, the steps that already succeeded are undone by their compensations in reverse order; the failed step did nothing, so it isn't undone.",
"Keep a log of what ran and a list of completed steps. At the failing index, log the failure, then one \"undo\" entry per completed step, newest first, and stop.",
"Loop with enumerate: if i == fail_at, append \"FAIL step\", extend with \"undo s\" for s in <code>reversed(done)</code>, return. Otherwise append the step to both lists. Return the log.");
HZ("bdist-2pc-2",
"Compensations undo completed steps newest first, and because they can fail too, each is retried a few times (here up to 3).",
"For each name in reverse, walk through its list of outcomes; a try past the end of the list counts as a failure. Record how many tries were used and whether it finally worked, and track whether every compensation succeeded.",
"For name in reversed(done): tries = 0, ok = False; while tries &lt; 3 and not ok: ok = tries &lt; len(res) and res[tries] == \"ok\"; tries += 1. Append (name, tries, ok); all_ok = all_ok and ok. Return (log, all_ok).");
HZ("bdist-2pc-3",
"A full saga: run the steps; on failure compensate; if a compensation still fails after its retries, a human has to fix it.",
"Combine run_steps and compensate. A \"done\" status means completed. Otherwise compensate the done list and look at the log for entries that never succeeded.",
"status, done = run_steps(steps). If done: \"completed\". log, ok = compensate(done, outcomes). If ok: \"rolled back\". Else \"stuck: \" + \", \".join of the names whose ok is False, in log order.");
HZ("lq14",
"In 2PC the coordinator's logged decision is final. Without it, participants can still reason: a commit anywhere means the decision was commit; an abort, or a participant that never prepared (so never voted yes), means commit was impossible. If everyone is merely prepared, nobody can know: that's 2PC's blocking case.",
"Work out one outcome for the whole group, in priority order: logged decision first, then \"any committed\", then \"any aborted or none\", else blocked. Everyone gets the same outcome.",
"If decision is \"commit\" → \"committed\"; \"abort\" → \"aborted\"; else seen = set(states.values()) and pick \"committed\", \"aborted\" or \"blocked\" by the rules. Return <code>{p: out for p in states}</code>.");
