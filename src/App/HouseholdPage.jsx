import { useEffect, useRef, useState } from "react";
import { API_URL, apiRequest } from "./api.js";
import { formatChild } from "./formatChild.js";

const reviewsOf = (item) => (Array.isArray(item.reviews) ? item.reviews : []);

const activityImageSrc = (activity) => {
  const url = String(activity.image_url || "");
  if (url.startsWith("/uploads/")) return `${API_URL}${url}`;
  if (url.startsWith("https://") || url.startsWith("http://")) return url;
  return "";
};

const sportsCodes = ["SPORTS", "RECREATION"];
const artsCodes = [
  "ARTS_AND_CRAFTS",
  "MUSIC",
  "EDUCATION",
  "READING_AND_LITERACY",
  "STEM_AND_TECHNOLOGY",
];

const ageInMonths = (child) => {
  const birthText = String(child.date_of_birth || "").slice(0, 10);
  const [year, month, day] = birthText.split("-").map(Number);
  if (!year || !month || !day) return null;
  const birth = new Date(year, month - 1, day);
  const today = new Date();
  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    (today.getMonth() - birth.getMonth());
  if (today.getDate() < birth.getDate()) months -= 1;
  return months < 0 ? 0 : months;
};

const isoDate = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const thisWeekend = () => {
  const today = new Date();
  const day = today.getDay();
  const saturday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  if (day === 0) saturday.setDate(saturday.getDate() - 1);
  else if (day !== 6) saturday.setDate(saturday.getDate() + (6 - day));
  const sunday = new Date(
    saturday.getFullYear(),
    saturday.getMonth(),
    saturday.getDate() + 1,
  );
  return { start: isoDate(saturday), end: isoDate(sunday) };
};

const uniqueById = (rows) => {
  const seen = new Set();
  return rows.filter((row) => {
    if (seen.has(row.id)) return false;
    seen.add(row.id);
    return true;
  });
};

const matchesAge = (activity, months) => {
  const minimum = activity.minimum_age_months;
  const maximum = activity.maximum_age_months;
  const minimumOk =
    minimum === null || minimum === undefined || Number(minimum) <= months;
  const maximumOk =
    maximum === null || maximum === undefined || Number(maximum) >= months;
  return minimumOk && maximumOk;
};

function ActivityImage({ activity }) {
  const imageSrc = activityImageSrc(activity);
  const [failedSrc, setFailedSrc] = useState("");
  const failed = Boolean(imageSrc) && failedSrc === imageSrc;
  if (!imageSrc || failed) {
    return <span className="listing-placeholder">No photo</span>;
  }
  return (
    <img
      src={imageSrc}
      alt={activity.image_alt || String(activity.title || "Activity")}
      onError={() => setFailedSrc(imageSrc)}
    />
  );
}

const listingPlace = (item) => {
  const parts = [item.venue_name, item.address_line_1, item.address_line_2]
    .map((value) => String(value || "").trim())
    .filter(Boolean);
  return parts.join(", ");
};

const listingDate = (item) => {
  const text = String(item.event_date || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  const [year, month, day] = text.split("-").map(Number);
  const months = [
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
  return `${day} ${months[month - 1]} ${year}`;
};

const listingPrice = (item) => {
  if (item.is_free === true) return "Free";
  if (
    item.price_amount === null ||
    item.price_amount === undefined ||
    item.price_amount === ""
  )
    return "";
  return `$${item.price_amount}`;
};

function PlaceMap({ place }) {
  const query = String(place || "").trim();
  if (!query) return null;
  return (
    <iframe
      className="place-map"
      title={`Map of ${query}`}
      src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
      loading="lazy"
    />
  );
}

const eventPageUrl = (item) => {
  if (!item || !Object.prototype.hasOwnProperty.call(item, "event_date"))
    return "";
  const raw = String(item.registration_url || item.online_url || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return raw;
  } catch {
    return "";
  }
};

function ListingCard({ item, actions }) {
  const date = listingDate(item);
  const price = listingPrice(item);
  const place = listingPlace(item);
  const title = String(item.title || "Untitled");
  const href = eventPageUrl(item);
  return (
    <li className="listing-card">
      <div className="listing-media">
        <ActivityImage activity={item} />
        {date ? <span className="listing-date">{date}</span> : null}
      </div>
      <div className="listing-copy">
        <strong>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "inherit",
                font: "inherit",
                textDecoration: "underline",
              }}
            >
              {title}
            </a>
          ) : (
            title
          )}
        </strong>
        {place ? <span className="listing-place">{place}</span> : null}
        {price ? <span className="listing-price">{price}</span> : null}
        {actions}
      </div>
    </li>
  );
}

