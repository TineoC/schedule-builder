const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(process.cwd(), 'Schedule.xlsx');
const workbook = XLSX.readFile(filePath);

const resultsSheet = workbook.Sheets['Results'];
const resultsJson = XLSX.utils.sheet_to_json(resultsSheet);

const sessionTypes = new Set();
resultsJson.forEach(row => {
  sessionTypes.add(row['Session Type']);
});

console.log('Unique Session Types in Results:', Array.from(sessionTypes));

const sessionizeSheet = workbook.Sheets['Sessionize'];
const sessionizeJson = XLSX.utils.sheet_to_json(sessionizeSheet);

const sessionizeTypes = new Set();
sessionizeJson.forEach(row => {
  sessionizeTypes.add(row['Session Type']);
});

console.log('Unique Session Types in Sessionize:', Array.from(sessionizeTypes));
