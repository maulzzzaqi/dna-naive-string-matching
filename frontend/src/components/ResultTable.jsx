export default function ResultTable({ data }) {
  const { results, effective_marker, scenario, dataset, runs } = data

  const handleExportCSV = () => {
    const headers = [
      'Input Size (n)',
      'Panjang Marker (m)',
      'Jumlah Match',
      'Jumlah Perbandingan',
      'Iteratif (us)',
      'Rekursif (us)',
      'Rasio (Rek/Iter)',
    ]

    const rows = results.map((r) => {
      const ratio =
        r.iterative_time_us && r.recursive_time_us
          ? (r.recursive_time_us / r.iterative_time_us).toFixed(2)
          : ''
      return [
        r.input_size,
        r.pattern_length,
        r.match_count,
        r.comparisons,
        r.iterative_time_us ?? '',
        r.recursive_time_us ?? '',
        ratio,
      ].join(',')
    })

    const csvContent = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `benchmark_${scenario}_${effective_marker}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  // Ambil sampel indeks kemunculan dari ukuran input terbesar
  const largestResult = results[results.length - 1]

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Tabel Perbandingan Running Time</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Skenario: <span className="text-slate-200 uppercase font-medium">{scenario}</span>
            {scenario === 'average' && (
              <>
                {' '}· Dataset: <span className="text-slate-200">{dataset}</span>
              </>
            )}
            {' '}· Marker Efektif:{' '}
            <span className="font-mono text-emerald-400">{effective_marker}</span> · Min. Runs:{' '}
            <span className="text-slate-200">{runs}x</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
        >
          Ekspor CSV
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-950 text-slate-300 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Ukuran Input (n)</th>
              <th className="px-4 py-3">Match</th>
              <th className="px-4 py-3">Perbandingan</th>
              <th className="px-4 py-3 text-emerald-400">Iteratif (µs)</th>
              <th className="px-4 py-3 text-amber-400">Rekursif (µs)</th>
              <th className="px-4 py-3">Rasio (Rek / Iter)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-mono text-xs md:text-sm">
            {results.map((row) => {
              const hasBoth =
                row.iterative_time_us !== null &&
                row.recursive_time_us !== null &&
                row.iterative_time_us > 0
              const ratio = hasBoth
                ? (row.recursive_time_us / row.iterative_time_us).toFixed(2)
                : null

              return (
                <tr key={row.input_size} className="hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 text-white font-semibold">
                    {row.input_size.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-2.5 text-slate-300">
                    {row.match_count.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-2.5 text-slate-300">
                    {row.comparisons.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-2.5 text-emerald-300">
                    {row.iterative_time_us !== null ? row.iterative_time_us.toFixed(4) : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-amber-300">
                    {row.recursive_time_us !== null ? row.recursive_time_us.toFixed(4) : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-slate-300">
                    {ratio ? `${ratio}x` : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Info lokasi kemunculan marker untuk n terbesar */}
      {largestResult && (
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 text-xs">
          <span className="text-slate-400">
            Lokasi indeks kemunculan pada n = {largestResult.input_size.toLocaleString('id-ID')}:{' '}
          </span>
          {largestResult.sample_matches && largestResult.sample_matches.length > 0 ? (
            <span className="font-mono text-emerald-300">
              [{largestResult.sample_matches.join(', ')}
              {largestResult.match_count > largestResult.sample_matches.length
                ? `, ... (+${largestResult.match_count - largestResult.sample_matches.length} lainnya)`
                : ''}
              ]
            </span>
          ) : (
            <span className="text-slate-500 italic">Tidak ditemukan kecocokan pada rentang ini.</span>
          )}
        </div>
      )}
    </div>
  )
}