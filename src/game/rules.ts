export type Language = "en" | "tr";
export type MetaKey = "attack" | "health" | "magnet" | "gold";
export type Upgrade =
  | "projectile"
  | "rate"
  | "aura"
  | "pierce"
  | "speed"
  | "heal"
  | "crit"
  | "regen"
  | "damage"
  | "orbital"
  | "drone"
  | "nova"
  | "evoStorm"
  | "evoGlacial"
  | "evoSniper";
export type ChapterId = 1 | 2 | 3 | 4 | 5;
export type Difficulty = "normal" | "hard" | "nightmare";
export type GameMode = "campaign" | "endless";
export type KnightClass = "sentinel" | "vanguard" | "spectre";
export type QuestId = "kills" | "bosses" | "survive";

export interface ChapterConfig {
  id: ChapterId;
  code: string;
  threatLevel: number;
  victoryGold: number;
  hpScale: number;
  speedScale: number;
}

export interface DifficultyConfig {
  id: Difficulty;
  enemyScale: number;
  goldScale: number;
}

export interface ClassConfig {
  id: KnightClass;
  cost: number;
  hpBonus: number;
  speedMult: number;
  damageMult: number;
  fireRateMult: number;
  baseProjectiles: number;
  spread: number;
  bulletSpeed: number;
  bulletLife: number;
  piercing: boolean;
}

export interface QuestConfig {
  id: QuestId;
  target: number;
  reward: number;
}

export interface DailyState {
  date: string;
  progress: Record<QuestId, number>;
  claimed: Record<QuestId, boolean>;
}

export type ChapterClears = Record<ChapterId, Record<Difficulty, boolean>>;

export const TOTAL_CHAPTERS = 5;
export const CHAPTER_WAVES = 10;
export const MINI_BOSS_WAVE = 5;
export const FINAL_BOSS_WAVE = 10;
export const WAVE_DURATION_SECONDS = 18;
export const MAX_META_LEVEL = 12;

export const CHAPTERS: ChapterConfig[] = [
  { id: 1, code: "01", threatLevel: 1, victoryGold: 300, hpScale: 1, speedScale: 1 },
  { id: 2, code: "02", threatLevel: 2, victoryGold: 450, hpScale: 1.28, speedScale: 1.09 },
  { id: 3, code: "03", threatLevel: 3, victoryGold: 600, hpScale: 1.58, speedScale: 1.13 },
  { id: 4, code: "04", threatLevel: 4, victoryGold: 800, hpScale: 1.88, speedScale: 1.17 },
  { id: 5, code: "05", threatLevel: 5, victoryGold: 1000, hpScale: 2.25, speedScale: 1.23 },
];

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  normal: { id: "normal", enemyScale: 1.0, goldScale: 1.0 },
  hard: { id: "hard", enemyScale: 1.5, goldScale: 1.5 },
  nightmare: { id: "nightmare", enemyScale: 2.2, goldScale: 2.2 },
};

export const KNIGHT_CLASSES: Record<KnightClass, ClassConfig> = {
  sentinel: {
    id: "sentinel",
    cost: 0,
    hpBonus: 0,
    speedMult: 1,
    damageMult: 1,
    fireRateMult: 1,
    baseProjectiles: 1,
    spread: 0.12,
    bulletSpeed: 560,
    bulletLife: 0.95,
    piercing: false,
  },
  vanguard: {
    id: "vanguard",
    cost: 600,
    hpBonus: 30,
    speedMult: 0.96,
    damageMult: 0.78,
    fireRateMult: 0.85,
    baseProjectiles: 5,
    spread: 0.16,
    bulletSpeed: 490,
    bulletLife: 0.44,
    piercing: false,
  },
  spectre: {
    id: "spectre",
    cost: 1200,
    hpBonus: -10,
    speedMult: 1.12,
    damageMult: 1.25,
    fireRateMult: 1.05,
    baseProjectiles: 1,
    spread: 0.08,
    bulletSpeed: 980,
    bulletLife: 0.72,
    piercing: true,
  },
};

