"use client";

interface Props {
  message: string | null;
  type?: "warning" | "error";
}

export function WarningBanner({ message, type = "warning" }: Props) {
  if (!message) return null;

  const styles =
    type === "error"
      ? "bg-red-50 border-red-300 text-red-700"
      : "bg-yellow-50 border-yellow-300 text-yellow-700";

  return (
    <div className={`border rounded-lg p-3 text-sm ${styles}`}>
      {message}
    </div>
  );
}
