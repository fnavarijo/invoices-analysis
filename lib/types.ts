export interface FELLineItem {
  Archivo: string
  FechaEmision: string
  Tipo: string
  NombreEmisor: string
  NITEmisor: string
  NombreReceptor: string
  '#No': number
  'B/S': string
  Cantidad: number
  Descripcion: string
  'P. Unitario': number
  Descuentos: number
  'Otros Descuentos': number
  Impuestos: number
  IVA: number
  Total: number
  GranTotal: number
}

export interface ParseResult {
  items: FELLineItem[]
  errors: { filename: string; message: string }[]
}
