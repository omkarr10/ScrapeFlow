"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  SparklesIcon,
  RocketIcon,
  CalendarIcon,
  ArrowRightIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface WelcomeHeroProps {
  userName: string;
}

export const WelcomeHero = ({ userName }: WelcomeHeroProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [greeting, setGreeting] = useState("Hello");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const hour = currentTime.getHours();
    if (hour < 12) {
      setGreeting("Good morning");
    } else if (hour < 17) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good evening");
    }
  }, [currentTime]);

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const firstName = userName.split(" ")[0];

  return (
    <Card className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className="gap-1.5">
              <SparklesIcon className="h-3 w-3" />
              Dashboard
            </Badge>
            <Badge variant="outline" className="gap-1.5">
              <CalendarIcon className="h-3 w-3" />
              {formattedDate}
            </Badge>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {greeting}, {firstName}!
            </h1>
            <p className="text-muted-foreground mt-1 text-xs sm:text-base">
              Welcome back to your automation hub.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button variant="outline" size="sm" asChild>
            <Link href="/workflows">View Workflows</Link>
          </Button>
          <Button size="sm" className="gap-1.5 group" asChild>
            <Link href="/workflows">
              <RocketIcon className="h-4 w-4" />
              Create New
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
};
