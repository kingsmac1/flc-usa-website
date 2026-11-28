import { useQuery } from "@tanstack/react-query";
import { DEFAULT_GIVING_CATEGORIES } from "@/data/giving";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export type GivingCategoryRow = {
  id: string;
  name: string;
  sort_order: number;
  active: boolean;
  created_at: string;
};

export const GIVING_CATEGORIES_KEY = ["giving-categories"] as const;

/**
 * Active giving categories, in dashboard order. Falls back to the built-in
 * list if the table is empty or not set up yet, so the form always works.
 */
export function useGivingCategories() {
  const query = useQuery({
    queryKey: GIVING_CATEGORIES_KEY,
    enabled: isSupabaseConfigured,
    staleTime: 5 * 60 * 1000,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("giving_categories")
        .select("name")
        .eq("active", true)
        .order("sort_order")
        .order("name");
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => r.name as string);
    },
  });
  const names = query.data && query.data.length > 0 ? query.data : DEFAULT_GIVING_CATEGORIES;
  return names;
}
