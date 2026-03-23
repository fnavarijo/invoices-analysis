import { verifySession } from '@/lib/dal'
import { buildWorkbook } from '@/lib/excel-export'
import type { FELLineItem } from '@/lib/types'

export async function POST(request: Request) {
  await verifySession()

  const { items } = (await request.json()) as { items: FELLineItem[] }
  const buffer = await buildWorkbook(items)

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="recepciones.xlsx"',
    },
  })
}
