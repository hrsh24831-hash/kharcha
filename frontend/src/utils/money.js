function formatRupees(paise) {
  var rupees = Number(paise) / 100;
  return '₹' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function rupeesToPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

export { formatRupees, rupeesToPaise };
