import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { Loader } from '../components/common/Loader';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  FileText,
  Printer,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  PlayCircle
} from 'lucide-react';

export const InterviewReportPage = () => {
  const { interviewId } = useParams();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeDay, setActiveDay] = useState(1);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const res = await reportService.getReport(interviewId);
        if (res.report) {
          setReportData(res);
          // Trigger confetti if high score
          if (res.report.overallScore >= 75) {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch interview report.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [interviewId]);

  if (loading) {
    return <Loader message="Generating comprehensive AI diagnostic report..." fullScreen />;
  }

  if (error || !reportData?.report) {
    return (
      <div className="p-8 max-w-3xl mx-auto text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Report Not Found</h2>
        <p className="text-sm text-slate-400">{error || 'Unable to locate report for this interview session.'}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const { report, interview } = reportData;
  const breakdown = report.scoreBreakdown || {};

  const getVerdictStyle = (verdict) => {
    switch (verdict) {
      case 'Excellent':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'Strong':
        return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
      case 'Good':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
      case 'Average':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      default:
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8 print:p-0 print:bg-white print:text-black">
      {/* Header & Print actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800 print:hidden">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Official Hiring Committee Evaluation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Interview Performance Report
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Session conducted on {new Date(report.createdAt).toLocaleDateString()} • {interview?.interviewType} ({interview?.difficulty})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition"
          >
            <Printer className="w-4 h-4 text-indigo-400" />
            <span>Print Report</span>
          </button>

          <Link
            to="/interview/new"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Start Another Session</span>
          </Link>
        </div>
      </div>

      {/* Hero Score & Verdict Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-[#111827] via-slate-900 to-[#111827] border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Circular Score */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="relative w-36 h-36 rounded-full flex items-center justify-center bg-slate-950 border-4 border-indigo-500/30 shadow-inner">
              <div className="text-center">
                <span className="text-4xl font-extrabold text-white tracking-tight">
                  {report.overallScore}
                </span>
                <span className="text-xs text-slate-400 block font-mono">/ 100</span>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-400 mt-3">Aggregate Evaluation Score</span>
          </div>

          {/* Verdict and Summary */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getVerdictStyle(report.performanceVerdict)}`}>
                Verdict: {report.performanceVerdict}
              </span>
              <span className="text-xs text-slate-400">
                Completion: {breakdown.interviewCompletion || 100}%
              </span>
            </div>

            <h2 className="text-xl font-bold text-white">
              {report.overallScore >= 80
                ? 'Strong Technical Readiness & Command'
                : report.overallScore >= 65
                ? 'Good Foundations with Specific Optimization Gaps'
                : 'Foundational Rehearsal & Conceptual Review Recommended'}
            </h2>

            <p className="text-xs text-slate-300 leading-relaxed">
              Based on your answers, our AI interviewer has broken down your performance into key competencies, identified missing concepts, and synthesized a custom 7-day preparation roadmap.
            </p>
          </div>
        </div>
      </div>

      {/* Granular Competencies Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Technical Score', value: breakdown.technicalScore ?? report.overallScore },
          { label: 'Communication', value: breakdown.communicationScore ?? report.overallScore },
          { label: 'Problem Solving', value: breakdown.problemSolvingScore ?? report.overallScore },
          { label: 'Resume Defense', value: breakdown.resumeKnowledgeScore ?? report.overallScore },
          { label: 'Project Architecture', value: breakdown.projectExplanationScore ?? report.overallScore },
          { label: 'Answer Quality', value: breakdown.answerQualityScore ?? report.overallScore },
        ].map((stat, i) => (
          <div key={i} className="p-4 rounded-2xl bg-[#111827] border border-slate-800 text-center">
            <div className="text-xl font-bold text-white mb-0.5">{stat.value}%</div>
            <div className="text-[11px] text-slate-400 leading-tight">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Strengths & Weaknesses 2-Column */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>Demonstrated Strengths</span>
          </h3>

          <ul className="space-y-2.5">
            {(report.strengths || []).map((s, idx) => (
              <li key={idx} className="flex items-start space-x-2 text-xs text-slate-300 leading-relaxed">
                <span className="text-emerald-400 font-bold mt-0.5">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>Target Areas for Improvement</span>
          </h3>

          <ul className="space-y-2.5">
            {(report.weaknesses || []).map((w, idx) => (
              <li key={idx} className="flex items-start space-x-2 text-xs text-slate-300 leading-relaxed">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Detailed Per-Question Breakdown */}
      <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-6">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <span>Detailed Question-by-Question Analysis</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Review exactly what you said, missing concepts, Staff-level ideal answers, and targeted tips.
          </p>
        </div>

        <div className="space-y-5">
          {(report.detailedAnswerAnalysis || []).map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4"
            >
              {/* Question Header & Score */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="font-semibold text-sm text-white">
                  <span className="text-indigo-400 mr-1.5 font-mono">Q{item.questionNumber}:</span>
                  {item.question}
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    Score: {item.score}/10
                  </span>
                </div>
              </div>

              {/* Candidate's Answer */}
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Your Answer:
                </span>
                <p className="text-xs text-slate-300 mt-1 bg-slate-950 p-3 rounded-xl border border-slate-800/80 leading-relaxed italic">
                  "{item.userAnswer || '[Skipped Question]'}"
                </p>
              </div>

              {/* Diagnostic Evaluation */}
              <div className="text-xs text-slate-300 leading-relaxed">
                <span className="font-semibold text-indigo-300">Interviewer Evaluation: </span>
                {item.evaluation}
              </div>

              {/* Missing Concepts & Mistakes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {item.missingConcepts?.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                    <span className="text-amber-400 font-semibold block mb-1">Missing Concepts:</span>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                      {item.missingConcepts.map((mc, mci) => (
                        <li key={mci}>{mc}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.incorrectInformation?.length > 0 && (
                  <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20">
                    <span className="text-rose-400 font-semibold block mb-1">Inaccuracies / Anti-patterns:</span>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                      {item.incorrectInformation.map((inc, inci) => (
                        <li key={inci}>{inc}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Staff Ideal Answer */}
              {item.idealAnswer && (
                <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-900/40 text-xs">
                  <span className="text-indigo-400 font-semibold block mb-1">Staff-Level Ideal Answer:</span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    {item.idealAnswer}
                  </p>
                </div>
              )}

              {/* Improvement Tip */}
              {item.improvementTip && (
                <div className="text-xs text-slate-400 flex items-center space-x-1.5">
                  <span className="text-emerald-400 font-medium">Pro-Tip:</span>
                  <span>{item.improvementTip}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Personalized Feedback Pillars */}
      {report.personalizedFeedback && (
        <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <span>Personalized Coaching Directives</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="font-semibold text-white">How to Answer More Clearly:</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                {report.personalizedFeedback.howToAnswerMoreClearly}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="font-semibold text-white">Improving Technical Explanations:</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                {report.personalizedFeedback.howToImproveTechnicalExplanations}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="font-semibold text-white">Resume Project Defense:</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                {report.personalizedFeedback.howToImproveProjectExplanation}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="font-semibold text-white">Interview Confidence & Poise:</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                {report.personalizedFeedback.howToImproveConfidence}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Personalized 7-Day Preparation Roadmap */}
      {report.preparationRoadmap?.length > 0 && (
        <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <span>Personalized 7-Day Preparation Roadmap</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Targeting the specific weaknesses uncovered during your interview.
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono">
              Custom Tailored Plan
            </span>
          </div>

          {/* Day Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {report.preparationRoadmap.map((dayPlan) => (
              <button
                key={dayPlan.day}
                type="button"
                onClick={() => setActiveDay(dayPlan.day)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  activeDay === dayPlan.day
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Day {dayPlan.day}
              </button>
            ))}
          </div>

          {/* Active Day Card */}
          {(() => {
            const currentPlan = report.preparationRoadmap.find(d => d.day === activeDay) || report.preparationRoadmap[0];
            return (
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5 animate-in fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
                      Day {currentPlan.day} Drill
                    </span>
                    <h4 className="text-lg font-bold text-white mt-0.5">{currentPlan.topic}</h4>
                  </div>
                  <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-mono">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Est: {currentPlan.estimatedTime || '1.5-2 hours'}</span>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-300">Core Learning Objective:</span>
                    <p className="text-slate-400 mt-0.5 leading-relaxed">{currentPlan.learningObjective}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-300">Recommended Hands-on Practice:</span>
                    <p className="text-slate-400 mt-0.5 leading-relaxed">{currentPlan.recommendedPractice}</p>
                  </div>

                  {currentPlan.questionsToPractice?.length > 0 && (
                    <div className="pt-2">
                      <span className="font-semibold text-slate-300 block mb-2">Practice Questions to Solve:</span>
                      <div className="space-y-1.5">
                        {currentPlan.questionsToPractice.map((q, qi) => (
                          <div key={qi} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-[11px] text-slate-300 flex items-start space-x-2">
                            <span className="text-cyan-400 font-bold font-mono">{qi + 1}.</span>
                            <span>{q}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
