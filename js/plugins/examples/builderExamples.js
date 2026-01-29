/**
 * Example usage of CommandListBuilder.
 * These examples show how to generate event command JSON programmatically.
 */

// If running in a Node.js environment or similar for testing
// const CommandListBuilder = require('../CommandListBuilder');

function runExamples() {
    // Example 1: Simple NPC Dialogue
    const example1 = new CommandListBuilder()
        .showText({
            text: "Hello, traveler!",
            face: "Actor1",
            faceIndex: 0,
            speakerName: "Actor1",
        })
        .build();

    console.log("Example 1 (Simple NPC Dialogue):");
    console.log(JSON.stringify(example1, null, 2));

    // Example 2: Conditional with Choices
    const example2 = new CommandListBuilder()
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

    console.log("\nExample 2 (Conditional with Choices):");
    console.log(JSON.stringify(example2, null, 2));

    // Example 3: Transfer with Script
    const example3 = new CommandListBuilder()
        .comment("Start of transfer sequence")
        .script(
            "console.log('Transferring player...');\n$gamePlayer.reserveTransfer(2, 10, 10);",
        )
        .wait(30)
        .transfer({ mapId: 2, x: 10, y: 10, fade: "black" })
        .build();

    console.log("\nExample 3 (Transfer with Script):");
    console.log(JSON.stringify(example3, null, 2));
}

// Check if we are in a Node.js environment
if (typeof module !== "undefined" && module.exports) {
    const CommandListBuilder = require("../CommandListBuilder");
    global.CommandListBuilder = CommandListBuilder;
    runExamples();
} else if (typeof window !== "undefined") {
    runExamples();
}
