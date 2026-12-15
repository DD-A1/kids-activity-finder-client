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
  { code: "RECREATION", label: "Recreation", tone: "recreation", icon: "lion" },
  {
    code: "READING_AND_LITERACY",
    label: "Reading and literacy",
    tone: "reading",
    icon: "book",
  },
  {
    code: "STEM_AND_TECHNOLOGY",
    label: "STEM and technology",
    tone: "stem",
    icon: "flask",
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

export default function HomePage({ onExplore, onSignIn, onHome, onChoose }) {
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

        {onChoose ? (
          <p className="provider-entry">
            <button type="button" onClick={() => onChoose("provider")}>
              Provider sign in
            </button>
          </p>
        ) : null}
      </main>
    </>
  );
}
