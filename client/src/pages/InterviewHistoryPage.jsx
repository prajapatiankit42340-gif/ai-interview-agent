import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { interviewService } from '../services/interviewService';
import { Loader } from '../components/common/Loader';
import {
  History,
  FileText,
  PlayCircle,
  Trash2,
  ArrowRight,
  Clock,
  Calendar,
  AlertCircle,
  Award,
  Filter
} from 'lucide-react';

export const InterviewHistoryPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('ALL');
  const [actionLoading, setActionLoading] = useState(null);

  const navigate = useNavigate();

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await interviewService.getInterviews();
      if (res.interviews) {
        setInterviews(res.interviews);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch interview history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this interview record and its evaluation report?')) {
      return;
    }

    try {
      setActionLoading(id);
      await interviewService.deleteInterview(id);
      setInterviews(prev => prev.filter(i => i._id !== id));
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredInterviews = interviews.filter((item) => {
    if (filterType === 'COMPLETED') return item.status === 'completed';
    if (filterType === 'IN_PROGRESS') return item.status === 'in-progress';
    return true;
  });

  if (loading) {
    return <Loader message="Fetching your past interview sessions..." />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Interview History</span>
            <History className="w-5 h-5 text-indigo-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review past mock interview reports, performance verdicts, and question scores.
          </p>
        </div>

        <Link
          to="/interview/new"
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition"
        >
          <PlayCircle className="w-4 h-4" />
          <span>New AI Interview</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2">
        <Filter className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-xs text-slate-400 font-medium">Filter:</span>
        {['ALL', 'COMPLETED', 'IN_PROGRESS'].map((ft) => (
          <button
            key={ft}
            onClick={() => setFilterType(ft)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
              filterType === ft
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {ft.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Interviews List */}
      {filteredInterviews.length > 0 ? (
        <div className="space-y-4">
          {filteredInterviews.map((item) => (
            <div
              key={item._id}
              className="p-5 rounded-2xl bg-[#111827] border border-slate-800 hover:border-slate-700 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-white">{item.interviewType}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {item.difficulty}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      item.status === 'completed'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    {new Date(item.startedAt).toLocaleDateString()} at{' '}
                    {new Date(item.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {item.durationMinutes} mins planned
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    {item.resumeId?.originalName || 'No Resume Used'}
                  </span>
                  <span>{item.questions?.length || 0} questions conducted</span>
                </div>
              </div>

              {/* Score & Actions */}
              <div className="flex items-center space-x-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
                {item.status === 'completed' && (
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Overall Score</div>
                    <div className="text-lg font-bold text-indigo-400">
                      {item.overallScore ? `${item.overallScore}%` : 'Scored'}
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  {item.status === 'completed' ? (
                    <Link
                      to={`/reports/${item._id}`}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition"
                    >
                      <span>View Report</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <Link
                      to={`/interview/${item._id}`}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/20 transition"
                    >
                      <span>Resume Session</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    disabled={actionLoading === item._id}
                    title="Delete Interview"
                    className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition disabled:opacity-50"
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
          <History className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No interview sessions found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            Complete your first mock interview to build your performance history.
          </p>
          <Link
            to="/interview/new"
            className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Start an Interview</span>
          </Link>
        </div>
      )}
    </div>
  );
};
