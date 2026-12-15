/** @jsx h */
/** @jsxFrag Fragment */
import { h, Fragment } from "preact";
export const bundled = Object.fromEntries(
  Object.entries(
    import.meta.glob("../content/*.json", { eager: true, import: "default" }),
  ).map(([key, v]) => [key.split("/").pop().slice(0, -5), v]),
);
export const archives = ["news", "papers", "team"];
export function Home({ data, en, page }) {
  const p = data.profile;
  const t = (cn, english) => (en ? english : cn);
  const tr = (o, k) => (en && o[k + "En"]) || o[k];
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const url = (s) =>
    /^https?:\/\//i.test(s)
      ? s
      : s?.startsWith("/uploads/")
        ? base + s
        : undefined;
  const sections = [
    ["research", "研究方向", "Research"],
    ["papers", "论文成果", "Publications"],
    ["news", "最新动态", "News"],
    ["projects", "科研项目", "Projects"],
    ["team", "团队成员", "Team"],
    ["awards", "荣誉奖励", "Awards"],
    ["demos", "演示系统", "Demos"],
    ["join", "招生信息", "Admissions"],
  ]
    .map(([id, cn, eng]) => {
      const items = [...(data[id].items || [])];
      if (id === "news") items.sort((a, b) => b.date.localeCompare(a.date));
      if (["papers", "awards"].includes(id))
        items.sort((a, b) => b.year - a.year);
      return { id, cn, eng, items };
    })
    .filter((s) => s.items.length);

  const route = (key, english = en) =>
    `${base}/${english ? "en/" : ""}${key ? key + "/" : ""}`;
  const archive = (key) => archives.includes(key);
  const link = (key) =>
    archive(key) ? route(key) : (page ? route("") : "") + "#" + key;
  const sample = p.sample && <small>{t("示例资料", "Sample profile")}</small>;
  const image = (src, title, cls = "") =>
    url(src) && (
      <a
        class={"preview " + cls}
        href={url(src)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("放大查看", "Enlarge") + " " + title}
      >
        <img loading={cls ? "eager" : "lazy"} src={url(src)} alt={title} />
      </a>
    );
  const primary = ["research", "papers", "news", "team"];
  const secondary = sections.filter((s) => !primary.includes(s.id));
  const navItem = (s) => (
    <a
      data-section={s.id}
      class={page === s.id ? "active" : ""}
      href={link(s.id)}
    >
      {t(s.cn, s.eng)}
    </a>
  );
  function entryTitle(item, id) {
    const href =
      id === "papers" ? url(item.paper) || url(item.pdf) : url(item.link);
    const title = tr(item, "title");
    return href ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {title} ↗
      </a>
    ) : (
      <strong>{title}</strong>
    );
  }
  const entry = (item, id) => (
    <article>
      {id === "news" && (
        <>
          <time>{item.date.slice(0, 10).replaceAll("-", ".")}</time>
          <b>{tr(item, "tag")}</b>
        </>
      )}
      {image(item.image, tr(item, "title"))}
      {id === "awards" && <time>{item.year}</time>}
      <div>
        {entryTitle(item, id)}
        {id === "papers" && (
          <p>
            {item.authors} · <em>{item.venue}</em>
            {!page && !item.venue?.includes(item.year) && ` · ${item.year}`}
          </p>
        )}
        {id === "projects" && (
          <p>
            {tr(item, "source")} · {item.period}
          </p>
        )}
        {["text", "level", "role"].map(
          (k) => tr(item, k) && <p>{tr(item, k)}</p>,
        )}
        {[
          [
            "paper",
            id === "demos" ? t("查看论文", "Read paper") : t("论文", "Paper"),
          ],
          ...(id === "demos" ? [["link", t("访问系统", "Open demo")]] : []),
          ["pdf", "PDF"],
          ["code", t("代码", "Code")],
        ].map(
          ([k, label]) =>
            url(item[k]) && (
              <a
                class="resource"
                href={url(item[k])}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label} ↗
              </a>
            ),
        )}
      </div>
    </article>
  );
  function groups(id, items) {
    if (id === "papers")
      return [...new Set(items.map((i) => i.year))].map((year) => [
        year,
        items.filter((i) => i.year === year),
      ]);
    if (id !== "team") return [["", items]];
    const labels = [
      t("教师", "Faculty"),
      t("在读学生", "Current students"),
      t("毕业学生", "Alumni"),
      t("其他成员", "Other members"),
    ];
    const lists = labels.map((label) => [label, []]);
    for (const member of items) {
      const role = member.role || member.roleEn || "";
      const group = /毕业|校友|alumn|former|graduated/i.test(role)
        ? 2
        : /教师|教授|讲师|研究员|导师|faculty|professor|lecturer/i.test(role)
          ? 0
          : /学生|研究生|博士生|硕士生|本科生|在读|student/i.test(role)
            ? 1
            : 3;
      const chosen = ["教师", "在读学生", "毕业学生", "其他成员"].indexOf(
        member.category,
      );
      lists[chosen < 0 ? group : chosen][1].push(member);
    }
    return lists.filter(([, list]) => list.length);
  }
  return (
    <>
      <header>
        <div class="wrap bar">
          <nav id="links">
            <a
              data-section="home"
              class={page ? "" : "active"}
              href={link("home")}
            >
              {t("首页", "Home")}
            </a>
            {primary
              .map((key) => sections.find((s) => s.id === key))
              .filter(Boolean)
              .map(navItem)}
            {secondary.length > 0 && (
              <details id="extra">
                <summary>{t("更多", "More")} ⌄</summary>
                <div>{secondary.map(navItem)}</div>
              </details>
            )}
          </nav>
          <a id="lang" href={route(page, !en)}>
            {t("EN", "中文")}
          </a>
          <button
            id="theme"
            type="button"
            aria-label={t("切换暗夜模式", "Toggle dark mode")}
            title={t("切换暗夜模式", "Toggle dark mode")}
          >
            <span aria-hidden="true">☾</span>
          </button>
          <button
            id="menu"
            aria-label={t("导航", "Navigation")}
            aria-controls="links"
            aria-expanded="false"
          >
            ☰
          </button>
        </div>
      </header>
      {!page && (
        <div class="hero">
          <div class="wrap profile">
            {image(p.avatar, tr(p, "name"), "portrait")}
            <div class="intro">
              <h1>
                {tr(p, "name")}
                <span>{t(p.nameEn, p.name)}</span>
                {sample}
              </h1>
              <strong>{tr(p, "role")}</strong>
              <span class="unit">{tr(p, "unit")}</span>
              <p>{tr(p, "bio")}</p>
              <div class="contact">
                <a href={"mailto:" + p.email}>
                  <svg viewBox="0 0 24 24">
                    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                    <path d="M3 6L12 13L21 6"></path>
                  </svg>
                  {p.email}
                </a>
                {tr(p, "office") && (
                  <span>
                    <svg viewBox="0 0 24 24">
                      <>
                        <path d="M12 22S4 14 4 9a8 8 0 1 1 16 0Q20 14 12 22Z" />
                        <circle cx="12" cy="9" r="3" />
                      </>
                    </svg>
                    {tr(p, "office")}
                  </span>
                )}
                {[
                  ["scholar", "Google Scholar"],
                  ["github", "GitHub"],
                  ["orcid", "ORCID"],
                  ["cv", t("个人简历", "CV")],
                ].map(
                  ([k, label]) =>
                    url(p[k]) && (
                      <a
                        href={url(p[k])}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {label} ↗
                      </a>
                    ),
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <main class="wrap" data-page={page}>
        {page && (
          <div class="crumb">
            <a href={route("")}>← {t("返回首页", "Home")}</a>
            {sample}
          </div>
        )}
        {sections
          .filter((s) => !page || s.id === page)
          .map(({ id, cn, eng, items }) => {
            const Heading = page ? "h1" : "h2";
            const limit =
              {
                team: 4,
                news: 3,
                papers: 3,
                projects: 1,
                awards: 1,
                demos: 1,
                join: 1,
              }[id] ?? items.length;
            const selected =
              id === "papers" ? items.filter((i) => i.featured) : [];
            const visible = page
              ? items
              : (selected.length ? selected : items).slice(0, limit);
            const remaining = !page && !archive(id) && items.length > limit;
            return (
              <section id={id}>
                <div class="heading">
                  <Heading>
                    {!page && id === "papers"
                      ? t("代表论文", "Selected publications")
                      : t(cn, eng)}{" "}
                  </Heading>
                  {!page && archive(id) && (
                    <a
                      class="all"
                      href={route(id)}
                      aria-label={t("查看全部" + cn, "All " + eng)}
                    >
                      {t("查看全部", "View all")} →
                    </a>
                  )}
                </div>
                {(["team", "papers"].includes(id) && !page
                  ? [["", visible]]
                  : groups(id, visible)
                ).map(([label, list]) => (
                  <>
                    {label &&
                      (page ? (
                        <h2 class="group">{label}</h2>
                      ) : (
                        <h3 class="group">{label}</h3>
                      ))}
                    <div class="entries">
                      {list.map((item) => entry(item, id))}
                    </div>
                  </>
                ))}
                {remaining && (
                  <details>
                    <summary>
                      {t("查看全部", "View all")} ({items.length})
                    </summary>
                    <div class="entries">
                      {items.slice(limit).map((item) => entry(item, id))}
                    </div>
                  </details>
                )}
                {id === "join" && (
                  <a class="all" href={"mailto:" + p.email}>
                    {p.email} ↗
                  </a>
                )}
              </section>
            );
          })}
        {page && !sections.some((s) => s.id === page) && (
          <p>{t("暂无内容", "No entries yet")}</p>
        )}
      </main>
      <footer>
        <div class="wrap">
          © {new Date().getFullYear()}
          {tr(p, "name")} · {tr(p, "unit")}
          <a href="#home">{t("返回顶部", "Back to top")} ↑</a>
        </div>
      </footer>
    </>
  );
}
