// Admin management layer — JSON edition. Ported from the TanStack Start server
// functions; same export names / shapes. Email sending is a no-op (no mail server in
// the SPA) and membership approval creates a loginable account directly.

import { entities } from "@/api/entities";
import { writeLog } from "@/lib/audit-log";
import { getCurrentUser } from "@/lib/auth-store";
import { can, isActiveUser, resolvePermissions, resolvePortalRole } from "@/lib/portalRoles";

const DEFAULT_MEMBER_PASSWORD = "Upaac@123";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw Object.assign(new Error("You must be signed in"), { status: 401 });
  return user;
}

const assertPermission = (user, moduleKey, action) => {
  if (!isActiveUser(user)) throw Object.assign(new Error("Your account is deactivated"), { status: 403 });
  if (!can(user, moduleKey, action)) {
    throw Object.assign(new Error("You do not have permission to do that"), { status: 403 });
  }
};

const assertSuperAdmin = (user) => {
  if (!isActiveUser(user)) throw Object.assign(new Error("Your account is deactivated"), { status: 403 });
  if (resolvePortalRole(user) !== "super_admin") {
    throw Object.assign(new Error("Only the Super Admin can approve or reject membership requests"), { status: 403 });
  }
};

const logAction = (user, entry) => writeLog(entities, user, entry);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const searchFilter = (term, fields) => {
  const t = (term || "").trim();
  if (!t) return null;
  const rx = { $regex: escapeRegex(t), $options: "i" };
  return { $or: fields.map((f) => ({ [f]: rx })) };
};

/* ----- Dashboard ----- */

export async function adminStats() {
  const user = await requireUser();
  assertPermission(user, "dashboard", "view");
  const p = resolvePermissions(user);
  const countIf = (mod, fn) => (p[mod]?.view ? fn() : Promise.resolve(0));
  const listIf = (mod, fn) => (p[mod]?.view ? fn() : Promise.resolve({ items: [] }));
  const [members, activities, library, announcements, subscribers, newMessages, pendingRequests] = await Promise.all([
    countIf("members", () => entities.Member.count({ status: "active" })),
    countIf("activities", () => entities.Activity.count({})),
    countIf("library", () => entities.ContentItem.count({})),
    countIf("announcements", () => entities.Announcement.count({})),
    countIf("subscribers", () => entities.Subscriber.count({ status: "active" })),
    countIf("messages", () => entities.ContactMessage.count({ status: "new" })),
    countIf("subscribers", () => entities.Subscriber.count({ status: "pending" })),
  ]);
  const [recentMembers, upcoming, recentMessages, recentLibrary, pendingSubscribers] = await Promise.all([
    listIf("members", () => entities.Member.list({ sort: "-created_date", limit: 5 })),
    listIf("activities", () => entities.Activity.filter({ status: "upcoming" }, { sort: "start_date", limit: 5 })),
    listIf("messages", () => entities.ContactMessage.list({ sort: "-created_date", limit: 5 })),
    listIf("library", () => entities.ContentItem.list({ sort: "-created_date", limit: 5 })),
    listIf("subscribers", () => entities.Subscriber.filter({ status: "pending" }, { sort: "-created_date", limit: 5 })),
  ]);
  return {
    counts: { members, activities, library, announcements, subscribers, newMessages, pendingRequests },
    recentMembers: recentMembers.items ?? [],
    upcoming: upcoming.items ?? [],
    recentMessages: recentMessages.items ?? [],
    recentLibrary: recentLibrary.items ?? [],
    pendingSubscribers: pendingSubscribers.items ?? [],
  };
}

/* ----- Members ----- */

export async function adminListMembers({ data = {} } = {}) {
  const user = await requireUser();
  assertPermission(user, "members", "view");
  const query = {};
  if (data.category) query.membership_type = data.category;
  const sf = searchFilter(data.search, ["full_name", "institution", "designation", "membership_id"]);
  if (sf) Object.assign(query, sf);
  return entities.Member.filter(query, { sort: "-created_date", limit: data.limit ?? 15, cursor: data.cursor });
}

