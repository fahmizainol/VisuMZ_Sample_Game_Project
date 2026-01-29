# RPG Maker MZ Trait Codes Reference

Traits in `Enemies.json`, `Actors.json`, `Classes.json`, etc. use numeric **code** and **dataId** values. These are defined in the core engine, not in the editor.

**Source:** `js/rmmz_objects.js` — `Game_BattlerBase`

---

## Trait code constants (lines 2396–2420)

| Code | Constant               | Description                                |
| ---- | ---------------------- | ------------------------------------------ |
| 11   | `TRAIT_ELEMENT_RATE`   | Element rate (resist/weak)                 |
| 12   | `TRAIT_DEBUFF_RATE`    | Debuff rate                                |
| 13   | `TRAIT_STATE_RATE`     | State rate                                 |
| 14   | `TRAIT_STATE_RESIST`   | State resist                               |
| 21   | `TRAIT_PARAM`          | Basic param (MHP, MMP, ATK, DEF, etc.)     |
| 22   | `TRAIT_XPARAM`         | Extra param (Hit, Evasion, Critical, etc.) |
| 23   | `TRAIT_SPARAM`         | Special param                              |
| 31   | `TRAIT_ATTACK_ELEMENT` | Attack element                             |
| 32   | `TRAIT_ATTACK_STATE`   | Attack state                               |
| 33   | `TRAIT_ATTACK_SPEED`   | Attack speed                               |
| 34   | `TRAIT_ATTACK_TIMES`   | Attack times                               |
| 35   | `TRAIT_ATTACK_SKILL`   | Attack skill                               |
| 41   | `TRAIT_STYPE_ADD`      | Skill type add                             |
| 42   | `TRAIT_STYPE_SEAL`     | Skill type seal                            |
| 43   | `TRAIT_SKILL_ADD`      | Skill add                                  |
| 44   | `TRAIT_SKILL_SEAL`     | Skill seal                                 |
| 51   | `TRAIT_EQUIP_WTYPE`    | Equip weapon type                          |
| 52   | `TRAIT_EQUIP_ATYPE`    | Equip armor type                           |
| 53   | `TRAIT_EQUIP_LOCK`     | Equip lock                                 |
| 54   | `TRAIT_EQUIP_SEAL`     | Equip seal                                 |
| 55   | `TRAIT_SLOT_TYPE`      | Slot type                                  |
| 61   | `TRAIT_ACTION_PLUS`    | Action plus                                |
| 62   | `TRAIT_SPECIAL_FLAG`   | Special flag (Auto Battle, Guard, etc.)    |
| 63   | `TRAIT_COLLAPSE_TYPE`  | Collapse type                              |
| 64   | `TRAIT_PARTY_ABILITY`  | Party ability                              |

---

## TRAIT_XPARAM (code 22) — dataId = extra param type

| dataId | Property | Meaning               |
| ------ | -------- | --------------------- |
| 0      | `hit`    | Hit rate              |
| 1      | `eva`    | Evasion rate          |
| 2      | `cri`    | Critical rate         |
| 3      | `cev`    | Critical evasion rate |
| 4      | `mev`    | Magic evasion rate    |
| 5      | `mrf`    | Magic reflection rate |
| 6      | `cnt`    | Counter attack rate   |
| 7      | `hrg`    | HP regeneration rate  |
| 8      | `mrg`    | MP regeneration rate  |
| 9      | `trg`    | TP regeneration rate  |

**Usage:** Values are **summed** via `traitsSum()`. Example: `{ "code": 22, "dataId": 0, "value": 0.95 }` = 95% hit rate.

---

## TRAIT_STATE_RESIST (code 14)

**dataId** = **state ID** from the States database (`data/States.json`). Index = state (e.g. 4 = 5th state in the list).

**Usage:** `stateResistSet()` returns the set of state IDs the battler resists. If a state ID is in this set, the battler cannot be inflicted with that state. **value** is typically 1 (presence in the set is what matters). Example: `{ "code": 14, "dataId": 4, "value": 1 }` = resist state with ID 4.

---

## TRAIT_ELEMENT_RATE (code 11)

**dataId** = **element ID** from the database (Elements in the System tab). **value** = rate (e.g. 0.5 = half damage, 2.0 = double). Values are multiplied via `traitsPi()`.

---

## TRAIT_DEBUFF_RATE (code 12)

**dataId** = **paramId** (0–7: MHP, MMP, ATK, DEF, MAT, MDF, AGI, LUK). **value** = rate. Used when applying debuffs.

---

## TRAIT_STATE_RATE (code 13)

**dataId** = **state ID** from the States database. **value** = rate affecting chance of that state being applied. `traitsPi()`.

---

## TRAIT_PARAM (code 21)

**dataId** = **paramId** (basic parameter):

