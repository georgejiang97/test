// VCT Ability Scout - Main page
// Tactical Operations Center aesthetic
// Real data from Valoscribe (VCT Champions 2025, 71 maps)

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { SortAsc, SortDesc, BarChart3, Menu, X, Loader2, ExternalLink } from "lucide-react";
import type { Clip } from "@/data/clips_meta";
import { TOTAL_CLIPS, EVENT_NAME } from "@/data/clips_meta";
import ClipCard from "@/components/ClipCard";
import FilterSidebar from "@/components/FilterSidebar";
import StatsPanel from "@/components/StatsPanel";
import { DEFAULT_FILTERS } from "@/components/FilterSidebar";
import type { FilterState } from "@/components/FilterSidebar";

const CLIPS_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663324281991/D2rWjVsN5n7muWTU4ZnteG/clips_0d428ad7.json";

const PAGE_SIZE = 50;

type SortKey = "recent" | "win_rate" | "round";
type SortDir = "asc" | "desc";

export default function Home() {
  const [allClips, setAllClips] = useState<Clip[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>("recent");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"clips" | "stats">("clips");
  const listRef = useRef<HTMLDivElement>(null);

  // Load clips from CDN
  useEffect(() => {
    setLoading(true);
    fetch(CLIPS_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: Clip[]) => {
        setAllClips(data);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err.message);
        setLoading(false);
      });
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [filters, sortKey, sortDir]);

  // Apply filters
  const filteredClips = useMemo(() => {
    return allClips.filter((clip) => {
      if (filters.map && clip.map !== filters.map) return false;
      if (filters.agent && clip.agent !== filters.agent) return false;
      if (filters.abilitySlot && clip.abilitySlot !== filters.abilitySlot) return false;
      if (filters.side && clip.side !== filters.side) return false;
      if (filters.outcome && clip.outcome !== filters.outcome) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !clip.player.toLowerCase().includes(q) &&
          !clip.agent.toLowerCase().includes(q) &&
          !clip.ability.toLowerCase().includes(q) &&
          !clip.team.toLowerCase().includes(q) &&
          !clip.match.toLowerCase().includes(q)
        ) return false;
      }
      return true;
    });
  }, [allClips, filters]);

  // Sort clips
  const sortedClips = useMemo(() => {
    const sorted = [...filteredClips];
    sorted.sort((a, b) => {
      let diff = 0;
      if (sortKey === "recent") {
        diff = b.id - a.id;
      } else if (sortKey === "win_rate") {
        const aWin = a.outcome === "win" ? 1 : 0;
        const bWin = b.outcome === "win" ? 1 : 0;
        diff = bWin - aWin;
      } else if (sortKey === "round") {
        diff = a.round - b.round;
      }
      return sortDir === "asc" ? -diff : diff;
    });
    return sorted;
  }, [filteredClips, sortKey, sortDir]);

  // Paginated clips
  const visibleClips = useMemo(() => sortedClips.slice(0, page * PAGE_SIZE), [sortedClips, page]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 200) {
      setPage((p) => {
        if (p * PAGE_SIZE < sortedClips.length) return p + 1;
        return p;
      });
    }
  }, [sortedClips.length]);

  // Stats for header bar
  const winRate = filteredClips.length > 0
    ? Math.round((filteredClips.filter((c) => c.outcome === "win").length / filteredClips.filter(c => c.outcome !== "unknown").length) * 100)
    : 0;

  const topAgent = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredClips.forEach((c) => { counts[c.agent] = (counts[c.agent] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return top ? `${top[0]} (${top[1]})` : null;
  }, [filteredClips]);

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: "#0D0F12", fontFamily: "'IBM Plex Sans', sans-serif" }}
    >
      {/* ===== HEADER ===== */}
      <header
        className="flex-shrink-0 flex items-center justify-between px-4 py-2.5"
        style={{
          background: "#0A0C10",
          borderBottom: "1px solid rgba(255,70,85,0.2)",
          zIndex: 50,
        }}
      >
        <div className="flex items-center gap-3">
          {/* Mobile sidebar toggle */}
          <button
            className="lg:hidden text-white/50 hover:text-white"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-sm flex items-center justify-center"
              style={{ background: "#FF4655", fontSize: "11px", fontWeight: 800, color: "#fff", fontFamily: "'Rajdhani', sans-serif" }}
            >
              V
            </div>
            <span
              className="font-bold text-white text-sm tracking-wider hidden sm:block"
              style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.1em" }}
            >
              VCT ABILITY SCOUT
            </span>
          </div>

          <div
            className="hidden md:block px-2 py-0.5 rounded-sm text-[10px] font-mono"
            style={{ background: "rgba(255,70,85,0.1)", border: "1px solid rgba(255,70,85,0.2)", color: "#FF4655" }}
          >
            {EVENT_NAME}
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-4">
          {!loading && (
            <>
              <div className="hidden md:flex items-center gap-1">
                <span className="data-mono text-[10px] text-white/30">FILTERED</span>
                <span className="data-mono text-[10px] text-white/70">{filteredClips.length.toLocaleString()}</span>
                <span className="data-mono text-[10px] text-white/20">/ {allClips.length.toLocaleString()}</span>
              </div>
              {topAgent && (
                <div className="hidden lg:flex items-center gap-1">
                  <span className="data-mono text-[10px] text-white/30">TOP</span>
                  <span className="data-mono text-[10px] text-[#F59E0B]">{topAgent}</span>
                </div>
              )}
              {filteredClips.length > 0 && (
                <div className="hidden lg:flex items-center gap-1">
                  <span className="data-mono text-[10px] text-white/30">WIN</span>
                  <span className="data-mono text-[10px] text-[#10B981]">{winRate}%</span>
                </div>
              )}
            </>
          )}
        </div>
      </header>

      {/* ===== BODY ===== */}
      <div className="flex flex-1 overflow-hidden">
        {/* ===== LEFT SIDEBAR (desktop) ===== */}
        <div className="hidden lg:flex flex-shrink-0">
          <FilterSidebar
            filters={filters}
            onFiltersChange={setFilters}
            totalClips={allClips.length}
            filteredCount={filteredClips.length}
          />
        </div>

        {/* ===== MOBILE SIDEBAR OVERLAY ===== */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 flex"
            style={{ background: "rgba(0,0,0,0.7)" }}
            onClick={() => setSidebarOpen(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <FilterSidebar
                filters={filters}
                onFiltersChange={(f) => { setFilters(f); setSidebarOpen(false); }}
                totalClips={allClips.length}
                filteredCount={filteredClips.length}
              />
            </div>
          </div>
        )}

        {/* ===== MAIN CONTENT ===== */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab bar + sort controls */}
          <div
            className="flex-shrink-0 flex items-center justify-between px-4 py-2"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", background: "#0A0C10" }}
          >
            {/* Tabs */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab("clips")}
                className={`px-3 py-1 text-[11px] rounded-sm transition-all data-mono ${activeTab === "clips" ? "text-white" : "text-white/40 hover:text-white/70"}`}
                style={activeTab === "clips" ? { background: "rgba(255,70,85,0.12)", border: "1px solid rgba(255,70,85,0.25)", color: "#FF4655" } : { border: "1px solid transparent" }}
              >
                CLIPS
                {!loading && (
                  <span className="ml-1.5 text-[10px] opacity-60">{filteredClips.length.toLocaleString()}</span>
                )}
              </button>
              <button
                onClick={() => setActiveTab("stats")}
                className={`px-3 py-1 text-[11px] rounded-sm transition-all data-mono flex items-center gap-1 ${activeTab === "stats" ? "text-white" : "text-white/40 hover:text-white/70"}`}
                style={activeTab === "stats" ? { background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.25)", color: "#8B5CF6" } : { border: "1px solid transparent" }}
              >
                <BarChart3 size={11} />
                STATS
              </button>
            </div>

            {/* Sort controls (only in clips tab) */}
            {activeTab === "clips" && (
              <div className="flex items-center gap-1">
                <span className="data-mono text-[9px] text-white/25 mr-1">SORT</span>
                {(["recent", "win_rate", "round"] as SortKey[]).map((key) => {
                  const labels: Record<SortKey, string> = { recent: "ID", win_rate: "WIN", round: "RND" };
                  const isActive = sortKey === key;
                  return (
                    <button
                      key={key}
                      onClick={() => toggleSort(key)}
                      className={`flex items-center gap-0.5 px-2 py-0.5 rounded-sm text-[10px] data-mono transition-all ${isActive ? "text-white" : "text-white/35 hover:text-white/60"}`}
                      style={isActive ? { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" } : { border: "1px solid transparent" }}
                    >
                      {labels[key]}
                      {isActive && (sortDir === "desc" ? <SortDesc size={9} /> : <SortAsc size={9} />)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Content area */}
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <Loader2 size={24} className="animate-spin text-[#FF4655]" />
              <span className="data-mono text-[11px] text-white/40">LOADING ULTIMATE CLIPS…</span>
            </div>
          ) : loadError ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2">
              <span className="data-mono text-[11px] text-[#FF4655]">LOAD ERROR</span>
              <span className="data-mono text-[10px] text-white/30">{loadError}</span>
            </div>
          ) : activeTab === "stats" ? (
            <div className="flex-1 overflow-hidden">
              <StatsPanel clips={filteredClips} />
            </div>
          ) : (
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5"
              onScroll={handleScroll}
            >
              {sortedClips.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-2 pt-20">
                  <span className="data-mono text-[11px] text-white/30">NO CLIPS MATCH FILTERS</span>
                  <span className="data-mono text-[10px] text-white/20">Try clearing some filters</span>
                </div>
              ) : (
                <>
                  {visibleClips.map((clip, i) => (
                    <ClipCard key={clip.id} clip={clip} index={i} />
                  ))}
                  {visibleClips.length < sortedClips.length && (
                    <div className="py-4 text-center">
                      <span className="data-mono text-[10px] text-white/25">
                        Showing {visibleClips.length.toLocaleString()} of {sortedClips.length.toLocaleString()} — scroll for more
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
