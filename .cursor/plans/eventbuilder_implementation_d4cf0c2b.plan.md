---
name: EventBuilder Implementation
overview: Create an EventBuilder plugin that generates complete RPG Maker MZ event objects with pages, conditions, appearance, and behavior using a fluent API pattern similar to CommandListBuilder.
todos:
  - id: create-event-builder
    content: Create EventBuilder.js with EventBuilder class, constructor, name(), note(), position() methods
    status: completed
  - id: create-page-builder
    content: Implement EventPageBuilder class with page management and endPage() method
    status: completed
  - id: add-condition-methods
    content: "Add condition methods: whenSwitch, whenVariable, whenSelfSwitch, whenActor, whenItem"
    status: completed
  - id: add-image-methods
    content: "Add image methods: sprite(), tile(), direction(), pattern()"
    status: completed
  - id: add-trigger-behavior
    content: "Add trigger and behavior methods: onAction, onPlayerTouch, onEventTouch, autorun, parallel, priority, through, stepAnime, walkAnime, directionFix"
    status: completed
  - id: add-movement-methods
    content: "Add movement methods: stationary, randomMovement, approach, speed, frequency"
    status: completed
  - id: integrate-commandlistbuilder
    content: Implement commands() method with CommandListBuilder integration (callback, array, pre-built)
    status: completed
  - id: implement-build
    content: Implement build() methods for both EventBuilder and EventPageBuilder to generate proper RPG.Event structure
    status: completed
  - id: add-enums-constants
    content: Create enum objects for triggers, priorities, movement types, directions following CommandListBuilder pattern
    status: completed
  - id: create-examples
    content: Create js/plugins/examples/eventBuilderExamples.js with comprehensive usage examples
    status: completed
  - id: add-jsdoc
    content: Add JSDoc comments for all classes and methods with type annotations
    status: completed
  - id: test-integration
    content: Test EventBuilder with actual RMMZ project, verify JSON output matches expected structure
    status: completed
isProject: false
---

# EventBuilder Implementation Plan

## Overview

Create a fluent API builder for generating complete RPG Maker MZ event objects, complementing the existing `[js/plugins/CommandListBuilder.js](js/plugins/CommandListBuilder.js)`. While CommandListBuilder creates command lists, EventBuilder creates full event objects with pages, conditions, sprites, movement, and triggers.

## Architecture

```mermaid
graph TD
    EventBuilder[EventBuilder] -->|creates| Event[RPG.Event]
    Event -->|contains| Pages[EventPage array]
    Pages -->|has| Commands[EventCommand array]
    EventPageBuilder[EventPageBuilder] -->|builds| Pages
    CommandListBuilder -->|generates| Commands
    EventBuilder -->|delegates to| EventPageBuilder
    EventPageBuilder -->|integrates| CommandListBuilder
```

## Core Components

### 1. EventBuilder Class

Main class for creating event objects following the pattern from `[js/plugins/CommandListBuilder.js](js/plugins/CommandListBuilder.js)`.

**Key responsibilities:**

- Set event-level properties (id, name, x, y, note)
- Manage multiple pages via EventPageBuilder
- Build final RPG.Event object per `[js/scripts/RPGDataTypes.d.ts](js/scripts/RPGDataTypes.d.ts)` lines 46-53

**API Design:**

```javascript
new EventBuilder(id, x, y)
    .name("NPC Name")
    .note("Custom notes")
    .addPage()
        .trigger("action")
        .sprite("Actor1", 0)
        .commands(cb => cb.showText({...}))
    .endPage()
    .build()
```

### 2. EventPageBuilder Class

Nested builder for individual event pages, managing all page-level properties from RPGDataTypes.d.ts lines 55-69.

**Properties to support:**

- **Conditions** (EventConditions): switches, variables, self-switches, actors, items
- **Image** (EventImage): sprite or tile appearance
- **Movement**: type, speed, frequency, custom routes
- **Behavior**: trigger, priority, through, direction fix, animations
- **Commands**: Integration with CommandListBuilder

**API Design:**

```javascript
.addPage()
    // Conditions
    .whenSwitch(5, true)
    .whenVariable(3, ">=", 10)
    .whenSelfSwitch("A", true)

    // Appearance
    .sprite("Actor1", 0)
    .direction("down")

    // Behavior
    .onAction()
    .priority("same")
    .stationary()

    // Commands
    .commands(builder => {
        builder.showText({...})
               .wait(60);
    })
.endPage()
```

### 3. Helper Enums and Constants

Create enum-like objects similar to CommandListBuilder lines 21-27 for:

- Trigger types (0=action button, 1=player touch, 2=event touch, 3=autorun, 4=parallel)
- Priority types (0=below, 1=same, 2=above)
- Movement types (0=fixed, 1=random, 2=approach, 3=custom)
- Movement speeds (1-6)
- Movement frequencies (1-5)
- Directions (2=down, 4=left, 6=right, 8=up)

## Implementation Details

