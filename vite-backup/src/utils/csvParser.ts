import Papa from 'papaparse';
import { Session } from '../types';

export const parseSessions = async (url: string): Promise<Session[]> => {
  const response = await fetch(url);
  const csvText = await response.text();

  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const sessions: Session[] = results.data.map((row: any) => ({
          id: row['Session Id'] || Math.random().toString(36).substr(2, 9),
          title: row['Title'] || 'Untitled Session',
          description: row['Description'] || '',
          speaker: row['Speakers'] || 'Unknown Speaker',
          speakerBio: row['Description'] || '', // Fallback to description for bio
          speakerImage: `https://avatar.vercel.sh/${row['Speakers'] || 'unknown'}?size=150`,
          type: (row['Session Type'] || 'Session').trim(), // Trim trailing spaces like 'Panel '
          topic: row['Topic'] || 'General',
          score: parseFloat(row['Average (Evaluation)']) || 0,
        }));
        resolve(sessions);
      },
      error: (error: any) => {
        reject(error);
      },
    });
  });
};
