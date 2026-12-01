import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { interviewService } from '../services/interviewService';
import { VoiceInterview } from '../components/interview/VoiceInterview';
import { Loader } from '../components/common/Loader';
import {
  Bot,
  Send,
  SkipForward,
  LogOut,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  History,
  Award,
  ChevronDown,
  ChevronUp,
  BrainCircuit
} from 'lucide-react';

export const InterviewRoomPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [interview, setInterview] = useState(location.state?.interview || null);
  const [currentQuestion, setCurrentQuestion] = useState(location.state?.currentQuestion || null);
  const [welcomeMessage, setWelcomeMessage] = useState(location.state?.welcomeMessage || '');
  const [userAnswer, setUserAnswer] = useState('');
  const [loading, setLoading] = useState(!interview);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [secondsRemaining, setSecondsRemaining] = useState(15 * 60);
  const [showHistory, setShowHistory] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState(null);

  const answerInputRef = useRef(null);

  // Load interview details if not already loaded from state
  useEffect(() => {
    const fetchInterview = async () => {
      try {
        setLoading(true);
        const res = await interviewService.getInterviewById(id);
        if (res.interview) {
          setInterview(res.interview);

          // Find current unanswered question or latest
          const unanswered = res.interview.questions.find(q => !q.userAnswer && !q.isSkipped);
          if (unanswered) {
            setCurrentQuestion(unanswered);
          } else if (res.interview.questions.length > 0) {
            setCurrentQuestion(res.interview.questions[res.interview.questions.length - 1]);
          }

          if (res.interview.status === 'completed') {
            navigate(`/reports/${res.interview._id}`, { replace: true });
            return;
          }

          setSecondsRemaining((res.interview.durationMinutes || 15) * 60);
        }
      } catch (err) {
        setError(err.message || 'Failed to initialize interview.');
      } finally {
        setLoading(false);
      }
    };

    if (!interview) {
      fetchInterview();
    } else {
      setSecondsRemaining((interview.durationMinutes || 15) * 60);
      if (!currentQuestion && interview.questions?.length > 0) {
        setCurrentQuestion(interview.questions[interview.questions.length - 1]);
      }
    }
  }, [id, interview, navigate, currentQuestion]);

  // Timer countdown
  useEffect(() => {
    if (!interview || interview.status === 'completed') return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleEndInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [interview]);

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSpeechInput = useCallback((transcript) => {
    setUserAnswer(transcript);
  }, []);

  const handleSubmitAnswer = async (isSkipped = false) => {
    if (!currentQuestion) return;
    if (!isSkipped && (!userAnswer || userAnswer.trim() === '')) {
      setError('Please provide your answer or choose to skip the question.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        questionNumber: currentQuestion.questionNumber,
        userAnswer: isSkipped ? '' : userAnswer.trim(),
        isSkipped
      };

      const res = await interviewService.submitAnswer(id, payload);

      if (res.evaluation) {
        setLastEvaluation(res.evaluation);
      }

      if (res.interview) {
        setInterview(res.interview);
      }

      setUserAnswer('');

      if (res.isCompleted || res.reportId) {
        // Completed - redirect to final report
        navigate(`/reports/${id}`, { replace: true });
        return;
      }

      // Fetch next question
      const nextRes = await interviewService.getNextQuestion(id);
      if (nextRes.isCompleted || nextRes.reportId) {
        navigate(`/reports/${id}`, { replace: true });
      } else if (nextRes.question) {
        setCurrentQuestion(nextRes.question);
        if (nextRes.interview) setInterview(nextRes.interview);
      }
    } catch (err) {
      console.error('Answer submission failed:', err);
      setError(err.message || 'Failed to submit answer.');
    } finally {
      setSubmitting(false);
      if (answerInputRef.current) {
        answerInputRef.current.focus();
      }
    }
  };

  const handleEndInterview = async () => {
    if (!window.confirm('Are you sure you want to conclude the interview now and generate your evaluation report?')) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await interviewService.endInterview(id);
      navigate(`/reports/${id}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to end interview.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader message="Connecting to AI Interview Room..." fullScreen />;
  }

  const answeredQuestions = interview?.questions?.filter(q => q.userAnswer || q.isSkipped) || [];
  const currentQNum = currentQuestion?.questionNumber || 1;
  const targetQCount = interview?.targetQuestionCount || 5;
  const progressPercent = Math.min(100, Math.round(((currentQNum - 1) / targetQCount) * 100));

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto flex flex-col space-y-6">
      {/* Top Bar: Progress, Timer, End Interview */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#111827] border border-slate-800">
        {/* Left: Progress info */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
            Q{currentQNum}
          </div>
          <div>
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <span>Question {currentQNum} of {targetQCount}</span>
              <span className="text-slate-600">•</span>
              <span className="text-indigo-400 font-normal">{interview?.interviewType}</span>
            </div>
            <div className="w-36 h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Timer */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
          <Clock className={`w-3.5 h-3.5 ${secondsRemaining < 180 ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
          <span className={secondsRemaining < 180 ? 'text-rose-400 font-bold' : 'text-slate-300'}>
            {formatTimer(secondsRemaining)}
          </span>
        </div>

        {/* Right: End Interview */}
        <div className="flex items-center space-x-2">
          {answeredQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
            >
              <History className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Answers</span>
              <span>({answeredQuestions.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleEndInterview}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-500/20 border border-rose-500/30 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Finish Interview</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Interview Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Left 2 Cols: Interviewer + Question + Input */}
        <div className="lg:col-span-2 space-y-5 flex flex-col justify-between">
          {/* Interviewer Message Card */}
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 shadow-xl space-y-4 relative overflow-hidden">
            {/* Top avatar and badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Bot className="w-6 h-6" />
                  </div>
                  {/* Status Indicator */}
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-slate-900" />
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>Alex</span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Senior AI Staff Interviewer
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Adaptive Questioning • {interview?.difficulty} Level
                  </p>
                </div>
              </div>

              {/* Related Topic Pill */}
              {currentQuestion?.relatedTopic && (
                <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 font-medium">
                  {currentQuestion.relatedTopic}
                </span>
              )}
            </div>

            {/* Welcome message if Q1 */}
            {welcomeMessage && currentQNum === 1 && (
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 leading-relaxed italic">
                "{welcomeMessage}"
              </div>
            )}

            {/* Current Question Body */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                Current Question:
              </span>
              <p className="text-base sm:text-lg font-medium text-white leading-relaxed mt-1">
                {currentQuestion?.questionText || 'Preparing next question...'}
              </p>
            </div>

            {/* Voice Controls bar */}
            <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
              <VoiceInterview
                onSpeechInput={handleSpeechInput}
                currentQuestionText={currentQuestion?.questionText}
                isAiResponding={submitting}
              />
              <span className="text-[10px] text-slate-500 hidden sm:inline">
                Supports voice speech & text input
              </span>
            </div>
          </div>

          {/* Answer Input Workspace */}
          <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="answer-input" className="font-semibold text-slate-300">
                Your Answer:
              </label>
              <span className="text-slate-500 text-[11px]">
                {userAnswer.length} characters • Speak or type below
              </span>
            </div>

            <textarea
              id="answer-input"
              ref={answerInputRef}
              rows={6}
              disabled={submitting}
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Explain your approach, system architecture, trade-offs, and implementation details here..."
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none font-sans leading-relaxed"
            />

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleSubmitAnswer(true)}
                disabled={submitting}
                className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition disabled:opacity-50"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Skip Question</span>
              </button>

              <button
                type="button"
                onClick={() => handleSubmitAnswer(false)}
                disabled={submitting || (!userAnswer.trim() && !submitting)}
                className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/25 transition disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <BrainCircuit className="w-4 h-4 animate-spin" />
                    <span>AI Analyzing Answer...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Answer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Instant Feedback & Previous Answer History */}
        <div className="space-y-4">
          {/* Last Answer Instant Evaluation Snippet */}
          {lastEvaluation && (
            <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>Last Answer Score</span>
                </span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {lastEvaluation.overallScore}/10
                </span>
              </div>

              {lastEvaluation.feedback && (
                <p className="text-[11px] text-slate-300 leading-relaxed italic">
                  "{lastEvaluation.feedback}"
                </p>
              )}

              {lastEvaluation.correctConcepts?.length > 0 && (
                <div className="text-[11px]">
                  <span className="text-emerald-400 font-medium">Demonstrated:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {lastEvaluation.correctConcepts.slice(0, 3).map((c, i) => (
                      <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {lastEvaluation.improvementTips?.length > 0 && (
                <div className="text-[11px] p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400">
                  <span className="text-amber-400 font-medium">Quick Tip: </span>
                  {lastEvaluation.improvementTips[0]}
                </div>
              )}
            </div>
          )}

          {/* Session Overview Box */}
          <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
              Session Guidelines
            </h4>
            <ul className="text-xs text-slate-400 space-y-2 leading-relaxed">
              <li className="flex items-start space-x-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>Explain the internal mechanisms and trade-offs of your choices.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>Refer to your resume projects when applicable to show real experience.</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>The interviewer will ask dynamic follow-ups based on what you share.</span>
              </li>
            </ul>
          </div>

          {/* History Collapsible */}
          {answeredQuestions.length > 0 && (
            <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800 space-y-3">
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setShowHistory(!showHistory)}
              >
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Answered Questions ({answeredQuestions.length})</span>
                </span>
                {showHistory ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </div>

              {showHistory && (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1 pt-2">
                  {answeredQuestions.map((q) => (
                    <div key={q.questionNumber} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-indigo-300">Q{q.questionNumber}: {q.relatedTopic}</span>
                        <span className="font-mono text-[10px] text-emerald-400">
                          {q.isSkipped ? 'Skipped' : `${q.evaluation?.overallScore ?? '—'}/10`}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] line-clamp-2">{q.questionText}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
