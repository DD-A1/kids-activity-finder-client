import { useState } from "react";
import { PictureIcon } from "./pictureIcons.jsx";

const categories = [
  { code: "SPORTS", label: "Sports", tone: "sports", icon: "ball" },
  { code: "EDUCATION", label: "Education", tone: "education", icon: "flask" },
  {
    code: "ARTS_AND_CRAFTS",
    label: "Arts and crafts",
    tone: "arts",
    icon: "palette",
  },
  { code: "MUSIC", label: "Music", tone: "music", icon: "note" },
  { code: "RECREATION", label: "Recreation", tone: "recreation", icon: "sun" },
  {
    code: "READING_AND_LITERACY",
    label: "Reading and Literacy",
    tone: "reading",
    icon: "book",
  },
  {
    code: "STEM_AND_TECHNOLOGY",
    label: "STEM and Technology",
    tone: "stem",
    icon: "robot",
  },
  { code: "CAMPS", label: "Camps", tone: "camps", icon: "tent" },
];

function Glyph({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function CategoryGlyph({ name }) {
  return <PictureIcon name={name} />;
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

export function SiteHeader({ onHome, onExplore, onSignIn }) {
  return (
    <header className="site-header">
      <button type="button" className="site-brand" onClick={onHome}>
        ZenGoPlay
      </button>
      <nav className="site-nav" aria-label="Primary">
        <button type="button" onClick={onExplore}>
          Explore
        </button>
        <button type="button" onClick={onSignIn}>
          Sign In
        </button>
      </nav>
    </header>
  );
}

export default function HomePage({
  onExplore,
  onSignIn,
  onHome,
  onChoose,
  onProviderSetup,
  onProviderSignIn,
}) {
  const [place, setPlace] = useState("");
  const [query, setQuery] = useState("");

  const explore = (categoryCode = "") => {
    if (typeof onExplore !== "function") return;
    onExplore({
      place: place.trim(),
      query: query.trim(),
      categoryCode: typeof categoryCode === "string" ? categoryCode : "",
    });
  };

  const submitSearch = (event) => {
    event.preventDefault();
    explore();
  };

  return (
    <>
      <SiteHeader
        onHome={typeof onHome === "function" ? onHome : undefined}
        onExplore={() => explore()}
        onSignIn={typeof onSignIn === "function" ? onSignIn : undefined}
      />
      <main className="public-home">
        <section className="hero">
          <h1>Let&apos;s find something fun to do!</h1>
          <p>
            Discover activities, adventures, and experiences for your family.
          </p>
          <form className="finder" onSubmit={submitSearch}>
            <label>
              Where are you looking?
              <input
                value={place}
                onChange={(event) => setPlace(event.target.value)}
                placeholder="City, ZIP, or neighborhood"
                autoComplete="off"
              />
            </label>
            <label className="finder-search">
              <span className="visually-hidden">Search</span>
              <span className="field">
                <Glyph>
                  <circle cx="11" cy="11" r="6.2" />
                  <path d="M16 16.5 20 20.5" />
                </Glyph>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search activities, places, and events"
                />
              </span>
            </label>
            <button type="submit" className="finder-submit">
              Search
            </button>
          </form>
          <PlaceMap place={place} />
        </section>

        <section
          className="category-section"
          aria-labelledby="category-heading"
        >
          <h2 id="category-heading">Explore by category</h2>
          <div className="category-tiles">
            {categories.map((category) => (
              <button
                key={category.code}
                type="button"
                className={`category-tile tone-${category.tone}`}
                onClick={() => explore(category.code)}
              >
                <span className="tile-badge">
                  <CategoryGlyph name={category.icon} />
                </span>
                <span className="tile-label">{category.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section
          className="discover-section"
          aria-labelledby="discover-heading"
        >
          <h2 id="discover-heading">Discover something new</h2>
          <button
            type="button"
            className="discover-card"
            onClick={() => explore()}
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Children_enjoy_playtime_in_a_colorful_ball_pit_during_a_joyful_activity_session_at_a_local_indoor_playground.jpg/1280px-Children_enjoy_playtime_in_a_colorful_ball_pit_during_a_joyful_activity_session_at_a_local_indoor_playground.jpg"
              alt=""
              width="1280"
              height="852"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
            <span>Adventures are waiting!</span>
          </button>
        </section>

        {onChoose || onProviderSetup || onProviderSignIn ? (
          <section className="provider-welcome" aria-label="Activity providers">
            <p className="provider-kicker">
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5.2v-5.2H10.2V21H5a1 1 0 0 1-1-1v-9.5Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.2 21v-5.2h5.6V21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </svg>
              Are you an activity provider?
            </p>
            <h2>Bring your business to ZenGoPlay!</h2>
            <p>
              Create your provider profile, showcase your activities, and
              connect with families looking for their next adventure.
            </p>
            <button
              type="button"
              className="provider-setup"
              onClick={
                typeof onProviderSetup === "function"
                  ? onProviderSetup
                  : () => onChoose("provider")
              }
            >
              Set Up Your Business
            </button>
            <p className="provider-signin">
              Already a provider?{" "}
              <button
                type="button"
                onClick={
                  typeof onProviderSignIn === "function"
                    ? onProviderSignIn
                    : () => onChoose("provider")
                }
              >
                Sign in here.
              </button>
            </p>
          </section>
        ) : null}
      </main>
    </>
  );
}