const fillDraft = (current, items, field) => {
  const next = { ...current };
  for (const item of items) {
    if (next[item.id] !== undefined) continue;
    const mine = reviewsOf(item).find((review) => review.mine);
    if (!mine) continue;
    next[item.id] =
      field === "rating" ? String(mine.rating) : mine.review_text || "";
  }
  return next;
};

function ReportForm({ reason, text, onReason, onText, onSubmit, onClose }) {
  return (
    <form onSubmit={onSubmit}>
      <label>
        Reason
        <select
          value={reason}
          onChange={(event) => onReason(event.target.value)}
        >
          <option value="inaccurate">Inaccurate</option>
          <option value="inappropriate">Inappropriate</option>
          <option value="safety">Safety concern</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label>
        Details
        <input value={text} onChange={(event) => onText(event.target.value)} />
      </label>
      <button type="submit">Submit report</button>
      <button type="button" onClick={onClose}>
        Cancel
      </button>
    </form>
  );
}

function AccountPrompt({ onSignIn, onCreateAccount }) {
  return (
    <p className="guest-prompt">
      <button type="button" onClick={onSignIn}>
        Log in
      </button>
      {" or "}
      <button type="button" onClick={onCreateAccount}>
        create an account
      </button>
      .
    </p>
  );
}

