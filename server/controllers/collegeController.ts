import { Request, Response } from 'express';
import { readData, writeData } from '../utils/db';
import { StudentProfile, Certificate, Project, Internship } from '../../src/types';

// Get list of all students with nested collections for college admin overview
export function getStudents(req: Request, res: Response) {
  try {
    const students = readData<StudentProfile[]>('server/database/students.json');
    const certificates = readData<Certificate[]>('server/database/certificates.json');
    const projects = readData<Project[]>('server/database/projects.json');
    const internships = readData<Internship[]>('server/database/internships.json');

    const detailedStudents = students.map(student => {
      const studentCerts = certificates.filter(c => c.studentId === student.id);
      const studentProjects = projects.filter(p => p.studentId === student.id);
      const studentInternships = internships.filter(i => i.studentId === student.id);

      const pendingCertsCount = studentCerts.filter(c => c.status === 'pending').length;
      const pendingSkillsCount = (student.skills || []).filter(s => s.status === 'pending').length;
      const pendingProjectsCount = studentProjects.filter(p => p.status === 'pending').length;
      const pendingInternshipsCount = studentInternships.filter(i => i.status === 'pending').length;

      return {
        ...student,
        certificates: studentCerts,
        projects: studentProjects,
        internships: studentInternships,
        stats: {
          pendingCerts: pendingCertsCount,
          pendingSkills: pendingSkillsCount,
          pendingProjects: pendingProjectsCount,
          pendingInternships: pendingInternshipsCount,
          totalPending: pendingCertsCount + pendingSkillsCount + pendingProjectsCount + pendingInternshipsCount
        }
      };
    });

    res.json({ students: detailedStudents });
  } catch (error: any) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students list' });
  }
}

// Get detailed student profile for a specific student (admin review)
export function getStudentDetail(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const students = readData<StudentProfile[]>('server/database/students.json');
    const student = students.find(s => s.id === id);

    if (!student) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }

    const certificates = readData<Certificate[]>('server/database/certificates.json').filter(c => c.studentId === id);
    const projects = readData<Project[]>('server/database/projects.json').filter(p => p.studentId === id);
    const internships = readData<Internship[]>('server/database/internships.json').filter(i => i.studentId === id);

    res.json({
      student,
      certificates,
      projects,
      internships
    });
  } catch (error: any) {
    console.error('Error fetching student details:', error);
    res.status(500).json({ error: 'Failed to fetch student details' });
  }
}

// Verify or reject a certificate
export function verifyCertificate(req: Request, res: Response) {
  try {
    const { certificateId } = req.params;
    const { status } = req.body; // 'verified' | 'rejected'

    if (!['verified', 'rejected'].includes(status)) {
      res.status(400).json({ error: 'Invalid status. Must be verified or rejected' });
      return;
    }

    const certificates = readData<Certificate[]>('server/database/certificates.json');
    const index = certificates.findIndex(c => c.id === certificateId);

    if (index === -1) {
      res.status(404).json({ error: 'Certificate not found' });
      return;
    }

    certificates[index].status = status;
    writeData('server/database/certificates.json', certificates);

    res.json({ message: `Certificate status updated to ${status}`, certificate: certificates[index] });
  } catch (error: any) {
    console.error('Error verifying certificate:', error);
    res.status(500).json({ error: 'Failed to update certificate status' });
  }
}

// Verify or reject a skill
export function verifySkill(req: Request, res: Response) {
  try {
    const { studentId } = req.params;
    const { skillName, status } = req.body; // 'verified' | 'rejected'

    if (!skillName || !['verified', 'rejected'].includes(status)) {
      res.status(400).json({ error: 'Skill name and valid status (verified/rejected) are required' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const studentIndex = students.findIndex(s => s.id === studentId);

    if (studentIndex === -1) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }

    const student = students[studentIndex];
    student.skills = student.skills || [];

    const skillIndex = student.skills.findIndex(s => s.name.toLowerCase() === skillName.toLowerCase());

    if (skillIndex === -1) {
      res.status(404).json({ error: 'Skill not found on this student profile' });
      return;
    }

    student.skills[skillIndex].status = status;
    students[studentIndex] = student;

    writeData('server/database/students.json', students);
    res.json({ message: `Skill ${skillName} updated to ${status}`, skills: student.skills });
  } catch (error: any) {
    console.error('Error verifying skill:', error);
    res.status(500).json({ error: 'Failed to update skill status' });
  }
}

// Verify or reject projects
export function verifyProject(req: Request, res: Response) {
  try {
    const { projectId } = req.params;
    const { status } = req.body;

    if (!['verified', 'rejected'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const projects = readData<Project[]>('server/database/projects.json');
    const idx = projects.findIndex(p => p.id === projectId);

    if (idx === -1) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    projects[idx].status = status;
    writeData('server/database/projects.json', projects);

    res.json({ message: `Project status updated to ${status}`, project: projects[idx] });
  } catch (error: any) {
    console.error('Error verifying project:', error);
    res.status(500).json({ error: 'Failed to update project status' });
  }
}

// Verify or reject internships
export function verifyInternship(req: Request, res: Response) {
  try {
    const { internshipId } = req.params;
    const { status } = req.body;

    if (!['verified', 'rejected'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const internships = readData<Internship[]>('server/database/internships.json');
    const idx = internships.findIndex(i => i.id === internshipId);

    if (idx === -1) {
      res.status(404).json({ error: 'Internship not found' });
      return;
    }

    internships[idx].status = status;
    writeData('server/database/internships.json', internships);

    res.json({ message: `Internship status updated to ${status}`, internship: internships[idx] });
  } catch (error: any) {
    console.error('Error verifying internship:', error);
    res.status(500).json({ error: 'Failed to update internship status' });
  }
}