### EventBuilder Methods

**Constructor & Basic Properties:**

- `constructor(id, x, y)` - Initialize with required properties
- `name(string)` - Set event name
- `note(string)` - Set note field
- `position(x, y)` - Update coordinates

**Page Management:**

- `addPage()` - Create new EventPageBuilder, return it
- `build()` - Generate final RPG.Event object with all pages

**Default Values:**
Reference RPGDataTypes.d.ts for required structure:

```javascript
{
    id: number,
    name: string,
    note: string,
    pages: EventPage[],
    x: number,
    y: number
}
```

### EventPageBuilder Methods

**Conditions (EventConditions structure, lines 71-85):**

- `whenSwitch(id, value)` - switch1Valid, switch1Id
- `whenSwitch2(id, value)` - switch2Valid, switch2Id
- `whenVariable(id, operator, value)` - variableValid, variableId, variableValue
- `whenSelfSwitch(ch, value)` - selfSwitchValid, selfSwitchCh ("A", "B", "C", "D")
- `whenActor(id)` - actorValid, actorId
- `whenItem(id)` - itemValid, itemId

**Image (EventImage structure, lines 87-93):**

- `sprite(characterName, characterIndex)` - Set character graphic
- `tile(tileId)` - Set tile graphic
- `direction(dir)` - Set direction (2/4/6/8 or "down"/"left"/"right"/"up")
- `pattern(num)` - Set sprite pattern (0-2)

**Trigger & Priority:**

- `onAction()` - trigger = 0
- `onPlayerTouch()` - trigger = 1
- `onEventTouch()` - trigger = 2
- `autorun()` - trigger = 3
- `parallel()` - trigger = 4
- `priority(type)` - priorityType (0/1/2 or "below"/"same"/"above")

**Movement:**

- `stationary()` - moveType = 0
- `randomMovement()` - moveType = 1
- `approach()` - moveType = 2
- `customRoute(callback)` - moveType = 3, configure moveRoute
- `speed(num)` - moveSpeed (1-6)
- `frequency(num)` - moveFrequency (1-5)

**Behavior Flags:**

- `through()` - Set through = true
- `stepAnime()` - Set stepAnime = true
- `walkAnime()` - Set walkAnime = true
- `directionFix()` - Set directionFix = true

**Commands:**

- `commands(callback)` - Accept CommandListBuilder callback or array
- `emptyCommands()` - Create empty command list (just code 0)

**Finalization:**

- `endPage()` - Return to parent EventBuilder

### MoveRouteBuilder (Optional Enhancement)

For custom movement routes (MoveRoute structure, lines 101-106):

```javascript
.customRoute(route => {
    route.moveUp()
         .moveDown()
         .moveLeft()
         .moveRight()
         .turnUp()
         .turnTowardPlayer()
         .wait(10)
         .repeat(true)
         .skippable(false);
})
```

## Integration Points

### With CommandListBuilder

EventPageBuilder should accept CommandListBuilder in three ways:

1. **Callback pattern (recommended):**

```javascript
.commands(builder => {
    builder.showText({text: "Hello"})
           .wait(60);
})
```

1. **Pre-built array:**

```javascript
const cmds = new CommandListBuilder().showText({...}).build();
.commands(cmds)
```

1. **Raw array:**

```javascript
.commands([{code: 101, indent: 0, parameters: [...]}])
```

### With Existing Examples

Update `[js/plugins/examples/builderExamples.js](js/plugins/examples/builderExamples.js)` to include EventBuilder examples showing:

- Simple NPC with dialogue
- Treasure chest with two pages (closed/opened)
- NPC with conditional dialogue based on switches
- Moving event with custom route

## File Structure

Create new files:

- `js/plugins/EventBuilder.js` - Main plugin with EventBuilder and EventPageBuilder classes
- `js/plugins/examples/eventBuilderExamples.js` - Usage examples

## Validation & Error Handling

- Validate required fields (id, x, y)
- Provide default values for all optional EventPage properties
- Validate coordinate ranges if needed
- Validate enum values (trigger, priority, etc.)
- Clear error messages for invalid configurations

## Testing Strategy

Create comprehensive examples in `eventBuilderExamples.js`:

1. Minimal event (defaults)
2. Multi-page event (treasure chest)
3. Event with all condition types
4. Event with custom movement
5. Complex NPC with choice branches
6. Parallel process event
7. Autorun event

## CommonEventBuilder (Future Enhancement)

Similar builder for common events (RPGDataTypes.d.ts lines 113-119):

```javascript
new CommonEventBuilder(id)
    .name("Initialize Game")
    .trigger(1) // 0=none, 1=autorun, 2=parallel
    .switchId(100)
    .commands(cb => {...})
    .build()
```

## Documentation

Add comprehensive JSDoc comments following CommandListBuilder pattern:

- Class descriptions
- Method parameter types
- Return types
- Usage examples in @example tags
- Reference to RPG Maker MZ event structure
