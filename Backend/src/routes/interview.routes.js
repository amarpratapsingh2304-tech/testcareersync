const express = require("express");
const interviewRouter=express.Router();
const authenticateToken = require("../middleware/auth.middleware");
const interviewController = require("../controllers/interview.controller");
const upload= require("../middleware/file.middleware");
/**
 * @route POST /api/interview/generate
 * @desc Generate an interview report based on job description, resume text, and self-description
 * @access Private
 */

interviewRouter.post("/",authenticateToken,upload.single("resume"),interviewController.generateInterviewReportController);

/**
 * @route GET /api/interview/history
 * @desc Get logged-in user's interview report history
 * @access Private
 */
interviewRouter.get("/history", authenticateToken, interviewController.getUserReportsController);

/**
 * @route GET /api/interview/:id
 * @desc Get a specific interview report by ID
 * @access Private
 */
interviewRouter.get("/:id", authenticateToken, interviewController.getReportByIdController);

/**
 * @route POST /api/interview/:id/resume
 * @desc Generate a resume tailored to the report's job description and return it as a PDF
 * @access Private
 */
interviewRouter.post("/:id/resume", authenticateToken, interviewController.generateTailoredResumeController);

module.exports=interviewRouter;