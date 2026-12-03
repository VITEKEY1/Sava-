import { describe, expect, it } from "vitest";
import {
  AD_SECONDS,
  CHAPTERS,
  CHAPTER_WAVES,
  CHEST_GOLD,
  MAX_META_LEVEL,
  REVIVE_SECONDS,
  addedProjectile,
  bossWave,
  buyMeta,
  canClaimQuest,
  chapterVictoryGold,
  choices,
  claimQuest,
  collectedGold,
  completeChapter,
  evolutionUpgrades,
  initialSave,
  isDifficultyUnlocked,
  isEndlessUnlocked,
  isEvolutionUpgrade,
  isFinalBossWave,
  isMiniBossWave,
  loadSave,
  recordRunProgress,
  reviveHealth,
  syncDailyState,
  unlockOrSelectClass,
  upgradedFireRate,
  upgrades,
} from "./rules";

describe("requested game rules", () => {
  it("increases fire rate by 20 percent", () => {
    expect(upgradedFireRate(2)).toBe(2.4);
  });
  it("adds one projectile per upgrade", () => {
    expect(addedProjectile(3)).toBe(4);
  });
  it("doubles collected run gold only after the reward", () => {
    expect(collectedGold(37, true)).toBe(74);
    expect(collectedGold(37, false)).toBe(37);
  });
  it("spawns a boss every 3 waves", () => {
    expect([1, 2, 3, 4, 5, 6].filter(bossWave)).toEqual([3, 6]);
  });
  it("revives with 50 percent health", () => {
    expect(reviveHealth(140)).toBe(70);
  });
  it("offers 250 gold in the free chest", () => {
    expect(CHEST_GOLD).toBe(250);
  });
  it("offers a 5 second second chance", () => {
    expect(REVIVE_SECONDS).toBe(5);
  });
  it("simulates a 2 second rewarded ad", () => {
    expect(AD_SECONDS).toBe(2);
  });
  it("cannot buy upgrades without gold", () => {
    expect(buyMeta(initialSave, "attack")).toBe(initialSave);
  });
  it("deducts a purchase and increases just the chosen upgrade", () => {
    const s = buyMeta({ ...initialSave, gold: 250 }, "attack");
    expect(s.gold).toBe(150);
    expect(s.meta).toEqual({ attack: 1, health: 0, magnet: 0, gold: 0 });
  });
});

describe("5-chapter campaign, difficulty & balance rules", () => {
  it("defines 5 chapters with 10 waves each", () => {
    expect(CHAPTERS).toHaveLength(5);
    expect(CHAPTER_WAVES).toBe(10);
  });
  it("spawns a mini-boss on wave 5 and final boss on wave 10", () => {
    const waves = Array.from({ length: CHAPTER_WAVES }, (_, i) => i + 1);
    expect(waves.filter(isMiniBossWave)).toEqual([5]);
    expect(waves.filter(isFinalBossWave)).toEqual([10]);
  });
  it("unlocks difficulty tiers sequentially per chapter and scales bonus gold", () => {
    expect(isDifficultyUnlocked(initialSave, 1, "normal")).toBe(true);
    expect(isDifficultyUnlocked(initialSave, 1, "hard")).toBe(false);
    expect(isDifficultyUnlocked(initialSave, 1, "nightmare")).toBe(false);
    expect(isEndlessUnlocked(initialSave)).toBe(false);

    const clearedNormal = completeChapter(initialSave, 1, 50, false, 120, "normal");
    expect(clearedNormal.unlockedChapter).toBe(2);
    expect(isDifficultyUnlocked(clearedNormal, 1, "hard")).toBe(true);
    expect(isDifficultyUnlocked(clearedNormal, 1, "nightmare")).toBe(false);
    expect(isEndlessUnlocked(clearedNormal)).toBe(true);

    const clearedHard = completeChapter(clearedNormal, 1, 100, false, 150, "hard");
    expect(isDifficultyUnlocked(clearedHard, 1, "nightmare")).toBe(true);
    expect(chapterVictoryGold(1, "hard")).toBe(450);
    expect(chapterVictoryGold(1, "nightmare")).toBe(660);
  });
  it("caps permanent upgrades at max level 12", () => {
    const maxed = {
      ...initialSave,
      gold: 99999,
      meta: { ...initialSave.meta, attack: MAX_META_LEVEL },
    };
    expect(buyMeta(maxed, "attack")).toBe(maxed);
  });
  it("includes crit, regen, damage upgrades and excludes already-taken one-time cards", () => {
    expect(upgrades).toContain("crit");
    expect(upgrades).toContain("regen");
    expect(upgrades).toContain("damage");
    for (let i = 0; i < 20; i++) {
      expect(choices(["pierce"])).not.toContain("pierce");
    }
  });
});

