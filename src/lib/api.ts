import { supabase } from "@/integrations/supabase/client";

export type Person = {
  id: string;
  user_id: string;
  name: string;
  nickname: string | null;
  relationship: string | null;
  pronouns: string | null;
  phone: string | null;
  email: string | null;
  photo_url: string | null;
  likes: string | null;
  favorite_colors: string | null;
  hobbies: string | null;
  clothing_size: string | null;
  notes: string | null;
  preferred_tone: string | null;
  created_at: string;
};

export type ImportantDate = {
  id: string;
  user_id: string;
  person_id: string | null;
  title: string;
  date_type: string;
  event_date: string;
  repeats_yearly: boolean;
  reminder_days_before: number;
  notes: string | null;
};

export type Message = {
  id: string;
  person_id: string | null;
  date_id: string | null;
  occasion: string | null;
  tone: string | null;
  content: string;
  is_favorite: boolean;
  created_at: string;
};

export type CardRow = {
  id: string;
  user_id: string;
  person_id: string | null;
  title: string;
  message: string;
  theme: string;
  custom_color: string | null;
  frame_id: string | null;
  template_id: string | null;
  photo_layout: string;
  decorative_elements: string[];
  share_slug: string;
  created_at: string;
};

export type CardPhotoRow = {
  id: string;
  user_id: string;
  card_id: string;
  storage_path: string;
  position: number;
  created_at: string;
  url: string | null;
};

export type NotificationRow = {
  id: string;
  person_id: string | null;
  date_id: string | null;
  title: string;
  description: string | null;
  remind_at: string;
  is_read: boolean;
  created_at: string;
};

export type Memory = {
  id: string;
  user_id: string;
  person_id: string;
  photo: string | null;
  title: string;
  date: string;
  location: string | null;
  event: string | null;
  caption: string | null;
  created_at: string;
  updated_at: string;
};

async function unwrap<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>) {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return (data ?? []) as T;
}

export const api = {
  people: () =>
    unwrap<Person[]>(supabase.from("people").select("*").order("name") as never),
  person: async (id: string) => {
    const { data, error } = await supabase.from("people").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data as Person | null;
  },
  dates: () =>
    unwrap<ImportantDate[]>(
      supabase.from("important_dates").select("*").order("event_date") as never,
    ),
  messages: () =>
    unwrap<Message[]>(
      supabase.from("messages").select("*").order("created_at", { ascending: false }) as never,
    ),
  cards: () =>
    unwrap<CardRow[]>(
      supabase.from("cards").select("*").order("created_at", { ascending: false }) as never,
    ),
  cardPhotos: async () => {
    const { data, error } = await supabase.from("card_photos").select("*").order("position");
    if (error) throw new Error(error.message);
    return Promise.all((data ?? []).map(async (photo) => {
      const signed = await supabase.storage.from("card-photos").createSignedUrl(photo.storage_path, 60 * 60);
      return { ...photo, url: signed.data?.signedUrl ?? null } as CardPhotoRow;
    }));
  },
  memories: () =>
    unwrap<Memory[]>(
      supabase.from("memories").select("*").order("date", { ascending: false }) as never,
    ),
  notifications: () =>
    unwrap<NotificationRow[]>(
      supabase
        .from("notifications")
        .select("*")
        .order("remind_at", { ascending: false }) as never,
    ),
  syncNotifications: async () => {
    const { data, error } = await supabase.rpc("sync_notifications");
    if (error) throw new Error(error.message);
    return (data ?? 0) as number;
  },
  markNotificationRead: async (id: string, isRead = true) => {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: isRead })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },
  markAllNotificationsRead: async () => {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);
    if (error) throw new Error(error.message);
  },
};
