import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { StudentProfile, Certificate, Project, Internship } from '../types';
import { 
  ShieldAlert, CheckCircle, Clock, XCircle, Search, 
  ExternalLink, FileText, Code, Briefcase, BookOpen, User, Building, Trash2 
} from 'lucide-react';

interface DetailedStudent extends StudentProfile {
  certificates: Certificate[];
  projects: Project[];
  internships: Internship[];
  stats: {
    pendingCerts: number;
    pendingSkills: number;
    pendingProjects: number;
    pendingInternships: number;
    totalPending: number;
  };
}

export default function CollegeDashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<DetailedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<DetailedStudent | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchStudents = async (selectId?: string) => {
    try {
      setLoading(true);
      const res = await api.get('/college/students');
      setStudents(res.data.students);
      
      // Keep selected student synced or select first if none is selected
      if (res.data.students.length > 0) {
        if (selectId) {
          const updatedSelected = res.data.students.find((s: DetailedStudent) => s.id === selectId);
          setSelectedStudent(updatedSelected || res.data.students[0]);
        } else if (!selectedStudent) {
          setSelectedStudent(res.data.students[0]);
        } else {
          const updatedSelected = res.data.students.find((s: DetailedStudent) => s.id === selectedStudent.id);
          setSelectedStudent(updatedSelected || res.data.students[0]);
        }
      } else {
        setSelectedStudent(null);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch students roster. Please authenticate as college.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Verification handlers
  const handleVerifyCert = async (certId: string, status: 'verified' | 'rejected') => {
    if (!selectedStudent) return;
    try {
      await api.post(`/college/certificates/${certId}/verify`, { status });
      await fetchStudents(selectedStudent.id);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update certificate');
    }
  };

  const handleVerifySkill = async (skillName: string, status: 'verified' | 'rejected') => {
    if (!selectedStudent) return;
    try {
      await api.post(`/college/skills/${selectedStudent.id}/verify`, { skillName, status });
      await fetchStudents(selectedStudent.id);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update skill status');
    }
  };

  const handleVerifyProject = async (projId: string, status: 'verified' | 'rejected') => {
    if (!selectedStudent) return;
    try {
      await api.post(`/college/projects/${projId}/verify`, { status });
      await fetchStudents(selectedStudent.id);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update project status');
    }
  };

  const handleVerifyInternship = async (internId: string, status: 'verified' | 'rejected') => {
    if (!selectedStudent) return;
    try {
      await api.post(`/college/internships/${internId}/verify`, { status });
      await fetchStudents(selectedStudent.id);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update internship status');
    }
  };

  // Filter students based on search query
  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    student.dsid.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.branch.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats
  const totalStudentsCount = students.length;
  const pendingCertCountAll = students.reduce((acc, curr) => acc + curr.stats.pendingCerts, 0);
  const pendingSkillCountAll = students.reduce((acc, curr) => acc + curr.stats.pendingSkills, 0);
  const totalPendingAll = students.reduce((acc, curr) => acc + curr.stats.totalPending, 0);

  if (loading && students.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-sm font-medium text-slate-500">Loading College Roster database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* College KPI Dashboard stats banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Students</p>
          <p className="text-3xl font-display font-bold text-slate-900 mt-1">{totalStudentsCount}</p>
          <span className="text-[9px] text-slate-400 font-mono block mt-1 uppercase font-semibold tracking-wider">Active Directory</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Credentials</p>
          <p className="text-3xl font-display font-bold text-indigo-600 mt-1">{pendingCertCountAll}</p>
          <span className="text-[9px] text-slate-400 font-mono block mt-1 uppercase font-semibold tracking-wider">Certificates Queue</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Skill Reviews</p>
          <p className="text-3xl font-display font-bold text-indigo-500 mt-1">{pendingSkillCountAll}</p>
          <span className="text-[9px] text-slate-400 font-mono block mt-1 uppercase font-semibold tracking-wider">Endorsements</span>
        </div>

        <div className="bg-indigo-600 text-white rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-wider">Total Queue Depth</p>
          <p className="text-3xl font-display font-bold text-white mt-1">{totalPendingAll}</p>
          <span className="text-[9px] text-indigo-200 font-mono block mt-1 uppercase font-semibold tracking-wider">Pending Actions</span>
        </div>
      </div>

      {/* Roster & dossier split board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left board: Student List */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 lg:col-span-4 flex flex-col h-[650px]">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider">Student Directory</h3>
            <p className="text-slate-500 text-[10px] uppercase font-semibold tracking-wider">Select to audit dossier</p>
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by name, branch, DSID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs transition-all"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => {
                const isSelected = selectedStudent?.id === student.id;
                return (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex justify-between items-center cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="space-y-1 pr-2">
                      <h4 className="font-bold text-xs text-slate-900">{student.name}</h4>
                      <p className="text-[10px] font-semibold text-slate-500 truncate max-w-[150px]">{student.branch}</p>
                      <code className="text-[9px] font-mono font-bold text-indigo-600 block">{student.dsid}</code>
                    </div>

                    <div className="shrink-0">
                      {student.stats.totalPending > 0 ? (
                        <span className="inline-flex items-center text-indigo-700 bg-indigo-50 text-[9px] font-bold px-2.5 py-1 rounded border border-indigo-100 uppercase tracking-wider">
                          <ShieldAlert className="w-3 h-3 mr-1" /> {student.stats.totalPending} pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-emerald-700 bg-emerald-50 text-[9px] font-bold px-2.5 py-0.5 rounded border border-emerald-100 uppercase tracking-wider">
                          Verified
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 text-center py-12 italic">No students found matching filters.</p>
            )}
          </div>
        </div>

        {/* Right board: Inspector Dossier */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm lg:col-span-8 flex flex-col h-[650px]">
          {selectedStudent ? (
            <div className="flex flex-col h-full divide-y divide-slate-100">
              
              {/* Dossier Header */}
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-slate-50 text-slate-600 p-2.5 rounded-xl border border-slate-200">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900">{selectedStudent.name}</h3>
                    <p className="text-xs text-slate-500 font-bold">{selectedStudent.branch} • {selectedStudent.year}</p>
                    <p className="text-[11px] text-slate-400">{selectedStudent.college}</p>
                  </div>
                </div>

                <div className="text-right">
                  <code className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 block sm:inline-block">
                    {selectedStudent.dsid}
                  </code>
                </div>
              </div>

              {/* Dossier Content area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Certificates Section */}
                <div className="space-y-3">
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest block">Uploaded Certifications</h4>
                  {selectedStudent.certificates && selectedStudent.certificates.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3">
                      {selectedStudent.certificates.map(cert => (
                        <div key={cert.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start space-x-3">
                            <div className="bg-white p-2 rounded-lg text-slate-500 border border-slate-200 shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-xs text-slate-950">{cert.title}</p>
                              <p className="text-[10px] text-slate-500">Issued by {cert.issuer} ({cert.issueDate || 'N/A'})</p>
                              <a 
                                href={`/uploads/certificates/${cert.fileName}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center mt-1"
                              >
                                <ExternalLink className="w-3.5 h-3.5 mr-1" /> Inspect Attachment PDF
                              </a>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            {cert.status === 'pending' ? (
                              <>
                                <button
                                  onClick={() => handleVerifyCert(cert.id, 'rejected')}
                                  className="px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Reject
                                </button>
                                <button
                                  onClick={() => handleVerifyCert(cert.id, 'verified')}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Verify
                                </button>
                              </>
                            ) : cert.status === 'verified' ? (
                              <span className="inline-flex items-center text-emerald-700 bg-emerald-50 text-[10px] font-bold px-2.5 py-1 rounded border border-emerald-100 uppercase">
                                Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center text-red-700 bg-red-50 text-[10px] font-bold px-2.5 py-1 rounded border border-red-100 uppercase">
                                Rejected
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic py-2">No certificates submitted.</p>
                  )}
                </div>

                {/* Skills Section */}
                <div className="space-y-3">
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest block">Skill Endorsements</h4>
                  {selectedStudent.skills && selectedStudent.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedStudent.skills.map((skill, idx) => (
                        <div key={idx} className="flex items-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold gap-3">
                          <span className="text-slate-800">{skill.name}</span>
                          
                          {skill.status === 'pending' ? (
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => handleVerifySkill(skill.name, 'rejected')}
                                className="p-0.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                title="Reject skill"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleVerifySkill(skill.name, 'verified')}
                                className="p-0.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                title="Verify skill"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : skill.status === 'verified' ? (
                            <span className="text-[9px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 uppercase">Verified</span>
                          ) : (
                            <span className="text-[9px] text-red-700 font-bold bg-red-50 px-1.5 py-0.5 rounded border border-red-100 uppercase">Rejected</span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic py-2">No skills registered.</p>
                  )}
                </div>

                {/* Projects Section */}
                <div className="space-y-3">
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest block">Project Verifications</h4>
                  {selectedStudent.projects && selectedStudent.projects.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3">
                      {selectedStudent.projects.map(proj => (
                        <div key={proj.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <h5 className="font-bold text-xs text-slate-900">{proj.title}</h5>
                            <p className="text-[11px] text-slate-600 max-w-md">{proj.description}</p>
                            {proj.githubLink && (
                              <a href={proj.githubLink} target="_blank" rel="noreferrer" className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center">
                                <Code className="w-3.5 h-3.5 mr-1" /> {proj.githubLink}
                              </a>
                            )}
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            {proj.status === 'pending' ? (
                              <>
                                <button
                                  onClick={() => handleVerifyProject(proj.id, 'rejected')}
                                  className="px-2 py-1 border border-red-200 text-red-600 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Reject
                                </button>
                                <button
                                  onClick={() => handleVerifyProject(proj.id, 'verified')}
                                  className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Verify
                                </button>
                              </>
                            ) : (
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${proj.status === 'verified' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-red-700 bg-red-50 border-red-100'}`}>
                                {proj.status}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic py-2">No projects listed.</p>
                  )}
                </div>

                {/* Internships Section */}
                <div className="space-y-3">
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-widest block">Experience Log Auditing</h4>
                  {selectedStudent.internships && selectedStudent.internships.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3">
                      {selectedStudent.internships.map(intern => (
                        <div key={intern.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <h5 className="font-bold text-xs text-slate-900">{intern.title} @ {intern.company}</h5>
                            <p className="text-[10px] text-slate-550 font-bold">Duration: {intern.duration}</p>
                            <p className="text-[11px] text-slate-600 max-w-md">{intern.description}</p>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            {intern.status === 'pending' ? (
                              <>
                                <button
                                  onClick={() => handleVerifyInternship(intern.id, 'rejected')}
                                  className="px-2 py-1 border border-red-200 text-red-600 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Reject
                                </button>
                                <button
                                  onClick={() => handleVerifyInternship(intern.id, 'verified')}
                                  className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Verify
                                </button>
                              </>
                            ) : (
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${intern.status === 'verified' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-red-700 bg-red-50 border-red-100'}`}>
                                {intern.status}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic py-2">No internship logs listed.</p>
                  )}
                </div>

              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
              <Building className="w-10 h-10 text-slate-350" />
              <h4 className="font-bold text-slate-700 text-sm">No Student Selected</h4>
              <p className="text-xs text-slate-400 max-w-xs">Select a student from the directory side-panel to manage verification portfolios.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
