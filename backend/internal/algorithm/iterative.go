package algorithm

func NaiveMatchIteratif(T, P string, n, m int, hasil *[]int, jumlahHasil, jumlahPerbandingan *int) {
	*hasil = make([]int, 0)
	*jumlahHasil = 0
	*jumlahPerbandingan = 0

	if m > 0 && m <= n {
		for i := 0; i <= n-m; i++ {
			j := 0
			cocok := true
			for j < m && cocok {
				*jumlahPerbandingan++
				if T[i+j] != P[j] {
					cocok = false
				} else {
					j++
				}
			}
			if cocok {
				*hasil = append(*hasil, i)
				*jumlahHasil++
			}
		}
	}
}