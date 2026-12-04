# LifeQuest game rules

The functions in `src/domain/services` implement this document. Constants live in `src/domain/rules.ts`. If a number changes, change both.

## A new save

A first launch with an empty database opens onboarding. Confirming a character creates one player and one character.

- The name, avatar, and class come from onboarding
- Level 1, 0 experience, 0 unspent attribute points
- Each attribute starts at 5
- 0 gold, and 0 gold earned
- Empty quest log, inventory, and equipment slots
- The class starting skill is recorded
- Onboarding is marked complete

A save created before onboarding keeps its Adventurer record. Migration marks that save complete so it opens on Home. It has no class and no avatar.

## Experience and levels

Experience required to leave the current level:

```text
round(100 × level ^ 1.5)
```

| Current level | Experience to advance |
| --- | ---: |
| 1 | 100 |
| 2 | 283 |
| 3 | 520 |
| 4 | 800 |
| 5 | 1118 |

Experience is spent one level at a time. Leftover experience carries into the new level. One grant can cross several levels. Each level gained adds 3 unspent attribute points, so two levels add 6 and three levels add 9. Points are not assigned automatically, and they stay unspent until the player allocates them. A save keeps the level, experience, and unspent points it already has. This grant applies to levels gained from now on. It does not add points for levels the character already passed. A single grant stops if it would gain more than 100 levels.

## Attributes

Stored attributes are the starting value plus points the player has spent. Effective attributes, which the character screen shows, are:

```text
base 5
+ grown points spent on that attribute
+ 3 for each of the class's two primary attributes
+ the sum of that attribute on equipped items
```

The stored number is the base plus the grown points. The class bonus and item bonuses are not written back onto the stored attributes. Equipping or unequipping does not change unspent points or the stored attributes.

| Class | Primary attributes | Level 1 skill |
| --- | --- | --- |
| Warrior | Strength, Vitality | Iron Will |
| Mage | Intelligence, Wisdom | Scholar's Mind |
| Assassin | Agility, Strength | Focused Mind |
| Ranger | Agility, Wisdom | Explorer's Instinct |

A character with no class, or with an older class id that is no longer offered, receives no primary bonus. Older ids `rogue` and `cleric` still load.

One unspent point raises one stored attribute by 1. A confirmation may spend several points, on one attribute or across attributes. The total must be a positive whole number no greater than the unspent points. A stored attribute has no maximum. The class bonus is not stored and is not spent. Spent points are not returned. Every class can raise every attribute.

A class does not limit which quests a character can take. Some system quests name a class they suggest. That suggestion does not hide the quest, and it does not change the reward.

## Skills

Each offered class has three passive skills. The level 1 skill is written into the save at creation. The level 5 skill and the level 10 skill are written when the character reaches those levels, including when one experience grant crosses both. A skill already stored is not written again. A save that is missing the skills its level already earned receives only those missing rows. Level, experience, attributes, and unspent points are left as they are.

The stored ids of the original level 1 skills stay `discipline`, `insight`, `veil`, and `trail`. Their displayed names are the names below.

| Class | Level 1 | Level 5 | Level 10 |
| --- | --- | --- | --- |
| Warrior | Iron Will | Endurance | Unbreakable |
| Mage | Scholar's Mind | Deep Understanding | Arcane Insight |
| Assassin | Focused Mind | Silent Momentum | Perfect Execution |
| Ranger | Explorer's Instinct | Adaptability | Pathfinder |

A skill does not change attributes and does not change the gold reward. When a completed quest matches an unlocked skill, that skill adds 10% of the quest's base experience, rounded to the nearest whole number. Each matching skill adds its own share to the base. The shares are not applied on top of each other. The quest keeps its base reward. The completion row stores the base experience, each skill share, the bonus total, and the experience actually granted. That granted total is the base plus the bonus. Later edits to the quest, and skills unlocked later, leave that row as it was written. A completion saved before the breakdown existed keeps its awarded experience as the base and records a bonus of zero.

| Skill | Matches |
| --- | --- |
| Iron Will | Fitness |
| Endurance | Health, fitness |
| Unbreakable | A daily quest, when a daily quest was completed on the previous local day |
| Scholar's Mind | Learning |
| Deep Understanding | Learning |
| Arcane Insight | Main quests |
| Focused Mind | Work, mindfulness |
| Silent Momentum | A daily quest, when another daily quest was already completed today |
| Perfect Execution | Hard, epic, and legendary quests |
| Explorer's Instinct | Exploration |
| Adaptability | Creative, social |
| Pathfinder | Weekly quests |

