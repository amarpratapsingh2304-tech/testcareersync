import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { UploadCloud, FileText, History as HistoryIcon, LogOut } from 'lucide-react';
import { generateInterviewReport } from '../services/interview.api';
import '../style/home.scss';
import { useAuth } from '../../auth/useAuth';

const Home = () => {
    const navigate = useNavigate();
    const { handleLogout: logout } = useAuth(); 
    const [isGenerating, setIsGenerating] = useState(false);
    const [fileName, setFileName] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const fileRef = useRef(null);

    const handleGenerate = async () => {
        const jobDescription = document.getElementById('jobDescription').value;
        const selfDescription = document.getElementById('selfDescription').value;
        const resume = document.getElementById('resume').files[0];

        if (!jobDescription.trim() || !selfDescription.trim() || !resume) {
            alert('Please fill all fields and upload your resume.');
            return;
        }

        if (resume.type !== 'application/pdf') {
            alert('Please upload a PDF resume.');
            return;
        }

        const formData = new FormData();
        formData.append('jobDescription', jobDescription);
        formData.append('selfDescription', selfDescription);
        formData.append('resume', resume);

        try {
            setIsGenerating(true);
            const data = await generateInterviewReport(formData);
            const report = data.interviewReport;
            navigate(`/interview/${report._id}`, {
                state: { interviewReport: report }
            });
        } catch (error) {
            console.error('Error generating interview report:', error);
            alert(error.response?.data?.message || 'Failed to generate interview report. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleLogout = async () => {
    await logout();
    navigate('/login');
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        if (isGenerating) return;
        const file = e.dataTransfer.files?.[0];
        if (file) {
            fileRef.current.files = e.dataTransfer.files;
            setFileName(file.name);
        }
    };

    return (
        <div className="home-page">
            <header className="home-intro">
                <h1>Create your <span>interview report</span></h1>
                <p>Paste the job description, upload your resume, and we'll prepare you for the interview.</p>
            </header>

            <main className="home">
                <div className="left">
                    <textarea
                        name="jobDescription"
                        placeholder="Paste the job description here..."
                        id="jobDescription"
                        disabled={isGenerating}
                    />
                </div>

                <div className="right">
                    <div className="input-group">
                        <label htmlFor="resume">Upload Resume</label>
                        <label
                            htmlFor="resume"
                            className={`dropzone ${dragOver ? 'over' : ''} ${fileName ? 'has-file' : ''}`}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                        >
                            {fileName ? <FileText size={28} /> : <UploadCloud size={28} />}
                            <span className="dz-title">{fileName || 'Drag & drop your resume'}</span>
                            <span className="dz-sub">{fileName ? 'Click to replace' : 'or click to browse — PDF only'}</span>
                        </label>
                        <input
                            ref={fileRef}
                            type="file"
                            name="resume"
                            id="resume"
                            accept=".pdf"
                            hidden
                            disabled={isGenerating}
                            onChange={(e) => setFileName(e.target.files[0]?.name || '')}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="selfDescription">Self Description</label>
                        <textarea
                            name="selfDescription"
                            placeholder="Tell us about your skills, experience and goals..."
                            id="selfDescription"
                            disabled={isGenerating}
                        />
                    </div>

                    <button
                        className="generate-btn"
                        onClick={handleGenerate}
                        disabled={isGenerating}
                    >
                        {isGenerating ? (
                            <>
                                <span className="loading-spinner"></span>
                                Analyzing your resume...
                            </>
                        ) : (
                            'Generate Interview Report'
                        )}
                    </button>

                    {isGenerating && (
                        <p className="generating-message">
                            This may take a little while. Please don't close this page.
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Home;
