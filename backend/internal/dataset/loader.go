package dataset

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

// LoadDNAFromFile membaca file Kaggle TSV (.txt/.tsv) atau NCBI GenBank (.fasta/.fa)
// dan mengembalikannya sebagai satu string DNA kapital bersih (A, T, C, G, N).
func LoadDNAFromFile(filepath string) (string, error) {
	file, err := os.Open(filepath)
	if err != nil {
		return "", fmt.Errorf("gagal membuka file dataset: %w", err)
	}
	defer file.Close()

	var builder strings.Builder
	scanner := bufio.NewScanner(file)
	buf := make([]byte, 0, 1024*1024)
	scanner.Buffer(buf, 10*1024*1024)

	isFirstLine := true
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" {
			continue
		}

		// Lewati header FASTA (NCBI GenBank)
		if strings.HasPrefix(line, ">") || strings.HasPrefix(line, ";") {
			isFirstLine = false
			continue
		}

		// Lewati header kolom Kaggle TSV ("sequence\tclass")
		if isFirstLine && strings.HasPrefix(strings.ToLower(line), "sequence") {
			isFirstLine = false
			continue
		}
		isFirstLine = false

		// Jika format TSV, ambil kolom pertama saja (sequence)
		if idx := strings.IndexByte(line, '\t'); idx != -1 {
			line = line[:idx]
		}

		// Saring karakter basa DNA valid & konversi ke huruf kapital
		for i := 0; i < len(line); i++ {
			c := line[i]
			if c >= 'a' && c <= 'z' {
				c -= 'a' - 'A'
			}
			if c == 'A' || c == 'T' || c == 'C' || c == 'G' || c == 'N' {
				builder.WriteByte(c)
			}
		}
	}

	if err := scanner.Err(); err != nil {
		return "", fmt.Errorf("gagal membaca file dataset: %w", err)
	}
	if builder.Len() == 0 {
		return "", fmt.Errorf("file dataset tidak mengandung sekuens DNA yang valid")
	}

	return builder.String(), nil
}

// PrepareScenario menghasilkan pasangan (teks T, pola P) sesuai skenario uji:
// - "average": potongan DNA asli sepanjang n dengan marker dari user
// - "best"   : sekuens sepanjang n tanpa karakter awal marker -> tepat (n - m + 1) perbandingan
// - "worst"  : sekuens repetitif "AAA...A" dengan pola "AAA...AT" sepanjang m -> tepat (n - m + 1) * m perbandingan
func PrepareScenario(scenario, rawDNA string, n int, marker string) (string, string, error) {
	p := strings.ToUpper(strings.TrimSpace(marker))
	if n <= 0 {
		return "", "", fmt.Errorf("ukuran input n harus lebih dari 0")
	}
	if len(p) == 0 {
		return "", "", fmt.Errorf("pola marker tidak boleh kosong")
	}

	switch strings.ToLower(scenario) {
	case "average":
		if len(rawDNA) < n {
			return "", "", fmt.Errorf("ukuran input n (%d) melebihi panjang dataset (%d)", n, len(rawDNA))
		}
		return rawDNA[:n], p, nil

	case "best":
		// Pilih 3 basa DNA yang berbeda dari karakter pertama pola (p[0])
		allBases := "ATCG"
		var allowed []byte
		for i := 0; i < len(allBases); i++ {
			if allBases[i] != p[0] {
				allowed = append(allowed, allBases[i])
			}
		}
		var b strings.Builder
		b.Grow(n)
		for i := 0; i < n; i++ {
			b.WriteByte(allowed[i%len(allowed)])
		}
		return b.String(), p, nil

	case "worst":
		m := len(p)
		t := strings.Repeat("A", n)
		worstPattern := strings.Repeat("A", m-1) + "T"
		return t, worstPattern, nil

	default:
		return "", "", fmt.Errorf("skenario tidak dikenal: %s (gunakan average, best, atau worst)", scenario)
	}
}