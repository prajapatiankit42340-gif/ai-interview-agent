import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { Loader } from '../components/common/Loader';
import {
  PlayCircle,
  Upload,
  TrendingUp,
  Award,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowRight,
  AlertCircle,
  FileText,
  BarChart2,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getStats();
        if (res.stats) {
          setStats(res.stats);
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
        setError(err.message || 'Could not load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <Loader message="Loading your interview metrics..." />;
  }

  const getVerdictBadge = (verdict) => {
    switch (verdict) {
      case 'Excellent':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Strong':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'Good':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'Average':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            Welcome back, <span className="text-indigo-400">{user?.name || 'Engineer'}</span>
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track your mock technical interview scores, personalized roadmaps, and resume alignment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/resumes/upload"
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            <Upload className="w-4 h-4 text-indigo-400" />
            <span>Upload Resume</span>
          </Link>

          <Link
            to="/interview/new"
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition hover:scale-[1.02]"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Start AI Interview</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Interviews */}
        <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800/80 hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Interviews</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <PlayCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">{stats?.totalInterviews ?? 0}</div>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            <span>{stats?.completedInterviews ?? 0} sessions completed</span>
          </p>
        </div>

        {/* Average Score */}
        <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800/80 hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Average Score</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">
            {stats?.averageScore ? `${stats.averageScore}/100` : 'N/A'}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Latest: {stats?.latestScore ? `${stats.latestScore}/100` : 'None yet'}
          </p>
        </div>

        {/* Strongest Area */}
        <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800/80 hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Top Competency</span>
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-sm font-bold text-white truncate" title={stats?.strongestSkill}>
            {stats?.strongestSkill || 'Software Fundamentals'}
          </div>
          <p className="text-[11px] text-emerald-400 mt-1">Highest scored responses</p>
        </div>

        {/* Area to Improve */}
        <div className="p-5 rounded-2xl bg-[#111827] border border-slate-800/80 hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Focus Area</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-sm font-bold text-white truncate" title={stats?.weakestSkill}>
            {stats?.weakestSkill || 'System Design Trade-offs'}
          </div>
          <p className="text-[11px] text-amber-400 mt-1">Target for roadmap drills</p>
        </div>
      </div>

      {/* Main Charts & Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Progression Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#111827] border border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Score Progression</h2>
              <p className="text-xs text-slate-400">Live evaluation scores across your recent sessions</p>
            </div>
            <Link
              to="/analytics"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <span>Full Analytics</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            {stats?.scoreTrend && stats.scoreTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.scoreTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#F8FAFC',
                      fontSize: '12px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#818CF8"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#scoreGrad)"
                    name="Score"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-800 rounded-xl">
                <BarChart2 className="w-8 h-8 text-slate-600 mb-2" />
                <p className="text-sm font-medium text-slate-400">No interview sessions recorded yet</p>
                <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
                  Complete your first mock interview to see your performance progression chart.
                </p>
                <Link
                  to="/interview/new"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                >
                  Start Your First Session
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Resume Quick Status Card */}
        <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white">Active Resume</h2>
              <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                {stats?.totalResumes ?? 0} on file
              </span>
            </div>

            {stats?.latestResume ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {stats.latestResume.originalName}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Role: {stats.latestResume.aiAnalysis?.primaryRole || 'Software Engineer'}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-300 mb-2">Detected Key Technologies:</p>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                    {(stats.latestResume.parsedData?.skills || ['React', 'Node.js', 'MongoDB', 'JavaScript']).slice(0, 8).map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-xs text-slate-400 mb-4">No resume uploaded yet.</p>
                <Link
                  to="/resumes/upload"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload PDF Resume</span>
                </Link>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <Link
              to="/resumes"
              className="text-xs text-slate-400 hover:text-white flex items-center justify-between"
            >
              <span>Manage all resumes</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Interviews Table */}
      <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Interview Sessions</h2>
            <p className="text-xs text-slate-400">Review your past performance reports and personalized feedback</p>
          </div>
          <Link
            to="/interviews"
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats?.recentInterviews && stats.recentInterviews.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">Session Type</th>
                  <th className="px-4 py-3 font-medium">Difficulty</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Status / Verdict</th>
                  <th className="px-4 py-3 font-medium text-right">Score</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {stats.recentInterviews.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-white">{item.interviewType}</div>
                      <div className="text-[11px] text-slate-500">{item.resumeName}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                        {item.difficulty}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-400">
                      {new Date(item.startedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getVerdictBadge(item.verdict)}`}>
                        {item.verdict}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-white">
                      {item.score > 0 ? `${item.score}%` : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {item.status === 'completed' ? (
                        <Link
                          to={`/reports/${item.id}`}
                          className="inline-flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 font-medium"
                        >
                          <span>View Report</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <Link
                          to={`/interview/${item.id}`}
                          className="inline-flex items-center space-x-1 text-cyan-400 hover:text-cyan-300 font-medium"
                        >
                          <span>Resume</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl">
            <PlayCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No mock interview sessions conducted yet.</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">Start your first interview to get AI-powered evaluation!</p>
            <Link
              to="/interview/new"
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Launch Interview</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
