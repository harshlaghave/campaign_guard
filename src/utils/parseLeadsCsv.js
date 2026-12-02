import Papa from 'papaparse'

export function parseLeadsCsv(file) {
  return new Promise((resolve, reject) => {
    if (!file || file.size === 0) {
      reject(new Error('This CSV is empty. Add a header row and at least one lead, then try again.'))
      return
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(),
      complete: (result) => {
        const structuralError = result.errors.find(
          (error) => !['TooFewFields', 'UndetectableDelimiter'].includes(error.code),
        )
        if (structuralError) {
          reject(new Error(`CSV parsing stopped: ${structuralError.message} Check the file format and try again.`))
          return
        }

        const headers = result.meta.fields || []
        if (headers.length === 0) {
          reject(new Error('This CSV has no column headings. Add a header row and try again.'))
          return
        }

        const rows = result.data.filter((row) =>
          Object.values(row).some((value) => String(value || '').trim()),
        )

        if (rows.length === 0) {
          reject(new Error('This CSV has headings but no lead records. Add at least one row and try again.'))
          return
        }

        const importId = Date.now()
        const leads = rows.map((fields, index) => ({
          id: `csv-${importId}-${index + 1}`,
          fields,
          excluded: false,
        }))

        resolve({ headers, leads })
      },
      error: (error) => {
        reject(new Error(`Could not read this CSV. ${error.message}`))
      },
    })
  })
}
