import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { SavedParksList } from "@/components/saved-parks-list";

export const metadata: Metadata = { title: "Saved Parks | APARK" };

export default function SavedParksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar savedPage />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="mb-4 text-2xl font-semibold tracking-tight text-foreground">Saved Parks</h1>
        <SavedParksList />
      </main>
      <Footer />
    </div>
  );
}
