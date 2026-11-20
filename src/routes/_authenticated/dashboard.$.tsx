import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { authHead } from "@/lib/auth";
export const Route = createFileRoute("/_authenticated/dashboard/$")({ staticData: { sitemap: false }, head: () => authHead("Page indisponible", "Cette page de votre espace Les Parisii n’existe pas."), component: MissingDashboard });
function MissingDashboard() { return <AuthLayout title="Page introuvable"><Button asChild className="w-full"><Link to="/dashboard">Revenir à mon compte</Link></Button></AuthLayout>; }