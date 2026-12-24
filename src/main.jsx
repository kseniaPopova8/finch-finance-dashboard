import React, {
  useState,
  useEffect,
  useMemo,
  useContext,
  createContext,
} from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  ArrowLeftRight,
  Wallet,
  Target,
  Settings,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  Search,
  Download,
  Pencil,
  Trash2,
  X,
  Menu,
  Sun,
  Moon,
  House,
  ShoppingCart,
  ShoppingBag,
  Car,
  Coffee,
  HeartPulse,
  Ellipsis,
  BriefcaseBusiness,
  Laptop,
  Check,
  Landmark,
  ShieldCheck,
  PanelTop,
  CheckCircle2,
  ArrowRight,
  Feather,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import { categories, words, seed, monthKey, shiftMonth } from "./data";
import "./style.css";
const Context = createContext();
const useApp = () => useContext(Context);
const getCat = (id) => categories.find((c) => c.id === id) || categories.at(-1);
const symbols = {
  briefcase: BriefcaseBusiness,
  laptop: Laptop,
  plus: Plus,
  home: House,
  shopping: ShoppingCart,
  bag: ShoppingBag,
  car: Car,
  coffee: Coffee,
  calendar: CalendarDays,
  heart: HeartPulse,
  dots: Ellipsis,
};
const navs = [
  ["overview", LayoutGrid],
  ["transactions", ArrowLeftRight],
  ["budgets", Wallet],
  ["goals", Target],
  ["settings", Settings],
];
const initial = seed();
const read = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem("finch:" + k)) ?? f;
  } catch {
    return f;
  }
};
function useStored(k, f) {
  const [v, set] = useState(() => read(k, f));
  useEffect(() => {
    try {
      localStorage.setItem("finch:" + k, JSON.stringify(v));
    } catch {}
  }, [k, v]);
  return [v, set];
}
function sum(rows, type) {
  return rows
    .filter((x) => getCat(x.category).type === type)
    .reduce((s, x) => s + x.amount, 0);
}
const id = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);
const round = (n) => Math.round(n * 100) / 100;
function App() {
  const [data, setData] = useStored("data", initial),
    [lang, setLang] = useStored("lang", "en"),
    [theme, setTheme] = useStored("theme", "light");
  const [month, setMonth] = useState(monthKey()),
    [page, setPage] = useState(() => location.hash.slice(2) || "overview"),
    [modal, setModal] = useState(null),
    [toast, setToast] = useState(""),
    [mobile, setMobile] = useState(false);
  const locale = lang === "ru" ? "ru-RU" : lang === "uk" ? "uk-UA" : "en-US",
    li = ["en", "ru", "uk"].indexOf(lang),
    t = (k) => words[k]?.[li] || words[k]?.[0] || k;
  const money = (n, compact = false) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: compact ? 0 : 2,
      minimumFractionDigits: compact ? 0 : 2,
    }).format(n);
  const monthLabel = (m) =>
    new Date(m + "-01T12:00:00").toLocaleDateString(locale, {
      month: "long",
      year: "numeric",
    });
  const catName = (c) => getCat(c).name[li];
  const fmtDate = (d) =>
    new Date(d + "T12:00:00").toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  const changePage = (p) => {
    location.hash = "/" + p;
    setMobile(false);
  };
  useEffect(() => {
    const h = () => {
      const p = location.hash.slice(2);
      setPage(navs.some((n) => n[0] === p) ? p : "overview");
      setMobile(false);
      window.scrollTo(0, 0);
    };
    h();
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang;
  }, [theme, lang]);
  useEffect(() => {
    if (!toast) return;
    const q = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(q);
  }, [toast]);
  const notify = (msg = t("done")) => setToast(msg);
  const monthRows = data.rows.filter((x) => x.date.startsWith(month)),
    prevRows = data.rows.filter((x) =>
      x.date.startsWith(shiftMonth(month, -1)),
    );
  const inc = sum(monthRows, "income"),
    out = sum(monthRows, "expense"),
    net = inc - out,
    allRows = data.rows.filter((x) => x.date.slice(0, 7) <= month);
  const balance =
    data.initial + sum(allRows, "income") - sum(allRows, "expense");
  const budgetSpent = (cat) =>
    sum(
      monthRows.filter((r) => r.category === cat),
      "expense",
    );
  const context = {
    data,
    setData,
    lang,
    setLang,
    theme,
    setTheme,
    month,
    setMonth,
    t,
    catName,
    money,
    monthLabel,
    fmtDate,
    page,
    changePage,
    modal,
    setModal,
    notify,
    monthRows,
    prevRows,
    inc,
    out,
    net,
    balance,
    budgetSpent,
  };
  return (
    <Context.Provider value={context}>
      <div className="app-shell">
        {mobile && (
          <button
            className="mobile-shade"
            onClick={() => setMobile(false)}
            aria-label={t("cancel")}
          />
        )}
        <aside className={"sidebar " + (mobile ? "open" : "")}>
          <a className="brand" href="#/overview" aria-label="Finch home">
            <div className="brand-mark">
              <Feather size={23} strokeWidth={2.5} />
            </div>
            <span>
              finch<span className="brand-dot">.</span>
            </span>
          </a>
          <div className="workspace">
            <div className="workspace-avatar">
              <Landmark size={19} />
            </div>
            <div>
              <strong>Finch Personal</strong>
              <small>{t("workspace")}</small>
            </div>
          </div>
          <div className="nav-label">{t("mainMenu")}</div>
          <nav>
            {navs.map(([k, I]) => (
              <a key={k} href={"#/" + k} className={page === k ? "active" : ""}>
                <I size={19} strokeWidth={1.8} />
                <span>{t(k)}</span>
                {page === k && <span className="nav-indicator" />}
              </a>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="demo-note">
              <ShieldCheck size={20} />
              <div>
                <strong>{t("demo")}</strong>
                <p>{t("demoText")}</p>
              </div>
            </div>
            <div className="profile">
              <div className="avatar">KP</div>
              <div>
                <strong>Ksenia</strong>
                <small>Personal account</small>
              </div>
              <button
                className="icon-btn"
                onClick={() => changePage("settings")}
                aria-label={t("settings")}
              >
                <Settings size={17} />
              </button>
            </div>
          </div>
        </aside>
        <main className="main">
          <header className="topbar">
            <div className="crumb">
              <button
                className="icon-btn mobile-toggle"
                aria-label="Menu"
                onClick={() => setMobile(!mobile)}
              >
                <Menu />
              </button>
              <span>Finch</span>
              <ChevronRight size={15} />
              <strong>{t(page)}</strong>
            </div>
            <div className="top-actions">
              <button
                className="icon-btn theme-btn"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label={t("theme")}
              >
                {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
              </button>
              <label className="lang-picker">
                <Globe size={17} />
                <select
                  aria-label={t("language")}
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                >
                  <option value="en">EN</option>
                  <option value="ru">RU</option>
                  <option value="uk">UA</option>
                </select>
              </label>
              <div className="small-avatar">KP</div>
            </div>
          </header>
          <div className="content">
            {page === "overview" ? (
              <Overview />
            ) : page === "transactions" ? (
              <Transactions />
            ) : page === "budgets" ? (
              <Budgets />
            ) : page === "goals" ? (
              <Goals />
            ) : (
              <SettingsPage />
            )}
          </div>
        </main>
        {modal && <Modal key={modal.kind + (modal.item?.id || "new")} />}{" "}
        {toast && (
          <div role="status" className="toast">
            <CheckCircle2 size={20} />
            {toast}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
function PageHead({ title, subtitle, children }) {
  return (
    <section className="page-head">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="head-actions">{children}</div>
    </section>
  );
}
function MonthControl() {
  const { month, setMonth, monthLabel } = useApp();
  return (
    <div className="month-control">
      <button
        onClick={() => setMonth(shiftMonth(month, -1))}
        aria-label="Previous month"
      >
        <ChevronLeft size={15} />
      </button>
      <CalendarDays size={16} />
      <span>{monthLabel(month)}</span>
      <button
        onClick={() => setMonth(shiftMonth(month, 1))}
        aria-label="Next month"
      >
        <ChevronRight size={15} />
      </button>
    </div>
  );
}
function Primary({ children, onClick, ...rest }) {
  return (
    <button className="primary" onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
function SectionTitle({ title, sub, children }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
  detail,
  change,
  balance = false,
  negativeIsGood = false,
}) {
  const { t, money } = useApp();
  return (
    <article className={"metric " + (balance ? "balance" : "")}>
      <div className="metric-top">
        <span>{label}</span>
        <div className={"metric-icon " + color}>
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>
      <strong className="metric-value">{money(value)}</strong>
      <div className="metric-foot">
        {change !== undefined && (
          <span
            className={
              "change " +
              ((negativeIsGood ? change <= 0 : change >= 0) ? "up" : "down")
            }
          >
            {change >= 0 ? (
              <ArrowUpRight size={13} />
            ) : (
              <ArrowDownRight size={13} />
            )}
            {Math.abs(change).toFixed(1)}%
          </span>
        )}
        {detail}
      </div>
      {balance && <div className="balance-art" />}
    </article>
  );
}
const pct = (x, y) => (y ? ((x - y) / Math.abs(y)) * 100 : undefined);
function Overview() {
  const {
    t,
    inc,
    out,
    net,
    balance,
    prevRows,
    setModal,
    changePage,
    monthRows,
    data,
    month,
  } = useApp();
  return (
    <>
      <PageHead title={t("greeting")} subtitle={t("subtitle")}>
        <MonthControl />
        <Primary onClick={() => setModal({ kind: "transaction" })}>
          <Plus size={18} />
          {t("add")}
        </Primary>
      </PageHead>
      <div className="metric-grid">
        <SummaryCard
          label={t("balance")}
          value={balance}
          icon={Wallet}
          color="purple"
          balance
          detail={t("opening")}
        />
        <SummaryCard
          label={t("income")}
          value={inc}
          icon={ArrowDownRight}
          color="green"
          change={pct(inc, sum(prevRows, "income"))}
          detail={t("vs")}
        />
        <SummaryCard
          label={t("expense")}
          value={out}
          icon={ArrowUpRight}
          color="pink"
          negativeIsGood
          change={pct(out, sum(prevRows, "expense"))}
          detail={t("vs")}
        />
        <SummaryCard
          label={t("savings")}
          value={net}
          icon={Target}
          color="lavender"
          detail={
            (inc ? Math.round((net / inc) * 100) : 0) + "% " + t("savedRate")
          }
        />
      </div>
      <div className="chart-grid">
        <CashFlow />
        <Spending />
      </div>
      <div className="bottom-grid">
        <section className="panel recent-panel">
          <SectionTitle title={t("recent")}>
            <button
              className="text-button"
              onClick={() => changePage("transactions")}
            >
              {t("viewAll")} <ArrowRight size={15} />
            </button>
          </SectionTitle>
          <TransactionTable
            rows={[...monthRows]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 5)}
            compact
          />
        </section>
        <section className="panel budget-panel">
          <SectionTitle title={t("budgetProgress")}>
            <button
              className="text-button"
              onClick={() => changePage("budgets")}
            >
              {t("viewAll")} <ArrowRight size={15} />
            </button>
          </SectionTitle>
          <div className="budget-mini">
            {data.budgets.slice(0, 4).map((b) => (
              <BudgetItem key={b.id} b={b} mini />
            ))}
            {!data.budgets.length && (
              <p className="empty-text">{t("emptyBudgets")}</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
function CashFlow() {
  const { month, data, t, money, lang } = useApp(),
    months = Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5)),
    series = months.map((m) => {
      const r = data.rows.filter((x) => x.date.startsWith(m));
      return { m, inc: sum(r, "income"), out: sum(r, "expense") };
    }),
    max = Math.max(1000, ...series.flatMap((s) => [s.inc, s.out])),
    step = Math.ceil(max / 4 / 500) * 500,
    top = step * 4;
  return (
    <section className="panel cashflow">
      <SectionTitle title={t("cashflow")} sub={t("cashSub")}>
        <div className="legend">
          <span>
            <b className="legend-income" />
            {t("income")}
          </span>
          <span>
            <b className="legend-expense" />
            {t("expense")}
          </span>
        </div>
      </SectionTitle>
      <div
        className="bar-chart"
        role="img"
        aria-label={series
          .map(
            (s) =>
              s.m +
              ": " +
              t("income") +
              " " +
              money(s.inc) +
              ", " +
              t("expense") +
              " " +
              money(s.out),
          )
          .join("; ")}
      >
        <div className="axis">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i}>{money(top - step * i, true)}</span>
          ))}
        </div>
        <div className="plot">
          <div className="guides">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} />
            ))}
          </div>
          <div className="bar-groups">
            {series.map((s) => (
              <div className="bar-group" key={s.m}>
                <div className="bar-pair">
                  <div
                    className="bar income-bar"
                    style={{ height: (s.inc / top) * 100 + "%" }}
                    tabIndex={0}
                    title={t("income") + " " + money(s.inc)}
                  />
                  <div
                    className="bar expense-bar"
                    style={{ height: (s.out / top) * 100 + "%" }}
                    tabIndex={0}
                    title={t("expense") + " " + money(s.out)}
                  />
                </div>
                <span>
                  {new Date(s.m + "-01T12:00").toLocaleDateString(lang, {
                    month: "short",
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function Spending() {
  const { monthRows, t, out, money, catName } = useApp();
  const allGroups = categories
    .filter((c) => c.type === "expense")
    .map((c) => ({
      ...c,
      total: sum(
        monthRows.filter((r) => r.category === c.id),
        "expense",
      ),
    }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
  const groups =
    allGroups.length > 4
      ? [
          ...allGroups.slice(0, 3),
          {
            id: "other",
            color: "#c7c4d0",
            total: allGroups.slice(3).reduce((s, c) => s + c.total, 0),
          },
        ]
      : allGroups;
  let running = 0;
  const segments = groups.map((c) => {
    const start = running;
    running += (c.total / out) * 100;
    return c.color + " " + start + "% " + running + "%";
  });
  return (
    <section className="panel spending">
      <SectionTitle title={t("spending")} sub={t("spendingSub")} />
      <div className="spending-content">
        <div
          className="donut"
          style={{
            background: out
              ? "conic-gradient(" + segments.join(",") + ")"
              : "var(--border)",
          }}
        >
          <div className="donut-hole">
            <span>{t("spent")}</span>
            <strong>{money(out, true)}</strong>
          </div>
        </div>
        <div className="spending-legend">
          {groups.length ? (
            groups.slice(0, 4).map((c) => (
              <div key={c.id}>
                <i style={{ background: c.color }} />
                <span>{catName(c.id)}</span>
                <strong>{Math.round((c.total / out) * 100)}%</strong>
              </div>
            ))
          ) : (
            <p className="empty-text">{t("noSpend")}</p>
          )}
        </div>
      </div>
    </section>
  );
}
function CategoryIcon({ category }) {
  const c = getCat(category),
    I = symbols[c.icon];
  return (
    <span className="category-icon" style={{ "--category": c.color }}>
      <I size={18} strokeWidth={1.8} />
    </span>
  );
}
function TransactionTable({ rows, compact = false }) {
  const { t, money, catName, fmtDate, setModal } = useApp();
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{t("name")}</th>
            {!compact && <th>{t("category")}</th>}
            <th>{t("date")}</th>
            {!compact && <th>{t("account")}</th>}
            <th className="right">{t("amount")}</th>
            {!compact && <th className="right">{t("actions")}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <div className="transaction-name">
                  <CategoryIcon category={r.category} />
                  <div>
                    <strong>{r.name}</strong>
                    <small>{compact ? catName(r.category) : ""}</small>
                  </div>
                </div>
              </td>
              {!compact && (
                <td>
                  <span
                    className="category-label"
                    style={{ "--category": getCat(r.category).color }}
                  >
                    <i />
                    {catName(r.category)}
                  </span>
                </td>
              )}
              <td className="date-cell">{fmtDate(r.date)}</td>
              {!compact && <td>{t(r.account)}</td>}
              <td
                className={
                  "right amount " +
                  (getCat(r.category).type === "income" ? "positive" : "")
                }
              >
                {getCat(r.category).type === "income" ? "+" : "−"}
                {money(r.amount)}
              </td>
              {!compact && (
                <td className="right">
                  <div className="row-actions">
                    <button
                      className="icon-btn"
                      aria-label={t("edit") + " " + r.name}
                      onClick={() => setModal({ kind: "transaction", item: r })}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="icon-btn danger"
                      aria-label={t("delete") + " " + r.name}
                      onClick={() =>
                        setModal({
                          kind: "delete",
                          collection: "rows",
                          item: r,
                        })
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="empty-text table-empty">{t("noData")}</p>}
    </div>
  );
}
function Transactions() {
  const { data, t, month, monthLabel, catName, setModal, money, notify } =
    useApp();
  const [query, setQuery] = useState(""),
    [type, setType] = useState("all"),
    [category, setCategory] = useState("all"),
    [m, setM] = useState(month),
    [pg, setPg] = useState(0);
  const months = [...new Set(data.rows.map((r) => r.date.slice(0, 7)))]
    .sort()
    .reverse();
  const rows = useMemo(
    () =>
      data.rows
        .filter(
          (r) =>
            (!m || r.date.startsWith(m)) &&
            (type === "all" || getCat(r.category).type === type) &&
            (category === "all" || r.category === category) &&
            (!query ||
              [r.name, catName(r.category)]
                .join(" ")
                .toLowerCase()
                .includes(query.toLowerCase().trim())),
        )
        .sort(
          (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
        ),
    [data.rows, m, type, category, query, catName],
  );
  const pages = Math.max(1, Math.ceil(rows.length / 10)),
    current = Math.min(pg, pages - 1),
    visible = rows.slice(current * 10, current * 10 + 10);
  function csv() {
    const esc = (v) => '"' + String(v).replaceAll('"', '""') + '"',
      lines = [
        ["Date", "Description", "Category", "Type", "Amount USD", "Account"],
        ...rows.map((r) => [
          r.date,
          r.name,
          catName(r.category),
          getCat(r.category).type,
          r.amount,
          t(r.account),
        ]),
      ]
        .map((a) => a.map(esc).join(","))
        .join("\r\n");
    const url = URL.createObjectURL(
        new Blob(["\uFEFF" + lines], { type: "text/csv;charset=utf-8" }),
      ),
      a = document.createElement("a");
    a.href = url;
    a.download = "finch-transactions.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(t("download"));
  }
  return (
    <>
      <PageHead title={t("transactions")} subtitle={t("allTransactions")}>
        <button className="secondary" onClick={csv}>
          <Download size={17} />
          {t("export")}
        </button>
        <Primary onClick={() => setModal({ kind: "transaction" })}>
          <Plus size={18} />
          {t("add")}
        </Primary>
      </PageHead>
      <div className="transaction-stats">
        <div>
          <span>{t("income")}</span>
          <strong className="positive">{money(sum(rows, "income"))}</strong>
        </div>
        <div>
          <span>{t("expense")}</span>
          <strong>{money(sum(rows, "expense"))}</strong>
        </div>
        <div>
          <span>{t("savings")}</span>
          <strong>{money(sum(rows, "income") - sum(rows, "expense"))}</strong>
        </div>
      </div>
      <section className="panel transactions-panel">
        <div className="filters">
          <label className="search-field">
            <Search size={17} />
            <input
              value={query}
              placeholder={t("search")}
              onChange={(e) => {
                setQuery(e.target.value);
                setPg(0);
              }}
            />
          </label>
          <select
            aria-label={t("month")}
            value={m}
            onChange={(e) => {
              setM(e.target.value);
              setPg(0);
            }}
          >
            <option value="">{t("allMonths")}</option>
            {[...new Set([month, ...months])].map((x) => (
              <option key={x} value={x}>
                {monthLabel(x)}
              </option>
            ))}
          </select>
          <select
            aria-label={t("type")}
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setCategory("all");
              setPg(0);
            }}
          >
            <option value="all">
              {t("all")} · {t("type")}
            </option>
            <option value="income">{t("income")}</option>
            <option value="expense">{t("expense")}</option>
          </select>
          <select
            aria-label={t("category")}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPg(0);
            }}
          >
            <option value="all">
              {t("all")} · {t("category")}
            </option>
            {categories
              .filter((c) => type === "all" || c.type === type)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {catName(c.id)}
                </option>
              ))}
          </select>
          <button
            className="text-button"
            onClick={() => {
              setM("");
              setQuery("");
              setType("all");
              setCategory("all");
              setPg(0);
            }}
          >
            {t("clear")}
          </button>
        </div>
        <TransactionTable rows={visible} />
        <div className="pagination">
          <span>
            {t("showing")} {rows.length ? current * 10 + 1 : 0}–
            {Math.min((current + 1) * 10, rows.length)} {t("of")} {rows.length}
          </span>
          <div>
            <button
              className="icon-btn"
              disabled={current === 0}
              onClick={() => setPg(current - 1)}
              aria-label={t("back")}
            >
              <ChevronLeft size={18} />
            </button>
            <span>
              {current + 1} / {pages}
            </span>
            <button
              className="icon-btn"
              disabled={current === pages - 1}
              onClick={() => setPg(current + 1)}
              aria-label={t("next")}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
function Progress({ ratio, color }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={Math.round(ratio * 100) + "%"}
      aria-valuenow={Math.min(100, Math.max(0, Math.round(ratio * 100)))}
    >
      <div
        style={{
          width: Math.min(100, Math.max(0, ratio * 100)) + "%",
          background: color,
        }}
      />
    </div>
  );
}
function BudgetItem({ b, mini = false }) {
  const { budgetSpent, money, t, catName, setModal } = useApp(),
    value = budgetSpent(b.category),
    ratio = value / b.limit,
    remaining = b.limit - value;
  return (
    <article className={"budget-item " + (mini ? "mini" : "panel")}>
      <div className="budget-top">
        <CategoryIcon category={b.category} />
        <div>
          <strong>{catName(b.category)}</strong>
          {!mini && (
            <small>
              {t("limit")}: {money(b.limit, true)}
            </small>
          )}
        </div>
        {mini ? (
          <span>
            {money(value, true)} / {money(b.limit, true)}
          </span>
        ) : (
          <div className="row-actions">
            <button
              className="icon-btn"
              onClick={() => setModal({ kind: "budget", item: b })}
              aria-label={t("edit")}
            >
              <Pencil size={16} />
            </button>
            <button
              className="icon-btn danger"
              onClick={() =>
                setModal({ kind: "delete", collection: "budgets", item: b })
              }
              aria-label={t("delete")}
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>
      {!mini && (
        <div className="budget-value">
          <strong>{money(value)}</strong>
          <span>{Math.round(ratio * 100)}%</span>
        </div>
      )}
      <Progress
        ratio={ratio}
        color={ratio > 1 ? "#e77b85" : getCat(b.category).color}
      />
      <div className={"budget-remaining " + (remaining < 0 ? "negative" : "")}>
        {money(Math.abs(remaining), true)}{" "}
        {t(remaining < 0 ? "over" : "remaining")}
      </div>
    </article>
  );
}
function Budgets() {
  const { data, t, budgetSpent, money, setModal } = useApp(),
    total = data.budgets.reduce((s, b) => s + b.limit, 0),
    spent = data.budgets.reduce((s, b) => s + budgetSpent(b.category), 0);
  return (
    <>
      <PageHead title={t("budgets")} subtitle={t("budgetSub")}>
        <MonthControl />
        <Primary
          onClick={() => setModal({ kind: "budget" })}
          disabled={
            data.budgets.length >=
            categories.filter((c) => c.type === "expense").length
          }
        >
          <Plus size={18} />
          {t("newBudget")}
        </Primary>
      </PageHead>
      <div className="transaction-stats">
        <div>
          <span>{t("allocated")}</span>
          <strong>{money(total)}</strong>
        </div>
        <div>
          <span>{t("used")}</span>
          <strong>{money(spent)}</strong>
        </div>
        <div>
          <span>{t("budgetLeft")}</span>
          <strong className={total - spent < 0 ? "negative" : "positive"}>
            {money(total - spent)}
          </strong>
        </div>
      </div>
      <div className="budget-grid">
        {data.budgets.map((b) => (
          <BudgetItem key={b.id} b={b} />
        ))}
        {!data.budgets.length && (
          <div className="panel empty-text">{t("emptyBudgets")}</div>
        )}
      </div>
    </>
  );
}
function Goals() {
  const { data, t, money, fmtDate, setModal } = useApp();
  return (
    <>
      <PageHead title={t("goals")} subtitle={t("goalSub")}>
        <Primary onClick={() => setModal({ kind: "goal" })}>
          <Plus size={18} />
          {t("newGoal")}
        </Primary>
      </PageHead>
      <div className="transaction-stats">
        <div>
          <span>{t("goalTotal")}</span>
          <strong>{money(data.goals.reduce((s, g) => s + g.saved, 0))}</strong>
        </div>
        <div>
          <span>{t("goalTarget")}</span>
          <strong>{money(data.goals.reduce((s, g) => s + g.target, 0))}</strong>
        </div>
        <div>
          <span>{t("goalCount")}</span>
          <strong>{data.goals.filter((g) => g.saved < g.target).length}</strong>
        </div>
      </div>
      <div className="goal-grid">
        {data.goals.map((g) => (
          <article className="panel goal-card" key={g.id}>
            <div className="goal-top">
              <span className="goal-icon" style={{ "--category": g.color }}>
                <Target size={24} />
              </span>
              <div className="row-actions">
                <button
                  className="icon-btn"
                  onClick={() => setModal({ kind: "goal", item: g })}
                  aria-label={t("edit")}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-btn danger"
                  onClick={() =>
                    setModal({ kind: "delete", collection: "goals", item: g })
                  }
                  aria-label={t("delete")}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h2>{g.name}</h2>
            <p>
              {t("due")}: {fmtDate(g.date)}
            </p>
            <div className="goal-amount">
              <strong>{money(g.saved, true)}</strong>
              <span>/ {money(g.target, true)}</span>
            </div>
            <Progress ratio={g.saved / g.target} color={g.color} />
            <div className="goal-detail">
              <span>{Math.round((g.saved / g.target) * 100)}%</span>
              <span>
                {g.saved >= g.target
                  ? t("completed")
                  : money(g.target - g.saved, true) + " " + t("goalRemaining")}
              </span>
            </div>
            <button
              className="secondary full"
              disabled={g.saved >= g.target}
              onClick={() => setModal({ kind: "contribution", item: g })}
            >
              <Plus size={16} />
              {t("contribute")}
            </button>
          </article>
        ))}
        {!data.goals.length && (
          <p className="panel empty-text">{t("noGoals")}</p>
        )}
      </div>
      <p className="notice">
        <ShieldCheck size={18} />
        {t("goalNote")}
      </p>
    </>
  );
}
function SettingsPage() {
  const { t, lang, setLang, theme, setTheme, data, setData, setModal, notify } =
    useApp();
  return (
    <>
      <PageHead title={t("settings")} subtitle={t("settingsSub")} />
      <div className="settings-grid">
        <section className="panel settings-panel">
          <SectionTitle title={t("appearance")} />
          <div className="setting-row">
            <div>
              <Globe size={19} />
              {t("language")}
            </div>
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="en">English</option>
              <option value="ru">Русский</option>
              <option value="uk">Українська</option>
            </select>
          </div>
          <div className="setting-row">
            <div>
              <Sun size={19} />
              {t("theme")}
            </div>
            <div className="segmented">
              <button
                className={theme === "light" ? "selected" : ""}
                onClick={() => setTheme("light")}
              >
                <Sun size={15} />
                {t("light")}
              </button>
              <button
                className={theme === "dark" ? "selected" : ""}
                onClick={() => setTheme("dark")}
              >
                <Moon size={15} />
                {t("dark")}
              </button>
            </div>
          </div>
        </section>
        <section className="panel settings-panel">
          <SectionTitle title={t("data")} sub={t("dataSub")} />
          <form
            className="initial-form"
            onSubmit={(e) => {
              e.preventDefault();
              setData((d) => ({
                ...d,
                initial: Number(new FormData(e.currentTarget).get("initial")),
              }));
              notify();
            }}
          >
            <label>
              {t("initial")}
              <input
                name="initial"
                key={data.initial}
                type="number"
                min="0"
                step=".01"
                defaultValue={data.initial}
                required
              />
              <small>{t("initialSub")}</small>
            </label>
            <Primary type="submit">{t("save")}</Primary>
          </form>
          <button
            className="secondary danger"
            onClick={() => setModal({ kind: "reset" })}
          >
            <Trash2 size={17} />
            {t("reset")}
          </button>
        </section>
      </div>
    </>
  );
}
function Modal() {
  const { modal, setModal, data, setData, t, catName, notify, month } =
      useApp(),
    { kind, item } = modal,
    close = () => setModal(null),
    [type, setType] = useState(
      item?.category ? getCat(item.category).type : "expense",
    ),
    [category, setCategory] = useState(item?.category || "groceries");
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", fn);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", fn);
      document.body.style.overflow = old;
    };
  }, []);
  const finish = () => {
    close();
    notify();
  };
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (kind === "transaction") {
      const row = {
        id: item?.id || id(),
        name: f.get("name").trim(),
        amount: round(Number(f.get("amount"))),
        category,
        date: f.get("date"),
        account: f.get("account"),
      };
      setData((d) => ({
        ...d,
        rows: item
          ? d.rows.map((r) => (r.id === item.id ? row : r))
          : [...d.rows, row],
      }));
    }
    if (kind === "budget") {
      const b = {
        id: item?.id || id(),
        category: f.get("category"),
        limit: round(Number(f.get("limit"))),
      };
      setData((d) => ({
        ...d,
        budgets: item
          ? d.budgets.map((r) => (r.id === item.id ? b : r))
          : [...d.budgets, b],
      }));
    }
    if (kind === "goal") {
      const g = {
        id: item?.id || id(),
        name: f.get("name").trim(),
        target: round(Number(f.get("target"))),
        saved: round(Number(f.get("saved"))),
        date: f.get("date"),
        color: item?.color || "#7565e6",
      };
      setData((d) => ({
        ...d,
        goals: item
          ? d.goals.map((r) => (r.id === item.id ? g : r))
          : [...d.goals, g],
      }));
    }
    if (kind === "contribution") {
      setData((d) => ({
        ...d,
        goals: d.goals.map((g) =>
          g.id === item.id
            ? {
                ...g,
                saved: Math.min(
                  g.target,
                  round(g.saved + Number(f.get("amount"))),
                ),
              }
            : g,
        ),
      }));
    }
    if (kind === "delete")
      setData((d) => ({
        ...d,
        [modal.collection]: d[modal.collection].filter((r) => r.id !== item.id),
      }));
    if (kind === "reset") setData(seed());
    finish();
  }
  const title =
    kind === "transaction"
      ? t(item ? "edit" : "add")
      : kind === "budget"
        ? t(item ? "edit" : "newBudget")
        : kind === "goal"
          ? t(item ? "edit" : "newGoal")
          : kind === "contribution"
            ? t("contribute")
            : kind === "reset"
              ? t("reset")
              : t("delete");
  const available = categories.filter(
    (c) =>
      c.type === "expense" &&
      (!data.budgets.some((b) => b.category === c.id) ||
        item?.category === c.id),
  );
  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={close} aria-label={t("cancel")}>
            <X size={22} />
          </button>
        </div>
        <form onSubmit={submit}>
          {kind === "transaction" && (
            <>
              <div className="segmented type-toggle">
                <button
                  type="button"
                  className={type === "expense" ? "selected" : ""}
                  onClick={() => {
                    setType("expense");
                    setCategory("groceries");
                  }}
                >
                  {t("expense")}
                </button>
                <button
                  type="button"
                  className={type === "income" ? "selected" : ""}
                  onClick={() => {
                    setType("income");
                    setCategory("salary");
                  }}
                >
                  {t("income")}
                </button>
              </div>
              <label>
                {t("name")}
                <input
                  autoFocus
                  name="name"
                  required
                  maxLength={80}
                  defaultValue={item?.name || ""}
                  placeholder="e.g. Coffee shop"
                />
              </label>
              <div className="form-grid">
                <label>
                  {t("amount")} ($)
                  <input
                    name="amount"
                    type="number"
                    min=".01"
                    step=".01"
                    required
                    defaultValue={item?.amount || ""}
                  />
                </label>
                <label>
                  {t("date")}
                  <input
                    name="date"
                    type="date"
                    required
                    defaultValue={
                      item?.date ||
                      (month === monthKey()
                        ? monthKey() +
                          "-" +
                          String(new Date().getDate()).padStart(2, "0")
                        : month + "-01")
                    }
                  />
                </label>
              </div>
              <label>
                {t("category")}
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {catName(c.id)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                {t("account")}
                <select name="account" defaultValue={item?.account || "bank"}>
                  {["bank", "card", "cash"].map((a) => (
                    <option value={a} key={a}>
                      {t(a)}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          {kind === "budget" && (
            <>
              <label>
                {t("category")}
                <select
                  name="category"
                  defaultValue={item?.category || available[0]?.id}
                  required
                >
                  {available.map((c) => (
                    <option key={c.id} value={c.id}>
                      {catName(c.id)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("limit")} ($)
                <input
                  autoFocus
                  name="limit"
                  type="number"
                  min=".01"
                  step=".01"
                  defaultValue={item?.limit || ""}
                  required
                />
              </label>
            </>
          )}
          {kind === "goal" && (
            <>
              <label>
                {t("goalName")}
                <input
                  autoFocus
                  name="name"
                  maxLength={60}
                  defaultValue={item?.name || ""}
                  required
                />
              </label>
              <div className="form-grid">
                <label>
                  {t("target")} ($)
                  <input
                    name="target"
                    type="number"
                    min=".01"
                    step=".01"
                    defaultValue={item?.target || ""}
                    required
                  />
                </label>
                <label>
                  {t("saved")} ($)
                  <input
                    name="saved"
                    type="number"
                    min="0"
                    step=".01"
                    defaultValue={item?.saved || 0}
                    required
                  />
                </label>
              </div>
              <label>
                {t("deadline")}
                <input
                  name="date"
                  type="date"
                  defaultValue={item?.date || shiftMonth(month, 6) + "-01"}
                  required
                />
              </label>
            </>
          )}
          {kind === "contribution" && (
            <>
              <p>{item.name}</p>
              <label>
                {t("amount")} ($)
                <input
                  autoFocus
                  name="amount"
                  type="number"
                  min=".01"
                  max={round(item.target - item.saved)}
                  step=".01"
                  required
                />
              </label>
              <small>{t("goalNote")}</small>
            </>
          )}
          {kind === "delete" && <p>{t("confirmDelete")}</p>}
          {kind === "reset" && <p>{t("resetConfirm")}</p>}
          <div className="modal-actions">
            <button type="button" className="secondary" onClick={close}>
              {t("cancel")}
            </button>
            <Primary
              type="submit"
              className={
                kind === "delete" || kind === "reset"
                  ? "primary destructive"
                  : "primary"
              }
            >
              {kind === "delete"
                ? t("delete")
                : kind === "reset"
                  ? t("reset")
                  : t("save")}
            </Primary>
          </div>
        </form>
      </section>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
