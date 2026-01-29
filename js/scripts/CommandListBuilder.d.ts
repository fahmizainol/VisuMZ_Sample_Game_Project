/**
 * Options for showText command.
 */
interface ShowTextOptions {
  /** The message text. Can include newlines. */
  text: string;
  /** Name of the speaker. */
  speakerName?: string;
  /** Face graphic name. */
  face?: string;
  /** Face graphic index (0-7). */
  faceIndex?: number;
  /** Background type (0: Window, 1: Dim, 2: Transparent). */
  background?: number;
  /** Position type (0: Top, 1: Middle, 2: Bottom). */
  position?: number;
}

/**
 * Options for showChoices command.
 */
interface ChoiceOptions {
  /** -2: Disallow, -1: Branch, 0+: Choice index. */
  cancelType?: number;
  /** Default choice index. */
  defaultType?: number;
  /** 0: Left, 1: Middle, 2: Right. */
  position?: number;
  /** 0: Window, 1: Dim, 2: Transparent. */
  background?: number;
}

/**
 * Options for if (conditional) command.
 */
interface ConditionalOptions {
  /** Switch ID to check. */
  switchId?: number;
  /** Value to check for switch (true: ON, false: OFF). */
  value?: boolean;
  /** Variable ID to check. */
  variable?: number;
  /** Comparison operator. */
  operator?: "==" | ">=" | "<=" | ">" | "<" | "!=";
  /** 0: Constant, 1: Variable. */
  variableSource?: number;
  /** Value or Variable ID to compare against. */
  compareValue?: number | string;
  /** JavaScript code to evaluate. */
  script?: string;
  /** Self Switch ID ("A", "B", "C", "D"). */
  selfSwitch?: string;
}

/**
 * Options for setVariable command.
 */
interface VariableOptions {
  /** Variable ID or range [start, end]. */
  ids: number | number[];
  /** 0: Set, 1: Add, 2: Sub, 3: Mul, 4: Div, 5: Mod. */
  operation?: number;
  /** 0: Constant, 1: Variable, 2: Random, 3: Game Data, 4: Script. */
  source?: number;
  /** Value, Variable ID, Random range, Game Data ID, or Script. */
  value?: number | string;
}

/**
 * Options for transfer command.
 */
interface TransferOptions {
  /** Map ID. */
  mapId: number;
  /** X coordinate. */
  x: number;
  /** Y coordinate. */
  y: number;
  /** 0: Retain, 2: Down, 4: Left, 6: Right, 8: Up. */
  direction?: number;
  /** 0: Black, 1: White, 2: None, or "black", "white", "none". */
  fade?: number | "black" | "white" | "none";
}

/**
 * Base class for all event commands.
 */
declare class CommandListBase {
  /** Command 101/401: Show Text */
  showText(options: ShowTextOptions): this;
  /** Command 108/408: Comment */
  comment(text: string): this;
  /** Command 102/402/403/404: Show Choices */
  showChoices(
    choices: string[],
    options?: ChoiceOptions,
  ): ChoiceBranchBuilder<this>;

  /** Command 111: Conditional Branch */
  if(condition: ConditionalOptions): ConditionalBranchBuilder<this>;
  /** Command 121: Control Switches */
  setSwitch(ids: number | number[], value: boolean): this;
  /** Command 122: Control Variables */
  setVariable(options: VariableOptions): this;

  /** Command 125: Change Gold */
  changeGold(operation: "+" | "-", amount: number): this;
  /** Command 201: Transfer Player */
  transfer(options: TransferOptions): this;

  /** Command 230: Wait */
  wait(frames: number): this;
  /** Command 355/655: Script */
  script(code: string): this;
}

/**
 * Helper for building choice branches.
 */
declare class ChoiceBranchBuilder<TParent> extends CommandListBase {
  /** Starts a new choice branch. */
  when(index: number): this;
  /** Starts the cancel choice branch. */
  whenCancel(): this;
  /** Finalizes the choices and returns to the parent builder. */
  endChoice(): TParent;
}

/**
 * Helper for building conditional branches.
 */
declare class ConditionalBranchBuilder<TParent> extends CommandListBase {
  /** Starts the else branch. */
  else(): this;
  /** Finalizes the conditional branch and returns to the parent builder. */
  endif(): TParent;
}

/**
 * Main builder class for RPG Maker MZ event command lists.
 */
declare class CommandListBuilder extends CommandListBase {
  constructor();

  /** Adds a raw command to the list. */
  addCommand(code: number, parameters?: any[]): this;
  /** Increases the indentation level. */
  pushIndent(): this;
  /** Decreases the indentation level. */
  popIndent(): this;
  /** Finalizes the command list and returns the JSON array. */
  build(): any[];
}

declare interface Window {
  CommandListBuilder: typeof CommandListBuilder;
}
