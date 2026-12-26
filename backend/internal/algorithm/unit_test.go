package algorithm

import (
	"reflect"
	"testing"
)

func TestNaiveMatchKonsisten(t *testing.T) {
	tests := []struct {
		nama               string
		T, P               string
		expectedHasil      []int
		expectedBanding    int
	}{
		{
			nama:            "DNA normal dengan beberapa match",
			T:               "ATGCTATAAACGTTATAAA",
			P:               "TATAAA",
			expectedHasil:   []int{4, 13},
			expectedBanding: 28,
		},
		{
			nama:            "Pola overlap",
			T:               "AAAAA",
			P:               "AAA",
			expectedHasil:   []int{0, 1, 2},
			expectedBanding: 9,
		},
		{
			nama:            "Best case (karakter pertama selalu beda)",
			T:               "CCCCCCCCCC",
			P:               "ATG",
			expectedHasil:   []int{},
			expectedBanding: 8, // n - m + 1 = 10 - 3 + 1
		},
		{
			nama:            "Worst case (selalu gagal di karakter terakhir)",
			T:               "AAAAAAAAAA",
			P:               "AAAT",
			expectedHasil:   []int{},
			expectedBanding: 28, // (10 - 4 + 1) * 4
		},
		{
			nama:            "Edge case: pola kosong",
			T:               "ATGC",
			P:               "",
			expectedHasil:   []int{},
			expectedBanding: 0,
		},
		{
			nama:            "Edge case: pola lebih panjang dari teks",
			T:               "ATG",
			P:               "ATGCGT",
			expectedHasil:   []int{},
			expectedBanding: 0,
		},
	}

	for _, tc := range tests {
		t.Run(tc.nama, func(t *testing.T) {
			var hasilIter, hasilRek []int
			var jmlHasilIter, jmlBandingIter int
			var jmlHasilRek, jmlBandingRek int

			n, m := len(tc.T), len(tc.P)

			NaiveMatchIteratif(tc.T, tc.P, n, m, &hasilIter, &jmlHasilIter, &jmlBandingIter)
			NaiveMatchRekursif(tc.T, tc.P, n, m, &hasilRek, &jmlHasilRek, &jmlBandingRek)

			if !reflect.DeepEqual(hasilIter, tc.expectedHasil) {
				t.Errorf("Iteratif hasil = %v, harapannya %v", hasilIter, tc.expectedHasil)
			}
			if !reflect.DeepEqual(hasilRek, tc.expectedHasil) {
				t.Errorf("Rekursif hasil = %v, harapannya %v", hasilRek, tc.expectedHasil)
			}
			if jmlHasilIter != len(tc.expectedHasil) || jmlHasilRek != len(tc.expectedHasil) {
				t.Errorf("jumlahHasil tidak cocok: iter=%d, rek=%d", jmlHasilIter, jmlHasilRek)
			}
			if jmlBandingIter != tc.expectedBanding || jmlBandingRek != tc.expectedBanding {
				t.Errorf("jumlahPerbandingan: iter=%d, rek=%d, harapannya %d", jmlBandingIter, jmlBandingRek, tc.expectedBanding)
			}
		})
	}
}