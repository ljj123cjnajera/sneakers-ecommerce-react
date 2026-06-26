const fs = require('fs');

const filePath = '/Users/luis/Downloads/data_final_zapatillas.sql';
const content = fs.readFileSync(filePath, 'utf8');

const lines = content.split('\n');
const fixedLines = [];

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Keep the INSERT statement and real products, ignore Zapatilla Exclusiva
    if (!line.trim().startsWith("('Zapatilla Exclusiva'")) {
        fixedLines.push(line);
    }
}

// Fix the last comma to a semicolon if needed
for (let i = fixedLines.length - 1; i >= 0; i--) {
    if (fixedLines[i].trim() !== '') {
        if (fixedLines[i].trim().endsWith(',')) {
            fixedLines[i] = fixedLines[i].replace(/,$/, ';');
        }
        break;
    }
}

fs.writeFileSync(filePath, fixedLines.join('\n'));
console.log('Fixed lines count:', fixedLines.length);
