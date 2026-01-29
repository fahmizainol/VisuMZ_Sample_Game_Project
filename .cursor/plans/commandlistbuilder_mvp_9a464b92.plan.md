---
name: CommandListBuilder MVP
overview: Create a minimal JavaScript CommandListBuilder development tool that generates RPG Maker MZ event command JSON, featuring 8-10 essential commands with JSDoc type safety and integration with existing CommandAliases constants.
todos:
    - id: create-main-builder
      content: Create CommandListBuilder.js with core class, indent management, and build() method
      status: pending
    - id: implement-message-commands
      content: Add showText, showChoices, and comment methods with multi-line handling
      status: pending
    - id: implement-control-flow
      content: Add if/setSwitch/setVariable methods and ConditionalBranchBuilder helper
      status: pending
    - id: implement-game-state
      content: Add changeGold and transfer methods
      status: pending
    - id: implement-utility
      content: Add wait and script methods with multi-line support
      status: pending
    - id: create-type-definitions
      content: Create CommandListBuilder.d.ts with TypeScript definitions for IDE support
      status: pending
    - id: create-helper-builders
      content: Implement ChoiceBranchBuilder and ConditionalBranchBuilder classes
      status: pending
    - id: create-examples
      content: Create examples/builderExamples.js with test cases
      status: pending
    - id: validate-output
      content: Test generated JSON against real Map013.json event structures
      status: pending
isProject: false
---

# CommandListBuilder MVP Implementation

## Overview

Build a development tool in `[js/plugins/CommandListBuilder.js](js/plugins/CommandListBuilder.js)` that provides a fluent API for generating RPG Maker MZ event command lists programmatically. This integrates with your existing `[js/plugins/CommandAliases.js](js/plugins/CommandAliases.js)` plan to reuse constants.

## Architecture

```mermaid
flowchart TB
    DevScript[Developer Script]
    Builder[CommandListBuilder]
    HelperBuilders[Helper Builders]
    Constants[CommandAliases Constants]
    Output[Event JSON]

    DevScript -->|creates| Builder
    Builder -->|uses| Constants
    Builder -->|delegates to| HelperBuilders
    HelperBuilders -->|ConditionalBranchBuilder| Builder
    HelperBuilders -->|ChoiceBranchBuilder| Builder
    Builder -->|"build()"| Output
    Output -->|"copy to"| MapJSON[Map JSON file]
```

## Core Components

### 1. Main CommandListBuilder Class

File: `[js/plugins/CommandListBuilder.js](js/plugins/CommandListBuilder.js)`

**Responsibilities:**

- Maintain command list array
- Track indentation level with stack
- Provide fluent API for command chaining
- Auto-append code 0 (end) command

**Key Methods:**

- `addCommand(code, parameters)` - Internal helper
- `build()` - Returns final command array
- `pushIndent()` / `popIndent()` - Indent management

### 2. Essential Commands (MVP Scope)

**Message System (3 commands):**

- `showText(options)` - Code 101/401, handles multi-line text
- `showChoices(choices, options)` - Code 102/402/403/404, returns ChoiceBranchBuilder
- `comment(text)` - Code 108/408, for documentation

**Control Flow (3 commands):**

- `if(condition)` - Code 111, returns ConditionalBranchBuilder with else/endif
- `setSwitch(switchId, value)` - Code 121
- `setVariable(options)` - Code 122, supports operations

**Game State (2 commands):**

- `changeGold(operation, amount)` - Code 125
- `transfer(options)` - Code 201

**Utility (2 commands):**

- `wait(frames)` - Code 230
- `script(code)` - Code 355/655, handles multi-line scripts

### 3. Helper Builders

**ConditionalBranchBuilder:**

- Created by `if()` method
- Methods: `else()` (code 411), `endif()` (code 412)
- Manages indent stack automatically

**ChoiceBranchBuilder:**

- Created by `showChoices()` method
- Methods: `when(index)` (code 402), `whenCancel()` (code 403), `endChoice()` (code 404)
- Tracks which branches are added

### 4. Type Definitions

File: `[js/plugins/CommandListBuilder.d.ts](js/plugins/CommandListBuilder.d.ts)`

TypeScript definitions for IDE support:

- `ShowTextOptions`
- `ChoiceOptions`
- `ConditionalOptions` (switch/variable/selfSwitch types)
- `VariableOptions` (operations, value sources)
- `TransferOptions`

### 5. Integration with CommandAliases

**Reuse constants from CommandAliases.js:**

- `MessageBackground` (window/dim/transparent)
- `MessagePosition` (top/middle/bottom)
- `OperationType` (set/add/sub/mul/div/mod)
- `ComparisonType` (==, >=, <=, etc.)

**Import pattern:**

```javascript
// In CommandListBuilder.js
const { MessageBackground, MessagePosition, OperationType } = window;
```

## Usage Examples

### Example 1: Simple NPC Dialogue

```javascript
const commands = new CommandListBuilder()
    .showText({
        text: "Hello, traveler!",
        face: "Actor1",
        faceIndex: 0,
    })
    .build();
```

### Example 2: Conditional with Choices

```javascript
const commands = new CommandListBuilder()
    .showText({ text: "Want to buy a potion? (50 gold)" })
    .showChoices(["Yes", "No"])
    .when(0)
    .if({ variable: 1, operator: ">=", compareValue: 50 })
    .changeGold("-", 50)
    .showText({ text: "Here you go!" })
    .else()
    .showText({ text: "Not enough gold!" })
    .endif()
    .when(1)
    .showText({ text: "Come back later." })
    .endChoice()
    .build();
```

### Example 3: Transfer with Script

```javascript
const commands = new CommandListBuilder()
    .script("console.log('Transferring player...');")
    .wait(30)
    .transfer({ mapId: 2, x: 10, y: 10, fade: "black" })
    .build();
```

## File Structure

```
js/plugins/
├── CommandAliases.js          (from existing plan - constants)
├── CommandAliases.d.ts         (from existing plan - type defs)
├── CommandListBuilder.js       (NEW - main builder)
├── CommandListBuilder.d.ts     (NEW - type definitions)
└── examples/
    └── builderExamples.js      (NEW - usage examples)
```

## Output Format

The builder generates arrays matching RPG Maker MZ's event command structure:

```javascript
[
    { code: 101, indent: 0, parameters: ["Actor1", 0, 0, 2, ""] },
    { code: 401, indent: 0, parameters: ["Hello!"] },
    { code: 0, indent: 0, parameters: [] },
];
```

This can be:

1. Copied into Map JSON files manually
2. Used in scripts to generate CommonEvents.json
3. Integrated into build tools for procedural event generation

## Key Features

**Auto-indentation:** No manual indent tracking - the builder manages it
**Type safety:** JSDoc + .d.ts files provide IDE autocomplete
**Fluent API:** Chainable methods for readable code
**Multi-line handling:** Automatically splits text into multiple commands (401, 408, 655)
**Validation:** Parameter type checking in JSDoc
**Extensible:** Easy to add more commands later

## Testing Approach

Create test file `[js/plugins/examples/builderExamples.js](js/plugins/examples/builderExamples.js)` with:

1. Simple message test
2. Conditional branch test
3. Choice branch test
4. Complex nested structure test

Compare generated JSON with working events from `[data/Map013.json](data/Map013.json)` to validate structure.

## Future Extensions (Post-MVP)

After proving the concept, can add:

- More commands (audio, battle, actors, etc.)
- Loop builder with label/jump
- Move route builder
- Event/Page/Conditions builders for full event generation
- CLI tool for batch generation
- Template library for common patterns
