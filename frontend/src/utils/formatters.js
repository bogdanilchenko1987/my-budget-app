export const formatDateUA = (isoDate) => {
  if (!isoDate) return "";
  return isoDate.split("-").reverse().join(".");
};

export const formatMoney = (amount) => {
  return `$${Number(amount || 0).toFixed(2)}`;
};
