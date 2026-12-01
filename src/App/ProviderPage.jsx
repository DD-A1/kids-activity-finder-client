import { useEffect, useState } from "react";
import { API_URL, apiRequest } from "./api.js";

const providerImageSrc = (url) => {
  const value = String(url || "");
  if (value.startsWith("/uploads/")) return `${API_URL}${value}`;
  if (value.startsWith("https://") || value.startsWith("http://")) return value;
  return "";
};

export default function ProviderPage({ onHome, onLogOut }) {
  const [providerType, setProviderType] = useState("ORGANIZATION");
  const [providerName, setProviderName] = useState("");
  const [providerDescription, setProviderDescription] = useState("");
  const [providerWebsite, setProviderWebsite] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [applications, setApplications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [events, setEvents] = useState([]);
  const [activityTitle, setActivityTitle] = useState("");
  const [activityFormat, setActivityFormat] = useState("IN_PERSON");
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [activitySummary, setActivitySummary] = useState("");
  const [minimumAge, setMinimumAge] = useState("");
  const [maximumAge, setMaximumAge] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [priceAmount, setPriceAmount] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventCategoryId, setEventCategoryId] = useState("");
  const [eventSummary, setEventSummary] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventAddress, setEventAddress] = useState("");
  const [eventIsFree, setEventIsFree] = useState(true);
  const [eventPrice, setEventPrice] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/api/providers/mine")
      .then((data) => setApplications(data.providers || []))
      .catch((requestError) => setError(requestError.message));
    apiRequest("/api/activities/categories")
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
    apiRequest("/api/activities/mine")
      .then((data) => setActivities(data.activities || []))
      .catch(() => setActivities([]));
    apiRequest("/api/events/mine")
      .then((data) => setEvents(data.events || []))
      .catch(() => setEvents([]));
  }, []);

  const submitApplication = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const data = await apiRequest("/api/providers", {
        method: "POST",
        body: JSON.stringify({
          provider_type: providerType,
          display_name: providerName,
          description: providerDescription,
          website_url: providerWebsite,
          contact_email: contactEmail,
          contact_phone: contactPhone,
        }),
      });
      setApplications((current) => [data.provider, ...current]);
      setProviderName("");
      setProviderDescription("");
      setProviderWebsite("");
      setContactEmail("");
      setContactPhone("");
      setMessage("Application submitted. Status: pending.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const submitActivity = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const approved = applications.find(
      (provider) => provider.approval_status === "APPROVED",
    );
    if (!approved) {
      setError(
        "An approved provider is required before an activity can be submitted.",
      );
      return;
    }

    try {
      const data = await apiRequest("/api/activities", {
        method: "POST",
        body: JSON.stringify({
          provider_id: approved.id,
          title: activityTitle,
          short_description: activitySummary,
          activity_format: activityFormat,
          category_id: categoryId,
          minimum_age_months: minimumAge,
          maximum_age_months: maximumAge,
          is_free: isFree,
          price_amount: priceAmount,
        }),
      });
      setActivities((current) => [data.activity, ...current]);
      setActivityTitle("");
      setActivitySummary("");
      setMinimumAge("");
      setMaximumAge("");
      setPriceAmount("");
      setMessage("Activity submitted. Status: pending review.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const submitEvent = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const approved = applications.find(
      (provider) => provider.approval_status === "APPROVED",
    );
    if (!approved) {
      setError(
        "An approved provider is required before an event can be submitted.",
      );
      return;
    }

    try {
      const data = await apiRequest("/api/events", {
        method: "POST",
        body: JSON.stringify({
          provider_id: approved.id,
          title: eventTitle,
          short_description: eventSummary,
          category_id: eventCategoryId,
          event_date: eventDate,
          address_line_1: eventAddress,
          is_free: eventIsFree,
          price_amount: eventPrice,
        }),
      });
      setEvents((current) => [data.event, ...current]);
      setEventTitle("");
      setEventSummary("");
      setEventDate("");
      setEventAddress("");
      setEventPrice("");
      setMessage("Event submitted. Status: pending review.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const uploadImage = async (event, activityId) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const form = event.currentTarget;
    const file = form.elements.image.files?.[0];
    const imageUrl = String(form.elements.image_url.value || "").trim();
    if (file && imageUrl) {
      setError("Choose an image file or paste an image URL, not both.");
      return;
    }
    if (!file && !imageUrl) {
      setError("Choose an image file or paste an image URL.");
      return;
    }
    if (!form.elements.rights_confirmed.checked) {
      setError(
        "Confirm that you have the rights to this image and that it shows no identifiable child.",
      );
      return;
    }

    const body = new FormData();
    if (file) body.append("image", file);
    if (imageUrl) body.append("image_url", imageUrl);
    body.append("rights_confirmed", "true");
    const altText = String(form.elements.alt_text.value || "").trim();
    if (altText) body.append("alt_text", altText);

    try {
      const data = await apiRequest(`/api/activities/${activityId}/image`, {
        method: "POST",
        body,
      });
      setActivities((current) =>
        current.map((activity) =>
          activity.id === activityId
            ? {
                ...activity,
                image_url: data.image.image_url,
                image_alt: data.image.image_alt,
              }
            : activity,
        ),
      );
      form.reset();
      setMessage("Image saved.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const approvedProvider = applications.find(
    (provider) => provider.approval_status === "APPROVED",
  );

  return (
    <main>
      <h1>Provider application</h1>
      <p>
        Apply as an organization or an independent instructor. Approval comes
        before you can submit activities.
      </p>
      <button type="button" onClick={onHome}>
        Home
      </button>
      <button type="button" onClick={onLogOut}>
        Log out
      </button>
      <form onSubmit={submitApplication}>
        <label>
          Provider type
          <select
            value={providerType}
            onChange={(event) => setProviderType(event.target.value)}
          >
            <option value="ORGANIZATION">Organization</option>
            <option value="INDEPENDENT_INSTRUCTOR">
              Independent instructor
            </option>
          </select>
        </label>
        <label>
          Display name
          <input
            value={providerName}
            onChange={(event) => setProviderName(event.target.value)}
            required
          />
        </label>
        <label>
          Description
          <input
            value={providerDescription}
            onChange={(event) => setProviderDescription(event.target.value)}
          />
        </label>
        <label>
          Website
          <input
            value={providerWebsite}
            onChange={(event) => setProviderWebsite(event.target.value)}
          />
        </label>
        <label>
          Public email
          <input
            type="email"
            value={contactEmail}
            onChange={(event) => setContactEmail(event.target.value)}
          />
        </label>
        <label>
          Public phone
          <input
            value={contactPhone}
            onChange={(event) => setContactPhone(event.target.value)}
          />
        </label>
        <button type="submit">Submit application</button>
      </form>
      {message ? <p>{message}</p> : null}
      {error ? <p>{error}</p> : null}
      <ul>
        {applications.map((provider) => (
          <li key={provider.id}>
            {String(provider.display_name || "").toUpperCase()} (
            {provider.approval_status})
          </li>
        ))}
      </ul>
      {approvedProvider ? (
        <>
          <form onSubmit={submitActivity}>
            <h2>Submit an activity</h2>
            <label>
              Title
              <input
                value={activityTitle}
                onChange={(event) => setActivityTitle(event.target.value)}
                required
              />
            </label>
            <label>
              Format
              <select
                value={activityFormat}
                onChange={(event) => setActivityFormat(event.target.value)}
              >
                <option value="IN_PERSON">In person</option>
                <option value="ONLINE">Online</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </label>
            <label>
              Category
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                required
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.category_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Short description
              <input
                value={activitySummary}
                onChange={(event) => setActivitySummary(event.target.value)}
              />
            </label>
            <label>
              Minimum age in months
              <input
                value={minimumAge}
                onChange={(event) => setMinimumAge(event.target.value)}
              />
            </label>
            <label>
              Maximum age in months
              <input
                value={maximumAge}
                onChange={(event) => setMaximumAge(event.target.value)}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={isFree}
                onChange={(event) => setIsFree(event.target.checked)}
              />
              Free
            </label>
            {isFree ? null : (
              <label>
                Price
                <input
                  value={priceAmount}
                  onChange={(event) => setPriceAmount(event.target.value)}
                />
              </label>
            )}
            <button type="submit">Submit activity</button>
          </form>
          <form onSubmit={submitEvent}>
            <h2>Submit an event</h2>
            <label>
              Title
              <input
                value={eventTitle}
                onChange={(event) => setEventTitle(event.target.value)}
                required
              />
            </label>
            <label>
              Category
              <select
                value={eventCategoryId}
                onChange={(event) => setEventCategoryId(event.target.value)}
                required
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.category_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Short description
              <input
                value={eventSummary}
                onChange={(event) => setEventSummary(event.target.value)}
              />
            </label>
            <label>
              Event date
              <input
                type="date"
                value={eventDate}
                onChange={(event) => setEventDate(event.target.value)}
                required
              />
            </label>
            <label>
              City, ZIP, or address
              <input
                value={eventAddress}
                onChange={(event) => setEventAddress(event.target.value)}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={eventIsFree}
                onChange={(event) => setEventIsFree(event.target.checked)}
              />
              Free
            </label>
            {eventIsFree ? null : (
              <label>
                Price
                <input
                  value={eventPrice}
                  onChange={(event) => setEventPrice(event.target.value)}
                />
              </label>
            )}
            <button type="submit">Submit event</button>
          </form>
        </>
      ) : null}
      <ul>
        {activities.map((activity) => (
          <li key={activity.id}>
            {providerImageSrc(activity.image_url) ? (
              <img
                src={providerImageSrc(activity.image_url)}
                alt={activity.image_alt || String(activity.title || "Activity")}
              />
            ) : null}
            {String(activity.title || "").toUpperCase()} (
            {activity.publication_status})
            <select
              defaultValue=""
              onChange={(event) => {
                if (!event.target.value) return;
                apiRequest(`/api/activities/${activity.id}/category`, {
                  method: "PATCH",
                  body: JSON.stringify({
                    category_id: Number(event.target.value),
                  }),
                })
                  .then(() => setMessage("Category saved."))
                  .catch((requestError) => setError(requestError.message));
              }}
            >
              <option value="">Set category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.category_name}
                </option>
              ))}
            </select>
            {approvedProvider ? (
              <form onSubmit={(event) => uploadImage(event, activity.id)}>
                <label>
                  Image file
                  <input
                    type="file"
                    name="image"
                    accept="image/jpeg,image/png,image/webp"
                  />
                </label>
                <label>
                  Image URL
                  <input name="image_url" placeholder="https://" />
                </label>
                <label>
                  Alt text
                  <input name="alt_text" />
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="rights_confirmed"
                    value="true"
                    required
                  />
                  I have the rights to this image. It shows the place or
                  materials, and no identifiable child.
                </label>
                <button type="submit">Save image</button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
      <h2>Submitted events</h2>
      <ul>
        {events.map((eventItem) => (
          <li key={eventItem.id}>
            {String(eventItem.title || "").toUpperCase()} ({eventItem.status})
            <select
              defaultValue=""
              onChange={(event) => {
                if (!event.target.value) return;
                apiRequest(`/api/events/${eventItem.id}/category`, {
                  method: "PATCH",
                  body: JSON.stringify({
                    category_id: Number(event.target.value),
                  }),
                })
                  .then(() => setMessage("Category saved."))
                  .catch((requestError) => setError(requestError.message));
              }}
            >
              <option value="">Set category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.category_name}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </main>
  );
}
