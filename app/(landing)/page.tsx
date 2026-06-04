"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Logo from "@/components/Logo";
import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme-switcher";
import {
  ArrowRight,
  Globe,
  Zap,
  Database,
  GitBranch,
  Play,
  Download,
  Bot,
  MousePointerClick,
  LayoutGrid,
  Repeat,
  FileJson,
  Filter,
  Clock,
  Webhook,
} from "lucide-react";
import { useEffect, useState, useMemo } from "react";

// Floating node component for background animation
const FloatingNode = ({
  icon: Icon,
  label,
  delay,
  duration,
  startX,
  startY,
  color,
}: {
  icon: React.ElementType;
  label: string;
  delay: number;
  duration: number;
  startX: number;
  startY: number;
  color: string;
}) => {
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: `${startX}%`,
        top: `${startY}%`,
        animation: `float ${duration}s ease-in-out ${delay}s infinite`,
      }}
    >
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border shadow-lg backdrop-blur-sm ${color}`}
      >
        <Icon className="w-4 h-4" />
        <span className="text-xs font-medium whitespace-nowrap">{label}</span>
      </div>
    </div>
  );
};

// Animated connection lines
const ConnectionLine = ({
  delay,
  duration,
}: {
  delay: number;
  duration: number;
}) => {
  return (
    <div
      className="absolute w-32 h-0.5 bg-gradient-to-r from-emerald-500/0 via-emerald-500/50 to-emerald-500/0 pointer-events-none"
      style={{
        animation: `pulse-line ${duration}s ease-in-out ${delay}s infinite`,
        transform: `rotate(${Math.random() * 360}deg)`,
        left: `${Math.random() * 80 + 10}%`,
        top: `${Math.random() * 80 + 10}%`,
      }}
    />
  );
};

const features = [
  {
    icon: Globe,
    title: "Browser Automation",
    description:
      "Launch browsers, navigate pages, and interact with elements automatically",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: Database,
    title: "Smart Extraction",
    description:
      "Extract structured data from any website with AI-powered selectors",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
  {
    icon: GitBranch,
    title: "Flow Control",
    description:
      "Build complex workflows with loops, conditions, and branching logic",
    color: "text-orange-500",
    bg: "bg-orange-500/10",
  },
  {
    icon: Bot,
    title: "AI Integration",
    description:
      "Analyze sentiment, summarize content, and extract data with AI",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Clock,
    title: "Scheduled Runs",
    description: "Set up cron jobs to run your workflows automatically",
    color: "text-cyan-500",
    bg: "bg-cyan-500/10",
  },
  {
    icon: Download,
    title: "Export Data",
    description:
      "Export your scraped data to CSV, webhooks, or any destination",
    color: "text-pink-500",
    bg: "bg-pink-500/10",
  },
];

const floatingNodes = [
  {
    icon: Globe,
    label: "Launch Browser",
    color: "bg-blue-500/10 border-blue-500/30 text-blue-500",
  },
  {
    icon: MousePointerClick,
    label: "Click Element",
    color: "bg-purple-500/10 border-purple-500/30 text-purple-500",
  },
  {
    icon: FileJson,
    label: "Extract Data",
    color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-500",
  },
  {
    icon: Repeat,
    label: "Loop Start",
    color: "bg-orange-500/10 border-orange-500/30 text-orange-500",
  },
  {
    icon: Filter,
    label: "Filter Array",
    color: "bg-cyan-500/10 border-cyan-500/30 text-cyan-500",
  },
  {
    icon: Webhook,
    label: "Webhook",
    color: "bg-pink-500/10 border-pink-500/30 text-pink-500",
  },
  {
    icon: Bot,
    label: "AI Extract",
    color: "bg-violet-500/10 border-violet-500/30 text-violet-500",
  },
  {
    icon: LayoutGrid,
    label: "Get Table",
    color: "bg-amber-500/10 border-amber-500/30 text-amber-500",
  },
];

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Memoize random positions to avoid hydration mismatch
  const nodePositions = useMemo(
    () =>
      floatingNodes.map(() => ({
        startX: Math.random() * 70 + 5,
        startY: Math.random() * 60 + 10,
        delay: Math.random() * 4,
        duration: 6 + Math.random() * 4,
      })),
    [],
  );

  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* CSS Keyframes */}
      <style jsx global>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) translateX(0px);
          }
          25% {
            transform: translateY(-20px) translateX(10px);
          }
          50% {
            transform: translateY(-10px) translateX(-5px);
          }
          75% {
            transform: translateY(-25px) translateX(5px);
          }
        }

        @keyframes pulse-line {
          0%,
          100% {
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes gradient-flow {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        .gradient-text {
          background: linear-gradient(
            90deg,
            #10b981,
            #3b82f6,
            #8b5cf6,
            #10b981
          );
          background-size: 300% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradient-flow 6s ease infinite;
        }

        .hero-gradient {
          background: radial-gradient(
            ellipse at 50% 0%,
            rgba(16, 185, 129, 0.15) 0%,
            transparent 50%
          );
        }
      `}</style>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Logo fontSize="text-lg sm:text-xl" iconSize={26} href="/" />

            <div className="flex items-center gap-2 sm:gap-4">
              <Link href="/sign-in">
                <Button variant="ghost" size="sm" className="px-2 sm:px-3">
                  Sign In
                </Button>
              </Link>

              <Link href="/sign-up">
                <Button size="sm" className="gap-1 sm:gap-2 px-2 sm:px-4">
                  <span className="hidden xs:inline">Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>

              <ThemeSwitcher />
            </div>
          </div>
        </div>
      </nav>

      {/* Background floating nodes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mounted &&
          floatingNodes.map((node, i) => (
            <FloatingNode
              key={i}
              icon={node.icon}
              label={node.label}
              color={node.color}
              startX={nodePositions[i].startX}
              startY={nodePositions[i].startY}
              delay={nodePositions[i].delay}
              duration={nodePositions[i].duration}
            />
          ))}
        {/* Connection lines */}
        {mounted &&
          Array.from({ length: 5 }).map((_, i) => (
            <ConnectionLine key={i} delay={i * 1.5} duration={3} />
          ))}
      </div>

      {/* Hero Section */}
      <section className="hero-gradient relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-background/50 backdrop-blur-sm mb-8 text-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Visual workflow builder for web scraping
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            Automate web scraping
            <br />
            <span className="gradient-text">with visual workflows</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Build powerful scraping workflows by connecting nodes together. No
            coding required. Extract data from any website, transform it, and
            deliver it anywhere.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/sign-up">
              <Button size="lg" className="gap-2 text-base px-8">
                <Play className="w-5 h-5" />
                Start Building Free
              </Button>
            </Link>
            <Link href="/workflow/shared/demo" className="group">
              <Button
                variant="outline"
                size="lg"
                className="gap-2 text-base px-8"
              >
                View Demo Workflow
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Workflow Preview Card */}
        <div className="max-w-4xl mx-auto mt-20 relative z-10">
          <Card className="p-1 bg-gradient-to-br from-emerald-500/20 via-transparent to-blue-500/20 border-0">
            <div className="bg-background rounded-lg p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                <span className="text-sm text-muted-foreground ml-2">
                  my-scraping-workflow
                </span>
              </div>
              {/* Simplified workflow visualization */}
              <div className="flex items-center justify-center gap-2 sm:gap-4 py-8 flex-wrap">
                {[
                  { icon: Globe, label: "Launch", color: "bg-blue-500" },
                  {
                    icon: MousePointerClick,
                    label: "Click",
                    color: "bg-purple-500",
                  },
                  { icon: FileJson, label: "Extract", color: "bg-emerald-500" },
                  { icon: Repeat, label: "Loop", color: "bg-orange-500" },
                  { icon: Download, label: "Export", color: "bg-pink-500" },
                ].map((node, i, arr) => (
                  <div key={i} className="flex items-center gap-2 sm:gap-4">
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl ${node.color} flex items-center justify-center text-white shadow-lg`}
                      >
                        <node.icon className="w-6 h-6 sm:w-7 sm:h-7" />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {node.label}
                      </span>
                    </div>
                    {i < arr.length - 1 && (
                      <div className="w-6 sm:w-10 h-0.5 bg-gradient-to-r from-muted-foreground/50 to-muted-foreground/20 rounded hidden sm:block" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything you need to scrape the web
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From simple data extraction to complex multi-step workflows with
              AI-powered analysis
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Card
                key={i}
                className="p-6 hover:shadow-lg transition-all hover:-translate-y-1 border-2 hover:border-emerald-500/30"
              >
                <div
                  className={`w-12 h-12 rounded-lg ${feature.bg} ${feature.color} flex items-center justify-center mb-4`}
                >
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <Card className="p-8 sm:p-12 bg-gradient-to-br from-emerald-500/10 via-transparent to-blue-500/10 border-emerald-500/20">
            <Zap className="w-12 h-12 mx-auto mb-6 text-emerald-500" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              Ready to automate your web scraping?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of users who are already using ScrapeFlow to
              extract data effortlessly. Start building your first workflow in
              minutes.
            </p>
            <Link href="/sign-up">
              <Button size="lg" className="gap-2 text-base px-8">
                Get Started for Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo fontSize="text-lg" iconSize={24} />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} ScrapeFlow. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
