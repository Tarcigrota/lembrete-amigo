import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AppPlan = "free" | "premium";

export const PLAN_LIMITS = {
  freePeople: 10,
} as const;

export const PREMIUM_FEATURES = [
  "unlimited_people",
  "memories",
  "premium_templates",
  "custom_colors",
  "premium_frames",
  "card_photos",
  "multiple_card_photos",
  "decorative_elements",
  "full_message_history",
  "gift_suggestions",
  "memory_context_ai",
  "priority_support",
] as const;

export type PremiumFeature = (typeof PREMIUM_FEATURES)[number];
export const FREE_FEATURES = ["dates", "reminders", "messages", "basic_cards", "card_sharing"] as const;
export type FreeFeature = (typeof FREE_FEATURES)[number];
export type AppFeature = PremiumFeature | FreeFeature;

export function isPremium(plan: AppPlan) {
  return plan === "premium";
}

export function canUseFeature(plan: AppPlan, feature: AppFeature) {
  if (FREE_FEATURES.includes(feature as FreeFeature)) return true;
  return PREMIUM_FEATURES.includes(feature as PremiumFeature) && isPremium(plan);
}

export function canCreatePerson(plan: AppPlan, peopleCount: number) {
  return isPremium(plan) || peopleCount < PLAN_LIMITS.freePeople;
}

export async function getEntitlements() {
  const [{ data: planData, error: planError }, { data: createData, error: createError }] = await Promise.all([
    supabase.rpc("current_user_plan"),
    supabase.rpc("can_create_person"),
  ]);
  if (planError) throw new Error(planError.message);
  if (createError) throw new Error(createError.message);

  const plan: AppPlan = planData === "premium" ? "premium" : "free";
  return {
    plan,
    isPremium: isPremium(plan),
    canCreatePerson: Boolean(createData),
    canUseFeature: (feature: AppFeature) => canUseFeature(plan, feature),
  };
}

export function useEntitlements() {
  return useQuery({
    queryKey: ["entitlements"],
    queryFn: getEntitlements,
    staleTime: 60_000,
  });
}

export async function assertCanCreatePerson() {
  const { data, error } = await supabase.rpc("can_create_person");
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Você chegou ao limite de 10 pessoas do plano gratuito.");
}

export function isPeopleLimitError(error: unknown) {
  return error instanceof Error && error.message.includes("limite de 10 pessoas");
}