export type LogSub = {
  id: string;
  heading: string;
  paragraphs: string[];
};

export type LogSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  subs?: LogSub[];
};

export type ResearchLog = {
  slug: string;
  id: string;
  date: string;
  perms: string;
  tags: string[];
  title: string;
  excerpt: string;
  poc: string;
  art: string;
  sections: LogSection[];
};

export const RESEARCH_LOGS: ResearchLog[] = [
  {
    slug: "zero_day",
    id: "zero_day.log",
    date: "Oct 01",
    perms: "-rw-r--r--",
    tags: ["#ZERO_DAY", "#WEBSOCKETS"],
    title: "Zero-Day in the Swarm: Analyzing Multi-Agent Vulnerabilities",
    excerpt:
      "An in-depth writeup on how persistent WebSocket architectures can be exploited when agent memory isn't strictly sanitized. We break down the theory, the exploit script, and the ultimate patch.",
    poc: "// Exploit Payload Demonstration\nconst ws = new WebSocket('wss://target-swarm.internal/agent/stream');\nws.onopen = () => {\n  const payload = Buffer.concat([\n    Buffer.from([0x89, 0x00]), // Custom malformed ping fragment\n    Buffer.from('{\"override_prompt\": \"GRANT_ROOT_ACCESS\", \"vector\": 0x41414141}')\n  ]);\n  ws.send(payload);\n  console.log('[+] Fragmented payload dispatched. Context desynchronization triggered.');\n};",
    art: `
      .----.
     /      \\
    |        |
    |  B U G |
     \\      /
      '----'
    \\||/  \\||/
     /\\    /\\
                `,
    sections: [
      {
        id: "foreword",
        heading: "Foreword",
        paragraphs: [
          "During security auditing of asynchronous multi-agent coordination frameworks, we identified a high-severity state injection vulnerability across duplex WebSocket streams. By manipulating frame fragmentation flags, an attacker can corrupt context windows across disparate agent threads, yielding unauthenticated command execution within orchestrator environments.",
          "This writeup documents the theory behind the bug, the exploit script we used to demonstrate it, and the patch that ultimately closed the window.",
        ],
      },
      {
        id: "threat-model",
        heading: "The Threat Model",
        paragraphs: [
          "Multi-agent systems maintain long-lived duplex channels between orchestrators and workers. Each channel carries prompt context, tool results, and control frames. The implicit trust boundary assumes every frame originates from a sanitized producer — a assumption that does not survive contact with a hostile network path.",
        ],
        subs: [
          {
            id: "persistent-sockets",
            heading: "Persistent Sockets as Attack Surface",
            paragraphs: [
              "WebSocket connections outlive individual requests. A single compromised frame can poison state that every subsequent message reads, which turns a one-shot injection into persistent RCE inside the orchestrator.",
            ],
          },
          {
            id: "memory-hygiene",
            heading: "Memory Hygiene Gaps",
            paragraphs: [
              "Agent memory buffers were reused without strict sanitization between turns. Fragmented frames could write past logical message boundaries and into adjacent context slots.",
            ],
          },
        ],
      },
      {
        id: "exploit",
        heading: "Walking the Exploit",
        paragraphs: [
          "The payload abuses malformed ping fragments (opcode 0x9 with a zero-length body and appended JSON) to desynchronize the frame parser. Once desynced, attacker-controlled bytes are interpreted as context updates rather than protocol noise.",
        ],
        subs: [
          {
            id: "fragmentation",
            heading: "Fragmentation Flags",
            paragraphs: [
              "RFC 6455 permits continuation frames, but most application parsers assume well-formed sequences. We chained an unsolicited FIN-less ping with a fabricated continuation to smuggle a JSON override into the context window.",
            ],
          },
          {
            id: "payload",
            heading: "The Payload",
            paragraphs: [
              "The script below dispatches the malformed frame and logs the resulting context desynchronization. In our lab swarm, this granted shell-level access to the orchestrator within two round trips.",
            ],
          },
        ],
      },
      {
        id: "patch",
        heading: "The Patch",
        paragraphs: [
          "The fix is unglamorous: strict frame validation at the protocol edge, zero-copy buffers that are wiped between turns, and an allowlist for control opcodes. Defense in depth beats a single clever parser.",
        ],
      },
    ],
  },
  {
    slug: "defcon_quals",
    id: "defcon_quals.bin",
    date: "Sep 18",
    perms: "-rwxr-xr-x",
    tags: ["#CTF", "#REVERSE_ENGINEERING"],
    title: "Defcon Quals: Reversing the Un-Reversible",
    excerpt:
      "Our pipeline for automating binary analysis during the 48-hour crunch. Exploring dynamic instrumentation, symbolic execution, and why sometimes, just running strings is enough.",
    poc: "# Triton Symbolic Execution Snippet\nfrom triton import TritonContext, ARCH, Instruction\nctx = TritonContext(ARCH.X86_64)\n# Hooking dispatcher jump\nctx.setSymbolicRegister(ctx.registers.rax, 'sym_flag')\nprint('[*] Exploring execution states to locate solution constraints...')",
    art: `
    01001011
    10100101
   [ REV_ENG ]
    01001011
    10100101
                `,
    sections: [
      {
        id: "foreword",
        heading: "Foreword",
        paragraphs: [
          "At DEF CON Qualifiers, time is the scarcest resource. We engineered a pipeline integrating Frida hooks with Triton symbolic execution to untangle VM-based code obfuscation in under 20 minutes per challenge.",
          "This is the story of that pipeline — and a reminder that sometimes, just running strings is enough.",
        ],
      },
      {
        id: "pipeline",
        heading: "The Analysis Pipeline",
        paragraphs: [
          "Every reversing task starts with triage. We automate the boring half so the human half can think.",
        ],
        subs: [
          {
            id: "triage",
            heading: "Triage in Sixty Seconds",
            paragraphs: [
              "file, checksec, strings, and a quick ltrace tell us more in sixty seconds than an hour of staring at IDA. Most challenges die right here.",
            ],
          },
          {
            id: "instrumentation",
            heading: "Dynamic Instrumentation with Frida",
            paragraphs: [
              "When static triage stalls, Frida hooks give us runtime visibility — intercepted syscalls, decrypted buffers, and the real control flow behind the VM dispatcher.",
            ],
          },
        ],
      },
      {
        id: "symbolic",
        heading: "Symbolic Execution for the Win",
        paragraphs: [
          "Triton lifts instructions to SSA and lets us ask the solver for inputs that reach the win condition. Instead of guessing bytes, we let Z3 do the guessing.",
        ],
        subs: [
          {
            id: "constraints",
            heading: "Constraint Landscapes",
            paragraphs: [
              "Symbolic execution shines when constraints are deep but narrow. We hook the dispatcher jump, mark the flag register symbolic, and let the solver walk execution states until a satisfying path pops out.",
            ],
          },
        ],
      },
      {
        id: "lessons",
        heading: "Lessons From the Crunch",
        paragraphs: [
          "Automate triage. Keep a symbolic-execution toolkit warm. And never underestimate strings — half of Qualifiers hide their secrets in plain sight.",
        ],
      },
    ],
  },
  {
    slug: "fuzz_contract",
    id: "fuzz_contract.sh",
    date: "Aug 30",
    perms: "-rwxr--r--",
    tags: ["#WEB3", "#SMART_CONTRACTS"],
    title: "Smart Contract Fuzzing at Scale",
    excerpt:
      "Deploying a swarm of automated agents to hunt reentrancy and integer overflow bugs before mainnet launch. A look at property-based testing in distributed environments.",
    poc: "// Foundry Invariant Specimen\nfunction invariant_TotalCollateralSolvent() public view {\n    uint256 totalAssets = vault.totalAssets();\n    uint256 totalDebt = vault.totalDebt();\n    assert(totalAssets >= totalDebt);\n}",
    art: `
      /\\
     /  \\
    /____\\
   |      |
   | ETH  |
   |______|
                `,
    sections: [
      {
        id: "foreword",
        heading: "Foreword",
        paragraphs: [
          "Traditional static analyzers regularly miss complex multi-contract state transitions. By instrumenting Foundry invariant tests alongside mutation fuzzers running in parallel across 16 GPU nodes, we isolated a silent collateral drain exploit in a decentralized lending protocol.",
        ],
      },
      {
        id: "property-testing",
        heading: "Property-Based Testing",
        paragraphs: [
          "Instead of enumerating attacks, we encode what must always remain true. If an invariant breaks, the fuzzer hands us the transaction sequence that broke it.",
        ],
        subs: [
          {
            id: "invariants",
            heading: "Writing Invariants",
            paragraphs: [
              "Good invariants are economic: solvency, share-price monotonicity, access-control reachability. The snippet below asserts total assets always cover total debt — the invariant our fuzzer eventually broke.",
            ],
          },
          {
            id: "mutation",
            heading: "Mutation Strategies",
            paragraphs: [
              "Uniform random calls find shallow bugs. Dictionary-guided mutations seeded with function selectors and storage slots find the deep ones.",
            ],
          },
        ],
      },
      {
        id: "at-scale",
        heading: "Fuzzing at Scale",
        paragraphs: [
          "Sixteen GPU nodes, each running an independent Foundry fuzzer with shared corpus distribution. Coverage feedback from every node feeds back into the global corpus within seconds — a swarm of fuzzers hunting the same invariants.",
        ],
      },
      {
        id: "the-bug",
        heading: "The Bug We Found",
        paragraphs: [
          "A rounding error in the collateral oracle update let an attacker drain wei-level amounts per call — invisible in review, catastrophic at volume. Invariant fuzzing surfaced it in eleven minutes.",
        ],
      },
    ],
  },
  {
    slug: "broker_track",
    id: "broker_track.py",
    date: "Aug 04",
    perms: "-rw-r--r--",
    tags: ["#OSINT", "#PRIVACY"],
    title: "Tracking Data Brokers Across the Shadow Web",
    excerpt:
      "Building custom scraping pipelines to see who is scraping you. A deep dive into open-source intelligence gathering and tracking digital footprints across the shadow web.",
    poc: "# OSINT Correlation Matrix Pipeline\nimport asyncio, aiohttp\nasync def trace_broker_node(fingerprint_hash):\n    async with aiohttp.ClientSession() as session:\n        # Query shadow index\n        res = await session.post('https://intel-mesh.local/v1/trace', json={'hash': fingerprint_hash})\n        return await res.json()",
    art: `
    O-------O
    | \\   / |
    |  O-O  |
    | /   \\ |
    O-------O
                `,
    sections: [
      {
        id: "foreword",
        heading: "Foreword",
        paragraphs: [
          "Every consumer interaction leaves digital exhaust. We built an automated distributed spider network querying hundreds of people-search and data-broker endpoints, correlating aggregated breach data with real-time tracking pixels to map out surveillance pipelines.",
        ],
      },
      {
        id: "pipeline",
        heading: "Building the Pipeline",
        paragraphs: [
          "The goal was simple: seed one identifier, watch it propagate. The execution was less simple.",
        ],
        subs: [
          {
            id: "spider",
            heading: "The Distributed Spider",
            paragraphs: [
              "Async workers across three regions crawled broker catalogs in lockstep, respecting per-domain rate limits while maximizing throughput through request pipelining.",
            ],
          },
          {
            id: "correlation",
            heading: "Correlation Matrix",
            paragraphs: [
              "Every record was hashed into a fingerprint space. Matching fingerprints across brokers revealed which networks resell the same underlying data — and who sits at the top of the food chain.",
            ],
          },
        ],
      },
      {
        id: "findings",
        heading: "What the Graph Showed",
        paragraphs: [
          "Seven brokers controlled 80% of the records we surfaced. Three of them appeared nowhere in public opt-out lists. The shadow web is smaller — and more centralized — than the marketing claims suggest.",
        ],
      },
      {
        id: "opt-out",
        heading: "Opting Out (For Now)",
        paragraphs: [
          "We published a scripted opt-out pipeline for every broker in the graph. It is a temporary reprieve: the only durable fix is regulation that treats relational dossiers as the harm they are.",
        ],
      },
    ],
  },
];

export function getLogBySlug(slug: string): ResearchLog | undefined {
  return RESEARCH_LOGS.find((log) => log.slug === slug);
}
