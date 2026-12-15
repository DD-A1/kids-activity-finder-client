import { useEffect, useState } from "react";
import { API_URL, apiRequest } from "./api.js";

const rankOf = {
  parent: 0,
  provider: 1,
  moderator: 2,
  admin: 3,
  super_admin: 4,
};

const categoryNames = {
  SPORTS: "Sports",
  EDUCATION: "Education",
  ARTS_AND_CRAFTS: "Arts and Crafts",
  MUSIC: "Music",
  RECREATION: "Recreation",
  READING_AND_LITERACY: "Reading and Literacy",
  STEM_AND_TECHNOLOGY: "STEM and Technology",
};

const monthLabels = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

const roleChoices = ["parent", "provider", "moderator", "admin", "super_admin"];

const rankFor = (roles) =>
  roles.reduce((highest, role) => Math.max(highest, rankOf[role] ?? 0), 0);

const imageSrc = (url) => {
  const value = String(url || "");
  if (value.startsWith("/uploads/")) return `${API_URL}${value}`;
  if (value.startsWith("https://") || value.startsWith("http://")) return value;
  return "";
};

const workingLink = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return raw;
  } catch {
    return "";
  }
};

const dateLabel = (value) => {
  const text = String(value || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  const [year, month, day] = text.split("-").map(Number);
  return `${day} ${monthLabels[month - 1]} ${year}`;
};

const clock = (value) => {
  const match = String(value || "").match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  const hour = Number(match[1]);
  if (hour > 23) return "";
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${match[2]} ${suffix}`;
};

const clockAt = (value, timeZone) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return clock(value);
  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timeZone || "America/New_York",
    }).format(date);
  } catch {
    return clock(value);
  }
};

const timeText = (start, end) => {
  if (start && end) return `${start} to ${end}`;
  return start || "Time was not on the page.";
};

const ageSpan = (months) => {
  if (months < 12) return months === 1 ? "1 month" : `${months} months`;
  const years = Math.floor(months / 12);
  return years === 1 ? "1 year" : `${years} years`;
};

const ageFromMonths = (minimum, maximum) => {
  const blank = (value) =>
    value === null || value === undefined || value === "";
  if (blank(minimum) && blank(maximum)) return "Age was not on the page.";
  const min = blank(minimum) ? null : Number(minimum);
  const max = blank(maximum) ? null : Number(maximum);
  if (
    (min !== null && !Number.isFinite(min)) ||
    (max !== null && !Number.isFinite(max))
  ) {
    return "Age was not on the page.";
  }
  if (min === 0 && max === null) return "All ages.";
  if (min === 0 && max !== null) return `Birth through ${ageSpan(max)}.`;
  if (min !== null && max !== null)
    return `Ages ${ageSpan(min)} through ${ageSpan(max)}.`;
  if (min !== null) return `Ages ${ageSpan(min)} and up.`;
  return `Through ${ageSpan(max)}.`;
};

const writtenAge = (description) => {
  const text = String(description || "").replace(/\s+/g, " ");
  const patterns = [
    /All ages\.(?:\s+Children [^.]+\.)?/i,
    /Ages \d{1,2} through \d{1,2} years\./i,
    /Birth through \d{1,2} years\.(?:\s+[^.]+\.){0,2}/i,
    /Children's garden\.(?:\s+[^.]+\.)?/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[0].trim();
  }
  return "";
};

const ageText = (row) =>
  writtenAge(row.description) ||
  ageFromMonths(row.minimum_age_months, row.maximum_age_months);

const priceText = (row) => {
  if (String(row.description || "").includes("Price was not listed."))
    return "Price was not listed.";
  if (
    row.price_amount !== null &&
    row.price_amount !== undefined &&
    row.price_amount !== ""
  ) {
    if (Number(row.price_amount) === 0) return "Free";
    return `$${row.price_amount}`;
  }
  if (row.is_free === true) return "Free";
  return "Price was not listed.";
};

const addressText = (row) => {
  const parts = [row.venue_name, row.address_line_1, row.address_line_2]
    .map((value) => String(value || "").trim())
    .filter(Boolean);
  return parts.join(", ") || "Address was not on the page.";
};

const categoryText = (row) =>
  row.category_name ||
  categoryNames[row.category_code] ||
  (row.category_code ? String(row.category_code) : "Category was not set.");

const activityView = (row) => {
  const href = workingLink(row.registration_url);
  const date = dateLabel(row.session_date);
  return {
    title: String(row.title || "Untitled"),
    category: categoryText(row),
    imageUrl: row.image_url,
    imageAlt: row.image_alt || row.title,
    dateLabel: date,
    dateText: date || "No date on the page.",
    time: timeText(clock(row.start_time), clock(row.end_time)),
    age: ageText(row),
    address: addressText(row),
    price: priceText(row),
    href,
  };
};

const eventView = (row) => {
  const href = workingLink(row.registration_url);
  const date = dateLabel(row.event_date);
  return {
    title: String(row.title || "Untitled"),
    category: categoryText(row),
    imageUrl: row.image_url,
    imageAlt: row.image_alt || row.title,
    dateLabel: date,
    dateText: date || "No date on the page.",
    time: timeText(
      clockAt(row.start_at, row.timezone),
      clockAt(row.end_at, row.timezone),
    ),
    age: ageText(row),
    address: addressText(row),
    price: priceText(row),
    href,
  };
};

function PreviewImage({ view, onReady }) {
  const src = imageSrc(view.imageUrl);
  const [failedSrc, setFailedSrc] = useState("");
  const failed = Boolean(src) && failedSrc === src;
  if (!src || failed)
    return <span className="listing-placeholder">No photo</span>;
  return (
    <img
      src={src}
      alt={view.imageAlt || view.title}
      onLoad={() => {
        if (onReady) onReady();
      }}
      onError={() => {
        setFailedSrc(src);
        if (onReady) onReady();
      }}
    />
  );
}

function ParentPreview({ view, onPublish }) {
  const [ready, setReady] = useState(() => !imageSrc(view.imageUrl));
  return (
    <article
      className="listing-card staff-preview"
      aria-label={`Parent preview of ${view.title}`}
    >
      <div className="listing-media">
        <PreviewImage
          key={imageSrc(view.imageUrl) || "none"}
          view={view}
          onReady={() => setReady(true)}
        />
        {view.dateLabel ? (
          <span className="listing-date">{view.dateLabel}</span>
        ) : null}
      </div>
      <div className="listing-copy">
        <strong>
          {view.href ? (
            <a href={view.href} target="_blank" rel="noopener noreferrer">
              {view.title}
            </a>
          ) : (
            view.title
          )}
        </strong>
        <span className="listing-place">{view.address}</span>
        <span className="listing-price">{view.price}</span>
        <dl className="preview-facts">
          <div>
            <dt>Category</dt>
            <dd>{view.category}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{view.dateText}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{view.time}</dd>
          </div>
          <div>
            <dt>Age</dt>
            <dd>{view.age}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{view.address}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd>{view.price}</dd>
          </div>
          <div>
            <dt>Link</dt>
            <dd>
              {view.href ? (
                <a href={view.href} target="_blank" rel="noopener noreferrer">
                  {view.href}
                </a>
              ) : (
                "No page link."
              )}
            </dd>
          </div>
        </dl>
        {onPublish ? (
          <button type="button" onClick={onPublish} disabled={!ready}>
            Publish
          </button>
        ) : null}
      </div>
    </article>
  );
}

function ReviewQueue({
  items,
  viewFor,
  openKey,
  queueKey,
  onOpen,
  onPublish,
  onReject,
}) {
  if (items.length === 0) return <p>Nothing waiting.</p>;
  return (
    <ul className="staff-queue">
      {items.map((item) => {
        const view = viewFor(item);
        const key = `${queueKey}-${item.id}`;
        const open = openKey === key;
        return (
          <li key={key} className="staff-queue-item">
            <div className="staff-queue-row">
              <div>
                <strong>{view.title}</strong>
                <span>{view.category}</span>
              </div>
              <div className="staff-queue-actions">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => onOpen(open ? "" : key)}
                >
                  {open ? "Hide preview" : "Preview"}
                </button>
                <button type="button" onClick={() => onReject(item.id)}>
                  Reject
                </button>
              </div>
            </div>
            {open ? (
              <ParentPreview view={view} onPublish={() => onPublish(item.id)} />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export default function AdminPage({ roles, onHome, onLogOut }) {
  const normalizedRoles = (Array.isArray(roles) ? roles : []).map((role) =>
    String(role || "")
      .trim()
      .toLowerCase(),
  );
  const rank = rankFor(normalizedRoles);
  const canReviewActivities = true;
  const canManagePublishedEvents =
    rank >= rankOf.moderator ||
    normalizedRoles.includes("moderator") ||
    normalizedRoles.includes("admin") ||
    normalizedRoles.includes("super_admin");
  const canReviewProviders =
    rank >= rankOf.admin || normalizedRoles.includes("super_admin");
  const canAssignRoles =
    rank >= rankOf.super_admin || normalizedRoles.includes("super_admin");
  const [providers, setProviders] = useState([]);
  const [activities, setActivities] = useState([]);
  const [events, setEvents] = useState([]);
  const [publishedActivities, setPublishedActivities] = useState([]);
  const [publishedEvents, setPublishedEvents] = useState([]);
  const [reports, setReports] = useState([]);
  const [draftRequest, setDraftRequest] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [draftResult, setDraftResult] = useState(null);
  const [openPreview, setOpenPreview] = useState("");
  const [roleEmail, setRoleEmail] = useState("");
  const [roleCode, setRoleCode] = useState("parent");
  const [assignedRoles, setAssignedRoles] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadQueues = () => {
    if (canReviewProviders) {
      apiRequest("/api/providers/pending")
        .then((data) => setProviders(data.providers || []))
        .catch((requestError) => setError(requestError.message));
    }
    if (canReviewActivities) {
      apiRequest("/api/activities/pending")
        .then((data) => setActivities(data.activities || []))
        .catch((requestError) => setError(requestError.message));
      apiRequest("/api/events/pending")
        .then((data) => setEvents(data.events || []))
        .catch((requestError) => setError(requestError.message));
      apiRequest("/api/reports")
        .then((data) => setReports(data.reports || []))
        .catch((requestError) => setError(requestError.message));
    }
    if (canManagePublishedEvents) {
      apiRequest("/api/activities/live")
        .then((data) => setPublishedActivities(data.activities || []))
        .catch((requestError) => setError(requestError.message));
      apiRequest("/api/events/live")
        .then((data) => setPublishedEvents(data.events || []))
        .catch((requestError) => setError(requestError.message));
    }
  };

  useEffect(() => {
    loadQueues();
  }, [roles]);

  const reviewProvider = async (providerId, approvalStatus) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/providers/${providerId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approval_status: approvalStatus }),
      });
      setMessage(
        approvalStatus === "APPROVED"
          ? "Provider approved."
          : "Provider rejected.",
      );
      loadQueues();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const reviewActivity = async (activityId, publicationStatus) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/activities/${activityId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ publication_status: publicationStatus }),
      });
      setMessage(
        publicationStatus === "PUBLISHED"
          ? "Activity published."
          : "Activity rejected.",
      );
      if (publicationStatus === "PUBLISHED") setOpenPreview("");
      loadQueues();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const markReportReviewed = async (reportId) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/reports/${reportId}`, { method: "PATCH" });
      setMessage("Report marked reviewed.");
      loadQueues();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const submitDraft = async (event) => {
    event.preventDefault();
    if (drafting) return;
    setDrafting(true);
    setError("");
    setDraftResult(null);
    setMessage("Searching public pages…");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 50000);
    try {
      const data = await apiRequest("/api/drafts", {
        method: "POST",
        signal: controller.signal,
        body: JSON.stringify({ request: draftRequest }),
      });
      const created =
        (data.activities || []).length + (data.events || []).length;
      setDraftResult(data);
      setMessage(
        data.message ||
          (created > 0
            ? "Drafts saved for review. They are not published."
            : "Nothing new was saved."),
      );
      if (created > 0) loadQueues();
    } catch (requestError) {
      const aborted = requestError?.name === "AbortError";
      setMessage("");
      setError(
        aborted
          ? "The search did not answer. Nothing was saved."
          : requestError?.message || "Create drafts failed.",
      );
    } finally {
      clearTimeout(timer);
      setDrafting(false);
    }
  };

  const lookupRoles = async () => {
    setError("");
    setMessage("");
    try {
      const data = await apiRequest(
        `/api/roles?email=${encodeURIComponent(roleEmail.trim())}`,
      );
      setAssignedRoles(data.roles || []);
      setMessage(data.message || "");
    } catch (requestError) {
      setAssignedRoles([]);
      setError(requestError.message);
    }
  };

  const assignRole = async (event) => {
    event.preventDefault();
    const action = event.nativeEvent.submitter?.value;
    if (action !== "grant" && action !== "revoke") return;
    setError("");
    setMessage("");
    try {
      const data = await apiRequest("/api/roles", {
        method: "POST",
        body: JSON.stringify({
          email: roleEmail.trim(),
          role_code: roleCode,
          action,
        }),
      });
      setAssignedRoles(data.roles || []);
      setMessage(data.message || "");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const reviewEvent = async (eventId, publicationStatus) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/events/${eventId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ publication_status: publicationStatus }),
      });
      setMessage(
        publicationStatus === "PUBLISHED"
          ? "Event published."
          : "Event rejected.",
      );
      if (publicationStatus === "PUBLISHED") setOpenPreview("");
      loadQueues();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const unpublishListing = async (item) => {
    setError("");
    setMessage("");
    const path =
      item.kind === "activity"
        ? `/api/activities/${item.id}/unpublish`
        : `/api/events/${item.id}/unpublish`;
    try {
      await apiRequest(path, { method: "PATCH" });
      setMessage("Removed from the public site.");
      loadQueues();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const savedDrafts = [
    ...(draftResult?.activities || []).map((item) => ({
      ...item,
      kind: "activity",
    })),
    ...(draftResult?.events || []).map((item) => ({ ...item, kind: "event" })),
  ];
  const publishedItems = [
    ...publishedActivities.map((item) => ({ ...item, kind: "activity" })),
    ...publishedEvents.map((item) => ({ ...item, kind: "event" })),
  ].sort((left, right) =>
    String(left.title || "").localeCompare(String(right.title || "")),
  );

  return (
    <main className="staff-home">
      <header className="staff-bar">
        <div>
          <h1>Staff workspace</h1>
          <p>Your roles: {normalizedRoles.join(", ") || "none"}</p>
        </div>
        <div className="staff-actions">
          <button type="button" onClick={onHome}>
            Home
          </button>
          <button type="button" onClick={onLogOut}>
            Log out
          </button>
        </div>
      </header>
      {message ? <p>{message}</p> : null}
      {error ? <p>{error}</p> : null}

      {canReviewActivities ? (
        <section className="staff-block">
          <h2>Search</h2>
          <p className="staff-note">
            Looks for up to 30 new children’s activities or events in the
            category and place you type. Keeps complete rows and skips pending,
            published, and rejected ones.
          </p>
          <form onSubmit={submitDraft}>
            <label>
              Request
              <textarea
                value={draftRequest}
                onChange={(event) => setDraftRequest(event.target.value)}
                rows={3}
                cols={70}
              />
            </label>
            <button type="submit" disabled={drafting}>
              {drafting ? "Searching…" : "Create drafts"}
            </button>
          </form>
          {savedDrafts.length ? (
            <p className="staff-note">
              {`Saved ${savedDrafts.length} for review. Publish them under Waiting for review.`}
            </p>
          ) : null}
          {draftResult?.skipped?.length ? (
            <ul className="staff-compact">
              {draftResult.skipped.map((item) => (
                <li key={`skipped-${item.kind}-${item.title}`}>
                  {`${item.title} · ${item.reason}`}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {canReviewActivities ? (
        <details className="staff-more">
          <summary>{`Waiting for review (${activities.length + events.length})`}</summary>
          <section>
            <p className="staff-note">
              Open Preview, then Publish. Nothing here is on the public site
              yet.
            </p>
            <div className="staff-queues">
              <div>
                <h3>{`Activities (${activities.length})`}</h3>
                <ReviewQueue
                  items={activities}
                  viewFor={activityView}
                  queueKey="activity"
                  openKey={openPreview}
                  onOpen={setOpenPreview}
                  onPublish={(id) => reviewActivity(id, "PUBLISHED")}
                  onReject={(id) => reviewActivity(id, "REJECTED")}
                />
              </div>
              <div>
                <h3>{`Events (${events.length})`}</h3>
                <ReviewQueue
                  items={events}
                  viewFor={eventView}
                  queueKey="event"
                  openKey={openPreview}
                  onOpen={setOpenPreview}
                  onPublish={(id) => reviewEvent(id, "PUBLISHED")}
                  onReject={(id) => reviewEvent(id, "REJECTED")}
                />
              </div>
            </div>
          </section>
        </details>
      ) : null}

      {canManagePublishedEvents ? (
        <details className="staff-more">
          <summary>{`Published (activities and events) · ${publishedItems.length}`}</summary>
          <section>
            <p className="staff-note">
              Every published activity and event, including ones saved earlier.
              Remove from public site sets it to rejected. The row stays.
            </p>
            {publishedItems.length === 0 ? (
              <p>No published activities or events.</p>
            ) : (
              <ul className="staff-queue">
                {publishedItems.map((item) => {
                  const view =
                    item.kind === "activity"
                      ? activityView(item)
                      : eventView(item);
                  const kindLabel =
                    item.kind === "activity" ? "Activity" : "Event";
                  return (
                    <li
                      key={`live-${item.kind}-${item.id}`}
                      className="staff-queue-item"
                    >
                      <div className="staff-queue-row">
                        <div>
                          <strong>{view.title}</strong>
                          <span>{`${kindLabel} · ${view.category}${view.dateLabel ? ` · ${view.dateLabel}` : ""}`}</span>
                        </div>
                        <div className="staff-queue-actions">
                          <button
                            type="button"
                            onClick={() => unpublishListing(item)}
                          >
                            Remove from public site
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </details>
      ) : null}

      {canReviewActivities ? (
        <details className="staff-more">
          <summary>{`Reports (${reports.length})`}</summary>
          <section>
            <h2>{`Open reports (${reports.length})`}</h2>
            {reports.length === 0 ? <p>No open reports.</p> : null}
            <ul>
              {reports.map((report) => (
                <li key={report.id}>
                  {String(
                    report.activity_title || report.event_title || "Listing",
                  ).toUpperCase()}
                  {` · ${report.reason_code}`}
                  {report.description ? ` · ${report.description}` : ""}
                  {report.review ? (
                    <span>
                      {` Reported review: ${report.review.rating} out of 5. ${report.review.review_text || ""}`}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => markReportReviewed(report.id)}
                  >
                    Mark reviewed
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </details>
      ) : null}

      {canReviewProviders ? (
        <details className="staff-more">
          <summary>{`Providers (${providers.length})`}</summary>
          <section>
            <h2>{`Provider applications (${providers.length})`}</h2>
            {providers.length === 0 ? <p>No provider applications.</p> : null}
            <ul>
              {providers.map((provider) => (
                <li key={provider.id}>
                  {String(provider.display_name || "").toUpperCase()} (
                  {provider.contact_email || provider.contact_phone})
                  <button
                    type="button"
                    onClick={() => reviewProvider(provider.id, "APPROVED")}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewProvider(provider.id, "REJECTED")}
                  >
                    Reject
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </details>
      ) : null}

      {canAssignRoles ? (
        <details className="staff-more">
          <summary>Roles</summary>
          <section>
            <h2>Role assignment</h2>
            <p className="staff-note">
              Super admin only. Enter an account email, choose a role, then
              grant or revoke it. Parent stays until you revoke it here.
            </p>
            <form onSubmit={assignRole}>
              <label>
                Email
                <input
                  type="email"
                  value={roleEmail}
                  onChange={(event) => setRoleEmail(event.target.value)}
                  autoComplete="off"
                  required
                />
              </label>
              <label>
                Role
                <select
                  value={roleCode}
                  onChange={(event) => setRoleCode(event.target.value)}
                >
                  {roleChoices.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </label>
              <div className="staff-actions">
                <button type="submit" value="grant">
                  Grant
                </button>
                <button type="submit" value="revoke">
                  Revoke
                </button>
                <button type="button" onClick={lookupRoles}>
                  Show roles
                </button>
              </div>
            </form>
            {assignedRoles.length ? (
              <p className="staff-note">{`Active roles: ${assignedRoles.join(", ")}.`}</p>
            ) : null}
          </section>
        </details>
      ) : null}
    </main>
  );
}
