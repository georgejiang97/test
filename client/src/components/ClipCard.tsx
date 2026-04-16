// VCT Ability Scout - Clip card component
// Tactical Operations Center aesthetic

import React from "react";
import { ExternalLink, Shield, Sword, Clock, Trophy, TrendingDown } from "lucide-react";
import type { Clip } from "@/data/clips_meta";
import { SLOT_LABELS } from "@/data/clips_meta";

const ROLE_COLORS: Record<string, string> = {
  Duelist: "#FF4655",
  Initiator: "#F59E0B",
  Controller: "#8B5CF6",
  Sentinel: "#10B981",
  Unknown: "#6B7280",
};

function getSlotClass(slot: string): string {
  if (slot === "X") return "slot-ult";
  if (slot === "E") return "slot-e";
  if (slot === "Q") return "slot-q";
  return "slot-c";
}

function formatTs(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface ClipCardProps {
  clip: Clip;
  index?: number;
}

export default function ClipCard({ clip, index = 0 }: ClipCardProps) {
  const roleColor = ROLE_COLORS[clip.agentRole] || ROLE_COLORS.Unknown;
  const slotLabel = SLOT_LABELS[clip.abilitySlot] || clip.abilitySlot;
  const isWin = clip.outcome === "win";
  const isAttack = clip.side === "attack";

  const handleOpenVod = () => {
    window.open(clip.url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="clip-card rounded-sm p-3 cursor-pointer group"
      style={{
        background: "rgba(21, 24, 32, 0.8)",
        animationDelay: `${Math.min(index, 20) * 30}ms`,
      }}
      onClick={handleOpenVod}
    >
      {/* Top row: Agent + ability */}
      <div className="flex items-start gap-3">
        {/* Agent avatar */}
        <div
          className="flex-shrink-0 w-10 h-10 rounded-sm flex items-center justify-center text-xs font-bold"
          style={{
            background: `${roleColor}22`,
            border: `1px solid ${roleColor}44`,
            color: roleColor,
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: "11px",
            letterSpacing: "0.05em",
          }}
        >
          {clip.agent.slice(0, 3).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="font-bold text-sm text-white"
              style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.03em" }}
            >
              {clip.agent}
            </span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-sm font-mono font-bold ${getSlotClass(clip.abilitySlot)}`}
            >
              {clip.abilitySlot}
            </span>
            <span className="text-white/60 text-xs truncate">{clip.ability}</span>
          </div>

          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="data-mono text-[10px] text-white/50">{clip.player}</span>
            <span className="text-white/20 text-[10px]">·</span>
            <span className="data-mono text-[10px] text-white/50">{clip.team}</span>
          </div>
        </div>

        {/* VOD link icon */}
        <div
          className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: "#FF4655" }}
        >
          <ExternalLink size={14} />
        </div>
      </div>

      {/* Bottom row: metadata */}
      <div className="flex items-center gap-3 mt-2.5 flex-wrap">
        {/* Map */}
        <span className="data-mono text-[10px] text-white/40">{clip.map}</span>
        <span className="text-white/20 text-[9px]">·</span>

        {/* Round */}
        <span className="data-mono text-[10px] text-white/40">RND {clip.round}</span>
        <span className="text-white/20 text-[9px]">·</span>

        {/* Side */}
        <span
          className="flex items-center gap-1 data-mono text-[10px]"
          style={{ color: isAttack ? "#FF4655" : "#10B981" }}
        >
          {isAttack ? <Sword size={9} /> : <Shield size={9} />}
          {isAttack ? "ATK" : "DEF"}
        </span>
        <span className="text-white/20 text-[9px]">·</span>

        {/* Outcome */}
        <span
          className="flex items-center gap-1 data-mono text-[10px]"
          style={{ color: isWin ? "#10B981" : "#EF4444" }}
        >
          {isWin ? <Trophy size={9} /> : <TrendingDown size={9} />}
          {isWin ? "WIN" : clip.outcome === "loss" ? "LOSS" : "—"}
        </span>
        <span className="text-white/20 text-[9px]">·</span>

        {/* Timestamp */}
        <span className="flex items-center gap-1 data-mono text-[10px] text-white/40">
          <Clock size={9} />
          {formatTs(clip.ts)}
        </span>
      </div>

      {/* Match context */}
      <div className="mt-1.5">
        <span className="data-mono text-[9px] text-white/25 truncate block">{clip.match}</span>
      </div>
    </div>
  );
}
