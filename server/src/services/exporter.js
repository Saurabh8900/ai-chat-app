import { Document, Packer, Paragraph, TextRun } from "docx";
import PDFDocument from "pdfkit";

export function createPdf(chat) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 48 });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.fontSize(20).text(chat.title, { underline: true });
    doc.moveDown();

    chat.messages.forEach((message) => {
      doc.fontSize(11).fillColor("#64748b").text(message.role.toUpperCase());
      doc.fillColor("#111827").fontSize(12).text(message.content || " ");
      doc.moveDown();
    });

    doc.end();
  });
}

export async function createDocx(chat) {
  const children = [
    new Paragraph({
      children: [new TextRun({ text: chat.title, bold: true, size: 34 })]
    })
  ];

  chat.messages.forEach((message) => {
    children.push(
      new Paragraph({
        spacing: { before: 240 },
        children: [new TextRun({ text: message.role.toUpperCase(), bold: true })]
      }),
      new Paragraph({
        children: [new TextRun(message.content || " ")]
      })
    );
  });

  const document = new Document({ sections: [{ children }] });
  return Packer.toBuffer(document);
}
