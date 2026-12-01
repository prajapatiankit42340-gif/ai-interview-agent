import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resumeService } from '../services/resumeService';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Code,
  Briefcase,
  GraduationCap,
  Award,
  Layers
} from 'lucide-react';

export const ResumeUploadPage = () => {
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [uploadedResume, setUploadedResume] = useState(null);

  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setError(null);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.pdf') && selectedFile.type !== 'application/pdf') {
      setError('Please upload a valid PDF document (.pdf).');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('PDF file size exceeds 10MB limit.');
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setError(null);
    setUploading(true);
    setUploadProgress(0);

    try {
      setAnalyzing(true);
      const res = await resumeService.uploadResume(file, (progress) => {
        setUploadProgress(progress);
      });

      if (res.resume) {
        setUploadedResume(res.resume);
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err.message || 'Failed to upload and analyze resume.');
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
          <span>Upload & Analyze Resume</span>
          <Sparkles className="w-5 h-5 text-indigo-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload your PDF resume to extract projects, tech stacks, and generate personalized interview questions.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Box */}
      {!uploadedResume && (
        <div className="p-8 rounded-2xl bg-[#111827] border-2 border-dashed border-slate-800 hover:border-indigo-500/50 transition">
          <form onSubmit={handleUpload} className="flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/10">
              <Upload className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-semibold text-white mb-1">
              Select or Drop your Resume PDF
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mb-6">
              Only PDF format is supported (Max size: 10MB). Text-searchable PDFs produce the best AI question quality.
            </p>

            <input
              type="file"
              id="resume-file-input"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            <label
              htmlFor="resume-file-input"
              className="cursor-pointer px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
            >
              Browse PDF File
            </label>

            {file && (
              <div className="mt-4 p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center space-x-3 text-xs text-slate-300">
                <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span className="font-medium truncate max-w-xs">{file.name}</span>
                <span className="text-slate-500 font-mono">({Math.round(file.size / 1024)} KB)</span>
              </div>
            )}

            {/* Progress bar */}
            {uploading && (
              <div className="w-full max-w-md mt-6 space-y-2">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{uploadProgress < 100 ? 'Uploading PDF...' : 'AI Analyzing Experience & Projects...'}</span>
                  <span className="font-mono">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {file && !uploading && (
              <button
                type="submit"
                className="mt-6 inline-flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/25 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Upload & Run AI Analysis</span>
              </button>
            )}
          </form>
        </div>
      )}

      {/* Structured Extracted Result */}
      {uploadedResume && (
        <div className="space-y-6">
          {/* Success Banner & Start Interview CTA */}
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-white">Resume Analyzed Successfully</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  AI extracted skills, projects, and mapped recommended interview topics.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/interview/new', { state: { selectedResumeId: uploadedResume._id } })}
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition"
            >
              <span>Launch Mock Interview</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* AI Intelligence Insights Card */}
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Resume Analysis Summary</span>
            </h2>

            <p className="text-xs text-slate-300 leading-relaxed">
              {uploadedResume.aiAnalysis?.overallSummary || 'Resume processed successfully.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Candidate Role</span>
                <p className="text-sm font-bold text-white mt-1">
                  {uploadedResume.aiAnalysis?.primaryRole || 'Software Engineer'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Experience Level</span>
                <p className="text-sm font-bold text-white mt-1">
                  {uploadedResume.aiAnalysis?.experienceLevel || 'Intermediate'}
                </p>
              </div>
            </div>

            {uploadedResume.aiAnalysis?.recommendedInterviewTopics?.length > 0 && (
              <div className="pt-2">
                <span className="text-xs font-medium text-slate-300">Recommended Topics to be Tested:</span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {uploadedResume.aiAnalysis.recommendedInterviewTopics.map((topic, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Extracted Details Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Skills & Technologies */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-indigo-400" />
                <span>Extracted Skills & Tech Stack</span>
              </h3>

              <div className="space-y-3">
                {uploadedResume.parsedData?.programmingLanguages?.length > 0 && (
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium">Languages:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {uploadedResume.parsedData.programmingLanguages.map((lang, idx) => (
                        <span key={idx} className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {uploadedResume.parsedData?.frameworks?.length > 0 && (
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium">Frameworks & Libraries:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {uploadedResume.parsedData.frameworks.map((fw, idx) => (
                        <span key={idx} className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                          {fw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {uploadedResume.parsedData?.technologies?.length > 0 && (
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium">Databases & Tools:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {uploadedResume.parsedData.technologies.map((tech, idx) => (
                        <span key={idx} className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Extracted Projects */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Extracted Projects</span>
              </h3>

              {uploadedResume.parsedData?.projects?.length > 0 ? (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {uploadedResume.parsedData.projects.map((proj, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                      <div className="font-semibold text-white">{proj.title || `Project #${idx + 1}`}</div>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">{proj.description}</p>
                      {proj.technologies?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {proj.technologies.map((t, tIdx) => (
                            <span key={tIdx} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No explicit projects section found in resume text.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
