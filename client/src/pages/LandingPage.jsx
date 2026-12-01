import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Sparkles,
  FileText,
  BrainCircuit,
  Award,
  ArrowRight,
  CheckCircle2,
  Mic,
  TrendingUp,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B0F19]">
      {/* Background radial gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-indigo-600/20 via-violet-600/10 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-cyan-500/10 blur-3xl pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-20 pb-20 sm:pt-28 sm:pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-8 animate-fade-in">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Autonomous AI Interview Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] mb-6">
            Master Technical Interviews <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              Tailored to Your Real Resume
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-400 leading-relaxed mb-10">
            Upload your PDF resume. Our AI interviewer examines your projects, technologies, and experience to conduct dynamic, voice-enabled mock interviews with instant diagnostic scoring.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-600/25 transition-all hover:scale-[1.02]"
            >
              <span>{isAuthenticated ? 'Go to Dashboard' : 'Start Free AI Interview'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to={isAuthenticated ? '/resumes/upload' : '/login'}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition"
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>{isAuthenticated ? 'Upload Resume PDF' : 'Sign In'}</span>
            </Link>
          </div>

          {/* Social Proof Stats */}
          <div className="mt-16 pt-10 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
              <div className="text-2xl font-bold text-white mb-1">100%</div>
              <div className="text-xs text-slate-400">Personalized to Your PDF Resume</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
              <div className="text-2xl font-bold text-white mb-1">&lt; 3s</div>
              <div className="text-xs text-slate-400">Instant AI Adaptive Questioning</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
              <div className="text-2xl font-bold text-white mb-1">7-Day</div>
              <div className="text-xs text-slate-400">Personalized Weakness Roadmaps</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
              <div className="text-2xl font-bold text-white mb-1">Voice + Text</div>
              <div className="text-xs text-slate-400">Full Real-Time Speech Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="py-16 bg-slate-950/60 border-y border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-xs uppercase font-semibold text-indigo-400 tracking-wider mb-2">How It Works</h2>
            <p className="text-2xl sm:text-3xl font-bold text-white">An End-to-End Interview Readiness Engine</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 hover:border-slate-700 transition">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-5">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">1. Deep Resume Parsing</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Upload your PDF. The AI extracts skills, tech stacks (React, Node, Mongo, Python, etc.), GitHub projects, and past internships without hallucinating facts.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 hover:border-slate-700 transition">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mb-5">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">2. Live Adaptive Interview</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Engage in a live interactive interview. The AI asks one targeted question at a time, listens to your answer, and follows up dynamically based on your depth.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 hover:border-slate-700 transition">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-5">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">3. Diagnostic Report & Plan</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Receive instant granular scoring (0-100), strengths, deficiencies, Staff-level ideal answers, and an actionable 7-day personalized prep roadmap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-800 text-center text-xs text-slate-500">
        <p>© 2026 AI Resume Interview Agent. Powered by Google Gemini AI & MongoDB.</p>
      </footer>
    </div>
  );
};
