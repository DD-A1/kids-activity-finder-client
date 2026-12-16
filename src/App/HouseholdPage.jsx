import { useEffect, useState } from "react";
import { API_URL, apiRequest } from "./api.js";
import { PictureIcon } from "./pictureIcons.jsx";

const reviewsOf = (item) => (Array.isArray(item.reviews) ? item.reviews : []);

const activityImageSrc = (activity) => {
  const url = String(activity.image_url || "");
  if (url.startsWith("/uploads/")) return `${API_URL}${url}`;
  if (url.startsWith("https://") || url.startsWith("http://")) return url;
  return "";
};

const categoryTiles = [
  { id: "sports", label: "Sports", icon: "ball", tone: "sports", line: "ball" },
  {
    id: "education",
    label: "Education",
    icon: "flask",
    tone: "education",
    line: "learn",
  },
  {
    id: "arts",
    label: "Arts and crafts",
    icon: "palette",
    tone: "arts",
    line: "palette",
  },
  { id: "music", label: "Music", icon: "note", tone: "music", line: "note" },
  {
    id: "recreation",
    label: "Recreation",
    icon: "sun",
    tone: "recreation",
    line: "lion",
  },
  {
    id: "reading",
    label: "Reading and Literacy",
    icon: "book",
    tone: "reading",
    line: "book",
  },
  {
    id: "stem",
    label: "STEM and Technology",
    icon: "robot",
    tone: "stem",
    line: "learn",
  },
  { id: "camps", label: "Camps", icon: "tent", tone: "camps", line: "tent" },
];

const ageBands = [
  { id: "0-2", label: "0–2", min: 0, max: 35 },
  { id: "3-5", label: "3–5", min: 36, max: 71 },
  { id: "6-8", label: "6–8", min: 72, max: 107 },
  { id: "9-12", label: "9–12", min: 108, max: 155 },
  { id: "13-17", label: "13–17", min: 156, max: 215 },
];

const codeForTile = {
  sports: "SPORTS",
  education: "EDUCATION",
  arts: "ARTS_AND_CRAFTS",
  music: "MUSIC",
  recreation: "RECREATION",
  reading: "READING_AND_LITERACY",
  stem: "STEM_AND_TECHNOLOGY",
  SPORTS: "SPORTS",
  EDUCATION: "EDUCATION",
  ARTS_AND_CRAFTS: "ARTS_AND_CRAFTS",
  MUSIC: "MUSIC",
  RECREATION: "RECREATION",
  READING_AND_LITERACY: "READING_AND_LITERACY",
  STEM_AND_TECHNOLOGY: "STEM_AND_TECHNOLOGY",
};

