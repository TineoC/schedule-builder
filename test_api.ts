import { getScheduleData } from './src/lib/excel';

try {
  const data = getScheduleData();
  console.log('Successfully loaded data!');
  console.log(`Sessions: ${data.sessions.length}`);
  console.log(`Spaces: ${data.spaces.length}`);
  console.log(`Distribution: ${data.distribution.length}`);
  console.log('First session:', JSON.stringify(data.sessions[0]));
} catch (e) {
  console.error('FAILED TO LOAD DATA:');
  console.error(e);
}
