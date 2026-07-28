import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { StudentProfile, Certificate, Project, Internship } from '../types';
import { Award, CheckCircle, FileText, Code, Briefcase, ExternalLink, ShieldCheck, Mail, BookOpen, GraduationCap } from 'lucide-react';

export default function PublicProfile() {
  const { dsid } = useParams<{ dsid: string }>();
  const [profile, setProfile] = useState<{
    student: StudentProfile;
    projects: Project[];
    certificates: Certificate[];
    internships: Internship[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPublicProfile = async () => {
      try {
        setLoading(true);
        // Use standard axios to query the public endpoint (no auth headers required)
        const res = await axios.get(`/api/student/public/${dsid}`);
        setProfile(res.data);
      } catch (err: any) {
        console.error(err);
        setError('This Digital Skill Passport ID (DSID) could not be resolved or has no verified public records.');
      } finally {
        setLoading(false);
      }
    };

    if (dsid) {
      fetchPublicProfile();
    }
  }, [dsid]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-sm font-medium text-slate-500">Resolving verified passport ID: {dsid}...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 px-4">
        <div className="max-w-md w-full text-center space-y-5 bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
          <div className="inline-flex p-3 bg-red-50 text-red-600 rounded-full border border-red-100">
            <Award className="w-10 h-10" />
          </div>
          <h2 className="font-display font-bold text-lg text-slate-900">Passport Verification Failed</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {error}
          </p>
          <div className="pt-2">
            <a 
              href="/"
              className="inline-block text-xs font-bold uppercase tracking-wider px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all"
            >
              Return Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  const { student, projects, certificates, internships } = profile;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        
        {/* Certificate Badge Banner */}
        <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Digital Passport</span>
            </div>
            <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900">{student.name}</h1>
            <p className="text-slate-500 text-xs font-semibold flex items-center gap-1.5 uppercase tracking-wider">
              <span>Passport ID:</span>
              <span className="text-indigo-600 font-bold select-all">{student.dsid}</span>
            </p>
          </div>

          {student.qrCodeUrl && (
            <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200 shrink-0 flex flex-col items-center">
              <img 
                src={student.qrCodeUrl} 
                alt="Verification QR Code" 
                className="w-24 h-24 object-contain rounded-lg bg-white p-1"
                referrerPolicy="no-referrer"
              />
              <span className="text-[8px] font-bold text-slate-400 mt-1.5 uppercase tracking-widest">Audit Point QR</span>
            </div>
          )}
        </div>

        {/* Academic Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1 shadow-sm">
            <div className="text-slate-400"><GraduationCap className="w-5 h-5" /></div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">Institution</p>
            <p className="text-xs font-bold text-slate-800 leading-snug">{student.college}</p>
          </div>
          <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1 shadow-sm">
            <div className="text-slate-400"><BookOpen className="w-5 h-5" /></div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">Branch / Major</p>
            <p className="text-xs font-bold text-slate-800 leading-snug">{student.branch}</p>
          </div>
          <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1 shadow-sm">
            <div className="text-slate-400"><Mail className="w-5 h-5" /></div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">Contact Email</p>
            <p className="text-xs font-bold text-slate-800 leading-snug truncate">{student.email}</p>
          </div>
        </div>

        {/* Verified Skills */}
        <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-4 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider flex items-center">
            <CheckCircle className="w-4 h-4 text-indigo-600 mr-2" /> Endorsed Skills
          </h3>
          {student.skills && student.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {student.skills.map((skill, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold"
                >
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                  <span>{skill.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No skills verified on this passport yet.</p>
          )}
        </div>

        {/* Verified Certifications */}
        <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider flex items-center">
            <Award className="w-4 h-4 text-indigo-600 mr-2" /> Verified Certifications
          </h3>
          {certificates.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {certificates.map(cert => (
                <div 
                  key={cert.id} 
                  className="p-5 bg-slate-50/50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-start space-x-4">
                    <div className="bg-white text-slate-600 p-2.5 rounded-xl border border-slate-200 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-slate-900">{cert.title}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Issuer: {cert.issuer} • Issue Date: {cert.issueDate || 'N/A'}</p>
                      <span className="inline-block mt-1 text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">
                        Verified Credential
                      </span>
                    </div>
                  </div>

                  <a 
                    href={`/uploads/certificates/${cert.fileName}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center space-x-1 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-[10px] font-bold uppercase tracking-wider text-indigo-600 rounded-xl transition-all shadow-sm shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View File</span>
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No credentials have been verified by the college yet.</p>
          )}
        </div>

        {/* Verified Internships */}
        <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider flex items-center">
            <Briefcase className="w-4 h-4 text-indigo-600 mr-2" /> Experience Logs
          </h3>
          {internships.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {internships.map(intern => (
                <div key={intern.id} className="p-5 bg-slate-50/50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{intern.title}</h4>
                      <p className="text-[10px] text-slate-500 font-bold">{intern.company} • {intern.duration}</p>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">Verified</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{intern.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No verified professional experience logs linked.</p>
          )}
        </div>

        {/* Verified Projects */}
        <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider flex items-center">
            <Code className="w-4 h-4 text-indigo-600 mr-2" /> Technical Projects
          </h3>
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {projects.map(proj => (
                <div key={proj.id} className="p-5 bg-slate-50/50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-xs text-slate-900">{proj.title}</h4>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">Verified</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                  {proj.githubLink && (
                    <a 
                      href={proj.githubLink} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="inline-flex items-center text-[10px] font-bold text-indigo-600 hover:underline mt-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5 mr-1" /> Inspect Source Code
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No verified technical projects listed.</p>
          )}
        </div>

        {/* Ledger Footer */}
        <div className="text-center pt-4 font-mono text-[9px] text-slate-400 space-y-1 uppercase tracking-wider font-semibold">
          <p>College Digital Skill Passport System • Audit Ledger Node: v1.0.0-PROTOTYPE</p>
          <p>© 2026 Academic Registry • Cryptographically Signed and Secured</p>
        </div>

      </div>
    </div>
  );
}
