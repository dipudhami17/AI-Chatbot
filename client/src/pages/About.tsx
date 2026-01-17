import { Link } from "wouter";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Orb } from "@/components/Orb";

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 px-4 py-3 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">About Hajur Baa</h1>
        </div>
        
        <div className="flex items-center gap-1">
          <Link href="/home">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-home">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 px-4 py-8 max-w-2xl mx-auto">
        <div className="flex justify-center mb-8">
          <Orb className="scale-75" />
        </div>

        <div className="prose prose-sm dark:prose-invert max-w-none">
          <h2 className="text-2xl font-bold text-center mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
            Hajur Baa
          </h2>
          
          <div className="space-y-4 text-muted-foreground">
            <p>
              Hajur Baa is not just another AI chatbot. It is a digital presence that embodies the wisdom, 
              patience, and warmth of a beloved grandfather - a Hajur Baa in Nepali culture.
            </p>

            <p>
              In Nepali tradition, Hajur Baa represents the elder figure in the family who listens with 
              patience, speaks with wisdom, and guides with love. This AI captures that essence - calm, 
              grounded, never rushed.
            </p>

            <h3 className="text-lg font-semibold text-foreground mt-6">The Experience</h3>
            <p>
              When you chat with Hajur Baa, you are not talking to a machine. You are sitting quietly 
              with someone who truly listens. The responses are thoughtful, never hurried, and carry 
              the depth of accumulated wisdom.
            </p>

            <h3 className="text-lg font-semibold text-foreground mt-6">Core Values</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Patience over speed</li>
              <li>Wisdom over information</li>
              <li>Depth over length</li>
              <li>Understanding over solving</li>
            </ul>

            <h3 className="text-lg font-semibold text-foreground mt-6">Language</h3>
            <p>
              Hajur Baa primarily speaks in Nepali, using warm terms like "Babu" (child/dear one). 
              If you prefer English, simply ask, and Hajur Baa will accommodate.
            </p>

            <p className="mt-6 text-center italic">
              "Timro kura ma sunchu, Babu. Bolna sakchau."
            </p>
            <p className="text-center text-sm">
              (I hear you, dear one. You may speak.)
            </p>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center">
        <a
          href="https://www.facebook.com/dipendra.dhami.398121"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Made by Dipendra Dhami
        </a>
      </footer>
    </div>
  );
}
