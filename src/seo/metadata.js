import { branches, branchSlug } from "../features/branches/data.js";

export const siteName = "Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit";
export const defaultDescription = "Explore savings accounts, deposit schemes, loan services, EMI and deposit calculators, and branch locations from Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit.";

const pageMetadata = {
  "/": ["Bajirao Patil Nagari Sahakari Pat-Sanstha | Mumbai", "Find local savings accounts, deposit schemes, loans, calculators and branch support from Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/about/story": ["About Bajirao Patil Nagari Sahakari Pat-Sanstha", "Learn about Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit, its history, cooperative values and services for members across Mumbai and Maharashtra."],
  "/about/vision-mission": ["Our Vision and Mission | Bajirao Patil Pat-Sanstha", "Read the vision, mission and cooperative values guiding Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/about/board": ["Board of Directors | Bajirao Patil Pat-Sanstha", "Meet the board of directors and office bearers of Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/about/management": ["Management Team | Bajirao Patil Pat-Sanstha", "Meet the management team and branch managers serving members of Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/about/milestones": ["Society Milestones | Bajirao Patil Pat-Sanstha", "Explore important milestones in the journey of Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/deposits/accounts": ["Savings and Current Accounts in Mumbai | Bajirao Patil", "Explore savings and current account options from Bajirao Patil Nagari Sahakari Pat-Sanstha. Contact a branch for account eligibility and details."],
  "/deposits/schemes": ["Deposit Schemes in Mumbai | Bajirao Patil Pat-Sanstha", "Explore Bajirao Patil deposit schemes, fixed and recurring deposit options, terms and savings choices. Contact a branch to confirm current rates and eligibility."],
  "/deposits/calculator": ["Deposit Calculator | Bajirao Patil Pat-Sanstha", "Estimate deposit growth with the Bajirao Patil deposit calculator. Confirm current interest rates, terms and scheme conditions with your nearest branch."],
  "/deposits/eligibility-documents": ["Deposit Eligibility and Documents | Bajirao Patil", "Review deposit account eligibility and the documents to prepare before contacting Bajirao Patil Nagari Sahakari Pat-Sanstha."],
  "/loans/products": ["Loan Products in Mumbai | Bajirao Patil Pat-Sanstha", "Explore personal, secured and other loan options from Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit. Contact a branch for current terms and eligibility."],
  "/loans/emi-calculator": ["Loan EMI Calculator | Bajirao Patil Pat-Sanstha", "Calculate an estimated monthly loan EMI using amount, interest rate and tenure. Explore loan services from Bajirao Patil Nagari Sahakari Pat-Sanstha."],
  "/loans/eligibility-documents": ["Loan Eligibility and Documents | Bajirao Patil", "Check loan eligibility guidance and documents to prepare for an application with Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/loans/rates-charges": ["Loan Rates and Charges | Bajirao Patil Pat-Sanstha", "Get guidance about loan rates, charges and repayment terms from Bajirao Patil Nagari Sahakari Pat-Sanstha. Confirm current terms with a branch."],
  "/branches/directory": ["Branch Directory in Mumbai, Thane and Maharashtra | Bajirao Patil", "Find Bajirao Patil Nagari Sahakari Pat-Sanstha branches in Mumbai, Navi Mumbai, Thane, Sangli and Kolhapur. Search locations, addresses and contact numbers."],
  "/news-downloads-careers/updates": ["News and Updates | Bajirao Patil Pat-Sanstha", "Read notices and updates from Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/customer-service/faqs": ["Customer Service FAQs | Bajirao Patil Pat-Sanstha", "Find answers to common questions about accounts, deposits, loans and member services at Bajirao Patil Nagari Sahakari Pat-Sanstha."],
  "/customer-service/enquiry": ["Contact and Enquiries | Bajirao Patil Pat-Sanstha", "Send an enquiry about accounts, deposits, loans or branch services at Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/customer-service/grievance": ["Grievance Redressal | Bajirao Patil Pat-Sanstha", "Learn how to raise and escalate a customer grievance with Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/financial-legal/annual-reports": ["Annual Reports and Disclosures | Bajirao Patil", "Access annual reports and important disclosures from Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
  "/financial-legal/privacy-security": ["Privacy and Security | Bajirao Patil Pat-Sanstha", "Read privacy and security information for Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit website visitors and members."],
  "/financial-legal/terms-accessibility": ["Terms and Accessibility | Bajirao Patil Pat-Sanstha", "Review website terms of use and accessibility information for Bajirao Patil Nagari Sahakari Pat-Sanstha Maryadit."],
};

const clean = (value = "") => value.replace(/\s+/g, " ").trim();

export function getPageMetadata(pathname) {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path.startsWith("/admin")) return { title: "Administration | Bajirao Patil", description: "", noindex: true };
  if (path.startsWith("/branches/")) {
    const branch = branches.find((item) => branchSlug(item) === path.split("/").at(-1));
    if (branch) {
      const name = clean(branch.name);
      const area = clean(branch.area);
      return {
        title: `${name} in ${area} | Bajirao Patil Pat-Sanstha`,
        description: `Visit the Bajirao Patil ${name} in ${area}, near ${clean(branch.map)}. Address: ${clean(branch.address)}. View branch contact details and map directions.`,
        branch,
      };
    }
  }
  const [title, description] = pageMetadata[path] || ["Bajirao Patil Nagari Sahakari Pat-Sanstha", defaultDescription];
  return { title, description };
}

export function absoluteUrl(pathname, origin = window.location.origin) {
  return new URL(pathname, origin).toString();
}

export function getStructuredData(pathname, origin = window.location.origin) {
  const page = getPageMetadata(pathname);
  const organization = {
    "@type": "BankOrCreditUnion",
    "@id": `${origin}/#organization`,
    name: siteName,
    alternateName: "Bajirao Patil Patsanstha",
    url: origin,
    logo: absoluteUrl("/logo.webp", origin),
    telephone: "+91-9271204673",
    address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressRegion: "Maharashtra", addressCountry: "IN" },
    areaServed: ["Mumbai", "Navi Mumbai", "Thane", "Sangli", "Kolhapur"],
  };
  const graph = [
    organization,
    { "@type": "WebSite", "@id": `${origin}/#website`, name: siteName, url: origin, publisher: { "@id": `${origin}/#organization` } },
    { "@type": "WebPage", "@id": `${origin}${pathname}#webpage`, name: page.title, description: page.description, url: `${origin}${pathname}`, isPartOf: { "@id": `${origin}/#website` }, about: { "@id": `${origin}/#organization` } },
  ];
  if (page.branch) {
    graph.push({
      "@type": "BankOrCreditUnion",
      "@id": `${origin}${pathname}#branch`,
      name: clean(page.branch.name),
      branchCode: page.branch.slug,
      parentOrganization: { "@id": `${origin}/#organization` },
      url: `${origin}${pathname}`,
      telephone: page.branch.phone.map((phone) => `+91-${phone}`),
      address: { "@type": "PostalAddress", streetAddress: clean(page.branch.address), addressLocality: clean(page.branch.area), addressRegion: "Maharashtra", postalCode: clean(page.branch.address).match(/\b\d{6}\b/)?.[0], addressCountry: "IN" },
      hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(page.branch.map)}`,
    });
  }
  if (["/deposits/schemes", "/deposits/accounts", "/loans/products"].includes(pathname)) {
    graph.push({ "@type": "FinancialProduct", name: page.title, description: page.description, provider: { "@id": `${origin}/#organization` }, url: `${origin}${pathname}` });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