Exploration matches Explorer's Instinct. Home matches no skill. A new custom quest starts in Home until the player chooses another category. The side quest Explore a new place uses Exploration. A quest already saved keeps the category it has. A quest that matches nothing receives its base experience only. An archived quest cannot be completed, so no skill applies. Completing a main quest and completing one of its side quests are two completions. Each is rewarded once.

A class does not open another class's skills. There is no class change and no skill point.

## Quests

A quest is a main quest, a side quest, a daily quest, or a weekly quest. It also has one category and one difficulty. Creating or editing a quest copies the reward below onto the quest. Later changes to this table do not rewrite rewards already stored on a quest or on a completed occurrence.

| Difficulty | Experience | Gold |
| --- | --- | ---: |
| Trivial | 15 | 5 |
| Easy | 30 | 12 |
| Normal | 60 | 25 |
| Hard | 110 | 50 |
| Epic | 200 | 100 |
| Legendary | 360 | 200 |

A title is required. The description may be empty. A due date, when set, is a real calendar date `YYYY-MM-DD`. Rewards are the experience and gold from the difficulty. They are never negative. A new custom quest starts in the Home category. The player can choose another category before saving. Home is the neutral category: no passive skill matches it.

Main quests can contain side quests. A side quest has one parent or none. A main quest cannot be nested inside another quest. Required side quests must be completed before the parent can be completed. Optional side quests do not block it. A main quest with no side quests can be completed directly. Progress is the share of required side quests that are complete. Completing the parent grants its own reward once.

The game also keeps a catalog of system quests. A new character receives the first chapter of the main story. Its first required deed and its optional deeds are created with the chapter. Each later required deed is created when the previous required deed is completed. Optional deeds never block the chapter. The chapter itself can be completed only after every required deed is complete, and that completion opens the next chapter. The story has three chapters. Opening the log again does not create a second copy of a deed that is already saved.

Each local day the log receives exactly three system daily quests, and each Monday-to-Sunday week receives exactly three system weekly quests. The choice is fixed for that date or week: it is a rotation of the catalog, not a fresh random draw. Opening the app again does not add more and does not change the set. A system daily or weekly that is not in the current set is archived until the rotation selects it again. Completing one still uses the same occurrence and reward rules. The next day or week selects again.

Side quests on the quest board wait until the player accepts one. Accepting adds an active side quest and grants nothing. The same board quest cannot be accepted again, including after it is completed. Custom quests stay in the log beside the system quests. A system quest cannot be edited, archived by hand, or deleted.

Daily and weekly quests keep one definition and one occurrence per period. A daily period key is `day:YYYY-MM-DD` from the device's local calendar. A weekly period key is `week:YYYY-MM-DD`, and that date is the Monday opening the Monday–Sunday week. The keys do not depend on language or on UTC. Opening the log again in the same period does not create another occurrence. Completing an occurrence leaves the definition active, so the next period can be completed too. Each occurrence grants the reward stored on that occurrence, once.

## Completion

An active, unarchived quest can be completed when its rules allow it. A daily or weekly quest completes its current occurrence. Completion:

- Marks the one-time quest, or the occurrence, completed and stores the time
- Writes one completion record with the experience and gold from that quest or occurrence
- Adds the gold to gold on hand and to lifetime gold earned
- Applies the experience, including any level gains
- Opens any achievement milestones the new totals satisfy, then grants each new milestone's gold and experience once

The base payout, completion record, character progression and quest or occurrence status commit together. Each batch of new milestone unlocks and its rewards commits in a subsequent transaction. A second attempt finds the quest or occurrence already complete, or hits the unique completion row, and rolls the transaction back. No partial reward remains. Each completion record counts toward quest achievements, including each daily or weekly occurrence. The count uses the quest type and category stored on the completion. Editing the quest later does not change that record or a milestone that already opened.

Achievement experience is applied after the quest reward and can level the character. It does not open further milestones in the same transaction. Dismissing the reward notice does not grant the quest reward or the milestone reward again.

## Achievements

