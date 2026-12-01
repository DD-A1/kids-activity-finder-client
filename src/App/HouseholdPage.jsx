import { useEffect, useState } from "react";
import { apiRequest } from "./api.js";
import { formatChild } from "./formatChild.js";

const reviewsOf = (item) => (Array.isArray(item.reviews) ? item.reviews : []);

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

export default function HouseholdPage({ onHome, onLogOut }) {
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
  const [location, setLocation] = useState("");
  const [places, setPlaces] = useState([]);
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

  useEffect(() => {
    apiRequest("/api/children")
      .then((data) => setChildren(data.children || []))
      .catch((requestError) => setError(requestError.message));

    apiRequest("/api/activities/categories")
      .then((data) => setCategories(data.categories || []))
      .catch((requestError) => setError(requestError.message));

    apiRequest("/api/activities/favorites")
      .then((data) => setFavorites(data.favorites || []))
      .catch((requestError) => setError(requestError.message));

    apiRequest("/api/events/favorites")
      .then((data) => setEventFavorites(data.favorites || []))
      .catch((requestError) => setError(requestError.message));
  }, []);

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

  return (
    <main>
      <h1>Your children</h1>
      <ul>
        {children.map((child) => (
          <li key={`header-${child.id}`}>{formatChild(child)}</li>
        ))}
      </ul>
      <button type="button" onClick={onHome}>
        Home
      </button>
      <button type="button" onClick={onLogOut}>
        Log out
      </button>
      <h2>Saved favorites</h2>
      <ul>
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
      <nav>
        <button
          type="button"
          onClick={() => {
            setSection("all");
            setCategoryId("");
          }}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => {
            setSection("activities");
            setCategoryId("");
          }}
        >
          Activities
        </button>
        <button
          type="button"
          onClick={() => {
            setSection("events");
            setCategoryId("");
          }}
        >
          Events
        </button>
      </nav>
      {section ? (
        <label>
          Category
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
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
      {section && section !== "all" && !categoryId ? (
        <p>Choose a category.</p>
      ) : null}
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
              <ul>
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
          {events.length === 0 ? (
            <p>No published events in this view.</p>
          ) : null}
          <ul>
            {events.map((eventItem) => {
              const mine = reviewsOf(eventItem).find((review) => review.mine);
              const showReport =
                reportTarget &&
                reportTarget.type === "review" &&
                reviewsOf(eventItem).some(
                  (review) => review.id === reportTarget.id,
                );
              return (
                <li key={eventItem.id}>
                  {String(eventItem.title || "").toUpperCase()}
                  {eventItem.event_date ? ` · ${eventItem.event_date}` : ""}
                  {eventItem.is_free
                    ? " · Free"
                    : ` · $${eventItem.price_amount}`}
                  <button
                    type="button"
                    onClick={() => {
                      apiRequest(`/api/events/${eventItem.id}/favorite`, {
                        method: "POST",
                      })
                        .then(() => apiRequest("/api/events/favorites"))
                        .then((data) => setEventFavorites(data.favorites || []))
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
                </li>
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
              <ul>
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
          {activities.length === 0 ? (
            <p>No published activities in this view.</p>
          ) : null}
          <ul>
            {activities.map((activity) => {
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
                <li key={activity.id}>
                  {String(activity.title || "").toUpperCase()}
                  {activity.is_free
                    ? " · Free"
                    : ` · $${activity.price_amount}`}
                  <button
                    type="button"
                    onClick={() => {
                      apiRequest(`/api/activities/${activity.id}/favorite`, {
                        method: "POST",
                      })
                        .then(() => apiRequest("/api/activities/favorites"))
                        .then((data) => setFavorites(data.favorites || []))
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
                </li>
              );
            })}
          </ul>
        </>
      )}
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
      {error ? <p>{error}</p> : null}
      <ul>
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
                  onChange={(event) => setEditDisplayName(event.target.value)}
                  required
                />
                <input
                  type="date"
                  value={editDateOfBirth}
                  onChange={(event) => setEditDateOfBirth(event.target.value)}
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
    </main>
  );
}
