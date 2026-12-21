const pdfParse = require('pdf-parse');
const generateInterviewReport = require('../services/ai.service');
const InterviewReport = require('../models/interviewReport.model');
const mongoose = require('mongoose');
const { generateTailoredResume } = require('../services/resume.service');
const { buildResumePdf } = require('../services/resumePdf.service');

async function generateInterviewReportController(req, res) {
    const resumeFile = req.file;
    const pdfData = await (new pdfParse.PDFParse(Uint8Array.from(resumeFile.buffer))).getText(); 
    const { jobDescription, selfDescription } = req.body;

    const interViewReportbyAI = await generateInterviewReport(jobDescription, pdfData.text, selfDescription);

    const interviewReport = await InterviewReport.create({
        user: req.user.id,
        resumeText: pdfData.text,
        selfDescription: selfDescription,
        jobDescription: jobDescription,
        ...interViewReportbyAI
    });

    res.status(201).json({
        message: "Interview report generated successfully",
        interviewReport
    });


}

/**
 * @route GET /api/interview/history
 * @desc Get all interview reports for the logged-in user
 * @access Private
 */
async function getUserReportsController(req, res) {
    try {
        // req.user comes from authenticateToken middleware
        // We assume req.user.id contains the user's _id
        const reports = await InterviewReport.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("jobDescription matchScore createdAt");

        // Format for frontend (short title from jobDescription)
        const formattedReports = reports.map(report => ({
            _id: report._id,
            jobTitle: report.jobDescription.substring(0, 50) + "...",
            matchScore: report.matchScore,
            createdAt: report.createdAt
        }));
        res.status(200).json({
            success: true,
            data: formattedReports
        });
    } catch (error) {
        console.error("Error fetching reports:", error);
        res.status(500).json({ message: "Failed to fetch reports", error: error.message });
    }
}

/**
 * @route GET /api/interview/:id
 * @desc Get a single interview report by ID
 * @access Private
 */
async function getReportByIdController(req, res) {
    try {
        const report = await InterviewReport.findOne({ 
            _id: req.params.id, 
            user: req.user.id 
        });

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        // Note: Your frontend expects response.data.interviewReport
        res.status(200).json({
            success: true,
            interviewReport: report 
        });
    } catch (error) {
        console.error("Error fetching single report:", error);
        res.status(500).json({ message: "Error fetching report", error: error.message });
    }
}

/**
 * @route POST /api/interview/:id/resume
 * @desc Generate (or reuse the cached) job-tailored resume for a report and return it as a PDF
 * @body { regenerate?: boolean } set true to ask the AI for a fresh version
 * @access Private
 */
async function generateTailoredResumeController(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({ message: "Report not found" });
        }

        const report = await InterviewReport.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!report) {
            return res.status(404).json({ message: "Report not found" });
        }

        if (!report.resumeText) {
            return res.status(400).json({ message: "This report has no resume text to work from" });
        }

        const regenerate = req.body?.regenerate === true;

        let resumeData = report.tailoredResume;
        if (!resumeData || regenerate) {
            resumeData = await generateTailoredResume({
                jobDescription: report.jobDescription,
                resumeText: report.resumeText,
                selfDescription: report.selfDescription,
                skillGaps: report.skillGaps
            });

            report.tailoredResume = resumeData;
            report.tailoredResumeAt = new Date();
            await report.save();
        }

        const pdfBuffer = await buildResumePdf(resumeData);

        const safeName = (resumeData.fullName || "Resume")
            .replace(/[^a-zA-Z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "") || "Resume";

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${safeName}_Tailored_Resume.pdf"`,
            "Content-Length": pdfBuffer.length
        });
        return res.status(200).send(pdfBuffer);
    } catch (error) {
        console.error("Error generating tailored resume:", error);
        return res.status(500).json({
            message: "Failed to generate tailored resume",
            error: error.message
        });
    }
}

module.exports = {
    generateTailoredResumeController,
    generateInterviewReportController,
    getUserReportsController,
    getReportByIdController
};