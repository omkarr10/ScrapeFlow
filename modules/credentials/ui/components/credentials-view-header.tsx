"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlusIcon, ShieldCheck } from "lucide-react";
import React, { useState } from "react";
import { NewCredentialDialog } from "./new-credential-dialog";

const CredentialsViewHeader = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  return (
    <>
      <NewCredentialDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      <div className="flex flex-col">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <h1 className="text-lg sm:text-xl font-bold">Credentials</h1>
            <p className="text-xs text-muted-foreground">
              Mange your Credentials
            </p>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <PlusIcon />
            Add Credential
          </Button>
        </div>
      </div>

      <div className="my-2" />

      <Card>
        <CardContent>
          <div className="flex flex-col items-center text-center md:flex-row md:items-center md:text-left md:justify-start gap-4">
            <div className="rounded-full bg-green-500/10 p-3 shrink-0">
              <ShieldCheck className="h-6 w-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sm mb-1">
                Your credentials are secure
              </h3>
              <p className="text-xs text-muted-foreground text-start">
                All credentials are encrypted using industry-standard AES-256
                encryption and stored securely. Your sensitive information is
                protected and never exposed in plain text.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default CredentialsViewHeader;
