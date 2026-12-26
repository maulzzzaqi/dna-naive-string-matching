import { useState } from 'react'

const SIZE_PRESETS = [
  { label: 'Ringkas (100–10K)', value: '100, 500, 1000, 2500, 5000, 10000' },
  { label: 'Detail (10–10K)', value: '10, 50, 100, 500, 1000, 2500, 5000, 7500, 10000' },
  { label: 'Besar (1K–50K)', value: '1000, 5000, 10000, 20000, 35000, 50000' },
]

const MARKER_PRESETS = ['TATAAA', 'ATGCCC', 'GGCCGGCC', 'AATTCCGGTTAA']

export default function ConfigForm({
  datasets,
  selectedDataset,
  onSelectDataset,
  onRunBenchmark,
  isLoading,
}) {
  const [scenario, setScenario] = useState('average')
  const [method, setMethod] = useState('both')
  const [marker, setMarker] = useState('TATAAA')
  const [sizesInput, setSizesInput] = useState('100, 500, 1000, 2500, 5000, 10000')
  const [runs, setRuns] = useState(5)
  const [formError, setFormError] = useState('')

  const activeDatasetInfo = datasets.find((d) => d.name === selectedDataset)

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')

    const cleanMarker = marker.trim().toUpperCase().replace(/[^ATCGN]/g, '')
    if (!cleanMarker) {
      setFormError('Marker DNA harus berisi huruf basa yang valid (A, T, C, G, atau N).')
      return
    }

    const parsedSizes = sizesInput
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n > 0)

    if (parsedSizes.length === 0) {
      setFormError('Masukkan minimal satu ukuran input n yang valid (pisahkan dengan koma).')
      return
    }

    if (scenario === 'average' && activeDatasetInfo) {
      const maxSize = Math.max(...parsedSizes)
      if (maxSize > activeDatasetInfo.length) {
        setFormError(
          `Ukuran n (${maxSize.toLocaleString('id-ID')}) melebihi panjang ${activeDatasetInfo.name} (${activeDatasetInfo.length.toLocaleString('id-ID')} bp).`
        )
        return
      }
    }

    onRunBenchmark({
      dataset: selectedDataset,
      scenario,
      method,
      marker: cleanMarker,
      input_sizes: parsedSizes,
      runs: Number(runs) || 5,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-lg font-semibold text-white">Konfigurasi Pengujian</h2>
        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          Naive String Matching
        </span>
      </div>

      {/* Baris 1: Dataset & Skenario */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Dataset DNA (Average Case)
          </label>
          <select
            value={selectedDataset}
            onChange={(e) => onSelectDataset(e.target.value)}
            disabled={scenario !== 'average' || datasets.length === 0}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 disabled:opacity-50"
          >
            {datasets.map((ds) => (
              <option key={ds.name} value={ds.name}>
                {ds.name} ({ds.length.toLocaleString('id-ID')} bp)
              </option>
            ))}
          </select>
          {scenario !== 'average' && (
            <p className="text-xs text-slate-400 mt-1">
              Skenario {scenario === 'best' ? 'Best' : 'Worst'} Case membangkitkan sekuens otomatis sesuai teori.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Skenario Uji
          </label>
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="average">Average Case — DNA Asli (Θ(n))</option>
            <option value="best">Best Case — Mismatch Awal (Ω(n))</option>
            <option value="worst">Worst Case — Repetitif (O(n·m))</option>
          </select>
        </div>
      </div>

      {/* Baris 2: Metode Algoritma */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Metode Algoritma
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'both', label: 'Keduanya (Bandingkan)' },
            { id: 'iterative', label: 'Iteratif Saja' },
            { id: 'recursive', label: 'Rekursif Saja' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMethod(opt.id)}
              className={`py-2 px-3 rounded-lg text-sm font-medium border transition cursor-pointer ${
                method === opt.id
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Baris 3: Marker & Pengulangan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Pola Subsekuens / Marker DNA (m = {marker.trim().length})
          </label>
          <input
            type="text"
            value={marker}
            onChange={(e) => setMarker(e.target.value.toUpperCase())}
            placeholder="Contoh: TATAAA"
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono tracking-wider text-slate-100 focus:outline-none focus:border-emerald-500"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {MARKER_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setMarker(preset)}
                className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Min. Pengulangan
          </label>
          <input
            type="number"
            min={1}
            max={30}
            value={runs}
            onChange={(e) => setRuns(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
          />
          <p className="text-xs text-slate-400 mt-1">Rata-rata adaptif (1–30)</p>
        </div>
      </div>

      {/* Baris 4: Variasi Input Size */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Variasi Ukuran Input n (pisahkan dengan koma, maks 100.000)
        </label>
        <input
          type="text"
          value={sizesInput}
          onChange={(e) => setSizesInput(e.target.value)}
          placeholder="100, 500, 1000, 5000, 10000"
          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {SIZE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setSizesInput(preset.value)}
              className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {formError && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {formError}
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-semibold text-sm transition cursor-pointer"
      >
        {isLoading ? 'Menjalankan Benchmark di Server Go...' : 'Jalankan Benchmark'}
      </button>
    </form>
  )
}