export const DAILY_QUESTS: QuestConfig[] = [
  { id: "kills", target: 250, reward: 200 },
  { id: "bosses", target: 2, reward: 300 },
  { id: "survive", target: 300, reward: 250 },
];

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function createDailyState(date = getTodayKey()): DailyState {
  return {
    date,
    progress: { kills: 0, bosses: 0, survive: 0 },
    claimed: { kills: false, bosses: false, survive: false },
  };
}

export function createEmptyClears(): ChapterClears {
  return {
    1: { normal: false, hard: false, nightmare: false },
    2: { normal: false, hard: false, nightmare: false },
    3: { normal: false, hard: false, nightmare: false },
    4: { normal: false, hard: false, nightmare: false },
    5: { normal: false, hard: false, nightmare: false },
  };
}

export function getChapterConfig(id: ChapterId): ChapterConfig {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0]!;
}

export interface Save {
  gold: number;
  best: number;
  bestEndlessWave: number;
  language: Language;
  muted: boolean;
  haptics: boolean;
  chestAt: number;
  meta: Record<MetaKey, number>;
  unlockedChapter: ChapterId;
  completedChapters: ChapterId[];
  chapterClears: ChapterClears;
  selectedChapter: ChapterId;
  selectedDifficulty: Difficulty;
  selectedMode: GameMode;
  unlockedClasses: KnightClass[];
  selectedClass: KnightClass;
  daily: DailyState;
}

export const initialSave: Save = {
  gold: 0,
  best: 0,
  bestEndlessWave: 0,
  language: "en",
  muted: false,
  haptics: true,
  chestAt: 0,
  meta: { attack: 0, health: 0, magnet: 0, gold: 0 },
  unlockedChapter: 1,
  completedChapters: [],
  chapterClears: createEmptyClears(),
  selectedChapter: 1,
  selectedDifficulty: "normal",
  selectedMode: "campaign",
  unlockedClasses: ["sentinel"],
  selectedClass: "sentinel",
  daily: createDailyState(),
};

export const CHEST_GOLD = 250;
export const CHEST_COOLDOWN = 300_000;
export const REVIVE_SECONDS = 5;
export const AD_SECONDS = 2;

export const metaCost = (level: number) => 100 + level * 75;
export const bossWave = (wave: number) => wave > 0 && wave % 3 === 0;
export const isMiniBossWave = (wave: number) => wave === MINI_BOSS_WAVE;
export const isFinalBossWave = (wave: number) => wave === FINAL_BOSS_WAVE;
export const chapterVictoryGold = (chapter: ChapterId, difficulty: Difficulty = "normal") =>
  Math.round(getChapterConfig(chapter).victoryGold * DIFFICULTIES[difficulty].goldScale);
export const reviveHealth = (max: number) => max * 0.5;
export const startingHealth = (level: number, classId: KnightClass = "sentinel") =>
  Math.max(50, 100 + level * 20 + KNIGHT_CLASSES[classId].hpBonus);
export const upgradedFireRate = (rate: number) => rate * 1.2;
export const addedProjectile = (count: number) => count + 1;
export const collectedGold = (gold: number, doubled: boolean) => gold * (doubled ? 2 : 1);

export function clampChapter(value: unknown): ChapterId {
  if (typeof value === "number" && Number.isFinite(value)) {
    const n = Math.min(TOTAL_CHAPTERS, Math.max(1, Math.floor(value)));
    return n as ChapterId;
  }
  return 1;
}

export function isDifficultyUnlocked(
  save: Save,
  chapter: ChapterId,
  difficulty: Difficulty,
): boolean {
  if (chapter > save.unlockedChapter) return false;
  if (difficulty === "normal") return true;
  if (difficulty === "hard") return save.chapterClears[chapter].normal;
  return save.chapterClears[chapter].hard;
}

export function isEndlessUnlocked(save: Save): boolean {
  return save.chapterClears[1].normal || save.completedChapters.includes(1);
}

export function syncDailyState(save: Save, today = getTodayKey()): Save {
  if (save.daily.date === today) return save;
  return { ...save, daily: createDailyState(today) };
}