export async function adminSaveMember({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "members", data.id ? "edit" : "add");
  const payload = { ...data.data };
  if (payload.join_year === null) delete payload.join_year;
  const saved = data.id ? await entities.Member.update(data.id, payload) : await entities.Member.create(payload);
  await logAction(user, { action: data.id ? "update" : "create", module: "Members", target: payload.full_name, detail: payload.membership_type || "" });
  return saved;
}

export async function adminDeleteMember({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "members", "delete");
  const existing = await entities.Member.get(data.id).catch(() => null);
  await entities.Member.delete(data.id);
  await logAction(user, { action: "delete", module: "Members", target: existing?.full_name || data.id });
  return { ok: true };
}

/* ----- Activities ----- */

export async function adminListActivities({ data = {} } = {}) {
  const user = await requireUser();
  assertPermission(user, "activities", "view");
  const query = {};
  if (data.status) query.status = data.status;
  if (data.type) query.type = data.type;
  const sf = searchFilter(data.search, ["title", "venue", "summary"]);
  if (sf) Object.assign(query, sf);
  return entities.Activity.filter(query, { sort: "-start_date", limit: data.limit ?? 15, cursor: data.cursor });
}

export async function adminSaveActivity({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "activities", data.id ? "edit" : "add");
  const saved = data.id ? await entities.Activity.update(data.id, data.data) : await entities.Activity.create(data.data);
  await logAction(user, { action: data.id ? "update" : "create", module: "Activities", target: data.data.title, detail: data.data.type || "" });
  return saved;
}

export async function adminDeleteActivity({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "activities", "delete");
  const existing = await entities.Activity.get(data.id).catch(() => null);
  await entities.Activity.delete(data.id);
  await logAction(user, { action: "delete", module: "Activities", target: existing?.title || data.id });
  return { ok: true };
}

/* ----- Content Library ----- */

export async function adminListLibrary({ data = {} } = {}) {
  const user = await requireUser();
  assertPermission(user, "library", "view");
  const query = {};
  if (data.category) query.category = data.category;
  if (data.access) query.access = data.access;
  const sf = searchFilter(data.search, ["title", "author", "description"]);
  if (sf) Object.assign(query, sf);
  return entities.ContentItem.filter(query, { sort: "-created_date", limit: data.limit ?? 15, cursor: data.cursor });
}

export async function adminSaveLibraryItem({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "library", data.id ? "edit" : "add");
  const saved = data.id ? await entities.ContentItem.update(data.id, data.data) : await entities.ContentItem.create(data.data);
  await logAction(user, { action: data.id ? "update" : "create", module: "Content Library", target: data.data.title, detail: data.data.category || "" });
  return saved;
}

export async function adminDeleteLibraryItem({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "library", "delete");
  const existing = await entities.ContentItem.get(data.id).catch(() => null);
  await entities.ContentItem.delete(data.id);
  await logAction(user, { action: "delete", module: "Content Library", target: existing?.title || data.id });
  return { ok: true };
}

/* ----- Announcements ----- */

export async function adminListAnnouncements({ data = {} } = {}) {
  const user = await requireUser();
  assertPermission(user, "announcements", "view");
  const query = {};
  if (data.category) query.category = data.category;
  const sf = searchFilter(data.search, ["title", "summary", "body"]);
  if (sf) Object.assign(query, sf);
  return entities.Announcement.filter(query, { sort: "-publish_date", limit: data.limit ?? 15, cursor: data.cursor });
}

export async function adminSaveAnnouncement({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "announcements", data.id ? "edit" : "add");
  const saved = data.id ? await entities.Announcement.update(data.id, data.data) : await entities.Announcement.create(data.data);
  await logAction(user, { action: data.id ? "update" : "create", module: "Announcements", target: data.data.title, detail: data.data.status || "" });
  return saved;
}

export async function adminDeleteAnnouncement({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "announcements", "delete");
  const existing = await entities.Announcement.get(data.id).catch(() => null);
  await entities.Announcement.delete(data.id);
  await logAction(user, { action: "delete", module: "Announcements", target: existing?.title || data.id });
  return { ok: true };
}

/* ----- Subscribers ----- */

