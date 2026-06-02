const PDFDocument = require('pdfkit')

function addList(doc, title, items, color) {
  doc.fillColor(color).font('Helvetica-Bold').fontSize(13).text(title)
  doc.moveDown(0.3)
  doc.fillColor('#0f172a').font('Helvetica').fontSize(11)
  if (!items?.length) {
    doc.fillColor('#475569').text('—')
  } else {
    for (const it of items) doc.text(`• ${it}`)
  }
  doc.moveDown()
}

function addFishbone(doc, fishbone) {
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(13).text('Fishbone (Ishikawa) categories')
  doc.moveDown(0.3)
  doc.font('Helvetica').fontSize(10).fillColor('#0f172a')
  for (const [k, arr] of Object.entries(fishbone || {})) {
    doc.fillColor('#334155').font('Helvetica-Bold').text(k)
    doc.font('Helvetica').fillColor('#0f172a')
    if (!arr?.length) doc.fillColor('#64748b').text('—')
    else for (const it of arr) doc.text(`  • ${it}`)
    doc.moveDown(0.3)
  }
  doc.moveDown()
}

function addActionPlan(doc, items) {
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(13).text('Action plan')
  doc.moveDown(0.4)
  doc.font('Helvetica').fontSize(10).fillColor('#0f172a')
  if (!items?.length) {
    doc.fillColor('#64748b').text('—')
    doc.moveDown()
    return
  }
  for (const it of items) {
    doc
      .fillColor('#0f172a')
      .font('Helvetica-Bold')
      .text(it.title || '—', { continued: false })
    doc.font('Helvetica').fillColor('#475569').text(`Owner: ${it.owner || '—'}  •  Due: ${it.dueDate || '—'}  •  Priority: ${it.priority || '—'}`)
    doc.moveDown(0.4)
  }
  doc.moveDown()
}

function buildRcaPdf(report) {
  const doc = new PDFDocument({ size: 'A4', margin: 48 })

  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(20).text('Root Cause Analysis Report')
  doc.moveDown(0.6)
  doc.fillColor('#475569').font('Helvetica').fontSize(10).text(`Generated: ${new Date(report?.createdAt || Date.now()).toLocaleString()}`)
  doc.moveDown()

  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(13).text('Problem statement')
  doc.moveDown(0.3)
  doc.fillColor('#0f172a').font('Helvetica').fontSize(11).text(report.problemStatement || '—')
  doc.moveDown()

  addList(doc, 'Five Whys', report.fiveWhys || [], '#2563eb')
  addList(doc, 'Root causes', report.rootCauses || [], '#7c3aed')
  addList(doc, 'Recommendations', report.recommendations || [], '#059669')

  addFishbone(doc, report.fishbone || {})
  addActionPlan(doc, report.actionPlan || [])

  doc.fillColor('#94a3b8').fontSize(9).text('Analysis Hub • RCA module', { align: 'center' })
  return doc
}

module.exports = { buildRcaPdf }

