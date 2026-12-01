import React, { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService';
import { Loader } from '../components/common/Loader';
import {
  BarChart3,
  TrendingUp,
  Award,
  PieChart as PieIcon,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getAnalytics();
        if (res.analytics) {
          setData(res.analytics);
        }
      } catch (err) {
        setError(err.message || 'Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <Loader message="Compiling performance analytics..." />;
  }

  const COLORS = ['#6366F1', '#10B981', '#06B6D4', '#F59E0B', '#F43F5E'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
          <span>Performance Analytics</span>
          <BarChart3 className="w-5 h-5 text-indigo-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Deep diagnostic metrics, competency trends, and deficiency distributions aggregated across all sessions.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {data?.totalReports > 0 ? (
        <>
          {/* Chart 1: Multi-metric Score Progression */}
          <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-white">Score Progression by Competency</h2>
              <p className="text-xs text-slate-400">Tracking Technical, Communication, and Problem Solving across sessions</p>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.progressionData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                  <XAxis dataKey="session" stroke="#64748B" fontSize={11} tickLine={false} />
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
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="overallScore" stroke="#818CF8" strokeWidth={3} name="Overall Score" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="technicalScore" stroke="#10B981" strokeWidth={2} name="Technical Score" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="communicationScore" stroke="#06B6D4" strokeWidth={2} name="Communication" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="problemSolvingScore" stroke="#F59E0B" strokeWidth={2} name="Problem Solving" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grid: Competency Bar + Verdict Distribution Pie */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Competency Mastery Bar Chart */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-white">Average Competency Mastery</h2>
                <p className="text-xs text-slate-400">Aggregate ratings (0-100%) by evaluation dimension</p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.competencyData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis dataKey="subject" type="category" stroke="#94A3B8" fontSize={10} width={100} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#F8FAFC',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="score" fill="#6366F1" radius={[0, 6, 6, 0]} name="Mastery %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Verdict Distribution Pie */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-white">Performance Verdict Distribution</h2>
                <p className="text-xs text-slate-400">Proportion of outcomes across all mock interviews</p>
              </div>

              <div className="h-64 w-full">
                {data.verdictChartData?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.verdictChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        innerRadius={50}
                        paddingAngle={4}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {data.verdictChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F172A',
                          borderColor: '#334155',
                          borderRadius: '12px',
                          color: '#F8FAFC',
                          fontSize: '12px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-500">
                    No verdict data available.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Top Strengths & Weaknesses Frequencies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Strengths */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Most Frequently Praised Strengths</span>
              </h3>

              {data.topStrengths?.length > 0 ? (
                <div className="space-y-2.5">
                  {data.topStrengths.map((s, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium truncate max-w-[280px]">{s.topic}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono">
                        {s.occurrences}x observed
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No recorded strengths yet.</p>
              )}
            </div>

            {/* Top Weaknesses */}
            <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <span>Most Recurring Improvement Topics</span>
              </h3>

              {data.topWeaknesses?.length > 0 ? (
                <div className="space-y-2.5">
                  {data.topWeaknesses.map((w, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium truncate max-w-[280px]">{w.topic}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-mono">
                        {w.occurrences}x flagged
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No recorded weaknesses yet.</p>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-2xl bg-[#111827]/40">
          <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No analytics recorded yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            Complete at least one mock technical interview to view your aggregate competency distributions and score curves.
          </p>
        </div>
      )}
    </div>
  );
};
