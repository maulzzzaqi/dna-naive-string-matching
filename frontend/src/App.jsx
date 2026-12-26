import { useEffect, useState } from 'react'
import ConfigForm from './components/ConfigForm'
import ResultTable from './components/ResultTable'
import TimeChart from './components/TimeChart'
import JsonViewer from './components/JsonViewer'

export default function App() {
  const [datasets, setDatasets] = useState([])
  const [selectedDataset, setSelectedDataset] = useState('')
  const [benchmarkData, setBenchmarkData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/datasets')
      .then((res) => {
        if (!res.ok) throw new Error('Gagal memuat daftar dataset')
        return res.json()
      })
      .then((data) => {
        setDatasets(data)
        if (data.length > 0) setSelectedDataset(data[0].name)
      })
      .catch((err) => setError(err.message))
  }, [])

  const handleRunBenchmark = async (payload) => {
    setIsLoading(true)
    setError('')
    try {
      const res = await fetch('/api/benchmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat menjalankan benchmark')
      }
      setBenchmarkData(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="space-y-1 text-center">
          <h1 className="text-2xl font-bold text-white">
            Analisis Kompleksitas Algoritma —{' '}
            <span className="text-emerald-400">DNA String Matching</span>
          </h1>
          <p className="text-sm text-slate-400">
            Perbandingan efisiensi algoritma Naive String Matching Iteratif vs Rekursif pada sekuens DNA (NCBI GenBank &amp; Kaggle).
          </p>
        </header>

        <ConfigForm
          datasets={datasets}
          selectedDataset={selectedDataset}
          onSelectDataset={setSelectedDataset}
          onRunBenchmark={handleRunBenchmark}
          isLoading={isLoading}
        />

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        )}

        {benchmarkData && (
          <div className="space-y-6">
            <TimeChart data={benchmarkData} />
            <ResultTable data={benchmarkData} />
            <JsonViewer data={benchmarkData} />
          </div>
        )}
      </div>
    </div>
  )
}