Achievements are a catalog of milestones. Each milestone has a stable id, a requirement, and a gold and experience reward. Opening a milestone stores that reward. A later catalog edit does not change a reward already stored, and an opened milestone stays open. The first milestone of an achievement does not block the later ones. One event can open several milestones, in catalog order, and each reward is granted once.

Quest milestones read completion records. Category and exploration milestones read the category stored at completion. Daily and weekly streaks use the same local period keys as quest occurrences. Several completions in one day or week count once toward that streak. A missed day or week ends the current streak and does not lock a milestone that already opened. Side and main quests do not advance a streak. Attribute milestones count points spent, not unspent points. Skill milestones count unlocked passive skills for the character. Each offered class has three passives, so Skilled Adventurer opens at 1, 2, and 3 skills. Collection milestones count distinct owned catalog items, and equipped milestones count occupied slots. Unequipping can lower the current slot count and cannot lock an opened milestone.

Version 7 copies older unlock rows onto the matching milestones with a stored reward of zero. It does not pay those rows again, and it does not open milestones that were not already recorded.

Archiving hides an active quest from the log and keeps the row. A completed one-time quest stays in history. An active quest can be deleted only when it has no completion records and no sub quests.

## Daily streak

The daily streak is stored on the save (`streak_states`). It is separate from the Daily Streak achievement above, which still reads completion records and keeps its own milestones and rewards. Rules live in `src/domain/services/streakService.ts`. Numbers live in `src/domain/rules.ts`.

### What counts

Completing a system daily quest counts for that local day. Custom, weekly, main, and side quests do not count. The rule is the single predicate `countsTowardStreak`.

The first counting completion of a local day adds 1 to the streak. Later completions the same day add nothing. The streak is a counter, not a count of dates: when the X2 Streak stat triggers, that day adds 2. The X2 chance is the sum of the stat on equipped items, capped at 15%, and it is rolled once, on the first counting completion of the day.

A streak that starts from 0 opens a new run. The best streak is kept.

### Breaking

The day after the last counting day, the streak is still alive and at risk. When a whole local day passes with nothing counted, the streak breaks: the current streak becomes 0, and the lost value, its run, and the missed day are kept so the streak can be recovered.

### Recovery

One missed day can be recovered. The recovery must happen within the 2 local days after the missed day (the 48 hours after it ends), and every day after the missed day, up to yesterday, must have counted. Two missed days in a row cannot be recovered.

Recovering joins the lost streak to anything counted since, and the original run continues, so milestone gifts already earned on it are not earned again. The repaired day itself adds nothing. One missed day can be recovered once.

| Method | Cost | Limit |
| --- | --- | --- |
| Fitness challenge | Do one small exercise (push-ups, squats, pull-ups, plank, 2 km run) | Uses a free recovery. At most 2 a calendar month |
| Watch an ad | Mock ad, for the demo | Uses a free recovery |
| Recovery Shield (gold) | 1000 gold on hand. Lifetime gold earned does not change | None |
| Recovery Shield (purchase) | Real money. Mocked for the demo: nothing is charged | None |

Free recoveries per local calendar month depend on the streak that was lost:

| Lost streak (at least) | Free recoveries a month |
| ---: | ---: |
| Below 10 | 0 |
| 10 | 1 |
| 50 | 2 |
| 100 | 3 |
| 200 | 5 |

When the free recoveries or the fitness recoveries for the month are used up, only the shields remain.

### Milestone gifts

| Streak reached | Guaranteed item | Gacha rolls |
| ---: | --- | ---: |
| 1 | Common | 1 |
| 3 | Common | 1 |
| 7 | Common | 1 |
| 14 | Uncommon | 1 |
| 30 | Rare | 2 |
| 60 | Epic | 3 |
| 90 | Legendary | 3 |
| 100 | Legendary | 3 |
| 110, 120, 130, … | Legendary | 3 |

The milestone item is drawn from the listed rarity. Lucky Roll applies to the bonus draws. A gift is earned when the streak reaches the milestone, including a day that jumps past it by 2. Each gift is earned once per run. A broken streak that is not recovered starts a new run, so the gifts can be earned again. Opening a gift deposits the guaranteed item and the results of its bonus draws in Inventory, then marks the gift claimed in the same database transaction.

### Milestone recap

