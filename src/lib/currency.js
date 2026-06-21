export function formatCurrency(amount) {
  try {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return 'GH\u00a2' + Number(amount).toLocaleString();
  }
}

export function formatGHS(amount) {
  return 'GH\u00a2' + Number(amount).toLocaleString();
}
