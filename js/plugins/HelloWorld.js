/*:
 * @target MZ
 * @plugindesc A simple plugin to say Hello World in a message box.
 * @author Antigravity
 *
 * @command helloWorld
 * @text Show Hello World
 * @desc Displays "Hello World" in the game message window.
 *
 * @command npcSequence
 * @text NPC Sequence
 * @desc Runs a simple sequence of events when talking to an NPC.
 *
 * @command npcSequence2
 * @text NPC Sequence 2
 * @desc Runs a simple sequence of events when talking to an NPC.
 *
 * @command npcSequence3
 * @text NPC Sequence 3
 * @desc Runs a simple sequence of events when talking to an NPC.
 *
 * @help HelloWorld.js
 *
 * This plugin provides a simple command to display "Hello World".
 *
 *
 */

/** @type {Game_Temp} */ var $gameTemp;
/** @type {Game_System} */ var $gameSystem;
/** @type {Game_Screen} */ var $gameScreen;
/** @type {Game_Timer} */ var $gameTimer;
/** @type {Game_Message} */ var $gameMessage;
/** @type {Game_Switches} */ var $gameSwitches;
/** @type {Game_Variables} */ var $gameVariables;
/** @type {Game_SelfSwitches} */ var $gameSelfSwitches;
/** @type {Game_Actors} */ var $gameActors;
/** @type {Game_Party} */ var $gameParty;
/** @type {Game_Troop} */ var $gameTroop;
/** @type {Game_Map} */ var $gameMap;
/** @type {Game_Player} */ var $gamePlayer;
// /** @type {Game_Interpreter} */   var interpreter;
/** @type {DataManager} */ var DataManager;
/** @type {SceneManager} */ var SceneManager;
/** @type {PluginManager} */ var PluginManager;

// Types are now handled by RMMZ_Types.d.ts

