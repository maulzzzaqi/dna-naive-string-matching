package algorithm

func CekPolaRekursif(T, P string, m, i, j int, cocok *bool, jumlahPerbandingan *int) {
	if j == m {
		*cocok = true
	} else {
		*jumlahPerbandingan++
		if T[i+j] != P[j] {
			*cocok = false
		} else {
			CekPolaRekursif(T, P, m, i, j+1, cocok, jumlahPerbandingan)
		}
	}
}

func CariMarkerRekursif(T, P string, n, m, i int, hasil *[]int, jumlahHasil, jumlahPerbandingan *int) {
	var cocok bool
	if i <= n-m {
		cocok = false
		CekPolaRekursif(T, P, m, i, 0, &cocok, jumlahPerbandingan)
		if cocok {
			*hasil = append(*hasil, i)
			*jumlahHasil++
		}
		CariMarkerRekursif(T, P, n, m, i+1, hasil, jumlahHasil, jumlahPerbandingan)
	}
}

func NaiveMatchRekursif(T, P string, n, m int, hasil *[]int, jumlahHasil, jumlahPerbandingan *int) {
	*hasil = make([]int, 0)
	*jumlahHasil = 0
	*jumlahPerbandingan = 0

	if m > 0 && m <= n {
		CariMarkerRekursif(T, P, n, m, 0, hasil, jumlahHasil, jumlahPerbandingan)
	}
}