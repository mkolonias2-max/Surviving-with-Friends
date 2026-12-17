import { createFileRoute } from "@tanstack/react-router";
import { Survivors } from "@/components/Survivors";

export const Route = createFileRoute("/")({ component: Survivors });
