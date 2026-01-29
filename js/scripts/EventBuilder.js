/*:
 * @target MZ
 * @plugindesc Fluent API for generating RPG Maker MZ event objects.
 * @author Antigravity
 *
 * @help EventBuilder.js
 *
 * This plugin provides an EventBuilder class that allows you to
 * programmatically create full event objects (with pages, conditions,
 * graphics, movement, etc.) using a fluent API.
 *
 * It integrates with CommandListBuilder for page commands.
 *
 * Example:
 * const event = new EventBuilder(1, 10, 10)
 *     .name("My NPC")
 *     .addPage()
 *         .onAction()
 *         .sprite("Actor1", 0)
 *         .commands(cb => cb.showText({ text: "Hello!" }))
 *     .endPage()
 *     .build();
 */

(function () {
    const globals = typeof window !== "undefined" ? window : global;

    // Enums
    const Trigger = {
        ACTION_BUTTON: 0,
        PLAYER_TOUCH: 1,
        EVENT_TOUCH: 2,
        AUTORUN: 3,
        PARALLEL: 4
    };

    const Priority = {
        BELOW: 0,
        SAME: 1,
        ABOVE: 2
    };

    const MoveType = {
        FIXED: 0,
        RANDOM: 1,
        APPROACH: 2,
        CUSTOM: 3
    };

    const Direction = {
        DOWN: 2,
        LEFT: 4,
        RIGHT: 6,
        UP: 8
    };

    /**
     * @class EventBuilder
     * @description Main builder class for RPG Maker MZ event objects.
     */
    class EventBuilder {
        /**
         * @param {number} id - Event ID.
         * @param {number} x - X coordinate.
         * @param {number} y - Y coordinate.
         */
        constructor(id, x, y) {
            this._id = id;
            this._x = x;
            this._y = y;
            this._name = "EV" + String(id).padStart(3, "0");
            this._note = "";
            /** @type {EventPageBuilder[]} */
            this._pages = [];
        }

        /**
         * Sets the event name.
         * @param {string} name
         * @returns {this}
         */
        name(name) {
            this._name = name;
            return this;
        }

        /**
         * Sets the event note.
         * @param {string} note
         * @returns {this}
         */
        note(note) {
            this._note = note;
            return this;
        }

        /**
         * Sets the event position.
         * @param {number} x
         * @param {number} y
         * @returns {this}
         */
        position(x, y) {
            this._x = x;
            this._y = y;
            return this;
        }

        /**
         * Adds a new page to the event.
         * @returns {EventPageBuilder}
         */
        addPage() {
            const page = new EventPageBuilder(this);
            this._pages.push(page);
            return page;
        }

        /**
         * Finalizes the event and returns the RPG.Event object.
         * @returns {any}
         */
        build() {
            return {
                id: this._id,
                name: this._name,
                note: this._note,
                pages: this._pages.map(p => p.build()),
                x: this._x,
                y: this._y
            };
        }
    }

    /**
     * @class EventPageBuilder
     * @description Builder for individual event pages.
     */
    class EventPageBuilder {
        /**
         * @param {EventBuilder} parent
         */
        constructor(parent) {
            this._parent = parent;

            // Default Page Properties
            this._conditions = {
                actorId: 1,
                actorValid: false,
                itemId: 1,
                itemValid: false,
                selfSwitchCh: "A",
                selfSwitchValid: false,
                switch1Id: 1,
                switch1Valid: false,
                switch2Id: 1,
                switch2Valid: false,
                variableId: 1,
                variableValid: false,
                variableValue: 0
            };

            this._image = {
                tileId: 0,
                characterName: "",
                direction: 2,
                pattern: 0,
                characterIndex: 0
            };

            this._list = [{ code: 0, indent: 0, parameters: [] }];
            this._moveFrequency = 3;
            this._moveRoute = {
                list: [{ code: 0, parameters: [] }],
                repeat: true,
                skippable: false,
                wait: false
            };
            this._moveSpeed = 3;
            this._moveType = 0;
            this._priorityType = 1;
            this._stepAnime = false;
            this._through = false;
            this._trigger = 0;
            this._walkAnime = true;
            this._directionFix = false;
        }

        // --- Conditions ---

        /**
         * @param {number} id
         * @returns {this}
         */
        whenSwitch1(id) {
            this._conditions.switch1Id = id;
            this._conditions.switch1Valid = true;
            return this;
        }

        /**
         * @param {number} id
         * @returns {this}
         */
        whenSwitch2(id) {
            this._conditions.switch2Id = id;
            this._conditions.switch2Valid = true;
            return this;
        }

        /**
         * @param {number} id
         * @param {number} value
         * @returns {this}
         */
        whenVariable(id, value) {
            this._conditions.variableId = id;
            this._conditions.variableValue = value;
            this._conditions.variableValid = true;
            return this;
        }

        /**
         * @param {string} ch
         * @returns {this}
         */
        whenSelfSwitch(ch) {
            this._conditions.selfSwitchCh = ch;
            this._conditions.selfSwitchValid = true;
            return this;
        }

        /**
         * @param {number} id
         * @returns {this}
         */
        whenActor(id) {
            this._conditions.actorId = id;
            this._conditions.actorValid = true;
            return this;
        }

        /**
         * @param {number} id
         * @returns {this}
         */
        whenItem(id) {
            this._conditions.itemId = id;
            this._conditions.itemValid = true;
            return this;
        }

        // --- Image ---

        /**
         * @param {string} characterName
         * @param {number} characterIndex
         * @returns {this}
         */
        sprite(characterName, characterIndex = 0) {
            this._image.characterName = characterName;
            this._image.characterIndex = characterIndex;
            return this;
        }

        /**
         * @param {number} tileId
         * @returns {this}
         */
        tile(tileId) {
            this._image.tileId = tileId;
            return this;
        }

        /**
         * @param {number|string} dir - 2, 4, 6, 8 or "down", "left", "right", "up"
         * @returns {this}
         */
        direction(dir) {
            if (typeof dir === "string") {
                const map = { "down": 2, "left": 4, "right": 6, "up": 8 };
                this._image.direction = map[dir.toLowerCase()] || 2;
            } else {
                this._image.direction = dir;
            }
            return this;
        }

        /**
         * @param {number} pattern - 0, 1, 2
         * @returns {this}
         */
        pattern(pattern) {
            this._image.pattern = pattern;
            return this;
        }

        // --- Trigger & Priority ---

        onAction() { this._trigger = Trigger.ACTION_BUTTON; return this; }
        onPlayerTouch() { this._trigger = Trigger.PLAYER_TOUCH; return this; }
        onEventTouch() { this._trigger = Trigger.EVENT_TOUCH; return this; }
        autorun() { this._trigger = Trigger.AUTORUN; return this; }
        parallel() { this._trigger = Trigger.PARALLEL; return this; }

        /**
         * @param {number|string} type - 0, 1, 2 or "below", "same", "above"
         * @returns {this}
         */
        priority(type) {
            if (typeof type === "string") {
                const map = { "below": 0, "same": 1, "above": 2 };
                this._priorityType = map[type.toLowerCase()] || 1;
            } else {
                this._priorityType = type;
            }
            return this;
        }

        // --- Movement ---

        stationary() { this._moveType = MoveType.FIXED; return this; }
        randomMovement() { this._moveType = MoveType.RANDOM; return this; }
        approach() { this._moveType = MoveType.APPROACH; return this; }

        /**
         * @param {((route: MoveRouteBuilder) => void)} callback
         * @returns {this}
         */
        customRoute(callback) {
            this._moveType = MoveType.CUSTOM;
            const builder = new MoveRouteBuilder();
            callback(builder);
            this._moveRoute = builder.build();
            return this;
        }

        /**
         * @param {number} speed - 1-6
         * @returns {this}
         */
        speed(speed) { this._moveSpeed = speed; return this; }

        /**
         * @param {number} freq - 1-5
         * @returns {this}
         */
        frequency(freq) { this._moveFrequency = freq; return this; }

        // --- Behavior Flags ---

        through(val = true) { this._through = val; return this; }
        stepAnime(val = true) { this._stepAnime = val; return this; }
        walkAnime(val = true) { this._walkAnime = val; return this; }
        directionFix(val = true) { this._directionFix = val; return this; }

        // --- Commands ---

        /**
         * @param {((builder: CommandListBuilder) => void) | any[]} commands
         * @returns {this}
         */
        commands(commands) {
            if (typeof commands === "function") {
                if (typeof globals.CommandListBuilder === "undefined") {
                    throw new Error("CommandListBuilder is not loaded. Please load CommandListBuilder.js first.");
                }
                const builder = new globals.CommandListBuilder();
                commands(builder);
                this._list = builder.build();
            } else if (Array.isArray(commands)) {
                this._list = commands;
            }
            return this;
        }

        /**
         * Finalizes this page and returns to the EventBuilder.
         * @returns {EventBuilder}
         */
        endPage() {
            return this._parent;
        }

        /**
         * Internal build method for the page.
         * @returns {any}
         */
        build() {
            return {
                conditions: this._conditions,
                directionFix: this._directionFix,
                image: this._image,
                list: this._list,
                moveFrequency: this._moveFrequency,
                moveRoute: this._moveRoute,
                moveSpeed: this._moveSpeed,
                moveType: this._moveType,
                priorityType: this._priorityType,
                stepAnime: this._stepAnime,
                through: this._through,
                trigger: this._trigger,
                walkAnime: this._walkAnime
            };
        }
    }

    /**
     * @class MoveRouteBuilder
     * @description Builder for custom movement routes.
     */
    class MoveRouteBuilder {
        constructor() {
            /** @type {Array<{code: number, parameters?: any[]}>} */
            this._list = [];
            this._repeat = true;
            this._skippable = false;
            this._wait = false;
        }

        /**
         * Adds a move command.
         * @param {number} code
         * @param {any[]} parameters
         * @returns {this}
         */
        addCommand(code, parameters = []) {
            this._list.push({ code, parameters });
            return this;
        }

        // --- Common Movement Commands ---
        moveDown() { return this.addCommand(1); }
        moveLeft() { return this.addCommand(2); }
        moveRight() { return this.addCommand(3); }
        moveUp() { return this.addCommand(4); }
        moveLowerLeft() { return this.addCommand(5); }
        moveLowerRight() { return this.addCommand(6); }
        moveUpperLeft() { return this.addCommand(7); }
        moveUpperRight() { return this.addCommand(8); }
        moveRandom() { return this.addCommand(9); }
        moveTowardPlayer() { return this.addCommand(10); }
        moveAwayFromPlayer() { return this.addCommand(11); }
        moveForward() { return this.addCommand(12); }
        moveBackward() { return this.addCommand(13); }
        jump(x, y) { return this.addCommand(14, [x, y]); }
        wait(frames) { return this.addCommand(15, [frames]); }
        turnDown() { return this.addCommand(16); }
        turnLeft() { return this.addCommand(17); }
        turnRight() { return this.addCommand(18); }
        turnUp() { return this.addCommand(19); }
        turn90Right() { return this.addCommand(20); }
        turn90Left() { return this.addCommand(21); }
        turn180() { return this.addCommand(22); }
        turn90RightOrLeft() { return this.addCommand(23); }
        turnRandom() { return this.addCommand(24); }
        turnTowardPlayer() { return this.addCommand(25); }
        turnAwayFromPlayer() { return this.addCommand(26); }

        /** @param {boolean} val */
        repeat(val) { this._repeat = val; return this; }
        /** @param {boolean} val */
        skippable(val) { this._skippable = val; return this; }
        /** @param {boolean} val */
        waitMode(val) { this._wait = val; return this; }

        /**
         * @returns {any}
         */
        build() {
            const list = [...this._list];
            list.push({ code: 0 });
            return {
                list: list,
                repeat: this._repeat,
                skippable: this._skippable,
                wait: this._wait
            };
        }
    }

    // Export
    if (typeof window !== "undefined") {
        window.EventBuilder = EventBuilder;
        window.Trigger = Trigger;
        window.Priority = Priority;
        window.MoveType = MoveType;
        window.MoveRouteBuilder = MoveRouteBuilder;
    }

    if (typeof module !== "undefined" && module.exports) {
        module.exports = { EventBuilder, Trigger, Priority, MoveType, MoveRouteBuilder };
    }
})();
