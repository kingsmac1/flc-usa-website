/**
 * Dashboard navigation — one entry per section with its sidebar label, page
 * title, one-line description, icon and group. The sidebar, the mobile dock
 * and drawer, and the page header all read from here.
 */
import {
  AtSign,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CalendarRange,
  Coins,
  FileCode,
  FileText,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  Home,
  Inbox,
  ListOrdered,
  LocateFixed,
  Mail,
  MessageCircle,
  Newspaper,
  PanelsTopLeft,
  Rss,
  Sparkles,
  Ticket,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { DashboardSection } from "./shared";

export type SectionMeta = {
  /** Sidebar label. */
  label: string;
  /** Short label for the mobile dock. */
  short?: string;
  /** Page title in the header, when it differs from the label. */
  title?: string;
  blurb: string;
  icon: LucideIcon;
  pastorOnly?: boolean;
};

export const SECTION_META: Record<DashboardSection, SectionMeta> = {
  overview: { label: "Overview", short: "Home", blurb: "A quick view of your church family and recent activity.", icon: Home },
  members: { label: "Members", blurb: "Everyone who has filled in the membership form.", icon: Users },
  attendance: { label: "Attendance", short: "Check-in", blurb: "Check people in for today's service.", icon: CalendarCheck },
  reports: { label: "Service reports", short: "Reports", blurb: "Uploaded reports and attendance breakdowns.", icon: FileText },
  "checkin-location": { label: "Check-in location", blurb: "The coordinates and radius used to validate GPS check-in.", icon: LocateFixed, pastorOnly: true },
  viewers: { label: "Livestream viewers", short: "Viewers", blurb: "Who's watching, and how often.", icon: Video },
  accounts: { label: "Accounts", title: "Registered accounts", blurb: "Everyone with a sign-in to the site.", icon: BarChart3 },
  comments: { label: "Comments", blurb: "Moderate comments left across the site.", icon: MessageCircle },
  contact: { label: "Contact messages", short: "Inbox", blurb: "Messages from the Contact page, with the purpose each sender chose.", icon: Inbox },
  prayer: { label: "Prayer requests", short: "Prayer", blurb: "Requests from the Prayer Request page. Confidential ones are visible to pastors only.", icon: HeartHandshake },
  salvation: { label: "Salvation", title: "Salvation decisions", blurb: "People who prayed the prayer of salvation on the site.", icon: Sparkles },
  "join-requests": { label: "Units & cells", title: "Ministry unit & cell requests", blurb: "People asking to serve in a ministry unit or join a cell.", icon: HandHeart },
  "event-interest": { label: "Program interest", blurb: "Who's registered interest in upcoming programs.", icon: Ticket },
  newsletter: { label: "Newsletter", title: "Newsletter subscribers", blurb: "Everyone who's signed up via the footer form.", icon: Rss },
  offerings: { label: "Offerings", blurb: "Financial records of offerings received.", icon: Coins, pastorOnly: true },
  "giving-categories": { label: "Giving categories", short: "Categories", blurb: "The categories people can give towards on the giving form.", icon: ListOrdered },
  "site-content": { label: "Website content", short: "Content", title: "Website content", blurb: "Edit the text and images on every page. Published changes appear on the site straight away.", icon: PanelsTopLeft },
  books: { label: "Books", blurb: "Titles on the Book Store page, sold via Amazon and the church bookstore.", icon: BookOpen },
  events: { label: "Programs", blurb: "Conferences, prayer nights and gatherings on the Programs page.", icon: CalendarRange },
  teachings: { label: "Teachings", blurb: "Sermon series and their video sessions on the Teachings page.", icon: GraduationCap },
  blog: { label: "Blog", blurb: "Articles on the public Blog page.", icon: Newspaper },
  messaging: { label: "Messaging", blurb: "Email campaigns to members and visitors.", icon: Mail },
  "email-templates": { label: "Email templates", blurb: "The confirmation emails sent for every form on the site.", icon: FileCode },
  "owner-email": { label: "Owner email", blurb: "The church inbox that receives a copy of every submission.", icon: AtSign, pastorOnly: true },
};

/** Sidebar groups, in order. The first group has no heading. */
export const NAV_GROUPS: { label?: string; items: DashboardSection[] }[] = [
  { items: ["overview"] },
  { label: "Church family", items: ["members", "attendance", "reports", "checkin-location", "viewers", "accounts", "comments"] },
  { label: "Inbox", items: ["contact", "prayer", "salvation", "join-requests", "event-interest", "newsletter"] },
  { label: "Giving", items: ["offerings", "giving-categories"] },
  { label: "Website", items: ["site-content", "events", "teachings", "books", "blog"] },
  { label: "Email", items: ["messaging", "email-templates", "owner-email"] },
];

/** The four sections on the mobile dock; everything else is under "More". */
export const DOCK_ITEMS: DashboardSection[] = ["overview", "members", "attendance", "contact"];
