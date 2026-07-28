export interface User {
  id: string;
  email: string;
  password?: string;
  role: 'student' | 'college';
  createdAt: string;
}

export interface SkillItem {
  name: string;
  status: 'pending' | 'verified' | 'rejected';
}

export interface StudentProfile {
  id: string;
  dsid: string;
  name: string;
  email: string;
  college: string;
  branch: string;
  year: string;
  skills: SkillItem[];
  qrCodeUrl?: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  studentId: string;
  dsid: string;
  title: string;
  issuer: string;
  issueDate: string;
  fileName: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export interface Project {
  id: string;
  studentId: string;
  dsid: string;
  title: string;
  description: string;
  githubLink: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export interface Internship {
  id: string;
  studentId: string;
  dsid: string;
  title: string;
  company: string;
  duration: string;
  description: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}
