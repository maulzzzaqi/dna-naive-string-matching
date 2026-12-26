package benchmark

import (
	"fmt"
	"math"
	"sort"
	"strings"
	"time"

	"tubes-aka-backend/internal/algorithm"
	"tubes-aka-backend/internal/dataset"
)

type Request struct {
	Dataset    string `json:"dataset"`     // nama file, misal "homo_sapiens_mt.fasta"
	Scenario   string `json:"scenario"`    // "average", "best", atau "worst"
	Method     string `json:"method"`      // "iterative", "recursive", atau "both"
	Marker     string `json:"marker"`      // pola DNA, misal "TATAAA"
	InputSizes []int  `json:"input_sizes"` // misal [10, 100, 500, 1000, 5000, 10000]
	Runs       int    `json:"runs"`        // pengulangan minimum per n
}

type SizeResult struct {
	InputSize       int      `json:"input_size"`
	PatternLength   int      `json:"pattern_length"`
	MatchCount      int      `json:"match_count"`
	Comparisons     int      `json:"comparisons"`
	IterativeTimeUs *float64 `json:"iterative_time_us"`
	RecursiveTimeUs *float64 `json:"recursive_time_us"`
	SampleMatches   []int    `json:"sample_matches"`
}

type Response struct {
	Dataset         string       `json:"dataset"`
	Scenario        string       `json:"scenario"`
	Method          string       `json:"method"`
	EffectiveMarker string       `json:"effective_marker"`
	Runs            int          `json:"runs"`
	Results         []SizeResult `json:"results"`
}

func Run(req Request, rawDNA string) (*Response, error) {
	method := strings.ToLower(strings.TrimSpace(req.Method))
	if method != "iterative" && method != "recursive" && method != "both" {
		return nil, fmt.Errorf("method tidak valid: gunakan 'iterative', 'recursive', atau 'both'")
	}

	if len(req.InputSizes) == 0 {
		return nil, fmt.Errorf("input_sizes tidak boleh kosong")
	}

	runs := req.Runs
	if runs <= 0 {
		runs = 5
	}
	if runs > 30 {
		runs = 30
	}

	sizes := uniqueSortedInts(req.InputSizes)
	results := make([]SizeResult, 0, len(sizes))
	effectiveMarker := strings.ToUpper(strings.TrimSpace(req.Marker))

	for _, n := range sizes {
		if n > 100000 {
			return nil, fmt.Errorf("ukuran input n (%d) melebihi batas aman 100.000", n)
		}

		text, pattern, err := dataset.PrepareScenario(req.Scenario, rawDNA, n, req.Marker)
		if err != nil {
			return nil, err
		}
		effectiveMarker = pattern

		var (
			hasil       []int
			jmlHasil    int
			jmlBanding  int
			iterTimePtr *float64
			rekTimePtr  *float64
		)

		if method == "iterative" || method == "both" {
			avgUs := measureAvgUs(runs, func() {
				algorithm.NaiveMatchIteratif(text, pattern, len(text), len(pattern), &hasil, &jmlHasil, &jmlBanding)
			})
			iterTimePtr = &avgUs
		}

		if method == "recursive" || method == "both" {
			avgUs := measureAvgUs(runs, func() {
				algorithm.NaiveMatchRekursif(text, pattern, len(text), len(pattern), &hasil, &jmlHasil, &jmlBanding)
			})
			rekTimePtr = &avgUs
		}

		sample := hasil
		if len(sample) > 20 {
			sample = sample[:20]
		}

		results = append(results, SizeResult{
			InputSize:       n,
			PatternLength:   len(pattern),
			MatchCount:      jmlHasil,
			Comparisons:     jmlBanding,
			IterativeTimeUs: iterTimePtr,
			RecursiveTimeUs: rekTimePtr,
			SampleMatches:   sample,
		})
	}

	return &Response{
		Dataset:         req.Dataset,
		Scenario:        strings.ToLower(req.Scenario),
		Method:          method,
		EffectiveMarker: effectiveMarker,
		Runs:            runs,
		Results:         results,
	}, nil
}

// measureAvgUs mengukur rata-rata waktu eksekusi dalam mikrodetik secara adaptif
// agar hasil akurat meski eksekusi tunggal lebih cepat dari resolusi timer OS Windows.
func measureAvgUs(minRuns int, fn func()) float64 {
	// Warm-up 1x agar cache CPU stabil & hasil akhir terisi
	fn()

	const targetDuration = 30 * time.Millisecond
	const maxBatch = 1_000_000

	batch := minRuns
	if batch < 1 {
		batch = 1
	}

	for {
		start := time.Now()
		for i := 0; i < batch; i++ {
			fn()
		}
		elapsed := time.Since(start)

		if elapsed >= targetDuration || batch >= maxBatch {
			avgUs := float64(elapsed.Nanoseconds()) / float64(batch) / 1000.0
			return round4(avgUs)
		}

		if elapsed < time.Millisecond {
			batch *= 10
		} else {
			scale := int(targetDuration/elapsed) + 1
			if scale < 2 {
				scale = 2
			}
			if scale > 10 {
				scale = 10
			}
			batch *= scale
		}

		if batch > maxBatch {
			batch = maxBatch
		}
	}
}

func uniqueSortedInts(nums []int) []int {
	seen := make(map[int]bool)
	out := make([]int, 0, len(nums))
	for _, v := range nums {
		if !seen[v] {
			seen[v] = true
			out = append(out, v)
		}
	}
	sort.Ints(out)
	return out
}

func round4(val float64) float64 {
	return math.Round(val*10000) / 10000
}