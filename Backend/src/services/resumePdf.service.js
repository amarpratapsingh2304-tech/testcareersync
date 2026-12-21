const PDFDocument = require("pdfkit");

// Single column, standard fonts, real text, no images/tables: this is what ATS parsers read best.
const FONT = {
    regular: "Helvetica",
    bold: "Helvetica-Bold",
    italic: "Helvetica-Oblique"
};

const PAGE = { size: "A4", margin: 42 };
const COLOR = { text: "#111111", muted: "#444444", rule: "#999999" };

// Built-in PDF fonts only cover Latin-1/WinAnsi. Map common symbols and drop the rest
// so we never output garbled characters.
function clean(value) {
    if (value === undefined || value === null) return "";
    return String(value)
        .replace(/[\u2192\u21D2]/g, "->")
        .replace(/\u2265/g, ">=")
        .replace(/\u2264/g, "<=")
        .replace(/[\u00A0\u2007\u202F]/g, " ")
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .replace(/[\u2010\u2011]/g, "-")
        .replace(/[^\u0009\u000A\u0020-\u007E\u00A1-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, "")
        .replace(/[ \t]+/g, " ")
        .trim();
}

const has = (v) => clean(v).length > 0;
const list = (arr) => (Array.isArray(arr) ? arr.map(clean).filter(Boolean) : []);

function buildResumePdf(resume) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: PAGE.size,
            margin: PAGE.margin,
            info: {
                Title: `${clean(resume.fullName) || "Resume"} - Resume`,
                Author: clean(resume.fullName) || "CareerSync"
            }
        });

        const chunks = [];
        doc.on("data", (c) => chunks.push(c));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);

        const left = doc.page.margins.left;
        const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
        const bottom = () => doc.page.height - doc.page.margins.bottom;

        const ensureSpace = (needed) => {
            if (doc.y + needed > bottom()) doc.addPage();
        };

        const heading = (title) => {
            ensureSpace(50);
            doc.moveDown(0.7);
            doc.font(FONT.bold).fontSize(10.5).fillColor(COLOR.text)
                .text(title.toUpperCase(), left, doc.y, { width, characterSpacing: 0.6 });
            const y = doc.y + 1;
            doc.moveTo(left, y).lineTo(left + width, y)
                .lineWidth(0.6).strokeColor(COLOR.rule).stroke();
            doc.y = y + 5;
            doc.x = left;
        };

        // "Left text ............ right text" on one line
        const row = (leftText, rightText, { leftFont = FONT.bold, size = 10 } = {}) => {
            const l = clean(leftText);
            const r = clean(rightText);
            const startY = doc.y;
            doc.font(FONT.regular).fontSize(size);
            const rightW = r ? doc.widthOfString(r) + 10 : 0;

            doc.font(leftFont).fontSize(size).fillColor(COLOR.text)
                .text(l, left, startY, { width: width - rightW });
            const afterLeft = doc.y;

            if (r) {
                doc.font(FONT.regular).fontSize(size).fillColor(COLOR.muted)
                    .text(r, left, startY, { width, align: "right" });
            }
            doc.y = Math.max(afterLeft, doc.y);
            doc.x = left;
        };

        const bullets = (items) => {
            const cleaned = list(items);
            if (!cleaned.length) return;
            doc.font(FONT.regular).fontSize(9.8).fillColor(COLOR.text);
            doc.list(cleaned, left + 4, doc.y + 1, {
                width: width - 4,
                bulletRadius: 1.4,
                textIndent: 11,
                bulletIndent: 0,
                lineGap: 1.2,
                paragraphGap: 1.5
            });
            doc.x = left;
        };

        const dates = (start, end) =>
            [clean(start), clean(end)].filter(Boolean).join(" - ");

        // ---------- Header ----------
        doc.font(FONT.bold).fontSize(21).fillColor(COLOR.text)
            .text(clean(resume.fullName), left, doc.y, { width, align: "center" });

        if (has(resume.headline)) {
            doc.moveDown(0.1);
            doc.font(FONT.regular).fontSize(11).fillColor(COLOR.muted)
                .text(clean(resume.headline), left, doc.y, { width, align: "center" });
        }

        const c = resume.contact || {};
        const contactLine = [c.email, c.phone, c.location, ...list(c.links)]
            .map(clean).filter(Boolean).join("  |  ");
        if (contactLine) {
            doc.moveDown(0.3);
            doc.font(FONT.regular).fontSize(9.2).fillColor(COLOR.muted)
                .text(contactLine, left, doc.y, { width, align: "center" });
        }

        // ---------- Summary ----------
        if (has(resume.summary)) {
            heading("Professional Summary");
            doc.font(FONT.regular).fontSize(9.8).fillColor(COLOR.text)
                .text(clean(resume.summary), left, doc.y, { width, lineGap: 1.4 });
        }

        // ---------- Skills ----------
        const skills = (resume.skills || []).filter(s => has(s.category) && list(s.items).length);
        if (skills.length) {
            heading("Technical Skills");
            skills.forEach((s) => {
                ensureSpace(16);
                doc.font(FONT.bold).fontSize(9.8).fillColor(COLOR.text)
                    .text(`${clean(s.category)}: `, left, doc.y, { width, continued: true, lineGap: 1.4 })
                    .font(FONT.regular)
                    .text(list(s.items).join(", "), { continued: false });
                doc.x = left;
            });
        }

        // ---------- Experience ----------
        const experience = (resume.experience || []).filter(e => has(e.title) || has(e.company));
        if (experience.length) {
            heading("Work Experience");
            experience.forEach((e, i) => {
                ensureSpace(60);
                if (i > 0) doc.moveDown(0.4);
                row(e.title, dates(e.startDate, e.endDate));
                const sub = [clean(e.company), clean(e.location)].filter(Boolean).join(", ");
                if (sub) {
                    doc.font(FONT.italic).fontSize(9.8).fillColor(COLOR.muted)
                        .text(sub, left, doc.y, { width });
                }
                bullets(e.bullets);
            });
        }

        // ---------- Projects ----------
        const projects = (resume.projects || []).filter(p => has(p.name));
        if (projects.length) {
            heading("Projects");
            projects.forEach((p, i) => {
                ensureSpace(60);
                if (i > 0) doc.moveDown(0.4);
                row(p.name, clean(p.link));
                const stack = list(p.techStack).join(", ");
                if (stack) {
                    doc.font(FONT.italic).fontSize(9.5).fillColor(COLOR.muted)
                        .text(`Tech: ${stack}`, left, doc.y, { width });
                }
                bullets(p.bullets);
            });
        }

        // ---------- Education ----------
        const education = (resume.education || []).filter(e => has(e.institution) || has(e.degree));
        if (education.length) {
            heading("Education");
            education.forEach((e, i) => {
                ensureSpace(40);
                if (i > 0) doc.moveDown(0.3);
                row(e.degree, e.year);
                const sub = [clean(e.institution), clean(e.details)].filter(Boolean).join("  |  ");
                if (sub) {
                    doc.font(FONT.regular).fontSize(9.8).fillColor(COLOR.muted)
                        .text(sub, left, doc.y, { width });
                }
            });
        }

        // ---------- Certifications / Achievements ----------
        const certs = list(resume.certifications);
        if (certs.length) {
            heading("Certifications");
            bullets(certs);
        }

        const achievements = list(resume.achievements);
        if (achievements.length) {
            heading("Achievements");
            bullets(achievements);
        }

        doc.end();
    });
}

module.exports = { buildResumePdf };
