const OPERATIVES = [
  {
    node: "NODE_01",
    tag: "[ROOT]",
    tagClass: "text-accent",
    artClass: "group-hover:text-accent",
    art: "<0x00/>",
    status: "[STATUS: DEFCON_ACTIVE]",
    name: "0xNULL",
    role: "Lead Researcher // Root Operative",
    bio: "Binary exploitation, kernel mitigation bypasses, and multi-agent CTF coordination.",
    pbn: "#0x8849",
    dept: "IIIT-Delhi CS",
  },
  {
    node: "NODE_02",
    tag: "[REV_ENG]",
    tagClass: "text-amber-400",
    artClass: "group-hover:text-amber-400",
    art: "[IDA_PRO]",
    status: "[STATUS: DISASSEMBLING]",
    name: "V3CT0R",
    role: "Binary Reverse Engineering Lead",
    bio: "Symbolic execution, Ghidra automation scripts, and firmware heap corruption audits.",
    pbn: "#0x291A",
    dept: "IIIT-Delhi CS",
  },
  {
    node: "NODE_03",
    tag: "[CRYPTO]",
    tagClass: "text-accent",
    artClass: "group-hover:text-accent",
    art: "{ZK_SNARK}",
    status: "[STATUS: PROVING]",
    name: "C1PH3R",
    role: "Applied Cryptography & Web3",
    bio: "Lattice-based cryptography, side-channel cryptanalysis, and EVM contract reentrancy fuzzing.",
    pbn: "#0x5F11",
    dept: "IIIT-Delhi Math&CS",
  },
  {
    node: "NODE_04",
    tag: "[WEB_EXPLOIT]",
    tagClass: "text-accent",
    artClass: "group-hover:text-accent",
    art: "//443_SOCK",
    status: "[STATUS: INTERCEPTING]",
    name: "PH4NT0M",
    role: "Distributed Web & Protocol Auditing",
    bio: "WebSocket hijack vectors, HTTP request smuggling, and OAuth state forgery.",
    pbn: "#0x90B3",
    dept: "IIIT-Delhi CS",
  },
  {
    node: "NODE_05",
    tag: "[RED_TEAM]",
    tagClass: "text-red-400",
    artClass: "group-hover:text-red-400",
    art: ">>ROOT#",
    status: "[STATUS: LATERAL_MOVE]",
    name: "GL1TCH",
    role: "Red Team Lead & Adversary Sim",
    bio: "Active Directory exploitation, evasive payload generation, and internal pivoting.",
    pbn: "#0x77E1",
    dept: "IIIT-Delhi ECE",
  },
  {
    node: "NODE_06",
    tag: "[HARDWARE]",
    tagClass: "text-amber-400",
    artClass: "group-hover:text-amber-400",
    art: "UART::JTAG",
    status: "[STATUS: GLITCHING_CLOCK]",
    name: "K3RN3L",
    role: "Hardware & IoT Security Researcher",
    bio: "Fault injection, electromagnetic analysis, and embedded Linux bootloader exploitation.",
    pbn: "#0x10CC",
    dept: "IIIT-Delhi ECE",
  },
  {
    node: "NODE_07",
    tag: "[NETWORK]",
    tagClass: "text-accent",
    artClass: "group-hover:text-accent",
    art: "PCAP::SNIFF",
    status: "[STATUS: 443_LISTENING]",
    name: "SYN_4CK",
    role: "Network Security & Telecom Analyst",
    bio: "BGP route hijacking simulation, software-defined radio (SDR), and TLS interception vectors.",
    pbn: "#0x66B8",
    dept: "IIIT-Delhi CS",
  },
  {
    node: "NODE_08",
    tag: "[OSINT_AI]",
    tagClass: "text-accent",
    artClass: "group-hover:text-accent",
    art: "AGENT::LLM",
    status: "[STATUS: CRAWLING]",
    name: "N3XUS",
    role: "Threat Intelligence & AI Sec Lead",
    bio: "Multi-agent vulnerability triage, data broker tracking pipelines, and prompt injection defense.",
    pbn: "#0x44D0",
    dept: "IIIT-Delhi AI/CS",
  },
];

export default function SwarmSection() {
  return (
    <section id="swarm" className="border-t border-line">
      <div>
        <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10 sm:py-14">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-3 font-mono text-xs font-bold text-accent">
                {"> ./list_agents.sh --all --status=active"}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <span className="font-mono text-xs tracking-widest text-muted">
                  [ 03 ]
                </span>
                <h2 className="font-mono text-4xl font-bold leading-none tracking-tighter sm:text-6xl">
                  the <span className="text-accent">swarm</span>
                </h2>
                <span className="hidden font-mono text-xs tracking-widest text-muted md:inline">
                  {"// OPERATIVE ROSTER"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              <span>8 OPERATIVES SYNCED // CLEARANCE: LVL_4</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 bg-background sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {OPERATIVES.map((op, i) => (
          <div
            key={op.node}
            className={`group flex flex-col border-b border-line bg-panel/60 sm:border-r ${
              (i + 1) % 4 === 0 ? "xl:border-r-0" : ""
            }`}
          >
            <div className="relative flex aspect-square flex-col justify-between overflow-hidden border-b border-line bg-panel p-4">
              <div className="flex w-full justify-between font-mono text-[9px] text-muted">
                <span>{op.node}</span>
                <span className={op.tagClass}>{op.tag}</span>
              </div>
              <div
                className={`text-center font-mono text-2xl text-line transition-all duration-200 group-hover:scale-110 sm:text-3xl ${op.artClass}`}
              >
                {op.art}
              </div>
              <div className="text-center font-mono text-[10px] text-muted">
                {op.status}
              </div>
            </div>
            <div className="flex flex-grow flex-col justify-between bg-background p-4 transition-colors group-hover:bg-panel sm:p-5">
              <div>
                <h3 className="font-mono text-base font-bold tracking-wider text-foreground">
                  {op.name}
                </h3>
                <div className="mb-2 mt-1 font-mono text-[10px] font-bold uppercase tracking-wider text-accent">
                  {op.role}
                </div>
                <p className="font-mono text-[10px] leading-relaxed text-muted sm:text-xs">
                  {op.bio}
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-line pt-3 font-mono text-[9px] text-muted">
                <span>PBN: {op.pbn}</span>
                <span className="text-foreground/70">{op.dept}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
