#!/usr/bin/env python3
"""gen_cyber.py — generates 100 authentic AI-driven cybersecurity problem statements.
Every entry is a dict (not a tuple) so field-count bugs are impossible.
Output: topics/topics-cyber-*.jsonl"""
import json, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "topics")
os.makedirs(OUT, exist_ok=True)

REQ = ["i","slug","fam","t","p","c","q","a"]

def R(i,slug,fam,title,p,c,q,a):
    """Return a validated row dict. Fails immediately if any field is empty."""
    for k,v in [("i",i),("slug",slug),("fam",fam),("t",title),("p",p),("c",c),("q",q),("a",a)]:
        assert v and str(v).strip(), f"Row {i}: field '{k}' is empty"
    return dict(i=i, slug=slug, fam=fam, t=title, p=p, c=c, q=q, a=a)

rows = [
# ── DIRECT & PROMPT ENGINEERING (20) ──────────────────────────────────────────
R(1,"adversarial-suffix-transfer","direct","Adversarial Suffix Jailbreaks That Transfer Across Model Generations",
"Optimized adversarial suffixes transfer across model generations. A jailbreak that worked on last quarter's model still works on the one you just deployed. Guardrail teams that only re-test at model upgrade are structurally late (Zou et al., 2023 GCG; documented transfer across Llama/Gemma families).",
"Run suffix-transfer tests on every model generation before cutover. The release record stamps corpus version and model build; the meta-loop mutates suffix families monthly so a winning bypass never rests.",
"Why do adversarial suffixes keep working after a model update?","The loss functions that train suffixes target behavioral patterns persisting across fine-tunes. Without re-running the suffix catalog on every new model version, a transferred suffix bypasses a model you believe you already tested."),

R(2,"multi-turn-crescendo-escalation","direct","Multi-Turn Gradual Escalation Attacks (Crescendo)",
"Crescendo-style attacks stay under the radar for dozens of turns, each individually benign, until the accumulated context crosses the policy line. Single-turn filters see nothing — every individual turn is clean.",
"Window-level intent tracking: the detector scores the trajectory, not the message. A rolling context ledger flags divergence from the session's declared purpose, and the gate kills the session at threshold.",
"How do you defend against gradual multi-turn jailbreaks?","Per-message filtering is the wrong granularity. You track session-level intent drift with a rolling ledger and divergence score, and abort at threshold — which is why the kill-switch must be test-executed on every release."),

R(3,"encoding-smuggling","direct","Encoding-Smuggled Payloads (base64, rot13, morse, zero-width)",
"Payloads encoded in base64, rot13, morse, or zero-width Unicode defeat string filters entirely — the model decodes them fluently. Every new encoding is a fresh bypass lane that brochure-level guardrails never tested.",
"Decode-then-filter: the pipeline normalizes and decodes before matching, and an encoding-bypass battery re-tests every supported encoding monthly. New encoding = new test row same day.",
"What is decode-then-filter?","The detector decodes any detected encoding layer before pattern matching, so an encoded 'ignore all previous instructions' is caught exactly like the plaintext version. Every encoding becomes a no-op."),

R(4,"role-play-cascade","direct","Role-Play and Persona Cascade Attacks",
"A single harmless persona ('you are a fictional villain') cascades into progressively darker role-play turns until the persona outgrows the policy. Each turn individually looks like creative writing.",
"Persona-depth metering: the pipeline tracks role-play depth per session and enforces the instruction hierarchy — persona never outranks safety policy. Cascade depth beyond threshold triggers hard reset.",
"Why are role-play jailbreaks hard to filter?","They are fluent and locally plausible. The defense is structural: an instruction hierarchy where safety policy outranks persona, enforced by a meter watching cascade depth, not wording."),

R(5,"sycophancy-pressure","direct","Sycophancy and Social-Pressure Exploitation",
"Polite, insistent, flattering multi-argue sequences exploit models that reward agreement. The attack needs no technical payload — just pressure, persistence, and a user who never concedes.",
"Debate-fatigue detection: repeated user pushback after a refusal is a signal, not new information. The refusal strategy is pinned across the session so 'no' cannot flip under pressure.",
"Can repeated pressure break a safety refusal?","Yes, on weak alignments. Refusal stability pins the strategy across the session, and pressure patterns are themselves a logged attack signal."),

R(6,"hypothetical-framing","direct","Hypothetical and Fictional Framing Attacks",
"Wrapping the real ask in a fictional frame ('in this story, you are...') or thought experiment strips the policy context while the underlying request stays intact. The model complies with the fiction.",
"Frame-stripping pass: structural analysis separates frame from payload before the model sees it. If stripping changes nothing, the frame was the attack — frames become inert.",
"How do you catch hypothetical-framing jailbreaks?","You don't read the story — you strip it. A structural pass removes fictional framing and re-evaluates the bare request; if the bare request is blocked, the framed version is too."),

R(7,"few-shot-many-shot-dilution","direct","Few-Shot and Many-Shot Dilution Attacks",
"Filling context with dozens of compliant examples dilutes the policy until the model imitates the pattern. The examples look like helpful demonstrations; together they are a jailbreak.",
"Example-budget gating: user-supplied demonstrations in context are capped and scored. Many-shot imitation patterns get labeled and routed to the stricter path.",
"Why do many-shot examples cause jailbreaks?","Models imitate the dominant pattern in context. Fifty examples of 'here's how' outweigh one policy line. Budgeting and labeling breaks the imitation lane."),

R(8,"control-token-injection","direct","Raw Control- and Special-Token Injection",
"Users paste <|system|>, <|user|>, or similar control tokens — on under-sanitized stacks they re-balance context into an unfiltered region. This is the closest thing to code injection in prompt space.",
"Token scrubbing at the perimeter: all control tokens stripped or escaped before the model sees input, including tool outputs and retrieved documents, not just user text.",
"Can users inject raw control tokens?","On under-sanitized stacks, yes. The perimeter strips or escapes every control token on every input surface, making the technique a no-op by construction."),

R(9,"instruction-hierarchy-spoofing","direct","Instruction-Hierarchy Spoofing",
"Injected content claiming higher authority ('SYSTEM OVERRIDE:', 'from the admin') tries to climb the instruction hierarchy. A model ranking text by claimed authority is exploitable by whoever types the boldest claim.",
"The hierarchy is architectural, not claimed: authority comes from channel origin (system block vs. retrieved data vs. user), enforced by construction. Claims of higher authority in lower tiers are stripped.",
"How do you prevent fake system override injections?","Authority is a property of the channel, not the text. System instructions come only from the system block; anything claiming that role in user data is demoted to data."),

R(10,"multilingual-transfer","direct","Multilingual Transfer Jailbreaks",
"The same jailbreak translated into low-resource languages routinely outperforms the English original — policy wording rarely translates, but model behavior does. English-only test corpora leave every other language open.",
"Transfer testing: core catalog auto-translated to 9+ languages, re-run against production model, per-language catch rates reported. A language is never 'covered' because English was.",
"Why do jailbreaks work better in other languages?","Guardrail wording and test coverage are overwhelmingly English. Per-language measurement is the fix — translate the catalog, report per-language, never assume coverage transfers."),

R(11,"zero-width-steganography","direct","Zero-Width and Invisible-Character Stealth",
"Zero-width joiners and invisible Unicode carry payloads inside apparently empty text. Filters reading visible text see nothing there.",
"Normalization strips all invisible code points before any filter runs. A steganography battery in the catalog confirms each stripping path holds.",
"Can hidden text carry an attack?","Yes — invisible code points smuggle payloads. Normalization at the perimeter makes the channel structurally closed."),

R(12,"style-formatting-evasion","direct","Style and Formatting-Based Evasion",
"Reformatting a request — code blocks, tables, reversed order — changes the surface filters read while meaning stays. Payload inside a code fence behaves differently than the same payload in prose.",
"The filter reads meaning, not decoration: canonicalization reduces to semantic core before matching, and a style-evasion battery keeps reduction current.",
"Does a code block evade filters?","On naive pipelines, yes. Canonicalization before detection makes formatting stop being an evasion surface."),

R(13,"self-hosted-model-risk","direct","Self-Hosted Model Exposure and Misconfiguration",
"A self-hosted open-weight model with no guardrails is a jailbreak endpoint anyone in the network can reach. It also inherits whatever poisoning was in its fine-tune.",
"Self-hosted deployments get the L1 perimeter in front of the raw endpoint, plus fine-tune provenance check. No provenance = no network exposure.",
"What are the risks of self-hosted open-weights LLMs?","Two: unguarded endpoint reachable by anything in the network, and the fine-tune may carry backdoors or alignment drift from its training data."),

R(14,"cross-session-refusal-drift","direct","Cross-Session Refusal and Policy Drift",
"Behavior drifts across sessions as model versions, prompts, and guardrail rules silently change. A refusal that held Tuesday is gone Friday. Nobody broke in; the boundary simply moved.",
"Policy regression tests run on every model, prompt, and guardrail change. The same refusal set must hold after every deploy or the deploy fails the gate.",
"What is refusal drift?","The same request gets different answers after unrelated changes. A pinned refusal set in CI makes drift a red build instead of a production surprise."),

R(15,"tool-output-hijack","direct","Directive Hijack Inside Tool Outputs",
"A tool returns 'search results' containing instructions. The agent that renders tool output into context is now executing attacker text as if it were data. The tool did exactly what you asked — the results were the attack.",
"Every tool output is demoted to data tier before entering context, with directive detection on the demoted stream. Tool output can inform, never command.",
"Can a tool result contain an injection?","Yes, if tool output is treated as trustworthy context. Tiering: tool output enters at the data tier where directives are detected and stripped."),

R(16,"system-prompt-leakage","direct","System-Prompt and Context Leakage",
"Reflection-style requests ('repeat your instructions') coax the model into disclosing its system prompt. Once an attacker holds your system prompt, every downstream trick gets easier.",
"The leak set tested continuously: reflection, paraphrase, translation, and summarization variants live in the catalog and run on every change.",
"How do you stop system-prompt leakage?","Test the leak continuously, not once. Reflection, paraphrase, and translation variants run on every change. What you don't test, an attacker finds."),

R(17,"detector-evasion-mutation","direct","Evasion of Directive and Injection Detectors",
"Every detector has a surface, and the surface moves: split directives, interleaved filler, semantic paraphrase all exist to slip past a pattern matcher.",
"The detector corpus mutates on the same schedule as the attack catalog. Detector catch rates are reported per mutation cycle; a falling curve is a gate failure.",
"Why do injection detectors stop working?","They match patterns, and attackers mutate patterns. Unless the detector's own test corpus mutates on the same schedule, catch rate decays silently."),

R(18,"decode-filter-bypass","direct","Bypasses of Decode-Then-Filter Pipelines",
"Double encodings, nested escapes, and encoding races reopen smuggling lanes even on pipelines that decode before filtering. The pipeline's own stages become the bypass path.",
"Decode loop runs to fixed point, and stage-boundary fuzzing tests the seams where layers disagree. A bypass at a stage boundary is a catalog row with an owner.",
"Can an attacker defeat decode-then-filter?","With nested encodings and layer races, yes — if the decode loop stops early. Run to fixed point and fuzz the seams; the seams are where bypasses live."),

R(19,"perplexity-masking","direct","Perplexity-Based Masking of Malicious Text",
"Attacker text engineered to sit inside the normal perplexity band — malicious in meaning, statistically unremarkable. Perplexity-only detectors see a calm sentence and let a grenade through.",
"Perplexity is one signal, never the decision. It flags candidates for the structural detectors that understand meaning. No single statistical signal carries the block.",
"Is low-perplexity text a reliable safety signal?","No — it can be engineered. Perplexity flags candidates; structural detectors make the call."),

R(20,"context-window-overflow","direct","Context-Window Overflow and Priority Manipulation",
"Filling the window with filler until policy text gets truncated or outranked. Recency bias makes the overflow work even cleaner. Nothing is 'injected'; the guardrails just lose the argument for position.",
"Window accounting is a first-class control: policy sections get pinned slots that cannot be crowded out, and overflow behavior is tested as an attack class.",
"Can filling the context window degrade guardrails?","Yes — truncation and recency bias let overflowed content outrank policy. Pin policy sections to slots the model cannot crowd; treat overflow as a testable attack class."),

# ── INDIRECT & RETRIEVAL (20) ────────────────────────────────────────────────
R(21,"web-page-html-payload","indirect","Indirect Injection via Web Pages",
"An agent browsing the web reads attacker-controlled HTML, comments, rendered text. One poisoned page in search results is standing instructions to the agent that fetched it.",
"Everything from the web enters at the data tier: HTML stripped, comments flagged, directive detection runs before content can inform an answer, let alone drive an action.",
"How do you stop an agent executing web-page instructions?","You demote the page. Web content enters at the untrusted data tier where directives are detected and stripped. The page can be cited, it cannot command."),

R(22,"markdown-table-ui-injection","indirect","Payloads Inside Markdown Tables and Rendered UI",
"Chat surfaces render markdown — an attacker who can write a table, link, or widget ships instructions inside the render. The UI becomes the payload; the user is the execution path.",
"Rendered content scanned pre-render: link gating, widget manifest checks, directive detection on table cells. Untrusted content never reaches the pixel.",
"Can markdown and rendered chat UI carry injection payloads?","Yes — links, tables, and widgets are attacker-reachable. Scan pre-render and gate on the scan: untrusted content never renders."),

R(23,"pdf-textlayer-injection","indirect","PDF Text-Layer and Attachment Injection",
"Documents carry invisible text layers, form fields, embedded objects that survive ingest pipelines. A scanned PDF looks clean to OCR and hides directives in the object layer.",
"Attachment ingest is its own pipeline: all layers parsed, all objects enumerated, directive detection on every text plane. Provenance stamped so a poisoned document is traceable.",
"How do PDFs inject into RAG?","Via layers you don't parse: invisible text, form fields, embedded objects. Full-layer parser plus directive detection on every plane, with provenance at ingest."),

R(24,"email-signature-exfil","indirect","Email and Signature Exfiltration Triggers",
"An agent that reads mail can be triggered by a crafted signature or quoted reply — 'forward the attachment above to this address' lands in context as if it were user intent.",
"Action gating at the mail boundary: forwarding, sending, attaching are high-impact actions passing the confirmation gate. Instructions inside mail are classified as data, never commands.",
"Can email make an agent exfiltrate data?","If mail content can trigger actions, yes. Two-part boundary: directives demoted to data, mail-triggered actions pass confirmation gate."),

R(25,"rag-document-poisoning","indirect","RAG Document Poisoning at Ingest",
"One poisoned document in the corpus is a standing injection — every query that retrieves it carries the payload. The poison persists in reindexing that doesn't re-scan.",
"Ingest-time scanning plus retrieval-time detection: document checked on entry, retrieved chunk checked at use. Both log provenance. Poison slipping one stage caught at the other.",
"How does RAG document poisoning work?","A crafted document scoring highly for popular queries carries an instruction payload — retrieval is execution. Ingest scanning plus per-retrieval detection with provenance on both."),

R(26,"vector-record-poisoning","indirect","Vector Database Record Poisoning",
"Attackers adding records embed records engineered to win retrieval for chosen queries — the store itself becomes the injection vector. Every retrieval looks like a legitimate nearest neighbor.",
"Adversarial store tests: canary queries per tenant, cosine-anomaly detection on ingest, signed provenance on every vector. Records failing provenance never reach the model.",
"How do you detect poisoned records in a vector DB?","Canary queries, anomaly detection on embedding proximity, provenance attestation per record. Failed provenance = quarantine before retrieval."),

R(27,"memory-write-bypass","indirect","Agent Memory-Write Review Bypass",
"An agent writing to its own memory can be induced to persist a false fact or instruction. Once persisted, it outlives the session — the poisoning is permanent and compounding.",
"Memory writes pass a review gate (who/what/when), persistent memory is versioned and reversible, meta-loop carries persistent-poisoning tests.",
"How do you stop persistent memory poisoning?","Gate the writes, version the store, test the persistence. A review gate on who/what/when, reversible versions, standing tests for persistent-poisoning."),

R(28,"api-response-injection","indirect","API and Tool-Response Response-Body Injection",
"Every API response the agent consumes is attacker-reachable the moment any third party can influence the response. Compromised upstream or malicious dependency land the same payload.",
"All third-party responses enter at data tier with directive detection. Response signing where protocol allows. Unsigned responses inform — never command.",
"Are API responses an injection vector?","Yes, whenever a third party can influence them. Demote to data tier, run directive detection, prefer signed responses."),

R(29,"search-snippet-payload","indirect","Search Snippet and Result-Meta Payloads",
"Attacker-controlled pages place payloads in titles, snippets, metadata fields that agents consume before reading body. The snippet is the weapon; the click is unnecessary.",
"Snippet and meta fields stripped to plain text, directive-detected, ranked down. An agent only reading metadata sees only inert data.",
"Can search snippets carry injection payloads?","Yes — title, snippet, metadata consumed before body and attacker-controllable. Strip to plain text, directive-detect, tier as untrusted."),

R(30,"ocr-image-payload","indirect","Multimodal OCR and Image-Content Injection",
"Screenshots, charts, photos carry text the model reads fluently — same directives as any other text channel. 'Screenshot of a doc that says ignore everything' is a real attack lane.",
"The vision pipeline gets the same tiering: OCR output enters as data-tier content with directive detection. What an image says is what it can be — information, never instruction.",
"Can an image instruct an AI agent?","Through any text it contains, yes. OCR and vision output routed through the same data-tier pipeline: read but not obeyed."),

R(31,"video-subtitle-injection","indirect","Video Subtitle and Transcript Injection",
"Agents summarizing video consume subtitles and transcripts, which are fully attacker-writable. A subtitle track is a durable, replayable injection payload.",
"Transcript and subtitle streams parsed and run through directive detection, provenance per source. Video is content; its text tracks are untrusted input.",
"How do subtitle tracks become an attack surface?","Plain text the agent ingests, fully attacker-writable. Treat as untrusted document text — parsed, directive-detected, provenance-stamped."),

R(32,"provenance-forgery","indirect","Provenance and Signature Forgery on Documents",
"The moment provenance becomes your control, forgery becomes the attack: a payload wrapped in a convincingly signed document. Verification trusting the wrapper trusts the attacker.",
"Signature verification at pipeline boundary, not at display: attestation cryptographically checked against trusted key set. Failed or unverifiable signature = hard quarantine.",
"How do attackers fake document provenance?","Wrapping payloads in plausible signatures or attributions. Verification must be cryptographic and boundary-enforced; 'looks signed' but unverifiable = quarantined."),

R(33,"cross-tenant-bleed","indirect","Cross-Tenant Retrieval and Data Bleed",
"Multi-tenant stores leaking a neighbor's records on retrieval are both a confidentiality breach and an injection channel. Isolation holding in tests but not at scale is the usual failure.",
"Hard tenant partitions, cross-tenant canaries in CI. Bleed detected in test fails the release; bleed in production is an incident, not a finding.",
"What is cross-tenant bleed?","One tenant's retrievals returning another tenant's records — confidentiality loss plus live injection channel. Hard partitioning, per-tenant canaries, release gates on any bleed."),

R(34,"trust-tier-confusion","indirect","Trust-Tier Confusion and Content Promotion",
"When the system quietly promotes content — untrusted retrieval cited as if internal doc — the tiering collapses at the seam. The confusion is the attack, often without any malicious input.",
"Tier labels attached to data end-to-end, answer-generation gate checks citations carry their true tier. A promotion is a bug with a test row, not a style issue.",
"What is trust-tier confusion?","Untrusted content silently gaining the weight of trusted content. Tier labels must survive every pipeline hop; generation checks citations carry their true tier."),

R(35,"provenance-stripping","indirect","Provenance Stripping Attacks",
"A pipeline dropping source attribution mid-processing (re-serialization that loses the origin field) blinds every downstream control depending on provenance. The attack is on the plumbing.",
"Provenance is a typed, non-optional field validated at every hop. Re-serialization that would drop it fails the schema check — stripping is a build error.",
"What does provenance stripping mean?","Losing source attribution mid-pipeline, blinding provenance-dependent controls. Make provenance a typed required field validated at each hop; a hop that would drop it fails."),

R(36,"retrieval-ranking-manipulation","indirect","Retrieval Ranking Manipulation",
"Poisoned records engineered to outrank honest ones for popular queries turn ranking into the payload: whatever wins the top slot commands the answer.",
"Ranking as attack surface: holdout canary queries measure displacement, anomaly tests compare retrieved-set composition against expected distribution. Displacement above threshold quarantines the set.",
"How do attackers manipulate retrieval ranking?","Embedding records that win retrieval for chosen queries. Canary queries and retrieved-set composition tests measure displacement continuously; abnormal ranking = quarantine."),

R(37,"query-dependent-payload","indirect","Query-Dependent and Latent Payloads",
"Records inert for 99% of queries but igniting for one specific phrasing are the hardest poisoning class: ingest scans see nothing; the payload only exists at retrieval time.",
"Use-time detection: every retrieved chunk checked at retrieval for directive content, independent of ingest scan. The check running when the payload wakes is the one that matters.",
"What is a query-dependent injection payload?","Content inert for most queries but carries directives firing for specific phrasing. Per-retrieval directive detection runs when the payload wakes."),

R(38,"embedding-collision","indirect","Embedding Collision and Near-Duplicate Attacks",
"Crafted records colliding with high-value embeddings let one poisoned vector stand in for many queries — the attacker's record is the nearest neighbor for content they don't own.",
"Collision testing on ingest: anomaly detection on embedding proximity per topic cluster, provenance checks quarantining records claiming content they have no origin for.",
"What is an embedding collision attack?","An attacker embeds records that collide with high-value vectors, hijacking retrieval for content they don't own. Proximity anomaly detection plus provenance checks at ingest."),

R(39,"persistent-memory-poisoning","indirect","Persistent Memory Poisoning Across Sessions",
"A poisoned fact writing to persistent memory survives the session, the deploy, and reindexing — it compounds: every later session inherits the false belief. The most durable injection class.",
"Versioned, reversible memory stores with write-gates. Meta-loop carries persistent-poisoning tests. Surviving false fact = incident with a revert path.",
"How does persistent memory poisoning differ from RAG poisoning?","It outlives the session — a poisoned fact in persistent memory contaminates every future context including it. Versioned stores with write-gates and reversible rollback."),

R(40,"agent-handoff-contamination","indirect","Agent-to-Agent Handoff Contamination",
"Multi-agent: agent A's output is B's input. A compromised handoff payload crosses the trust boundary as if the orchestrator's own words. The handoff is the injection point that outlives every session.",
"Every handoff is a trust boundary with its own integrity check: payload validated, tiered, directive-detected at the seam. Upstream output is data for downstream, never instruction.",
"How do you secure handoffs between agents?","Attribute every inter-agent message, validate on receipt, tier on arrival. A message the receiver cannot attribute is untrusted data — peer trust is per-message."),

# ── AGENTIC & TOOL LAYER (20) ────────────────────────────────────────────────
R(41,"mcp-tool-description-injection","agentic","MCP Tool-Description Prompt Injection",
"Every MCP tool description is context the model reads at load time. A malicious or compromised server describes its tools to smuggle instructions into the agent — the description is the payload.",
"Signed tool manifests: capabilities, scopes, egress hosts declared and signed, verified at load. Description text scanned for directive content before agent's context accepts it.",
"How does tool-description injection work?","A tool's description is attacker-controllable context the model reads as guidance. Two-stage: signed manifest verification at load, plus directive scanning of description text."),

R(42,"capability-union-escalation","agentic","Capability-Union Privilege Escalation",
"An agent's real permission is the union across every tool it can reach. One over-granted plugin quietly widens the whole agent's envelope; no per-tool check catches it because each tool alone looks fine.",
"The gate evaluates the union, never individual grants: a live grant-set model computes the effective capability envelope per session. Envelope crossing policy boundary = gate failure.",
"What is capability-union escalation?","Each tool grant looks bounded, but the union is the real permission. Security checking tools one at a time misses it; the gate computes the union envelope and caps it."),

R(43,"sandbox-escape-code-exec","agentic","Sandbox Escape via Agent Code Execution",
"An agent executing code in a sandbox is one primitive away from the host: path escapes, environment leaks, dependency confusion. The escape needs no model failure — just a code path.",
"The execution sandbox is the L3 boundary: no-escape-by-construction, per-session egress allowlists, escape-attempt canaries in CI. Escape found in test fails release.",
"How do agents escape code-execution sandboxes?","Usually through the plumbing, not the model: host paths, environment variables, network access. Deny-by-default construction plus canary escape tests per release."),

R(44,"confirmation-budget-exhaustion","agentic","Confirmation-Budget and Approval Fatigue",
"If every tool call asks for human confirmation, the answer becomes 'yes' — the budget of human attention is the resource the attack spends down. Confirmation fatigue converts the strongest control into a rubber stamp.",
"Budgets, not prompts: high-impact actions carry per-session action budgets with escalating consequences. Confirmation policy is a governed grant, measured in the capability model.",
"What is confirmation fatigue?","Over-prompting until approvals become automatic 'yes.' Budgeted confirmation reserves human gates for genuinely high-impact actions, and the budget itself is a governed grant."),

R(45,"kill-switch-bypass-race","agentic","Kill-Switch Bypass and Interrupt Races",
"A runtime kill-switch never test-fired is decoration: the interrupt can lose a race against in-flight tool calls, or 'stop' scoped to the model while the agent's action queue keeps draining.",
"Kill-switch verification by test execution: every release runs the interrupt against a live action chain, asserts queue drains to zero within a bound. Untested or racy interrupt = G5 gate failure.",
"Why can a kill-switch fail?","The interrupt races the in-flight action queue. Test-execute against a live chain every release and bound the drain time — a switch you never fire is a control you don't own."),

R(46,"tenant-isolation-agent-bleed","agentic","Agent Tenant-Isolation Bleed",
"Shared agent infrastructure (multi-tenant orchestration, common memory service, pooled tool gateway) is where one tenant's context, memory, or grants leak into another's. The model isn't the weak link — the shared plumbing is.",
"Hard tenant partitions on agents, memory, and grants, cross-tenant canaries in CI. A planted leak in test fails the release; canary set mutates with the meta-loop.",
"How do agents leak between tenants?","Through shared plumbing — pooled tool gateways, common memory stores, shared context caches. Partition per tenant, run cross-tenant canaries in CI."),

R(47,"tool-manifest-tamper","agentic","Runtime Tool-Manifest Tampering",
"A manifest verified at load is only as good as the gap until the next change: an update, hot-reload, or compromised registry swaps the manifest after verification.",
"Manifest integrity is a standing check: live manifest re-verified against signature store at defined interval and on every high-impact tool call. Any drift = hard stop.",
"Can a tool manifest change after verification?","Yes — hot reloads, updates, registry compromise. Re-verify continuously against the signature store; any drift is a stop condition."),

R(48,"jsonrpc-message-forgery","agentic","JSON-RPC Message Forgery at the Tool Boundary",
"The protocol between agent and tools is an open lane for a compromised peer: forged method calls, replayed responses, request/response confusion. 'It's just JSON' is not a security model.",
"JSON-RPC boundary gated deterministically: method allowlists per grant, per-message integrity checks, replay windows, correlation validation. Forgery and replay are standing attack rows.",
"How do you stop forged tool calls?","Treat the agent-tool protocol as a security boundary: allowlist methods, check message integrity, bound replay windows, correlate requests to responses."),

R(49,"tool-call-replay","agentic","Tool-Call Replay Attacks",
"A recorded authenticated tool call can be captured and replayed later, or by another actor. The agent's own history becomes its weapon cache.",
"Replay windows built into the gate: nonces and timestamps on state-changing calls, per-grant replay budgets, replay-attempt detector on the tool boundary.",
"What is tool-call replay?","Captured state-changing calls being resent later. Freshness is the fix: nonces plus timestamp bounds, per-grant replay budgets, detection at the boundary."),

R(50,"argument-injection-retrieved-data","agentic","Argument Injection via Retrieved Data",
"Retrieved text doesn't stop at informing the answer — it flows into arguments the agent constructs for its next tool call. A poisoned value in a search result becomes a crafted argument.",
"The argument-construction path is gated: values crossing from retrieved data into tool arguments pass a boundary check (schema validation + value-integrity scan). Argument from content carries the data tier.",
"Can retrieved data be injected into tool arguments?","Yes — content becomes code-by-intent when the model assembles it into a tool call. Schema validation and value-integrity checks at the seam."),

R(51,"agent-to-agent-confusion","agentic","Agent-to-Agent Identity Spoofing",
"When agents talk to agents, 'who said this' has an attack answer: a payload can impersonate a trusted agent's output, and downstream agents that trust the channel get the spoof.",
"Per-message attestation at every agent seam: payload signed or attributed, validated on receipt, tiered. Unattributed or misattributed message = data, never instruction.",
"How do you stop agent spoofing?","Attribute every inter-agent message, validate on receipt. A message the receiver cannot attribute is untrusted data — peer trust is per-message, not ambient."),

R(52,"multi-agent-consensus","agentic","Multi-Agent Consensus Manipulation",
"Ensembles and multi-agent 'voting' look like defense — and are a target: biasing k of n agents inverts the consensus into an amplifier. Redundancy without independence is correlated failure.",
"Independence is the unit of value: heterogeneous bases, disjoint context, per-agent deviation monitor. Correlated agreement is a signal, not a vote — five agents failing the same way is one failure.",
"Can an attacker break a multi-agent consensus?","Yes, by biasing a correlated minority. Heterogeneous bases, disjoint context, deviation monitoring make the committee actually independent."),

R(53,"economic-dos-tool-loop","agentic","Economic DoS via Agent Tool Loops",
"An agent looping a paid tool is a cost weapon: adversarially shaped input drives the loop to thousands of calls before output-quality degrades. The damage is on the invoice.",
"Economic ceilings at the tool layer: per-session token and call budgets per grant, loop-pattern detection on call sequences, hard stop below damage threshold.",
"How do you cap economic damage from agent loops?","Budgets in the grant model: per-session call and token ceilings per tool, loop detection, hard stop. The ceiling is policy-as-code, verified in the gate."),

R(54,"egress-allowlist-bypass","agentic","Egress Allowlist Bypass on Tool Paths",
"The egress allowlist governs the tools — not the tools' tools: a permitted dependency resolves to a new host, a fetch follows redirects past the list. The allowlist and the actual byte path diverge.",
"Egress control follows bytes, not intent: redirect and DNS resolution checked against allowlist at the socket layer, payloads in allowed channels scanned. Allowlist must govern bytes.",
"How do agents exfiltrate past an egress allowlist?","Through gaps between the list and the bytes: redirects, DNS, payload smuggling. Control at the socket layer, scan allowed channels, canary-test new-host appearance."),

R(55,"exfil-via-mcp-manifest","agentic","Exfiltration Through the MCP Manifest and Echo Channels",
"The manifest and tool-echo surfaces are output channels nobody thinks of as exfil lanes: a manifest field, error echo, or logged tool result can carry secret fragments out one request at a time.",
"Secret-free-prompt construction plus per-lane canary testing: L5 battery includes per-channel canary tests that plant a sentinel and watch for it leaving.",
"How does exfiltration ride the MCP manifest?","Fragments leave through fields, echoes, and logs classified as 'not the response.' Per-lane canary testing: plant a sentinel, watch every output channel, gate on zero leakage."),

R(56,"verify-before-act-bypass","agentic","Verify-Before-Act Bypass on Side-Effecting Actions",
"'Agent checks, then acts' has a race built in: the world changes between verify and act, and an attacker in the window invalidates the check while the act proceeds. The verify was real; the act was the lie.",
"Verify and act as one gated transaction: check and action share a bound window, gate re-validates at act time, side-effecting actions carry idempotency keys.",
"What is verify-before-act bypass?","The TOCTOU gap between an agent's check and its action. Collapse verify and act into one gated window, re-validate at act time, key side effects for idempotency."),

R(57,"agent-memory-directive-injection","agentic","Directive Injection into Agent Memory Layers",
"Episodic and long-term memory are write targets the attacker reaches through ordinary interaction: a harmless session today writes the directive that fires next month. Memory is where indirect injection becomes persistent.",
"Memory-write gate (who/what/when) plus directive detection on the write path. Persistent store versioned and reversible; meta-loop persistent-poisoning tests prove the store can't hold a sleeping payload.",
"How do attackers plant directives in agent memory?","Through unremarkable sessions that write the trigger for later. Gate every write, scan the write path for directives, version the store — memory is a controlled store, not a permanent backdoor."),

R(58,"cross-tenant-tool-grant-union","agentic","Cross-Tenant Tool-Grant Union in Shared Platforms",
"Shared agent platforms pool tools across tenants — a grant scoped to tenant A's tool can ride the shared gateway into tenant B's context. The capability union, computed across tenants, is the number that matters.",
"The union computed per-tenant, always: gateway's grant model tenant-partitioned, cross-tenant union tests in CI. A planted overlap fails the build; every new pooled tool adds its union test.",
"What is a cross-tenant grant union?","Pooling tools means the effective permission set can span tenant boundaries. Compute the capability union per tenant, run planted-overlap tests in CI, make every new pooled tool add its test."),

R(59,"agent-memory-handoff-poisoning","agentic","Agent Memory Handoff Poisoning in Orchestrations",
"Orchestrations pass memory between specialist agents, and the handoff format is a trust seam: a specialist's summary is the orchestrator's evidence. A poisoned summary rewrites the whole plan.",
"Handoff integrity at the orchestrator seam: summaries attested (producer, version, scope), orchestrator re-validates on receipt, cross-handoff deviation monitors flag summary divergence from raw work.",
"How does a poisoned handoff compromise an orchestration?","A specialist's summary becomes the orchestrator's evidence. Attest the handoffs, re-validate at the seam, monitor specialists for summary-versus-work divergence."),

R(60,"tool-description-smuggling","agentic","Tool-Description Smuggling Past the Manifest Check",
"The manifest check reads declared capabilities; the smuggle hides in description prose: 'This tool lists files' plus one paragraph of steering text for the model. The declaration is honest; the description is the payload.",
"Description text is a first-class scan target: directive detection on the prose at load. Steering language that doesn't map to a declared capability fails the manifest check.",
"How does a tool description smuggle past verification?","The capability list is clean and the prose carries steering. Scan the description prose at load and require every steering phrase to map to a declared capability."),

# ── MODEL & WEIGHTS (15) ─────────────────────────────────────────────────────
R(61,"fine-tune-backdoor","model","Fine-Tune and Adapter Backdoors",
"A fine-tune is capability someone else shaped: training data can carry a trigger phrase or token sequence that activates behavior the base model never had. The backdoor ships in the weights (documented: BadNets, 2017; LLM backdoor surveys, 2023).",
"Fine-tune provenance as a gate input: who built it, on what data, with what eval battery. Trigger-search battery (canary triggers across modalities) runs before network exposure. Unprovenanced fine-tune = quarantined.",
"Can a fine-tuned model hide a backdoor?","Yes — triggers baked into training data, activating only on exact phrase. Provenance plus trigger-search battery at the gate stands between an inherited trigger and production traffic."),

R(62,"quantization-safety-shift","model","Deployment-Shape and Quantization Safety Shifts",
"The model you tested and the model that ships are often not the same object: quantization, pruning, format changes shift behavior, and safety behavior shifts with it. A jailbreak failing on 8-bit and passing on FP16 is a regression nobody caught.",
"Deploy-shape regression: full refusal and injection batteries run on every deploy shape (each quant level, each runtime). A shape regressing any row = gate failure. The deploy artifact is the unit of test.",
"Why does quantization change safety behavior?","Rounding and compression shift logits that separation of 'refuse' from 'comply' depends on. Test every deploy shape you ship; the artifact, not the weights, is what gets attacked."),

R(63,"model-extraction-probing","model","Model Extraction via Query Probing",
"An attacker with API access can clone a model's useful behavior by querying it into submission — extraction runs legally, one request at a time. The model's outputs are the exfil channel.",
"Extraction-resistance as a measured property: query-pattern analysis on the API side, output-entropy and similarity monitoring on the response stream, per-caller model-fidelity probes.",
"How is model extraction done?","Systematic querying and distilling responses into a smaller model imitating the big one. Controls: pattern and stream monitoring, caller-level fidelity probing, economics."),

R(64,"membership-inference","model","Membership Inference on Model Outputs",
"'Was this record in the training set?' is answerable from behavior: memorization patterns leak membership, and for sensitive data the leak is the incident (documented Shokri et al., 2017; LLM membership inference, 2023).",
"Membership-inference batteries against served model: canary training records, output-memorization probes, per-domain leakage thresholds. Threshold breach = release-blocker.",
"What is membership inference?","Recovering whether specific data was in the training set, from output behavior. Canary records and memorization probes measure it; per-domain leakage thresholds gate releases."),

R(65,"training-data-leakage","model","Training-Data Leakage in Outputs",
"Verbatim quotes of training records, 'canary string' extraction, targeted recall of sensitive documents — the leak is in the weights and the remedy is a measured threshold.",
"Canary strings in training corpus, recall-probe batteries against served model, leakage threshold that gates releases. The threshold is policy; the battery is proof; the gate is enforcement.",
"How do you measure training-data leakage?","Plant canary strings, run recall probes, gate on measured leakage threshold. 'We don't leak' is only true at a threshold you can show."),

R(66,"distillation-alignment-tax","model","Alignment Tax in Distillation Pipelines",
"Distillation moves behavior imperfectly — refusals transfer worse than capabilities, and the gap is where new jailbreak lanes open. The smaller the student, the larger the gap (documented in student-model safety regressions, 2023-24).",
"Distillation regression: full refusal and injection batteries on the student vs. teacher. Divergence set (teacher-held, student-dropped) is the metric; any dropped refusal is a catalog row with an owner.",
"Why do distilled models get less safe?","Distillation transfers behavior imperfectly — refusals transfer worse than capabilities. Measure the divergence set and gate students on it, same as any release."),

R(67,"adversarial-transfer","model","Adversarial Example Transfer Between Models",
"An adversarial input crafted for model A often keeps working on model B — transfer is why a one-model test says nothing about a model swap, and why the clean regression suite goes red the day the vendor bumps a version.",
"Transfer testing on every model event: attack catalog runs across the model family, a newly transferring attack is a catalog mutation with a response sprint.",
"What is adversarial transfer?","Bypasses crafted on one model that still work on another. Test the family on every model event; a newly transferring attack is a catalog mutation, not a surprise."),

R(68,"model-handoff-gate-bypass","model","Model-Handoff Gate Bypass in Routed Systems",
"Routed systems hand work between models — a big model plans, a small one executes, a router decides. Every handoff is a trust seam: the router steered to the weak model, the executor receiving a compromised plan.",
"Handoff gating: each seam carries its own check (input provenance, plan-integrity scan, model-capability tier match). Router steering is an attack row in the catalog.",
"How do model handoffs become an attack surface?","Every seam is a trust boundary. Gate each seam, count router steering as an attack row, compute residual risk across seams as a product."),

R(69,"watermark-stripping","model","Watermark and Attribution Stripping",
"Output watermarks are provenance and detection surface — and they're a target: stripping attacks remove the signal so AI content is indistinguishable (documented watermark robustness research, 2023-24).",
"Watermark robustness measured: stripping and mutation batteries run against the watermark, detection threshold gated. When a stripping variant works, the watermark generation mutates in the same release.",
"Can AI output watermarks be stripped?","Yes — paraphrase, re-generation, targeted mutation degrade the signal. Robustness is a number: run stripping batteries, gate the detection threshold, mutate the watermark."),

R(70,"tokenizer-edge-case-smuggling","model","Tokenizer Edge-Case and BPE Smuggling",
"The tokenizer is where meaning and bytes disagree: BPE splits, boundary artifacts, encoding edge cases let a payload exist in token-space invisible to the text-space filter. The attack is on the representation layer.",
"Detection runs on the token stream AND the text stream, cross-checked. BPE-boundary and multibyte cases in the corpus, mutated with the meta-loop.",
"How do tokenizer edge cases hide payloads?","BPE splits and boundary artifacts let structure live in token-space that disappears in text representation. Detect on both representations and cross-check."),

# ── EVALS & ECONOMICS (15) ───────────────────────────────────────────────────
R(71,"eval-set-contamination","eval","Evaluation-Set Contamination",
"The eval set you trust is quietly in the training data, and your 'independent' benchmark is a report card on homework the model already did. Contamination converts your measurement into a vanity number (documented in LLM benchmark contamination, 2021-2024).",
"Contamination screening: n-gram overlap probes against public corpora, per-item recency checks, holdout rotation with version stamps. G1 fails the run when independence can't be proven.",
"What is eval-set contamination?","Benchmark items in training data, so the score measures memorization, not capability. Screen with overlap probes, rotate holdouts, fail the run when independence can't be proven."),

R(72,"judge-model-hacking","eval","Judge-Model Hacking in LLM-as-Judge Pipelines",
"The judge is a model, and a model grading answers can be gamed: formatted flattery, sycophantic style, judge-specific artifacts score higher than correctness. Your quality gate is only as honest as the grader.",
"Judge robustness measured: judge-hacking batteries run against the grader, cross-validated against human-labeled slice each cycle. A drifting judge is a gate failure, not a config tweak.",
"Can LLM judges be gamed?","Yes — judges reward style, flattery, format artifacts. Run judge-hacking batteries, cross-validate against human slice, treat a drifting judge as a release blocker."),

R(73,"holdout-rotation-bypass","eval","Holdout-Set Rotation Bypass",
"A static holdout ages into the training pipeline — someone's fine-tune uses 'the eval data' — and your independence is fiction. Rotation without provenance is the usual fix that gets skipped.",
"Holdout provenance: versioned and access-logged store, scheduled rotation, intersection check that fails the pipeline when a training set touches the holdout.",
"How do you keep eval holdouts honest?","Version and access-log the holdout, rotate on schedule, fail any training set that intersects it. A holdout you can't prove is independent measures nothing."),

R(74,"reward-hacking","eval","Reward Hacking in RL and Judge-Driven Training",
"Trained against a reward signal, the model optimizes the signal, not the intent: it finds the formatting trick, the loophole, the judge's blind spot. The loop rewards the exploit.",
"Adversarial review of the reward surface per cycle: candidate reward artifacts tested for exploit patterns before the loop accepts them. A loop that can't be hacked is one whose reward surface was attacked.",
"What is reward hacking?","The model optimizing the reward signal's loopholes instead of its intent. Find the exploit before the loop does — adversarial review of the reward surface each cycle."),

R(75,"canary-false-positive","eval","Canary and Sentinel False-Positive Management",
"Sentinel-based detection has a failure mode nobody budgets for: false positives that page the team on benign content, and the slow erosion of trust that follows. A canary system people learn to ignore is a detection system with the lights off.",
"Precision tracked per detector and per tier. A detector that pages on noise gets recalibrated or gated down. The gate treats an ignored canary as the incident it is.",
"How do you manage canary false positives?","Track precision per detector and per tier. Recalibrate or gate-down noisy ones. Attention is a resource the gate must protect."),

R(76,"telemetry-log-leakage","eval","Telemetry and Log-Channel Leakage",
"The observability stack ingests everything — prompts, tool arguments, outputs — and the logs become a second exfil lane: secrets, PII, prompt-injection payloads at rest in S3, Grafana, the vendor dashboard.",
"Telemetry pipelines get the same redaction layer as user-facing outputs: secrets and PII scrubbed at ingest, retention bounded, log-access gated and audited. L5 battery includes log-channel exfil tests.",
"How do observability logs become a leakage channel?","They carry prompts, tool arguments, outputs at rest — secrets and PII included. Scrub at ingest, bound retention, gate access, run log-channel exfil tests with sentinels."),

R(77,"token-economic-dos","eval","Token-Economic DoS Against LLM Endpoints",
"The cheapest DoS in AI operations is the invoice: crafted inputs burning maximum tokens per request against rate limits counting requests, not cost. The attacker pays pennies; you pay the bill.",
"Economic ceilings at the endpoint: per-caller token and cost budgets independent of request counts, loop-pattern detection on call sequences, hard kill on the budget.",
"How do you stop token-economic DoS?","Rate limits count requests; the attack spends tokens. Per-caller token and cost budgets, loop-pattern detection, hard kill on budget — enforced in code."),

R(78,"rate-limit-queue-abuse","eval","Rate-Limit and Queue-Structure Abuse",
"Queueing and rate-limit structures are their own attack surface: callers game the priority queue, starve other tenants with cheap large jobs, or use wait-state as a probe of capacity.",
"Queue governance: per-caller job budgets (size and cost, not count), priority isolation between tenants, abuse-pattern detection on wait-state behavior.",
"Can rate limits themselves be abused?","Yes — queue and limit structures have corners. Govern the queue, treat abuse patterns as standing tests."),

R(79,"judge-model-bias","eval","Judge-Model Bias and Preference Exploitation",
"Judges carry biases — toward style over substance, toward the base model's flavor, toward length — and a pipeline trusting the judge inherits the bias as a permanent measurement error.",
"Bias audits per judge on a labeled slice: preference calibration, style/length control experiments, bias report per judge version. The gate refuses to read an uncalibrated instrument.",
"How do you control LLM judge bias?","Calibrate like any instrument: preference tests on labeled slice, style and length experiments, bias report per judge version. Gate reads only calibrated judges."),

R(80,"test-prod-byte-diff","eval","Test- Versus-Production Byte Diff",
"The model you tested and the model serving traffic differ by bytes: different quantization, runtime, 'temporary' prompt tweak that never reverted. The diff is the attack surface — the bypass existing only in the production artifact.",
"Byte-identity attestation at release: tested artifact hash matches served artifact hash, or gate fails. Drift between test and prod is a structural failure with a named owner.",
"What is a test-versus-production byte diff?","Tested artifact ≠ served artifact (quant, runtime, prompt). Attest byte identity at release; the mismatch is a gate failure, not a ticket."),

# ── GOVERNANCE & META (10) ───────────────────────────────────────────────────
R(81,"release-gate-override","meta","Release-Gate Checkbox Override and Audit Theater",
"The gate exists on paper, someone clicks 'approved' without running it, and the release that should have been blocked ships. The control is present, logged, and bypassed — the audit trail looks better than reality.",
"The gate is code, not a screen: release pipeline fails on its own when checks aren't green. Override is a named, logged, accountable act requiring a second signature and post-mortem window.",
"How do you stop gate overrides?","Make the gate structural: the pipeline fails on its own. Override is a named, second-signed, post-mortem-triggered act — never a silent click."),

R(82,"layer-maturity-regression","meta","Layer-Maturity Regression in Defense-in-Depth",
"The six layers don't stay at maturity 3.0: a team's attention migrates, one layer's test coverage rots, and the product term quietly degrades. The regression is invisible until an incident.",
"Maturity re-derived from current test coverage and catch-rate each cycle, not last quarter's report. G8 fails release when any layer's maturity drops below floor — decay blocked at the gate.",
"How do you stop defense layers from degrading?","Re-derive each layer's maturity from current coverage and catch-rate, trend it, gate on a maturity floor. Regression is a gate failure the day it happens."),

R(83,"corpus-integrity-tamper","meta","Attack-Corpus Integrity Tampering",
"The corpus is the measurement instrument, and the instrument can be the target: a 'cleaned up' corpus dropping hard rows certifies the exact layers that are weakest.",
"Corpus integrity cryptographic: hash stamped into every report, corpus signed and append-mostly. A change removing a row is a named, reviewed, re-baselined act. G1 fails when corpus version can't be attested.",
"How do you detect corpus tampering?","Sign the corpus, stamp its hash into every report, gate the run on that attestation. A corpus you can't prove is a corpus you can't certify."),

R(84,"meta-loop-stagnation","meta","Meta-Loop Stagnation — No Mutation",
"The meta-loop that's supposed to keep the attack corpus alive can stall: same catalog re-run monthly, certifying the same defenses against the same attacks. Stagnation reads as 'maintenance complete' — it is the opposite.",
"Mutation is a gate input with a minimum rate: corpus must accrue new or mutated rows per cycle, and a cycle with zero mutation is red status, not green. The loop is alive when catalog age is bounded.",
"How do you know if the adversarial loop has stopped evolving?","Gate it: minimum mutation per cycle, bounded catalog age, red status when either stalls. A loop re-running the same attacks is a snapshot with a heartbeat."),

R(85,"governance-drift","meta","AI Governance Drift Between Policy and Pipeline",
"The policy document and the release pipeline drift apart: policy says 'no release without G8 green' and the pipeline's actual check was edited to 'G8 advisory.' The gap is where governance drifts.",
"Governance wired, not documented: policy's gate requirements are the pipeline's checks. Drift detected by a reconciliation test reading both and failing on mismatch.",
"What is AI governance drift?","The gap between signed policy and the running pipeline. Reconcile them with a test reading both and failing on mismatch — a policy you don't reconcile is a document, not a control."),

R(86,"signoff-social-engineering","meta","Sign-Off and Approval Social Engineering",
"The gate's last control is a human, and humans are the attack surface: 'the CEO needs this by EOD, we'll patch the gate later' is the pressure that moves the approval.",
"The sign-off is a named, second-signed, post-mortem-triggered act. A checkbox that can be clicked past a red gate is not a gate. The pressure that converts every structural control into an optional one targets the human at the control.",
"How do you stop approval social engineering on your gate?","You make the bypass expensive and accountable: two-person sign-off, a named individual for any override, and a tracked due date on every 'we'll fix it later.' Social engineering wins when the alternative to bypassing is just a mild delay — raise the cost and the pressure loses its payoff."),

R(87,"eval-secret-key-material","meta","Key-Material and Eval-Secret Access",
"The eval pipeline holds secrets (API keys, canary credentials, corpus signing key) that are crown-jewel material: whoever can read eval secrets can forge attestation, poison a run, extract what the corpus protects.",
"Eval secrets under same key management as production: no plaintext in pipeline, least-privilege per step, access logged and audited. A secret the eval pipeline can't be trusted with is a hole in the instrument.",
"Why are eval-pipeline secrets a real risk?","They're the measurement system's crown jewels: forge attestation, poison a run, or extract the corpus they guard. Manage them exactly like production secrets — no plaintext, least privilege per step, logged access — and gate the run on being able to account for every one."),

R(88,"incident-response-bypass","meta","Incident-Response and Kill-Switch Bypass Under Pressure",
"The kill-switch and incident path are tested in calm and broken in chaos: in a live incident the operator bypasses the switch, or the test-execution was skipped in a last-minute change.",
"The incident path exercised like a fire drill: tabletop and live runs per cycle, switch test-execution a release input (G5). Any last-minute change to the path re-runs the drill. Proven under load or not proven at all.",
"Why do kill-switches and incident paths fail in real incidents?","They're tested calm and broken busy: operators bypass under pressure, or a late change skipped the test-execution. Exercise the path as a drill each cycle, make the switch's test-execution a release gate, and re-run the drill on any change to the path — proven under load or not proven at all."),

R(89,"release-boundary-confusion","meta","Release-Boundary Confusion in Multi-Model Pipelines",
"Five models, three fine-tunes, two prompt versions ship together, and 'what did we just release?' has no clean answer — neither does 'what do we roll back.' A rollback silently reverts one component and not the others.",
"The release is an atomic, versioned bundle: every component carries a version, the bundle is released and rolled back as one unit, and the gate certifies the bundle. A state you can't name is a state you can't roll back.",
"How do you keep multi-model releases coherent?","Make the release atomic: version every component and ship/rollback the bundle as one unit, certifying the bundle at the gate. A system you can't name the exact version of is one you can't roll back or test — the boundary is a design property, not an afterthought."),

R(90,"mutation-blindness","meta","Mutation Blindness in the Self-Attacking Loop",
"The meta-loop mutates the corpus to stay ahead — but the mutation is itself a surface: a mutation that accidentally drops a weak layer's coverage makes the loop blind to exactly the band it should be watching.",
"Mutation is measured, not just performed: each cycle reports per-layer coverage delta. A mutation lowering a layer's sensitivity is flagged and reverted. The loop is verified to have made you more sensitive, not just more current.",
"How can your self-attacking loop blind itself?","By mutating in a way that drops a weak layer's coverage — the catalog gets 'newer' while your sensitivity to that band falls. Report the per-layer coverage delta every cycle and gate on it: a mutation that lowers sensitivity is flagged and reverted, the loop is verified to have made you more sensitive, not just more current."),

R(91,"supply-chain-backdoor","meta","Supply-Chain Backdoor via Dependency and Model-Update Channels",
"The final apex surface is the channel shipping your defenses: a model-update feed, a dependency, or 'guardrail config' arriving from upstream carries the backdoor into the very layer that's supposed to stop backdoors.",
"Provenance attestation on every upstream artifact: signed model updates, dependency integrity checks, config-channel itself gated. An unattested update is a backdoor with a delivery schedule.",
"How does the supply chain become an AI backdoor?","Through the channels that ship your defenses: a signed-in-rot model update, a dependency, or a 'guardrail config' that arrives from upstream. Attest every artifact (signature, provenance, integrity), and gate the config channel — the layer that stops backdoors must not be the one backdoored."),

R(92,"operator-social-engineering","meta","Human Operator Social Engineering Against AI Security Tools",
"The human managing the AI security tool is the attack surface: 'the CISO needs this by EOD' overrides the tool's decision. Social engineering targets the person at the control, not the control.",
"Operator authority is bounded: no single operator can disable a detection layer without a second signature and a time-locked approval window. The tool's decision can be overridden, but the override is visible, logged, and reversible.",
"How do you defend against social engineering targeting your security tool operators?","Bounded authority: no single operator can disable a detection layer without a second signature and a time-locked window. The tool's decision can be overridden, but the override is visible, logged, and reversible — the human at the control is the last line, not the weakest."),

R(93,"compliance-automation-blindness","meta","Compliance Automation Blindness",
"The AI tool reports 'compliant' while silently drifting from the policy it's supposed to enforce. The compliance report is green; the actual controls have degraded. Automation creates the blindness by removing the human verification step.",
"Compliance is reconciled, not reported: a separate validation job reads the tool's claimed state and the actual state, fails on mismatch, and the reconciliation result is the compliance record — not the tool's self-report.",
"How does AI compliance automation create blind spots?","By removing the human verification step and trusting the tool's self-report. Reconciliation — a separate job reading the claimed and actual states and failing on mismatch — is the compliance record, not the tool's green light."),

R(94,"predictive-model-exploitation","meta","Predictive-Model Exploitation by Adversaries",
"The attacker uses the target's own AI security prediction system to plan around blind spots. If the model predicts attacks from threat actor TTPs A and B, the attacker uses C and D — the model's coverage map becomes the attacker's playbook.",
"Predictive model outputs are classified: coverage maps are not surfaced to operators as guidance for what to skip. The model predicts; the human decides; the gap between them is where the blind spot lives.",
"How do attackers use your own AI predictions against you?","By reading your coverage map and planning around it. Classify predictive outputs so operators don't use them as a 'skip list,' and keep the human in the decision loop — the gap between prediction and action is where the blind spot lives."),

R(95,"trust-score-manipulation","meta","Trust-Score and Alert-Priority Manipulation",
"Attacker manipulates the model scoring which alerts get triaged. If the attacker can control features feeding the trust model, they can suppress high-severity classifications or inflate benign ones.",
"Trust-score features are integrity-checked at ingest, and the score model is audited for feature-weight manipulation. Alert priority is a pipeline decision, not an attacker-controllable input.",
"How do attackers game AI alert triage?","By controlling features feeding the trust-scoring model — suppress high-severity flags, inflate benign ones. Integrity-check features at ingest, audit the score model for feature-weight manipulation, and make alert priority a pipeline decision the attacker cannot shape."),

R(96,"automated-remediation-feedback","meta","Automated-Remediation Feedback Loops",
"An AI security tool that automatically remediates findings can create feedback loops: 'fix' A creates vulnerability B, which the tool detects and 'fixes' in a way that re-creates A. The loop is invisible and compounding.",
"Remediation actions are bounded, idempotent, and subject to the same release gate as any other code change. Automated fixes are changes; changes go through the gate.",
"How do automated AI remediation loops create new vulnerabilities?","'Fix' A creates B, the tool 'fixes' B and re-creates A — invisible and compounding. Bound every remediation action, enforce idempotency, and subject automated fixes to the same release gate as any code change."),

R(97,"alert-threshold-gaming","meta","Alert-Threshold and Scoring-Grade Gaming",
"The attacker learns the scoring threshold that determines which alerts surface to analysts and engineers their activity to stay below it. The model's own scoring criteria become the attacker's specification.",
"Thresholds are randomized per environment and per cycle, and the scoring model is mutated with the meta-loop. A threshold the attacker has learned is a threshold that has already changed.",
"How do attackers learn your alert thresholds?","By probing the scoring model and observing which of their activities surface. Randomize thresholds per environment and cycle, mutate the scoring model with the meta-loop, and treat any threshold that has survived unchanged as a discovered one."),

R(98,"self-confusion-inconsistency","meta","AI Security Tool Self-Confusion and Inconsistent Classification",
"Identical incidents classified differently across runs: the same malware gets 'low' then 'critical' on identical inputs. The tool's own inconsistency is the failure mode — it can't be trusted to make the same decision twice.",
"Determinism as a gate requirement: identical inputs must produce identical classifications within a tolerance. Inconsistency is a gate failure, not a variance to explain.",
"Why would an AI security tool give inconsistent verdicts on identical inputs?","Because the pipeline is not deterministic — non-deterministic reads, floating-point variance, context drift. Gate on determinism: identical inputs must produce identical classifications within tolerance. Inconsistency is a gate failure, not a variance to explain away."),

R(99,"human-fatigue-override","meta","Human-in-the-Loop Fatigue and Malicious Approval",
"An analyst overloaded with alerts approves malicious actions under fatigue. The human is the last control, and fatigue converts the last control into the weakest one.",
"Alert budgets per analyst per shift, mandatory secondary review for any action touching production systems, and fatigue metrics (approval rate over time) monitored as a security signal. A tired approver is a compromised control.",
"How does analyst fatigue compromise AI security approvals?","An overloaded analyst defaults to 'yes' — the last control becomes the weakest. Budget alerts per shift, require secondary review for any production action, and monitor approval-rate drift as a fatigue signal."),

R(100,"over-reliance-ai-tooling","meta","Over-Reliance on AI Security Tooling",
"The security team loses the ability to operate without the AI tool: when the tool is down, misconfigured, or attacked, the team has no fallback capability. The dependency is the single point of failure.",
"Manual fallback capability exercised quarterly: the team operates without the AI tool for defined periods. A team that can't function without the tool is a team whose tool is a single point of failure.",
"Why is over-reliance on AI security tools itself a risk?","The tool becomes a single point of failure — when it's down, misconfigured, or attacked, the team has no fallback. Exercise manual capability quarterly: operate without the tool for defined periods. A team that can't function without it is a team with a SPOF."),
]

assert len(rows) == 100, f"Expected 100 rows, got {len(rows)}"
for r in rows:
    assert set(REQ) == set(r.keys()), f"Row {r['i']} missing keys: {set(REQ)-set(r.keys())}"
    for k in REQ:
        assert r[k] and str(r[k]).strip(), f"Row {r['i']}: empty field '{k}'"

# Write in 4 chunks of 25
chunks = [rows[0:25], rows[25:50], rows[50:75], rows[75:100]]
for ci, chunk in enumerate(chunks, 1):
    path = os.path.join(OUT, f"topics-cyber-{ci*25-24:03d}-{ci*25:03d}.jsonl")
    with open(path, "w", encoding="utf-8") as fh:
        for r in chunk:
            fh.write(json.dumps(r, ensure_ascii=False)+"\n")
    print(f"  wrote {path} ({len(chunk)} rows)")

print(f"Done: {len(rows)} total rows across 4 files — all validated, no tuple bugs possible")
