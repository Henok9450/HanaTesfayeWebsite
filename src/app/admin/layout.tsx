import { Suspense } from "react";

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-muted">
          Loading workspace...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
