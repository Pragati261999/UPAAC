// Public data layer. Ported from the original TanStack Start server functions to
// plain async functions that call the JSON API. Same export names and `{ data }`
// calling convention, so pages and components work unchanged.

import { entities } from "@/api/entities";
import { writeLog } from "@/lib/audit-log";
import { MEMBER_CATEGORIES } from "@/lib/portal-data";
import { membershipStatus, resolvePortalRole } from "@/lib/portalRoles";
import { getCurrentUser } from "@/lib/auth-store";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const searchFilter = (term, fields) => {
  const t = (term || "").trim();
  if (!t) return null;
  const rx = { $regex: escapeRegex(t), $options: "i" };
  return { $or: fields.map((f) => ({ [f]: rx })) };
};

// Restricted resources open to staff and to approved Members.
const canAccessRestricted = (user) => {
  if (!user) return false;
  if (resolvePortalRole(user) !== "member") return true;
  return !["pending", "rejected"].includes(membershipStatus(user));
};

/* ----- Home ----- */

export async function getPortalHome() {
  const [members, activities, library, upcoming, latestLibrary, latestNews] = await Promise.all([
    entities.Member.count({ status: "active" }),
    entities.Activity.count({ is_public: true }),
    entities.ContentItem.count({ status: "published" }),
    entities.Activity.filter({ status: "upcoming", is_public: true }, { sort: "start_date", limit: 3 }),
    entities.ContentItem.filter({ status: "published", access: "public" }, { sort: "-publish_date", limit: 3 }),
    entities.Announcement.filter({ status: "published" }, { sort: "-publish_date", limit: 4 }),
  ]);
  return {
    counts: { members, activities, library },
    activities: upcoming.items ?? [],
    library: latestLibrary.items ?? [],
    news: latestNews.items ?? [],
  };
}

/* ----- Members ----- */

export async function listMembers({ data = {} } = {}) {
  const query = {};
  if (data.category) query.membership_type = data.category;
  const sf = searchFilter(data.search, ["full_name", "institution", "designation", "research_areas"]);
  if (sf) Object.assign(query, sf);
  return entities.Member.filter(query, { sort: "-join_year", limit: data.limit ?? 12, cursor: data.cursor });
}

export async function getMember({ data } = {}) {
  return entities.Member.get(data.id).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
}

/* ----- Activities ----- */

export async function listActivities({ data = {} } = {}) {
  const query = { is_public: true };
  if (data.type) query.type = data.type;
  if (data.status) query.status = data.status;
  const sf = searchFilter(data.search, ["title", "summary", "venue", "tags"]);
  if (sf) Object.assign(query, sf);
  return entities.Activity.filter(query, { sort: "-start_date", limit: data.limit ?? 12, cursor: data.cursor });
}

export async function getActivity({ data } = {}) {
  const item = await entities.Activity.get(data.id).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
  if (!item || item.is_public === false) return null;
  return item;
}

/* ----- Content Library ----- */

export async function listLibrary({ data = {} } = {}) {
  const user = await getCurrentUser();
  const query = { status: "published" };
  if (!canAccessRestricted(user)) query.access = "public";
  if (data.category) query.category = data.category;
  const sf = searchFilter(data.search, ["title", "description", "author", "tags"]);
  if (sf) Object.assign(query, sf);
  return entities.ContentItem.filter(query, { sort: "-publish_date", limit: data.limit ?? 12, cursor: data.cursor });
}

export async function getLibraryItem({ data } = {}) {
  const item = await entities.ContentItem.get(data.id).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
  if (!item || item.status !== "published") return null;
  if (item.access === "restricted") {
    const user = await getCurrentUser();
    if (!canAccessRestricted(user)) {
      const { media_url: _m, file_uri: _f, ...rest } = item;
      return { ...rest, locked: true };
    }
  }
  return { ...item, locked: false };
}

/* ----- News & Announcements ----- */

export async function listNews({ data = {} } = {}) {
  const query = { status: "published" };
  if (data.category) query.category = data.category;
  const sf = searchFilter(data.search, ["title", "summary", "body"]);
  if (sf) Object.assign(query, sf);
  return entities.Announcement.filter(query, { sort: "-publish_date", limit: data.limit ?? 10, cursor: data.cursor });
}

export async function getNewsItem({ data } = {}) {
  const item = await entities.Announcement.get(data.id).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
  if (!item || item.status !== "published") return null;
  return item;
}

/* ----- Public submissions ----- */

export async function subscribe({ data } = {}) {
  const email = data.email.toLowerCase();
  if (!MEMBER_CATEGORIES.includes(data.membership_type) && data.membership_type) {
    // tolerate any provided type
  }
  const existing = await entities.Subscriber.filter(
    { email: { $regex: `^${escapeRegex(email)}$`, $options: "i" } },
    { limit: 1 },
  );
  const rec = existing.items?.[0];
  if (rec && rec.status === "active" && rec.membership_id) {
    return { ok: true, status: "active", alreadyApproved: true };
  }
  const payload = {
    full_name: data.full_name,
    email,
    phone: data.phone,
    membership_type: data.membership_type,
    subscribed_email: true,
  };
  if (rec) {
    await entities.Subscriber.update(rec.id, { ...payload, status: "pending", decision_note: "" });
  } else {
    await entities.Subscriber.create({ ...payload, status: "pending" });
  }
  const userRes = await entities.User.filter(
    { email: { $regex: `^${escapeRegex(email)}$`, $options: "i" } },
    { limit: 1 },
  );
  const user = userRes.items?.[0];
  if (user) {
    await entities.User.update(user.id, {
      membership_status: "pending",
      membership_type: data.membership_type,
    });
  }
  await writeLog(entities, { id: email, full_name: data.full_name, email }, {
    action: "create",
    module: "Subscriptions",
    target: email,
    detail: `Membership request — ${data.membership_type}`,
  });
  return { ok: true, status: "pending", alreadyApproved: false };
}

export async function submitContact({ data } = {}) {
  await entities.ContactMessage.create({
    name: data.name,
    email: data.email.toLowerCase(),
    phone: data.phone || "",
    subject: data.subject,
    message: data.message,
    status: "new",
  });
  return { ok: true };
}
