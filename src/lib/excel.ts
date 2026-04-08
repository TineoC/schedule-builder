import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';
import { Session, Space, Distribution, ScheduleData, GlobalConfig } from '../types';

/**
 * Normalizes keys of an object to trim whitespace and standardizes casing.
 */
function normalizeKeys(obj: any) {
  const normalized: any = {};
  Object.keys(obj).forEach(key => {
    normalized[key.trim()] = obj[key];
  });
  return normalized;
}

/**
 * Checks if two names match loosely (ignoring middle initials and case).
 */
function isNameMatch(name1: string, name2: string): boolean {
  const clean1 = name1.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(s => s.length > 1);
  const clean2 = name2.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(s => s.length > 1);
  
  if (clean1.length === 0 || clean2.length === 0) return false;
  
  // Check if all significant parts of one name are in the other
  return clean1.every(part => clean2.includes(part)) || clean2.every(part => clean1.includes(part));
}

export function getScheduleData(): ScheduleData {
  const filePath = path.join(process.cwd(), 'Schedule.xlsx');
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer);

  // 1. Sessions (Pool of Proposals)
  const resultsSheet = workbook.Sheets['Results'];
  if (!resultsSheet) throw new Error('Could not find "Results" sheet in Schedule.xlsx');
  
  const rawResults = XLSX.utils.sheet_to_json(resultsSheet).map(normalizeKeys);
  const sessions: Session[] = rawResults.map((row: any) => ({
    id: String(row['Session Id'] || row['ID'] || Math.random().toString(36).substr(2, 9)),
    title: String(row['Title'] || 'Untitled'),
    description: String(row['Description'] || ''),
    speaker: String(row['Speakers'] || row['Owner'] || 'Unknown'),
    speakerBio: String(row['Description'] || ''),
    speakerImage: `https://avatar.vercel.sh/${row['Speakers'] || row['Owner'] || 'unknown'}?size=150`,
    speakerTitle: '', 
    
    // Advanced Metadata
    gender: 'Unknown',
    company: 'Independent',
    topic: String(row['Topic'] || 'General').trim(),
    level: String(row['Level'] || 'Any').trim(),
    type: String(row['Session Type'] || 'Session').trim(),
    ossProjects: String(row['Open Source Projects'] || '').split('\n').map(s => s.trim()).filter(Boolean),
    ossInvolvement: String(row['Open Source Involvement'] || 'No').trim(),
    previousSpeaker: String(row['Previous KCD NY Speaker?'] || 'No').toLowerCase().includes('yes'),
    
    score: parseFloat(row['Average (Evaluation)']) || parseFloat(row['Avg']) || 0,
    median: parseFloat(row['Median (Evaluation)']) || parseFloat(row['Median']) || 0,
    
    // Diversity & History
    cocAgreed: String(row['Code of Conduct Agreement'] || '').toLowerCase().includes('yes'),
    location: 'Unknown',
    isFirstTimeSpeaker: String(row['First-time Speaker?'] || '').toLowerCase().includes('yes'),
    sessionHistory: String(row['Session History'] || ''),
    representsCNCF: String(row['Do you represent a CNCF Chapter?'] || '').toLowerCase().includes('yes'),
  }));

  // 2. Spaces
  const spacesSheet = workbook.Sheets['Spaces'];
  const rawSpaces = spacesSheet ? XLSX.utils.sheet_to_json(spacesSheet).map(normalizeKeys) : [];
  const spaces: Space[] = rawSpaces.map((row: any) => ({
    room: row['Room'] || 'TBD',
    activityTypes: row['Primary Activity Types'] || '',
  }));

  // 3. Distribution
  const distSheet = workbook.Sheets['Distribution'];
  const rawDist = distSheet ? XLSX.utils.sheet_to_json(distSheet).map(normalizeKeys) : [];
  const distribution: Distribution[] = rawDist.map((row: any) => ({
    type: row['Type'] || 'Session',
    quantity: parseInt(row['Quantity']) || 0,
    duration: parseInt(row['Time (in minutes)']) || 0,
  }));

  // 4. Enrich with Sessionize data
  const sessionizeSheet = workbook.Sheets['Sessionize'];
  if (sessionizeSheet) {
    const rawSessionize = XLSX.utils.sheet_to_json(sessionizeSheet).map(normalizeKeys);
    rawSessionize.forEach((row: any) => {
      const fullName = String(row['Full Name'] || `${row['FirstName'] || ''} ${row['LastName'] || ''}`).trim();
      if (!fullName || fullName === ' ') return;

      const matchingSessions = sessions.filter(s => isNameMatch(s.speaker, fullName));

      matchingSessions.forEach(session => {
        session.speakerBio = row['Bio'] || session.speakerBio;
        session.speakerImage = row['Profile Picture'] || session.speakerImage;
        session.speakerTitle = row['TagLine'] || row['Tagline'] || '';
        session.gender = String(row['Gender'] || session.gender).trim();
        session.company = String(row['Company / Organization'] || row['Company'] || session.company).trim();
        session.location = String(row['Location'] || session.location).trim();
        session.representsCNCF = session.representsCNCF || String(row['Do you represent a CNCF Chapter?'] || '').toLowerCase().includes('yes');
      });
    });
  }

  const config: GlobalConfig = {
    publishDate: '17/02/2026',
    closeDate: '17/03/2026',
    weeklyCheckins: 'Fridays while CFP is open',
    maxSessionsPerCompany: 3,
    travelDisclosure: 'We’re not sponsoring travel/stays to speakers. Refer to KCD Austria/Toronto for examples.',
    topicTargets: {
      'AI': 20,
      'Platform Engineering': 20,
      'Open Source': 15,
      'Containers': 15,
      'Observability': 15,
      'Security': 15
    }
  };

  return { sessions, spaces, distribution, config };
}
