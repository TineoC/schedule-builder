import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

const filePath = path.join(process.cwd(), 'Schedule.xlsx');
const workbook = XLSX.readFile(filePath);

const sheetNames = workbook.SheetNames;
console.log('Sheet Names:', sheetNames);

sheetNames.forEach(name => {
  const sheet = workbook.Sheets[name];
  const json = XLSX.utils.sheet_to_json(sheet);
  if (json.length > 0) {
    console.log(`\nColumns for sheet "${name}":`);
    console.log(Object.keys(json[0] as object));
  }
});
