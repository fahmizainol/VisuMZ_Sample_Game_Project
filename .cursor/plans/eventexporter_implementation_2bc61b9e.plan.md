---
name: EventExporter Implementation
overview: Create an EventExporter system that reads events from RPG Maker MZ map JSON files and generates EventBuilder code, enabling bidirectional sync between editor and code-based event management.
todos:
    - id: create-exporter-class
      content: Create EventExporter.js with class structure, loadMapData, and export methods
      status: pending
    - id: implement-event-code-gen
      content: Implement _generateCode method to convert event object to EventBuilder code
      status: pending
    - id: implement-page-code-gen
      content: Implement _generatePageCode to handle conditions, image, movement, behavior
      status: pending
    - id: implement-command-conversion
      content: Implement _generateCommandsCode for raw command array output (Phase 1 approach)
      status: pending
    - id: add-helper-methods
      content: Add conversion helpers for direction, trigger, priority, movement types
      status: pending
    - id: implement-file-operations
      content: Implement exportToFile and file system operations
      status: pending
    - id: implement-bulk-export
      content: Implement bulkExport with filtering, format options, and batch processing
      status: pending
    - id: add-error-handling
      content: Add validation, error handling, and helpful error messages
      status: pending
    - id: create-examples
      content: Create exporterExamples.js with usage examples and workflows
      status: pending
    - id: test-integration
      content: Test exporting various event types and verify generated code works
      status: pending
isProject: false
---

# EventExporter Implementation Plan

## Overview

Implement an EventExporter that converts existing events from RPG Maker MZ map JSON files into EventBuilder code. This solves the two key issues:

1. Events modified in the editor can be exported to update code files
2. Editor-only events can be exported to become code-managed

## Architecture

```mermaid
graph LR
    MapJSON[Map JSON Files] -->|read| EventExporter
    EventExporter -->|generate| BuilderCode[EventBuilder Code]
    BuilderCode -->|seed| MapJSON
    EventExporter -->|bulk operations| ExportController[Export Controller]
```

## Core Components

### 1. EventExporter Class

Create `[js/scripts/EventExporter.js](js/scripts/EventExporter.js)` with the main exporter functionality.

**Key Methods:**

- `export(mapId, eventId)` - Export single event to code string
- `exportToFile(mapId, eventId, filepath)` - Export and save to file
- `bulkExport(mapId, options)` - Export multiple events

**Structure:**

```javascript
class EventExporter {
    static export(mapId, eventId) {
        const mapData = this._loadMapData(mapId);
        const event = mapData.events[eventId];
        return this._generateCode(event);
    }

    static _generateCode(event) {
        // Generate EventBuilder code from event object
    }

    static _generatePageCode(page, indent) {
        // Generate EventPageBuilder code
    }

    static _generateCommandsCode(list, indent) {
        // Generate CommandListBuilder code
    }
}
```

### 2. Code Generation Components

**Event-Level Properties:**

- `id`, `name`, `note`, `x`, `y` from `[js/scripts/EventBuilder.js](js/scripts/EventBuilder.js)` lines 67-95

**Page-Level Properties (lines 139-187):**

- Conditions: switches, variables, self-switches, actors, items
- Image: sprite/tile, direction, pattern
- Movement: type, speed, frequency, custom routes
- Behavior: trigger, priority, through, animations
- Commands: integration with CommandListBuilder

**Reverse Mapping:**
The exporter must reverse-map from JSON structure to builder method calls:

- `conditions.switch1Valid === true` → `.whenSwitch1(switch1Id)`
- `image.characterName !== ""` → `.sprite(characterName, characterIndex)`
- `trigger === 0` → `.onAction()`
- `moveType === 1` → `.randomMovement()`

### 3. Command List Conversion

Commands are the most complex part. The exporter needs to:

1. Parse the `list` array from the event page
2. Map command codes to CommandListBuilder methods
3. Handle indentation for conditional branches, loops, etc.
4. Generate proper CommandListBuilder syntax

**Common Command Mappings:**

- Code 101/401 → `.showText({...})`
- Code 102 → `.showChoices({...})`
- Code 111 → `.if({...})`
- Code 122 → `.controlVariables({...})`
- Code 125 → `.changeGold({...})`

Reference `[js/scripts/CommandListBuilder.js](js/scripts/CommandListBuilder.js)` for the full command structure.

### 4. Bulk Export Options

```javascript
EventExporter.bulkExport(mapId, {
    eventIds: [1, 2, 3], // Specific events (optional)
    outputDir: "js/plugins/seeds/", // Output directory
    format: "separate", // "separate" or "combined"
    overwrite: true, // Overwrite existing files
    filter: (event) => true, // Custom filter function
});
```

**Format Options:**

- `separate`: One file per event (e.g., `EV001_NPCName.js`)
- `combined`: All events in one file (e.g., `Map001_events.js`)

### 5. File Structure

New files to create:

- `[js/scripts/EventExporter.js](js/scripts/EventExporter.js)` - Main exporter class
- `[js/scripts/CommandCodeMapper.js](js/scripts/CommandCodeMapper.js)` - Maps command codes to builder methods
- `[js/plugins/examples/exporterExamples.js](js/plugins/examples/exporterExamples.js)` - Usage examples

Optional directory:

- `js/plugins/seeds/` - Default output location for exported events

## Implementation Details

### Event Code Generation

The generated code should follow this template:

```javascript
// Auto-generated from Map{mapId} Event #{eventId}
// Generated on: {timestamp}

const EV{eventId} = new EventBuilder({id}, {x}, {y})
    .name("{name}")
    {note ? `.note("${note}")` : ""}
    {pages.map(page => generatePageCode(page))}
    .build();

// Export for use
window.EV{eventId} = EV{eventId};
```

