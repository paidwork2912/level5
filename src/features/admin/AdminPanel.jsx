import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Banknote,
  BellRing,
  Check,
  CirclePlus,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Pencil,
  PiggyBank,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { TranslateTree, useLanguage } from "../../i18n/LanguageContext";
import { adminApi } from "../../services/api/backend";
import "./AdminPanel.css";

const depositFields = [
  ["title", "Scheme name"], ["badge", "Category badge"], ["summary", "Short summary"],
  ["tenure", "Tenure"], ["rate", "Interest rate"], ["minimum", "Minimum deposit"],
  ["contribution", "Contribution pattern"], ["payout", "Payout / maturity"],
  ["eligibility", "Eligibility"], ["documents", "Documents"], ["criteria", "Other conditions"], ["description", "Full description"],
  ["titleMr", "Scheme name (Marathi)"], ["badgeMr", "Category badge (Marathi)"], ["summaryMr", "Short summary (Marathi)"],
  ["tenureMr", "Tenure (Marathi)"], ["rateMr", "Interest rate (Marathi)"], ["minimumMr", "Minimum deposit (Marathi)"],
  ["contributionMr", "Contribution pattern (Marathi)"], ["payoutMr", "Payout / maturity (Marathi)"],
  ["eligibilityMr", "Eligibility (Marathi)"], ["documentsMr", "Documents (Marathi)"], ["criteriaMr", "Other conditions (Marathi)"], ["descriptionMr", "Full description (Marathi)"],
];
const loanFields = [
  ["name", "Loan name"], ["category", "Category"], ["summary", "Short summary"],
  ["amount", "Loan amount"], ["tenure", "Repayment tenure"], ["rate", "Interest rate"], ["detail", "Full description"], ["eligibility", "Eligibility"],
  ["categoryMr", "Category (Marathi)"], ["nameMr", "Loan name (Marathi)"], ["summaryMr", "Short summary (Marathi)"],
  ["amountMr", "Loan amount (Marathi)"], ["tenureMr", "Repayment tenure (Marathi)"], ["rateMr", "Interest rate (Marathi)"], ["detailMr", "Full description (Marathi)"], ["eligibilityMr", "Eligibility (Marathi)"],
];
const blankDeposit = { title: "", badge: "Special term deposit", summary: "", tenure: "", rate: "", minimum: "Confirm with branch", contribution: "One-time deposit", payout: "Confirm with branch", eligibility: "", documents: "", criteria: "", description: "", titleMr: "", badgeMr: "", summaryMr: "", tenureMr: "", rateMr: "", minimumMr: "", contributionMr: "", payoutMr: "", eligibilityMr: "", documentsMr: "", criteriaMr: "", descriptionMr: "" };
const blankLoan = { name: "", category: "Retail", summary: "", amount: "Subject to eligibility", tenure: "Confirm with branch", rate: "Confirm with branch", detail: "", eligibility: "", categoryMr: "", nameMr: "", summaryMr: "", amountMr: "", tenureMr: "", rateMr: "", detailMr: "", eligibilityMr: "" };

