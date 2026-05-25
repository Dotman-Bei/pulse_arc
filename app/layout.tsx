import type { Metadata } from "next";
import { Web3Providers } from "@/components/Web3Providers";
import Particles from "@/components/Particles";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pulse",
  description:
    "An AI-powered cross-chain arbitrage agent that proves a route is truly profitable before it touches your capital.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text">
        <div className="fixed inset-0 z-0 pointer-events-none">
          <Particles
            particleColors={["#2DE0A6", "#6EF2C4", "#F0A437"]}
            particleCount={180}
            particleSpread={14}
            speed={0.08}
            particleBaseSize={220}
            sizeRandomness={1}
            alphaParticles
            moveParticlesOnHover={false}
          />
        </div>
        <div className="relative z-10">
          <Web3Providers>{children}</Web3Providers>
        </div>
      </body>
    </html>
  );
}
