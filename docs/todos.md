workflow for creating events

## Editing the event's commands/scripts

1. create empty event inside the editor and choose the pic and coords accordingly
2. create the scripts content (aka 'list' in mapxx.json) with CommandListBuilder
3. inject the scripts content into the event

## Creating the event and its commands/scripts

1. create the event with EventBuilder
2. create the scripts content (aka 'list' in mapxx.json) with CommandListBuilder
3. inject the new event into the map

## Issues

1. Editing a seeded event in the editor will not change the script. E.g: EV13 is seeded. then I change the content in the editor, the script in the code will not change so when the db is seeded again, it will be overwritten with the old script
2. If theres an event that was made entirely in the editor, it's hard to edit them. E.g: EV14 is made entirely in the editor. then I want to modify something to it. I can't do it in the code because theres no script for it (Since it wasn't made with EventBuilder). Would have to do it in the editor

## Make enums and types for magic numbers and strings

- Available assets
- codes, params, dataid
