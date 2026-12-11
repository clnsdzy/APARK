"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

function BackLink({ search = "", fromSaved = false }: { search?: string; fromSaved?: boolean }) {
  const href = fromSaved ? "/saved" : search ? `/?${search}` : "/";
  const label = fromSaved ? "Back to saved parks" : search ? "Back to results" : "Back to all parks";
  return (
    <Link
      href={href}
      className="mb-6 flex w-fit items-center gap-1.5 rounded-sm text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      {label}
    </Link>
  );
}

function SearchAwareBackLink() {
  const params = useSearchParams();
  return <BackLink search={params.toString()} fromSaved={params.get("from") === "saved"} />;
}

export function BackToParksLink() {
  return (
    <Suspense fallback={<BackLink />}>
      <SearchAwareBackLink />
    </Suspense>
  );
}
