export const formatChild = (child) => {
  const name = String(child.display_name || "").toUpperCase();
  const birthText = String(child.date_of_birth).slice(0, 10);
  const [year, month, day] = birthText.split("-").map(Number);
  const birth = new Date(year, month - 1, day);
  const today = new Date();
  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    (today.getMonth() - birth.getMonth());

  if (today.getDate() < birth.getDate()) {
    months -= 1;
  }

  if (months < 0) {
    months = 0;
  }

  const age =
    months < 24
      ? `${months} ${months === 1 ? "month" : "months"}`
      : `${Math.floor(months / 12)} ${Math.floor(months / 12) === 1 ? "year" : "years"}`;

  return `${name}, ${age}`;
};
