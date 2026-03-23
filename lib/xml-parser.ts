import { XMLParser } from 'fast-xml-parser'
import type { FELLineItem, ParseResult } from './types'

// removeNSPrefix strips "dte:" from all element names, making both XML variants
// (root xmls/ with many namespace declarations and el-nuevo/ with minimal ones)
// parse to the same object shape — no special-casing needed.
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
  isArray: (name) => name === 'Item' || name === 'Impuesto',
  parseAttributeValue: true,
  parseTagValue: true,
})

function parseFloat0(val: unknown): number {
  if (val === null || val === undefined) return 0
  const n = parseFloat(String(val))
  return isNaN(n) ? 0 : n
}

function parseOneXML(xmlString: string, filename: string): FELLineItem[] {
  const obj = parser.parse(xmlString)

  const datosEmision =
    obj?.GTDocumento?.SAT?.DTE?.DatosEmision

  if (!datosEmision) {
    throw new Error('Could not find DatosEmision element — is this a valid FEL XML?')
  }

  const general = datosEmision.DatosGenerales ?? {}
  const emisor = datosEmision.Emisor ?? {}
  const receptor = datosEmision.Receptor ?? {}
  const totales = datosEmision.Totales ?? {}
  const items: unknown[] = datosEmision.Items?.Item ?? []

  const fechaEmision: string = general['@_FechaHoraEmision'] ?? ''
  const tipo: string = general['@_Tipo'] ?? ''
  const nombreEmisor: string = emisor['@_NombreEmisor'] ?? ''
  const nitEmisor: string = String(emisor['@_NITEmisor'] ?? '')
  const nombreReceptor: string = receptor['@_NombreReceptor'] ?? ''
  const granTotal: number = parseFloat0(totales.GranTotal)

  return items.map((raw: unknown) => {
    const item = raw as Record<string, unknown>
    const impuesto = (
      (item.Impuestos as Record<string, unknown>)?.Impuesto as unknown[]
    )?.[0] as Record<string, unknown> | undefined

    return {
      Archivo: filename,
      FechaEmision: fechaEmision,
      Tipo: tipo,
      NombreEmisor: nombreEmisor,
      NITEmisor: nitEmisor,
      NombreReceptor: nombreReceptor,
      '#No': Number(item['@_NumeroLinea'] ?? 0),
      'B/S': String(item['@_BienOServicio'] ?? ''),
      Cantidad: parseFloat0(item.Cantidad),
      Descripcion: String(item.Descripcion ?? '').replace(/\n/g, ' ').trim(),
      'P. Unitario': parseFloat0(item.PrecioUnitario),
      Descuentos: parseFloat0(item.Descuento),
      // OtrosDescuento is absent in el-nuevo files — default to 0
      'Otros Descuentos': parseFloat0(item.OtrosDescuento),
      Impuestos: parseFloat0(impuesto?.MontoGravable),
      IVA: parseFloat0(impuesto?.MontoImpuesto),
      Total: parseFloat0(item.Total),
      GranTotal: granTotal,
    }
  })
}

export function parseXMLFiles(
  files: { name: string; content: string }[]
): ParseResult {
  const items: FELLineItem[] = []
  const errors: { filename: string; message: string }[] = []

  for (const file of files) {
    try {
      const rows = parseOneXML(file.content, file.name)
      items.push(...rows)
    } catch (err) {
      errors.push({
        filename: file.name,
        message: err instanceof Error ? err.message : String(err),
      })
    }
  }

  return { items, errors }
}
