const OCP_LINE =
  /^\s*(\d{6})\s+[A-Z0-9]+\s+(\d{13})\s+(.+?)\s+[—–-]\s+\S+\s+(\d+)\s+(\d+)\s+(\d+)\b/

const WIN_LINE =
  /^\s*(?:(\d{5})\s+(\d{7})\s+(\d)|(\d{7,13}))\s+(.+?)\s+(\d+)\s+(\d+)\s*$/

export function parseOcpLines(lines) {
  const byCode = new Map()
  let rowCount = 0

  for (const line of lines) {
    const match = OCP_LINE.exec(line)
    if (!match) continue
    const code = match[2]
    const name = match[3].replace(/\s+/g, ' ').trim()
    const delivered = Number(match[5])
    rowCount += 1
    const current = byCode.get(code) ?? { code, name, delivered: 0, rows: 0 }
    current.delivered += delivered
    current.rows += 1
    current.name = name
    byCode.set(code, current)
  }

  return { byCode, rowCount }
}

export function parseWinLines(lines) {
  const byCode = new Map()
  let rowCount = 0

  for (const line of lines) {
    const match = WIN_LINE.exec(line)
    if (!match) continue
    const code = match[4] ?? `${match[1]}${match[2]}${match[3]}`
    const name = match[5].replace(/\s+/g, ' ').trim()
    const ordered = Number(match[6])
    const received = Number(match[7])
    rowCount += 1
    const current = byCode.get(code) ?? {
      code,
      name,
      ordered: 0,
      received: 0,
      rows: 0,
    }
    current.ordered += ordered
    current.received += received
    current.rows += 1
    current.name = name
    byCode.set(code, current)
  }

  return { byCode, rowCount }
}

export function compareDocuments(ocpLines, winLines) {
  const ocp = parseOcpLines(ocpLines)
  const win = parseWinLines(winLines)
  const codes = new Set([...ocp.byCode.keys(), ...win.byCode.keys()])
  const diffs = []

  for (const code of codes) {
    const ocpRow = ocp.byCode.get(code)
console.log("ocpRow : " + JSON.stringify(ocpRow))
    const winRow = win.byCode.get(code)
    const delivered = ocpRow?.delivered ?? 0
    const received = winRow?.received ?? 0
    if (delivered === received) continue
    diffs.push({
      code,
      name: ocpRow?.name || winRow?.name || '',
      delivered,
      received,
      delta: received - delivered,
      inOcp: Boolean(ocpRow),
      inWin: Boolean(winRow),
    })
  }

  diffs.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || a.name.localeCompare(b.name, 'fr'))

  return {
    ocpRowCount: ocp.rowCount,
    winRowCount: win.rowCount,
    ocpCodeCount: ocp.byCode.size,
    winCodeCount: win.byCode.size,
    diffs,
  }
}
