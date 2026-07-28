import multer from 'multer';
import path from 'path';
import fs from 'fs';

const certsDir = path.resolve(process.cwd(), 'server/uploads/certificates');
const profilesDir = path.resolve(process.cwd(), 'server/uploads/profiles');

fs.mkdirSync(certsDir, { recursive: true });
fs.mkdirSync(profilesDir, { recursive: true });

const storageCert = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, certsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'cert-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const storageProfile = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, profilesDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const uploadCertificate = multer({ storage: storageCert });
export const uploadProfile = multer({ storage: storageProfile });
