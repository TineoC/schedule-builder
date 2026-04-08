import XLSX from 'xlsx';

try {
  const workbook = XLSX.readFile('/Users/tineoc/Documents/Code/schedule-builder/Schedule.xlsx');
  console.log('Sheet names:', workbook.SheetNames);
  workbook.SheetNames.forEach(sheetName => {
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet).slice(0, 3);
    console.log(`\n--- Sheet: ${sheetName} ---`);
    console.log(data);
  });
} catch (error) {
  console.error('Error reading workbook:', error);
}
