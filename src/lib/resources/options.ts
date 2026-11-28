/** Choices for the admin selects: free tools (by slug) and services (by id). */
import { services } from "@/content/services";
import { tools } from "@/content/tools/catalog";

export const toolOptions = () => tools.filter((t) => t.slug).map((t) => ({ value: t.slug!, label: t.name }));
export const serviceOptions = () => services.map((s) => ({ value: s.id, label: s.name }));
