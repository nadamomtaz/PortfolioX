const MAX_LINES = 400;

const toLines = (text) =>
  String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .slice(0, MAX_LINES)
    .map((l) => l.replace(/\s+$/, ''));

const lineDiff = (original, suggested) => {
  const A = original && original.trim() ? toLines(original) : [];
  const B = toLines(suggested);
  const n = A.length;
  const m = B.length;

  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        A[i] === B[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) {
      out.push({ type: 'context', text: B[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'removed', text: A[i] });
      i++;
    } else {
      out.push({ type: 'added', text: B[j] });
      j++;
    }
  }
  while (i < n) out.push({ type: 'removed', text: A[i++] });
  while (j < m) out.push({ type: 'added', text: B[j++] });

  return out.map((line, idx) => ({ n: idx + 1, ...line }));
};

module.exports = { lineDiff };