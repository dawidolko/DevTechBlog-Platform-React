/*
  Post dates carry no time, so they are read as UTC and must be printed as UTC.
  In the local zone a reader west of Greenwich would see the day before.
*/
export const formatDate = (date: string, month: "short" | "long") =>
  new Date(date).toLocaleDateString("en-US", {
    month,
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