(() => {
    const pluginName = "HelloWorld";

    /**
     * @param {SystemVariableName} varName
     * @returns {number}
     */
    function getVariableIdByName(varName) {
        // Safety check: $dataSystem is null until the game finishes loading
        if (!$dataSystem) return 0;

        const id = $dataSystem.variables.indexOf(varName);

        // If the name wasn't found in the list, indexOf returns -1
        if (id === -1) {
            console.warn(`Variable name "${varName}" not found in System.json`);
            return 0;
        }

        return id;
    }

    /**
     * @param {SystemSwitchName} varName
     * @returns {number}
     */
    function getSwitchIdByName(varName) {
        if (!$dataSystem) return 0;

        const id = $dataSystem.switches.indexOf(varName);

        // If the name wasn't found in the list, indexOf returns -1
        if (id === -1) {
            console.warn(`Switch name "${varName}" not found in System.json`);
            return 0;
        }

        return id;
    }

    /**
     * @param {SystemVariableName} varName
     */
    function getVariableByName(varName) {
        const id = getVariableIdByName(varName);
        return id > 0 ? $gameVariables.value(id) : 0;
    }

    // Reusable function
    const sayHelloWorld = () => {
        $gameMessage.add("Hello World");
    };

    const test = () => {
        $gameMessage.setFaceImage("Actor1", 0);
        $gameMessage.setBackground(0);
        $gameMessage.setPositionType(2);
        $gameMessage.setSpeakerName("\\c[6]\\n[1]");
        $gameMessage.add("I am \\c[6]\\n[1]\\c[0]!");

        console.log(getVariableByName("test"));
    };

    // Register Plugin Command
    PluginManager.registerCommand(pluginName, "helloWorld", (args) => {
        sayHelloWorld();
    });

    PluginManager.registerCommand(pluginName, "npcSequence", function (args) {
        /** @type {Game_Interpreter} */
        const interpreter = this;
        const npc = interpreter.character(0);


        // Phase 1: Show the choice and set a variable (CSV Line 92)
        if (!interpreter._npcSequencePhase) {
            npc.turnTowardPlayer();
            $gameMessage.add("What do you want?");
            $gameMessage.setChoices(["Adventure", "Gold"], 0, -1);

            $gameMessage.setChoiceCallback((n) => {
                $gameVariables.setValue(1, n); // Store in Variable #1
                interpreter._npcSequencePhase = 2; // Flag for next phase
            });

            interpreter.setWaitMode("message");
        }

        // Phase 2: React to the variable (CSV Line 378/452)
        if (interpreter._npcSequencePhase === 2) {
            const choice = $gameVariables.value(1);
            $gameMessage.setFaceImage("Actor1", 0);
            if (choice === 1) {
                $gameMessage.add("Here is your gold!");
                $gameParty.gainGold(100);
            } else {
                $gameMessage.add("Adventure awaits!");
            }
            npc.jump(0, 0);
            delete interpreter._npcSequencePhase; // Reset
        }
    });

    /**
     * @param {Game_Interpreter} interpreter
     */
    function npcSequence2(interpreter) {
        const npc = interpreter.character(0);

        const tempSwitchId = getSwitchIdByName("Temporary Switch 10");
        const tempVariableId = getVariableIdByName("Temporary Variable 10");

        let isEventFinished = 0;

        npc.turnTowardPlayer();

        if (!$gameSwitches.value(tempSwitchId)) {
            $gameMessage.add("What do you want?");
            $gameMessage.setChoices(["Adventure", "Gold"], 0, -1);

            $gameMessage.setChoiceCallback((n) => {
                $gameVariables.setValue(tempVariableId, n);
                $gameSwitches.setValue(tempSwitchId, true);
            });

            interpreter.setWaitMode("message");
        }

        if ($gameSwitches.value(tempSwitchId)) {
            const choice = $gameVariables.value(tempVariableId);
            $gameMessage.setFaceImage("Actor1", 0);

            if (choice === 1) {
                $gameMessage.add("Here is your gold!");
                $gameParty.gainGold(100);
            } else {
                $gameMessage.add("Adventure awaits!");
            }

            npc.jump(0, 0);
            $gameSwitches.setValue(tempSwitchId, false); // Reset for next interaction
            isEventFinished = 1;
        }
    }

    /**
     * @param {Game_Interpreter} interpreter
     */
    function npcSequence3(interpreter) {
        const npc = interpreter.character(0);
        const tempVarId = getVariableIdByName("Temporary Variable 10");

        // Check phase
        if (!interpreter._phase) {
            interpreter._phase = 1;

            npc.turnTowardPlayer();
            $gameMessage.add("What do you want?");
            $gameMessage.setChoices(["Adventure", "Gold"], 0, -1);

            $gameMessage.setChoiceCallback((n) => {
                $gameVariables.setValue(tempVarId, n);
                interpreter._phase = 2;
            });

            interpreter.setWaitMode("message");

            // Queue another script call to continue
            const list = [
                {
                    code: 355, // Script call code
                    indent: interpreter._indent,
                    parameters: ["HelloWorld.npcSequence3(this)"],
                },
            ];
            interpreter.setupChild(list, interpreter._eventId);
            return;
        }

        if (interpreter._phase === 2) {
            const choice = $gameVariables.value(tempVarId);
            $gameMessage.setFaceImage("Actor1", 0);

            if (choice === 1) {
                $gameMessage.add("Here is your gold!");
                $gameParty.gainGold(100);
            } else {
                $gameMessage.add("Adventure awaits!");
            }

            npc.jump(0, 0);
            delete interpreter._phase;
        }
    }

    function npcSequenceOneShot(interpreter) {
        const npc = interpreter.character(0);

        npc.turnTowardPlayer();
        $gameMessage.add("What do you want?");
        $gameMessage.setChoices(["Adventure", "Gold"], 0, -1);

        $gameMessage.setChoiceCallback((n) => {
            // Execute the reward immediately in the callback
            $gameMessage.setFaceImage("Actor1", 0);

            if (n === 1) {
                $gameMessage.add("Here is your gold!");
                $gameParty.gainGold(100);
            } else {
                $gameMessage.add("Adventure awaits!");
            }

            npc.jump(0, 0);
        });

        interpreter.setWaitMode("message");
    }

    /**
     * @param {Game_Interpreter} interpreter
     */
    function npcSequenceCommands(interpreter) {
        const npc = interpreter.character(0);
        const tempSwitchId = getSwitchIdByName("Temporary Switch 10");
        const tempVariableId = getVariableIdByName("Temporary Variable 10");

        // Turn toward player using command205 (Set Movement Route)
        interpreter.command205([
            0, // Character ID (0 = this event)
            {
                list: [
                    { code: Game_Character.ROUTE_TURN_TOWARD, parameters: [] },
                    { code: Game_Character.ROUTE_END, parameters: [] },
                ],
                repeat: false,
                skippable: true,
                wait: false,
            },
        ]);

        // Check if first time talking
        if (!$gameSwitches.value(tempSwitchId)) {
            // Show text using command101
            interpreter.command101([
                "", // faceName
                0, // faceIndex
                0, // background
                2, // positionType
                "", // speakerName
            ]);

            // Add the message text
            $gameMessage.add("What do you want?");

            // Show choices using command102
            interpreter.command102([
                ["Adventure", "Gold"], // choices array
                -1, // cancelType (-1 = disallow)
                0, // defaultType
                2, // positionType
                0, // background
            ]);

            // After choice, store result in variable
            // The choice result is stored in interpreter._branch[interpreter._indent]
            $gameMessage.setChoiceCallback((n) => {
                // Use command122 to set variable
                interpreter.command122([
                    tempVariableId, // startId
                    tempVariableId, // endId
                    0, // operationType (0 = Set)
                    0, // operand (0 = Constant)
                    n, // value
                ]);

                // Use command121 to turn switch ON
                interpreter.command121([
                    tempSwitchId, // startId
                    tempSwitchId, // endId
                    0, // value (0 = ON)
                ]);
            });

            // Wait for message to finish
            interpreter.setWaitMode("message");
            return;
        }

        // Second phase - react to choice
        if ($gameSwitches.value(tempSwitchId)) {
            const choice = $gameVariables.value(tempVariableId);

            // Show text with face using command101
            interpreter.command101([
                "Actor1", // faceName
                0, // faceIndex
                0, // background
                2, // positionType
                "", // speakerName
            ]);

            if (choice === 1) {
                $gameMessage.add("Here is your gold!");

                // Use command125 to give gold
                interpreter.command125([
                    0, // operationType (0 = Increase)
                    0, // operand (0 = Constant)
                    100, // value
                ]);
            } else {
                $gameMessage.add("Adventure awaits!");
            }

            // Make NPC jump using command205
            interpreter.command205([
                0, // This event
                {
                    list: [
                        {
                            code: Game_Character.ROUTE_JUMP,
                            parameters: [0, 0], // x offset, y offset
                        },
                        { code: Game_Character.ROUTE_END, parameters: [] },
                    ],
                    repeat: false,
                    skippable: true,
                    wait: false,
                },
            ]);

            // Turn switch OFF using command121
            interpreter.command121([
                tempSwitchId,
                tempSwitchId,
                1, // value (1 = OFF)
            ]);
        }
    }

    function npcSequence2UsingCommands(interpreter) {
        const npc = interpreter.character(0);
        const tempSwitchId = getSwitchIdByName("Temporary Switch 10");
        const tempVariableId = getVariableIdByName("Temporary Variable 10");

        const commandList = [
            // Turn toward player
            {
                code: 205,
                indent: 0,
                parameters: [
                    0,
                    {
                        list: [
                            {
                                code: Game_Character.ROUTE_TURN_TOWARD,
                                parameters: [],
                            },
                            { code: Game_Character.ROUTE_END, parameters: [] },
                        ],
                        repeat: false,
                        skippable: true,
                        wait: false,
                    },
                ],
            },
            // Check switch
            {
                code: 111, // Conditional Branch
                indent: 0,
                parameters: [0, tempSwitchId, 0], // Switch, ID, OFF
            },
            // Show Text
            {
                code: 101,
                indent: 1,
                parameters: ["", 0, 0, 2, ""],
            },
            // THIS IS THE 401 - Text Data
            {
                code: 401,
                indent: 1,
                parameters: ["What do you want?"],
            },
            // Show Choices
            {
                code: 102,
                indent: 1,
                parameters: [["Adventure", "Gold"], -1, 0, 2, 0],
            },
            // When Adventure (choice 0)
            {
                code: 402,
                indent: 1,
                parameters: [0],
            },
            // Set variable to 0
            {
                code: 122,
                indent: 2,
                parameters: [tempVariableId, tempVariableId, 0, 0, 0],
            },
            { code: 0, indent: 2, parameters: [] },
            // When Gold (choice 1)
            {
                code: 402,
                indent: 1,
                parameters: [1],
            },
            // Set variable to 1
            {
                code: 122,
                indent: 2,
                parameters: [tempVariableId, tempVariableId, 0, 0, 1],
            },
            { code: 0, indent: 2, parameters: [] },
            { code: 0, indent: 1, parameters: [] }, // End choices
            // Turn switch ON
            {
                code: 121,
                indent: 1,
                parameters: [tempSwitchId, tempSwitchId, 0],
            },
            { code: 0, indent: 0, parameters: [] }, // End conditional

            // Second conditional
            {
                code: 111,
                indent: 0,
                parameters: [0, tempSwitchId, 1], // Switch ON
            },
            // Check variable
            {
                code: 111,
                indent: 1,
                parameters: [1, tempVariableId, 0, 1], // Variable = 1
            },
            // Show text with face
            {
                code: 101,
                indent: 2,
                parameters: ["Actor1", 0, 0, 2, ""],
            },
            {
                code: 401, // Text data for gold message
                indent: 2,
                parameters: ["Here is your gold!"],
            },
            // Give gold
            {
                code: 125,
                indent: 2,
                parameters: [0, 0, 100],
            },
            { code: 0, indent: 1, parameters: [] },
            // Else
            {
                code: 411,
                indent: 1,
                parameters: [],
            },
            {
                code: 101,
                indent: 2,
                parameters: ["Actor1", 0, 0, 2, ""],
            },
            {
                code: 401, // Text data for adventure message
                indent: 2,
                parameters: ["Adventure awaits!"],
            },
            { code: 0, indent: 1, parameters: [] },
            // Jump
            {
                code: 205,
                indent: 1,
                parameters: [
                    0,
                    {
                        list: [
                            {
                                code: Game_Character.ROUTE_JUMP,
                                parameters: [0, 0],
                            },
                            { code: Game_Character.ROUTE_END, parameters: [] },
                        ],
                        repeat: false,
                        skippable: true,
                        wait: false,
                    },
                ],
            },
            // Turn switch OFF
            {
                code: 121,
                indent: 1,
                parameters: [tempSwitchId, tempSwitchId, 1],
            },
            { code: 0, indent: 0, parameters: [] },
        ];

        // Execute the command list
        interpreter.setupChild(commandList, interpreter._eventId);
    }

    // Also export the function globally if needed (optional but good for reusability in script calls)
    window.HelloWorld = {
        sayHelloWorld: sayHelloWorld,
        getVariableIdByName: getVariableIdByName,
        getVariableByName: getVariableByName,
        getSwitchIdByName: getSwitchIdByName,
        npcSequence2: npcSequence2,
        npcSequence3: npcSequence3,
        npcSequenceOneShot: npcSequenceOneShot,
        npcSequenceCommands: npcSequenceCommands,
        npcSequence2UsingCommands: npcSequence2UsingCommands,
    };
})();
