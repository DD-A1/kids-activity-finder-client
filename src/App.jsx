import { useEffect, useState } from "react";
import { apiRequest, readToken } from "./App/api.js";
import HomePage, { SiteHeader } from "./App/HomePage.jsx";
import AccountPage from "./App/AccountPage.jsx";
import ProviderPage from "./App/ProviderPage.jsx";
import HouseholdPage from "./App/HouseholdPage.jsx";
import AdminPage from "./App/AdminPage.jsx";

const emptySearch = { place: "", query: "", categoryCode: "" };

export default function App() {
  const [token, setToken] = useState(readToken);
  const [audience, setAudience] = useState(null);
  const [screen, setScreen] = useState(() => (readToken() ? "app" : "home"));
  const [roles, setRoles] = useState([]);
  const [workspace, setWorkspace] = useState(false);
  const [exploreRequest, setExploreRequest] = useState(emptySearch);
  const [browsing, setBrowsing] = useState(false);
  const [accountMode, setAccountMode] = useState("login");

  useEffect(() => {
    if (!token) {
      setRoles([]);
      setWorkspace(false);
      return;
    }

    apiRequest("/api/providers/access")
      .then((data) => {
        setRoles(data.roles || []);
        setWorkspace(Boolean(data.workspace));
      })
      .catch(() => {
        setRoles([]);
        setWorkspace(false);
      });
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
    setScreen("household");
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
      {header}
      {household}
    </>
  );
}
