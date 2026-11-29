function rupeesToPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

function paiseToRupees(paise) {
  return (Number(paise) / 100).toFixed(2);
}

export { rupeesToPaise, paiseToRupees };
