import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { StudentProfile, Certificate, Project, Internship } from '../types';
import { 
  Award, CheckCircle, Clock, XCircle, PlusCircle, 
  FileText, ArrowDownToLine, Share2, Clipboard, 
  ExternalLink, Code, Briefcase, Plus, Copy, Check, FileUp
} from 'lucide-react';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<{
    student: StudentProfile;
    projects: Project[];
    certificates: Certificate[];
    internships: Internship[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Quick-Add States
  const [newSkill, setNewSkill] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);
  const [skillError, setSkillError] = useState('');

  // Project Form
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pGit, setPGit] = useState('');
  const [showProjForm, setShowProjForm] = useState(false);

  // Internship Form
  const [iTitle, setITitle] = useState('');
  const [iCompany, setICompany] = useState('');
  const [iDuration, setIDuration] = useState('');
  const [iDesc, setIDesc] = useState('');
  const [showInternForm, setShowInternForm] = useState(false);

  const [copied, setCopied] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/student/profile');
      setProfileData(res.data);
    } catch (err: any) {
      console.error(err);
      setError('Could not retrieve profile. Please authenticate again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    setAddingSkill(true);
    setSkillError('');
    try {
      const res = await api.post('/student/skills', { skillName: newSkill });
      // Update local state smoothly
      if (profileData) {
        setProfileData({
          ...profileData,
          student: {
            ...profileData.student,
            skills: res.data.skills
          }
        });
      }
      setNewSkill('');
      setShowSkillModal(false);
    } catch (err: any) {
      setSkillError(err.response?.data?.error || 'Failed to add skill');
    } finally {
      setAddingSkill(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim()) return;
    try {
      const res = await api.post('/student/projects', {
        title: pTitle,
        description: pDesc,
        githubLink: pGit
      });
      if (profileData) {
        setProfileData({
          ...profileData,
          projects: [...profileData.projects, res.data.project]
        });
      }
      setPTitle('');
      setPDesc('');
      setPGit('');
      setShowProjForm(false);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add project');
    }
  };

  const handleAddInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!iTitle.trim() || !iCompany.trim()) return;
    try {
      const res = await api.post('/student/internships', {
        title: iTitle,
        company: iCompany,
        duration: iDuration,
        description: iDesc
      });
      if (profileData) {
        setProfileData({
          ...profileData,
          internships: [...profileData.internships, res.data.internship]
        });
      }
      setITitle('');
      setICompany('');
      setIDuration('');
      setIDesc('');
      setShowInternForm(false);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add internship');
    }
  };

  // Define 5 academic passport milestone checklist items
  const getCompletionSteps = () => {
    if (!profileData) return [];
    const { student, projects, certificates, internships } = profileData;
    return [
      {
        id: 'account',
        label: 'Academic Identity',
        desc: student.name && student.branch && student.college ? `${student.college}` : 'Complete your basic student profile information',
        points: 20,
        done: !!(student.name && student.branch && student.college),
      },
      {
        id: 'skills',
        label: 'Skill Endorsements',
        desc: student.skills && student.skills.length > 0 ? `${student.skills.length} skills logged in registry` : 'Register your professional skills for college verification',
        points: 20,
        done: !!(student.skills && student.skills.length > 0),
      },
      {
        id: 'projects',
        label: 'Technical Portfolio',
        desc: projects && projects.length > 0 ? `${projects.length} working projects linked` : 'Add your technical repository work or software projects',
        points: 20,
        done: !!(projects && projects.length > 0),
      },
      {
        id: 'certificates',
        label: 'Credentials Ledger',
        desc: certificates && certificates.length > 0 ? `${certificates.length} official documents uploaded` : 'Submit PDF certificates to your university verification pool',
        points: 20,
        done: !!(certificates && certificates.length > 0),
      },
      {
        id: 'internships',
        label: 'Professional Experience',
        desc: internships && internships.length > 0 ? `${internships.length} internship records uploaded` : 'Log your internship experiences or industrial project logs',
        points: 20,
        done: !!(internships && internships.length > 0),
      },
    ];
  };

  const copyPassportLink = () => {
    if (!profileData) return;
    const shareUrl = `${window.location.origin}/profile/${profileData.student.dsid}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-sm font-medium text-slate-500">Loading your skill passport...</p>
        </div>
      </div>
    );
  }

  if (!profileData) return null;

  const { student, projects, certificates, internships } = profileData;
  const completionSteps = getCompletionSteps();
  const completion = completionSteps.reduce((acc, s) => acc + (s.done ? s.points : 0), 0);

  // Stats Counters
  const totalCerts = certificates.length;
  const verifiedCerts = certificates.filter(c => c.status === 'verified').length;
  const pendingCerts = certificates.filter(c => c.status === 'pending').length;

  const totalSkills = student.skills?.length || 0;
  const verifiedSkills = student.skills?.filter(s => s.status === 'verified').length || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Welcome header in Clean Utility Minimal style */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Student Dashboard</h1>
          <p className="text-xs text-slate-500">Review your academic verification status and digital credentials.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/upload-certificate"
            className="flex items-center space-x-1.5 px-3 py-2 bg-white text-slate-750 border border-slate-200 rounded-lg font-bold text-xs hover:bg-slate-50 transition-colors uppercase tracking-wider"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Upload Certificate</span>
          </Link>
          <a
            href="/api/student/resume"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold text-xs hover:bg-indigo-700 transition-colors uppercase tracking-wider"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
            <span>Download Resume PDF</span>
          </a>
        </div>
      </div>

      {/* Main Grid: Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Passport ID & QR Code */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider">Your Skill Passport (DSID)</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              This QR code maps permanently to your public ledger page. Anyone who scans this code can view your verified profile.
            </p>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
              <code className="text-xs font-mono font-bold text-indigo-700 select-all">{student.dsid}</code>
              <button
                onClick={copyPassportLink}
                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                title="Copy passport URL"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {student.qrCodeUrl && (
              <div className="flex flex-col items-center py-4 bg-slate-50 rounded-2xl border border-slate-200">
                <img 
                  src={student.qrCodeUrl} 
                  alt="Skill Passport QR Code" 
                  className="w-32 h-32 object-contain bg-white p-1 rounded-lg border border-slate-200/60"
                  referrerPolicy="no-referrer"
                />
                <span className="text-slate-400 text-[9px] font-mono mt-2 uppercase tracking-widest font-semibold">Permanent Scan Point</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link 
              to={`/profile/${student.dsid}`}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center uppercase tracking-wider"
            >
              <ExternalLink className="w-3.5 h-3.5 mr-1" /> View Public Page
            </Link>
            {copied && <span className="text-xs text-emerald-600 font-semibold animate-pulse">Copied!</span>}
          </div>
        </div>

        {/* Middle Column: Premium Stats and Interactive Circular Completion Tracker */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-6 lg:col-span-2 flex flex-col justify-between">
          <div className="flex flex-col md:flex-row items-center gap-6">
            
            {/* Left circular gauge panel */}
            <div className="shrink-0 flex flex-col items-center justify-center p-4 bg-slate-50/50 border border-slate-150 rounded-2xl w-full md:w-44 text-center">
              <div className="relative flex items-center justify-center">
                {/* SVG Progress Circle */}
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    className="stroke-slate-200 fill-none"
                    strokeWidth="7"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    className="stroke-indigo-600 fill-none transition-all duration-700 ease-out"
                    strokeWidth="7"
                    strokeDasharray={2 * Math.PI * 38}
                    strokeDashoffset={2 * Math.PI * 38 - (completion / 100) * (2 * Math.PI * 38)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-display font-black text-slate-800">{completion}%</span>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Complete</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 font-bold mt-3 uppercase tracking-wider">
                {completion === 100 ? '👑 FULLY AUDITED' : '📈 PORTFOLIO DEPTH'}
              </p>
            </div>

            {/* Right checklist milestones list */}
            <div className="flex-1 w-full space-y-3">
              <div className="space-y-1">
                <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider">Dossier Completion Milestones</h3>
                <p className="text-slate-400 text-[10px] uppercase font-semibold tracking-wider">Maintain all items to clear standard university audits</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {completionSteps.map((step) => (
                  <div 
                    key={step.id} 
                    className={`flex items-start space-x-2.5 p-2.5 rounded-xl border transition-all ${
                      step.done 
                        ? 'bg-emerald-50/20 border-emerald-100/70 text-slate-850' 
                        : 'bg-slate-50/40 border-slate-200/60 text-slate-500'
                    }`}
                  >
                    {step.done ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-4 h-4 text-slate-300 shrink-0 mt-0.5 animate-pulse" />
                    )}
                    <div className="space-y-0.5 min-w-0">
                      <p className={`text-xs font-bold ${step.done ? 'text-slate-800' : 'text-slate-500'}`}>{step.label}</p>
                      <p className="text-[9px] text-slate-400 font-semibold uppercase truncate tracking-wide">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Quick Metrics & Dynamic feedback message footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex space-x-6">
              <div className="space-y-0.5">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Certificates Ledger</p>
                <p className="text-sm font-bold text-slate-850">{totalCerts} Total <span className="text-emerald-600 font-mono text-[10px]">({verifiedCerts} verified)</span></p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Skills Registered</p>
                <p className="text-sm font-bold text-slate-850">{totalSkills} Total <span className="text-indigo-600 font-mono text-[10px]">({verifiedSkills} verified)</span></p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Experiences Logged</p>
                <p className="text-sm font-bold text-slate-850">{internships.length} Record(s)</p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50/60 border border-indigo-100 px-2.5 py-1 rounded">
                {completion === 100 
                  ? 'Ready for University Verification' 
                  : 'Pending Milestone Actions'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Skill Management & Verification ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Skill Registry Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-sm text-slate-850 uppercase tracking-wider">Skill Registry</h3>
            <button
              onClick={() => {
                setSkillError('');
                setNewSkill('');
                setShowSkillModal(true);
              }}
              className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors flex items-center justify-center"
              title="Add Skill to Passport"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {student.skills && student.skills.length > 0 ? (
              student.skills.map((skill, index) => (
                <div key={index} className="flex justify-between items-center p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <span className="font-bold text-slate-700">{skill.name}</span>
                  {skill.status === 'verified' ? (
                    <span className="inline-flex items-center text-emerald-700 bg-emerald-50 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-100 uppercase">
                      Verified
                    </span>
                  ) : skill.status === 'rejected' ? (
                    <span className="inline-flex items-center text-red-700 bg-red-50 text-[9px] font-bold px-2 py-0.5 rounded border border-red-100 uppercase">
                      Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-slate-500 bg-slate-100 text-[9px] font-semibold px-2 py-0.5 rounded border border-slate-200 uppercase">
                      Pending
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-6 italic">No skills added to register.</p>
            )}
          </div>
        </div>

        {/* Certificate Ledger */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-sm text-slate-850 uppercase tracking-wider">Certificate Ledger</h3>
            <Link 
              to="/upload-certificate"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center space-x-1 uppercase tracking-wider"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Upload Credentials</span>
            </Link>
          </div>

          <div className="space-y-3">
            {certificates.length > 0 ? (
              certificates.map((cert) => (
                <div key={cert.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-slate-50 transition-colors gap-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-white border border-slate-200 p-2 rounded-lg text-slate-500 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{cert.title}</h4>
                      <p className="text-[10px] text-slate-550">Issuer: {cert.issuer} • Issued {cert.issueDate || 'N/A'}</p>
                      <a 
                        href={`/uploads/certificates/${cert.fileName}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center mt-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5 mr-1" /> View PDF Attachment
                      </a>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    {cert.status === 'verified' ? (
                      <span className="inline-flex items-center text-emerald-700 bg-emerald-50 text-[10px] font-bold px-2.5 py-1 rounded border border-emerald-100 uppercase">
                        <CheckCircle className="w-3 h-3 mr-1" /> Verified
                      </span>
                    ) : cert.status === 'rejected' ? (
                      <span className="inline-flex items-center text-red-700 bg-red-50 text-[10px] font-bold px-2.5 py-1 rounded border border-red-100 uppercase">
                        <XCircle className="w-3 h-3 mr-1" /> Rejected
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-slate-500 bg-slate-100 text-[10px] font-bold px-2.5 py-1 rounded border border-slate-200 uppercase">
                        <Clock className="w-3 h-3 mr-1 animate-pulse" /> Pending
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl space-y-3">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-400 font-medium">No certificates uploaded to ledger yet.</p>
                <Link to="/upload-certificate" className="inline-block text-xs font-bold text-indigo-600 hover:underline">Upload your first PDF</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Projects and Internships sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Projects section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-sm text-slate-850 uppercase tracking-wider flex items-center">
              <Code className="w-4 h-4 text-indigo-600 mr-2" /> Technical Projects
            </h3>
            <button 
              onClick={() => setShowProjForm(!showProjForm)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center cursor-pointer uppercase tracking-wider"
            >
              <Plus className="w-4 h-4 mr-0.5" /> Add Project
            </button>
          </div>

          {showProjForm && (
            <form onSubmit={handleAddProject} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <input
                type="text"
                placeholder="Project Title"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs"
              />
              <textarea
                placeholder="Brief project description"
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs min-h-[60px]"
              />
              <input
                type="url"
                placeholder="GitHub Link (optional)"
                value={pGit}
                onChange={(e) => setPGit(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs"
              />
              <div className="flex justify-end gap-2 text-xs">
                <button 
                  type="button" 
                  onClick={() => setShowProjForm(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg font-bold cursor-pointer hover:bg-slate-300"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold cursor-pointer hover:bg-indigo-700"
                >
                  Save Project
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {projects.length > 0 ? (
              projects.map((proj) => (
                <div key={proj.id} className="p-4 rounded-xl border border-slate-200 space-y-2 bg-slate-50/20">
                  <div className="flex justify-between items-start">
                    <h5 className="font-bold text-xs text-slate-900">{proj.title}</h5>
                    {proj.status === 'verified' ? (
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase">Verified</span>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-450 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 uppercase">Pending</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">{proj.description}</p>
                  {proj.githubLink && (
                    <a 
                      href={proj.githubLink} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center text-[10px] text-indigo-600 hover:underline font-bold"
                    >
                      <ExternalLink className="w-3.5 h-3.5 mr-1" /> View Source Repository
                    </a>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-6 italic">No projects listed.</p>
            )}
          </div>
        </div>

        {/* Internships section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-sm text-slate-850 uppercase tracking-wider flex items-center">
              <Briefcase className="w-4 h-4 text-indigo-600 mr-2" /> Experience Logs
            </h3>
            <button 
              onClick={() => setShowInternForm(!showInternForm)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center cursor-pointer uppercase tracking-wider"
            >
              <Plus className="w-4 h-4 mr-0.5" /> Add Log
            </button>
          </div>

          {showInternForm && (
            <form onSubmit={handleAddInternship} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <input
                type="text"
                placeholder="Role / Title"
                value={iTitle}
                onChange={(e) => setITitle(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs"
              />
              <input
                type="text"
                placeholder="Company Name"
                value={iCompany}
                onChange={(e) => setICompany(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs"
              />
              <input
                type="text"
                placeholder="Duration (E.g. 3 Months, Summer 2026)"
                value={iDuration}
                onChange={(e) => setIDuration(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs"
              />
              <textarea
                placeholder="Describe your role and responsibilities"
                value={iDesc}
                onChange={(e) => setIDesc(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs min-h-[60px]"
              />
              <div className="flex justify-end gap-2 text-xs">
                <button 
                  type="button" 
                  onClick={() => setShowInternForm(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg font-bold cursor-pointer hover:bg-slate-300"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold cursor-pointer hover:bg-indigo-700"
                >
                  Save Experience
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {internships.length > 0 ? (
              internships.map((intern) => (
                <div key={intern.id} className="p-4 rounded-xl border border-slate-200 space-y-2 bg-slate-50/20">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-bold text-xs text-slate-900">{intern.title}</h5>
                      <p className="text-[10px] text-slate-500 font-bold">{intern.company} • {intern.duration}</p>
                    </div>
                    {intern.status === 'verified' ? (
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase">Verified</span>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-450 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 uppercase">Pending</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">{intern.description}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-6 italic">No internship records listed.</p>
            )}
          </div>
        </div>

      </div>

      {/* Skill Modal Pop-up */}
      {showSkillModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider">Register New Skill</h3>
                <p className="text-[10px] text-slate-400 mt-0.5 font-semibold uppercase tracking-wide">Submit technical, soft, or system tools for college verification</p>
              </div>
              <button 
                onClick={() => {
                  setShowSkillModal(false);
                  setNewSkill('');
                  setSkillError('');
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Skill Name</label>
                <input
                  type="text"
                  placeholder="E.g. React.js, Python, Figma, Kubernetes"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs transition-all"
                  disabled={addingSkill}
                  required
                  autoFocus
                />
              </div>

              {skillError && (
                <p className="text-[10px] text-red-600 font-semibold font-mono bg-red-50 p-2 rounded-lg border border-red-100">
                  {skillError}
                </p>
              )}

              {/* Quick Suggest Tags */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recommended Skills</span>
                <div className="flex flex-wrap gap-1.5">
                  {['React.js', 'TypeScript', 'Node.js', 'Python', 'SQL', 'Git', 'UX/UI Design', 'Data Structures', 'Docker'].map((tag) => (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => setNewSkill(tag)}
                      className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-[10px] text-slate-650 border border-slate-200 rounded-lg font-semibold transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSkillModal(false);
                    setNewSkill('');
                    setSkillError('');
                  }}
                  className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingSkill}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-350 text-white rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {addingSkill ? 'Registering...' : 'Register Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
