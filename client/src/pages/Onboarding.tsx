import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import { Orb } from "@/components/Orb";

export default function Onboarding() {
  const [showButton, setShowButton] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const hasSeenOnboarding = sessionStorage.getItem("hajurbaa-onboarding");
    if (hasSeenOnboarding) {
      setLocation("/home");
      return;
    }

    const timer = setTimeout(() => {
      setShowButton(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [setLocation]);

  const handleEnter = () => {
    sessionStorage.setItem("hajurbaa-onboarding", "true");
    setLocation("/home");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-accent/20" />
      
      <div className="relative z-10 flex flex-col items-center">
        <Orb className="mb-8" />
        
        <div className="text-center mb-12">
          <h1 
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            HAJUR BAA
          </h1>
          <p 
            className="text-lg md:text-xl tracking-[0.3em] text-muted-foreground"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            W o r l d
          </p>
        </div>

        <div className={`transition-all duration-1000 ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {showButton && (
            <button
              onClick={handleEnter}
              className="group flex items-center gap-3 px-6 py-3 bg-card hover:bg-card/80 rounded-full border border-card-border shadow-md transition-all duration-300 hover:shadow-lg hover-elevate active-elevate-2"
              data-testid="button-enter-hajurbaa"
            >
              <span className="text-sm font-medium tracking-wide" style={{ fontFamily: "'Poppins', sans-serif" }}>
                HAJUR BAA ROOM
              </span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </div>
      </div>

      <footer className="absolute bottom-6 text-center">
        <a
          href="https://www.facebook.com/dipendra.dhami.398121"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          data-testid="link-footer-credit"
        >
          Made by Dipendra Dhami
        </a>
      </footer>
    </div>
  );
}
