'use server'
import { verifySession } from '@/lib/dal'
import { parseXMLFiles } from '@/lib/xml-parser'
import type { ParseResult } from '@/lib/types'

export async function parseUploadedFiles(formData: FormData): Promise<ParseResult> {
  await verifySession()

  const rawFiles = formData.getAll('files')
  const files = await Promise.all(
    rawFiles
      .filter((f): f is File => f instanceof File && f.size > 0)
      .map(async (file) => ({
        name: file.name,
        content: await file.text(),
      }))
  )

  return parseXMLFiles(files)
}
