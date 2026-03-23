'use server'
import { unzipSync } from 'fflate'
import { verifySession } from '@/lib/dal'
import { parseXMLFiles } from '@/lib/xml-parser'
import type { ParseResult } from '@/lib/types'

async function extractFiles(file: File): Promise<{ name: string; content: string }[]> {
  if (file.name.endsWith('.zip')) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const entries = unzipSync(bytes)
    const decoder = new TextDecoder('utf-8')
    return Object.entries(entries)
      .filter(([name]) => name.endsWith('.xml') && !name.startsWith('__MACOSX'))
      .map(([name, data]) => ({
        name: name.split('/').pop() ?? name,
        content: decoder.decode(data),
      }))
  }
  return [{ name: file.name, content: await file.text() }]
}

export async function parseUploadedFiles(formData: FormData): Promise<ParseResult> {
  await verifySession()

  const rawFiles = formData.getAll('files')
  const fileGroups = await Promise.all(
    rawFiles
      .filter((f): f is File => f instanceof File && f.size > 0)
      .map(extractFiles)
  )

  return parseXMLFiles(fileGroups.flat())
}
