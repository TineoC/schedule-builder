const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.join(process.cwd(), 'Schedule.xlsx');
const workbook = XLSX.readFile(filePath);

const sheetNames = workbook.SheetNames;
console.log('Sheet Names:', JSON.stringify(sheetNames, null, 2));

sheetNames.forEach(name => {
  const sheet = workbook.Sheets[name];
  const json = XLSX.utils.sheet_to_json(sheet);
  if (json.length > 0) {
    console.log(`\nColumns for sheet "${name}":`);
    console.log(JSON.stringify(Object.keys(json[0]), null, 2));
  }
});
