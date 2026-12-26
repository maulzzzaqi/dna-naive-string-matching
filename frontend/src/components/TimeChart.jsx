import { useRef, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function TimeChart({ data }) {
  const chartRef = useRef(null)
  const [scaleType, setScaleType] = useState('linear') // 'linear' | 'logarithmic'
  const [lightTheme, setLightTheme] = useState(false)

  const { results, scenario, effective_marker } = data
  const labels = results.map((r) => r.input_size.toLocaleString('id-ID'))

  const hasIterative = results.some((r) => r.iterative_time_us !== null)
  const hasRecursive = results.some((r) => r.recursive_time_us !== null)

  const datasets = []
  if (hasIterative) {
    datasets.push({
      label: 'Iteratif (µs)',
      data: results.map((r) => r.iterative_time_us),
      borderColor: lightTheme ? '#059669' : '#34d399',
      backgroundColor: lightTheme ? '#059669' : '#34d399',
      borderWidth: 2.5,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.2,
    })
  }
  if (hasRecursive) {
    datasets.push({
      label: 'Rekursif (µs)',
      data: results.map((r) => r.recursive_time_us),
      borderColor: lightTheme ? '#d97706' : '#fbbf24',
      backgroundColor: lightTheme ? '#d97706' : '#fbbf24',
      borderWidth: 2.5,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.2,
    })
  }

  const textColor = lightTheme ? '#1e293b' : '#cbd5e1'
  const gridColor = lightTheme ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.12)'

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: textColor,
          usePointStyle: true,
          padding: 16,
        },
      },
      title: {
        display: true,
        text: `Running Time Naive String Matching — ${scenario.toUpperCase()} CASE (Marker: ${effective_marker})`,
        color: textColor,
        font: { size: 14, weight: '600' },
        padding: { bottom: 12 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(4)} µs`,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Ukuran Input DNA (n karakter)',
          color: textColor,
          font: { weight: '600' },
        },
        ticks: { color: textColor },
        grid: { color: gridColor },
      },
      y: {
        type: scaleType,
        beginAtZero: scaleType === 'linear',
        title: {
          display: true,
          text: `Waktu Eksekusi (µs)${scaleType === 'logarithmic' ? ' [Skala Log]' : ''}`,
          color: textColor,
          font: { weight: '600' },
        },
        ticks: { color: textColor },
        grid: { color: gridColor },
      },
    },
  }

  const handleDownloadPNG = () => {
    const chart = chartRef.current
    if (!chart) return

    // Gambar ulang ke canvas sementara dengan background solid agar tidak transparan
    const srcCanvas = chart.canvas
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = srcCanvas.width
    tempCanvas.height = srcCanvas.height

    const ctx = tempCanvas.getContext('2d')
    ctx.fillStyle = lightTheme ? '#ffffff' : '#0f172a'
    ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height)
    ctx.drawImage(srcCanvas, 0, 0)

    const link = document.createElement('a')
    link.download = `grafik_${scenario}_${effective_marker}.png`
    link.href = tempCanvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">Visualisasi Grafik Running Time</h2>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScaleType((s) => (s === 'linear' ? 'logarithmic' : 'linear'))}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            Skala: {scaleType === 'linear' ? 'Linear' : 'Logaritmik'}
          </button>

          <button
            type="button"
            onClick={() => setLightTheme((v) => !v)}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            Tema: {lightTheme ? 'Terang (Laporan)' : 'Gelap'}
          </button>

          <button
            type="button"
            onClick={handleDownloadPNG}
            className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition cursor-pointer"
          >
            Unduh PNG
          </button>
        </div>
      </div>

      <div
        className={`h-80 md:h-96 p-4 rounded-lg border transition-colors ${
          lightTheme
            ? 'bg-white border-slate-300'
            : 'bg-slate-950 border-slate-800'
        }`}
      >
        <Line ref={chartRef} data={{ labels, datasets }} options={options} />
      </div>
    </div>
  )
}