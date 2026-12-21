import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import {
    Upload,
    FileText,
    Sparkles,
    Target,
    Code2,
    MessagesSquare,
    Puzzle,
    CalendarCheck,
    ArrowRight
} from "lucide-react";
import "../style/landing.scss";

import { useAuth } from "../../auth/useAuth";

const steps = [
    { icon: Upload, title: "Upload your resume", text: "Drop in your PDF resume and tell us a little about yourself." },
    { icon: FileText, title: "Paste the job description", text: "Add the role you are targeting so the report is tailored to it." },
    { icon: Sparkles, title: "Get your report", text: "Receive questions, skill gaps and a day-wise plan in under a minute." }
];

const features = [
    { icon: Target, title: "Resume Match Score", text: "See how well your resume fits the job, scored out of 100." },
    { icon: Code2, title: "Technical Questions", text: "Questions drawn from your own projects, with answer approaches." },
    { icon: MessagesSquare, title: "Behavioral Questions", text: "HR-round questions with key points to include and things to avoid." },
    { icon: Puzzle, title: "Skill Gaps", text: "Know exactly which skills the job wants that your resume is missing." },
    { icon: CalendarCheck, title: "Preparation Plan", text: "A day-by-day roadmap so you always know what to study next." }
];

const Landing = () => {
    const navigate = useNavigate();
    const { user, loading, handleLogout } = useAuth();

    // Fade-in on scroll
    useEffect(() => {
        const items = document.querySelectorAll(".landing .reveal");
        const observer = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("in");
                        observer.unobserve(e.target);
                    }
                }),
            { threshold: 0.15 }
        );
        items.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    const goStart = () => navigate("/generate"); // protected route -> login if not authenticated
    const scrollToHow = () =>
        document.getElementById("how")?.scrollIntoView({ behavior: "smooth" });

    return (
        <div className="landing">
            <div className="glow glow-1" />
            <div className="glow glow-2" />



            {/* HERO */}
            <section className="hero">
                <div className="hero-text">
                    <span className="pill">AI-powered interview preparation</span>
                    <h1>
                        Walk into your interview <span className="grad">already prepared.</span>
                    </h1>
                    <p>
                        Upload your resume, paste a job description, and get a personalized
                        report with likely questions, skill gaps and a day-wise study plan.
                    </p>
                    <div className="hero-actions">
                        <button className="btn-primary" onClick={goStart}>
                            Get Started <ArrowRight size={18} />
                        </button>
                        <button className="btn-secondary" onClick={scrollToHow}>
                            See how it works
                        </button>
                    </div>
                </div>

                {/* Pure-CSS mockup of the report (swap for a real screenshot later) */}
                <div className="hero-visual">
                    <div className="mock">
                        <div className="mock-bar">
                            <i /><i /><i />
                        </div>
                        <div className="mock-body">
                            <span className="mock-label">Resume Match Score</span>
                            <div className="mock-score">
                                88<small>/100</small>
                            </div>
                            <div className="mock-track"><div /></div>
                            <div className="mock-q">
                                <b>Q1</b> Walk me through how you chose columns for your composite index…
                            </div>
                            <div className="mock-q">
                                <b>Q2</b> Describe a time you learned a new framework quickly…
                            </div>
                            <div className="mock-tags">
                                <span>TypeScript</span>
                                <span>CI/CD</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section id="how" className="l-section">
                <div className="l-heading reveal">
                    <span className="eyebrow">HOW IT WORKS</span>
                    <h2>Three steps to a better interview</h2>
                </div>
                <div className="steps">
                    {steps.map(({ icon: Icon, title, text }, i) => (
                        <div className="step reveal" key={title} style={{ transitionDelay: `${i * 100}ms` }}>
                            <div className="step-icon"><Icon size={22} /></div>
                            <span className="step-num">0{i + 1}</span>
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="l-section">
                <div className="l-heading reveal">
                    <span className="eyebrow">WHAT YOU GET</span>
                    <h2>Everything in one report</h2>
                </div>
                <div className="features">
                    {features.map(({ icon: Icon, title, text }, i) => (
                        <div className="feature reveal" key={title} style={{ transitionDelay: `${i * 80}ms` }}>
                            <Icon size={22} />
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="cta reveal">
                <h2>Ready for your next interview?</h2>
                <p>Generate your first report in under a minute.</p>
                <button className="btn-primary" onClick={goStart}>
                    Generate your first report <ArrowRight size={18} />
                </button>
            </section>

            <footer className="l-footer">© {new Date().getFullYear()} Career Sync</footer>
        </div>
    );
};

export default Landing;