function ParentIcon({ name }) {
  const paths = {
    ball: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 0v16M4.6 9.2h14.8M4.6 14.8h14.8",
    palette:
      "M12 4.5a7.5 7.5 0 1 0 0 15h1.5a1.7 1.7 0 0 0 0-3.4H12a2 2 0 0 1-1.8-2.6A6.2 6.2 0 0 1 12 4.5Z",
    learn: "M9 4h6v6l-3 2-3-2V4ZM8 18h8M10 18v-3M14 18v-3",
    tent: "M4 18 12 5l8 13H4ZM12 18v-6",
    note: "M9 17.5V7l10-2v10.2M6.8 17.5a2.2 2.2 0 1 0 0.1 0M16.8 15.2a2.2 2.2 0 1 0 0.1 0",
    lion: "M12 8.5a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4ZM8.2 8.2 6.2 6.6M15.8 8.2 17.8 6.6M8.2 15.8 6.2 17.4M15.8 15.8 17.8 17.4M12 5.2V3.5M12 18.8V20.5",
    party: "M5 19 13 5l6 6-8 8H5v-0ZM13 5l2.5 2.5M16.5 7.5 19 6",
    tree: "M12 20v-5M8 15h8l-2.2-3.2H16L12 6 8 11.8h2.2L8 15Z",
    trophy:
      "M8 5h8v4a4 4 0 0 1-8 0V5ZM6 6H8M16 6h2M8 6a4 4 0 0 0-3 3.5A3 3 0 0 0 8 12M16 6a4 4 0 0 1 3 3.5A3 3 0 0 1 16 12M12 13v3M9 19h6",
    book: "M12 6.2C10.6 5 8.8 4.4 5 4.4v13.2c3.8 0 5.6.6 7 1.8 1.4-1.2 3.2-1.8 7-1.8V4.4c-3.8 0-5.6.6-7 1.8ZM12 6.2v13.2",
    ticket:
      "M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v2a2 2 0 0 0 0 4v1a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 15.5v-1a2 2 0 0 0 0-4v-2Z",
    calendar:
      "M6 5.5h12A1.5 1.5 0 0 1 19.5 7v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V7A1.5 1.5 0 0 1 6 5.5ZM8 4v3M16 4v3M4.5 10h15",
    home: "M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5Z",
    search: "M11 6.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM15 15l4 4",
    heart:
      "M12 18s-6.2-3.7-6.2-8A3.4 3.4 0 0 1 12 8a3.4 3.4 0 0 1 6.2 2c0 4.3-6.2 8-6.2 8Z",
    person:
      "M12 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 12 12ZM6.5 19.2a5.5 5.5 0 0 1 11 0",
    clock: "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 8v4.5l3 2",
    dollar:
      "M12 4.5v15M8.5 8.2c.6-1.4 2-2.2 3.5-2.2 2 0 3.5 1.2 3.5 2.8S14 11.5 12 11.5s-3.5 1.1-3.5 2.7 1.5 2.8 3.5 2.8c1.5 0 2.9-.8 3.5-2.2",
    pin: "M12 20s6-5.2 6-9a6 6 0 1 0-12 0c0 3.8 6 9 6 9ZM12 11.2a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z",
    back: "M15 6 9 12l6 6",
    sliders: "M5 7h14M5 12h14M5 17h14M8 7v0M14 12v0M10 17v0",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={paths[name] || paths.ball}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const listingText = (item) =>
  `${item.title || ""} ${item.short_description || ""} ${item.description || ""} ${item.venue_name || ""} ${item.address_line_1 || ""}`;

const categoryLabel = (item) => {
  if (item.category_name) return item.category_name;
  const names = {
    SPORTS: "Sports",
    ARTS_AND_CRAFTS: "Arts",
    EDUCATION: "Education",
    READING_AND_LITERACY: "Reading and Literacy",
    STEM_AND_TECHNOLOGY: "STEM and Technology",
    MUSIC: "Music",
    RECREATION: "Recreation",
  };
  return (
    names[item.category_code] ||
    (item.kind === "event" ? "Events" : "Activities")
  );
};

const cityOf = (item) => {
  const stated = String(item.city || item.city_name || "").trim();
  if (stated) return stated;
  const address = [item.address_line_1, item.address_line_2]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
  const withComma = address.match(
    /,\s*([A-Za-z][A-Za-z .'-]{0,40}?),\s*([A-Z]{2})\b/,
  );
  if (withComma) return `${withComma[1].trim()}, ${withComma[2]}`;
  const withZip = address.match(
    /,\s*([A-Za-z][A-Za-z .'-]{0,40}?)\s+([A-Z]{2})\s+\d{5}\b/,
  );
  if (withZip) return `${withZip[1].trim()}, ${withZip[2]}`;
  return "";
};

const ageLabel = (item) => {
  const minimum = item.minimum_age_months;
  const maximum = item.maximum_age_months;
  const years = (months) => Math.floor(Number(months) / 12);
  if (
    minimum !== null &&
    minimum !== undefined &&
    maximum !== null &&
    maximum !== undefined
  ) {
    if (Number(minimum) < 24 || Number(maximum) < 24)
      return `Ages ${minimum}–${maximum} mo`;
    return `Ages ${years(minimum)}–${years(maximum)}`;
  }
  const text = `${item.short_description || ""} ${item.description || ""}`;
  if (/\ball ages\b/i.test(text)) return "All ages";
  const span = text.match(/\bAges?\s+(\d+)\s+through\s+(\d+)\s+years/i);
  if (span) return `Ages ${span[1]}–${span[2]}`;
  const grades = text.match(/\bGrades?\s+(\d+)\s+through\s+(\d+)/i);
  if (grades) return `Grades ${grades[1]}–${grades[2]}`;
  const kinder = text.match(/Kindergarten through grade\s+(\d+)/i);
  if (kinder) return `Kindergarten–grade ${kinder[1]}`;
  const plus = text.match(/\bAges?\s+(\d+)\s+and up/i);
  if (plus) return `Ages ${plus[1]}+`;
  return "";
};

const shortLine = (item) => {
  const raw = String(item.short_description || item.description || "")
    .replace(/\s+/g, " ")
    .trim();
  const cleaned = raw
    .replace(/Found on a public page\./gi, "")
    .replace(/Not published\./gi, "")
    .replace(/Source:\s*https?:\/\/\S+/gi, "")
    .replace(/Public image:\s*https?:\/\/\S+/gi, "")
    .replace(/Price \$[\d.]+\./gi, "")
    .replace(/\bKids [\w\s]+ (?:class|camp|club)\./gi, "")
    .trim();
  if (!cleaned) return "";
  const sentence = cleaned.split(/(?<=[.!])\s/)[0];
  return sentence.length > 88 ? `${sentence.slice(0, 85).trim()}…` : sentence;
};

const detailSummary = (item) => {
  const raw = String(item.short_description || item.description || "")
    .replace(/\s+/g, " ")
    .trim();
  const cleaned = raw
    .replace(/Found on a public page\./gi, "")
    .replace(/Not published\./gi, "")
    .replace(/Source:\s*https?:\/\/\S+/gi, "")
    .replace(/Public image:\s*https?:\/\/\S+/gi, "")
    .replace(/Page:\s*https?:\/\/\S+/gi, "")
    .replace(/Price was not listed\./gi, "")
    .trim();
  if (!cleaned) return "";
  return cleaned.length > 320 ? `${cleaned.slice(0, 317).trim()}…` : cleaned;
};

const clockLabel = (item) => {
  const start = String(item.start_time || "").trim();
  const end = String(item.end_time || "").trim();
  const fromStamp = String(item.start_at || "").match(/T(\d{2}:\d{2})/);
  const startText = /^\d{2}:\d{2}/.test(start)
    ? start.slice(0, 5)
    : fromStamp
      ? fromStamp[1]
      : "";
  const endText = /^\d{2}:\d{2}/.test(end) ? end.slice(0, 5) : "";
  if (startText && endText) return `${startText}–${endText}`;
  return startText;
};

const bookingUrl = (item) => {
  const raw = String(item.registration_url || item.online_url || "").trim();
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? raw
      : "";
  } catch {
    return "";
  }
};

const providerName = (item) => {
  const nested =
    item.provider && typeof item.provider === "object" ? item.provider : null;
  const named =
    item.provider_display_name ||
    item.provider_name ||
    item.organization_name ||
    (nested ? nested.display_name || nested.name : "");
  return String(named || "").trim();
};

const priceAmount = (item) => {
  if (item.is_free === true) return 0;
  if (
    item.price_amount === null ||
    item.price_amount === undefined ||
    item.price_amount === ""
  )
    return null;
  const amount = Number(item.price_amount);
  return Number.isFinite(amount) ? amount : null;
};

const priceLabel = (item) => {
  const amount = priceAmount(item);
  if (amount === null) return "";
  if (amount === 0) return "Free";
  const shown = Number.isInteger(amount)
    ? String(amount)
    : amount.toFixed(2).replace(/\.00$/, "");
  return `$${shown}`;
};

const childLine = (child) => {
  const name =
    String(child.display_name || child.first_name || "Child").trim() || "Child";
  const months = ageInMonths(child);
  if (!Number.isInteger(months)) return name;
  const age =
    months < 24
      ? `${months} ${months === 1 ? "month" : "months"}`
      : `${Math.floor(months / 12)} ${Math.floor(months / 12) === 1 ? "year" : "years"}`;
  return `${name}, ${age}`;
};

const matchesTile = (item, tile) => {
  if (!tile) return true;
  const text = listingText(item);
  if (tile === "camps") return /\bcamps?\b/i.test(text);
  const code = codeForTile[tile];
  if (!code) return false;
  return item.category_code === code;
};

const settingOf = (item) => {
  const text = listingText(item).toLowerCase();
  const outdoor = /\boutdoor|\bpark\b|\bgarden\b|\btrail\b|\bplayground\b/.test(
    text,
  );
  const indoor =
    /\bindoor\b|\bstudio\b|\bmuseum\b|\bclassroom\b|\blibrary\b/.test(text);
  if (outdoor && !indoor) return "outdoor";
  if (indoor && !outdoor) return "indoor";
  return "";
};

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

const itemAgeSpan = (item) => {
  const minimum = item.minimum_age_months;
  const maximum = item.maximum_age_months;
  const hasRange =
    (minimum !== null && minimum !== undefined) ||
    (maximum !== null && maximum !== undefined);
  if (hasRange) {
    const start =
      minimum === null || minimum === undefined ? 0 : Number(minimum);
    const end =
      maximum === null || maximum === undefined ? 215 : Number(maximum);
    return [start, end];
  }
  const text = `${item.short_description || ""} ${item.description || ""}`;
  const span = text.match(/\bAges?\s+(\d+)\s+through\s+(\d+)\s+years/i);
  if (span) return [Number(span[1]) * 12, Number(span[2]) * 12 + 11];
  if (/\ball ages\b/i.test(text)) return [0, 215];
  return null;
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

function PlaceMap({ place }) {
  const query = String(place || "").trim();
  if (!query) return null;
  // maps.google.com?q=&output=embed redirects with X-Frame-Options: SAMEORIGIN, so the frame stays blank.
  return (
    <iframe
      className="place-map"
      title={`Map of ${query}`}
      src={`https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s${encodeURIComponent(query)}`}
    />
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
  const [categories, setCategories] = useState([]);
  const [location, setLocation] = useState(initialLocation);
  const [byCategory, setByCategory] = useState({});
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
  const [parentView, setParentView] = useState(
    browse || initialQuery || initialLocation || initialCategoryCode
      ? "explore"
      : "home",
  );
  const [homeChosen, setHomeChosen] = useState(false);
  const [exploreQuery, setExploreQuery] = useState(initialQuery);
  const [dashQuery, setDashQuery] = useState("");
  const [exploreTile, setExploreTile] = useState(
    initialCategoryCode === "CAMPS" ? "camps" : "",
  );
  const [appliedCategoryCode, setAppliedCategoryCode] = useState(
    !initialCategoryCode || initialCategoryCode === "CAMPS"
      ? initialCategoryCode
      : "",
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openDetail, setOpenDetail] = useState("");
  const [filters, setFilters] = useState({
    childId: "",
    ageBand: "",
    categories: [],
    date: "",
    customDate: "",
    distance: "",
    price: "",
    indoor: true,
    outdoor: true,
    oneTime: true,
    recurring: true,
    sort: "recommended",
  });

  if (
    !homeChosen &&
    initialCategoryCode &&
    initialCategoryCode !== "CAMPS" &&
    appliedCategoryCode !== initialCategoryCode &&
    categories.length > 0
  ) {
    setAppliedCategoryCode(initialCategoryCode);
    const match = categories.find(
      (category) => category.category_code === initialCategoryCode,
    );
    if (!match) {
      setUnmatchedCategory(true);
    } else {
      setUnmatchedCategory(false);
      setExploreTile(match.category_code);
      setParentView("explore");
    }
  }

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

  const catalog = (() => {
    const rows = [];
    const seen = new Set();
    for (const [code, bucket] of Object.entries(byCategory)) {
      for (const activity of bucket.activities || []) {
        const key = `${code}:activity:${activity.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push({ ...activity, category_code: code, kind: "activity" });
      }
      for (const eventItem of bucket.events || []) {
        const key = `${code}:event:${eventItem.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push({ ...eventItem, category_code: code, kind: "event" });
      }
    }
    return rows;
  })();

  const detailKey = (item) =>
    `${item.category_code || ""}:${item.kind}:${item.id}`;
  const tileOn = (id) =>
    exploreTile === id ||
    (Boolean(codeForTile[id]) && codeForTile[id] === exploreTile);
  const today = new Date();
  const todayIso = isoDate(today);
  const tomorrowIso = isoDate(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
  );
  const weekend = thisWeekend();
  const selectedChild = children.find(
    (child) => String(child.id) === String(filters.childId),
  );
  const selectedMonths = selectedChild ? ageInMonths(selectedChild) : null;
  const placeNeedle = location.trim().toLowerCase();
  const searchNeedle = exploreQuery.trim().toLowerCase();

  const ageMatches = (item) => {
    if (!Number.isInteger(selectedMonths)) return true;
    const hasRange =
      (item.minimum_age_months !== null &&
        item.minimum_age_months !== undefined) ||
      (item.maximum_age_months !== null &&
        item.maximum_age_months !== undefined);
    if (hasRange) return matchesAge(item, selectedMonths);
    const text = `${item.short_description || ""} ${item.description || ""}`;
    const span = text.match(/\bAges?\s+(\d+)\s+through\s+(\d+)\s+years/i);
    if (span) {
      const minimum = Number(span[1]) * 12;
      const maximum = Number(span[2]) * 12 + 11;
      return selectedMonths >= minimum && selectedMonths <= maximum;
    }
    if (/\ball ages\b/i.test(text)) return true;
    return false;
  };

  const ageBandMatches = (item) => {
    if (!filters.ageBand) return true;
    const band = ageBands.find((row) => row.id === filters.ageBand);
    if (!band) return true;
    const span = itemAgeSpan(item);
    if (!span) return false;
    return span[1] >= band.min && span[0] <= band.max;
  };

  const dateMatches = (item) => {
    if (!filters.date) return true;
    const date = String(item.event_date || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    if (filters.date === "today") return date === todayIso;
    if (filters.date === "tomorrow") return date === tomorrowIso;
    if (filters.date === "weekend")
      return date >= weekend.start && date <= weekend.end;
    if (filters.date === "custom")
      return Boolean(filters.customDate) && date === filters.customDate;
    return true;
  };

  const priceMatches = (item) => {
    if (!filters.price) return true;
    const amount = priceAmount(item);
    if (filters.price === "free") return amount === 0;
    if (amount === null) return false;
    if (filters.price === "under-25") return amount < 25;
    if (filters.price === "25-50") return amount >= 25 && amount <= 50;
    if (filters.price === "50-plus") return amount > 50;
    return true;
  };

  const activeCategories = filters.categories.length
    ? filters.categories
    : exploreTile
      ? [exploreTile]
      : [];

  const exploreRows = catalog.filter((item) => {
    if (
      activeCategories.length &&
      !activeCategories.some((tile) => matchesTile(item, tile))
    )
      return false;
    if (searchNeedle) {
      const haystack =
        `${listingText(item)} ${categoryLabel(item)} ${cityOf(item)}`.toLowerCase();
      if (!haystack.includes(searchNeedle)) return false;
    }
    if (placeNeedle) {
      const haystack =
        `${listingText(item)} ${item.address_line_2 || ""}`.toLowerCase();
      if (!haystack.includes(placeNeedle)) return false;
    }
    if (
      !dateMatches(item) ||
      !priceMatches(item) ||
      !ageMatches(item) ||
      !ageBandMatches(item)
    )
      return false;
    const setting = settingOf(item);
    if (!filters.indoor && !filters.outdoor) return false;
    if (!filters.indoor && setting === "indoor") return false;
    if (!filters.outdoor && setting === "outdoor") return false;
    if (!filters.oneTime && item.kind === "event") return false;
    if (!filters.recurring && item.kind === "activity") return false;
    return true;
  });
  if (filters.sort === "price") {
    exploreRows.sort((left, right) => {
      const leftAmount = priceAmount(left);
      const rightAmount = priceAmount(right);
      if (leftAmount === null && rightAmount === null) return 0;
      if (leftAmount === null) return 1;
      if (rightAmount === null) return -1;
      return leftAmount - rightAmount;
    });
  }

  const highlights = [...catalog]
    .sort((left, right) => {
      const rank = (item) => (activityImageSrc(item) ? 0 : 1);
      return rank(left) - rank(right);
    })
    .slice(0, 4);

  const savedRows = [
    ...favorites.map(
      (row) =>
        catalog.find(
          (item) => item.kind === "activity" && item.id === row.id,
        ) || { ...row, kind: "activity" },
    ),
    ...eventFavorites.map(
      (row) =>
        catalog.find((item) => item.kind === "event" && item.id === row.id) || {
          ...row,
          kind: "event",
        },
    ),
  ];

  const savedAlready = (item) => {
    const list = item.kind === "event" ? eventFavorites : favorites;
    return list.some((row) => row.id === item.id);
  };

  const saveItem = (item) => {
    const path =
      item.kind === "event"
        ? `/api/events/${item.id}/favorite`
        : `/api/activities/${item.id}/favorite`;
    const refresh =
      item.kind === "event"
        ? "/api/events/favorites"
        : "/api/activities/favorites";
    apiRequest(path, { method: "POST" })
      .then(() => apiRequest(refresh))
      .then((data) => {
        if (item.kind === "event") setEventFavorites(data.favorites || []);
        else setFavorites(data.favorites || []);
      })
      .catch((requestError) => setError(requestError.message));
  };

  const openListing = (item) => {
    setOpenDetail(detailKey(item));
  };

  const goDashboard = () => {
    setHomeChosen(true);
    setParentView("home");
    setOpenDetail("");
    window.scrollTo(0, 0);
  };

  const chooseTile = (tile) => {
    setExploreTile(tile);
    setFilters((current) => ({ ...current, categories: tile ? [tile] : [] }));
    setUnmatchedCategory(false);
    setOpenDetail("");
    setParentView("explore");
  };

  const setFilter = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const checkedCategories = () => {
    if (filters.categories.length) return filters.categories;
    const fromTile = categoryTiles.find((tile) => tileOn(tile.id));
    return fromTile ? [fromTile.id] : [];
  };

  const toggleSheetCategory = (id) => {
    const currentIds = checkedCategories();
    const categories = currentIds.includes(id)
      ? currentIds.filter((item) => item !== id)
      : [...currentIds, id];
    setFilters((current) => ({ ...current, categories }));
    setExploreTile(categories.length === 1 ? categories[0] : "");
  };

  const resetFilters = () => {
    setExploreTile("");
    setFilters((current) => ({
      childId: "",
      ageBand: "",
      categories: [],
      date: "",
      customDate: "",
      distance: "",
      price: "",
      indoor: true,
      outdoor: true,
      oneTime: true,
      recurring: true,
      sort: current.sort,
    }));
  };

  const profileMark = (() => {
    const child = children[0];
    const name = String(child?.display_name || child?.first_name || "P").trim();
    return (name[0] || "P").toUpperCase();
  })();

  const view = signedInParent ? parentView : "explore";
  const authRequired =
    String(error || "")
      .trim()
      .toLowerCase() === "authentication required";
  const showingLabel = location.trim()
    ? `Showing activities near ${location.trim()}`
    : "Showing activities";

  const renderDetails = (item) => {
    const isEvent = item.kind === "event";
    const mine = reviewsOf(item).find((review) => review.mine);
    const showReport =
      reportTarget &&
      ((!isEvent &&
        reportTarget.type === "activity" &&
        reportTarget.id === item.id) ||
        (reportTarget.type === "review" &&
          reviewsOf(item).some((review) => review.id === reportTarget.id)));
    const storedRating = isEvent ? eventRatings[item.id] : ratings[item.id];
    const storedComment = isEvent ? eventComments[item.id] : comments[item.id];
    const ratingValue =
      storedRating !== undefined
        ? storedRating
        : mine
          ? String(mine.rating)
          : "";
    const commentValue =
      storedComment !== undefined ? storedComment : mine?.review_text || "";
    const attestedValue = isEvent ? eventAttested[item.id] : attested[item.id];
    const setRating = isEvent ? setEventRatings : setRatings;
    const setComment = isEvent ? setEventComments : setComments;
    const setAttest = isEvent ? setEventAttested : setAttested;
    const reviewPath = isEvent
      ? `/api/events/${item.id}/parent-reviews`
      : `/api/activities/${item.id}/parent-reviews`;
    const link = bookingUrl(item);
    const place = String(item.venue_name || "").trim();
    const address = [item.address_line_1, item.address_line_2]
      .map((value) => String(value || "").trim())
      .filter(Boolean)
      .join(", ");
    const date =
      listingDate(item) || listingDate({ event_date: item.session_date });
    const time = clockLabel(item);
    const price = priceLabel(item);
    const ages = ageLabel(item);
    const city = cityOf(item);
    const summary = detailSummary(item);
    const provider = providerName(item);
    const saved = savedAlready(item);
    return (
      <section
        className="activity-detail"
        aria-label={item.title || "Activity"}
      >
        <button
          type="button"
          className="text-link detail-back"
          onClick={() => setOpenDetail("")}
        >
          <ParentIcon name="back" />
          Back to activities
        </button>
        <div className="detail-hero">
          <ActivityImage activity={item} />
        </div>
        <div className="detail-kicker">
          <span className="detail-category">{categoryLabel(item)}</span>
          {signedInParent ? (
            <button
              type="button"
              className="text-link"
              onClick={() => saveItem(item)}
            >
              <ParentIcon name="heart" />
              {saved ? "Saved" : "Save"}
            </button>
          ) : null}
        </div>
        <h1>{item.title || "Untitled"}</h1>
        {city ? (
          <p className="detail-city">
            <ParentIcon name="pin" />
            {city}
          </p>
        ) : null}
        {ages ? <p className="detail-ages">{ages}</p> : null}
        {summary ? <p className="detail-summary">{summary}</p> : null}
        {date || time || ages || price ? (
          <ul className="detail-facts">
            {date ? (
              <li>
                <ParentIcon name="calendar" />
                <span>{date}</span>
              </li>
            ) : null}
            {time ? (
              <li>
                <ParentIcon name="clock" />
                <span>{time}</span>
              </li>
            ) : null}
            {ages ? (
              <li>
                <ParentIcon name="person" />
                <span>{ages}</span>
              </li>
            ) : null}
            {price ? (
              <li>
                <ParentIcon name="dollar" />
                <span>{price}</span>
              </li>
            ) : null}
          </ul>
        ) : null}
        {place || address ? (
          <div className="detail-place">
            {place ? <p>{place}</p> : null}
            {address && address !== place ? <p>{address}</p> : null}
          </div>
        ) : null}
        {provider ? <p className="detail-provider">{provider}</p> : null}
        {link ? (
          <a
            className="detail-book"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
          >
            Book This Activity
          </a>
        ) : null}
        {signedInParent ? (
          <div className="listing-detail">
            {!isEvent ? (
              <button
                type="button"
                onClick={() => openReport({ type: "activity", id: item.id })}
              >
                Report
              </button>
            ) : null}
            <ul>
              {reviewsOf(item).map((review) => (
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
                  reviewPath,
                  mine,
                  ratingValue,
                  commentValue,
                  attestedValue,
                )
              }
            >
              <label>
                Rating
                <select
                  value={ratingValue || ""}
                  onChange={(event) =>
                    setRating((current) => ({
                      ...current,
                      [item.id]: event.target.value,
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
                  value={commentValue || ""}
                  onChange={(event) =>
                    setComment((current) => ({
                      ...current,
                      [item.id]: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(attestedValue)}
                  onChange={(event) =>
                    setAttest((current) => ({
                      ...current,
                      [item.id]: event.target.checked,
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
          </div>
        ) : null}
      </section>
    );
  };

  const dashCard = (item) => {
    const city = cityOf(item);
    const ages = ageLabel(item);
    const meta = [city, ages].filter(Boolean).join(" · ");
    const blurb = shortLine(item);
    const price = priceLabel(item);
    return (
      <li className="dash-card" key={detailKey(item)}>
        <div className="listing-media">
          <ActivityImage activity={item} />
        </div>
        <div className="listing-copy">
          <strong>{item.title || "Untitled"}</strong>
          <span className={`kind-badge kind-${item.kind}`}>
            {item.kind === "event" ? "Events" : "Activities"}
          </span>
          {meta ? <span className="listing-place">{meta}</span> : null}
          {blurb ? <span className="listing-blurb">{blurb}</span> : null}
          {price ? <strong className="card-price">{price}</strong> : null}
          <button
            type="button"
            className="view-link"
            onClick={() => openListing(item)}
          >
            {item.kind === "event" ? "View event →" : "View activity →"}
          </button>
        </div>
      </li>
    );
  };

  const openedItem =
    [...catalog, ...savedRows, ...highlights].find(
      (item) => detailKey(item) === openDetail,
    ) || null;

  return (
    <>
      {signedInParent ? (
        <header className="site-header">
          <button
            type="button"
            className="site-brand"
            onClick={() => {
              if (typeof onHome === "function") onHome();
            }}
          >
            ZenGoPlay
          </button>
          <div className="parent-marks">
            <button
              type="button"
              className="icon-button"
              aria-label="Saved"
              onClick={() => setParentView("saved")}
            >
              <ParentIcon name="heart" />
            </button>
            <button
              type="button"
              className="profile-mark"
              aria-label="Profile"
              onClick={() => setParentView("profile")}
            >
              {profileMark}
            </button>
          </div>
        </header>
      ) : null}
      <main className="parent-home">
        {signedInParent ? null : (
          <div className="parent-top">
            <p className="parent-brand">ZenGoPlay</p>
          </div>
        )}
        {message ? <p className="status-line">{message}</p> : null}
        {authRequired ? (
          <AccountPrompt
            onSignIn={onSignIn}
            onCreateAccount={onCreateAccount}
          />
        ) : error ? (
          <p className="status-line">{error}</p>
        ) : null}

        {openedItem ? renderDetails(openedItem) : null}

        {!openedItem && view === "home" ? (
          <section className="dashboard" aria-label="Dashboard">
            <h1>Welcome back!</h1>
            {children.length === 0 ? (
              <p>Add a child on Profile to see their name and age here.</p>
            ) : (
              <ul className="welcome-children">
                {children.map((child) => (
                  <li key={child.id}>{childLine(child)}</li>
                ))}
              </ul>
            )}
            <p className="welcome-line">
              Ready to find your family&apos;s next adventure?
            </p>
            <form
              className="dash-search"
              onSubmit={(event) => {
                event.preventDefault();
                setExploreQuery(dashQuery.trim());
                setOpenDetail("");
                setParentView("explore");
              }}
            >
              <h2>Find something fun to do!</h2>
              <label>
                <span className="visually-hidden">Search</span>
                <input
                  value={dashQuery}
                  onChange={(event) => setDashQuery(event.target.value)}
                  placeholder="Search activities, events, places..."
                />
              </label>
              <div className="dash-search-row">
                <label>
                  Place
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Near me"
                  />
                </label>
                <label>
                  Date
                  <select
                    value={filters.date}
                    onChange={(event) => setFilter("date", event.target.value)}
                  >
                    <option value="">Any date</option>
                    <option value="today">Today</option>
                    <option value="tomorrow">Tomorrow</option>
                    <option value="weekend">This weekend</option>
                    <option value="custom">Custom</option>
                  </select>
                </label>
              </div>
              <button type="submit">Search</button>
            </form>
            {location.trim() ? (
              <PlaceMap place={location} />
            ) : (
              <p>Add a city, ZIP, or address.</p>
            )}
            <div className="section-head">
              <h2>Explore categories</h2>
              <button
                type="button"
                className="text-link"
                onClick={() => chooseTile("")}
              >
                See all →
              </button>
            </div>
            <div className="parent-tiles">
              {categoryTiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  className={`category-tile tone-${tile.tone}`}
                  onClick={() => chooseTile(tile.id)}
                >
                  <PictureIcon name={tile.icon} />
                  {tile.label}
                </button>
              ))}
            </div>
            {highlights.length === 0 ? (
              <p>Nothing published yet.</p>
            ) : (
              <ul className="dash-list">{highlights.map(dashCard)}</ul>
            )}
          </section>
        ) : null}

        {!openedItem && view === "explore" ? (
          <section className="explore-page" aria-label="Explore activities">
            <button
              type="button"
              className="back-link"
              onClick={() => (signedInParent ? goDashboard() : onHome())}
            >
              <ParentIcon name="back" />
              {signedInParent ? "Back to dashboard" : "Home"}
            </button>
            <h1>Explore activities</h1>
            <p className="welcome-line">Find something fun for your family.</p>
            <form
              className="explore-search"
              onSubmit={(event) => event.preventDefault()}
            >
              <label>
                <span className="visually-hidden">Search</span>
                <input
                  value={exploreQuery}
                  onChange={(event) => setExploreQuery(event.target.value)}
                  placeholder="Search activities, classes, places..."
                />
              </label>
            </form>
            <div className="section-head">
              <span />
              <button
                type="button"
                className="text-link"
                onClick={() => chooseTile("")}
              >
                All categories
              </button>
            </div>
            <div className="parent-tiles explore-tiles">
              {categoryTiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  className={`category-tile tone-${tile.tone}`}
                  aria-pressed={tileOn(tile.id)}
                  onClick={() =>
                    chooseTile(
                      tileOn(tile.id) && activeCategories.length <= 1
                        ? ""
                        : tile.id,
                    )
                  }
                >
                  <PictureIcon name={tile.icon} />
                  {tile.label}
                </button>
              ))}
            </div>
            <div className="filter-bar">
              <button
                type="button"
                className="text-link"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <ParentIcon name="sliders" />
                Filters
              </button>
            </div>
            {filtersOpen ? (
              <div
                className="filter-sheet-backdrop"
                onClick={() => setFiltersOpen(false)}
              >
                <form
                  className="filter-sheet"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="filter-sheet-title"
                  tabIndex={-1}
                  autoFocus
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setFiltersOpen(false);
                  }}
                  onSubmit={(event) => {
                    event.preventDefault();
                    setFiltersOpen(false);
                  }}
                >
                  <header className="filter-sheet-head">
                    <h2 id="filter-sheet-title">Filters</h2>
                    <button
                      type="button"
                      className="text-link"
                      onClick={resetFilters}
                    >
                      Reset all
                    </button>
                  </header>
                  <label className="sheet-select">
                    <span className="visually-hidden">Child</span>
                    <select
                      value={filters.childId}
                      onChange={(event) =>
                        setFilter("childId", event.target.value)
                      }
                    >
                      <option value="">All children</option>
                      {children.map((child) => (
                        <option key={child.id} value={String(child.id)}>
                          {childLine(child)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="age-pills" role="group" aria-label="Age">
                    {ageBands.map((band) => (
                      <button
                        key={band.id}
                        type="button"
                        className="age-pill"
                        aria-pressed={filters.ageBand === band.id}
                        onClick={() =>
                          setFilter(
                            "ageBand",
                            filters.ageBand === band.id ? "" : band.id,
                          )
                        }
                      >
                        {band.label}
                      </button>
                    ))}
                  </div>
                  <div
                    className="sheet-checks"
                    role="group"
                    aria-label="Categories"
                  >
                    {categoryTiles.map((tile) => (
                      <label key={tile.id} className="sheet-check">
                        <input
                          type="checkbox"
                          checked={checkedCategories().includes(tile.id)}
                          onChange={() => toggleSheetCategory(tile.id)}
                        />
                        <ParentIcon name={tile.line} />
                        <span>{tile.label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="sheet-texts" role="group" aria-label="Date">
                    {[
                      ["today", "Today"],
                      ["tomorrow", "Tomorrow"],
                      ["weekend", "This weekend"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={filters.date === value}
                        onClick={() =>
                          setFilter("date", filters.date === value ? "" : value)
                        }
                      >
                        {label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="sheet-dates"
                      aria-pressed={filters.date === "custom"}
                      onClick={() =>
                        setFilter(
                          "date",
                          filters.date === "custom" ? "" : "custom",
                        )
                      }
                    >
                      Choose dates
                    </button>
                  </div>
                  {filters.date === "custom" ? (
                    <label className="sheet-date-field">
                      <span className="visually-hidden">Choose dates</span>
                      <input
                        type="date"
                        value={filters.customDate}
                        onChange={(event) =>
                          setFilter("customDate", event.target.value)
                        }
                      />
                    </label>
                  ) : null}
                  <label className="sheet-select">
                    <span className="visually-hidden">Distance</span>
                    <select
                      value={filters.distance}
                      onChange={(event) =>
                        setFilter("distance", event.target.value)
                      }
                    >
                      <option value="">Any distance</option>
                      <option value="5">Within 5 miles</option>
                      <option value="10">Within 10 miles</option>
                      <option value="25">Within 25 miles</option>
                      <option value="50">Within 50 miles</option>
                    </select>
                  </label>
                  <div className="sheet-texts" role="group" aria-label="Price">
                    {[
                      ["free", "Free"],
                      ["under-25", "Under $25"],
                      ["25-50", "$25–$50"],
                      ["50-plus", "$50+"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={filters.price === value}
                        onClick={() =>
                          setFilter(
                            "price",
                            filters.price === value ? "" : value,
                          )
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="sheet-toggles">
                    {[
                      ["indoor", "Indoor activities"],
                      ["outdoor", "Outdoor activities"],
                      ["oneTime", "One-time events"],
                      ["recurring", "Recurring classes"],
                    ].map(([name, label]) => (
                      <label key={name} className="sheet-toggle">
                        <span>{label}</span>
                        <input
                          type="checkbox"
                          role="switch"
                          checked={filters[name]}
                          onChange={(event) =>
                            setFilter(name, event.target.checked)
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <button type="submit" className="sheet-show">
                    Show {exploreRows.length}{" "}
                    {exploreRows.length === 1 ? "activity" : "activities"}
                  </button>
                  <button
                    type="button"
                    className="text-link sheet-clear"
                    onClick={resetFilters}
                  >
                    Clear filters
                  </button>
                </form>
              </div>
            ) : null}
            <PlaceMap place={location} />
            <div className="result-head">
              <p>{showingLabel}</p>
              <label>
                Sort
                <select
                  value={filters.sort}
                  onChange={(event) => setFilter("sort", event.target.value)}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price">Price</option>
                </select>
              </label>
            </div>
            {unmatchedCategory ? <p>Nothing in this category yet.</p> : null}
            {exploreRows.length === 0 ? (
              <p>Nothing matches these filters.</p>
            ) : (
              <ul className="dash-list">{exploreRows.map(dashCard)}</ul>
            )}
            {!signedInParent && !authRequired ? (
              <AccountPrompt
                onSignIn={onSignIn}
                onCreateAccount={onCreateAccount}
              />
            ) : null}
          </section>
        ) : null}

        {!openedItem && view === "saved" ? (
          <section aria-label="Saved">
            <h1>Saved</h1>
            {savedRows.length === 0 ? (
              <p>Nothing saved yet.</p>
            ) : (
              <ul className="dash-list">{savedRows.map(dashCard)}</ul>
            )}
          </section>
        ) : null}

        {!openedItem && view === "calendar" ? (
          <section
            className="calendar-search"
            aria-labelledby="calendar-heading"
          >
            <h1 id="calendar-heading">Calendar</h1>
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

        {!openedItem && view === "profile" ? (
          <section aria-label="Profile">
            <h1>Profile</h1>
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
            <ul className="plain-list">
              {children.map((child) => (
                <li key={child.id}>
                  {editingId === child.id ? (
                    <form onSubmit={saveEdit}>
                      <input
                        value={editFirstName}
                        onChange={(event) =>
                          setEditFirstName(event.target.value)
                        }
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
                      {childLine(child)}
                      <button type="button" onClick={() => startEdit(child)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteChild(child.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <button type="button" onClick={onLogOut}>
              Log out
            </button>
          </section>
        ) : null}
        {signedInParent ? (
          <nav className="parent-nav" aria-label="Parent">
            {[
              ["home", "Home", "home"],
              ["explore", "Explore", "search"],
              ["saved", "Saved", "heart"],
              ["calendar", "Calendar", "calendar"],
              ["profile", "Profile", "person"],
            ].map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => {
                  if (id === "home") goDashboard();
                  else {
                    setParentView(id);
                    setOpenDetail("");
                  }
                }}
              >
                <ParentIcon name={icon} />
                {label}
              </button>
            ))}
          </nav>
        ) : null}
      </main>
    </>
  );
}