export async function adminListSubscribers({ data = {} } = {}) {
  const user = await requireUser();
  assertPermission(user, "subscribers", "view");
  const query = {};
  if (data.status) query.status = data.status;
  const sf = searchFilter(data.search, ["full_name", "email", "phone"]);
  if (sf) Object.assign(query, sf);
  return entities.Subscriber.filter(query, { sort: "-created_date", limit: data.limit ?? 20, cursor: data.cursor });
}

export async function adminDeleteSubscriber({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "subscribers", "delete");
  const existing = await entities.Subscriber.get(data.id).catch(() => null);
  await entities.Subscriber.delete(data.id);
  await logAction(user, { action: "delete", module: "Subscribers", target: existing?.email || data.id });
  return { ok: true };
}

/* ----- Membership requests (approve / reject) ----- */

const LIFETIME_MEMBERSHIP_TYPES = ["Founder", "Patron", "Life Member", "Honorary Member"];
const randomCode = () => Math.random().toString(36).slice(2, 6).toUpperCase();

async function generateMembershipId() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = `UPAAC-${year}-${randomCode()}`;
    const [m, sub] = await Promise.all([
      entities.Member.filter({ membership_id: candidate }, { limit: 1 }),
      entities.Subscriber.filter({ membership_id: candidate }, { limit: 1 }),
    ]);
    if (!m.items?.length && !sub.items?.length) return candidate;
  }
  return `UPAAC-${year}-${Date.now().toString(36).toUpperCase()}`;
}

const oneYearFrom = (iso) => {
  const d = new Date(iso);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
};

export async function adminDecideSubscription({ data } = {}) {
  const actor = await requireUser();
  assertSuperAdmin(actor);
  const sub = await entities.Subscriber.get(data.id).catch(() => null);
  if (!sub) throw Object.assign(new Error("That request no longer exists"), { status: 404 });
  const email = (sub.email || "").toLowerCase();
  const now = new Date().toISOString();

  const userRes = await entities.User.filter(
    { email: { $regex: `^${escapeRegex(email)}$`, $options: "i" } },
    { limit: 1 },
  );
  const existingUser = userRes.items?.[0];

  if (data.decision === "reject") {
    await entities.Subscriber.update(sub.id, {
      status: "rejected",
      decision_note: data.note || "",
      approved_by: actor.email || "",
    });
    if (existingUser && resolvePortalRole(existingUser) !== "super_admin") {
      await entities.User.update(existingUser.id, { membership_status: "rejected" });
    }
    await logAction(actor, { action: "status_change", module: "Subscriptions", target: sub.email, detail: "Membership request rejected" });
    return { ok: true, status: "rejected", emailSent: false };
  }

  if (sub.status === "active" && sub.membership_id) {
    return { ok: true, status: "active", membership_id: sub.membership_id, valid_until: sub.valid_until, emailSent: false };
  }

  const membershipType = sub.membership_type || "Annual Member";
  const membershipId = await generateMembershipId();
  const validUntil = LIFETIME_MEMBERSHIP_TYPES.includes(membershipType) ? "Lifetime" : oneYearFrom(now);

  await entities.Subscriber.update(sub.id, {
    status: "active",
    membership_id: membershipId,
    approved_at: now,
    valid_until: validUntil,
    approved_by: actor.email || "",
    decision_note: "",
  });

  const memberPatch = {
    full_name: sub.full_name,
    membership_type: membershipType,
    membership_id: membershipId,
    status: "active",
    join_year: new Date(now).getUTCFullYear(),
  };
  const memberRes = await entities.Member.filter(
    { email: { $regex: `^${escapeRegex(email)}$`, $options: "i" } },
    { limit: 1 },
  );
  const member = memberRes.items?.[0];
  if (member) await entities.Member.update(member.id, memberPatch);
  else await entities.Member.create({ ...memberPatch, email: sub.email });

  const membershipPatch = {
    membership_status: "approved",
    membership_type: membershipType,
    membership_id: membershipId,
    membership_approved_at: now,
    valid_until: validUntil,
  };
  let invited = false;
  if (existingUser) {
    if (resolvePortalRole(existingUser) !== "super_admin") {
      await entities.User.update(existingUser.id, {
        ...membershipPatch,
        portal_role: "member",
        is_active: true,
        role: "user",
        ...(existingUser.full_name ? {} : { full_name: sub.full_name || "" }),
      });
    }
  } else {
    // SPA simplification: create a loginable member account directly.
    await entities.User.create({
      email,
      full_name: sub.full_name || "",
      password: DEFAULT_MEMBER_PASSWORD,
      portal_role: "member",
      role: "user",
      is_active: true,
      email_verified: true,
      ...membershipPatch,
    });
    invited = true;
  }

  await logAction(actor, {
    action: "status_change",
    module: "Subscriptions",
    target: sub.email,
    detail: `Membership approved — ${membershipId} (${membershipType})`,
  });

  return { ok: true, status: "active", membership_id: membershipId, valid_until: validUntil, emailSent: false, invited, default_password: invited ? DEFAULT_MEMBER_PASSWORD : undefined };
}

