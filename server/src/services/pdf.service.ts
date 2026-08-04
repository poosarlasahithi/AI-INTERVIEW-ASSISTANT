import PDFDocument from 'pdfkit';
import { Writable } from 'stream';

export interface ResumeAnalysisPDFData {
  resumeName: string;
  atsScore: number;
  grammarScore: number;
  technicalSkills: string[];
  missingSkills: string[];
  formattingFeedback: string[];
  suggestions: string[];
  summary: string;
  strengths: string[];
  weaknesses: string[];
}

export const generateResumeFeedbackPDF = (
  data: ResumeAnalysisPDFData,
  writeStream: Writable
): void => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Pipe the PDF document to the provided write stream
  doc.pipe(writeStream);

  // Title / Brand Header
  doc
    .fillColor('#4F46E5') // Indigo 600
    .font('Helvetica-Bold')
    .fontSize(26)
    .text('InterviewAce AI', { align: 'center' });

  doc
    .fillColor('#64748B') // Slate 500
    .font('Helvetica')
    .fontSize(10)
    .text('Your Personal AI Interview Preparation Platform', { align: 'center' });

  doc.moveDown(2);

  // Document Title
  doc
    .fillColor('#0F172A') // Slate 900
    .font('Helvetica-Bold')
    .fontSize(18)
    .text('Resume ATS Analysis & Feedback Report', { underline: true });

  doc.moveDown(1);

  // Metadata block
  doc
    .fillColor('#1E293B')
    .font('Helvetica-Bold')
    .fontSize(11)
    .text(`Resume Analyzed: `, { continued: true })
    .font('Helvetica')
    .text(data.resumeName);

  doc
    .font('Helvetica-Bold')
    .text(`Date of Analysis: `, { continued: true })
    .font('Helvetica')
    .text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));

  doc.moveDown(1.5);

  // Scores Grid
  const gridY = doc.y;
  doc
    .rect(50, gridY, 230, 60)
    .fill('#EEF2F6');
  doc
    .rect(300, gridY, 230, 60)
    .fill('#EEF2F6');

  // ATS Score
  doc
    .fillColor('#4F46E5')
    .font('Helvetica-Bold')
    .fontSize(24)
    .text(`${data.atsScore}%`, 50, gridY + 10, { width: 230, align: 'center' });
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(10)
    .text('ATS Score', 50, gridY + 38, { width: 230, align: 'center' });

  // Grammar Score
  doc
    .fillColor('#10B981') // Success Green
    .font('Helvetica-Bold')
    .fontSize(24)
    .text(`${data.grammarScore}%`, 300, gridY + 10, { width: 230, align: 'center' });
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(10)
    .text('Grammar & Formatting Score', 300, gridY + 38, { width: 230, align: 'center' });

  doc.y = gridY + 80;
  doc.x = 50;

  // Profile Summary
  doc
    .fillColor('#0F172A')
    .font('Helvetica-Bold')
    .fontSize(14)
    .text('Profile Summary');
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(10)
    .text(data.summary, { align: 'justify', lineGap: 3 });

  doc.moveDown(1.5);

  // Strengths & Weaknesses (Two Column Layout)
  const columnsY = doc.y;
  
  // Strengths (Column 1)
  doc
    .fillColor('#10B981')
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('Key Strengths', 50, columnsY, { width: 230 });
  
  doc.fillColor('#334155').font('Helvetica').fontSize(9.5);
  data.strengths.forEach((s) => {
    doc.text(`* ${s}`, { width: 230, lineGap: 2 });
  });

  // Weaknesses (Column 2)
  doc
    .fillColor('#EF4444') // Danger Red
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('Weaknesses / Gaps', 300, columnsY, { width: 230 });

  doc.fillColor('#334155').font('Helvetica').fontSize(9.5);
  data.weaknesses.forEach((w) => {
    doc.text(`* ${w}`, 300, doc.y, { width: 230, lineGap: 2 });
  });

  // Reset columns
  doc.y = Math.max(doc.y, columnsY + 120);
  doc.x = 50;
  doc.moveDown(1.5);

  // Technical Skills & Missing Skills
  doc
    .fillColor('#0F172A')
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('Identified Technical Skills');
  
  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(9.5)
    .text(data.technicalSkills.join(', '), { lineGap: 2 });

  doc.moveDown(1);

  doc
    .fillColor('#F59E0B') // Warning Amber
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('Missing Recommended Skills');

  doc
    .fillColor('#334155')
    .font('Helvetica')
    .fontSize(9.5)
    .text(data.missingSkills.join(', '), { lineGap: 2 });

  doc.moveDown(1.5);

  // Formatting & Improvement Suggestions
  doc
    .fillColor('#0F172A')
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('ATS Formatting Feedback');

  doc.fillColor('#334155').font('Helvetica').fontSize(9.5);
  data.formattingFeedback.forEach((f) => {
    doc.text(`- ${f}`, { lineGap: 2 });
  });

  doc.moveDown(1);

  doc
    .fillColor('#4F46E5')
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('Actionable Improvement Suggestions');

  doc.fillColor('#334155').font('Helvetica').fontSize(9.5);
  data.suggestions.forEach((s) => {
    doc.text(`- ${s}`, { lineGap: 2 });
  });

  // Footer text
  doc.moveDown(2.5);
  doc
    .fillColor('#94A3B8')
    .font('Helvetica-Oblique')
    .fontSize(8)
    .text('Disclaimer: This feedback report is AI-generated for developmental use. Best of luck with your interviews!', { align: 'center' });

  // Finalize PDF file
  doc.end();
};
