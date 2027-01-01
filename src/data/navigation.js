import { branches, branchSlug } from "../features/branches/data";

export const navigation = [
  { label: "Home", path: "/" },
  {
    label: "About Us",
    path: "/about",
    children: [
      { label: "Our story", path: "/about/story" },
      { label: "Vision & mission", path: "/about/vision-mission" },
      { label: "Board of directors", path: "/about/board" },
      { label: "Management", path: "/about/management" },
      { label: "Milestones", path: "/about/milestones" },
    ],
  },
  {
    label: "Deposit",
    path: "/deposits",
    children: [
     
      { label: "All deposit schemes", path: "/deposits/schemes" },
      { label: "Accounts", path: "/deposits/accounts" },
      { label: "Term & special deposits", path: "/deposits/term-deposits" },
      { label: "Deposit calculator", path: "/deposits/calculator" },
      { label: "Eligibility & documents", path: "/deposits/eligibility-documents" },
    ],
  },
  {
    label: "Loan",
    path: "/loans",
    children: [
      { label: "Loan products", path: "/loans/products" },
      { label: "EMI calculator", path: "/loans/emi-calculator" },
      { label: "Eligibility & documents", path: "/loans/eligibility-documents" },
    ],
  },
  {
    label: "Branches",
    path: "/branches",
    children: [
      { label: "Branch directory", path: "/branches/directory" },
      ...branches.map((branch) => ({
        label: branch.name,
        path: `/branches/${branchSlug(branch)}`,
      })),
    ],
  },
  {
    label: "Updates",
    path: "/news-downloads-careers",
    children: [
      { label: "News & updates", path: "/news-downloads-careers/updates" },
    ],
  },
  { label: "Events", path: "/events" },
  {
    label: "Customer Service",
    path: "/customer-service",
    children: [
      { label: "Frequently asked questions", path: "/customer-service/faqs" },
      { label: "General enquiry", path: "/customer-service/enquiry" },
      { label: "Grievance escalation", path: "/customer-service/grievance" },
    ],
  },
  {
    label: "Compliance",
    path: "/financial-legal",
    children: [
      { label: "Annual reports", path: "/financial-legal/annual-reports" },
      {
        label: "Privacy & Security",
        path: "/financial-legal/privacy-security",
      },
      {
        label: "Terms of Use & Accessibility",
        path: "/financial-legal/terms-accessibility",
      },
    ],
  },
];
