import Link from "next/link";
import { EkgLine, PulseLogo } from "@/components/EkgLine";
import { Scout } from "@/components/Scout";
import { Card, Label } from "@/components/ui";
import { Footer } from "@/components/Footer";

export default function LandingPage() {
  return (
    <main className="bg-grid relative">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <PulseLogo />
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[2px] text-text-muted border-l border-border pl-3 sm:pl-4">
            <span className="w-1 h-1 rounded-full bg-teal animate-breathe" />
            ARC&nbsp;TESTNET
          </span>
        </div>
        <Link
          href="/dashboard"
          className="text-[10px] sm:text-[11px] tracking-[1.5px] sm:tracking-[2px] text-teal border border-teal-dim bg-teal-bg px-3 sm:px-4 py-1.5 sm:py-2 rounded hover:bg-teal/10 transition-colors whitespace-nowrap"
        >
          <span className="hidden sm:inline">LAUNCH DASHBOARD →</span>
          <span className="sm:hidden">DASHBOARD →</span>
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-12 sm:pt-16 md:pt-20 pb-16 sm:pb-20 md:pb-24 border-b border-border overflow-hidden">
        <div className="mb-6 sm:mb-8 reveal reveal-1">
          <EkgLine />
        </div>
        <div className="reveal reveal-2">
          <span className="font-mono text-[9px] sm:text-[10px] tracking-[2px] sm:tracking-[3px] text-teal/80 inline-flex items-center gap-2 mb-4 sm:mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-breathe" />
            <span className="hidden sm:inline">RUNNING ON ARC TESTNET · PROOF LAYER FOR CROSS-CHAIN ARB</span>
            <span className="sm:hidden">RUNNING ON ARC TESTNET</span>
          </span>
        </div>
        <h1
          className="font-display text-white leading-[0.95] text-[2.25rem] sm:text-5xl md:text-6xl lg:text-7xl mb-5 sm:mb-6 reveal reveal-3 break-words"
          style={{ fontWeight: 380 }}
        >
          Stop trading on hope.
          <br />
          <span className="italic text-teal" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 80, "wght" 320' }}>
            Start trading on proof.
          </span>
        </h1>
        <p className="text-text-muted text-sm sm:text-base max-w-2xl mb-8 sm:mb-10 leading-[1.75] sm:leading-[1.85] reveal reveal-4">
          An AI agent that proves a route is truly profitable — after every fee, slippage event,
          gas cost, and bridge delay — before it touches your capital.
        </p>
        <div className="flex flex-wrap gap-3 items-center reveal reveal-5">
          <Link
            href="/dashboard"
            className="group relative font-mono text-[11px] sm:text-[12px] tracking-[1.5px] bg-teal text-bg px-5 sm:px-6 py-3 sm:py-3.5 rounded-sm font-medium overflow-hidden transition-all hover:shadow-[0_0_30px_-4px_rgba(45,224,166,0.6)]"
          >
            <span className="relative z-10">CONNECT WALLET →</span>
            <span className="absolute inset-0 bg-teal-light translate-x-[-101%] group-hover:translate-x-0 transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]" />
          </Link>
          <Link
            href="#problem"
            className="font-mono text-[10px] sm:text-[11px] tracking-[2px] text-text-muted px-3 sm:px-4 py-3 hover:text-teal transition-colors"
          >
            SEE THE PROOF ↓
          </Link>
        </div>
      </section>

      {/* Problem */}
      <section id="problem" className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-14 sm:py-16 md:py-20 border-b border-border">
        <Label accent>THE PROBLEM</Label>
        <h2 className="font-display text-3xl sm:text-4xl text-white mb-8 sm:mb-10" style={{ fontWeight: 360 }}>
          Spreads <span className="italic text-teal" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100' }}>lie</span>.
        </h2>
        <div className="group/spread grid md:grid-cols-[1fr_auto_1fr] gap-4 sm:gap-6 items-stretch">
          <div className="relative bg-card border border-border rounded-lg p-5 sm:p-6 md:p-8 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-teal/50 hover:shadow-[0_0_40px_-12px_rgba(45,212,191,0.35)]">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal/40 to-transparent opacity-0 transition-opacity duration-300 group-hover/spread:opacity-100" />
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <span className="font-mono text-[9px] sm:text-[10px] tracking-[2px] text-teal/80">QUOTED</span>
              <span className="font-mono text-[9px] sm:text-[10px] text-text-dim">USDC → ETH</span>
            </div>
            <p className="font-display font-bold text-5xl sm:text-6xl text-teal leading-none">
              +0.48<span className="text-2xl sm:text-3xl text-teal/60">%</span>
            </p>
            <div className="mt-5 sm:mt-6 pt-4 border-t border-border/60">
              <p className="text-[11px] tracking-[1.5px] text-text-muted uppercase">Raw spread</p>
              <p className="text-[12px] text-text-dim mt-1">what every aggregator advertises</p>
            </div>
          </div>

          <div className="flex md:flex-col items-center justify-center gap-2 text-text-dim py-2 md:py-0">
            <span className="font-mono text-[9px] tracking-[2px] hidden md:block">PROOF ENGINE</span>
            <span className="font-display text-3xl md:text-4xl transition-transform duration-300 group-hover/spread:translate-x-1 md:group-hover/spread:translate-x-0 md:group-hover/spread:translate-y-1 rotate-90 md:rotate-0">
              →
            </span>
            <span className="font-mono text-[9px] tracking-[2px] hidden md:block">−0.52%</span>
            <span className="font-mono text-[9px] tracking-[2px] md:hidden text-teal/60">−0.52% NET COSTS</span>
          </div>

          <div className="relative bg-card border border-red/40 rounded-lg p-5 sm:p-6 md:p-8 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-red/70 hover:shadow-[0_0_40px_-12px_rgba(248,113,113,0.4)]">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red/40 to-transparent opacity-0 transition-opacity duration-300 group-hover/spread:opacity-100" />
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <span className="font-mono text-[9px] sm:text-[10px] tracking-[2px] text-red/80">SETTLED</span>
              <span className="font-mono text-[9px] sm:text-[10px] text-text-dim">on $1,000</span>
            </div>
            <p className="font-display font-bold text-5xl sm:text-6xl text-red leading-none">−$0.04</p>
            <div className="mt-5 sm:mt-6 pt-4 border-t border-border/60">
              <p className="text-[11px] tracking-[1.5px] text-text-muted uppercase">Net profit</p>
              <p className="text-[12px] text-text-dim mt-1">after fees, slippage, gas, delay</p>
            </div>
          </div>
        </div>
        <p className="text-text-muted text-sm mt-6 sm:mt-8 max-w-2xl leading-[1.8]">
          Swap fees. Slippage. Bridge delay. Failed transaction risk. The headline spread evaporates
          long before the trade settles. Pulse refuses to execute until the net number survives.
        </p>
      </section>

      {/* Solution */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-14 sm:py-16 md:py-20 border-b border-border">
        <Label accent>THE SOLUTION</Label>
        <h2 className="font-display text-3xl sm:text-4xl text-white mb-8 sm:mb-10" style={{ fontWeight: 360 }}>
          The <span className="italic text-teal" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100' }}>Proof</span> Engine.
        </h2>
        <div className="grid md:grid-cols-2 gap-6 sm:gap-8 items-start">
          <div className="bg-surface border border-border rounded-md p-5 sm:p-6">
            <div className="font-mono text-[12px] sm:text-[13px] leading-[2] text-text-muted">
              <div className="flex justify-between gap-2"><span>raw spread:</span><span className="text-text">+0.48%</span></div>
              <div className="flex justify-between gap-2"><span>− swap fees:</span><span>−0.18%</span></div>
              <div className="flex justify-between gap-2"><span>− slippage:</span><span>−0.12%</span></div>
              <div className="flex justify-between gap-2"><span>− gas:</span><span>−0.04%</span></div>
              <div className="flex justify-between gap-2"><span>− delay risk:</span><span>−0.01%</span></div>
              <div className="border-t border-border my-2" />
              <div className="flex justify-between gap-2 text-teal font-medium">
                <span>net profit:</span><span>+0.13% ✓</span>
              </div>
            </div>
          </div>
          <div>
            <p className="text-text leading-[1.9] mb-4 text-sm sm:text-base">
              Every opportunity runs through the Proof Engine. It costs out the entire path —
              fees, slippage, gas, cross-chain delay — and either confirms the route, or kills it.
            </p>
            <p className="text-text-muted text-sm leading-[1.9]">
              No black box. The full breakdown is visible on every card. If a number lies, Pulse
              shows you exactly which one.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-14 sm:py-16 md:py-20 border-b border-border">
        <Label accent>WHY PULSE WINS</Label>
        <h2 className="font-display text-3xl sm:text-4xl text-white mb-8 sm:mb-10" style={{ fontWeight: 360 }}>
          Three <span className="italic text-teal" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100' }}>signature</span> systems.
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { tag: "Proof Engine™", body: "Calculates true net profit across every cost surface before the agent ever touches your wallet." },
            { tag: "Autopsy™", body: "After every trade, Pulse compares expected vs actual — and tells you exactly which model assumption broke." },
            { tag: "Scout™", body: "The AI route judge. Scout scores every route, picks the best, and explains the call in plain English." },
          ].map((f) => (
            <Card key={f.tag}>
              <Label accent>{f.tag.toUpperCase()}</Label>
              <p className="text-text text-sm leading-[1.85] mt-2">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Scout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-14 sm:py-16 md:py-20 border-b border-border">
        <div className="grid md:grid-cols-[auto_1fr] gap-6 sm:gap-8 md:gap-12 items-center">
          <div className="bg-surface border border-border rounded-lg p-5 sm:p-6 md:p-8 mx-auto md:mx-0 w-fit">
            <Scout state="happy" size={140} />
          </div>
          <div>
            <Label accent>MEET SCOUT</Label>
            <h2 className="font-display text-3xl sm:text-4xl text-white mb-4 mt-2" style={{ fontWeight: 360 }}>
              An agent with a <span className="italic text-teal" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100' }}>face</span>.
            </h2>
            <p className="text-text-muted leading-[1.9] mb-3 text-sm sm:text-base">
              Scout is the Pulse AI agent given a personality. Alert while scanning. Happy when
              a real route appears. Sharp when it has to reject.
            </p>
            <p className="text-text-muted leading-[1.9] text-sm">
              Every decision Scout makes is logged with a reason. You never have to guess what
              the agent was thinking.
            </p>
          </div>
        </div>
      </section>

      {/* Built on ARC */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-14 sm:py-16 md:py-20 border-b border-border">
        <div className="relative overflow-hidden bg-card border border-border rounded-xl p-6 sm:p-8 md:p-10">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-teal/10 blur-3xl pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal/50 to-transparent" />

          <div className="relative grid md:grid-cols-[1.2fr_1fr] gap-8 md:gap-12 items-center">
            <div>
              <div className="font-mono text-[10px] tracking-[2.5px] text-teal inline-flex items-center gap-2 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-teal animate-breathe" />
                BUILT ON ARC
              </div>
              <h2
                className="font-display text-white text-3xl sm:text-4xl md:text-5xl leading-[1.05] mb-4"
                style={{ fontWeight: 360 }}
              >
                Settling on{" "}
                <span
                  className="italic text-teal"
                  style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100' }}
                >
                  Circle&apos;s ARC
                </span>{" "}
                testnet.
              </h2>
              <p className="text-text-muted leading-[1.9] text-sm sm:text-base max-w-xl">
                Pulse executes proofs natively on ARC — Circle&apos;s app-chain for stablecoin
                settlement. USDC is canonical, finality is sub-second, and CCTP v2 bridges every
                inbound route. Every Autopsy you see was signed on ARC.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="font-mono text-[10px] tracking-[1.5px] text-text-muted mb-2">
                  SETTLEMENT
                </div>
                <div
                  className="font-display text-2xl sm:text-3xl text-teal leading-none"
                  style={{ fontWeight: 380 }}
                >
                  ARC
                </div>
                <div className="font-mono text-[10px] text-text-dim mt-2">
                  Circle app-chain
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="font-mono text-[10px] tracking-[1.5px] text-text-muted mb-2">
                  BRIDGE
                </div>
                <div
                  className="font-display text-2xl sm:text-3xl text-white leading-none"
                  style={{ fontWeight: 380 }}
                >
                  CCTP&nbsp;v2
                </div>
                <div className="font-mono text-[10px] text-text-dim mt-2">
                  Native USDC routes
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="font-mono text-[10px] tracking-[1.5px] text-text-muted mb-2">
                  ASSET
                </div>
                <div
                  className="font-display text-2xl sm:text-3xl text-white leading-none"
                  style={{ fontWeight: 380 }}
                >
                  USDC
                </div>
                <div className="font-mono text-[10px] text-text-dim mt-2">
                  Canonical, 1:1
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="font-mono text-[10px] tracking-[1.5px] text-text-muted mb-2">
                  FINALITY
                </div>
                <div
                  className="font-display text-2xl sm:text-3xl text-white leading-none"
                  style={{ fontWeight: 380 }}
                >
                  &lt;&nbsp;1s
                </div>
                <div className="font-mono text-[10px] text-text-dim mt-2">
                  Sub-second blocks
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-16 sm:py-20 md:py-24 text-center">
        <h2
          className="font-display text-white mb-4 leading-[1] text-[2.5rem] sm:text-5xl md:text-6xl"
          style={{ fontWeight: 360 }}
        >
          Verify first.<br />
          <span className="italic text-teal" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100', fontWeight: 340 }}>
            Execute second.
          </span>
        </h2>
        <p className="text-text-muted mb-8 text-sm sm:text-base">Connect a wallet. Let Scout work.</p>
        <Link
          href="/dashboard"
          className="inline-block font-mono text-[11px] sm:text-[12px] tracking-[1.5px] sm:tracking-[2px] bg-teal text-bg px-6 sm:px-8 py-3 sm:py-4 rounded font-medium hover:bg-teal-light transition-colors"
        >
          OPEN DASHBOARD →
        </Link>
      </section>

      <Footer />
    </main>
  );
}