### Page Code Generation

For each page, generate:

```javascript
.addPage()
    // Conditions (only if valid)
    {conditions.switch1Valid ? `.whenSwitch1(${conditions.switch1Id})` : ""}
    {conditions.variableValid ? `.whenVariable(${conditions.variableId}, ${conditions.variableValue})` : ""}

    // Image
    {image.characterName ? `.sprite("${image.characterName}", ${image.characterIndex})` : ""}
    {image.tileId > 0 ? `.tile(${image.tileId})` : ""}
    .direction({image.direction})

    // Trigger & Behavior
    {triggerMethod(page.trigger)}
    {priorityMethod(page.priorityType)}

    // Movement
    {movementMethod(page.moveType)}
    {page.moveSpeed !== 3 ? `.speed(${page.moveSpeed})` : ""}

    // Flags
    {page.through ? `.through()` : ""}
    {page.stepAnime ? `.stepAnime()` : ""}

    // Commands
    .commands(cb => {commandsCode})
.endPage()
```

### Command List Conversion Strategy

**Simplified Approach (Phase 1):**
Generate raw command array initially:

```javascript
.commands([
    {code: 101, indent: 0, parameters: [...]},
    {code: 401, indent: 0, parameters: ["Hello"]},
    {code: 0, indent: 0, parameters: []}
])
```

**Advanced Approach (Phase 2):**
Parse and generate proper CommandListBuilder calls:

```javascript
.commands(cb => cb
    .showText({text: "Hello"})
    .wait(60)
)
```

Start with the simplified approach and enhance later.

### Helper Methods

```javascript
// Direction conversion
_directionToString(dirCode) {
    const map = {2: "down", 4: "left", 6: "right", 8: "up"};
    return map[dirCode] || "down";
}

// Trigger conversion
_triggerToMethod(trigger) {
    const map = {
        0: "onAction()",
        1: "onPlayerTouch()",
        2: "onEventTouch()",
        3: "autorun()",
        4: "parallel()"
    };
    return map[trigger] || "onAction()";
}

// Priority conversion
_priorityToMethod(priority) {
    const map = {0: "below", 1: "same", 2: "above"};
    return `priority("${map[priority] || 'same'}")`;
}

// Movement conversion
_moveTypeToMethod(moveType) {
    const map = {
        0: "stationary()",
        1: "randomMovement()",
        2: "approach()"
    };
    return map[moveType] || "stationary()";
}
```

## Usage Examples

### Single Event Export

```javascript
// Export to console
const code = EventExporter.export(1, 14);
console.log(code);

// Export to file
EventExporter.exportToFile(1, 14, "js/plugins/seeds/EV014_Merchant.js");
```

### Bulk Export

```javascript
// Export all events from Map001
EventExporter.bulkExport(1, {
    outputDir: "js/plugins/seeds/map001/",
    format: "separate",
});

// Export specific events
EventExporter.bulkExport(1, {
    eventIds: [13, 14, 15],
    outputDir: "js/plugins/seeds/",
});

// Export with filter
EventExporter.bulkExport(1, {
    filter: (event) => event.name.startsWith("NPC_"),
});
```

### Integration with Seeding

Assuming a seeding function exists or will be created:

```javascript
// 1. Export from editor
EventExporter.bulkExport(1);

// 2. Edit the generated code files
// (Manual step: modify js/plugins/seeds/EV014_Merchant.js)

// 3. Seed back to editor
DataManager.seedEvents(1, [EV013, EV014, EV015]);
```

## Error Handling

- Validate map file exists before reading
- Handle missing events gracefully
- Validate event structure before conversion
- Provide clear error messages
- Add warnings for unsupported features

```javascript
static export(mapId, eventId) {
    try {
        const mapData = this._loadMapData(mapId);
        if (!mapData) throw new Error(`Map ${mapId} not found`);

        const event = mapData.events[eventId];
        if (!event) throw new Error(`Event ${eventId} not found on Map ${mapId}`);

        return this._generateCode(event);
    } catch (error) {
        console.error(`EventExporter Error: ${error.message}`);
        return null;
    }
}
```

## File System Integration

The exporter needs to:

1. Read map JSON files from `data/Map{mapId}.json`
2. Write generated code to specified output directory
3. Create directories if they don't exist
4. Handle file naming conventions

Use Node.js `fs` module for file operations when running outside of game:

```javascript
static _loadMapData(mapId) {
    if (typeof require !== "undefined") {
        // Node.js environment
        const fs = require("fs");
        const path = require("path");
        const mapFile = path.join("data", `Map${String(mapId).padStart(3, "0")}.json`);
        return JSON.parse(fs.readFileSync(mapFile, "utf8"));
    } else {
        // RMMZ game environment
        return window[`$dataMap${mapId}`] || DataManager.loadMapData(mapId);
    }
}
```

## Testing Strategy

Create comprehensive examples in `[js/plugins/examples/exporterExamples.js](js/plugins/examples/exporterExamples.js)`:

1. Export simple NPC with dialogue
2. Export treasure chest with multiple pages
3. Export event with conditions
4. Export event with custom movement
5. Bulk export entire map
6. Export and re-seed workflow

## Future Enhancements

1. **Smart Sync**: Compare timestamps and sync in the correct direction
2. **Command Parser**: Full CommandListBuilder conversion (not just raw arrays)
3. **Diff View**: Show changes between editor and code versions
4. **Merge Tool**: Handle conflicts when both are modified
5. **TypeScript Definitions**: Add type hints to generated code
6. **CLI Tool**: Run exports from command line during build process
