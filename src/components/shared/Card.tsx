interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  status?: "pass" | "warn" | "fail" | "info";
}

const statusColors: Record<string, string> = {
  pass: "border-l-green-500",
  warn: "border-l-yellow-500",
  fail: "border-l-red-500",
  info: "border-l-blue-500",
};

export function Card({ title, subtitle, children, className = "", status = "info" }: CardProps) {
  return (
    <div
      className={`rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 border-l-4 ${statusColors[status]} ${className}`}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && (
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {subtitle}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
