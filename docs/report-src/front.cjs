// Title page and preliminary pages, laid out after the department's sample preliminary pages.
"use strict";

const STUDENT = "[TO FILL: Student Name]";
const REG_NO = "[TO FILL: Student Reg No]";

function titlePage({ docx, FONT, AUTO, TITLE }) {
  const { Paragraph, TextRun, AlignmentType } = docx;
  const line = (text, before, { highlight = false, indent } = {}) =>
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before, after: 0, line: 276, lineRule: AUTO },
      indent,
      children: [new TextRun({ text, bold: true, font: FONT, highlight: highlight ? "yellow" : undefined })],
    });
  return [
    line(TITLE.toUpperCase(), 0),
    line("BY", 1100),
    line(STUDENT, 1100, { highlight: true }),
    line("[TO FILL: Student Registration number]", 120, { highlight: true }),
    line(
      "RESEARCH PROJECT SUBMITTED TO THE DEPARTMENT OF COMPUTER SCIENCE, FACULTY OF SCIENCE, EBONYI STATE UNIVERSITY, ABAKALIKI IN PARTIAL FULFILLMENT OF THE REQUIREMENTS FOR THE AWARD OF BACHELOR OF SCIENCE (B.Sc.) IN COMPUTER SCIENCE",
      1500,
      { indent: { left: 360 } },
    ),
    line("[TO FILL: Month, Year]", 5200, { highlight: true }),
  ];
}

function preliminaries({ docx, FONT, AUTO, TITLE, TEXT_W, matterHeading }, abstractText, { TableOfContents }) {
  const { Paragraph, TextRun, AlignmentType, TabStopType } = docx;
  const run = (text, opts = {}) => new TextRun({ text, font: FONT, ...opts });
  const fill = (text, bold = true) => run(text, { bold, highlight: "yellow" });
  const statement = (children, align = AlignmentType.JUSTIFIED) =>
    new Paragraph({ alignment: align, spacing: { after: 0, line: 480, lineRule: AUTO }, children });
  const tabs = [{ type: TabStopType.RIGHT, position: TEXT_W }];
  const signature = (label) => [
    new Paragraph({
      keepNext: true,
      tabStops: tabs,
      spacing: { before: 720, after: 0, line: 240, lineRule: AUTO },
      children: [run("______________________________"), run("\t____________________")],
    }),
    new Paragraph({ tabStops: tabs, spacing: { before: 120, after: 120, line: 240, lineRule: AUTO }, children: [...label, run("\tDate")] }),
  ];
  const title = run(TITLE, { bold: true });

  return [
    matterHeading("DECLARATION", { pageBreak: false }),
    statement([
      run("I ("),
      fill(STUDENT),
      run(") with Reg. No ("),
      fill(REG_NO),
      run(") declare that this research project work titled ‘"),
      title,
      run(
        "’ was carried out by me in the department of computer science, Faculty of science, Ebonyi State University and has not been submitted to any other institution in part or whole for the award of any degree, diploma or certification.",
      ),
    ]),
    ...signature([fill(STUDENT)]),

    matterHeading("CERTIFICATION"),
    statement([
      run("This is to certify that the research titled ‘"),
      title,
      run("’ was carried out by ("),
      fill(STUDENT),
      run(") with Reg. No ("),
      fill(REG_NO),
      run(") under my supervision in the department of Computer Science, Ebonyi State University, Abakaliki."),
    ]),
    ...signature([run("("), fill("[TO FILL: Supervisor's Name]", false), run(")")]),
    ...signature([run("("), fill("[TO FILL: Name of the Head of Department]", false), run(")")]),

    matterHeading("APPROVAL"),
    statement([
      run("This is to certify that this research work entitled ‘"),
      title,
      run("’ carried out by ("),
      fill(STUDENT),
      run(") With Reg. No ("),
      fill(REG_NO),
      run(
        ") has been verified and approved by Department of Computer Science for the award of Bachelor of Science Degree (B. Sc.) in Computer Science. Ebonyi State University Abakaliki.",
      ),
    ]),
    ...signature([run("(Supervisor)")]),
    ...signature([run("(Head of Department)")]),
    ...signature([run("(External Examiner)")]),

    matterHeading("ACKNOWLEDGEMENT"),
    statement([
      fill(
        "[TO FILL: Thank God; your supervisor by name; the Head of Department and lecturers of the Department of Computer Science; any EBSU office staff who answered your questions; classmates who tested the chatbot; and your family. Keep it to one page.]",
        false,
      ),
    ]),

    matterHeading("DEDICATION"),
    statement([fill("[TO FILL: Dedicate the work, for example to God and to your family. One or two sentences.]", false)], AlignmentType.CENTER),

    // One paragraph, single line spacing (department's instruction).
    matterHeading("ABSTRACT"),
    new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { before: 0, after: 0, line: 240, lineRule: AUTO }, children: [run(abstractText)] }),

    matterHeading("TABLE OF CONTENT"),
    new TableOfContents("Table of Content", { hyperlink: true, headingStyleRange: "2-3" }),
    matterHeading("LIST OF TABLES"),
    new TableOfContents("List of Tables", { hyperlink: true }),
    matterHeading("LIST OF FIGURES"),
    new TableOfContents("List of Figures", { hyperlink: true }),
  ];
}

module.exports = { titlePage, preliminaries };