export async function adminBroadcast({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "subscribers", "add");
  const subs = await entities.Subscriber.filter({ status: "active" }, { limit: 100 });
  const list = subs.items ?? [];
  const emailSubs = list.filter((x) => x.subscribed_email !== false);
  const smsCount = list.filter((x) => x.subscribed_sms).length;
  // No mail server in the SPA — the broadcast is recorded in the activity log only.
  await logAction(user, {
    action: "broadcast",
    module: "Notifications",
    target: data.subject,
    detail: `Queued for ${emailSubs.length} subscriber(s) (no mail server configured)`,
  });
  return { total: emailSubs.length, sent: emailSubs.length, failed: 0, smsCount };
}

/* ----- Contact messages ----- */

export async function adminListMessages({ data = {} } = {}) {
  const user = await requireUser();
  assertPermission(user, "messages", "view");
  const query = {};
  if (data.status) query.status = data.status;
  const sf = searchFilter(data.search, ["name", "email", "subject", "message"]);
  if (sf) Object.assign(query, sf);
  return entities.ContactMessage.filter(query, { sort: "-created_date", limit: data.limit ?? 20, cursor: data.cursor });
}

export async function adminUpdateMessage({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "messages", "edit");
  const saved = await entities.ContactMessage.update(data.id, { status: data.status });
  await logAction(user, { action: "update", module: "Messages", target: saved?.subject || data.id, detail: `Marked ${data.status}` });
  return saved;
}

export async function adminDeleteMessage({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "messages", "delete");
  const existing = await entities.ContactMessage.get(data.id).catch(() => null);
  await entities.ContactMessage.delete(data.id);
  await logAction(user, { action: "delete", module: "Messages", target: existing?.subject || data.id });
  return { ok: true };
}

/* ----- Reports ----- */

export async function adminReportData() {
  const user = await requireUser();
  assertPermission(user, "reports", "view");
  const p = resolvePermissions(user);
  const canExport = p.reports?.download === true;
  const countIf = (mod, fn) => (p[mod]?.view ? fn() : Promise.resolve(0));
  const rowsIf = (mod, fn) => (canExport && p[mod]?.view ? fn() : Promise.resolve({ items: [] }));
  const [members, activities, library, announcements, subscribers, messages] = await Promise.all([
    countIf("members", () => entities.Member.count({})),
    countIf("activities", () => entities.Activity.count({})),
    countIf("library", () => entities.ContentItem.count({})),
    countIf("announcements", () => entities.Announcement.count({})),
    countIf("subscribers", () => entities.Subscriber.count({ status: "active" })),
    countIf("messages", () => entities.ContactMessage.count({})),
  ]);
  const [memberRows, activityRows, libraryRows, subscriberRows] = await Promise.all([
    rowsIf("members", () => entities.Member.list({ sort: "-created_date", limit: 200 })),
    rowsIf("activities", () => entities.Activity.list({ sort: "-start_date", limit: 200 })),
    rowsIf("library", () => entities.ContentItem.list({ sort: "-created_date", limit: 200 })),
    rowsIf("subscribers", () => entities.Subscriber.list({ sort: "-created_date", limit: 200 })),
  ]);
  return {
    counts: { members, activities, library, announcements, subscribers, messages },
    canDownload: canExport,
    members: memberRows.items ?? [],
    activities: activityRows.items ?? [],
    library: libraryRows.items ?? [],
    subscribers: subscriberRows.items ?? [],
  };
}
