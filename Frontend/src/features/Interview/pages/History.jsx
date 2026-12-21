import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, FileText, Calendar, ChevronRight } from 'lucide-react';
import { getReportHistory } from '../services/interview.api';
import '../style/history.scss';

const scoreLevel = (score = 0) => (score >= 80 ? 'high' : score >= 60 ? 'mid' : 'low');

const History = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await getReportHistory();
        setReports(response.data);
      } catch (err) {
        console.error("Failed to load history", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) return <div className="history-page history-loading">Loading your reports...</div>;

  return (
    <div className="history-page">
      <div className="history-container">
        <div className="history-header">
          <div>
            <h1>My Reports</h1>
            <p>{reports.length} {reports.length === 1 ? 'report' : 'reports'} generated</p>
          </div>
          <button className="btn-back" onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to Home
          </button>
        </div>

        <div className="reports-list">
          {reports.length === 0 ? (
            <div className="empty-state">
              <FileText size={40} />
              <h3>No reports yet</h3>
              <p>Generate your first interview report and it will show up here.</p>
              <button className="btn-view" onClick={() => navigate('/generate')}>Generate a report</button>
            </div>
          ) : (
            reports.map((report) => (
              <div
                key={report._id}
                className="report-card"
                onClick={() => navigate(`/interview/${report._id}`)}
              >
                <div className={`score-badge ${scoreLevel(report.matchScore)}`}>
                  {report.matchScore ?? 0}
                  <small>/100</small>
                </div>

                <div className="card-info">
                  <h3 title={report.jobTitle}>{report.jobTitle}</h3>
                  <span className="date">
                    <Calendar size={13} />
                    {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <span className="btn-view">
                  View Report <ChevronRight size={16} />
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default History;
