/*:
 * @target MZ
 * @plugindesc Fluent API for generating RPG Maker MZ event command lists.
 * @author Antigravity
 *
 * @help CommandListBuilder.js
 *
 * This plugin provides a CommandListBuilder class that allows you to
 * programmatically create event command lists with a fluent API.
 *
 * Example:
 * const builder = new CommandListBuilder();
 * builder.showText({ text: "Hello World!" })
 *        .wait(60)
 *        .build();
 */

(function () {
    // Use enums from CommandAliases.js if available, otherwise fallback to defaults for Node.js
    const globals = typeof window !== "undefined" ? window : global;
    const MessageBackground = globals.MessageBackground || { WINDOW: 0, DIM: 1, TRANSPARENT: 2 };
    const MessagePosition = globals.MessagePosition || { TOP: 0, MIDDLE: 1, BOTTOM: 2 };
    const ChoiceCancelType = globals.ChoiceCancelType || { DISALLOW: -2, BRANCH: -1 };
    const OperationType = globals.OperationType || { SET: 0, ADD: 1, SUB: 2, MUL: 3, DIV: 4, MOD: 5 };
    const ComparisonType = globals.ComparisonType || { EQUAL: 0, GREATER_EQUAL: 1, LESS_EQUAL: 2, GREATER: 3, LESS: 4, NOT_EQUAL: 5 };
    const ConditionalBranchType = globals.ConditionalBranchType || { SWITCH: 0, VARIABLE: 1, SELF_SWITCH: 2, SCRIPT: 12 };
    const Direction = globals.Direction || { DOWN: 2, LEFT: 4, RIGHT: 6, UP: 8 };

    /**
     * @class CommandListBase
     * @description Base class with all event commands.
     */
    class CommandListBase {
        /**
         * @param {any} builder
         */
        constructor(builder) {
            /** @type {any} */
            this._builder = builder || this;
        }

        /**
         * Adds a command to the list.
         * @param {number} code - Command code.
         * @param {Array} parameters - Command parameters.
         * @returns {this}
         */
        addCommand(code, parameters = []) {
            this._builder.addCommandInternal(code, parameters);
            return this;
        }

        /**
         * Increases the indentation level.
         * @returns {this}
         */
        pushIndent() {
            this._builder.pushIndentInternal();
            return this;
        }

        /**
         * Decreases the indentation level.
         * @returns {this}
         */
        popIndent() {
            this._builder.popIndentInternal();
            return this;
        }

        // --- Message System ---

        /**
         * Command 101/401: Show Text
         * @param {ShowTextOptions} options
         * @returns {this}
         */
        showText(options) {
            const {
                text,
                speakerName = "",
                face = "",
                faceIndex = 0,
                background = MessageBackground.WINDOW,
                position = MessagePosition.BOTTOM,
            } = options;

            this.addCommand(101, [
                face,
                faceIndex,
                background,
                position,
                speakerName,
            ]);

            const lines = text.split("\n");
            for (const line of lines) {
                this.addCommand(401, [line]);
            }

            return this;
        }

        /**
         * Command 108/408: Comment
         * @param {string} text - The comment text. Can include newlines.
         * @returns {this}
         */
        comment(text) {
            const lines = text.split("\n");
            if (lines.length > 0) {
                this.addCommand(108, [lines[0]]);
                for (let i = 1; i < lines.length; i++) {
                    this.addCommand(408, [lines[i]]);
                }
            }
            return this;
        }

        /**
         * Command 102/402/403/404: Show Choices
         * @param {string[]} choices - Array of choice strings.
         * @param {ChoiceOptions} [options]
         * @returns {ChoiceBranchBuilder}
         */
        showChoices(choices, options = {}) {
            const {
                cancelType = ChoiceCancelType.BRANCH,
                defaultType = 0,
                position = MessagePosition.BOTTOM,
                background = MessageBackground.WINDOW,
            } = options;

            this.addCommand(102, [
                choices,
                cancelType,
                defaultType,
                position,
                background,
            ]);
            return new ChoiceBranchBuilder(this._builder, choices, this);
        }

        // --- Control Flow ---

        /**
         * Command 111: Conditional Branch
         * @param {ConditionalOptions} condition - Condition options.
         * @returns {ConditionalBranchBuilder}
         */
        if(condition) {
            let params = [];
            if ("switchId" in condition) {
                params = [
                    ConditionalBranchType.SWITCH,
                    condition.switchId,
                    condition.value ? 0 : 1,
                ];
            } else if ("variable" in condition) {
                const operator = condition.operator || "==";
                const opMap = {
                    "==": ComparisonType.EQUAL,
                    ">=": ComparisonType.GREATER_EQUAL,
                    "<=": ComparisonType.LESS_EQUAL,
                    ">": ComparisonType.GREATER,
                    "<": ComparisonType.LESS,
                    "!=": ComparisonType.NOT_EQUAL,
                };
                const source = condition.variableSource || 0;
                params = [
                    ConditionalBranchType.VARIABLE,
                    condition.variable,
                    source,
                    condition.compareValue,
                    opMap[operator],
                ];
            } else if ("script" in condition) {
                params = [ConditionalBranchType.SCRIPT, condition.script];
            } else if ("selfSwitch" in condition) {
                params = [
                    ConditionalBranchType.SELF_SWITCH,
                    condition.selfSwitch,
                    condition.value ? 0 : 1,
                ];
            }

            this.addCommand(111, params);
            return new ConditionalBranchBuilder(this._builder, this);
        }

        /**
         * Command 121: Control Switches
         * @param {number|number[]} ids - Switch ID or range [start, end].
         * @param {boolean} value - true for ON, false for OFF.
         * @returns {this}
         */
        setSwitch(ids, value) {
            const start = Array.isArray(ids) ? ids[0] : ids;
            const end = Array.isArray(ids) ? ids[1] : ids;
            this.addCommand(121, [start, end, value ? 0 : 1]);
            return this;
        }

        /**
         * Command 122: Control Variables
         * @param {VariableOptions} options
         * @returns {this}
         */
        setVariable(options) {
            const {
                ids,
                operation = OperationType.SET,
                source = 0,
                value = 0,
            } = options;
            const start = Array.isArray(ids) ? ids[0] : ids;
            const end = Array.isArray(ids) ? ids[1] : ids;

            this.addCommand(122, [start, end, operation, source, value]);
            return this;
        }

        // --- Game State ---

        /**
         * Command 125: Change Gold
         * @param {string} operation - "+" or "-".
         * @param {number} amount - Amount of gold.
         * @returns {this}
         */
        changeGold(operation, amount) {
            const opType = operation === "-" ? 1 : 0;
            this.addCommand(125, [opType, 0, amount]);
            return this;
        }

        /**
         * Command 201: Transfer Player
         * @param {TransferOptions} options
         * @returns {this}
         */
        transfer(options) {
            const { mapId, x, y, direction = 0, fade = 0 } = options;

            const fadeMap = { black: 0, white: 1, none: 2 };
            const actualFade = typeof fade === "string" ? fadeMap[fade] : fade;

            this.addCommand(201, [0, mapId, x, y, direction, actualFade]);
            return this;
        }

        // --- Utility ---

        /**
         * Command 230: Wait
         * @param {number} frames - Number of frames to wait.
         * @returns {this}
         */
        wait(frames) {
            this.addCommand(230, [frames]);
            return this;
        }

        /**
         * Command 355/655: Script
         * @param {string} code - JavaScript code.
         * @returns {this}
         */
        script(code) {
            const lines = code.split("\n");
            if (lines.length > 0) {
                this.addCommand(355, [lines[0]]);
                for (let i = 1; i < lines.length; i++) {
                    this.addCommand(655, [lines[i]]);
                }
            }
            return this;
        }
    }

    /**
     * @class CommandListBuilder
     * @description Main builder class for RPG Maker MZ event command lists.
     */
    class CommandListBuilder extends CommandListBase {
        constructor() {
            super(null);
            /** @type {Array<{code: number, indent: number, parameters: Array}>} */
            this._list = [];
            this._indent = 0;
        }

        addCommandInternal(code, parameters) {
            this._list.push({ code, indent: this._indent, parameters });
        }

        pushIndentInternal() {
            this._indent++;
        }

        popIndentInternal() {
            this.addCommandInternal(0);
            this._indent = Math.max(0, this._indent - 1);
        }

        /**
         * Finalizes the command list and returns the JSON array.
         * @returns {Array}
         */
        build() {
            const result = [...this._list];
            result.push({ code: 0, indent: 0, parameters: [] });
            return result;
        }
    }

    /**
     * @class ChoiceBranchBuilder
     * @description Helper for building choice branches.
     */
    class ChoiceBranchBuilder extends CommandListBase {
        /**
         * @param {any} builder
         * @param {string[]} choices
         * @param {CommandListBase} parent
         */
        constructor(builder, choices, parent) {
            super(builder);
            /** @type {any} */
            this._parent = parent;
            this._choices = choices;
            this._currentChoice = -1;
        }

        when(index) {
            if (this._currentChoice !== -1) {
                this.popIndent();
            }
            this._currentChoice = index;
            this.addCommand(402, [index, this._choices[index]]);
            this.pushIndent();
            return this;
        }

        whenCancel() {
            if (this._currentChoice !== -1) {
                this.popIndent();
            }
            this._currentChoice = -2;
            this.addCommand(403, []);
            this.pushIndent();
            return this;
        }

        endChoice() {
            if (this._currentChoice !== -1) {
                this.popIndent();
            }
            this.addCommand(404, []);
            return this._parent;
        }
    }

    /**
     * @class ConditionalBranchBuilder
     * @description Helper for building conditional branches.
     */
    class ConditionalBranchBuilder extends CommandListBase {
        /**
         * @param {any} builder
         * @param {CommandListBase} parent
         */
        constructor(builder, parent) {
            super(builder);
            /** @type {any} */
            this._parent = parent;
            this.pushIndent();
            this._hasElse = false;
        }

        else() {
            this.popIndent();
            this.addCommand(411, []);
            this.pushIndent();
            this._hasElse = true;
            return this;
        }

        endif() {
            this.popIndent();
            this.addCommand(412, []);
            return this._parent;
        }
    }

    if (typeof window !== "undefined") {
        window.CommandListBuilder = CommandListBuilder;
    }

    if (typeof module !== "undefined" && module.exports) {
        module.exports = CommandListBuilder;
    }
})();
