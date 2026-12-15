import { h, render } from "preact";
import { Home, raw, bundled } from "./Home.jsx";

// Read only public CMS data. A missing or invalid file leaves its static section intact.
export async function refresh(bind) {
  const en = document.documentElement.lang === "en";
  const data = { ...bundled };
  const stamp = Math.floor(Date.now() / 30000);
  const signal = AbortSignal.timeout(7000);
  await Promise.allSettled(
    Object.keys(data).map(async (key) => {
      const response = await fetch(`${raw}/content/${key}.json?v=${stamp}`, {
        signal,
        credentials: "omit",
      });
      if (!response.ok) return;
      const value = await response.json();
      if (
        key === "profile"
          ? value?.name && value?.email
          : value &&
            typeof value === "object" &&
            !Array.isArray(value) &&
            (value.items == null || Array.isArray(value.items))
      )
        data[key] = value;
    }),
  );
  if (JSON.stringify(data) === JSON.stringify(bundled)) return;
  const root = document.getElementById("site");
  const next = document.createElement("div");
  try {
    render(h(Home, { data, en, remote: true }), next);
  } catch {
    return;
  }
  const expanded =
    root.querySelector("#more")?.getAttribute("aria-expanded") === "true";
  const active = document.getElementById(location.hash.slice(1));
  const anchored =
    active && Math.abs(active.getBoundingClientRect().top - 70) < 10;
  root.replaceChildren(...next.childNodes);
  document.title = nextTitle();
  function nextTitle() {
    return (
      (en ? data.profile.nameEn || data.profile.name : data.profile.name) +
      " · " +
      (en ? "Academic Homepage" : "个人学术主页")
    );
  }
  bind();
  if (expanded) root.querySelector("#more")?.click();
  if (anchored)
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
