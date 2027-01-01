import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Landmark,
  PiggyBank,
  HandCoins,
  Headset,
  ShieldCheck,
  Bell,
  CalendarDays,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import { alerts, schemes, services, announcements, table1, table2 } from "./data";
import { TranslateTree, useLanguage } from "../../i18n/LanguageContext";
import { useAdminData } from "../admin/adminStore";
import { publicApi } from "../../services/api/backend";
import { useEffect, useRef, useState } from "react";
import "./Home.css";

const icons = { Landmark, PiggyBank, HandCoins, Headset };
export default function Home({ introComplete }) {
  const { depositSchemes } = useAdminData();
  const { language } = useLanguage();
  const featuredSchemes = depositSchemes.filter((scheme) => scheme.published !== false && scheme.featuredOnHome).slice(0, 3);
  const localized = (scheme, field) => language === "mr" && scheme?.[`${field}Mr`]?.trim()
    ? scheme[`${field}Mr`]
    : scheme?.[field] || "";
  const homeRef = useRef(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [notices, setNotices] = useState([]);
  const [noticeIndex, setNoticeIndex] = useState(0);

  useEffect(() => {
    let active = true;
    publicApi.getNotices().then((items) => {
      if (active) setNotices(Array.isArray(items) ? items.slice(0, 3) : []);
    }).catch(() => {
      if (active) setNotices([]);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!introComplete || notices.length === 0) return;
    const viewed = Number(window.sessionStorage.getItem("home-notice-count") || 0);
    if (viewed >= 3 || viewed >= notices.length) return;
    setNoticeIndex(viewed);
    const timer = window.setTimeout(() => setNoticeOpen(true), 2000);
    return () => window.clearTimeout(timer);
  }, [introComplete, notices]);

  useEffect(() => {
    if (!noticeOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        dismissNotice();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [noticeOpen]);

  const dismissNotice = () => {
    setNoticeOpen(false);
    const viewed = Number(window.sessionStorage.getItem("home-notice-count") || 0) + 1;
    window.sessionStorage.setItem("home-notice-count", String(Math.min(viewed, 3)));
    if (viewed < 3 && viewed < notices.length) {
      window.setTimeout(() => {
        setNoticeIndex(viewed);
        setNoticeOpen(true);
      }, 3500);
    }
  };

  useEffect(() => {
    const root = homeRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("home-animated");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    root.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [featuredSchemes.length]);

  return (
    <TranslateTree>
      <main ref={homeRef} className="home-page">
        {noticeOpen && notices[noticeIndex] && createPortal(
          <div
            className="home-notice-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) dismissNotice();
            }}
          >
            <section
              className="home-notice-panel"
              role="dialog"
              aria-modal="true"
              aria-label={language === "mr" ? "संस्थेची सूचना" : "Society notice"}
            >
              <button
                className="home-notice-close"
                type="button"
                aria-label="Close notice"
                onClick={dismissNotice}
              >
                <span aria-hidden="true">×</span>
              </button>
              <img src={notices[noticeIndex].imageUrl} alt={language === "mr" ? "संस्थेची सूचना" : "Bajirao Patil Nagari Sahakari Patsanstha Mumbai notice"} />
            </section>
          </div>,
          document.body,
        )}
        <div className="alert-strip" data-reveal>
          <div className="alert-inner">
            <span className="alert-label">
              <Bell size={15} /> Important Alerts
            </span>
            <div className="alert-messages">
              {alerts.map((a) => (
                <span key={a}>{a}</span>
              ))}
            </div>
            <Link to="/news-downloads-careers/updates">
              All notices <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <section className="hero" data-reveal>
          <div className="hero-pattern" />
          <div className="hero-inner">
            <div className="hero-content">
              <span className="eyebrow hero-eyebrow">
                <ShieldCheck size={15} /> Trusted cooperative service since 2003
              </span>
              <h2>
                Your trusted partner for <em>financial growth.</em>
              </h2>
              <p>
                Attractive deposit options and flexible loan services, backed by
                transparent management and courteous local support.
              </p>
              <div className="hero-highlight-grid">
                <div><span><PiggyBank size={17}/></span><p>Deposit plans<strong>Options for regular saving</strong></p></div>
                <div><span><HandCoins size={17}/></span><p>Loan support<strong>Speak with a local team</strong></p></div>
                <div><span><MapPin size={17}/></span><p>Branch network<strong>11 local branches</strong></p></div>
              </div>
              <div className="hero-actions">
                <Link className="button button-gold" to="/deposits/accounts">
                  Explore deposit schemes <ArrowRight size={17} />
                </Link>
                <Link className="button button-outline" to="/loans/products">
                  Discover our loans
                </Link>
              </div>
              <div className="hero-note">
                <span className="hero-note-icon">
                  <Landmark size={17} />
                </span>
                <span>
                  <strong>Community first, since 2003</strong>
                  <small>Here for your financial journey</small>
                </span>
              </div>
            </div>
            <div className="hero-feature-card">
              <span className="hero-feature-badge">MEMBER SAVINGS</span>
              <div className="hero-feature-main">
                <span className="hero-feature-icon"><PiggyBank size={28}/></span>
                <small>PLANS FOR YOUR NEXT CHAPTER</small>
                <h3>{featuredSchemes[0] ? localized(featuredSchemes[0], "title") : schemes[0].title}</h3>
                <p>{featuredSchemes[0] ? localized(featuredSchemes[0], "summary") : schemes[0].detail}</p>
                <Link to="/deposits/term-deposits" className="hero-feature-link">Explore deposit options <ArrowRight size={15}/></Link>
              </div>
              {featuredSchemes[1] && <div className="hero-feature-secondary"><span><Landmark size={17}/></span><div><small>ALSO AVAILABLE</small><strong>{localized(featuredSchemes[1], "title")}</strong></div><ArrowUpRight size={16}/></div>}
              <p className="hero-feature-note">Ask a branch to confirm current schemes and terms.</p>
            </div>
          </div>
        </section>
        <section className="institution-stats" aria-label="Society at a glance" data-reveal>
          <div><strong>2003</strong><span>Established</span></div><i />
          <div><strong>11</strong><span>Local branches</span></div><i />
          <div><strong>Mumbai</strong><span>Community roots</span></div><i />
          <div><strong>Member first</strong><span>Cooperative purpose</span></div>
        </section>
        {featuredSchemes.length > 0 && <section className="festive-schemes-section" data-reveal>
          <div className="festive-schemes-inner">
            <header className="festive-schemes-heading">
              <span className="festive-kicker">Special &amp; festive deposit schemes</span>
              <h2>Festive &amp; High Return Deposit Schemes</h2>
              <p>High-yielding limited-period deposit options specially crafted for maximum returns.</p>
              <Link className="festive-calculator-link" to="/deposits/calculator">Estimate your returns <ArrowUpRight size={15}/></Link>
            </header>
            <div className="festive-scheme-grid">
              {featuredSchemes.map((scheme, index) => {
                const themes = ["diwali", "jawan", "monthly"];
                return <article className={`festive-scheme-card festive-scheme-${themes[index % themes.length]}`} key={scheme.id}>
                  <header className="festive-scheme-card-head"><span className="festive-card-tag">{localized(scheme, "badge")}</span><h3>{localized(scheme, "title")}</h3><p>{localized(scheme, "summary")}</p></header>
                  <div className="festive-scheme-card-body">
                    <div className="festive-tenure"><small>Tenure</small><strong>{localized(scheme, "tenure")}</strong></div>
                    <div className="festive-rate"><small>Interest Rate (p.a.)</small><strong>{localized(scheme, "rate")}</strong></div>
                    <div className="festive-validity"><CalendarDays size={13}/>{localized(scheme, "contribution")}</div>
                    <Link className={`festive-cta festive-cta-${index % 3 === 0 ? "red" : index % 3 === 1 ? "gold" : "navy"}`} to={`/deposits/schemes/${scheme.id}`}>View scheme details <ArrowRight size={15}/></Link>
                  </div>
                </article>;
              })}
            </div>
            <p className="festive-scheme-disclaimer">Illustrative scheme information for this website preview. Rates, dates, eligibility and terms are subject to confirmation by the society.</p>
          </div>
        </section>}
        <section className="rates-section" data-reveal>
          <div className="rates-layout">
            
            <div className="rate-card">
              <div className="rate-card-heading">
                <div>
                  <span>FIXED DEPOSITS</span>
                  <h3>Jay Jawan Fixed Deposit Scheme </h3>
                </div>
                <span className="rate-icon">
                  <PiggyBank size={22} />
                </span>
              </div>
              <div className="rates-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Term</th>
                      <th>General</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table1.map((r) => (
                      <tr key={r.tenure}>
                        <td>{r.tenure}</td>
                        <td>{r.general}</td>
                        <td>{r.senior}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rate-card-foot">
                <span>
                  <span className="status-dot" /> Indicative rates
                </span>
                <Link to="/deposits/term-deposits">
                  Rate details <ChevronRight size={15} />
                </Link>
              </div>
            </div>

<div className="rate-card">
              <div className="rate-card-heading">
                <div>
                  <span>MONTHLY DEPOSITS</span>
                  <h3>Baal Vikas Deposit Scheme</h3>
                </div>
                <span className="rate-icon">
                  <PiggyBank size={22} />
                </span>
              </div>
              <div className="rates-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Monthly</th>
                      <th>Duration</th>
                      <th>Total Deposit</th>
                      <th>Total Amount</th>

                    </tr>
                  </thead>
                  <tbody>
                    {table2.map((r) => (
                      <tr key={r.Monthly}>
                        <td>{r.Monthly}</td>
                        <td>{r.tenure}</td>
                        <td>{r.totalDesposit}</td>
                        <td>{r.totalVal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rate-card-foot">
                <span>
                  <span className="status-dot" /> Indicative rates
                </span>
                <Link to="/deposits/term-deposits">
                  Rate details <ChevronRight size={15} />
                </Link>
              </div>
            </div>

          </div>
        </section>
        <section className="section services-section" data-reveal>
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" /> How we can help
              </span>
              <h2>Financial services, made local.</h2>
              <p>Practical services with a personal touch at every step.</p>
            </div>
            <Link className="text-link" to="/customer-service/faqs">
              All services <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="service-grid">
            {services.map((s) => {
              const Icon = icons[s.icon];
              return (
                <Link
                  className="service-card"
                  key={s.title}
                  to={
                    s.title.includes("Loan")
                      ? "/loans/products"
                      : s.title.includes("Deposit")
                        ? "/deposits/accounts"
                        : "/customer-service/faqs"
                  }
                >
                  <span className="service-icon">
                    <Icon size={22} />
                  </span>
                  <span className="service-arrow">
                    <ArrowUpRight size={17} />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.detail}</p>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="announcements-section" data-reveal>
          <div className="section announcements-layout">
            <div className="announcement-intro">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> Stay informed
              </span>
              <h2>News &amp; announcements</h2>
              <p>Updates and helpful information from your society.</p>
              <Link className="text-link" to="/news-downloads-careers/updates">
                See all updates <ArrowRight size={16} />
              </Link>
            </div>
            <div className="announcement-list">
              {announcements.map((a, i) => (
                <Link
                  className="announcement-card"
                  to="/news-downloads-careers/updates"
                  key={a.title}
                >
                  <span className={`announcement-index index-${i + 1}`}>
                    0{i + 1}
                  </span>
                  <span className="announcement-content">
                    <small>
                      <CalendarDays size={13} /> {a.date} <i /> {a.label}
                    </small>
                    <strong>{a.title}</strong>
                  </span>
                  <ArrowUpRight className="announcement-arrow" size={18} />
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="locator-section" data-reveal>
          <div className="locator-inner">
            <div className="locator-symbol">
              <MapPin size={27} />
            </div>
            <div className="locator-copy">
              <span className="eyebrow eyebrow-light">
                Closer to your community
              </span>
              <h2>Find your nearest branch.</h2>
              <p>Our team is ready to welcome you at one of our 11 branches.</p>
            </div>
            <Link className="button button-white" to="/branches/directory">
              Explore branches <ArrowRight size={17} />
            </Link>
            <span className="locator-decoration">BP</span>
          </div>
        </section>
      </main>
    </TranslateTree>
  );
}
