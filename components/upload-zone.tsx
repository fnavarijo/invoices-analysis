'use client';
import { useRef, useState, DragEvent } from 'react';
import { useRouter } from 'next/navigation';
import { parseUploadedFiles } from '@/app/actions/xml';
import { useDashboard } from '@/app/dashboard/context';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Text } from '@/components/ui/text';

export function UploadZone() {
  const { setItems } = useDashboard();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<{ filename: string; message: string }[]>(
    [],
  );
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  function onFileChange(files: FileList | null) {
    if (!files) return;
    setSelectedFiles(Array.from(files).filter((f) => f.name.endsWith('.xml') || f.name.endsWith('.zip')));
    setErrors([]);
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function onDragLeave() {
    setDragging(false);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    onFileChange(e.dataTransfer.files);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFiles.length) return;
    setPending(true);
    setErrors([]);

    const formData = new FormData();
    for (const file of selectedFiles) formData.append('files', file);

    try {
      const result = await parseUploadedFiles(formData);
      setItems(result.items);
      if (result.errors.length) setErrors(result.errors);
      if (result.items.length > 0) router.push('/dashboard/table');
    } catch (err) {
      setErrors([{ filename: 'unknown', message: String(err) }]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Text size="h1">Upload XML Invoices</Text>
      <form onSubmit={handleSubmit} className="mt-4">
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-colors ${
            dragging
              ? 'border-primary bg-primary/5'
              : 'border-border bg-card hover:border-primary/50 hover:bg-muted/30'
          }`}
        >
          <p className="text-4xl mb-3">📂</p>
          <p className="font-medium">Drop XML or ZIP files here or click to browse</p>
          <p className="text-sm text-muted-foreground mt-1">
            Accepts .xml FEL invoice files or .zip archives containing them
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".xml,.zip"
            multiple
            className="hidden"
            onChange={(e) => onFileChange(e.target.files)}
          />
        </div>

        {selectedFiles.length > 0 && (
          <ul className="mt-4 space-y-1">
            {selectedFiles.map((f) => (
              <li
                key={f.name}
                className="text-sm text-muted-foreground flex items-center gap-2"
              >
                <span className="text-green-500">✓</span> {f.name}
              </li>
            ))}
          </ul>
        )}

        {selectedFiles.length > 0 && (
          <Button type="submit" disabled={pending} className="mt-4 w-full">
            {pending
              ? `Processing ${selectedFiles.length} file(s)…`
              : `Process ${selectedFiles.length} file(s)`}
          </Button>
        )}
      </form>

      {errors.length > 0 && (
        <Alert variant="destructive" className="mt-4">
          <AlertTitle>Some files could not be parsed</AlertTitle>
          <AlertDescription>
            <ul className="mt-1 space-y-0.5">
              {errors.map((e) => (
                <li key={e.filename}>
                  <span className="font-mono">{e.filename}</span>: {e.message}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
