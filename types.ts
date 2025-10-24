
export interface ProbableDiagnosis {
  condition: string;
  confidence: number;
  explanation: string;
}

export interface PotentialCondition {
  condition: string;
  description: string;
}

export interface Diagnosis {
  heartRate: string;
  rhythm: string;
  murmurs: string;
  extraSounds: string;
  probableDiagnosis: ProbableDiagnosis;
  potentialConditions: PotentialCondition[];
  disclaimer: string;
}
