import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import axios from "axios";
import { downloadTailoredResume } from "../services/interview.api";
import "../style/interview.scss";

const Interview = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { InterviewId } = useParams();

    const [report, setReport] = useState(
        location.state?.interviewReport || null
    );

    const [loading, setLoading] = useState(!location.state?.interviewReport);
    const [error, setError] = useState("");
    const [resumeLoading, setResumeLoading] = useState(false);
    const [resumeError, setResumeError] = useState("");
    const [resumeReady, setResumeReady] = useState(false);
    const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/interview`;

    // Fetch report if page is refreshed or opened directly
useEffect(() => {
    if (!InterviewId) {
        setError("Invalid interview report ID.");
        setLoading(false);
        return;
    }

    if (report) {
        setLoading(false);
        return;
    }

    const fetchReport = async () => {
        try {
            const response = await axios.get(
                `${API_BASE_URL}/${InterviewId}`,
                { withCredentials: true }
            );

            setReport(response.data.interviewReport);
        } catch (err) {
            console.error("Error fetching interview report:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load interview report."
            );
        } finally {
            setLoading(false);
        }
    };

    fetchReport();
    }, [InterviewId]);

    const sections = [
        { id: "overview", label: "Overview" },
        { id: "resume", label: "Tailored Resume" },
        { id: "technical", label: "Technical Questions" },
        { id: "behavioral", label: "Behavioral Questions" },
        { id: "skill-gaps", label: "Skill Gaps" },
        { id: "preparation", label: "Preparation Plan" }
    ];

    const scrollToSection = (id) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    const handleResumeDownload = async (regenerate = false) => {
        setResumeLoading(true);
        setResumeError("");

        try {
            const blob = await downloadTailoredResume(report._id || InterviewId, { regenerate });

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "Tailored_Resume.pdf";
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            setResumeReady(true);
        } catch (err) {
            console.error("Error generating tailored resume:", err);
            setResumeError(
                err.message || "Failed to generate tailored resume. Please try again."
            );
        } finally {
            setResumeLoading(false);
        }
    };

    const renderQuestions = (questions) => {
        if (!questions?.length) {
            return <p className="empty-text">No questions generated.</p>;
        }

        return questions.map((item, index) => (
            <details className="question-card" key={index}>
                <summary>
                    <span className="question-number">Q{index + 1}</span>
                    <span className="question-title">{item.question}</span>
                    <span className="expand-icon">+</span>
                </summary>

                <div className="question-content">
                    <div className="question-block">
                        <h4>Interviewer's Intention</h4>
                        <p>{item.intention}</p>
                    </div>

                    <div className="question-block">
                        <h4>Answer Approach</h4>
                        <p>{item.answer?.approach}</p>
                    </div>

                    <div className="answer-points">
                        <div>
                            <h4>Key Points to Include</h4>
                            <ul>
                                {item.answer?.keyPoints?.map((point, i) => (
                                    <li key={i}>{point}</li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4>Things to Avoid</h4>
                            <ul>
                                {item.answer?.avoid?.map((point, i) => (
                                    <li key={i}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </details>
        ));
    };

    if (loading) {
        return (
            <div className="interview-empty">
                <h2>Loading Interview Report...</h2>
                <p>Please wait while we fetch your report.</p>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="interview-empty">
                <h2>No Interview Report Found</h2>
                <p>{error || "Please generate an interview report first."}</p>
                <button onClick={() => navigate("/generate")}>
                    Go Back Home
                </button>
            </div>
        );
    }

    return (
        <main className="interview">

            {/* Sidebar Navigation */}
            <aside className="interview-sidebar">
                <div className="sidebar-heading">
                    <h2>Career Sync</h2>
                    <p>Your personalized report</p>
                </div>

                <nav>
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            onClick={() => scrollToSection(section.id)}
                        >
                            {section.label}
                        </button>
                    ))}
                </nav>

                <button
                    className="back-home"
                    onClick={() => navigate("/")}
                >
                    ← Back to Home
                </button>
            </aside>

            {/* Main Content */}
            <div className="interview-content">

                {/* Overview */}
                <section id="overview" className="report-section overview">
                    <div className="section-heading">
                        <div>
                            <span className="eyebrow">YOUR REPORT</span>
                            <h1>Interview Preparation Report</h1>
                            <p>
                                Everything you need to prepare for your next interview.
                            </p>
                        </div>
                    </div>

                    <div className="overview-grid">
                        <div className="score-card">
                            <span>Resume Match Score</span>

                            <h2>
                                {report.matchScore ?? 0}
                                <small>/100</small>
                            </h2>

                            <div className="score-bar">
                                <div
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            Math.max(0, report.matchScore ?? 0)
                                        )}%`
                                    }}
                                />
                            </div>
                        </div>

                        <div className="feedback-card">
                            <span>AI Feedback</span>
                            <p>
                                {report.feedback || "No feedback available."}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Tailored Resume */}
                <section id="resume" className="report-section">
                    <div className="resume-cta">
                        <div className="resume-cta-text">
                            <span className="eyebrow">ATS-FRIENDLY PDF</span>
                            <h2>Tailored Resume</h2>
                            <p>
                                We rewrite your resume to match this job description:
                                relevant keywords, reordered skills and sharper bullet
                                points, in a clean single-column format that ATS
                                systems can read.
                            </p>
                            <p className="resume-note">
                                Only your real experience is used; nothing is invented.
                                Please read it through before you send it.
                            </p>
                        </div>

                        <div className="resume-cta-actions">
                            <button
                                className="resume-btn"
                                onClick={() => handleResumeDownload(false)}
                                disabled={resumeLoading}
                            >
                                {resumeLoading
                                    ? "Generating PDF..."
                                    : resumeReady
                                        ? "Download Again"
                                        : "Generate & Download PDF"}
                            </button>

                            {resumeReady && !resumeLoading && (
                                <button
                                    className="resume-btn secondary"
                                    onClick={() => handleResumeDownload(true)}
                                >
                                    Regenerate
                                </button>
                            )}

                            {resumeError && (
                                <p className="resume-error">{resumeError}</p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Technical Questions */}
                <section id="technical" className="report-section">
                    <div className="section-heading">
                        <span className="eyebrow">01 / TECHNICAL ROUND</span>
                        <h2>Technical Questions</h2>
                        <p>
                            Test your technical knowledge and project understanding.
                        </p>
                    </div>

                    {renderQuestions(report.technicalQuestions)}
                </section>

                {/* Behavioral Questions */}
                <section id="behavioral" className="report-section">
                    <div className="section-heading">
                        <span className="eyebrow">02 / HR ROUND</span>
                        <h2>Behavioral Questions</h2>
                        <p>
                            Prepare for questions about teamwork, leadership and experiences.
                        </p>
                    </div>

                    {renderQuestions(report.behavioralQuestions)}
                </section>

                {/* Skill Gaps */}
                <section id="skill-gaps" className="report-section">
                    <div className="section-heading">
                        <span className="eyebrow">03 / IMPROVEMENT AREAS</span>
                        <h2>Skill Gaps</h2>
                        <p>Skills you should focus on improving.</p>
                    </div>

                    <div className="skill-grid">
                        {report.skillGaps?.length ? (
                            report.skillGaps.map((gap, index) => (
                                <div className="skill-card" key={index}>
                                    <div className="skill-card-top">
                                        <h3>{gap.skill}</h3>
                                        <span>{gap.type}</span>
                                    </div>

                                    <p>{gap.importance}</p>
                                </div>
                            ))
                        ) : (
                            <p className="empty-text">
                                No skill gaps identified.
                            </p>
                        )}
                    </div>
                </section>

                {/* Preparation Plan */}
                <section id="preparation" className="report-section">
                    <div className="section-heading">
                        <span className="eyebrow">04 / YOUR ROADMAP</span>
                        <h2>Preparation Plan</h2>
                        <p>
                            Follow this day-wise roadmap to prepare for your interview.
                        </p>
                    </div>

                    <div className="preparation-list">
                        {report.preparationPlan?.length ? (
                            report.preparationPlan.map((day, index) => (
                                <div className="day-card" key={index}>
                                    <div className="day-number">
                                        Day {day.day}
                                    </div>

                                    <div className="day-content">
                                        <h3>{day.focus}</h3>

                                        <ul>
                                            {day.tasks?.map((task, i) => (
                                                <li key={i}>{task}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="empty-text">
                                No preparation plan available.
                            </p>
                        )}
                    </div>
                </section>

                <footer className="report-footer">
                    <p>You've got this. Prepare well and keep improving.</p>

                    <button onClick={() => navigate("/")}>
                        Generate Another Report
                    </button>
                </footer>

            </div>
        </main>
    );
};

export default Interview;
