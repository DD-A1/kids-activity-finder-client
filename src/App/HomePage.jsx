import { useState } from "react";

const categories = [
  { code: "SPORTS", label: "Sports", tone: "sports" },
  { code: "EDUCATION", label: "Education", tone: "education" },
  { code: "ARTS_AND_CRAFTS", label: "Arts and Crafts", tone: "arts" },
  { code: "MUSIC", label: "Music", tone: "music" },
  { code: "RECREATION", label: "Recreation", tone: "recreation" },
  {
    code: "READING_AND_LITERACY",
    label: "Reading and Literacy",
    tone: "reading",
  },
  { code: "STEM_AND_TECHNOLOGY", label: "STEM and Technology", tone: "stem" },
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

function CategoryGlyph({ tone }) {
  if (tone === "sports") {
    return (
      <Glyph>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 4c1.8 2.2 1.8 4.6 0 8s-1.8 5.8 0 8M4.8 9.2h14.4M4.8 14.8h14.4" />
      </Glyph>
    );
  }
  if (tone === "education") {
    return (
      <Glyph>
        <path d="M3 10 12 5l9 5-9 5-9-5z" />
        <path d="M7 12.2V16c1.6 1.2 3.3 1.8 5 1.8s3.4-.6 5-1.8v-3.8" />
      </Glyph>
    );
  }
  if (tone === "arts") {
    return (
      <Glyph>
        <path d="M12 4.5a7.5 7.5 0 1 0 0 15h1.4a1.8 1.8 0 0 0 0-3.6H12a2 2 0 0 1-2-2 6.2 6.2 0 0 1 .8-9.4z" />
        <circle cx="8.2" cy="10" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="10.6" cy="7.6" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="14" cy="8.4" r="0.8" fill="currentColor" stroke="none" />
      </Glyph>
    );
  }
  if (tone === "music") {
    return (
      <Glyph>
        <path d="M9 17.5V6.2L19 4v11.2" />
        <circle cx="6.8" cy="17.5" r="2.3" />
        <circle cx="16.8" cy="15.2" r="2.3" />
      </Glyph>
    );
  }
  if (tone === "recreation") {
    return (
      <Glyph>
        <path d="M4 18.5 9.2 10l3 4 3.2-5.5 4.6 10H4z" />
        <path d="M16.5 6.2 17.6 4l1.1 2.2 2.2 1.1-2.2 1.1-1.1 2.2-1.1-2.2-2.2-1.1z" />
      </Glyph>
    );
  }
  if (tone === "reading") {
    return (
      <Glyph>
        <path d="M12 6.2C10.6 5 8.8 4.4 5 4.4v13.2c3.8 0 5.6.6 7 1.8 1.4-1.2 3.2-1.8 7-1.8V4.4c-3.8 0-5.6.6-7 1.8z" />
        <path d="M12 6.2v13.2" />
      </Glyph>
    );
  }
  return (
    <Glyph>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 7V4h4v3M10 17v3h4v-3M4 10h3M4 14h3M17 10h3M17 14h3" />
    </Glyph>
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
                  <CategoryGlyph tone={category.tone} />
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