describe("daily quests and knight loadouts", () => {
  it("tracks daily quest progress, resets on a new date, and supports 2x claims", () => {
    const progressed = recordRunProgress(initialSave, 260, 2, 310, "2026-12-02");
    expect(canClaimQuest(progressed, "kills")).toBe(true);
    expect(canClaimQuest(progressed, "bosses")).toBe(true);
    expect(canClaimQuest(progressed, "survive")).toBe(true);

    const claimed = claimQuest(progressed, "kills", true);
    expect(claimed.gold).toBe(400);
    expect(canClaimQuest(claimed, "kills")).toBe(false);

    const nextDay = syncDailyState(claimed, "2026-12-03");
    expect(nextDay.daily.progress.kills).toBe(0);
    expect(nextDay.daily.claimed.kills).toBe(false);
  });

  it("unlocks and equips Vanguard and Spectre classes with gold", () => {
    const rich = { ...initialSave, gold: 2000 };
    const withVanguard = unlockOrSelectClass(rich, "vanguard");
    expect(withVanguard.gold).toBe(1400);
    expect(withVanguard.selectedClass).toBe("vanguard");
    expect(withVanguard.unlockedClasses).toContain("vanguard");

    const withSpectre = unlockOrSelectClass(withVanguard, "spectre");
    expect(withSpectre.gold).toBe(200);
    expect(withSpectre.selectedClass).toBe("spectre");

    // Re-selecting an already unlocked class costs nothing
    const backToSentinel = unlockOrSelectClass(withSpectre, "sentinel");
    expect(backToSentinel.gold).toBe(200);
    expect(backToSentinel.selectedClass).toBe("sentinel");
  });

  it("persists and loads unlocked chapters, difficulties, classes, and endless wave", () => {
    localStorage.setItem(
      "void-knight-save",
      JSON.stringify({
        gold: 500,
        bestEndlessWave: 14,
        unlockedChapter: 3,
        completedChapters: [1, 2],
        selectedChapter: 2,
        selectedDifficulty: "hard",
        selectedMode: "endless",
        unlockedClasses: ["sentinel", "vanguard"],
        selectedClass: "vanguard",
      }),
    );
    const loaded = loadSave();
    expect(loaded.unlockedChapter).toBe(3);
    expect(loaded.bestEndlessWave).toBe(14);
    expect(loaded.selectedDifficulty).toBe("hard");
    expect(loaded.selectedMode).toBe("endless");
    expect(loaded.selectedClass).toBe("vanguard");
    expect(loaded.chapterClears[1].normal).toBe(true);
    localStorage.removeItem("void-knight-save");
  });
});

describe("active upgrades and combat helpers", () => {
  it("includes orbital, drone, and nova in upgrade pool", () => {
    expect(upgrades).toContain("orbital");
    expect(upgrades).toContain("drone");
    expect(upgrades).toContain("nova");
  });

  it("scales orbital shield count, cyclic durations, and laser segment distance", async () => {
    const {
      droneCycleForLevel,
      orbitalCountForLevel,
      orbitalCycleForLevel,
      pointToSegmentDistance,
    } = await import("./engine");
    expect(orbitalCountForLevel(0)).toBe(0);
    expect(orbitalCountForLevel(1)).toBe(2);
    expect(orbitalCountForLevel(2)).toBe(3);
    expect(orbitalCountForLevel(3)).toBe(4);
    expect(orbitalCycleForLevel(1)).toEqual({ active: 12, cooldown: 9 });
    expect(orbitalCycleForLevel(3)).toEqual({ active: 16, cooldown: 7 });
    expect(droneCycleForLevel(1)).toEqual({ active: 13, cooldown: 9 });
    expect(droneCycleForLevel(2)).toEqual({ active: 16, cooldown: 7.5 });
    expect(pointToSegmentDistance(5, 3, 0, 0, 10, 0)).toBeCloseTo(3);
  });

  it("offers available evolution cards and validates Aegis front shield angles", async () => {
    const { isFrontShieldHit } = await import("./engine");
    expect(evolutionUpgrades).toEqual(["evoStorm", "evoGlacial", "evoSniper"]);
    expect(isEvolutionUpgrade("evoStorm")).toBe(true);
    expect(isEvolutionUpgrade("orbital")).toBe(false);

    const picked = choices([], ["evoStorm"]);
    expect(picked).toHaveLength(3);
    expect(picked).toContain("evoStorm");
    expect(choices(["evoStorm"], ["evoStorm"])).not.toContain("evoStorm");

    // Bullet coming straight at Aegis front (same direction as Aegis faces) is blocked
    expect(isFrontShieldHit(0, 0.1)).toBe(true);
    // Bullet coming from behind Aegis (opposite angle PI) bypasses shield
    expect(isFrontShieldHit(0, Math.PI)).toBe(false);
  });

  it("triggers Capacitor haptics only when native and enabled", async () => {
    const { HapticsService } = await import("./haptics");
    let calls = 0;
    const svc = new HapticsService({
      isNativePlatform: () => true,
      getHapticsPlugin: () => ({
        impact: async () => {
          calls += 1;
        },
      }),
    });
    await svc.impact("LIGHT");
    expect(calls).toBe(1);

    svc.enabled = false;
    await svc.impact("HEAVY");
    expect(calls).toBe(1);

    const webSvc = new HapticsService({
      isNativePlatform: () => false,
      getHapticsPlugin: () => null,
    });
    await expect(webSvc.impact("MEDIUM")).resolves.toBeUndefined();
  });
});
