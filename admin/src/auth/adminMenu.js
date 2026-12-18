import { FaChartLine, FaFileInvoiceDollar, FaFilter, FaUserShield } from "react-icons/fa";
import { FaUserGraduate } from "react-icons/fa6";
import { HiMiniBriefcase } from "react-icons/hi2";
import { IoPeopleSharp } from "react-icons/io5";
import { LuFileSliders } from "react-icons/lu";
import { MdPrivacyTip } from "react-icons/md";
import { RiEqualizer2Fill, RiMoneyRupeeCircleFill } from "react-icons/ri";
import { RxLink1 } from "react-icons/rx";
import { SiHomeassistantcommunitystore } from "react-icons/si";
import { TbLayoutDashboardFilled, TbLockHeart } from "react-icons/tb";

const menu = (key, label, page, icon) => ({
  key, label, path: page ? "/dashboard/" + page : "/dashboard", icon,
});

export const menuGroups = [
  { label: "General", items: [
    menu("dashboard", "Dashboard", "", TbLayoutDashboardFilled),
    menu("subscription_plans", "Subscription Plans", "subscription-plan", FaFileInvoiceDollar),
    menu("staff_management", "User Roles Management", "user-role-management", FaUserShield),
    menu("subscribed_recruiters", "Subscribed Recruiters", "subscribed-recruiter", RiMoneyRupeeCircleFill),
    menu("survey_questions", "Survey Questions", "survey-question", FaFilter),
    menu("survey_analytics", "Survey Analytics", "survey-analytics", FaChartLine),
    menu("referral_statistics", "Referral Statistics", "referral-statistics", RxLink1),
    menu("partner_program", "Partner Program", "provide-partner", HiMiniBriefcase),
    menu("partner_referral_statistics", "Partner Referral Statistics", "partner-referral-statistics", FaChartLine),
  ] },
  { label: "Seeker App", items: [
    menu("home_banner", "Home Banner", "home-banner", SiHomeassistantcommunitystore),
    menu("education", "Education", "education-filter", FaUserGraduate),
    menu("seeker_search_filter", "Seeker Search Filter", "seeker-search-filter", FaFilter),
    menu("seeker_profile", "Seeker Profile", "seeker-profile", IoPeopleSharp),
    menu("seeker_terms", "Terms & Condition", "seeker-terms-condition", LuFileSliders),
    menu("seeker_privacy", "Privacy & Policy", "seeker-privacy-policy", MdPrivacyTip),
    menu("seeker_block_list", "Blocked Seekers", "seeker-block-list", TbLockHeart),
    menu("seeker_report_abuse", "Report Abuse", "seeker-report-abuse", TbLockHeart),
  ] },
  { label: "Recruiter App", items: [
    menu("job_post_filter", "Job Post Filter", "job-post-filter", RiEqualizer2Fill),
    menu("recruiter_profile", "Recruiter Profile", "recruiter-profile", HiMiniBriefcase),
    menu("recruiter_terms", "Terms & Condition", "recruiter-terms-condition", LuFileSliders),
    menu("recruiter_privacy", "Privacy & Policy", "recruiter-privacy-policy", MdPrivacyTip),
    menu("blocked_recruiters", "Blocked Recruiters", "blocked-recruiters", TbLockHeart),
    menu("recruiter_report_abuse", "Report Abuse", "recruiter-report-abuse", TbLockHeart),
  ] },
];

const items = menuGroups.flatMap((group) => group.items);
const extraPages = {
  education: "education",
  "highest-education": "education",
  "teaching-qualification": "education",
  "job-role-categories": "education",
  "recruiter-filters": "job_post_filter",
};

export function canAccess(admin, key) {
  return admin?.role === "super_admin" ||
    (Boolean(key) && key !== "staff_management" && admin?.menu_keys.includes(key));
}

export function firstAllowedPage(admin) {
  return items.find((item) => canAccess(admin, item.key))?.path || "/dashboard/no-access";
}

export function routeFeature(pathname) {
  const [, , page = ""] = pathname.toLowerCase().split("/");
  return extraPages[page] || items.find((item) => item.path === (page ? "/dashboard/" + page : "/dashboard"))?.key;
}
