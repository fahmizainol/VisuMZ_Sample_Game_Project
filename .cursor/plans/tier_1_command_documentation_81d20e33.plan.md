---
name: Tier 1 Command Documentation
overview: Create a standalone plugin with JSDoc-documented aliases and magic number constants for the 20 most commonly used Game_Interpreter commands in RPG Maker MZ.
todos:
    - id: create-plugin-structure
      content: Create plugin file with proper RPG Maker MZ plugin header metadata
      status: pending
    - id: create-constants
      content: Add constant enums for magic numbers to the plugin
      status: pending
    - id: create-aliases-messages
      content: Create documented aliases for message commands (101-105)
      status: pending
    - id: create-aliases-control
      content: Create documented aliases for control flow commands (111, 117, 121-124)
      status: pending
    - id: create-aliases-inventory
      content: Create documented aliases for inventory/party commands (125-126, 129, 201, 203)
      status: pending
    - id: create-aliases-audio
      content: Create documented aliases for audio commands (241-242, 245, 250)
      status: pending
    - id: validate
      content: Test that plugin loads, aliases work, and documentation renders in IDE
      status: pending
isProject: false
---

# Tier 1 Command Documentation Enhancement

## Scope

Create a standalone plugin file `[js/plugins/CommandAliases.js](js/plugins/CommandAliases.js)` that provides readable aliases with JSDoc documentation and magic number constants for 20 high-priority `Game_Interpreter` commands.

## Benefits of Plugin Approach

- **Non-invasive:** Doesn't modify core `[js/rmmz_objects.js](js/rmmz_objects.js)`
- **Portable:** Can be shared/reused across projects
- **Maintainable:** Easy to enable/disable via Plugin Manager
- **Update-safe:** Core file updates won't overwrite the work
- **Standard practice:** Follows RPG Maker plugin conventions

## Implementation Approach

### 1. Create Plugin Structure

New file: `[js/plugins/CommandAliases.js](js/plugins/CommandAliases.js)`

Include standard RPG Maker MZ plugin header with:

- Plugin name: "Command Aliases"
- Author info
- Description
- Help text explaining usage
- Version number

### 2. Add Constants Section

Define all magic number constants in the plugin:

- **Message constants:** `MessageBackground`, `MessagePosition`, `FaceIndex`
- **Operation constants:** `OperationType` (Set, Add, Sub, Mul, Div, Mod)
- **Comparison constants:** `ComparisonType` (Equal, GreaterEqual, LessEqual, etc.)
- **Condition types:** `ConditionalBranchType` (Switch, Variable, SelfSwitch, Timer, Actor, etc.)
- **Direction constants:** Direction values (2, 4, 6, 8)
- **Audio constants:** Fade duration defaults

### 3. Create Documented Aliases

For each of the 20 Tier 1 commands, create an alias with comprehensive JSDoc:

```javascript
/**
 * Command 102: Show Choices
 * Displays a choice window for player selection.
 * @param {Array} params - The command parameters
 * @param {Array<string>} params[0] - Array of choice text options
 * @param {number} params[1] - Cancel type (-2: disallow, -1: branch, 0+: choice index)
 * @param {number} params[2] - Default choice index
 * @param {number} params[3] - Position type (use MessagePosition constants)
 * @param {number} params[4] - Background type (use MessageBackground constants)
 * @returns {boolean} False if message system busy, true otherwise
 */
Game_Interpreter.prototype.showChoices = Game_Interpreter.prototype.command102;
```

### 4. Command Priority List

**Messages & Input (5 commands):**

- command101 (showText) - already has JSDoc
- command102 (showChoices)
- command103 (inputNumber)
- command104 (selectItem)
- command105 (showScrollingText)

**Control Flow (6 commands):**

- command111 (conditionalBranch) - complex, needs detailed constants
- command117 (commonEvent)
- command121 (controlSwitches)
- command122 (controlVariables) - complex, needs operation type constants
- command123 (controlSelfSwitch)
- command124 (controlTimer)

**Inventory & Party (5 commands):**

- command125 (changeGold)
- command126 (changeItems)
- command129 (changePartyMember)
- command201 (transferPlayer)
- command203 (setEventLocation)

**Audio (4 commands):**

- command241 (playBGM)
- command242 (fadeoutBGM)
- command245 (playBGS)
- command250 (playSE)

## Plugin File Structure

New file: `[js/plugins/CommandAliases.js](js/plugins/CommandAliases.js)`

```
1. Plugin metadata header (comment block)
2. Constants section
3. Message command aliases (5 commands)
4. Control flow command aliases (6 commands)
5. Inventory/party command aliases (5 commands)
6. Audio command aliases (4 commands)
```

## Usage After Implementation

Developers can use either style:

```javascript
// Old way (still works)
interpreter.command101(["Actor1", 0, 0, 2, "Harold"]);

// New way (readable)
interpreter.showText([
    "Actor1",
    FaceIndex.TOP_LEFT,
    MessageBackground.WINDOW,
    MessagePosition.BOTTOM,
    "Harold",
]);
```

## Effort Breakdown

- **Plugin header:** ~5 minutes
- **Constants creation:** ~30-45 minutes (one-time setup)
- **Per-command alias + JSDoc:** ~3-5 minutes each × 20 commands = ~60-100 minutes
- **Testing & validation:** ~20 minutes

**Total estimated time:** ~2-3 hours
**Token cost estimate:** Approximately $0.20-$0.40 in API costs
