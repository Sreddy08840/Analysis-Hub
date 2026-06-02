import { UploadCloud } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import clsx from 'clsx'

export function UploadDropzone({
  disabled,
  onFile,
}: {
  disabled?: boolean
  onFile: (file: File) => void
}) {
  const options = {
    multiple: false,
    disabled,
    maxSize: 10 * 1024 * 1024,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    onDropAccepted: (files: File[]) => {
      if (files[0]) onFile(files[0])
    },
  }

  // react-dropzone types sometimes clash with React 19 JSX types; runtime is fine.
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone(options as any)

  const rejectMsg = fileRejections[0]?.errors?.[0]?.message

  return (
    <div className="grid gap-2">
      <div
        {...(getRootProps() as any)}
        className={clsx(
          'group relative cursor-pointer rounded-2xl border border-white/30 bg-white/45 p-6 text-center shadow-sm backdrop-blur-xl transition',
          'ring-1 ring-slate-900/5 hover:bg-white/60',
          'dark:border-slate-700/40 dark:bg-slate-950/20 dark:ring-white/10 dark:hover:bg-slate-900/35',
          isDragActive && 'border-indigo-400/60 ring-indigo-500/20',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <input {...(getInputProps() as any)} />
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-700 ring-1 ring-indigo-500/20 dark:text-indigo-300">
          <UploadCloud className="h-6 w-6" />
        </div>
        <div className="mt-3 text-sm font-semibold">
          {isDragActive ? 'Drop your file to upload' : 'Drag & drop a CSV or Excel file'}
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          or click to browse • max 10MB
        </div>
      </div>

      {rejectMsg ? (
        <div className="text-sm text-rose-600 dark:text-rose-300">{rejectMsg}</div>
      ) : null}
    </div>
  )
}

