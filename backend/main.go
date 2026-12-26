package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"tubes-aka-backend/internal/benchmark"
	"tubes-aka-backend/internal/dataset"
)

type DatasetInfo struct {
	Name    string `json:"name"`
	Length  int    `json:"length"`
	Preview string `json:"preview"`
}

func loadAllDatasets(dataDir string) map[string]string {
	loaded := make(map[string]string)

	entries, err := os.ReadDir(dataDir)
	if err != nil {
		log.Fatalf("Gagal membaca folder %s: %v", dataDir, err)
	}

	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		ext := strings.ToLower(filepath.Ext(entry.Name()))
		if ext != ".fasta" && ext != ".fa" && ext != ".txt" && ext != ".tsv" {
			continue
		}

		fullPath := filepath.Join(dataDir, entry.Name())
		seq, err := dataset.LoadDNAFromFile(fullPath)
		if err != nil {
			log.Printf("Lewati file %s: %v\n", entry.Name(), err)
			continue
		}
		loaded[entry.Name()] = seq
		log.Printf("Dataset dimuat: %s (%d bp)\n", entry.Name(), len(seq))
	}

	if len(loaded) == 0 {
		log.Println("PERINGATAN: Tidak ada file dataset DNA yang ditemukan di folder ./data")
	}
	return loaded
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(payload)
}

func main() {
	datasets := loadAllDatasets("./data")

	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{
			"status":  "ok",
			"message": "Backend Go terhubung!",
		})
	})

	// Daftar dataset yang tersedia untuk dropdown frontend
	mux.HandleFunc("GET /api/datasets", func(w http.ResponseWriter, r *http.Request) {
		list := make([]DatasetInfo, 0, len(datasets))
		for name, seq := range datasets {
			previewLen := 80
			if len(seq) < previewLen {
				previewLen = len(seq)
			}
			list = append(list, DatasetInfo{
				Name:    name,
				Length:  len(seq),
				Preview: seq[:previewLen],
			})
		}
		sort.Slice(list, func(i, j int) bool {
			return list[i].Name < list[j].Name
		})
		writeJSON(w, http.StatusOK, list)
	})

	// Jalankan benchmark iteratif vs rekursif
	mux.HandleFunc("POST /api/benchmark", func(w http.ResponseWriter, r *http.Request) {
		var req benchmark.Request
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Format JSON tidak valid: " + err.Error(),
			})
			return
		}

		rawDNA := ""
		if strings.ToLower(req.Scenario) == "average" {
			var ok bool
			rawDNA, ok = datasets[req.Dataset]
			if !ok {
				writeJSON(w, http.StatusBadRequest, map[string]string{
					"error": "Dataset tidak ditemukan: " + req.Dataset,
				})
				return
			}
		}

		resp, err := benchmark.Run(req, rawDNA)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{
				"error": err.Error(),
			})
			return
		}

		writeJSON(w, http.StatusOK, resp)
	})

	addr := ":8080"
	log.Printf("Backend Go jalan di http://localhost%s\n", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatal(err)
	}
}