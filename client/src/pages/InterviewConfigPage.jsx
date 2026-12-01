import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { resumeService } from '../services/resumeService';
import { interviewService } from '../services/interviewService';
import { Loader } from '../components/common/Loader';
import {
  Sparkles,
  PlayCircle,
  FileText,
  Clock,
  Layers,
  BarChart,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export const InterviewConfigPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(null);

  // Configuration state
  const [selectedResumeId, setSelectedResumeId] = useState(location.state?.selectedResumeId || '');
  const [interviewType, setInterviewType] = useState('Resume-Based Interview');
  const [customType, setCustomType] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [targetQuestionCount, setTargetQuestionCount] = useState(5);
  const [customQuestionCount, setCustomQuestionCount] = useState('');

  const interviewTypes = [
    { id: 'Resume-Based Interview', name: 'Resume-Based Interview', desc: 'Questions customized around your projects, stack, and experience' },
    { id: 'Technical Interview', name: 'Technical Interview', desc: 'Core CS algorithms, system trade-offs, and engineering patterns' },
    { id: 'Full Stack Developer', name: 'Full Stack Developer', desc: 'End-to-end architectures, frontend + backend integration' },
    { id: 'Frontend Developer', name: 'Frontend Developer', desc: 'React, DOM, state management, web performance, CSS' },
    { id: 'Backend Developer', name: 'Backend Developer', desc: 'APIs, concurrency, databases, indexing, server architecture' },
    { id: 'AI/ML Interview', name: 'AI/ML Interview', desc: 'Model architectures, evaluation metrics, pipelines, embeddings' },
    { id: 'Data Analyst', name: 'Data Analyst', desc: 'SQL queries, analytics pipelines, statistical reasoning' },
    { id: 'HR Interview', name: 'HR / Behavioral', desc: 'Communication, team leadership, conflict resolution, STAR method' },
    { id: 'Custom Interview', name: 'Custom Interview', desc: 'Specify custom domain or topic' },
  ];

  const difficulties = [
    { id: 'Beginner', name: 'Beginner', desc: 'Junior / Intern (Core fundamentals & syntax)' },
    { id: 'Intermediate', name: 'Intermediate', desc: 'Mid-Level (Design patterns, optimizations, best practices)' },
    { id: 'Advanced', name: 'Advanced', desc: 'Senior / Staff (Deep internals, scalability, trade-offs)' },
  ];

  const durations = [10, 15, 20, 30];
  const questionCounts = [5, 10, 15, 'Custom'];

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        setLoading(true);
        const res = await resumeService.getResumes();
        if (res.resumes) {
          setResumes(res.resumes);
          if (!selectedResumeId && res.resumes.length > 0) {
            setSelectedResumeId(res.resumes[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to load resumes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, []);

  const selectedResume = resumes.find(r => r._id === selectedResumeId);

  const handleStartInterview = async (e) => {
    e.preventDefault();
    setError(null);
    setStarting(true);

    try {
      const finalType = interviewType === 'Custom Interview' ? (customType.trim() || 'Custom Interview') : interviewType;
      const finalCount = targetQuestionCount === 'Custom' ? (Number(customQuestionCount) || 5) : targetQuestionCount;

      const payload = {
        resumeId: selectedResumeId || null,
        interviewType: finalType,
        difficulty,
        durationMinutes: Number(durationMinutes),
        targetQuestionCount: Number(finalCount),
      };

      const res = await interviewService.startInterview(payload);
      if (res.interview) {
        navigate(`/interview/${res.interview._id}`, {
          state: {
            interview: res.interview,
            welcomeMessage: res.welcomeMessage,
            currentQuestion: res.currentQuestion
          }
        });
      }
    } catch (err) {
      console.error('Failed to start interview:', err);
      setError(err.message || 'Could not launch interview. Please check your AI API key.');
      setStarting(false);
    }
  };

  if (loading) {
    return <Loader message="Configuring interview options..." />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
          <span>Configure AI Interview</span>
          <Sparkles className="w-5 h-5 text-indigo-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Select your interview type, difficulty level, and resume for hyper-personalized technical questioning.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleStartInterview} className="space-y-8">
        {/* Step 1: Resume Selection */}
        <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>1. Select Resume Context</span>
            </h2>
            <Link
              to="/resumes/upload"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              + Upload another PDF
            </Link>
          </div>

          {resumes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {resumes.map((r) => (
                <div
                  key={r._id}
                  onClick={() => setSelectedResumeId(r._id)}
                  className={`p-4 rounded-xl cursor-pointer border transition-all ${
                    selectedResumeId === r._id
                      ? 'bg-indigo-600/10 border-indigo-500 ring-1 ring-indigo-500 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold truncate max-w-[200px]">{r.originalName}</span>
                    {selectedResumeId === r._id && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Role: {r.aiAnalysis?.primaryRole || 'Software Engineer'} • {r.parsedData?.skills?.length || 0} skills detected
                  </p>
                </div>
              ))}

              <div
                onClick={() => setSelectedResumeId('')}
                className={`p-4 rounded-xl cursor-pointer border transition-all ${
                  selectedResumeId === ''
                    ? 'bg-indigo-600/10 border-indigo-500 ring-1 ring-indigo-500 text-white'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold">General Interview (No Resume)</span>
                  {selectedResumeId === '' && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                </div>
                <p className="text-[11px] text-slate-500">
                  Standard industry questions without project/resume probing.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center">
              <p className="text-xs text-slate-400 mb-2">No uploaded resumes detected.</p>
              <Link
                to="/resumes/upload"
                className="text-xs text-indigo-400 font-semibold hover:underline"
              >
                Upload a resume PDF for maximum personalization
              </Link>
            </div>
          )}

          {/* Resume Tech Stack Preview */}
          {selectedResume && (
            <div className="mt-3 p-3.5 rounded-xl bg-slate-900/40 border border-slate-800/80 text-xs">
              <span className="text-[11px] text-indigo-400 font-medium">Topics AI will probe from this resume:</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(selectedResume.aiAnalysis?.recommendedInterviewTopics || selectedResume.parsedData?.skills || ['React', 'Node.js', 'System Architecture']).slice(0, 8).map((t, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Interview Type */}
        <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-400" />
            <span>2. Choose Interview Type</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {interviewTypes.map((type) => (
              <div
                key={type.id}
                onClick={() => setInterviewType(type.id)}
                className={`p-3.5 rounded-xl cursor-pointer border transition-all ${
                  interviewType === type.id
                    ? 'bg-indigo-600/10 border-indigo-500 ring-1 ring-indigo-500 text-white'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold">{type.name}</span>
                  {interviewType === type.id && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{type.desc}</p>
              </div>
            ))}
          </div>

          {interviewType === 'Custom Interview' && (
            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">Custom Interview Domain or Topic</label>
              <input
                type="text"
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                placeholder="e.g., Rust High Frequency Trading Systems"
                className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </div>

        {/* Step 3: Difficulty & Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Difficulty */}
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <BarChart className="w-4 h-4 text-cyan-400" />
              <span>3. Target Difficulty</span>
            </h2>

            <div className="space-y-2.5">
              {difficulties.map((d) => (
                <div
                  key={d.id}
                  onClick={() => setDifficulty(d.id)}
                  className={`p-3.5 rounded-xl cursor-pointer border transition-all ${
                    difficulty === d.id
                      ? 'bg-indigo-600/10 border-indigo-500 ring-1 ring-indigo-500 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold">{d.name}</span>
                    {difficulty === d.id && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                  </div>
                  <p className="text-[11px] text-slate-400">{d.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Duration & Questions */}
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-5">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>4. Duration & Questions</span>
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Estimated Session Duration</label>
              <div className="grid grid-cols-4 gap-2">
                {durations.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDurationMinutes(mins)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition ${
                      durationMinutes === mins
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {mins} mins
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Number of Questions</label>
              <div className="grid grid-cols-4 gap-2">
                {questionCounts.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setTargetQuestionCount(count)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition ${
                      targetQuestionCount === count
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {count} {typeof count === 'number' ? 'Questions' : ''}
                  </button>
                ))}
              </div>

              {targetQuestionCount === 'Custom' && (
                <div className="mt-3">
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={customQuestionCount}
                    onChange={(e) => setCustomQuestionCount(e.target.value)}
                    placeholder="Enter question count (e.g. 7)"
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2 text-center">
          <button
            type="submit"
            disabled={starting}
            className="w-full sm:w-auto min-w-[280px] inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-600/30 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            {starting ? (
              <span>Preparing AI Interviewer & Analyzing Context...</span>
            ) : (
              <>
                <PlayCircle className="w-5 h-5" />
                <span>Launch Live AI Interview</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
