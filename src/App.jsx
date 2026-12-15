import { useEffect, useState } from "react";
import { apiRequest, readToken } from "./App/api.js";
import HomePage, { SiteHeader } from "./App/HomePage.jsx";
import AccountPage from "./App/AccountPage.jsx";
import ProviderPage from "./App/ProviderPage.jsx";
import HouseholdPage from "./App/HouseholdPage.jsx";
import AdminPage from "./App/AdminPage.jsx";

const emptySearch = { place: "", query: "", categoryCode: "" };

const staffRank = {
  parent: 0,
  provider: 1,
  moderator: 2,
  admin: 3,
  super_admin: 4,
};

const roleLabel = (role) => {
  if (role && typeof role === "object") {
    return role.role_code || role.code || role.role || "";
  }
  return role;
};

const roleList = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      return trimmed.slice(1, -1).split(",");
    }
    return trimmed ? [trimmed] : [];
  }
  return [];
};

const normalizeRoles = (value) =>
  roleList(value)
    .map((role) =>
      String(roleLabel(role) || "")
        .trim()
        .toLowerCase()
        .replaceAll(" ", "_"),
    )
    .filter(Boolean);

const isStaff = (roles) =>
  roles.some((role) => (staffRank[role] ?? 0) >= staffRank.moderator);

const emptyAccess = { roles: [], workspace: false };

const accessFrom = (data) => {
  const nextRoles = normalizeRoles(data && data.roles);
  return {
    roles: nextRoles,
    workspace: Boolean(data && data.workspace) || isStaff(nextRoles),
  };
};

export default function App() {
  const [token, setToken] = useState(readToken);
  const [audience, setAudience] = useState(null);
  const [screen, setScreen] = useState(() => (readToken() ? "app" : "home"));
  const [accessToken, setAccessToken] = useState(token);
  const [access, setAccess] = useState(emptyAccess);
  const [exploreRequest, setExploreRequest] = useState(emptySearch);
  const [browsing, setBrowsing] = useState(false);
  const [accountMode, setAccountMode] = useState("login");

  if (token !== accessToken) {
    setAccessToken(token);
    setAccess(emptyAccess);
  }

  const roles = token ? access.roles : [];
  const workspace = token ? access.workspace : false;

  useEffect(() => {
    if (!token) return undefined;

    let ignore = false;
    apiRequest("/api/providers/access")
      .then((data) => {
        if (!ignore) setAccess(accessFrom(data));
      })
      .catch(() => {
        if (!ignore) setAccess(emptyAccess);
      });

    return () => {
      ignore = true;
    };
  }, [token]);

  const goHome = () => {
    setExploreRequest(emptySearch);
    setBrowsing(false);
    setScreen("home");
  };

  const chooseAudience = (nextAudience) => {
    setAudience(nextAudience);
    setScreen(token ? "app" : "account");
  };

  const goProviderSetup = () => {
    setAccountMode("register");
    setAudience("provider");
    setScreen("account");
  };

  const goProviderSignIn = () => {
    setAccountMode("login");
    setAudience("provider");
    setScreen("account");
  };

  const goExplore = (request = {}) => {
    const source =
      (request && typeof request.place !== "undefined") ||
      (request && typeof request.query !== "undefined") ||
      (request && typeof request.categoryCode !== "undefined")
        ? request
        : {};
    setExploreRequest({
      place: String(source.place || "").trim(),
      query: String(source.query || "").trim(),
      categoryCode: String(source.categoryCode || "").trim(),
    });
    setBrowsing(true);
    setScreen(token ? "app" : "household");
  };

  const goSignIn = () => {
    setAccountMode("login");
    setAudience("parent");
    setScreen("account");
  };

  const goCreateAccount = () => {
    setAccountMode("register");
    setAudience("parent");
    setScreen("account");
  };

  const signIn = (nextToken) => {
    localStorage.setItem("token", nextToken);
    setToken(nextToken);
    setScreen("app");
  };

  const logOut = () => {
    localStorage.removeItem("token");
    setToken(null);
    setAudience(null);
    setExploreRequest(emptySearch);
    setBrowsing(false);
    setScreen("home");
  };

  const header = (
    <SiteHeader
      onHome={goHome}
      onExplore={() => goExplore()}
      onSignIn={goSignIn}
    />
  );

  const household = (
    <HouseholdPage
      key={`${exploreRequest.place}|${exploreRequest.query}|${exploreRequest.categoryCode}`}
      onHome={goHome}
      onLogOut={logOut}
      onSignIn={goSignIn}
      onCreateAccount={goCreateAccount}
      signedInParent={
        Boolean(token) && (audience !== "provider" || roles.includes("parent"))
      }
      initialLocation={exploreRequest.place}
      initialQuery={exploreRequest.query}
      initialCategoryCode={exploreRequest.categoryCode}
      browse={browsing}
    />
  );

  if (screen === "home") {
    return (
      <HomePage
        onExplore={goExplore}
        onSignIn={goSignIn}
        onHome={goHome}
        onChoose={chooseAudience}
        onProviderSetup={goProviderSetup}
        onProviderSignIn={goProviderSignIn}
      />
    );
  }

  if (screen === "account" || (!token && screen !== "household")) {
    return (
      <>
        {header}
        <AccountPage
          audience={audience}
          onHome={goHome}
          onSignedIn={signIn}
          initialMode={accountMode}
        />
      </>
    );
  }

  if (screen !== "household" && workspace) {
    return (
      <>
        {header}
        <AdminPage roles={roles} onHome={goHome} onLogOut={logOut} />
      </>
    );
  }

  if (screen !== "household" && audience === "provider") {
    return (
      <>
        {header}
        <ProviderPage onHome={goHome} onLogOut={logOut} />
      </>
    );
  }

  return (
    <>
      {token && screen !== "household" ? null : header}
      {household}
    </>
  );
}
