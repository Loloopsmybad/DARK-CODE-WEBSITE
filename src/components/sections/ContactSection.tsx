"use client";

import { useEffect, useState, type FormEvent } from "react";

const PING_FRAMES = [
  ["       +       ", "       |       ", "      /|\\      ", "     /_|_\\     "],
  ["     .---.     ", "     ( + )     ", "       |       ", "      /|\\      ", "     /_|_\\     "],
  ["   .-------.   ", "  (     +     ) ", "       |       ", "      /|\\      ", "     /_|_\\     "],
  [" .-----------. ", "(      +      )", "       |       ", "      /|\\      ", "     /_|_\\     "],
  ["  .   .   .    ", "       +       ", "       |       ", "      /|\\      ", "     /_|_\\     "],
].map((lines) => lines.join("\n"));

export default function ContactSection() {
  const [frame, setFrame] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [handle, setHandle] = useState("");
  const [txHash, setTxHash] = useState("");

  useEffect(() => {
    const id = window.setInterval(
      () => setFrame((f) => (f + 1) % PING_FRAMES.length),
      400,
    );
    return () => window.clearInterval(id);
  }, []);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setSent(true);
      setTxHash(
        "0x" +
          Array.from({ length: 32 }, () =>
            Math.floor(Math.random() * 16).toString(16),
          ).join(""),
      );
    }, 600);
  };

  return (
    <section id="contact" className="border-t border-line">
      <div>
        <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10 sm:py-14">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-3 font-mono text-xs font-bold text-accent">
                {"> ping -c 4 d4rkc0de.iiitd.edu.in"}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <span className="font-mono text-xs tracking-widest text-muted">
                  [ 06 ]
                </span>
                <h2 className="font-mono text-4xl font-bold leading-none tracking-tighter sm:text-6xl">
                  establish <span className="text-accent">connection</span>
                </h2>
                <span className="hidden font-mono text-xs tracking-widest text-muted md:inline">
                  {"// DIRECT LINE TO THE NODE"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              <span>STATUS: TLS_SESSION_ACTIVE // PORT 443</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 lg:grid-cols-2">
        <div className="flex flex-col justify-center border-b border-line bg-panel/60 p-8 sm:p-12 lg:border-b-0 lg:border-r lg:p-16">
          <form onSubmit={onSubmit} className="flex w-full flex-col gap-8 font-mono">
            <label className="group block">
              <span className="mb-3 block text-xs font-bold uppercase text-muted transition-colors group-focus-within:text-foreground">
                {"> set_identity (--handle / name)"}
              </span>
              <input
                type="text"
                required
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value);
                  setSent(false);
                }}
                placeholder="[ e.g. root_operative ]"
                className="w-full border border-line bg-transparent px-4 py-4 text-foreground outline-none transition-all placeholder:text-line focus:border-accent focus:shadow-[inset_4px_0_0_0_var(--accent)]"
              />
            </label>

            <label className="group block">
              <span className="mb-3 block text-xs font-bold uppercase text-muted transition-colors group-focus-within:text-foreground">
                {"> configure_route (--email / endpoint)"}
              </span>
              <input
                type="email"
                required
                placeholder="[ e.g. hacker@iiitd.ac.in ]"
                className="w-full border border-line bg-transparent px-4 py-4 text-foreground outline-none transition-all placeholder:text-line focus:border-accent focus:shadow-[inset_4px_0_0_0_var(--accent)]"
              />
            </label>

            <label className="group block">
              <span className="mb-3 block text-xs font-bold uppercase text-muted transition-colors group-focus-within:text-foreground">
                {"> compile_payload (--message / inquiry)"}
              </span>
              <textarea
                required
                rows={5}
                placeholder="[ write message or explain vulnerability disclosure... ]"
                className="h-36 w-full resize-none border border-line bg-transparent px-4 py-4 text-foreground outline-none transition-all placeholder:text-line focus:border-accent focus:shadow-[inset_4px_0_0_0_var(--accent)]"
              />
            </label>

            <button
              type="submit"
              disabled={sending}
              className="flex items-center justify-between gap-4 border border-line bg-panel px-8 py-4 font-mono text-sm font-bold uppercase text-foreground transition-colors hover:bg-accent hover:text-black disabled:opacity-60"
            >
              <span>
                {sending ? "DISPATCHING PACKET..." : sent ? "TRANSMISSION FLUSHED [OK]" : "Execute Transfer"}
              </span>
              <span className="animate-pulse text-accent">
                {sending ? "/" : sent ? "✔" : "=>"}
              </span>
            </button>
          </form>

          {sent && (
            <div className="mt-6 space-y-1.5 border border-line bg-panel p-4 font-mono text-xs">
              <div className="font-bold text-accent">
                {"> TRANSMISSION_BUFFER_SENT: 200 OK"}
              </div>
              <div className="text-muted">
                {`Packet acknowledged for operative "${handle}". Route configured.`}
              </div>
              <div className="text-line">
                TRANSACTION_HASH: <span className="text-muted">{txHash}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between bg-background p-8 sm:p-12 lg:p-16">
          <div className="space-y-8 font-mono">
            <div>
              <div className="mb-4 inline-block border border-accent px-2 py-1 text-xs font-bold text-accent">
                NODE_ACTIVE
              </div>
              <div className="space-y-3 text-sm text-muted">
                <p className="flex gap-4">
                  <span className="w-12 shrink-0 font-bold text-foreground">LOC:</span>
                  <span>
                    IIIT-Delhi, Okhla Industrial Estate, Phase III, New Delhi 110020
                  </span>
                </p>
                <p className="flex gap-4">
                  <span className="w-12 shrink-0 font-bold text-foreground">NET:</span>
                  <span>root@d4rkc0de.sys // IIIT-Delhi</span>
                </p>
                <p className="flex gap-4">
                  <span className="w-12 shrink-0 font-bold text-foreground">PRT:</span>
                  <span>443 [HTTPS / WSS LISTENING]</span>
                </p>
              </div>
            </div>

            <div className="h-px w-full bg-line" />

            <p className="max-w-sm text-xs leading-relaxed text-muted">
              Direct transmissions are monitored. For encrypted communication,
              CTF sponsorship, or vulnerability disclosures, please request our
              PGP public key.
            </p>
          </div>

          <div className="mt-12 flex flex-grow items-end justify-center lg:justify-start">
            <pre className="w-full select-none whitespace-pre text-center font-mono text-sm font-bold leading-tight text-accent [text-shadow:0_0_4px_rgba(31,201,93,0.4)]">
              {PING_FRAMES[frame]}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
