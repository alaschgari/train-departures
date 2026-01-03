export interface Message {
  code: string;
  is_him: number;
  prio: number;
  ref_count: number;
  short: string;
  text: string;
  type: string | null;
}

export interface Departure {
  delay: number | null;
  destination: string;
  direction: string;
  isCancelled: boolean | null;
  messages: Message[];
  platform: string | null;
  route: any[]; // Specific structure not clear from snippet, usually array of stations
  scheduledPlatform: string | null;
  scheduledTime: number; // Unix timestamp
  time: number; // Unix timestamp (actual/estimated)
  train: string; // Line e.g "240" (Wait, looks like 'train' might be line + number or just internal id? Example says "240", number "77261". Usually "S 1" etc. Let's look closely at JSON again.)
  // Ah, example: "train": "240". This might be the Line name in some APIs, but for VBB usually it's "S42" etc.
  // Actually, VBB/HAFAS via DBF: 'train' often is the type/line. Let's verify with the mock data later.
  trainNumber: string;
  via: string[];
}

export interface StationResponse {
  departures: Departure[];
}
