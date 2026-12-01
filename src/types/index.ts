export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface GrievanceAnalysis {
  id: string;
  created_at: string;
  is_grievance: boolean;
  grievance_title: string;
  department: string;
  category: string;
  priority: PriorityLevel;
  severity_score: number;
  detected_language: string;
  summary: string;
  problem_statement: string;
  key_issues: string[];
  affected_people: string;
  location: string;
  reason_for_priority: string;
  recommended_action: string;
  formal_subject: string;
  formal_complaint: string;
  confidence: number;
  citizen_name?: string;
  citizen_contact?: string;
  original_complaint: string;
}

export type SupportedLanguage = 'en-IN' | 'hi-IN' | 'mr-IN' | 'ta-IN' | 'te-IN' | 'bn-IN';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  native: string;
}

