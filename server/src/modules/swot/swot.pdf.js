const PDFDocument = require('pdfkit')

function addSection(doc, title, items, color) {
  doc
    .fillColor(color)
    .fontSize(14)
    .font('Helvetica-Bold')
    .text(title, { continued: false })
  doc.moveDown(0.4)
  doc.fillColor('#0f172a').fontSize(11).font('Helvetica')
  if (!items?.length) {
    doc.fillColor('#475569').text('—')
  } else {
    for (const it of items) doc.text(`• ${it}`)
  }
  doc.moveDown()
}

function buildSwotPdf({
  businessName,
  industry,
  goals,
  strengths,
  weaknesses,
  opportunities,
  threats,
  createdAt,
}) {
  const doc = new PDFDocument({ size: 'A4', margin: 48 })

  doc.fillColor('#0f172a').fontSize(20).font('Helvetica-Bold').text('SWOT Report')
  doc.moveDown(0.6)

  doc
    .fontSize(12)
    .font('Helvetica')
    .fillColor('#0f172a')
    .text(`Business: `, { continued: true })
    .font('Helvetica-Bold')
    .text(businessName || '—')
  doc.font('Helvetica').text(`Industry: ${industry || '—'}`)
  doc.fillColor('#475569').fontSize(10).text(`Generated: ${new Date(createdAt || Date.now()).toLocaleString()}`)

  doc.moveDown()
  doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('Goals')
  doc.moveDown(0.3)
  doc.fillColor('#0f172a').fontSize(11).font('Helvetica').text(goals || '—')

  doc.moveDown()
  doc.fontSize(14).font('Helvetica-Bold').fillColor('#0f172a').text('SWOT Matrix')
  doc.moveDown(0.5)

  addSection(doc, 'Strengths', strengths, '#2563eb')
  addSection(doc, 'Weaknesses', weaknesses, '#b45309')
  addSection(doc, 'Opportunities', opportunities, '#059669')
  addSection(doc, 'Threats', threats, '#dc2626')

  doc.moveDown(0.5)
  doc.fillColor('#94a3b8').fontSize(9).text('Analysis Hub • SWOT module', { align: 'center' })

  return doc
}

module.exports = { buildSwotPdf }

