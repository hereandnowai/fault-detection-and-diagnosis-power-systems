
export interface PowerSystemData {
  voltage: number; // in kV
  current: number; // in A
  frequency: number; // in Hz
  powerFactor: number; // 0 to 1
  breakerStatus: 'CLOSED' | 'OPEN' | 'TRIPPED';
}

export enum SystemStatus {
  NORMAL = 'NORMAL',
  WARNING = 'WARNING',
  FAULT = 'FAULT',
}

export interface FaultAnalysisResult {
  status: SystemStatus;
  faultType: string;
  explanation: string;
  affectedComponents: string[];
  recommendations: string[];
  statusSummary: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}