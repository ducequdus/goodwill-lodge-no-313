import { db, usersTable, lodgeSettingsTable, officersTable, pastMastersTable, eventsTable, pagesTable } from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  // Lodge Settings
  const [existing] = await db.select().from(lodgeSettingsTable).limit(1);
  if (!existing) {
    await db.insert(lodgeSettingsTable).values({
      lodgeName: "Goodwill Lodge No. 313",
      lodgeNumber: "313",
      establishedDate: "August 23, 1947",
      city: "Ferris",
      state: "Texas",
      jurisdiction: "Most Worshipful Prince Hall Grand Lodge of Texas",
      missionStatement: "Goodwill Lodge No. 313 is dedicated to the principles of brotherly love, relief, and truth. We are committed to building stronger families, stronger communities, and stronger men through the timeless teachings of Freemasonry.",
      grandLodgeUrl: "https://www.mwphglotx.org/",
      footerText: "Goodwill Lodge No. 313, Free & Accepted Masons, Prince Hall Affiliated. All rights reserved.",
    });
    console.log("Lodge settings seeded.");
  }

  // Admin user
  const [existingAdmin] = await db.select().from(usersTable).limit(1);
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("Admin@313!", 12);
    await db.insert(usersTable).values({
      email: "admin@goodwilllodge313.org",
      passwordHash,
      firstName: "Lodge",
      lastName: "Admin",
      role: "super_admin",
      status: "active",
    });
    console.log("Admin user seeded: admin@goodwilllodge313.org / Admin@313!");
  }

  // Current Officers 2026-2027
  const [existingOfficer] = await db.select().from(officersTable).limit(1);
  if (!existingOfficer) {
    await db.insert(officersTable).values([
      { fullName: "Byron Carter", title: "Worshipful Master", termYear: "2026-2027", isActive: true, isPublic: true, displayOrder: 1 },
      { fullName: "Demetrius Washington", title: "Senior Warden", termYear: "2026-2027", isActive: true, isPublic: true, displayOrder: 2 },
      { fullName: "Joshua Clark", title: "Junior Warden", termYear: "2026-2027", isActive: true, isPublic: true, displayOrder: 3 },
      { fullName: "Darius Williams", title: "Secretary", termYear: "2026-2027", isActive: true, isPublic: true, displayOrder: 4 },
      { fullName: "P.M. Stephen Johnson", title: "Treasurer", termYear: "2026-2027", isActive: true, isPublic: true, displayOrder: 5 },
      { fullName: "Lowell Leggett", title: "Tiler", termYear: "2026-2027", isActive: true, isPublic: true, displayOrder: 6 },
      { fullName: "P.M. Ronald Roberson", title: "Chaplain", termYear: "2026-2027", isActive: true, isPublic: true, displayOrder: 7 },
    ]);
    console.log("Officers seeded.");
  }

  // Past Masters
  const [existingPM] = await db.select().from(pastMastersTable).limit(1);
  if (!existingPM) {
    await db.insert(pastMastersTable).values([
      {
        fullName: "P.M. Stephen Johnson",
        yearsServed: "Past Master",
        notableContribution: "Distinguished service as Treasurer and Past Worshipful Master",
        isInMemoriam: false,
        isFeatured: true,
        isPublished: true,
        displayOrder: 1,
      },
      {
        fullName: "P.M. Ronald Roberson",
        yearsServed: "Past Master",
        notableContribution: "Serving as Lodge Chaplain, spiritual guidance and leadership",
        isInMemoriam: false,
        isFeatured: true,
        isPublished: true,
        displayOrder: 2,
      },
    ]);
    console.log("Past Masters seeded.");
  }

  // Events
  const [existingEvent] = await db.select().from(eventsTable).limit(1);
  if (!existingEvent) {
    const today = new Date();
    const futureDate1 = new Date(today);
    futureDate1.setDate(today.getDate() + 14);
    const futureDate2 = new Date(today);
    futureDate2.setDate(today.getDate() + 28);
    const futureDate3 = new Date(today);
    futureDate3.setDate(today.getDate() + 42);

    await db.insert(eventsTable).values([
      {
        title: "Stated Communication",
        category: "Meeting",
        eventDate: futureDate1.toISOString().split("T")[0],
        startTime: "19:00",
        location: "Lodge Hall, Ferris, Texas",
        description: "Monthly stated communication of Goodwill Lodge No. 313. All Master Masons in good standing are welcome.",
        visibility: "members-only",
        status: "published",
        isFeatured: false,
      },
      {
        title: "Community Scholarship Banquet",
        category: "Community Event",
        eventDate: futureDate2.toISOString().split("T")[0],
        startTime: "18:00",
        endTime: "21:00",
        location: "Ferris Community Center",
        description: "Annual scholarship banquet honoring outstanding youth in our community. Open to the public.",
        visibility: "public",
        status: "published",
        isFeatured: true,
        showRsvpButton: true,
      },
      {
        title: "Annual Lodge Installation of Officers",
        category: "Ceremony",
        eventDate: futureDate3.toISOString().split("T")[0],
        startTime: "14:00",
        endTime: "17:00",
        location: "Lodge Hall, Ferris, Texas",
        description: "Annual Installation of Officers ceremony for Goodwill Lodge No. 313. Family and friends welcome.",
        visibility: "public",
        status: "published",
        isFeatured: true,
        showRsvpButton: false,
      },
    ]);
    console.log("Events seeded.");
  }

  // Pages
  const [existingPage] = await db.select().from(pagesTable).limit(1);
  if (!existingPage) {
    await db.insert(pagesTable).values([
      { slug: "home", title: "Home", metaDescription: "Welcome to Goodwill Lodge No. 313, Free & Accepted Masons, Prince Hall Affiliated, Ferris, Texas. Established August 23, 1947." },
      { slug: "about", title: "About Goodwill Lodge", metaDescription: "Learn about Goodwill Lodge No. 313, our history, mission, and values in Ferris, Texas." },
      { slug: "about/prince-hall", title: "About Prince Hall", metaDescription: "The history and legacy of Prince Hall and Prince Hall Affiliated Freemasonry." },
      { slug: "history", title: "Lodge History", metaDescription: "The history of Goodwill Lodge No. 313, established August 23, 1947 in Ferris, Texas." },
      { slug: "past-masters", title: "Past Worshipful Masters", metaDescription: "Archive of Past Worshipful Masters who have served Goodwill Lodge No. 313." },
      { slug: "officers", title: "Current Officers", metaDescription: "Current officers of Goodwill Lodge No. 313 for the 2026-2027 term." },
      { slug: "events", title: "Events", metaDescription: "Upcoming events and activities of Goodwill Lodge No. 313." },
      { slug: "gallery", title: "Gallery", metaDescription: "Photos and memories from Goodwill Lodge No. 313 events and activities." },
      { slug: "outreach", title: "Community Outreach", metaDescription: "Community service and outreach initiatives of Goodwill Lodge No. 313 in Ferris, Texas." },
      { slug: "membership", title: "Membership Inquiry", metaDescription: "Interested in becoming a member of Goodwill Lodge No. 313? Submit a membership inquiry." },
      { slug: "contact", title: "Contact Us", metaDescription: "Contact Goodwill Lodge No. 313 in Ferris, Texas." },
    ]);
    console.log("Pages seeded.");
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
