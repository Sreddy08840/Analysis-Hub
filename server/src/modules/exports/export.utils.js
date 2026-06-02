const PDFDocument = require('pdfkit')
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ImageRun } = require('docx')

function dataUrlToBuffer(dataUrl) {
  const s = String(dataUrl || '')
  const m = s.match(/^data:(.+);base64,(.*)$/)
  if (!m) return null
  return Buffer.from(m[2], 'base64')
}

function safeList(xs, max = 12) {
  return (Array.isArray(xs) ? xs : []).map((x) => String(x).trim()).filter(Boolean).slice(0, max)
}

function addPdfHeader(doc, title) {
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(18).text('Analysis Hub', { continued: true })
  doc.fillColor('#475569').font('Helvetica').fontSize(10).text('  •  Report export')
  doc.moveDown(0.6)
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(16).text(title)
  doc.moveDown(0.4)
  doc.fillColor('#64748b').font('Helvetica').fontSize(9).text(`Generated: ${new Date().toLocaleString()}`)
  doc.moveDown()
}

function addPdfSection(doc, title, body) {
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(12).text(title)
  doc.moveDown(0.3)
  doc.fillColor('#0f172a').font('Helvetica').fontSize(10).text(body || '—')
  doc.moveDown()
}

function addPdfBullets(doc, title, items) {
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(12).text(title)
  doc.moveDown(0.3)
  doc.fillColor('#0f172a').font('Helvetica').fontSize(10)
  const xs = safeList(items, 20)
  if (!xs.length) doc.fillColor('#64748b').text('—')
  else xs.forEach((x) => doc.text(`• ${x}`))
  doc.moveDown()
}

function addPdfTable(doc, title, columns, rows) {
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(12).text(title)
  doc.moveDown(0.4)
  doc.font('Helvetica').fontSize(9).fillColor('#0f172a')

  const colW = (doc.page.width - doc.page.margins.left - doc.page.margins.right) / columns.length
  const x0 = doc.page.margins.left
  let y = doc.y

  // header
  columns.forEach((c, i) => doc.text(String(c), x0 + i * colW, y, { width: colW, continued: false }))
  y += 14
  doc.moveTo(x0, y).lineTo(x0 + columns.length * colW, y).strokeColor('#e2e8f0').stroke()
  y += 6

  rows.slice(0, 18).forEach((r) => {
    columns.forEach((c, i) => {
      const v = r[c] == null ? '' : String(r[c])
      doc.text(v, x0 + i * colW, y, { width: colW })
    })
    y += 12
  })

  doc.y = y + 8
}

function addPdfImages(doc, title, images) {
  const imgs = Array.isArray(images) ? images : []
  if (!imgs.length) return
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(12).text(title)
  doc.moveDown(0.4)
  for (const img of imgs.slice(0, 6)) {
    const buf = dataUrlToBuffer(img.dataUrl)
    if (!buf) continue
    doc.fillColor('#475569').font('Helvetica').fontSize(9).text(img.name || 'Chart')
    doc.moveDown(0.2)
    try {
      doc.image(buf, { fit: [480, 260], align: 'center' })
      doc.moveDown()
    } catch {
      // ignore invalid images
    }
  }
  doc.moveDown()
}

function docxHeading(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_2 })
}

function docxParagraph(text) {
  return new Paragraph({ children: [new TextRun({ text: text || '—' })] })
}

function docxBullets(items) {
  return safeList(items, 20).map((x) => new Paragraph({ text: x, bullet: { level: 0 } }))
}

function docxTable(columns, rows) {
  const head = new TableRow({
    children: columns.map((c) => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: String(c), bold: true })] })] })),
  })
  const body = rows.slice(0, 18).map(
    (r) =>
      new TableRow({
        children: columns.map((c) =>
          new TableCell({
            children: [new Paragraph(String(r[c] ?? ''))],
          }),
        ),
      }),
  )

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [head, ...body],
  })
}

function docxImages(images) {
  const out = []
  for (const img of (images || []).slice(0, 6)) {
    const buf = dataUrlToBuffer(img.dataUrl)
    if (!buf) continue
    out.push(new Paragraph({ text: img.name || 'Chart' }))
    out.push(
      new Paragraph({
        children: [
          new ImageRun({
            data: buf,
            transformation: { width: 560, height: 300 },
          }),
        ],
      }),
    )
  }
  return out
}

async function buildDocxBuffer({ title, executiveSummary, sections, tables, images, ai }) {
  const children = [
    new Paragraph({ text: 'Analysis Hub', heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: title, heading: HeadingLevel.HEADING_2 }),
    new Paragraph({ text: `Generated: ${new Date().toLocaleString()}` }),
    new Paragraph(''),
    docxHeading('Executive summary'),
    docxParagraph(executiveSummary),
    new Paragraph(''),
  ]

  for (const s of sections) {
    children.push(docxHeading(s.title))
    if (s.kind === 'bullets') children.push(...docxBullets(s.items))
    else children.push(docxParagraph(s.body))
    children.push(new Paragraph(''))
  }

  for (const t of tables || []) {
    children.push(docxHeading(t.title))
    children.push(docxTable(t.columns, t.rows))
    children.push(new Paragraph(''))
  }

  if (images?.length) {
    children.push(docxHeading('Charts'))
    children.push(...docxImages(images))
    children.push(new Paragraph(''))
  }

  if (ai) {
    children.push(docxHeading('AI insights'))
    children.push(...docxBullets(ai.insights))
    children.push(docxHeading('AI recommendations'))
    children.push(...docxBullets(ai.recommendations))
    children.push(docxHeading('AI risk assessment'))
    children.push(...docxBullets(ai.riskAssessment))
  }

  const doc = new Document({ sections: [{ children }] })
  return Packer.toBuffer(doc)
}

function buildPdfBuffer({ title, executiveSummary, sections, tables, images, ai }) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 })
    const chunks = []
    doc.on('data', (c) => chunks.push(c))
    doc.on('end', () => resolve(Buffer.concat(chunks)))

    addPdfHeader(doc, title)
    addPdfSection(doc, 'Executive summary', executiveSummary)

    for (const s of sections) {
      if (s.kind === 'bullets') addPdfBullets(doc, s.title, s.items)
      else addPdfSection(doc, s.title, s.body)
    }

    for (const t of tables || []) addPdfTable(doc, t.title, t.columns, t.rows)
    addPdfImages(doc, 'Charts', images)

    if (ai) {
      addPdfBullets(doc, 'AI insights', ai.insights)
      addPdfBullets(doc, 'AI recommendations', ai.recommendations)
      addPdfBullets(doc, 'AI risk assessment', ai.riskAssessment)
    }

    doc.fillColor('#94a3b8').fontSize(9).text('Analysis Hub', { align: 'center' })
    doc.end()
  })
}

module.exports = { buildDocxBuffer, buildPdfBuffer }