When a counting completion brings the streak to a recap milestone, a recap opens over the screen: the streak, the character's level, the achievements unlocked and quests completed, the milestone gift when that day has one, and a last page with a card the player can share as a picture or save. Recap milestones are 30 and 60 days, then every multiple of 100 (100, 200, 300, …). A day that jumps past one by 2 opens it. A recovery does not open it. The Streak screen can open the recap for the current streak at any time. Rules: `streakRecapMilestone` in `src/domain/services/streakService.ts`; numbers: `STREAK_RECAP_DAYS` and `STREAK_RECAP_EVERY` in `src/domain/rules.ts`.

### Flame ranks

The streak flame changes look as the current streak grows. The ranks are Spark (1 day), Kindle (3), Flame (7), Blaze (14), Scarlet (30), Rose (60), Amethyst (90), Sapphire (100), Glacier (180), Solar (365), Phoenix (500), and Eternal (730). A rank is shown while the current streak is at or above its value, so a broken streak goes back to the first rank. Solar, Phoenix, and Eternal wear crowns. Ranks are cosmetic: reaching one grants nothing and does not change milestone gifts or the recap. At risk, the flame of the current rank flickers and shrinks toward midnight; with no active streak, an unlit outline is shown. The Streak screen shows the current rank and the next five, with the days left to the next one, and a window that lists all twelve: ranks reached in full colour, ranks not reached yet as uncoloured outlines of their shapes. Numbers: `STREAK_FLAME_DAYS` in `src/domain/rules.ts`.

### Warnings and reminders

The streak status is `idle` (no streak), `safe` (today counted), `at_risk` (a streak is running and today has not counted), `urgent` (at risk and the reminder time has passed), or `recoverable`. The reminder time is a local `HH:MM`, 20:00 by default, and can be turned off. On Android and iOS, local reminders are scheduled for the next 3 days and rebuilt whenever the streak changes. Today's reminder is skipped once today counts. The sidebar shows the current streak. The at-risk flame becomes smaller as local midnight approaches.

On web, set the switch and time in **Settings → Streak reminders**. The reminder appears in the app once per local day when LifeQuest is open and today's streak has not counted. With browser permission on HTTPS, a background tab can also display a browser notification. A closed LifeQuest tab does not send reminders.

## Equipment

Three slots: weapon, armor, and accessory. A slot holds one item or nothing. An item equips only in its own slot. Equipping into a filled slot replaces the previous item, and that previous item stays owned. Unequipping clears the slot and leaves the item owned. An item the character does not own cannot be equipped. One item cannot fill two slots. Shop purchases are limited to pieces the player does not own. Rolled copies can repeat. Empty slots add nothing.

The shop sells twelve fixed pieces. A purchase checks the catalog, rejects a second copy, and rejects a price the gold on hand cannot cover. It then subtracts that price from gold on hand and adds the item, in one transaction. Lifetime gold earned does not change. A failed purchase leaves the gold and the inventory as they were. Buying does not equip the item. Epic and legendary are rarities the model can show. This catalog does not sell them.

| Piece | Slot | Rarity | Bonus | Price |
| --- | --- | --- | --- | ---: |
| Worn Blade | Weapon | Common | +1 STR | 45 |
| Hunting Bow | Weapon | Uncommon | +2 AGI | 110 |
| Oak Staff | Weapon | Uncommon | +1 INT, +1 WIS | 110 |
| Wayfarer Spear | Weapon | Rare | +1 STR, +2 AGI, +1 VIT | 200 |
| Travel Cloak | Armor | Common | +1 VIT | 45 |
| Leather Jerkin | Armor | Uncommon | +1 AGI, +1 VIT | 110 |
| Scholar Robe | Armor | Rare | +2 INT, +1 WIS | 200 |
| Pathfinder Coat | Armor | Rare | +1 AGI, +2 VIT | 200 |
| Copper Band | Accessory | Common | +1 WIS | 45 |
| Focus Charm | Accessory | Uncommon | +2 INT | 110 |
| Swift Band | Accessory | Uncommon | +1 AGI, +1 WIS | 110 |
| Heartwood Locket | Accessory | Rare | +1 VIT, +2 WIS, +1 STR | 200 |

A new save starts with empty inventory and empty slots. Opening the app does not grant a piece. Equipped Coin Boost applies when a quest is completed.

## Achievements

Achievements open once, when the save first meets the mark. Lifetime gold earned is the mark for gold, so holding less gold later does not close it.

