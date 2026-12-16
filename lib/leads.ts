import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

interface LocalLeadsStore {
  enquiries: ContactEnquiry[];
  subscribers: NewsletterSubscriber[];
}

interface SupabaseEnquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  created_at: string;
}

interface SupabaseSubscriberRow {
  id: string;
  email: string;
  created_at: string;
}

const LOCAL_LEADS_PATH = path.join(process.cwd(), "data", "leads.json");

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isLeadsStorageWritable(): boolean {
  if (getSupabaseAdmin()) return true;
  return !Boolean(process.env.VERCEL || process.env.NETLIFY);
}

async function readLocalLeads(): Promise<LocalLeadsStore> {
  try {
    const raw = await fs.readFile(LOCAL_LEADS_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalLeadsStore>;
    return {
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
    };
  } catch {
    return { enquiries: [], subscribers: [] };
  }
}

async function writeLocalLeads(store: LocalLeadsStore): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_LEADS_PATH), { recursive: true });
  await fs.writeFile(LOCAL_LEADS_PATH, JSON.stringify(store, null, 2) + "\n", "utf8");
}

function mapEnquiry(row: SupabaseEnquiryRow): ContactEnquiry {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    service: row.service,
    message: row.message,
    createdAt: row.created_at,
  };
}

function mapSubscriber(row: SupabaseSubscriberRow): NewsletterSubscriber {
  return {
    id: row.id,
    email: row.email,
    createdAt: row.created_at,
  };
}

export async function createContactEnquiry(input: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}): Promise<ContactEnquiry> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("contact_enquiries")
      .insert({
        name: input.name,
        email: input.email,
        phone: input.phone,
        service: input.service,
        message: input.message,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to save contact enquiry: ${error.message}`);
    }
    return mapEnquiry(data as SupabaseEnquiryRow);
  }

  if (process.env.VERCEL || process.env.NETLIFY) {
    throw new Error("Database storage is not configured on this host.");
  }

  const store = await readLocalLeads();
  const created: ContactEnquiry = {
    id: crypto.randomUUID(),
    ...input,
    createdAt: new Date().toISOString(),
  };
  store.enquiries.unshift(created);
  await writeLocalLeads(store);
  return created;
}

export async function upsertNewsletterSubscriber(rawEmail: string): Promise<NewsletterSubscriber> {
  const email = rawEmail.trim().toLowerCase();
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .upsert({ email }, { onConflict: "email" })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to save subscriber: ${error.message}`);
    }
    return mapSubscriber(data as SupabaseSubscriberRow);
  }

  if (process.env.VERCEL || process.env.NETLIFY) {
    throw new Error("Database storage is not configured on this host.");
  }

  const store = await readLocalLeads();
  const existing = store.subscribers.find((s) => s.email.toLowerCase() === email);
  if (existing) return existing;

  const created: NewsletterSubscriber = {
    id: crypto.randomUUID(),
    email,
    createdAt: new Date().toISOString(),
  };
  store.subscribers.unshift(created);
  await writeLocalLeads(store);
  return created;
}

export async function listLeads(): Promise<{
  enquiries: ContactEnquiry[];
  subscribers: NewsletterSubscriber[];
}> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const [enqRes, subRes] = await Promise.all([
      supabase
        .from("contact_enquiries")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("newsletter_subscribers")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (enqRes.error) {
      throw new Error(`Failed to fetch enquiries: ${enqRes.error.message}`);
    }
    if (subRes.error) {
      throw new Error(`Failed to fetch subscribers: ${subRes.error.message}`);
    }

    return {
      enquiries: ((enqRes.data || []) as SupabaseEnquiryRow[]).map(mapEnquiry),
      subscribers: ((subRes.data || []) as SupabaseSubscriberRow[]).map(mapSubscriber),
    };
  }

  return readLocalLeads();
}

export async function deleteLead(type: "enquiry" | "subscriber", id: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const table = type === "enquiry" ? "contact_enquiries" : "newsletter_subscribers";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      throw new Error(`Failed to delete ${type}: ${error.message}`);
    }
    return true;
  }

  const store = await readLocalLeads();
  if (type === "enquiry") {
    store.enquiries = store.enquiries.filter((e) => e.id !== id);
  } else {
    store.subscribers = store.subscribers.filter((s) => s.id !== id);
  }
  await writeLocalLeads(store);
  return true;
}
