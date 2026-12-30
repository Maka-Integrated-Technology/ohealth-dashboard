export interface AccountSession {
  session_id: string;
  created_at: string;
  last_used_at?: string | null;
  expires_at: string;
}

export interface MfaEnrollment {
  secret: string;
  qrCodeUrl: string;
  expires_in_seconds: number;
}

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  reminders: boolean;
}

export interface ProfessionalProfile {
  speciality_id: string;
  speciality: string;
  license_number: string;
  years_of_experience: number;
  consultation_type: string;
  about: string | null;
  image: string | null;
  consultation_fee: number;
}