| Achievement | Opens when |
| --- | --- |
| First Steps | 1 quest completed |
| Seasoned | 10 quests completed |
| Rising | Level 5 |
| Proven | Level 10 |
| Skilled Adventurer | 1 / 2 / 3 passive skills unlocked |
| Coinpurse | 100 gold earned |

## Campaign story combat

The Story tab is a separate loop from IRL Main Story quests. It has five chapters with 5, 10, 15, 15, and 15 stages. Stages clear in order. Clearing a chapter opens the next.

Each battle is turn-based. The player chooses Attack, Skill, or Run. Attack deals physical damage. Skill spends MP for a stronger class strike. Run may flee based on agility; a failed run lets the enemy strike. Effective attributes and equipped gear feed player combat stats. Victory grants a small amount of experience and gold, and may drop an unowned catalog item. Defeat subtracts a fixed gold cost (never below zero). Fleeing changes nothing in the save. Daily and weekly quests remain the main experience source.

## What the rules refuse

- Negative experience, gold, or attributes
- A level below 1
- Completing a quest that is not active
- A quest with a blank title, an impossible due date, a parent that is not an open main quest, or a nested main quest
- Completing a quest that is not active, repeating a completion, or completing a main quest while a required sub quest is open

## Gacha and duplicate upgrades

A draw costs **50 gold on hand** and grants one unequipped copy. Gear Draw is accessible from the sidebar and offers batches of 1, 5, and 10 for 50, 250, and 500 gold. All copies in a batch are awarded together. The reveal shows the rarest result and the recent list shows every result. All twelve shop pieces can drop, plus the Epic Ember Sabre (+3 STR, +2 AGI) and Legendary Astral Mantle (+3 WIS, +3 VIT). Draws first choose a rarity, then choose uniformly from that tier. Every copy has a separate inventory id, even when the player already owns the same model.

| Rarity | Base draw chance | At 15% Lucky Roll | Upgrade success to next tier |
| --- | ---: | ---: | ---: |
| Common | 45% | 35% | 80% |
| Uncommon | 33% | 28% | 60% |
| Rare | 15% | 22% | 40% |
| Epic | 6% | 11% | 20% |
| Legendary | 1% | 4% | Max tier |

A roll chooses Coin Boost, Lucky Roll or Double Streak with equal probability, so every rolled copy has one effect. Number tiers 1–5 in the order above. The primary effect is a whole percent from 1 to tier × 2 for Coin Boost or tier × 3 for the other effects. A copy has a 5% / 15% / 35% / 60% / 80% chance of receiving a second, distinct effect from Common through Legendary. Its maximum is tier × 1 for Coin Boost or tier × 2 for the other effects. An upgrade keeps an existing second effect; a copy without one rolls the chance for its new rarity after a successful promotion. The effects belong to that copy permanently and are active while it occupies its weapon, armor or accessory slot. The equipment caps apply across all effects. Older copies retain their effects. Shop and campaign pieces retain their original combat attributes.

- **Coin Boost** adds `floor(base quest gold × equipped percent / 100)` to both spendable and lifetime gold. The sum across slots is capped at 10%. Each actual one-time or recurring completion records its final award. Purchases, campaign payouts and achievement grants use their normal amounts.
- **Lucky Roll** is capped at 15% across slots. At intermediate values the five odds interpolate linearly between the two table columns. At 15%, exactly 15 percentage points move from Common/Uncommon to Rare/Epic/Legendary.
- **Double Streak** exposes an equipped chance capped at 15% for the streak engine. The streak command owns the once-per-day decision.
- **Upgrade** has a dedicated workshop. After choosing an unequipped base, select 1–4 unequipped rolled copies of the same catalog item. Each copy after the first adds 5 percentage points. After three consecutive failed upgrades per account, the next attempt receives +5 percentage points, rising by +5 for each further failure, up to +20. Any successful upgrade resets this counter. The sum of base, materials, and failure bonus is capped at 95%. The server updates the counter in the same transaction as the consumed gear and stores an idempotent receipt, so retrying the same request never increments the counter again. Existing accounts start at zero. Every selected material is consumed. Success promotes the base one tier and adds 2 percentage points to its primary Coin Boost or 3 to its other primary effects, up to the cap. If the base does not already have a secondary effect, a successful promotion rolls the second-effect chance of its new rarity. Failure also destroys the base. Material rarity does not affect the chance.