| dataId | Property | Meaning       |
| ------ | -------- | ------------- |
| 0      | `mhp`    | Max HP        |
| 1      | `mmp`    | Max MP        |
| 2      | `atk`    | Attack        |
| 3      | `def`    | Defense       |
| 4      | `mat`    | Magic Attack  |
| 5      | `mdf`    | Magic Defense |
| 6      | `agi`    | Agility       |
| 7      | `luk`    | Luck          |

**value** = rate; `traitsPi()`.

---

## TRAIT_SPARAM (code 23) — dataId = special param type

| dataId | Property | Meaning              |
| ------ | -------- | -------------------- |
| 0      | `tgr`    | Target rate          |
| 1      | `grd`    | Guard effect rate    |
| 2      | `rec`    | Recovery effect rate |
| 3      | `pha`    | Pharmacology         |
| 4      | `mcr`    | MP cost rate         |
| 5      | `tcr`    | TP charge rate       |
| 6      | `pdr`    | Physical damage rate |
| 7      | `mdr`    | Magic damage rate    |
| 8      | `fdr`    | Floor damage rate    |
| 9      | `exr`    | Experience rate      |

**value** = rate; `traitsPi()`.

---

## TRAIT_ATTACK_ELEMENT (code 31)

**dataId** = **element ID** from the database (Elements in the System tab).

**Usage:** `traitsSet()` returns the set of element IDs the battler attacks with. The **value** in the trait is typically 0; the engine uses **dataId** to determine which element is applied.

---

## TRAIT_ATTACK_STATE (code 32)

**dataId** = **state ID** from the States database. Adds a chance to inflict that state with normal attack. **value** can be used as rate via `attackStatesRate(stateId)`.

---

## TRAIT_ATTACK_SPEED (33) / TRAIT_ATTACK_TIMES (34)

No **dataId** filter — engine uses `traitsSumAll()`. **value** is summed across all traits of that code.

---

## TRAIT_ATTACK_SKILL (code 35)

**dataId** = **skill ID** from the Skills database. Replaces normal attack with that skill when conditions match.

---

## TRAIT_STYPE_ADD (41) / TRAIT_STYPE_SEAL (42)

**dataId** = **skill type ID** (stypeId) from the database (Skill Types in the System/Classes tab). ADD = can use that type; SEAL = cannot use that type.

---

## TRAIT_SKILL_ADD (43) / TRAIT_SKILL_SEAL (44)

**dataId** = **skill ID** from the Skills database. ADD = learn that skill; SEAL = cannot use that skill.

---

## TRAIT_EQUIP_WTYPE (51) / TRAIT_EQUIP_ATYPE (52)

**dataId** = **weapon type ID** (wtypeId) or **armor type ID** (atypeId) from the database. Determines which equipment types can be equipped.

---

## TRAIT_EQUIP_LOCK (53) / TRAIT_EQUIP_SEAL (54)

**dataId** = **equip type ID** (etypeId) — slot (e.g. 0=Weapon, 1=Shield, etc.). LOCK = cannot remove; SEAL = cannot equip that slot.

---

## TRAIT_SLOT_TYPE (code 55)

**dataId** = slot type: **0** = normal (one weapon), **1** = dual wield. Engine takes `Math.max(...set)`.

---

## TRAIT_ACTION_PLUS (code 61)

**value** = probability (0.0–1.0) for an extra action. Engine uses only **value** via `actionPlusSet()` (dataId is not used in core). **dataId** may be used by editor/plugins (e.g. skill type).

---

## TRAIT_SPECIAL_FLAG (code 62)

**dataId** = **FLAG_ID** (special ability):

| dataId | Constant              | Meaning     |
| ------ | --------------------- | ----------- |
| 0      | `FLAG_ID_AUTO_BATTLE` | Auto Battle |
| 1      | `FLAG_ID_GUARD`       | Guard       |
| 2      | `FLAG_ID_SUBSTITUTE`  | Substitute  |
| 3      | `FLAG_ID_PRESERVE_TP` | Preserve TP |

**value** is ignored; engine checks presence of trait with matching **dataId**.

---

## TRAIT_COLLAPSE_TYPE (code 63)

**dataId** = collapse type (enemy death effect):

| dataId | Effect           |
| ------ | ---------------- |
| 0      | Normal collapse  |
| 1      | Boss collapse    |
| 2      | Instant collapse |

Engine uses `Math.max(...set)`.

---

## TRAIT_PARTY_ABILITY (code 64)

**dataId** = **party ability ID** from the database (Party Ability list in System). **value** ignored; `partyAbility(abilityId)` checks if dataId matches.

---

## How traits are read (rmmz_objects.js)

- **traits(code)** — all traits with this code
- **traitsWithId(code, id)** — traits with this code and dataId
- **traitsSum(code, id)** — sum of `value` (used for xparams)
- **traitsPi(code, id)** — product of `value` (used for rates)
- **traitsSet(code)** — list of dataIds (used for attack element, state resist, etc.)

Hit/Evasion getters use `xparam(0)` and `xparam(1)`, which call `traitsSum(TRAIT_XPARAM, xparamId)`.
