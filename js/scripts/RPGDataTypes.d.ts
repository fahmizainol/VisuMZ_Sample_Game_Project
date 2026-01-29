/**
 * Rough TypeScript definitions for RPG Maker MZ Data files
 */

declare namespace RPG {
  interface Map {
    autoplayBgm: boolean;
    autoplayBgs: boolean;
    battleback1Name: string;
    battleback2Name: string;
    bgm: Audio;
    bgs: Audio;
    disableDashing: boolean;
    displayName: string;
    encounterList: Encounter[];
    encounterStep: number;
    height: number;
    note: string;
    parallaxLoopX: boolean;
    parallaxLoopY: boolean;
    parallaxName: string;
    parallaxShow: boolean;
    parallaxSx: number;
    parallaxSy: number;
    scrollType: number;
    specifyBattleback: boolean;
    tilesetId: number;
    width: number;
    data: number[];
    events: (Event | null)[];
  }

  interface Audio {
    name: string;
    pan: number;
    pitch: number;
    volume: number;
  }

  interface Encounter {
    regionSet: number[];
    troopId: number;
    weight: number;
  }

  interface Event {
    id: number;
    name: string;
    note: string;
    pages: EventPage[];
    x: number;
    y: number;
  }

  interface EventPage {
    conditions: EventConditions;
    directionFix: boolean;
    image: EventImage;
    list: EventCommand[];
    moveFrequency: number;
    moveRoute: MoveRoute;
    moveSpeed: number;
    moveType: number;
    priorityType: number;
    stepAnime: boolean;
    through: boolean;
    trigger: number;
    walkAnime: boolean;
  }

  interface EventConditions {
    actorId: number;
    actorValid: boolean;
    itemId: number;
    itemValid: boolean;
    selfSwitchCh: string;
    selfSwitchValid: boolean;
    switch1Id: number;
    switch1Valid: boolean;
    switch2Id: number;
    switch2Valid: boolean;
    variableId: number;
    variableValid: boolean;
    variableValue: number;
  }

  interface EventImage {
    tileId: number;
    characterName: string;
    direction: number;
    pattern: number;
    characterIndex: number;
  }

  interface EventCommand {
    code: number;
    indent: number;
    parameters: any[];
  }

  interface MoveRoute {
    list: MoveCommand[];
    repeat: boolean;
    skippable: boolean;
    wait: boolean;
  }

  interface MoveCommand {
    code: number;
    parameters?: any[];
  }

  interface CommonEvent {
    id: number;
    list: EventCommand[];
    name: string;
    switchId: number;
    trigger: number;
  }
}

/**
 * CommonEvents.json structure
 */
type RPGCommonEvents = (RPG.CommonEvent | null)[];
