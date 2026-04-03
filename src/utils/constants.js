export const STATUS = {
  PENDING: 0,
  UNDER_REVIEW: 1,
  VERIFIED: 2,
  REJECTED: 3,
  ESCALATED: 4,
  RESOLVED: 5
};

export const STATUS_LABELS = ['PENDING', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'ESCALATED', 'RESOLVED'];

export const RISK = {
  LOW: 0,
  MEDIUM: 1,
  HIGH: 2,
  CRITICAL: 3
};

export const RISK_LABELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const PRIORITY = {
  P4: 0,
  P3: 1,
  P2: 2,
  P1: 3
};

export const PRIORITY_LABELS = ['P4', 'P3', 'P2', 'P1'];

export const CATEGORY = ['CSAM', 'CHILD_ABUSE', 'TRAFFICKING', 'GROOMING', 'OTHER'];

export const NETWORK = ['SEPOLIA', 'GANACHE', 'HYPEREVM', 'ARB', 'BSC'];

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'application/pdf',
  'video/mp4',
  'video/webm'
];

export const VALID_STATUS_TRANSITIONS = {
  PENDING: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['VERIFIED', 'REJECTED', 'ESCALATED'],
  VERIFIED: ['ESCALATED', 'RESOLVED'],
  ESCALATED: ['RESOLVED', 'REJECTED'],
  REJECTED: [],
  RESOLVED: []
};

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_MATTER_LENGTH = 5000;
export const MAX_NAME_LENGTH = 255;
export const MAX_CONTACT_LENGTH = 255;
export const MAX_PLATFORM_LENGTH = 255;
export const MAX_COUNTRY_LENGTH = 100;
