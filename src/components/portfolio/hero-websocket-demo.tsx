"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Play, RotateCcw } from "lucide-react";

interface HeroWebSocketDemoProps {
  demoLabel: string;
  sampleQuestion: string;
  projectSlug: string;
}

type DemoPhase = "idle" | "sending" | "delivered";

export function HeroWebSocketDemo({
  demoLabel,
  sampleQuestion,
  projectSlug,
}: HeroWebSocketDemoProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<DemoPhase>("idle");
  const [runCount, setRunCount] = useState(0);

  const handleRunDemo = () => {
    setRunCount((prev) => prev + 1);
    if (prefersReducedMotion) {
      setPhase("delivered");
      return;
    }

    setPhase("sending");
    window.setTimeout(() => {
      setPhase("delivered");
    }, 950);
  };

  const isActive = phase === "sending" || phase === "delivered";

  return (
    <div className="rounded-xl border border-white/10 bg-[#0b0d1e]/90 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <p className="font-mono text-xs tracking-wider text-cyan-300 uppercase">
            {demoLabel}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Local interaction preview. No network calls.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRunDemo}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3.5 py-1.5 font-mono text-xs font-medium text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-400/20"
        >
          {phase === "delivered" ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay demo</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run demo</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-4">
        <svg
          viewBox="0 0 460 190"
          className="h-auto w-full"
          role="img"
          aria-label="Interactive diagram showing an audience question traveling from Participant through WebSockets to Moderator"
        >
          {/* Connection tracks */}
          <line
            x1="126"
            y1="74"
            x2="196"
            y2="74"
            stroke="rgba(148, 163, 184, 0.28)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <line
            x1="264"
            y1="74"
            x2="334"
            y2="74"
            stroke="rgba(148, 163, 184, 0.28)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Active highlight path */}
          <motion.line
            x1="126"
            y1="74"
            x2="334"
            y2="74"
            stroke="#22D3EE"
            strokeWidth="2"
            initial={false}
            animate={{
              opacity: isActive ? 0.85 : 0.15,
            }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
          />

          {/* Participant Node */}
          <rect
            x="16"
            y="38"
            width="110"
            height="72"
            rx="10"
            fill="#11142B"
            stroke={isActive ? "#22D3EE" : "rgba(148, 163, 184, 0.25)"}
            strokeWidth="1.5"
          />
          <text
            x="71"
            y="64"
            textAnchor="middle"
            fill="#F4F6FB"
            fontSize="12"
            fontWeight="600"
          >
            Participant
          </text>
          <text x="71" y="84" textAnchor="middle" fill="#94A3B8" fontSize="10">
            Submits Q&amp;A
          </text>

          {/* WebSocket Hub */}
          <circle
            cx="230"
            cy="74"
            r="34"
            fill="#11142B"
            stroke={isActive ? "#A78BFA" : "rgba(167, 139, 250, 0.35)"}
            strokeWidth="1.5"
          />
          <text
            x="230"
            y="70"
            textAnchor="middle"
            fill="#C4B5FD"
            fontSize="11"
            fontWeight="600"
          >
            WebSocket
          </text>
          <text x="230" y="86" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
            Event channel
          </text>

          {/* Moderator Node */}
          <rect
            x="334"
            y="38"
            width="110"
            height="72"
            rx="10"
            fill="#11142B"
            stroke={phase === "delivered" ? "#22D3EE" : "rgba(148, 163, 184, 0.25)"}
            strokeWidth="1.5"
          />
          <text
            x="389"
            y="64"
            textAnchor="middle"
            fill="#F4F6FB"
            fontSize="12"
            fontWeight="600"
          >
            Moderator
          </text>
          <text
            x="389"
            y="84"
            textAnchor="middle"
            fill={phase === "delivered" ? "#22D3EE" : "#94A3B8"}
            fontSize="10"
          >
            {phase === "delivered" ? "Question ready" : "Awaiting feed"}
          </text>

          {/* Animated question packet */}
          {phase === "sending" && !prefersReducedMotion ? (
            <motion.g
              key={runCount}
              initial={{ x: 126 }}
              animate={{ x: 334 }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
            >
              <circle cx="0" cy="74" r="6" fill="#22D3EE" />
              <circle cx="0" cy="74" r="11" fill="rgba(34, 211, 238, 0.2)" />
            </motion.g>
          ) : null}

          {/* Payload preview box */}
          <rect
            x="16"
            y="128"
            width="428"
            height="46"
            rx="8"
            fill="#060611"
            stroke={
              phase === "delivered"
                ? "rgba(34, 211, 238, 0.38)"
                : "rgba(148, 163, 184, 0.16)"
            }
            strokeWidth="1"
          />
          <text x="28" y="147" fill="#22D3EE" fontSize="10" fontFamily="monospace">
            {phase === "delivered"
              ? "status: delivered to moderator queue"
              : phase === "sending"
                ? "status: emitting payload over socket"
                : "status: ready to simulate question"}
          </text>
          <text x="28" y="164" fill="#CBD5E1" fontSize="10.5">
            {sampleQuestion.length > 56
              ? `${sampleQuestion.slice(0, 56)}...`
              : sampleQuestion}
          </text>
        </svg>
      </div>

      <div className="mt-3 flex min-h-[32px] items-center justify-between gap-2 text-xs">
        <span className="font-mono text-slate-400">
          {phase === "delivered"
            ? "Sample question routed to moderator."
            : "Trigger the flow to inspect the architecture."}
        </span>
        {phase === "delivered" ? (
          <Link
            href={`/projects/${projectSlug}`}
            className="inline-flex items-center gap-1 font-medium text-cyan-300 transition-colors hover:text-cyan-200"
          >
            <span>View Event Platform</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