export function recordRunProgress(
  save: Save,
  kills: number,
  bossKills: number,
  seconds: number,
  today = getTodayKey(),
): Save {
  const synced = syncDailyState(save, today);
  return {
    ...synced,
    daily: {
      ...synced.daily,
      progress: {
        kills: synced.daily.progress.kills + Math.max(0, Math.floor(kills)),
        bosses: synced.daily.progress.bosses + Math.max(0, Math.floor(bossKills)),
        survive: synced.daily.progress.survive + Math.max(0, Math.floor(seconds)),
      },
    },
  };
}

export function canClaimQuest(save: Save, questId: QuestId): boolean {
  const cfg = DAILY_QUESTS.find((q) => q.id === questId);
  if (!cfg) return false;
  return !save.daily.claimed[questId] && save.daily.progress[questId] >= cfg.target;
}

export function claimQuest(save: Save, questId: QuestId, doubled: boolean): Save {
  const cfg = DAILY_QUESTS.find((q) => q.id === questId);
  if (!cfg || !canClaimQuest(save, questId)) return save;
  return {
    ...save,
    gold: save.gold + collectedGold(cfg.reward, doubled),
    daily: {
      ...save.daily,
      claimed: { ...save.daily.claimed, [questId]: true },
    },
  };
}

export function unlockOrSelectClass(save: Save, classId: KnightClass): Save {
  if (save.unlockedClasses.includes(classId)) {
    return { ...save, selectedClass: classId };
  }
  const cost = KNIGHT_CLASSES[classId].cost;
  if (save.gold < cost) return save;
  return {
    ...save,
    gold: save.gold - cost,
    unlockedClasses: [...save.unlockedClasses, classId],
    selectedClass: classId,
  };
}

export function completeChapter(
  save: Save,
  chapter: ChapterId,
  runGold: number,
  doubled: boolean,
  kills: number,
  difficulty: Difficulty = "normal",
): Save {
  const totalAward = collectedGold(runGold + chapterVictoryGold(chapter, difficulty), doubled);
  const completed = Array.from(new Set([...save.completedChapters, chapter])).sort(
    (a, b) => a - b,
  ) as ChapterId[];
  const nextUnlocked = clampChapter(
    Math.max(save.unlockedChapter, Math.min(TOTAL_CHAPTERS, chapter + 1)),
  );
  const clears: ChapterClears = {
    ...save.chapterClears,
    [chapter]: {
      ...save.chapterClears[chapter],
      [difficulty]: true,
    },
  };
  return {
    ...save,
    gold: save.gold + totalAward,
    best: Math.max(save.best, kills),
    completedChapters: completed,
    chapterClears: clears,
    unlockedChapter: nextUnlocked,
  };
}

export function buyMeta(save: Save, key: MetaKey): Save {
  if (save.meta[key] >= MAX_META_LEVEL) return save;
  const cost = metaCost(save.meta[key]);
  if (save.gold < cost) return save;
  return { ...save, gold: save.gold - cost, meta: { ...save.meta, [key]: save.meta[key] + 1 } };
}

