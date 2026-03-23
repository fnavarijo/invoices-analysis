import ExcelJS from 'exceljs'
import type { FELLineItem } from './types'

const COLUMNS: (keyof FELLineItem)[] = [
  '#No',
  'B/S',
  'Cantidad',
  'Descripcion',
  'P. Unitario',
  'Descuentos',
  'Otros Descuentos',
  'Total',
  'Impuestos',
  'IVA',
  'Archivo',
  'FechaEmision',
  'NombreEmisor',
  'NITEmisor',
  'NombreReceptor',
  'GranTotal',
]

export async function buildWorkbook(items: FELLineItem[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Recepciones')

  sheet.columns = COLUMNS.map((key) => ({
    header: key,
    key,
    width: key === 'Descripcion' ? 40 : key === 'NombreEmisor' || key === 'NombreReceptor' ? 30 : 18,
  }))

  // Bold header row
  sheet.getRow(1).font = { bold: true }

  for (const item of items) {
    sheet.addRow(COLUMNS.map((key) => item[key]))
  }

  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer)
}
