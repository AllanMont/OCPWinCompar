import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

function lineKey(y) {
  return Math.round(y * 2) / 2
}

export function itemsToLines(items) {
  const rows = new Map()
  for (const item of items) {
    if (!item.str || !item.str.trim()) continue
    const x = item.transform[4]
    const y = item.transform[5]
    const key = lineKey(y)
    const row = rows.get(key) ?? []
    row.push({ x, str: item.str })
    rows.set(key, row)
  }
  return [...rows.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([, parts]) =>
      parts
        .sort((a, b) => a.x - b.x)
        .map((part) => part.str.trim())
        .filter(Boolean)
        .join(' '),
    )
}

export async function extractPdfLines(data) {
  const loadingTask = getDocument({ data, useSystemFonts: true })
  const doc = await loadingTask.promise
  const lines = []

  try {
    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
      const page = await doc.getPage(pageNumber)
      const content = await page.getTextContent()
      lines.push(...itemsToLines(content.items))
    }
    return lines
  } finally {
    await doc.cleanup?.()
    await loadingTask.destroy?.()
  }
}