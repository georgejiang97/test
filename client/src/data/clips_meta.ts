// VCT Ability Scout — Metadata for Valoscribe Champs 2025 data
// Source: https://github.com/SphinxNumberNine/valoscribe

export interface Clip {
  id: number;
  match: string;
  map: string;
  round: number;
  agent: string;
  agentRole: string;
  ability: string;
  abilitySlot: string;
  player: string;
  team: string;
  side: string;
  outcome: string;
  ts: number;
  url: string;
}

export const EVENT_NAME = 'VCT Champions 2025';
export const TOTAL_CLIPS = 1643;

export const AGENTS: string[] = ["Breach", "Brimstone", "Chamber", "Cypher", "Deadlock", "Fade", "Gekko", "Harbor", "Jett", "KAY/O", "Killjoy", "Neon", "Omen", "Raze", "Sage", "Skye", "Sova", "Tejo", "Viper", "Vyse", "Waylay", "Yoru"];
export const MAPS: string[] = ["Abyss", "Ascent", "Bind", "Corrode", "Haven", "Lotus", "Sunset"];
export const ABILITIES: string[] = ["Annihilation", "Armageddon", "Bladestorm", "Convergent Paths", "Dimensional Drift", "From The Shadows", "Hunter'S Fury", "Lockdown", "Neural Theft", "Nightfall", "Null/Command", "Orbital Strike", "Overdrive", "Reckoning", "Resurrection", "Rolling Thunder", "Seekers", "Showstopper", "Steel Garden", "Thrash", "Tour De Force", "Viper'S Pit"];
export const TEAMS: string[] = ["DRX", "Dragon Ranger Gaming", "EDward Gaming", "FNATIC", "G2 Esports", "GIANTX", "Guangzhou Huadu Bilibili Gaming(Bilibili Gaming)", "MIBR", "NRG", "Paper Rex", "Rex Regum Qeon", "Sentinels", "T1", "Team Heretics", "Team Liquid", "Xi Lai Gaming"];

export const AGENT_ROLES: Record<string, string> = {
  "Breach": "Initiator",
  "Brimstone": "Controller",
  "Chamber": "Sentinel",
  "Cypher": "Sentinel",
  "Deadlock": "Sentinel",
  "Fade": "Initiator",
  "Gekko": "Initiator",
  "Harbor": "Controller",
  "Jett": "Duelist",
  "KAY/O": "Unknown",
  "Killjoy": "Sentinel",
  "Neon": "Duelist",
  "Omen": "Controller",
  "Raze": "Duelist",
  "Sage": "Sentinel",
  "Skye": "Initiator",
  "Sova": "Initiator",
  "Tejo": "Duelist",
  "Viper": "Controller",
  "Vyse": "Controller",
  "Waylay": "Duelist",
  "Yoru": "Initiator",
};

export const SLOT_LABELS: Record<string, string> = {
  C: 'C — Signature',
  Q: 'Q — Second Ability',
  E: 'E — Main Ability',
  X: 'X — Ultimate',
  '?': 'Unknown',
};
