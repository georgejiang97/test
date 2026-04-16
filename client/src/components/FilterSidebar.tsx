// VCT Ability Scout - Filter sidebar
// Tactical Operations Center aesthetic

import React, { useState } from "react";
import { X, ChevronDown, Search } from "lucide-react";
import { MAPS, AGENTS, AGENT_ROLES, SLOT_LABELS } from "@/data/clips_meta";

export interface FilterState {
  map: string | null;
  agent: string | null;
  abilitySlot: string | null;
  side: string | null;
  outcome: string | null;
  search: string;
}

export const DEFAULT_FILTERS: FilterState = {
  map: null,
  agent: null,
  abilitySlot: null,
  side: null,
  outcome: null,
  search: "",
};

interface FilterSidebarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  totalClips: number;
  filteredCount: number;
}

const ROLE_COLORS: Record<string, string> = {
  Duelist: "#FF4655",
  Initiator: "#F59E0B",
  Controller: "#8B5CF6",
  Sentinel: "#10B981",
  Unknown: "#6B7280",
};

const ROLE_ORDER = ["Duelist", "Initiator", "Controller", "Sentinel"];

function SectionHeader({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-2">
      <span className="section-label">{label}</span>
      {children}
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
  color,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`filter-pill text-[11px] px-2 py-1 rounded-sm transition-all ${active ? "active" : "text-white/50 hover:text-white/80"}`}
      style={active && color ? { borderColor: `${color}66`, color, background: `${color}18` } : undefined}
    >
      {label}
    </button>
  );
}

export default function FilterSidebar({
  filters,
  onFiltersChange,
  totalClips,
  filteredCount,
}: FilterSidebarProps) {
  const [agentExpanded, setAgentExpanded] = useState(true);
  const [mapExpanded, setMapExpanded] = useState(true);

  const set = (key: keyof FilterState, value: string | null) => {
    onFiltersChange({ ...filters, [key]: filters[key] === value ? null : value });
  };

  const hasActiveFilters =
    filters.map !== null ||
    filters.agent !== null ||
    filters.side !== null ||
    filters.outcome !== null ||
    filters.search !== "";

  const clearAll = () => onFiltersChange(DEFAULT_FILTERS);

  // Group agents by role
  const agentsByRole: Record<string, string[]> = {};
  for (const role of ROLE_ORDER) agentsByRole[role] = [];
  for (const agent of AGENTS) {
    const role = AGENT_ROLES[agent] || "Unknown";
    if (!agentsByRole[role]) agentsByRole[role] = [];
    agentsByRole[role].push(agent);
  }

  return (
    <aside
      className="flex flex-col h-full overflow-hidden"
      style={{
        background: "#0A0C10",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        width: "220px",
        minWidth: "220px",
      }}
    >
      {/* Header */}
      <div
        className="flex-shrink-0 px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div>
          <div className="section-label">FILTERS</div>
          <div className="data-mono text-[10px] text-white/30 mt-0.5">
            <span className="text-[#FF4655]">{filteredCount.toLocaleString()}</span>
            {" / "}
            {totalClips.toLocaleString()} ults
          </div>
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-[10px] text-white/40 hover:text-[#FF4655] transition-colors"
          >
            <X size={10} />
            CLEAR
          </button>
        )}
      </div>

      {/* Scrollable filters */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {/* Search */}
        <div>
          <SectionHeader label="SEARCH" />
          <div className="relative">
            <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="player, agent, ability…"
              className="w-full bg-white/5 border border-white/10 rounded-sm pl-7 pr-2 py-1.5 text-[11px] text-white/70 placeholder-white/25 focus:outline-none focus:border-[#FF4655]/50"
            />
          </div>
        </div>

        {/* Map */}
        <div>
          <SectionHeader label="MAP">
            <button
              onClick={() => setMapExpanded(!mapExpanded)}
              className="text-white/30 hover:text-white/60"
            >
              <ChevronDown size={12} className={`transition-transform ${mapExpanded ? "" : "-rotate-90"}`} />
            </button>
          </SectionHeader>
          {mapExpanded && (
            <div className="flex flex-wrap gap-1">
              {MAPS.map((m) => (
                <FilterChip
                  key={m}
                  label={m}
                  active={filters.map === m}
                  onClick={() => set("map", m)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Agent */}
        <div>
          <SectionHeader label="AGENT">
            <button
              onClick={() => setAgentExpanded(!agentExpanded)}
              className="text-white/30 hover:text-white/60"
            >
              <ChevronDown size={12} className={`transition-transform ${agentExpanded ? "" : "-rotate-90"}`} />
            </button>
          </SectionHeader>
          {agentExpanded && (
            <div className="space-y-2">
              {ROLE_ORDER.map((role) => {
                const roleAgents = agentsByRole[role] || [];
                if (!roleAgents.length) return null;
                const color = ROLE_COLORS[role];
                return (
                  <div key={role}>
                    <div
                      className="text-[9px] font-bold mb-1 tracking-widest"
                      style={{ color: `${color}99` }}
                    >
                      {role.toUpperCase()}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {roleAgents.map((agent) => (
                        <FilterChip
                          key={agent}
                          label={agent}
                          active={filters.agent === agent}
                          onClick={() => set("agent", agent)}
                          color={color}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Side */}
        <div>
          <SectionHeader label="SIDE" />
          <div className="flex gap-1">
            <FilterChip
              label="Attack"
              active={filters.side === "attack"}
              onClick={() => set("side", "attack")}
              color="#FF4655"
            />
            <FilterChip
              label="Defense"
              active={filters.side === "defense"}
              onClick={() => set("side", "defense")}
              color="#10B981"
            />
          </div>
        </div>

        {/* Outcome */}
        <div>
          <SectionHeader label="OUTCOME" />
          <div className="flex gap-1">
            <FilterChip
              label="Win"
              active={filters.outcome === "win"}
              onClick={() => set("outcome", "win")}
              color="#10B981"
            />
            <FilterChip
              label="Loss"
              active={filters.outcome === "loss"}
              onClick={() => set("outcome", "loss")}
              color="#EF4444"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        className="flex-shrink-0 px-3 py-2"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="data-mono text-[9px] text-white/20 text-center">
          VCT CHAMPIONS 2025 · 71 MAPS
        </div>
        <div className="data-mono text-[9px] text-white/15 text-center mt-0.5">
          Data: Valoscribe (MIT)
        </div>
      </div>
    </aside>
  );
}
