import { useState } from 'react'

export default function JsonViewer({ data }) {
  const [isOpen, setIsOpen] = useState(true)
  const [copied, setCopied] = useState(false)

  const formattedJson = JSON.stringify(data, null, 2)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Abaikan jika browser memblokir clipboard
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Respons JSON Mentah (API)</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Output langsung dari endpoint <span className="font-mono text-emerald-400">POST /api/benchmark</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            {copied ? 'Tersalin!' : 'Salin JSON'}
          </button>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            {isOpen ? 'Sembunyikan' : 'Tampilkan'}
          </button>
        </div>
      </div>

      {isOpen && (
        <pre className="max-h-80 overflow-auto text-xs font-mono text-slate-300 bg-slate-950 border border-slate-800 p-4 rounded-lg">
          {formattedJson}
        </pre>
      )}
    </div>
  )
}