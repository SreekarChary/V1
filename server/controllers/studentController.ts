import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readData, writeData } from '../utils/db';
import { StudentProfile, Certificate, Project, Internship } from '../../src/types';
import PDFDocument from 'pdfkit';

// Get current student profile (including related collections)
export function getProfile(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const student = students.find(s => s.id === userId);

    if (!student) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    // Get skills
    const skills = student.skills || [];

    // Get projects
    const allProjects = readData<Project[]>('server/database/projects.json');
    const projects = allProjects.filter(p => p.studentId === userId);

    // Get certificates
    const allCerts = readData<Certificate[]>('server/database/certificates.json');
    const certificates = allCerts.filter(c => c.studentId === userId);

    // Get internships
    const allInternships = readData<Internship[]>('server/database/internships.json');
    const internships = allInternships.filter(i => i.studentId === userId);

    res.json({
      student: {
        ...student,
        skills
      },
      projects,
      certificates,
      internships
    });
  } catch (error: any) {
    console.error('Error fetching student profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
}

// Update student profile metadata
export function updateProfile(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { name, college, branch, year } = req.body;

    const students = readData<StudentProfile[]>('server/database/students.json');
    const index = students.findIndex(s => s.id === userId);

    if (index === -1) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    students[index] = {
      ...students[index],
      name: name || students[index].name,
      college: college || students[index].college,
      branch: branch || students[index].branch,
      year: year || students[index].year,
    };

    writeData('server/database/students.json', students);
    res.json({ message: 'Profile updated successfully', student: students[index] });
  } catch (error: any) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
}

