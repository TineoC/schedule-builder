import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

const filePath = path.join(process.cwd(), 'Schedule.xlsx');
const fileBuffer = fs.readFileSync(filePath);
const workbook = XLSX.read(fileBuffer);

const sheet = workbook.Sheets['Sessions'];
const data = XLSX.utils.sheet_to_json(sheet);
if (data.length > 0) {
  console.log('First Session Keys (JSON.stringify):');
  console.log(JSON.stringify(Object.keys(data[0] as object)));
  console.log('First Session Values (JSON.stringify):');
  console.log(JSON.stringify(data[0]));
}
