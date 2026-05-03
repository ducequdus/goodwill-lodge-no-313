import { Switch, Route } from "wouter";
import PublicLayout from "@/components/layout/PublicLayout";
import AdminLayout from "@/components/layout/AdminLayout";
import MembersLayout from "@/components/layout/MembersLayout";

// Auth
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";

// Public Pages
import Home from "@/pages/public/Home";
import About from "@/pages/public/About";
import PrinceHall from "@/pages/public/PrinceHall";
import History from "@/pages/public/History";
import PastMasters from "@/pages/public/PastMasters";
import Officers from "@/pages/public/Officers";
import Events from "@/pages/public/Events";
import Gallery from "@/pages/public/Gallery";
import Outreach from "@/pages/public/Outreach";
import Membership from "@/pages/public/Membership";
import Contact from "@/pages/public/Contact";

// Admin Pages
import AdminDashboard from "@/pages/admin/Dashboard";
import LodgeSettings from "@/pages/admin/LodgeSettings";
import AdminPages from "@/pages/admin/AdminPages";
import AdminOfficers from "@/pages/admin/AdminOfficers";
import AdminPastMasters from "@/pages/admin/AdminPastMasters";
import AdminEvents from "@/pages/admin/AdminEvents";
import AdminGallery from "@/pages/admin/AdminGallery";
import AdminOutreach from "@/pages/admin/AdminOutreach";
import AdminInquiries from "@/pages/admin/AdminInquiries";
import AdminMessages from "@/pages/admin/AdminMessages";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminAnnouncements from "@/pages/admin/AdminAnnouncements";
import AdminDocuments from "@/pages/admin/AdminDocuments";
import AdminAuditLogs from "@/pages/admin/AdminAuditLogs";
import AdminAI from "@/pages/admin/AdminAI";

// Members Portal
import MemberDashboard from "@/pages/members/MemberDashboard";
import MemberAnnouncements from "@/pages/members/MemberAnnouncements";
import MemberEvents from "@/pages/members/MemberEvents";
import MemberDocuments from "@/pages/members/MemberDocuments";
import MemberAI from "@/pages/members/MemberAI";
import MemberProfile from "@/pages/members/MemberProfile";

import NotFound from "@/pages/not-found";

export default function AppRouter() {
  return (
    <Switch>
      {/* Auth */}
      <Route path="/login"><PublicLayout><Login /></PublicLayout></Route>
      <Route path="/register"><PublicLayout><Register /></PublicLayout></Route>

      {/* Public Pages */}
      <Route path="/"><PublicLayout><Home /></PublicLayout></Route>
      <Route path="/about"><PublicLayout><About /></PublicLayout></Route>
      <Route path="/about/prince-hall"><PublicLayout><PrinceHall /></PublicLayout></Route>
      <Route path="/history"><PublicLayout><History /></PublicLayout></Route>
      <Route path="/past-masters"><PublicLayout><PastMasters /></PublicLayout></Route>
      <Route path="/officers"><PublicLayout><Officers /></PublicLayout></Route>
      <Route path="/events"><PublicLayout><Events /></PublicLayout></Route>
      <Route path="/gallery"><PublicLayout><Gallery /></PublicLayout></Route>
      <Route path="/outreach"><PublicLayout><Outreach /></PublicLayout></Route>
      <Route path="/membership"><PublicLayout><Membership /></PublicLayout></Route>
      <Route path="/contact"><PublicLayout><Contact /></PublicLayout></Route>

      {/* Admin Dashboard */}
      <Route path="/admin" nest>
        <AdminLayout>
          <Switch>
            <Route path="/"><AdminDashboard /></Route>
            <Route path="/lodge-info"><LodgeSettings /></Route>
            <Route path="/pages"><AdminPages /></Route>
            <Route path="/officers"><AdminOfficers /></Route>
            <Route path="/past-masters"><AdminPastMasters /></Route>
            <Route path="/events"><AdminEvents /></Route>
            <Route path="/gallery"><AdminGallery /></Route>
            <Route path="/outreach"><AdminOutreach /></Route>
            <Route path="/inquiries"><AdminInquiries /></Route>
            <Route path="/messages"><AdminMessages /></Route>
            <Route path="/users"><AdminUsers /></Route>
            <Route path="/announcements"><AdminAnnouncements /></Route>
            <Route path="/documents"><AdminDocuments /></Route>
            <Route path="/audit-logs"><AdminAuditLogs /></Route>
            <Route path="/ai"><AdminAI /></Route>
            <Route><NotFound /></Route>
          </Switch>
        </AdminLayout>
      </Route>

      {/* Members Portal */}
      <Route path="/members" nest>
        <MembersLayout>
          <Switch>
            <Route path="/"><MemberDashboard /></Route>
            <Route path="/announcements"><MemberAnnouncements /></Route>
            <Route path="/events"><MemberEvents /></Route>
            <Route path="/documents"><MemberDocuments /></Route>
            <Route path="/ai"><MemberAI /></Route>
            <Route path="/profile"><MemberProfile /></Route>
            <Route><NotFound /></Route>
          </Switch>
        </MembersLayout>
      </Route>

      <Route><PublicLayout><NotFound /></PublicLayout></Route>
    </Switch>
  );
}
