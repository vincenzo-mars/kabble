/** CSS polygon of a circle drawn on a coarse grid: the stepped, pixel-art edge of the cards. */
export function pixelCircle(cells = 24): string {
	const half = cells / 2;
	const widths = Array.from({ length: cells }, (_, row) => {
		const y = row + 0.5 - half;
		return Math.round(Math.sqrt(half * half - y * y));
	});
	const pct = (v: number) => `${((v / cells) * 100).toFixed(3)}%`;
	const right = widths.flatMap((w, row) => [
		`${pct(half + w)} ${pct(row)}`,
		`${pct(half + w)} ${pct(row + 1)}`
	]);
	const left = widths
		.map((w, row) => [`${pct(half - w)} ${pct(row + 1)}`, `${pct(half - w)} ${pct(row)}`])
		.reverse()
		.flat();
	return `polygon(${[...right, ...left].join(', ')})`;
}
