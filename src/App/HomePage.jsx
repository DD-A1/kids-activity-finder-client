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

const categoryIcon = {
  sports:
    "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 0v16M4.6 9.2h14.8M4.6 14.8h14.8",
  education: "M9 4h6v6l-3 2-3-2V4ZM8 18h8M10 18v-3M14 18v-3",
  arts: "M12 4.5a7.5 7.5 0 1 0 0 15h1.5a1.7 1.7 0 0 0 0-3.4H12a2 2 0 0 1-1.8-2.6A6.2 6.2 0 0 1 12 4.5Z",
  music:
    "M9 17.5V7l10-2v10.2M6.8 17.5a2.2 2.2 0 1 0 .1 0M16.8 15.2a2.2 2.2 0 1 0 .1 0",
  recreation:
    "M12 8.5a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4ZM8.2 8.2 6.2 6.6M15.8 8.2 17.8 6.6M8.2 15.8 6.2 17.4M15.8 15.8 17.8 17.4M12 5.2V3.5M12 18.8V20.5",
  reading:
    "M12 6.2C10.6 5 8.8 4.4 5 4.4v13.2c3.8 0 5.6.6 7 1.8 1.4-1.2 3.2-1.8 7-1.8V4.4c-3.8 0-5.6.6-7 1.8ZM12 6.2v13.2",
  stem: "M10 3.5h4M12 3.5v3.2M9.2 8.2h5.6l1.2 11.2a2 2 0 0 1-2 2.1h-4a2 2 0 0 1-2-2.1l1.2-11.2Z",
  search: "M11 6.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM15 15l4 4",
  person:
    "M12 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 12 12ZM6.5 19.2a5.5 5.5 0 0 1 11 0",
};

function CategoryGlyph({ tone }) {
  return (
    <Glyph>
      <path d={categoryIcon[tone] || categoryIcon.stem} />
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
          <Glyph>
            <path d={categoryIcon.search} />
          </Glyph>
          Explore
        </button>
        <button type="button" onClick={onSignIn}>
          <Glyph>
            <path d={categoryIcon.person} />
          </Glyph>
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
