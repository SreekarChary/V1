import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
import { readData, writeData } from '../utils/db';
import { User, StudentProfile } from '../../src/types';

const JWT_SECRET = process.env.JWT_SECRET || 'local-prototype-secret-key-1234';

export async function register(req: Request, res: Response) {
  try {
    const { email, password, role, name, college, branch, year } = req.body;

    if (!email || !password || !role) {
      res.status(400).json({ error: 'Email, password, and role are required' });
      return;
    }

    if (role !== 'student' && role !== 'college') {
      res.status(400).json({ error: 'Invalid role. Must be student or college' });
      return;
    }

    const users = readData<User[]>('server/database/users.json');
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      res.status(400).json({ error: 'User with this email already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = 'usr_' + Math.random().toString(36).substring(2, 11);

    const newUser: User = {
      id: userId,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role as 'student' | 'college',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeData('server/database/users.json', users);

    if (role === 'student') {
      // Create student profile
      const dsid = `DSID-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      
      // Generate QR Code linking to /profile/:dsid
      const appUrl = process.env.APP_URL || 'http://localhost:3000';
      const profileLink = `${appUrl}/profile/${dsid}`;
      const qrCodeDataUrl = await QRCode.toDataURL(profileLink);

      const students = readData<StudentProfile[]>('server/database/students.json');
      const newStudent: StudentProfile = {
        id: userId,
        dsid,
        name: name || 'New Student',
        email: email.toLowerCase(),
        college: college || 'State University',
        branch: branch || 'Computer Science',
        year: year || '3rd Year',
        skills: [],
        qrCodeUrl: qrCodeDataUrl,
        createdAt: new Date().toISOString()
      };

      students.push(newStudent);
      writeData('server/database/students.json', students);
    }

    // Sign JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error: any) {
    console.error('Error in registration:', error);
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const users = readData<User[]>('server/database/users.json');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !user.password) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Error in login:', error);
    res.status(500).json({ error: error.message || 'Login failed' });
  }
}
