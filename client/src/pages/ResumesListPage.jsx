import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resumeService } from '../services/resumeService';
import { Loader } from '../components/common/Loader';
import {
  FileText,
  Upload,
  PlayCircle,
  Trash2,
  RefreshCw,
  Sparkles,
  Calendar,
  AlertCircle,
  Briefcase
} from 'lucide-react';

export const ResumesListPage = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const navigate = useNavigate();

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const res = await resumeService.getResumes();
      if (res.resumes) {
        setResumes(res.resumes);
      }
    } catch (err) {
      setError(err.message || 'Failed to load resumes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;

    try {
      setActionLoading(id);
      await resumeService.deleteResume(id);
      setResumes(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReanalyze = async (id) => {
    try {
      setActionLoading(id);
      await resumeService.reanalyzeResume(id);
      await fetchResumes();
    } catch (err) {
      alert(`Re-analysis failed: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <Loader message="Fetching your resumes..." />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>My Resumes</span>
            <FileText className="w-5 h-5 text-indigo-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your uploaded PDF resumes and configure personalized interview questions.
          </p>
        </div>

        <Link
          to="/resumes/upload"
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition"
        >
          <Upload className="w-4 h-4" />
          <span>Upload New Resume</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {resumes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {resumes.map((resume) => (
            <div
              key={resume._id}
              className="p-6 rounded-2xl bg-[#111827] border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-xs">
                        {resume.originalName}
                      </h3>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>Uploaded {new Date(resume.uploadTimestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {resume.status}
                  </span>
                </div>

                {/* Summary / Role */}
                <div className="mt-4 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
                  <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="font-medium text-slate-300">
                      {resume.aiAnalysis?.primaryRole || 'Software Engineer'}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400">{resume.aiAnalysis?.experienceLevel || 'Intermediate'}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {resume.aiAnalysis?.overallSummary || 'Resume parsed and ready for mock interviews.'}
                  </p>
                </div>

                {/* Extracted Skills */}
                <div className="mt-3">
                  <div className="flex flex-wrap gap-1.5 max-h-20 overflow-hidden">
                    {(resume.parsedData?.skills || ['JavaScript', 'React', 'Node.js']).slice(0, 7).map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60"
                      >
                        {skill}
                      </span>
                    ))}
                    {(resume.parsedData?.skills?.length || 0) > 7 && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800/60 text-slate-500">
                        +{(resume.parsedData?.skills?.length || 0) - 7} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/interview/new', { state: { selectedResumeId: resume._id } })}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>Start Interview</span>
                </button>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => handleReanalyze(resume._id)}
                    disabled={actionLoading === resume._id}
                    title="Re-run AI Analysis"
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${actionLoading === resume._id ? 'animate-spin text-indigo-400' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(resume._id)}
                    disabled={actionLoading === resume._id}
                    title="Delete Resume"
                    className="p-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-2xl bg-[#111827]/40">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No resumes uploaded yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            Upload your PDF resume to let our AI build customized interview questions tailored to your background.
          </p>
          <Link
            to="/resumes/upload"
            className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Your Resume</span>
          </Link>
        </div>
      )}
    </div>
  );
};