function FieldEditor({ fields, value, onChange, language }) {
  return <div className="admin-field-grid">{fields.filter(([key]) => language === "mr" ? key.endsWith("Mr") : !key.endsWith("Mr")).map(([key, label]) => {
    const longText = ["summary", "payout", "eligibility", "documents", "criteria", "description", "detail", "summaryMr", "payoutMr", "eligibilityMr", "documentsMr", "criteriaMr", "descriptionMr", "detailMr"].includes(key);
    return <label className={longText ? "is-wide" : ""} key={key}><span>{label.replace(" (Marathi)", "")}</span>{longText ? <textarea rows={key === "description" || key === "detail" || key === "descriptionMr" || key === "detailMr" ? 4 : 2} value={value[key] || ""} onChange={(event) => onChange(key, event.target.value)} required /> : <input value={value[key] || ""} onChange={(event) => onChange(key, event.target.value)} required />}</label>;
  })}</div>;
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();
  const [data, setData] = useState({ depositSchemes: [], loanProducts: [], enquiries: [], notices: [] });
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);
  const [section, setSection] = useState("overview");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editorLanguage, setEditorLanguage] = useState("en");
  const [notice, setNotice] = useState("");
  const [noticeDraft, setNoticeDraft] = useState(null);
  const [noticeEditingId, setNoticeEditingId] = useState(null);
  const titleField = section === "loans" ? "name" : "title";
  const productList = section === "loans" ? data.loanProducts : data.depositSchemes;
  const editingNew = editing === "new";

  const loadAdminData = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    setApiError("");
    try {
      const [counts, depositSchemes, loanProducts, enquiries, notices] = await Promise.all([
        adminApi.overview(), adminApi.schemes(), adminApi.loans(), adminApi.enquiries(), adminApi.notices(),
      ]);
      setOverview(counts);
      setData({ depositSchemes, loanProducts, enquiries, notices });
    } catch (error) {
      if (error.status === 401) {
        navigate("/admin/login", { replace: true, state: { from: "/admin" } });
      } else {
        setApiError(error.message || "Could not load admin data.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminData(true);
  }, []);

  const openEditor = (item, index) => {
    setEditing(index);
    const fields = section === "loans" ? loanFields : depositFields;
    const keys = [...fields.map(([key]) => key), "published", ...(section === "loans" ? [] : ["featuredOnHome"])];
    setDraft(Object.fromEntries(keys.map((key) => [key, item[key] ?? (key === "published" ? true : key === "featuredOnHome" ? false : "")] )));
    setEditorLanguage("en");
    setNotice("");
  };

  const startNew = () => {
    setEditing("new");
    setDraft(section === "loans" ? { ...blankLoan } : { ...blankDeposit });
    setEditorLanguage("en");
    setNotice("");
  };

  const closeEditor = () => {
    setEditing(null);
    setDraft(null);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    const fields = section === "loans" ? loanFields : depositFields;
    const missingField = fields.find(([key]) => !String(draft?.[key] || "").trim());
    if (missingField) {
      setEditorLanguage(missingField[0].endsWith("Mr") ? "mr" : "en");
      setNotice("Complete every English and Marathi field before saving.");
      return;
    }
    const title = String(draft?.[titleField] || "").trim();
    if (!title) return;
    const existing = section === "loans" ? data.loanProducts : data.depositSchemes;
    const current = editingNew ? null : existing[editing];
    const item = { ...draft, [titleField]: title };
    setSaving(true);
    try {
      if (section === "loans") {
        if (editingNew) await adminApi.createLoan(item); else await adminApi.updateLoan(current.id, item);
      } else if (editingNew) await adminApi.createScheme(item);
      else await adminApi.updateScheme(current.id, item);
      setNotice(editingNew ? "Product added and published to the website." : "Changes saved and published to the website.");
      closeEditor();
      await loadAdminData();
    } catch (error) {
      if (error.status === 401) navigate("/admin/login", { replace: true });
      else setNotice(error.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const toggleHomeFeature = async (item) => {
    setNotice("");
    try {
      const updated = await adminApi.setSchemeFeatured(item.id, !item.featuredOnHome);
      setData((current) => ({ ...current, depositSchemes: current.depositSchemes.map((scheme) => scheme.id === item.id ? updated : scheme) }));
      setNotice(updated.featuredOnHome ? "Scheme selected for the home page." : "Scheme removed from the home page.");
    } catch (error) {
      if (error.status === 401) navigate("/admin/login", { replace: true });
      else setNotice(error.message || "Could not update home page selection.");
    }
  };

  const deleteProduct = async (index) => {
    const item = productList[index];
    setSaving(true);
    try {
      if (section === "loans") await adminApi.deleteLoan(item.id); else await adminApi.deleteScheme(item.id);
      if (editing === index) closeEditor();
      setNotice("Product removed from the website.");
      await loadAdminData();
    } catch (error) {
      if (error.status === 401) navigate("/admin/login", { replace: true });
      else setNotice(error.message || "Could not remove product.");
    } finally {
      setSaving(false);
    }
  };

  const updateEnquiry = async (id, patch) => {
    try {
      await adminApi.updateEnquiry(id, patch);
      await loadAdminData();
    } catch (error) {
      if (error.status === 401) navigate("/admin/login", { replace: true });
      else setApiError(error.message || "Could not update enquiry.");
    }
  };

  const deleteEnquiry = async (id) => {
    try {
      await adminApi.deleteEnquiry(id);
      await loadAdminData();
    } catch (error) {
      if (error.status === 401) navigate("/admin/login", { replace: true });
      else setApiError(error.message || "Could not delete enquiry.");
    }
  };

  const logout = async () => {
    try { await adminApi.logout(); } finally { navigate("/admin/login", { replace: true }); }
  };

  const startNoticeEditor = (item = null) => {
    const availablePosition = [1, 2, 3].find((position) => !data.notices.some((noticeItem) => noticeItem.position === position)) || 1;
    setNoticeEditingId(item?.id || null);
    setNoticeDraft(item ? { ...item, imageData: "", imageName: "" } : {
      active: true,
      position: availablePosition, imageData: "", imageName: "", imageUrl: "",
    });
    setNotice("");
  };

  const saveNotice = async (event) => {
    event.preventDefault();
    if (!noticeEditingId && !noticeDraft.imageData) {
      setNotice("Choose an image before saving this notice.");
      return;
    }
    const payload = {
      active: Boolean(noticeDraft.active),
      position: Number(noticeDraft.position),
      ...(noticeDraft.imageData ? { imageData: noticeDraft.imageData } : {}),
    };
    setSaving(true);
    try {
      if (noticeEditingId) await adminApi.updateNotice(noticeEditingId, payload);
      else await adminApi.createNotice(payload);
      setNoticeDraft(null);
      setNoticeEditingId(null);
      setNotice("Notice saved. It will appear on the home page for new visits.");
      await loadAdminData();
    } catch (error) {
      if (error.status === 401) navigate("/admin/login", { replace: true });
      else setNotice(error.message || "Could not save notice.");
    } finally { setSaving(false); }
  };

  const deleteNotice = async (item) => {
    if (!window.confirm("Delete this notice and its uploaded image?")) return;
    setSaving(true);
    try {
      await adminApi.deleteNotice(item.id);
      setNoticeDraft(null);
      setNotice("Notice deleted.");
      await loadAdminData();
    } catch (error) {
      if (error.status === 401) navigate("/admin/login", { replace: true });
      else setNotice(error.message || "Could not delete notice.");
    } finally { setSaving(false); }
  };

  const navItems = [
    ["overview", "Overview", LayoutDashboard],
    ["deposits", "Deposit schemes", PiggyBank],
    ["loans", "Loan products", Banknote],
    ["notices", "Notice panels", BellRing],
    ["enquiries", "Enquiries", ClipboardList],
  ];

  return <TranslateTree><main className="admin-shell">
    <section className="admin-main">
      <div className="admin-content">
        <div className="admin-workspace-head"><div><span className="admin-kicker">SOCIETY ADMINISTRATION</span><h1>Website management</h1></div><div className="admin-workspace-actions"><div className="admin-language-switch" role="group" aria-label="Admin language"><button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button><button type="button" aria-pressed={language === "mr"} onClick={() => setLanguage("mr")}>मराठी</button></div><span className="admin-workspace-mode"><i/> Secure admin session</span><button className="admin-logout-btn" onClick={logout}><LogOut size={15}/> Logout</button></div></div>
        <div className="admin-section-tabs" role="tablist" aria-label="Admin sections">{navItems.map(([id, label, Icon]) => <button key={id} role="tab" aria-selected={section === id} className={section === id ? "active" : ""} onClick={() => { setSection(id); closeEditor(); setNotice(""); }}><Icon size={16}/><span>{label}</span>{id === "enquiries" && data.enquiries.length > 0 && <b>{data.enquiries.length}</b>}</button>)}</div>
        {apiError && <div className="admin-api-error" role="alert"><span>{apiError}</span><button onClick={() => void loadAdminData(true)}>Try again</button></div>}
        {loading && <div className="admin-api-loading" role="status">Loading admin data…</div>}
        {!loading && !apiError && section === "overview" && <>
          <div className="admin-heading"><div><span className="admin-kicker">CONTROL ROOM</span><h1>Welcome to admin panel.</h1><p>Manage published products and keep track of website enquiries.</p></div></div>
          <div className="admin-stats"><article><span><PiggyBank size={18}/></span><small>DEPOSIT SCHEMES</small><strong>{overview?.depositSchemes ?? data.depositSchemes.length}</strong><button onClick={() => setSection("deposits")}>Manage schemes <ArrowUpRight size={14}/></button></article><article><span><Banknote size={18}/></span><small>LOAN PRODUCTS</small><strong>{overview?.loanProducts ?? data.loanProducts.length}</strong><button onClick={() => setSection("loans")}>Manage products <ArrowUpRight size={14}/></button></article><article><span><ClipboardList size={18}/></span><small>ENQUIRIES</small><strong>{overview?.enquiries ?? data.enquiries.length}</strong><button onClick={() => setSection("enquiries")}>Open inbox <ArrowUpRight size={14}/></button></article></div>
          <section className="admin-overview-grid"><article className="admin-quick-card"><span className="admin-quick-icon"><PiggyBank size={19}/></span><div><small>DEPOSITS</small><h2>Update a scheme</h2><p>Edit terms shown on the public scheme pages and calculator.</p></div><button onClick={() => setSection("deposits")}>Open schemes <ArrowUpRight size={15}/></button></article><article className="admin-quick-card"><span className="admin-quick-icon loan"><Banknote size={19}/></span><div><small>LOANS</small><h2>Maintain loan products</h2><p>Add or revise loan details shown to members.</p></div><button onClick={() => setSection("loans")}>Open loans <ArrowUpRight size={15}/></button></article><article className="admin-recent-card"><div><span className="admin-kicker">LATEST ACTIVITY</span><h2>Recent enquiries</h2></div>{data.enquiries.length ? data.enquiries.slice(0, 4).map((item) => <button key={item.id} onClick={() => setSection("enquiries")}><span className="admin-recent-dot"/><span><strong>{item.name || "Website enquiry"}</strong><small>{item.topic || "General enquiry"}</small></span><time>{new Date(item.createdAt).toLocaleDateString()}</time></button>) : <p>No enquiries have been submitted yet. New form submissions will appear here.</p>}</article></section>
        </>}

        {!loading && !apiError && (section === "deposits" || section === "loans") && <>
          <div className="admin-heading"><div><span className="admin-kicker">{section === "loans" ? "LOAN CATALOG" : "DEPOSIT CATALOG"}</span><h1>{section === "loans" ? "Loan products" : "Deposit schemes"}</h1><p>{section === "loans" ? "Changes are saved to the society database and published to the website." : `Select up to 3 schemes for the home page (${data.depositSchemes.filter((scheme) => scheme.featuredOnHome && scheme.published !== false).length}/3 selected).`}</p></div><button className="admin-primary-btn" onClick={startNew}><CirclePlus size={17}/><span>{section === "loans" ? "Add loan" : "Add scheme"}</span></button></div>
          {notice && <div className="admin-toast" role="status"><Check size={16}/>{notice}<button aria-label="Dismiss notification" onClick={() => setNotice("")}><X size={14}/></button></div>}
          {draft && <form className="admin-editor" onSubmit={saveProduct}><div className="admin-editor-head"><div><span className="admin-kicker">{editingNew ? "NEW PRODUCT" : "EDIT PRODUCT"}</span><h2>{editingNew ? "Add details" : `Edit ${draft[titleField] || "product"}`}</h2></div><button type="button" className="admin-icon-btn" aria-label="Close editor" onClick={closeEditor}><X size={17}/></button></div><div className="admin-editor-language-tabs" role="tablist" aria-label="Product content language"><button type="button" role="tab" aria-selected={editorLanguage === "en"} className={editorLanguage === "en" ? "active" : ""} onClick={() => setEditorLanguage("en")}>English</button><button type="button" role="tab" aria-selected={editorLanguage === "mr"} className={editorLanguage === "mr" ? "active" : ""} onClick={() => setEditorLanguage("mr")}>मराठी</button></div><p className="admin-editor-language-note">Enter all details in both languages before saving.</p><FieldEditor fields={section === "loans" ? loanFields : depositFields} value={draft} language={editorLanguage} onChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))}/><div className="admin-editor-actions"><button type="button" className="admin-secondary-btn" onClick={closeEditor}>Cancel</button><button type="submit" className="admin-primary-btn" disabled={saving}><Save size={16}/> Save and publish</button></div></form>}
          <div className="admin-product-list">{productList.map((item, index) => <article className="admin-product-row" key={item.id}><span className={section === "loans" ? "admin-product-icon loan" : "admin-product-icon"}>{section === "loans" ? <Banknote size={18}/> : <PiggyBank size={18}/>}</span><div className="admin-product-copy"><strong>{item[titleField]}</strong><small>{section === "loans" ? `${item.category} · ${item.rate}` : `${item.tenure} · ${item.rate}`}</small><p>{item.summary}</p></div><div className="admin-row-actions">{section === "deposits" && <button type="button" className={`admin-feature-btn${item.featuredOnHome ? " selected" : ""}`} aria-label={item.featuredOnHome ? "Remove from home page" : "Feature on home page"} aria-pressed={Boolean(item.featuredOnHome)} title={item.featuredOnHome ? "Shown on home page" : "Select for home page"} onClick={() => void toggleHomeFeature(item)}><Star size={15} fill={item.featuredOnHome ? "currentColor" : "none"}/></button>}<button className="admin-edit-btn" onClick={() => openEditor(item, index)}><Pencil size={14}/> Edit</button><button className="admin-delete-btn" aria-label={`Delete ${item[titleField]}`} onClick={() => deleteProduct(index)}><Trash2 size={15}/></button></div></article>)}</div>
        </>}

        {!loading && !apiError && section === "notices" && <>
          <div className="admin-heading"><div><span className="admin-kicker">HOME PAGE MESSAGES</span><h1>Notice panels</h1><p>Upload up to three image notices. Active panels appear in order, with a short pause after each one is closed.</p></div><button className="admin-primary-btn" onClick={() => startNoticeEditor()} disabled={data.notices.length >= 3}><CirclePlus size={17}/><span>Add notice</span></button></div>
          {notice && <div className="admin-toast" role="status"><Check size={16}/>{notice}<button aria-label="Dismiss notification" onClick={() => setNotice("")}><X size={14}/></button></div>}
          {noticeDraft && <form className="admin-editor" onSubmit={saveNotice}>
            <div className="admin-editor-head"><div><span className="admin-kicker">{noticeEditingId ? "EDIT NOTICE" : "NEW NOTICE"}</span><h2>{noticeEditingId ? "Update notice panel" : "Create notice panel"}</h2></div><button type="button" className="admin-icon-btn" aria-label="Close editor" onClick={() => setNoticeDraft(null)}><X size={17}/></button></div>
            <div className="admin-field-grid">
              <label><span>Display order</span><select value={noticeDraft.position} onChange={(event) => setNoticeDraft((current) => ({ ...current, position: Number(event.target.value) }))}><option value={1}>1 — First</option><option value={2}>2 — Second</option><option value={3}>3 — Third</option></select></label>
              <label><span>Show on website</span><select value={String(noticeDraft.active)} onChange={(event) => setNoticeDraft((current) => ({ ...current, active: event.target.value === "true" }))}><option value="true">Active</option><option value="false">Paused</option></select></label>
              <label className="is-wide"><span>Notice image (JPG, PNG, WebP; max 4 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (file.size > 4 * 1024 * 1024) { setNotice("Choose an image smaller than 4 MB."); event.target.value = ""; return; }
                const reader = new FileReader();
                reader.onload = () => setNoticeDraft((current) => ({ ...current, imageData: String(reader.result || ""), imageName: file.name }));
                reader.onerror = () => setNotice("Could not read this image file.");
                reader.readAsDataURL(file);
              }}/>{noticeDraft.imageName && <small>{noticeDraft.imageName} ready to upload</small>}</label>
            </div>
            {(noticeDraft.imageData || noticeDraft.imageUrl) && <img className="admin-notice-preview" src={noticeDraft.imageData || noticeDraft.imageUrl} alt="Notice preview"/>}
            <p className="admin-editor-language-note">Visitors can see a maximum of three active panels per browser visit. The next active panel starts a few seconds after the previous one is closed.</p>
            <div className="admin-editor-actions"><button type="button" className="admin-secondary-btn" onClick={() => setNoticeDraft(null)}>Cancel</button><button type="submit" className="admin-primary-btn" disabled={saving}><Save size={16}/> Save notice</button></div>
          </form>}
          {data.notices.length ? <div className="admin-notice-list">{data.notices.map((item) => <article className="admin-notice-card" key={item.id}><img src={item.imageUrl} alt="Notice preview"/><div className="admin-notice-card-copy"><span className={item.active ? "admin-notice-state active" : "admin-notice-state"}>{item.active ? "Active" : "Paused"} · Position {item.position}</span></div><div className="admin-row-actions"><button className="admin-edit-btn" onClick={() => startNoticeEditor(item)}><Pencil size={14}/> Edit</button><button className="admin-delete-btn" aria-label="Delete notice" onClick={() => void deleteNotice(item)} disabled={saving}><Trash2 size={15}/></button></div></article>)}</div> : !noticeDraft && <div className="admin-empty"><span><BellRing size={24}/></span><h2>No notice panels yet.</h2><p>Add an image notice and activate it to display it on the home page.</p></div>}
        </>}

        {!loading && !apiError && section === "enquiries" && <>
          <div className="admin-heading"><div><span className="admin-kicker">MEMBER CONTACT</span><h1>Enquiry inbox</h1><p>Website submissions stored in the society database.</p></div><span className="admin-inbox-count">{overview?.enquiries ?? data.enquiries.length} total</span></div>
          {data.enquiries.length ? <div className="admin-enquiry-list">{data.enquiries.map((item) => <article className="admin-enquiry-card" key={item.id}><div className="admin-enquiry-top"><div><span className={`admin-enquiry-status status-${String(item.status).toLowerCase().replace(/\s+/g, "-")}`}>{item.status}</span><time>{new Date(item.createdAt).toLocaleString()}</time></div><button className="admin-delete-btn" aria-label="Delete enquiry" onClick={() => void deleteEnquiry(item.id)}><Trash2 size={15}/></button></div><h2>{item.name}</h2><div className="admin-enquiry-contact"><a href={`mailto:${item.email}`}>{item.email}</a><a href={`tel:${item.phone}`}>{item.phone}</a></div><span className="admin-enquiry-topic">{item.branch || item.topic}</span><p>{item.message}</p><label className="admin-status-control">Update status<select value={item.status || "New"} onChange={(event) => updateEnquiry(item.id, { status: event.target.value })}><option>New</option><option>Read</option><option>Resolved</option></select></label></article>)}</div> : <div className="admin-empty"><span><ClipboardList size={24}/></span><h2>Your inbox is clear.</h2><p>Website enquiries will be listed here after someone submits the enquiry form.</p></div>}
        </>}
      </div>
    </section>
  </main></TranslateTree>;
}