export default function HouseholdPage({
  onHome,
  onLogOut,
  onSignIn,
  onCreateAccount,
  signedInParent = true,
  initialLocation = "",
  initialQuery = "",
  initialCategoryCode = "",
  browse = false,
}) {
  const [children, setChildren] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editDisplayName, setEditDisplayName] = useState("");
  const [editDateOfBirth, setEditDateOfBirth] = useState("");
  const [activities, setActivities] = useState([]);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [section, setSection] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [ageValue, setAgeValue] = useState("");
  const [ageUnit, setAgeUnit] = useState("years");
  const [location, setLocation] = useState(initialLocation);
  const appliedHomeSearch = useRef(false);
  const [places, setPlaces] = useState([]);
  const [byCategory, setByCategory] = useState({});
  const [allActivities, setAllActivities] = useState([]);
  const [nearActivities, setNearActivities] = useState([]);
  const [nearEvents, setNearEvents] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [eventFavorites, setEventFavorites] = useState([]);
  const [listVersion, setListVersion] = useState(0);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [attested, setAttested] = useState({});
  const [eventRatings, setEventRatings] = useState({});
  const [eventComments, setEventComments] = useState({});
  const [eventAttested, setEventAttested] = useState({});
  const [reportTarget, setReportTarget] = useState(null);
  const [reportReason, setReportReason] = useState("inaccurate");
  const [reportText, setReportText] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [unmatchedCategory, setUnmatchedCategory] = useState(false);
  const [calendarDate, setCalendarDate] = useState("");
  const [calendarQuery, setCalendarQuery] = useState("");
  const [calendarRequest, setCalendarRequest] = useState(null);

  useEffect(() => {
    apiRequest("/api/activities/categories")
      .then((data) => setCategories(data.categories || []))
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    if (!signedInParent) return undefined;
    apiRequest("/api/children")
      .then((data) => setChildren(data.children || []))
      .catch((requestError) => setError(requestError.message));

    apiRequest("/api/activities/favorites")
      .then((data) => setFavorites(data.favorites || []))
      .catch((requestError) => setError(requestError.message));

    apiRequest("/api/events/favorites")
      .then((data) => setEventFavorites(data.favorites || []))
      .catch((requestError) => setError(requestError.message));
    return undefined;
  }, [signedInParent]);

  useEffect(() => {
    if (appliedHomeSearch.current) return;
    const place = String(initialLocation || "").trim();
    const query = String(initialQuery || "").trim();
    if (initialCategoryCode) {
      if (categories.length === 0) return;
      const match = categories.find(
        (category) => category.category_code === initialCategoryCode,
      );
      appliedHomeSearch.current = true;
      setSection("activities");
      if (!match) {
        setUnmatchedCategory(true);
        setCategoryId("");
        return;
      }
      setUnmatchedCategory(false);
      setCategoryId(String(match.id));
      return;
    }
    if (browse || query || place) {
      appliedHomeSearch.current = true;
      setUnmatchedCategory(false);
      setSection("all");
    }
  }, [browse, initialCategoryCode, initialQuery, initialLocation, categories]);

  useEffect(() => {
    apiRequest("/api/activities/published")
      .then((data) => setAllActivities(data.activities || []))
      .catch((requestError) => setError(requestError.message));
  }, [listVersion]);

  useEffect(() => {
    if (categories.length === 0) return undefined;
    let cancelled = false;
    Promise.all(
      categories.map(async (category) => {
        const [activityData, eventData] = await Promise.all([
          apiRequest(`/api/activities/published?category_id=${category.id}`),
          apiRequest(`/api/events/published?category_id=${category.id}`),
        ]);
        return {
          code: category.category_code,
          activities: activityData.activities || [],
          events: eventData.events || [],
        };
      }),
    )
      .then((rows) => {
        if (cancelled) return;
        const next = {};
        for (const row of rows) next[row.code] = row;
        setByCategory(next);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [categories, listVersion]);

  useEffect(() => {
    const place = location.trim();
    if (!place) {
      setNearActivities([]);
      setNearEvents([]);
      return undefined;
    }
    let cancelled = false;
    const params = new URLSearchParams();
    params.set("location", place);
    Promise.all([
      apiRequest(`/api/activities/published?${params.toString()}`),
      ...categories.map((category) =>
        apiRequest(
          `/api/events/published?category_id=${category.id}&${params.toString()}`,
        ),
      ),
    ])
      .then(([activityData, ...eventGroups]) => {
        if (cancelled) return;
        setNearActivities(activityData.activities || []);
        setNearEvents(
          uniqueById(eventGroups.flatMap((group) => group.events || [])),
        );
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [location, categories, listVersion]);

  useEffect(() => {
    if (section === "events") return;
    const params = new URLSearchParams();
    const ageMonths =
      ageValue === ""
        ? ""
        : String(
            ageUnit === "years" ? Number(ageValue) * 12 : Number(ageValue),
          );
    if (categoryId) params.set("category_id", categoryId);
    if (ageMonths !== "" && !Number.isNaN(Number(ageMonths)))
      params.set("age_months", ageMonths);
    if (location.trim()) params.set("location", location.trim());
    apiRequest(`/api/activities/published?${params.toString()}`)
      .then((data) => {
        const next = data.activities || [];
        setActivities(next);
        setRatings((current) => fillDraft(current, next, "rating"));
        setComments((current) => fillDraft(current, next, "review_text"));
      })
      .catch((requestError) => setError(requestError.message));
  }, [section, categoryId, ageValue, ageUnit, location, listVersion]);

  useEffect(() => {
    if (section !== "events" || !categoryId) {
      setEvents([]);
      return;
    }
    const params = new URLSearchParams();
    const ageMonths =
      ageValue === ""
        ? ""
        : String(
            ageUnit === "years" ? Number(ageValue) * 12 : Number(ageValue),
          );
    params.set("category_id", categoryId);
    if (ageMonths !== "" && !Number.isNaN(Number(ageMonths)))
      params.set("age_months", ageMonths);
    if (location.trim()) params.set("location", location.trim());
    apiRequest(`/api/events/published?${params.toString()}`)
      .then((data) => {
        const next = data.events || [];
        setEvents(next);
        setEventRatings((current) => fillDraft(current, next, "rating"));
        setEventComments((current) => fillDraft(current, next, "review_text"));
      })
      .catch((requestError) => setError(requestError.message));
  }, [section, categoryId, ageValue, ageUnit, location, listVersion]);

  useEffect(() => {
    const query = location.trim();
    if (query.length < 2) {
      setPlaces([]);
      return;
    }
    const path =
      section === "events" ? "/api/events/places" : "/api/activities/places";
    apiRequest(`${path}?q=${encodeURIComponent(query)}`)
      .then((data) => setPlaces(data.places || []))
      .catch(() => setPlaces([]));
  }, [location, section]);

  const addChild = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const data = await apiRequest("/api/children", {
        method: "POST",
        body: JSON.stringify({
          first_name: firstName,
          display_name: displayName,
          date_of_birth: dateOfBirth,
        }),
      });
      setChildren((current) => [data.child, ...current]);
      setFirstName("");
      setDisplayName("");
      setDateOfBirth("");
      setMessage("Child profile saved.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const startEdit = (child) => {
    setEditingId(child.id);
    setEditFirstName(child.first_name || "");
    setEditDisplayName(child.display_name || "");
    setEditDateOfBirth(String(child.date_of_birth).slice(0, 10));
    setError("");
    setMessage("");
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const data = await apiRequest(`/api/children/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify({
          first_name: editFirstName,
          display_name: editDisplayName,
          date_of_birth: editDateOfBirth,
        }),
      });
      setChildren((current) =>
        current.map((child) =>
          child.id === data.child.id ? data.child : child,
        ),
      );
      setEditingId(null);
      setMessage("Child profile updated.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteChild = async (childId) => {
    setError("");
    setMessage("");

    try {
      await apiRequest(`/api/children/${childId}`, { method: "DELETE" });
      setChildren((current) => current.filter((child) => child.id !== childId));
      if (editingId === childId) {
        setEditingId(null);
      }
      setMessage("Child profile deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const saveReview = async (
    event,
    path,
    mine,
    rating,
    comment,
    experienceAttested,
  ) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await apiRequest(path, {
        method: mine ? "PATCH" : "POST",
        body: JSON.stringify({
          rating: Number(rating),
          review_text: comment || "",
          experience_attested: Boolean(experienceAttested),
        }),
      });
      setMessage(mine ? "Review updated." : "Review saved.");
      setListVersion((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const openReport = (target) => {
    setReportTarget(target);
    setReportReason("inaccurate");
    setReportText("");
    setError("");
    setMessage("");
  };

  const submitReport = async (event) => {
    event.preventDefault();
    if (!reportTarget) return;
    setError("");
    setMessage("");
    const path =
      reportTarget.type === "review"
        ? `/api/reports/reviews/${reportTarget.id}`
        : `/api/reports/activities/${reportTarget.id}`;
    try {
      await apiRequest(path, {
        method: "POST",
        body: JSON.stringify({
          reason_code: reportReason,
          description: reportText,
        }),
      });
      setReportTarget(null);
      setReportText("");
      setReportReason("inaccurate");
      setMessage("Report submitted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const reportForm = (
    <ReportForm
      reason={reportReason}
      text={reportText}
      onReason={setReportReason}
      onText={setReportText}
      onSubmit={submitReport}
      onClose={() => setReportTarget(null)}
    />
  );

  const rowsFor = (codes) => {
    const activities = [];
    const events = [];
    for (const code of codes) {
      const bucket = byCategory[code];
      if (!bucket) continue;
      activities.push(...bucket.activities);
      events.push(...bucket.events);
    }
    return {
      activities: uniqueById(activities),
      events: uniqueById(events),
    };
  };

  const childAges = children
    .map(ageInMonths)
    .filter((months) => Number.isInteger(months));
  const ageActivities =
    childAges.length === 0
      ? []
      : allActivities.filter((activity) =>
          childAges.some((months) => matchesAge(activity, months)),
        );
  const weekend = thisWeekend();
  const weekendEvents = uniqueById(
    Object.values(byCategory)
      .flatMap((bucket) => bucket.events || [])
      .filter((eventItem) => {
        const date = String(eventItem.event_date || "").slice(0, 10);
        return date >= weekend.start && date <= weekend.end;
      }),
  );
  const sports = rowsFor(sportsCodes);
  const arts = rowsFor(artsCodes);
  const calendarNeedle = String(calendarRequest?.query || "")
    .trim()
    .toLowerCase();
  const calendarEvents = calendarRequest?.date
    ? uniqueById(
        Object.values(byCategory).flatMap((bucket) => bucket.events || []),
      ).filter((eventItem) => {
        const date = String(eventItem.event_date || "").slice(0, 10);
        if (date !== calendarRequest.date) return false;
        if (!calendarNeedle) return true;
        const haystack =
          `${eventItem.title || ""} ${eventItem.description || ""} ${listingPlace(eventItem)}`.toLowerCase();
        return haystack.includes(calendarNeedle);
      })
    : [];

  const guideRows = (
    activitiesInSection,
    eventsInSection,
    empty,
    keyPrefix,
  ) => {
    if (activitiesInSection.length === 0 && eventsInSection.length === 0) {
      return <p>{empty}</p>;
    }
    return (
      <ul className="listings">
        {activitiesInSection.map((activity) => (
          <ListingCard key={`${keyPrefix}-a-${activity.id}`} item={activity} />
        ))}
        {eventsInSection.map((eventItem) => (
          <ListingCard
            key={`${keyPrefix}-e-${eventItem.id}`}
            item={eventItem}
            actions={
              signedInParent ? (
                <button
                  type="button"
                  onClick={() => {
                    apiRequest(`/api/events/${eventItem.id}/favorite`, {
                      method: "POST",
                    })
                      .then(() => apiRequest("/api/events/favorites"))
                      .then((data) => setEventFavorites(data.favorites || []))
                      .catch((requestError) => setError(requestError.message));
                  }}
                >
                  Save
                </button>
              ) : null
            }
          />
        ))}
      </ul>
    );
  };

  const keyword = String(initialQuery || "")
    .trim()
    .toLowerCase();
  const placeFilter = location.trim();
  const activityEmpty = unmatchedCategory
    ? "Nothing in this category yet."
    : categoryId && placeFilter
      ? "Nothing matches that place in this category yet."
      : categoryId
        ? "Nothing in this category yet."
        : placeFilter
          ? "Nothing matches that place yet."
          : "No published activities in this view.";
  const eventEmpty = unmatchedCategory
    ? "Nothing in this category yet."
    : categoryId && placeFilter
      ? "Nothing matches that place in this category yet."
      : categoryId
        ? "Nothing in this category yet."
        : placeFilter
          ? "Nothing matches that place yet."
          : "No published events in this view.";
  const listedActivities = keyword
    ? activities.filter((activity) =>
        `${activity.title || ""} ${activity.description || ""}`
          .toLowerCase()
          .includes(keyword),
      )
    : activities;
  const authRequired =
    String(error || "")
      .trim()
      .toLowerCase() === "authentication required";

  return (
    <main className="parent-home">
      <h1>ZenGoPlay</h1>
      <div className="account-actions">
        <button type="button" onClick={onHome}>
          Home
        </button>
        {signedInParent ? (
          <button type="button" onClick={onLogOut}>
            Log out
          </button>
        ) : null}
      </div>
      {signedInParent ? (
        <section className="calendar-search" aria-labelledby="calendar-heading">
          <h2 id="calendar-heading">Calendar</h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setCalendarRequest({
                date: calendarDate,
                query: calendarQuery.trim(),
              });
            }}
          >
            <label>
              Date
              <input
                type="date"
                value={calendarDate}
                onChange={(event) => setCalendarDate(event.target.value)}
                required
              />
            </label>
            <label>
              Search
              <input
                value={calendarQuery}
                onChange={(event) => setCalendarQuery(event.target.value)}
                placeholder="Sports, park, or event"
              />
            </label>
            <button type="submit">Search</button>
          </form>
          {calendarRequest?.date ? (
            guideRows(
              [],
              calendarEvents,
              calendarNeedle
                ? "Nothing matches that search on this date."
                : "Nothing on that date yet.",
              "calendar",
            )
          ) : (
            <p>Choose a date to see events.</p>
          )}
        </section>
      ) : null}
      <h2>What&apos;s happening near me</h2>
      <form onSubmit={(event) => event.preventDefault()}>
        <label>
          City, ZIP, or address
          <input
            value={location}
            placeholder="Start typing a city, ZIP, or street"
            onChange={(event) => setLocation(event.target.value)}
          />
        </label>
        {places.length > 0 ? (
          <ul className="place-list">
            {places.map((place) => (
              <li key={`near-${place}`}>
                <button type="button" onClick={() => setLocation(place)}>
                  {place}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </form>
      <PlaceMap place={location} />
      {location.trim() ? (
        guideRows(
          nearActivities.filter(
            (item) =>
              !keyword ||
              `${item.title || ""} ${item.description || ""}`
                .toLowerCase()
                .includes(keyword),
          ),
          nearEvents.filter(
            (item) =>
              !keyword ||
              `${item.title || ""} ${item.description || ""}`
                .toLowerCase()
                .includes(keyword),
          ),
          keyword
            ? "Nothing matches that search."
            : "Nothing matches that place yet.",
          "near",
        )
      ) : (
        <p>Add a city, ZIP, or address.</p>
      )}
      <h2>Activities for my child&apos;s age</h2>
      {children.length === 0 ? (
        <p>Add a child to see activities for their age.</p>
      ) : (
        guideRows(ageActivities, [], "Nothing for your child's age yet.", "age")
      )}
      <h2>This weekend</h2>
      {guideRows([], weekendEvents, "Nothing this weekend yet.", "weekend")}
      <h2>Sports and recreation</h2>
      {guideRows(
        sports.activities,
        sports.events,
        "Nothing in sports and recreation yet.",
        "sports",
      )}
      <h2>Arts and learning</h2>
      {guideRows(
        arts.activities,
        arts.events,
        "Nothing in arts and learning yet.",
        "arts",
      )}
      {signedInParent ? (
        <>
          <h2>Your children</h2>
          <ul className="plain-list">
            {children.map((child) => (
              <li key={`header-${child.id}`}>{formatChild(child)}</li>
            ))}
          </ul>
          <h2>Saved favorites</h2>
          <ul className="plain-list">
            {favorites.map((activity) => (
              <li key={`saved-${activity.id}`}>
                {String(activity.title || "").toUpperCase()}
              </li>
            ))}
            {eventFavorites.map((eventItem) => (
              <li key={`saved-event-${eventItem.id}`}>
                {String(eventItem.title || "").toUpperCase()}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <nav className="view-tabs">
        <button
          type="button"
          aria-pressed={section === "all"}
          onClick={() => {
            setUnmatchedCategory(false);
            setSection("all");
            setCategoryId("");
          }}
        >
          All
        </button>
        <button
          type="button"
          aria-pressed={section === "activities"}
          onClick={() => {
            setUnmatchedCategory(false);
            setSection("activities");
            setCategoryId("");
          }}
        >
          Activities
        </button>
        <button
          type="button"
          aria-pressed={section === "events"}
          onClick={() => {
            setUnmatchedCategory(false);
            setSection("events");
            setCategoryId("");
          }}
        >
          Events
        </button>
      </nav>
      {section ? (
        <label className="category-choice">
          Category
          <select
            value={categoryId}
            onChange={(event) => {
              setUnmatchedCategory(false);
              setCategoryId(event.target.value);
            }}
          >
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.category_name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {section && section !== "all" && !categoryId && !unmatchedCategory ? (
        <p>Choose a category.</p>
      ) : null}
      {unmatchedCategory ? <p>Nothing in this category yet.</p> : null}
      {section === "events" && categoryId ? (
        <>
          <h2>Events</h2>
          <form onSubmit={(event) => event.preventDefault()}>
            <label>
              Age
              <input
                value={ageValue}
                onChange={(event) => setAgeValue(event.target.value)}
              />
              <select
                value={ageUnit}
                onChange={(event) => setAgeUnit(event.target.value)}
              >
                <option value="months">months</option>
                <option value="years">years</option>
              </select>
            </label>
            <label>
              City, ZIP, or address
              <input
                value={location}
                placeholder="Start typing a city, ZIP, or street"
                onChange={(event) => setLocation(event.target.value)}
              />
            </label>
            {places.length > 0 ? (
              <ul className="place-list">
                {places.map((place) => (
                  <li key={place}>
                    <button type="button" onClick={() => setLocation(place)}>
                      {place}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </form>
          {events.length === 0 ? <p>{eventEmpty}</p> : null}
          <ul className="listings">
            {events.map((eventItem) => {
              const mine = reviewsOf(eventItem).find((review) => review.mine);
              const showReport =
                reportTarget &&
                reportTarget.type === "review" &&
                reviewsOf(eventItem).some(
                  (review) => review.id === reportTarget.id,
                );
              return (
                <ListingCard
                  key={eventItem.id}
                  item={eventItem}
                  actions={
                    signedInParent ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            apiRequest(`/api/events/${eventItem.id}/favorite`, {
                              method: "POST",
                            })
                              .then(() => apiRequest("/api/events/favorites"))
                              .then((data) =>
                                setEventFavorites(data.favorites || []),
                              )
                              .catch((requestError) =>
                                setError(requestError.message),
                              );
                          }}
                        >
                          Save
                        </button>
                        <ul>
                          {reviewsOf(eventItem).map((review) => (
                            <li key={review.id}>
                              {review.rating} out of 5. {review.review_text}
                              <button
                                type="button"
                                onClick={() =>
                                  openReport({ type: "review", id: review.id })
                                }
                              >
                                Report
                              </button>
                            </li>
                          ))}
                        </ul>
                        {showReport ? reportForm : null}
                        <form
                          onSubmit={(event) =>
                            saveReview(
                              event,
                              `/api/events/${eventItem.id}/parent-reviews`,
                              mine,
                              eventRatings[eventItem.id],
                              eventComments[eventItem.id],
                              eventAttested[eventItem.id],
                            )
                          }
                        >
                          <label>
                            Rating
                            <select
                              value={eventRatings[eventItem.id] || ""}
                              onChange={(event) =>
                                setEventRatings((current) => ({
                                  ...current,
                                  [eventItem.id]: event.target.value,
                                }))
                              }
                              required
                            >
                              <option value="">Choose a rating</option>
                              <option value="1">1</option>
                              <option value="2">2</option>
                              <option value="3">3</option>
                              <option value="4">4</option>
                              <option value="5">5</option>
                            </select>
                          </label>
                          <label>
                            Comment
                            <input
                              value={eventComments[eventItem.id] || ""}
                              onChange={(event) =>
                                setEventComments((current) => ({
                                  ...current,
                                  [eventItem.id]: event.target.value,
                                }))
                              }
                              required
                            />
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={Boolean(eventAttested[eventItem.id])}
                              onChange={(event) =>
                                setEventAttested((current) => ({
                                  ...current,
                                  [eventItem.id]: event.target.checked,
                                }))
                              }
                              required
                            />
                            I am reviewing my own experience.
                          </label>
                          <button type="submit">
                            {mine ? "Update review" : "Save review"}
                          </button>
                        </form>
                      </>
                    ) : null
                  }
                />
              );
            })}
          </ul>
        </>
      ) : null}
      {!section ||
      section === "events" ||
      (section === "activities" && !categoryId) ? null : (
        <>
          <form onSubmit={(event) => event.preventDefault()}>
            <label>
              Age
              <input
                value={ageValue}
                onChange={(event) => setAgeValue(event.target.value)}
              />
              <select
                value={ageUnit}
                onChange={(event) => setAgeUnit(event.target.value)}
              >
                <option value="months">months</option>
                <option value="years">years</option>
              </select>
            </label>
            <label>
              City, ZIP, or address
              <input
                value={location}
                placeholder="Start typing a city, ZIP, or street"
                onChange={(event) => setLocation(event.target.value)}
              />
            </label>
            {places.length > 0 ? (
              <ul className="place-list">
                {places.map((place) => (
                  <li key={place}>
                    <button type="button" onClick={() => setLocation(place)}>
                      {place}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </form>
          {listedActivities.length === 0 ? <p>{activityEmpty}</p> : null}
          <ul className="listings">
            {listedActivities.map((activity) => {
              const mine = reviewsOf(activity).find((review) => review.mine);
              const showReport =
                reportTarget &&
                ((reportTarget.type === "activity" &&
                  reportTarget.id === activity.id) ||
                  (reportTarget.type === "review" &&
                    reviewsOf(activity).some(
                      (review) => review.id === reportTarget.id,
                    )));
              return (
                <ListingCard
                  key={activity.id}
                  item={activity}
                  actions={
                    signedInParent ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            apiRequest(
                              `/api/activities/${activity.id}/favorite`,
                              { method: "POST" },
                            )
                              .then(() =>
                                apiRequest("/api/activities/favorites"),
                              )
                              .then((data) =>
                                setFavorites(data.favorites || []),
                              )
                              .catch((requestError) =>
                                setError(requestError.message),
                              );
                          }}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openReport({ type: "activity", id: activity.id })
                          }
                        >
                          Report
                        </button>
                        <ul>
                          {reviewsOf(activity).map((review) => (
                            <li key={review.id}>
                              {review.rating} out of 5. {review.review_text}
                              <button
                                type="button"
                                onClick={() =>
                                  openReport({ type: "review", id: review.id })
                                }
                              >
                                Report
                              </button>
                            </li>
                          ))}
                        </ul>
                        {showReport ? reportForm : null}
                        <form
                          onSubmit={(event) =>
                            saveReview(
                              event,
                              `/api/activities/${activity.id}/parent-reviews`,
                              mine,
                              ratings[activity.id],
                              comments[activity.id],
                              attested[activity.id],
                            )
                          }
                        >
                          <label>
                            Rating
                            <select
                              value={ratings[activity.id] || ""}
                              onChange={(event) =>
                                setRatings((current) => ({
                                  ...current,
                                  [activity.id]: event.target.value,
                                }))
                              }
                              required
                            >
                              <option value="">Choose a rating</option>
                              <option value="1">1</option>
                              <option value="2">2</option>
                              <option value="3">3</option>
                              <option value="4">4</option>
                              <option value="5">5</option>
                            </select>
                          </label>
                          <label>
                            Comment
                            <input
                              value={comments[activity.id] || ""}
                              onChange={(event) =>
                                setComments((current) => ({
                                  ...current,
                                  [activity.id]: event.target.value,
                                }))
                              }
                              required
                            />
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={Boolean(attested[activity.id])}
                              onChange={(event) =>
                                setAttested((current) => ({
                                  ...current,
                                  [activity.id]: event.target.checked,
                                }))
                              }
                              required
                            />
                            I am reviewing my own experience.
                          </label>
                          <button type="submit">
                            {mine ? "Update review" : "Save review"}
                          </button>
                        </form>
                      </>
                    ) : null
                  }
                />
              );
            })}
          </ul>
        </>
      )}
      {signedInParent ? (
        <>
          <form onSubmit={addChild}>
            <label>
              First name
              <input
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                required
              />
            </label>
            <label>
              Display name
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                required
              />
            </label>
            <label>
              Date of birth
              <input
                type="date"
                value={dateOfBirth}
                onChange={(event) => setDateOfBirth(event.target.value)}
                required
              />
            </label>
            <button type="submit">Add child</button>
          </form>
          {message ? <p>{message}</p> : null}
          {authRequired ? (
            <AccountPrompt
              onSignIn={onSignIn}
              onCreateAccount={onCreateAccount}
            />
          ) : error ? (
            <p>{error}</p>
          ) : null}
          <ul className="plain-list">
            {children.map((child) => (
              <li key={child.id}>
                {editingId === child.id ? (
                  <form onSubmit={saveEdit}>
                    <input
                      value={editFirstName}
                      onChange={(event) => setEditFirstName(event.target.value)}
                      required
                    />
                    <input
                      value={editDisplayName}
                      onChange={(event) =>
                        setEditDisplayName(event.target.value)
                      }
                      required
                    />
                    <input
                      type="date"
                      value={editDateOfBirth}
                      onChange={(event) =>
                        setEditDateOfBirth(event.target.value)
                      }
                      required
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    {formatChild(child)}
                    <button type="button" onClick={() => startEdit(child)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => deleteChild(child.id)}>
                      Delete
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          {error && !authRequired ? <p>{error}</p> : null}
          <AccountPrompt
            onSignIn={onSignIn}
            onCreateAccount={onCreateAccount}
          />
        </>
      )}
    </main>
  );
}
