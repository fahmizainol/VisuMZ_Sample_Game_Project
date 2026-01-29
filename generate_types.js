const fs = require('fs');
const path = require('path');

// Configuration
const SYSTEM_PATH = path.join(__dirname, 'data', 'System.json');
const SWITCHES_PATH = path.join(__dirname, 'data', 'System.json'); // Also in System.json
const OUTPUT_PATH = path.join(__dirname, 'js', 'plugins', 'RMMZ_Types.d.ts');

function generate() {
    if (!fs.existsSync(SYSTEM_PATH)) {
        console.error('Could not find System.json at ' + SYSTEM_PATH);
        return;
    }

    const system = JSON.parse(fs.readFileSync(SYSTEM_PATH, 'utf8'));

    // Extract Variables
    const variables = system.variables
        .filter(v => v && v.trim() !== '')
        .map(v => `    | "${v.replace(/"/g, '\\"')}"`);

    // Extract Switches
    const switches = system.switches
        .filter(s => s && s.trim() !== '')
        .map(s => `    | "${s.replace(/"/g, '\\"')}"`);

    const content = `/**
 * AUTO-GENERATED RPG MAKER MZ TYPES
 * Run this script to update types when you change your database.
 */

/** The names of all variables defined in the database */
type SystemVariableName = 
${variables.join('\n') || '    | string'};

/** The names of all switches defined in the database */
type SystemSwitchName = 
${switches.join('\n') || '    | string'};
`;

    fs.writeFileSync(OUTPUT_PATH, content);
    console.log('Successfully generated types at: ' + OUTPUT_PATH);
}

generate();
