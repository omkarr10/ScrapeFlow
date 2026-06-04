"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "./ui/breadcrumb";
import Link from "next/link";

const BreadcrumbHeader = () => {
  const pathName = usePathname();

  // Handle special case: if exactly on /home, show only "home"
  if (pathName === "/home") {
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="text-base">
            <BreadcrumbLink asChild>
              <Link
                href="/home"
                className="flex items-center gap-2 capitalize text-primary font-medium"
              >
                <span className="">home</span>
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  }

  const paths = pathName.split("/").filter(Boolean);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {paths.map((path, index) => {
          const isLast = index === paths.length - 1;

          return (
            <React.Fragment key={index}>
              <BreadcrumbItem className="text-base">
                <BreadcrumbLink asChild>
                  <Link
                    href={`/${paths.slice(0, index + 1).join("/")}`}
                    className={`flex items-center gap-2 capitalize ${
                      isLast
                        ? "text-primary font-medium"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {path}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>

              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default BreadcrumbHeader;
