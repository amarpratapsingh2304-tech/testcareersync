
const mongoose = require('mongoose');

// Reusable schema for interview questions
const answerSchema = new mongoose.Schema({
    approach: {
        type: String,
        required: true
    },

    keyPoints: {
        type: [String],
        required: true
    },

    avoid: {
        type: [String],
        required: true
    }
}, {
    _id: false
});

// Technical questions
const technicalQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },

    intention: {
        type: String,
        required: true
    },

    answer: {
        type: answerSchema,
        required: true
    }
}, {
    _id: false
});

// Behavioral questions
const behavioralQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },

    intention: {
        type: String,
        required: true
    },

    answer: {
        type: answerSchema,
        required: true
    }
}, {
    _id: false
});

// Skill gaps
const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: true
    },

    importance: {
        type: String,
        required: true
    },

    type: {
        type: String,
        required: true
    }
}, {
    _id: false
});

// Preparation plan
const preparationPlanSchema = new mongoose.Schema({
    day: {
        type: Number,
        required: true
    },

    focus: {
        type: String,
        required: true
    },

    tasks: {
        type: [String],
        required: true
    }
}, {
    _id: false
});

// Main interview report schema
const interviewReportSchema = new mongoose.Schema({

    jobDescription: {
        type: String,
        required: true
    },

    resumeText: {
        type: String
    },

    selfDescription: {
        type: String
    },

    matchScore: {
        type: Number,
        min: 0,
        max: 100
    },

    technicalQuestions: [technicalQuestionSchema],

    behavioralQuestions: [behavioralQuestionSchema],

    skillGaps: [skillGapSchema],

    preparationPlan: [preparationPlanSchema],

    feedback: {
        type: String,
        maxlength: 200
    },
    // Cached AI-tailored resume (structured JSON) so repeat downloads don't call the AI again
    tailoredResume: {
        type: mongoose.Schema.Types.Mixed
    },

    tailoredResumeAt: {
        type: Date
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }

}, {
    timestamps: true
});

const InterviewReport = mongoose.model(
    'InterviewReport',
    interviewReportSchema
);

module.exports = InterviewReport;