// Add skill to profile (defaults to pending verification)
export function addSkill(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const { skillName } = req.body;

    if (!userId || !skillName) {
      res.status(400).json({ error: 'Skill name is required' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const index = students.findIndex(s => s.id === userId);

    if (index === -1) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    const student = students[index];
    student.skills = student.skills || [];

    // Check if skill already exists
    if (student.skills.some(s => s.name.toLowerCase() === skillName.trim().toLowerCase())) {
      res.status(400).json({ error: 'Skill already exists in your passport' });
      return;
    }

    student.skills.push({
      name: skillName.trim(),
      status: 'pending'
    });

    writeData('server/database/students.json', students);
    res.json({ message: 'Skill added successfully and is pending college verification', skills: student.skills });
  } catch (error: any) {
    console.error('Error adding skill:', error);
    res.status(500).json({ error: 'Failed to add skill' });
  }
}

// Add a technical project
export function addProject(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const { title, description, githubLink } = req.body;

    if (!userId || !title) {
      res.status(400).json({ error: 'Project title is required' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const student = students.find(s => s.id === userId);

    if (!student) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    const projects = readData<Project[]>('server/database/projects.json');
    const newProject: Project = {
      id: 'proj_' + Math.random().toString(36).substring(2, 11),
      studentId: userId,
      dsid: student.dsid,
      title,
      description: description || '',
      githubLink: githubLink || '',
      status: 'pending', // defaults to pending
      createdAt: new Date().toISOString()
    };

    projects.push(newProject);
    writeData('server/database/projects.json', projects);

    res.status(201).json({ message: 'Project added successfully', project: newProject });
  } catch (error: any) {
    console.error('Error adding project:', error);
    res.status(500).json({ error: 'Failed to add project' });
  }
}

// Add internship details
export function addInternship(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const { title, company, duration, description } = req.body;

    if (!userId || !title || !company) {
      res.status(400).json({ error: 'Internship title and company are required' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const student = students.find(s => s.id === userId);

    if (!student) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    const internships = readData<Internship[]>('server/database/internships.json');
    const newInternship: Internship = {
      id: 'intern_' + Math.random().toString(36).substring(2, 11),
      studentId: userId,
      dsid: student.dsid,
      title,
      company,
      duration: duration || '',
      description: description || '',
      status: 'pending', // defaults to pending
      createdAt: new Date().toISOString()
    };

    internships.push(newInternship);
    writeData('server/database/internships.json', internships);

    res.status(201).json({ message: 'Internship added successfully', internship: newInternship });
  } catch (error: any) {
    console.error('Error adding internship:', error);
    res.status(500).json({ error: 'Failed to add internship' });
  }
}

// Upload certificate file
export function uploadCert(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    const { title, issuer, issueDate } = req.body;

    if (!userId || !title || !issuer) {
      res.status(400).json({ error: 'Title and issuer are required' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'Certificate file upload is required' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const student = students.find(s => s.id === userId);

    if (!student) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    const certificates = readData<Certificate[]>('server/database/certificates.json');
    const newCert: Certificate = {
      id: 'cert_' + Math.random().toString(36).substring(2, 11),
      studentId: userId,
      dsid: student.dsid,
      title,
      issuer,
      issueDate: issueDate || '',
      fileName: req.file.filename,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    certificates.push(newCert);
    writeData('server/database/certificates.json', certificates);

    res.status(201).json({ message: 'Certificate uploaded successfully and is pending verification', certificate: newCert });
  } catch (error: any) {
    console.error('Error uploading certificate:', error);
    res.status(500).json({ error: 'Failed to upload certificate' });
  }
}

// Get READ-ONLY public profile by DSID (Only display VERIFIED items)
export function getPublicProfileByDsid(req: AuthRequest, res: Response) {
  try {
    const { dsid } = req.params;
    if (!dsid) {
      res.status(400).json({ error: 'DSID is required' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const student = students.find(s => s.dsid === dsid);

    if (!student) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    // Filter verified skills only
    const verifiedSkills = (student.skills || []).filter(s => s.status === 'verified');

    // Filter projects, certificates, internships
    const allProjects = readData<Project[]>('server/database/projects.json');
    const verifiedProjects = allProjects.filter(p => p.dsid === dsid && p.status === 'verified');

    const allCerts = readData<Certificate[]>('server/database/certificates.json');
    const verifiedCertificates = allCerts.filter(c => c.dsid === dsid && c.status === 'verified');

    const allInternships = readData<Internship[]>('server/database/internships.json');
    const verifiedInternships = allInternships.filter(i => i.dsid === dsid && i.status === 'verified');

    res.json({
      student: {
        ...student,
        skills: verifiedSkills
      },
      projects: verifiedProjects,
      certificates: verifiedCertificates,
      internships: verifiedInternships
    });
  } catch (error: any) {
    console.error('Error fetching public profile:', error);
    res.status(500).json({ error: 'Failed to fetch public profile' });
  }
}

// Generate resume locally as PDF and send to client
export function downloadResume(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const students = readData<StudentProfile[]>('server/database/students.json');
    const student = students.find(s => s.id === userId);

    if (!student) {
      res.status(404).json({ error: 'Student profile not found' });
      return;
    }

    const projects = readData<Project[]>('server/database/projects.json').filter(p => p.studentId === userId);
    const certificates = readData<Certificate[]>('server/database/certificates.json').filter(c => c.studentId === userId);
    const internships = readData<Internship[]>('server/database/internships.json').filter(i => i.studentId === userId);

    // Setup PDF generation
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${student.name.replace(/\s+/g, '_')}_Skill_Passport.pdf"`);

    doc.pipe(res);

    // Primary Brand Blue Header block
    doc.fillColor('#1e3a8a').rect(0, 0, 595.28, 120).fill();

    // White text over the header block
    doc.fillColor('#ffffff');
    doc.fontSize(26).font('Helvetica-Bold').text(student.name.toUpperCase(), 40, 30);
    doc.fontSize(11).font('Helvetica-Oblique').text(`${student.branch} | ${student.college}`, 40, 65);
    doc.fontSize(10).font('Helvetica').text(`Email: ${student.email}   |   Digital Skill Passport ID: ${student.dsid}`, 40, 85);

    // Set cursor back to standard margins
    doc.fillColor('#2d3748').fontSize(12);
    let currentY = 140;

    // Helper to draw a modern, clean section header
    const drawSectionHeader = (title: string, y: number) => {
      doc.fillColor('#1e3a8a').fontSize(14).font('Helvetica-Bold').text(title, 40, y);
      doc.moveTo(40, y + 18).lineTo(555, y + 18).strokeColor('#e2e8f0').lineWidth(1).stroke();
      return y + 28;
    };

    // EDUCATION
    currentY = drawSectionHeader('Academic Summary', currentY);
    doc.fillColor('#2d3748').fontSize(11).font('Helvetica-Bold').text('Institution:', 40, currentY);
    doc.font('Helvetica').text(student.college, 110, currentY);
    currentY += 18;
    doc.font('Helvetica-Bold').text('Branch / Major:', 40, currentY);
    doc.font('Helvetica').text(student.branch, 130, currentY);
    currentY += 18;
    doc.font('Helvetica-Bold').text('Academic Year:', 40, currentY);
    doc.font('Helvetica').text(student.year, 130, currentY);
    currentY += 30;

    // SKILLS (highlighting verification)
    currentY = drawSectionHeader('Skill Registry & Verification Status', currentY);
    const skills = student.skills || [];
    if (skills.length === 0) {
      doc.fillColor('#718096').fontSize(10).font('Helvetica-Oblique').text('No skills added to passport.', 40, currentY);
      currentY += 20;
    } else {
      let xOffset = 40;
      doc.fontSize(10).font('Helvetica');
      skills.forEach((skill) => {
        const text = `${skill.name} [${skill.status.toUpperCase()}]`;
        const width = doc.widthOfString(text) + 15;
        if (xOffset + width > 550) {
          xOffset = 40;
          currentY += 22;
        }

        // Background tag based on status
        if (skill.status === 'verified') {
          doc.fillColor('#e6f4ea').rect(xOffset - 4, currentY - 2, width - 6, 16).fill();
          doc.fillColor('#137333').font('Helvetica-Bold').text(text, xOffset, currentY);
        } else {
          doc.fillColor('#f1f3f4').rect(xOffset - 4, currentY - 2, width - 6, 16).fill();
          doc.fillColor('#5f6368').font('Helvetica').text(text, xOffset, currentY);
        }
        xOffset += width + 10;
      });
      currentY += 30;
    }

    // INTERNSHIPS
    currentY = drawSectionHeader('Professional Experience & Internships', currentY);
    if (internships.length === 0) {
      doc.fillColor('#718096').fontSize(10).font('Helvetica-Oblique').text('No internship records.', 40, currentY);
      currentY += 20;
    } else {
      internships.forEach((intern) => {
        doc.fillColor('#1e3a8a').fontSize(11).font('Helvetica-Bold').text(`${intern.title} @ ${intern.company}`, 40, currentY);
        doc.fillColor('#718096').fontSize(9).text(`Duration: ${intern.duration}  |  Status: ${intern.status.toUpperCase()}`, 350, currentY);
        currentY += 15;
        doc.fillColor('#4a5568').fontSize(10).font('Helvetica').text(intern.description || 'No description provided.', 40, currentY);
        currentY += 25;
      });
    }
    currentY += 10;

    // PROJECTS
    currentY = drawSectionHeader('Technical Projects', currentY);
    if (projects.length === 0) {
      doc.fillColor('#718096').fontSize(10).font('Helvetica-Oblique').text('No project records.', 40, currentY);
      currentY += 20;
    } else {
      projects.forEach((proj) => {
        doc.fillColor('#1e3a8a').fontSize(11).font('Helvetica-Bold').text(proj.title, 40, currentY);
        if (proj.githubLink) {
          doc.fillColor('#3182ce').fontSize(9).text(`Code: ${proj.githubLink}`, 300, currentY);
        }
        currentY += 15;
        doc.fillColor('#4a5568').fontSize(10).font('Helvetica').text(proj.description || 'No description.', 40, currentY);
        currentY += 25;
      });
    }
    currentY += 10;

    // CERTIFICATES (Verified highlight)
    currentY = drawSectionHeader('Academic Certifications & Credentials', currentY);
    const verifiedCerts = certificates.filter(c => c.status === 'verified');
    const pendingCerts = certificates.filter(c => c.status !== 'verified');

    if (certificates.length === 0) {
      doc.fillColor('#718096').fontSize(10).font('Helvetica-Oblique').text('No certifications uploaded.', 40, currentY);
    } else {
      doc.fontSize(10);
      verifiedCerts.forEach((c) => {
        doc.fillColor('#137333').font('Helvetica-Bold').text(`[VERIFIED] ${c.title} - Issued by ${c.issuer} (${c.issueDate})`, 40, currentY);
        currentY += 15;
      });
      pendingCerts.forEach((c) => {
        doc.fillColor('#718096').font('Helvetica').text(`[PENDING] ${c.title} - Issued by ${c.issuer}`, 40, currentY);
        currentY += 15;
      });
    }

    // Add a professional footer
    doc.fontSize(8).fillColor('#a0aec0').text('This Skill Passport resume was digitally generated and verified through the College Digital Skill Passport platform.', 40, 780, { align: 'center' });

    doc.end();
  } catch (error: any) {
    console.error('Error generating PDF resume:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to generate resume' });
    }
  }
}
