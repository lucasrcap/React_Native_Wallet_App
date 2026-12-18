export function formatDate(dateValue) {
  if (!dateValue) return "Just now";

  const date =
    typeof dateValue?.toDate === "function"
      ? dateValue.toDate()
      : new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Invalid Date";
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}