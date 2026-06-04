"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
} from "@/components/ui/sidebar";
import React from "react";
import TaskMenuItem from "./task_menu_btn";
import { useSidebar } from "@/components/ui/sidebar";
import Logo from "@/components/Logo";
import { Separator } from "@/components/ui/separator";
import { TaskType } from "@/modules/workflows/types";

const WorkflowEditorSidebar = () => {
  const { state, isMobile } = useSidebar();

  return (
    <>
      <Sidebar className="select-none">
        <SidebarHeader className="text-sidebar-accent-foreground py-4 bg-sidebar">
          <div className="flex justify-center">
            <Logo />
          </div>
        </SidebarHeader>

        <Separator />

        <SidebarContent className="bg-sidebar no-scrollbar">
          <SidebarGroup>
            <SidebarGroupContent>
              <Accordion
                type="multiple"
                className="w-full gap-4"
                defaultValue={[
                  "browser",
                  "extraction",
                  "processing",
                  "control",
                  "data-analytics",
                  "output",
                ]}
              >
                {/* 1. Browser Actions */}
                <AccordionItem value="browser">
                  <AccordionTrigger className="font-bold px-2">
                    Browser Actions
                  </AccordionTrigger>
                  <AccordionContent>
                    <SidebarMenu className="gap-2">
                      <TaskMenuItem taskType={TaskType.LAUNCH_BROWSER} />
                      <TaskMenuItem taskType={TaskType.NAVIGATE_TO_URL} />
                      <TaskMenuItem taskType={TaskType.FILL_INPUT} />
                      <TaskMenuItem taskType={TaskType.CLICK_ELEMENT} />
                      <TaskMenuItem taskType={TaskType.WAIT_FOR_ELEMENT} />
                      <TaskMenuItem taskType={TaskType.SCROLL_TO_ELEMENT} />
                      <TaskMenuItem taskType={TaskType.INFINITE_SCROLL} />
                    </SidebarMenu>
                  </AccordionContent>
                </AccordionItem>

                {/* 2. Data Extraction */}
                <AccordionItem value="extraction">
                  <AccordionTrigger className="font-bold px-2">
                    Data Extraction
                  </AccordionTrigger>
                  <AccordionContent>
                    <SidebarMenu className="gap-2">
                      <TaskMenuItem taskType={TaskType.PAGE_TO_HTML} />
                      <TaskMenuItem
                        taskType={TaskType.EXTRACT_TEXT_FROM_ELEMENT}
                      />
                      <TaskMenuItem
                        taskType={TaskType.EXTRACT_STRUCTURED_LIST}
                      />
                      <TaskMenuItem
                        taskType={TaskType.EXTRACT_STRUCTURED_OBJECT}
                      />
                      <TaskMenuItem taskType={TaskType.EXTRACT_TABLE_DATA} />
                      <TaskMenuItem taskType={TaskType.EXTRACT_DATA_WITH_AI} />
                    </SidebarMenu>
                  </AccordionContent>
                </AccordionItem>

                {/* 3. Data Processing */}
                <AccordionItem value="processing">
                  <AccordionTrigger className="font-bold px-2">
                    Data Processing
                  </AccordionTrigger>
                  <AccordionContent>
                    <SidebarMenu className="gap-2">
                      <TaskMenuItem
                        taskType={TaskType.CONVERT_FIELDS_TO_NUMBER}
                      />
                      <TaskMenuItem taskType={TaskType.FILTER_ARRAY} />
                      <TaskMenuItem
                        taskType={TaskType.TRANSFORM_ARRAYS_TO_OBJECTS}
                      />
                      <TaskMenuItem
                        taskType={TaskType.READ_PROPERTY_FROM_JSON}
                      />
                      <TaskMenuItem taskType={TaskType.ADD_PROPERTY_TO_JSON} />
                      <TaskMenuItem taskType={TaskType.LIMIT_RESULTS} />
                    </SidebarMenu>
                  </AccordionContent>
                </AccordionItem>

                {/* 4. Flow Control */}
                <AccordionItem value="control">
                  <AccordionTrigger className="font-bold px-2">
                    Flow Control
                  </AccordionTrigger>
                  <AccordionContent>
                    <SidebarMenu className="gap-2">
                      <TaskMenuItem taskType={TaskType.LOOP_START_ARRAY} />
                      <TaskMenuItem taskType={TaskType.LOOP_START_REPEAT} />
                      <TaskMenuItem
                        taskType={TaskType.LOOP_START_UNTIL_CONDITION}
                      />
                      <TaskMenuItem taskType={TaskType.LOOP_END} />
                      <TaskMenuItem taskType={TaskType.BATCH_LOOP_OVER} />
                      <TaskMenuItem taskType={TaskType.IF_CONDITION} />
                      <TaskMenuItem taskType={TaskType.FLOW_CONTROL_ACTION} />
                      <TaskMenuItem taskType={TaskType.STOP_WORKFLOW} />
                      <TaskMenuItem taskType={TaskType.RANDOM_DELAY} />
                      <TaskMenuItem taskType={TaskType.SESSION_COOKIES} />
                    </SidebarMenu>
                  </AccordionContent>
                </AccordionItem>

                {/* 5. Data Storage & Utils */}
                {/* <AccordionItem value="storage">
                  <AccordionTrigger className="font-bold px-2">
                    Utilities
                  </AccordionTrigger>
                  <AccordionContent>
                    <SidebarMenu className="gap-2">
                    
                    </SidebarMenu>
                  </AccordionContent>
                </AccordionItem> */}

                {/* 5. Data Analytics */}
                <AccordionItem value="data-analytics">
                  <AccordionTrigger className="font-bold px-2">
                    Data Analytics
                  </AccordionTrigger>
                  <AccordionContent>
                    <SidebarMenu className="gap-2">
                      <TaskMenuItem taskType={TaskType.SENTIMENT_ANALYZER} />
                      <TaskMenuItem taskType={TaskType.AI_SUMMARIZER} />
                      <TaskMenuItem taskType={TaskType.VISUALIZER} />
                    </SidebarMenu>
                  </AccordionContent>
                </AccordionItem>

                {/* 6. Output */}
                <AccordionItem value="output">
                  <AccordionTrigger className="font-bold px-2">
                    Output & Delivery
                  </AccordionTrigger>
                  <AccordionContent>
                    <SidebarMenu className="gap-2">
                      <TaskMenuItem taskType={TaskType.DELIVER_VIA_WEBHOOK} />
                      <TaskMenuItem taskType={TaskType.EXPORT_CSV} />
                      <TaskMenuItem
                        taskType={TaskType.GENERATE_ANALYTICAL_REPORT}
                      />
                    </SidebarMenu>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </SidebarGroupContent>

            <Separator />
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </>
  );
};

export default WorkflowEditorSidebar;
