package dataset

import (
	"os"
	"path/filepath"
	"testing"

	"tubes-aka-backend/internal/algorithm"
)

func TestLoadDNAFormats(t *testing.T) {
	dir := t.TempDir()

	// 1. Uji format Kaggle TSV
	tsvPath := filepath.Join(dir, "human_data.txt")
	tsvContent := "sequence\tclass\natgcTA\t4\nGGCC\t2\n"
	if err := os.WriteFile(tsvPath, []byte(tsvContent), 0644); err != nil {
		t.Fatal(err)
	}
	dnaTSV, err := LoadDNAFromFile(tsvPath)
	if err != nil {
		t.Fatalf("error baca TSV: %v", err)
	}
	if dnaTSV != "ATGCTAGGCC" {
		t.Errorf("hasil TSV = %s, harapannya ATGCTAGGCC", dnaTSV)
	}

	// 2. Uji format NCBI FASTA
	fastaPath := filepath.Join(dir, "homo_sapiens_mt.fasta")
	fastaContent := ">NC_000001.11 Homo sapiens\natgc\nTAA\n"
	if err := os.WriteFile(fastaPath, []byte(fastaContent), 0644); err != nil {
		t.Fatal(err)
	}
	dnaFASTA, err := LoadDNAFromFile(fastaPath)
	if err != nil {
		t.Fatalf("error baca FASTA: %v", err)
	}
	if dnaFASTA != "ATGCTAA" {
		t.Errorf("hasil FASTA = %s, harapannya ATGCTAA", dnaFASTA)
	}
}

func TestScenarioComplexityCounts(t *testing.T) {
	n := 100
	marker := "TATAAA" // m = 6

	// Best case: harus tepat (100 - 6 + 1) = 95 perbandingan
	tBest, pBest, err := PrepareScenario("best", "", n, marker)
	if err != nil {
		t.Fatal(err)
	}
	var hasil []int
	var jmlHasil, jmlBanding int
	algorithm.NaiveMatchIteratif(tBest, pBest, len(tBest), len(pBest), &hasil, &jmlHasil, &jmlBanding)
	if jmlBanding != 95 {
		t.Errorf("Best case perbandingan = %d, harapannya 95", jmlBanding)
	}

	// Worst case: harus tepat (100 - 6 + 1) * 6 = 570 perbandingan
	tWorst, pWorst, err := PrepareScenario("worst", "", n, marker)
	if err != nil {
		t.Fatal(err)
	}
	algorithm.NaiveMatchIteratif(tWorst, pWorst, len(tWorst), len(pWorst), &hasil, &jmlHasil, &jmlBanding)
	if jmlBanding != 570 {
		t.Errorf("Worst case perbandingan = %d, harapannya 570", jmlBanding)
	}
}