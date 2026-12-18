import { createElement } from "react";
import HomeBannerProvider from "./UseContexts/SeekerUseContext/HomeBannerContext";
import SubjectProvider from "./UseContexts/RecruiterUseContext/JobPostContext/SubjectContext";
import JobRoleProvider from "./UseContexts/RecruiterUseContext/JobPostContext/JobRoleContext";
import WorkTypeProvider from "./UseContexts/RecruiterUseContext/JobPostContext/WorkTypeContext";
import EndDateProvider from "./UseContexts/RecruiterUseContext/JobPostContext/EndDateContext";
import HighestEducationProvider from "./UseContexts/SeekerUseContext/HighestEducationContext";
import TeachingQualificationProvider from "./UseContexts/SeekerUseContext/TeachingQualificationContext";
import JobRoleCategoriesProvider from "./UseContexts/SeekerUseContext/JobRoleCategoriesContext";
import CompartmentLevelProvider from "./UseContexts/RecruiterUseContext/JobPostContext/CompartmentContext";
import EducationQualificationProvider from "./UseContexts/RecruiterUseContext/JobPostContext/EducationQualificationContext";
import SeekerEduQualificationProvider from "./UseContexts/SeekerUseContext/SeekerEduQualificationContext";
import ExperienceProvider from "./UseContexts/SeekerUseContext/ExperienceContext";
import QualificationSpecificationProvider from "./UseContexts/SeekerUseContext/QualificationSpecificationContext";
import ExpectedSalaryProvider from "./UseContexts/SeekerUseContext/ExpectedSalaryContext";
import SeekerProfileProvider from "./UseContexts/SeekerUseContext/SeekerProfileContent";
import GeneralInformationProvider from "./UseContexts/SeekerUseContext/GeneralInformationContext";
import LanguageProvider from "./UseContexts/SeekerUseContext/LanguageContext";
import ProficiencyProvider from "./UseContexts/SeekerUseContext/ProficiencyContext";
import RecruiterProfileProvider from "./UseContexts/RecruiterUseContext/RecruiterProfileContext/RecruiterProfileContext";
import RecruiterJobPostsProvider from "./UseContexts/RecruiterUseContext/RecruiterProfileContext/RecruiterJobPostsContext";
import SubscriptionPlanProvider from "./UseContexts/GeneralUseContext/SubscriptionPlansContext/SubscriptionPlanContext";
import DashboardGraphProvider from "./UseContexts/GeneralUseContext/DashBoardContext/DashboardGraphContext";
import DashboardMetricProvider from "./UseContexts/GeneralUseContext/DashBoardContext/DashboardMetricDataContext";
import HomeBannerRecruiterProvider from "./UseContexts/SeekerUseContext/HomeBannerRecruiterProvider";
import SeekerTermsConditionContext from "./UseContexts/SeekerTerms&ConditionContext/SeekerTermsConditionContext";
import SeekerPrivacyPolicyContext from "./UseContexts/SeekerTerms&ConditionContext/SeekerPrivacyPolicyContext";
import RecruiterTermsConditionContext from "./UseContexts/RecruiterTerms&ConditionContext/RecruiterTermsConditionContext";
import RecruiterPrivacyPolicyContext from "./UseContexts/RecruiterTerms&ConditionContext/RecruiterPrivacyPolicyContext";
import SubscribedRecruiterContext from "./UseContexts/RecruiterUseContext/SubscribedContext/SubscribedRecruiterContext";
import RecruiterReportAbuseContext from "./UseContexts/RecruiterAbuseContext/RecruiterReportAbuseContext";
import SeekerReportAnuseContext from "./UseContexts/SeekerAbuseContext/SeekerReportAnuseContext";
import RazorpayInvoiceDetailsContext from "./UseContexts/RazorpayInvoiceDetailsContext/RazorpayInvoiceDetailsContext";
import SurveyQuestionProvider from "./UseContexts/GeneralUseContext/SurveyQuestionContext/SurveyQuestionContext";
import SurveyAnalyticsProvider from "./UseContexts/GeneralUseContext/SurveyAnalyticsContext/SurveyAnalyticsContext";
import RecruiterSubscriptionProvider from "./UseContexts/GeneralUseContext/RecruiterSubscriptionContext/RecruiterSubscriptionContext";
import { PartnerProvider } from "./UseContexts/PartnerUseContext/PartnerContext";
import { PartnerReferralStatisticsProvider } from "./UseContexts/PartnerUseContext/PartnerReferralStatisticsContext";
import { canAccess } from "./auth/adminMenu";
import { useAdminSession } from "./auth/adminSession";

const providers = [
  [PartnerProvider, "partner_program"],
  [PartnerReferralStatisticsProvider, "partner_referral_statistics"],
  [SurveyQuestionProvider, "survey_questions"],
  [SurveyAnalyticsProvider, "survey_analytics"],
  [RecruiterSubscriptionProvider, "subscribed_recruiters", "recruiter_profile"],
  [RazorpayInvoiceDetailsContext],
  [SeekerReportAnuseContext, "seeker_report_abuse"],
  [RecruiterReportAbuseContext, "recruiter_report_abuse"],
  [SubscribedRecruiterContext, "subscribed_recruiters"],
  [RecruiterPrivacyPolicyContext, "recruiter_privacy"],
  [RecruiterTermsConditionContext, "recruiter_terms"],
  [SeekerPrivacyPolicyContext, "seeker_privacy"],
  [SeekerTermsConditionContext, "seeker_terms"],
  [HomeBannerRecruiterProvider, "home_banner"],
  [DashboardMetricProvider, "dashboard", "subscription_plans", "recruiter_profile"],
  [DashboardGraphProvider, "dashboard"],
  [SubscriptionPlanProvider, "subscription_plans", "recruiter_profile", "subscribed_recruiters"],
  [RecruiterJobPostsProvider, "recruiter_profile"],
  [RecruiterProfileProvider, "recruiter_profile", "blocked_recruiters"],
  [ProficiencyProvider, "seeker_search_filter"],
  [LanguageProvider, "seeker_search_filter"],
  [GeneralInformationProvider, "seeker_profile"],
  [SeekerProfileProvider, "seeker_profile", "seeker_block_list"],
  [ExpectedSalaryProvider, "seeker_search_filter", "job_post_filter"],
  [ExperienceProvider, "seeker_search_filter", "job_post_filter"],
  [QualificationSpecificationProvider, "seeker_search_filter"],
  [SeekerEduQualificationProvider, "seeker_search_filter", "education"],
  [EducationQualificationProvider, "job_post_filter", "seeker_search_filter", "education"],
  [CompartmentLevelProvider, "job_post_filter", "seeker_search_filter"],
  [TeachingQualificationProvider, "education"],
  [JobRoleCategoriesProvider, "education", "seeker_search_filter", "job_post_filter"],
  [HighestEducationProvider, "education"],
  [EndDateProvider, "job_post_filter"],
  [WorkTypeProvider, "job_post_filter"],
  [SubjectProvider, "job_post_filter", "seeker_search_filter"],
  [JobRoleProvider, "job_post_filter", "seeker_search_filter"],
  [HomeBannerProvider, "home_banner"],
];

export default function AdminDataProviders({ children }) {
  const { admin } = useAdminSession();
  return providers.reduceRight((content, [Provider, ...keys]) =>
    admin?.role === "super_admin" || keys.some((key) => canAccess(admin, key))
      ? createElement(Provider, null, content)
      : content,
    children
  );
}
