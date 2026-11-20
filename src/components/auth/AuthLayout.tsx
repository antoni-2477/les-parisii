import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/home/Placeholder";
import { Button } from "@/components/ui/button";

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return <div className="min-h-screen bg-background px-5 py-8 text-foreground md:py-12">
    <div className="mx-auto max-w-7xl"><Button asChild variant="ghost"><Link to="/"><ArrowLeft />Accueil</Link></Button></div>
    <main className="mx-auto mt-8 w-full max-w-md pb-16 md:mt-12">
      <Link to="/" aria-label="Les Parisii — accueil" className="flex justify-center"><Logo className="h-24" /></Link>
      <h1 className="mb-8 mt-10 text-center text-3xl">{title}</h1>
      {children}
    </main>
  </div>;
}