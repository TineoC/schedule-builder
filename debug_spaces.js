const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.join(process.cwd(), 'Schedule.xlsx');
const workbook = XLSX.readFile(filePath);

const sheet = workbook.Sheets['Spaces'];
const json = XLSX.utils.sheet_to_json(sheet);
console.log(JSON.stringify(json, null, 2));
