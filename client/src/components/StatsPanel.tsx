// VCT Ability Scout - Stats panel
// Tactical Operations Center - Usage analytics

import React, { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { Clip } from "@/data/clips_meta";

const ROLE_COLORS: Record<string, string> = {
  Duelist: "#FF4655",
  Initiator: "#F59E0B",
  Controller: "#8B5CF6",
  Sentinel: "#10B981",
  Unknown: "#6B7280",
};

interface StatsPanelProps {
  clips: Clip[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "#151820",
        border: "1px solid rgba(255,70,85,0.25)",
        borderRadius: "2px",
        padding: "6px 10px",
        fontSize: "11px",
        fontFamily: "'IBM Plex Mono', monospace",
        color: "rgba(255,255,255,0.8)",
      }}>
        <div style={{ color: "rgba(255,255,255,0.5)", marginBottom: "2px", fontSize: "9px" }}>{label}</div>
        <div style={{ color: "#FF4655", fontWeight: 600 }}>{payload[0].value} clips</div>
      </div>
    );
  }
  return null;
}

export default function StatsPanel({ clips }: StatsPanelProps) {
  const agentData = useMemo(() => {
    const counts: Record<string, { count: number; role: string }> = {};
    clips.forEach((c) => {
      if (!counts[c.agent]) counts[c.agent] = { count: 0, role: c.agentRole };
      counts[c.agent].count++;
    });
    return Object.entries(counts)
      .map(([name, { count, role }]) => ({ name, count, role }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [clips]);

  const abilityData = useMemo(() => {
    const counts: Record<string, number> = {};
    clips.forEach((c) => {
      const key = `${c.agent} ${c.ability}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [clips]);

  const mapData = useMemo(() => {
    const counts: Record<string, number> = {};
    clips.forEach((c) => { counts[c.map] = (counts[c.map] || 0) + 1; });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [clips]);

  const winCount = clips.filter((c) => c.outcome === "win").length;
  const lossCount = clips.filter((c) => c.outcome === "loss").length;
  const attackCount = clips.filter((c) => c.side === "attack").length;
  const defenseCount = clips.filter((c) => c.side === "defense").length;
  const winRate = (winCount + lossCount) > 0
    ? Math.round((winCount / (winCount + lossCount)) * 100)
    : 0;

  if (clips.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <span className="data-mono text-[10px] text-white/20">NO DATA</span>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto h-full px-3 py-3 space-y-4">
      {/* Quick stats row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-sm p-2 text-center" style={{ background: "rgba(255,70,85,0.08)", border: "1px solid rgba(255,70,85,0.2)" }}>
          <div className="font-display text-lg text-[#FF4655]">{clips.length.toLocaleString()}</div>
          <div className="data-mono text-[9px] text-white/30">CLIPS</div>
        </div>
        <div className="rounded-sm p-2 text-center" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
          <div className="font-display text-lg text-[#10B981]">{winRate}%</div>
          <div className="data-mono text-[9px] text-white/30">WIN RATE</div>
        </div>
        <div className="rounded-sm p-2 text-center" style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
          <div className="font-display text-lg text-[#F59E0B]">
            {attackCount > defenseCount ? "ATK" : "DEF"}
          </div>
          <div className="data-mono text-[9px] text-white/30">DOMINANT</div>
        </div>
      </div>

      {/* Agent usage chart */}
      {agentData.length > 0 && (
        <div>
          <div className="section-label mb-2">AGENT USAGE</div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={agentData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 8, fill: "rgba(255,255,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 8, fill: "rgba(255,255,255,0.25)", fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                {agentData.map((entry, i) => (
                  <Cell key={i} fill={ROLE_COLORS[entry.role] || "#6B7280"} opacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Top abilities */}
      {abilityData.length > 0 && (
        <div>
          <div className="section-label mb-2">TOP ABILITIES</div>
          <div className="space-y-1">
            {abilityData.map((ab, i) => (
              <div key={ab.name} className="flex items-center gap-2">
                <span className="data-mono text-[9px] text-white/45 flex-shrink-0 truncate" style={{ minWidth: 0, maxWidth: "110px" }}>
                  {ab.name}
                </span>
                <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <div className="h-full rounded-full" style={{ width: `${(ab.count / abilityData[0].count) * 100}%`, background: "rgba(139,92,246,0.8)" }} />
                </div>
                <span className="data-mono text-[9px] text-white/30 flex-shrink-0">{ab.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Map distribution */}
      {mapData.length > 0 && (
        <div>
          <div className="section-label mb-2">BY MAP</div>
          <div className="space-y-1">
            {mapData.map((m) => (
              <div key={m.name} className="flex items-center gap-2">
                <span className="text-[10px] text-white/60 w-20 truncate">{m.name}</span>
                <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <div className="h-full rounded-full" style={{ width: `${(m.count / mapData[0].count) * 100}%`, background: "#F59E0B", opacity: 0.7 }} />
                </div>
                <span className="data-mono text-[9px] text-white/30 flex-shrink-0">{m.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Side split */}
      <div>
        <div className="section-label mb-2">SIDE SPLIT</div>
        <div className="flex h-2 rounded-full overflow-hidden">
          <div style={{ width: `${clips.length > 0 ? (attackCount / clips.length) * 100 : 50}%`, background: "#FF4655", opacity: 0.7 }} />
          <div style={{ flex: 1, background: "#3B82F6", opacity: 0.7 }} />
        </div>
        <div className="flex justify-between mt-1">
          <span className="data-mono text-[9px] text-[#FF4655]">ATK {attackCount.toLocaleString()}</span>
          <span className="data-mono text-[9px] text-[#3B82F6]">DEF {defenseCount.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
