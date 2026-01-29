/**
 * Fluent API for generating RPG Maker MZ event objects.
 */

declare class EventBuilder {
  /**
   * @param id - Event ID.
   * @param x - X coordinate.
   * @param y - Y coordinate.
   */
  constructor(id: number, x: number, y: number);

  /** Sets the event name. */
  name(name: string): this;

  /** Sets the event note. */
  note(note: string): this;

  /** Sets the event position. */
  position(x: number, y: number): this;

  /** Adds a new page to the event. */
  addPage(): EventPageBuilder;

  /** Finalizes the event and returns the RPG.Event object. */
  build(): any;
}

declare class EventPageBuilder {
  constructor(parent: EventBuilder);

  // --- Conditions ---
  whenSwitch1(id: number): this;
  whenSwitch2(id: number): this;
  whenVariable(id: number, value: number): this;
  whenSelfSwitch(ch: "A" | "B" | "C" | "D"): this;
  whenActor(id: number): this;
  whenItem(id: number): this;

  // --- Image ---
  /** Set character graphic. */
  sprite(characterName: string, characterIndex?: number): this;
  /** Set tile graphic. */
  tile(tileId: number): this;
  /** Set direction (2, 4, 6, 8 or "down", "left", "right", "up"). */
  direction(dir: number | "down" | "left" | "right" | "up"): this;
  /** Set pattern (0, 1, 2). */
  pattern(pattern: number): this;

  // --- Trigger & Priority ---
  onAction(): this;
  onPlayerTouch(): this;
  onEventTouch(): this;
  autorun(): this;
  parallel(): this;
  /** Set priority (0, 1, 2 or "below", "same", "above"). */
  priority(type: number | "below" | "same" | "above"): this;

  // --- Movement ---
  stationary(): this;
  randomMovement(): this;
  approach(): this;
  /** Set custom movement route. */
  customRoute(callback: (route: MoveRouteBuilder) => void): this;
  /** Set movement speed (1-6). */
  speed(speed: number): this;
  /** Set movement frequency (1-5). */
  frequency(freq: number): this;

  // --- Behavior Flags ---
  through(val?: boolean): this;
  stepAnime(val?: boolean): this;
  walkAnime(val?: boolean): this;
  directionFix(val?: boolean): this;

  // --- Commands ---
  /** Accept CommandListBuilder callback or raw command list array. */
  commands(commands: ((builder: CommandListBuilder) => void) | any[]): this;

  /** Finalizes this page and returns to the EventBuilder. */
  endPage(): EventBuilder;

  /** Internal build method for the page. */
  build(): any;
}

declare class MoveRouteBuilder {
  /** Adds a move command. */
  addCommand(code: number, parameters?: any[]): this;

  // --- Common Movement Commands ---
  moveDown(): this;
  moveLeft(): this;
  moveRight(): this;
  moveUp(): this;
  moveLowerLeft(): this;
  moveLowerRight(): this;
  moveUpperLeft(): this;
  moveUpperRight(): this;
  moveRandom(): this;
  moveTowardPlayer(): this;
  moveAwayFromPlayer(): this;
  moveForward(): this;
  moveBackward(): this;
  jump(x: number, y: number): this;
  wait(frames: number): this;
  turnDown(): this;
  turnLeft(): this;
  turnRight(): this;
  turnUp(): this;
  turn90Right(): this;
  turn90Left(): this;
  turn180(): this;
  turn90RightOrLeft(): this;
  turnRandom(): this;
  turnTowardPlayer(): this;
  turnAwayFromPlayer(): this;

  repeat(val: boolean): this;
  skippable(val: boolean): this;
  waitMode(val: boolean): this;

  build(): any;
}

declare interface Window {
  EventBuilder: typeof EventBuilder;
  Trigger: {
    ACTION_BUTTON: 0;
    PLAYER_TOUCH: 1;
    EVENT_TOUCH: 2;
    AUTORUN: 3;
    PARALLEL: 4;
  };
  Priority: {
    BELOW: 0;
    SAME: 1;
    ABOVE: 2;
  };
  MoveType: {
    FIXED: 0;
    RANDOM: 1;
    APPROACH: 2;
    CUSTOM: 3;
  };
  MoveRouteBuilder: typeof MoveRouteBuilder;
}