export function loadSave(today = getTodayKey()): Save {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem("void-knight-save") ?? "null");
    if (!raw || typeof raw !== "object") {
      return {
        ...initialSave,
        meta: { ...initialSave.meta },
        completedChapters: [],
        chapterClears: createEmptyClears(),
        unlockedClasses: ["sentinel"],
        daily: createDailyState(today),
      };
    }
    const s = raw as Partial<Save>;
    const clean = (v: unknown, max = Infinity) =>
      typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0;

    const unlockedChapter = clampChapter(s.unlockedChapter);
    const completedChapters = Array.isArray(s.completedChapters)
      ? (Array.from(
          new Set(
            s.completedChapters.filter(
              (c): c is ChapterId =>
                typeof c === "number" && Number.isInteger(c) && c >= 1 && c <= TOTAL_CHAPTERS,
            ),
          ),
        ).sort((a, b) => a - b) as ChapterId[])
      : [];

    const clears = createEmptyClears();
    for (const ch of [1, 2, 3, 4, 5] as ChapterId[]) {
      const rawCh = s.chapterClears?.[ch];
      clears[ch] = {
        normal: rawCh?.normal === true || completedChapters.includes(ch),
        hard: rawCh?.hard === true,
        nightmare: rawCh?.nightmare === true,
      };
    }

    const selectedRaw = clampChapter(s.selectedChapter);
    const selectedChapter = selectedRaw <= unlockedChapter ? selectedRaw : unlockedChapter;
    const selectedDifficulty: Difficulty =
      s.selectedDifficulty === "hard" || s.selectedDifficulty === "nightmare"
        ? s.selectedDifficulty
        : "normal";

    const unlockedClasses: KnightClass[] = Array.isArray(s.unlockedClasses)
      ? Array.from(
          new Set([
            "sentinel" as const,
            ...s.unlockedClasses.filter(
              (c): c is KnightClass => c === "sentinel" || c === "vanguard" || c === "spectre",
            ),
          ]),
        )
      : ["sentinel"];

    const selectedClass: KnightClass =
      s.selectedClass && unlockedClasses.includes(s.selectedClass) ? s.selectedClass : "sentinel";

    const dailyRaw = s.daily;
    const daily: DailyState =
      dailyRaw && dailyRaw.date === today
        ? {
            date: today,
            progress: {
              kills: clean(dailyRaw.progress?.kills),
              bosses: clean(dailyRaw.progress?.bosses),
              survive: clean(dailyRaw.progress?.survive),
            },
            claimed: {
              kills: dailyRaw.claimed?.kills === true,
              bosses: dailyRaw.claimed?.bosses === true,
              survive: dailyRaw.claimed?.survive === true,
            },
          }
        : createDailyState(today);

    const endlessAllowed = clears[1].normal || completedChapters.includes(1);
    const selectedMode: GameMode =
      s.selectedMode === "endless" && endlessAllowed ? "endless" : "campaign";

    return {
      gold: clean(s.gold),
      best: clean(s.best),
      bestEndlessWave: clean(s.bestEndlessWave),
      language: s.language === "tr" ? "tr" : "en",
      muted: s.muted === true,
      haptics: s.haptics !== false,
      chestAt: clean(s.chestAt),
      meta: {
        attack: clean(s.meta?.attack, MAX_META_LEVEL),
        health: clean(s.meta?.health, MAX_META_LEVEL),
        magnet: clean(s.meta?.magnet, MAX_META_LEVEL),
        gold: clean(s.meta?.gold, MAX_META_LEVEL),
      },
      unlockedChapter,
      completedChapters,
      chapterClears: clears,
      selectedChapter,
      selectedDifficulty,
      selectedMode,
      unlockedClasses,
      selectedClass,
      daily,
    };
  } catch {
    return {
      ...initialSave,
      meta: { ...initialSave.meta },
      completedChapters: [],
      chapterClears: createEmptyClears(),
      unlockedClasses: ["sentinel"],
      daily: createDailyState(today),
    };
  }
}

export const upgrades: Upgrade[] = [
  "projectile",
  "rate",
  "aura",
  "pierce",
  "speed",
  "heal",
  "crit",
  "regen",
  "damage",
  "orbital",
  "drone",
  "nova",
];

export const evolutionUpgrades: Upgrade[] = ["evoStorm", "evoGlacial", "evoSniper"];

export function isEvolutionUpgrade(upgrade: Upgrade): boolean {
  return evolutionUpgrades.includes(upgrade);
}

export function choices(excluded: Upgrade[] = [], readyEvolutions: Upgrade[] = []): Upgrade[] {
  const availableEvos = readyEvolutions.filter((u) => !excluded.includes(u));
  const pool = upgrades.filter((u) => !excluded.includes(u));
  if (availableEvos.length > 0) {
    const pickedEvo = [...availableEvos].sort(() => Math.random() - 0.5).slice(0, 1);
    const regular = [...pool].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...pickedEvo, ...regular].sort(() => Math.random() - 0.5);
  }
  return [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
}
