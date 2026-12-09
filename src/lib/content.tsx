/**
 * WEBSITE CONTENT (CMS)
 * ---------------------
 * Every editable text and image on the public site, grouped by page. The
 * `default` is what the site shows until someone changes it in the
 * dashboard's Website Content page; changes are saved as overrides in the
 * `site_content` table (key → value) and read on every page load.
 *
 * Text conventions the editor explains to staff:
 *  - Paragraph fields: leave a blank line between paragraphs.
 *  - List fields: one item per line.
 *  - Headings marked "accent": wrap a word in *asterisks* to colour it gold.
 */
import { createContext, useCallback, useContext, type ReactNode } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import pastorsPhoto from "@/assets/images/meet-our-pastors.jpg";
import apostlePhoto from "@/assets/images/pastor-chukz.jpeg";
import evangPhoto from "@/assets/images/evang-josephine-akuma.jpg";

export type FieldType = "text" | "textarea" | "paragraphs" | "lines" | "image" | "url";

export type ContentField = {
  key: string;
  label: string;
  type: FieldType;
  default: string;
  help?: string;
};

export type ContentGroup = { title: string; fields: ContentField[] };

export type ContentPage = {
  id: string;
  label: string;
  /** Public page to preview, if the content belongs to one page. */
  path?: string;
  groups: ContentGroup[];
};

const UNSPLASH = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const f = (key: string, label: string, type: FieldType, value: string, help?: string): ContentField =>
  help ? { key, label, type, default: value, help } : { key, label, type, default: value };

/** Eyebrow + title + intro for the navy banner at the top of most pages. */
const hero = (page: string, eyebrow: string, title: string, intro: string, groupTitle = "Page banner"): ContentGroup => ({
  title: groupTitle,
  fields: [
    f(`${page}.hero.eyebrow`, "Small label", "text", eyebrow),
    f(`${page}.hero.title`, "Heading", "text", title),
    f(`${page}.hero.intro`, "Introduction", "textarea", intro),
  ],
});

const heading = (prefix: string, title: string, eyebrow: string, heading: string, intro: string): ContentGroup => ({
  title,
  fields: [
    f(`${prefix}.eyebrow`, "Small label", "text", eyebrow),
    f(`${prefix}.title`, "Heading", "text", heading),
    f(`${prefix}.intro`, "Introduction", "textarea", intro),
  ],
});

export const CONTENT_PAGES: ContentPage[] = [
  {
    id: "site",
    label: "Church details",
    groups: [
      {
        title: "Contact details",
        fields: [
          f("site.address", "Address", "text", "2415 Directors Row, Indianapolis, IN 46241 (Suite H)"),
          f("site.phone", "Phone", "text", "+1 (463) 336-6108"),
          f("site.email", "Email", "text", "info@flcusa.org"),
          f("site.serviceTimes", "Service times (short)", "text", "Indianapolis · Sundays 10:00 AM", "Shown at the top of the home page and in the footer."),
          f("site.tagline", "Tagline", "textarea", "Guiding men and women to discover their purpose, inheritance, and fulfil their God-given destiny in Christ."),
        ],
      },
      {
        title: "Social media",
        fields: [
          f("social.title", "Section heading", "text", "Follow us on social media"),
          f("social.body", "Section text", "textarea", "Catch service clips, daily encouragement and news from the house wherever you scroll."),
          f("social.youtube.url", "YouTube link", "url", "https://www.youtube.com/@fountainoflifechurchusa"),
          f("social.youtube.handle", "YouTube handle", "text", "@fountainoflifechurchusa"),
          f("social.instagram.url", "Instagram link", "url", "https://www.instagram.com/flcusa_online"),
          f("social.instagram.handle", "Instagram handle", "text", "@flcusa_online"),
          f("social.facebook.url", "Facebook link", "url", "https://www.facebook.com/share/14UT7Tvna4U/"),
          f("social.facebook.handle", "Facebook name", "text", "Fountain of Life Church USA"),
          f("social.tiktok.url", "TikTok link", "url", "https://www.tiktok.com/@flcusa"),
          f("social.tiktok.handle", "TikTok handle", "text", "@flcusa"),
          f("social.x.url", "X link", "url", "https://x.com/FLC_USA"),
          f("social.x.handle", "X handle", "text", "@FLC_USA"),
        ],
      },
      {
        title: "Footer",
        fields: [
          f("footer.newsletter", "Newsletter heading", "text", "Stay inspired — join our newsletter"),
          f("footer.gift.text", "First-time visitor line", "text", "Are you visiting us for the first time?"),
          f("footer.gift.link", "Free gift link text", "text", "Kindly click here for a free gift from Apostle Chuks."),
          f("footer.gift.url", "Free gift link (PDF)", "url", "https://flcusa.org/uploads/New-Life-in-Christ.pdf"),
        ],
      },
    ],
  },
  {
    id: "home",
    label: "Home",
    path: "/",
    groups: [
      {
        title: "Hero",
        fields: [
          f("home.hero.image", "Background photo", "image", UNSPLASH("photo-1438232992991-995b7058bbb3", 1600)),
          f("home.hero.title", "Heading", "text", "Discover Your *Purpose*, Inheritance & Destiny in Christ", "Wrap a word in *asterisks* to colour it gold."),
          f("home.hero.intro", "Introduction", "textarea", "We welcome you with great joy to Fountain of Life Church USA — a family sharing the good news of Jesus Christ with all who will listen."),
          f("home.hero.primary", "Main button", "text", "Plan a Visit"),
          f("home.hero.secondary", "Second link", "text", "Watch Live"),
        ],
      },
      {
        title: "Welcome note",
        fields: [
          f("home.welcome.image", "Photo", "image", pastorsPhoto),
          f("home.welcome.eyebrow", "Small label", "text", "Welcome home"),
          f("home.welcome.title", "Heading", "text", "You are welcome to Fountain of Life Church USA"),
          f(
            "home.welcome.body",
            "Message",
            "paragraphs",
            "Thank you for finding us. Whether you are searching, returning, or simply looking for a family to grow with, we want you to know that this house was built with you in mind. Fountain of Life Church USA is a place where the Word of God is taught plainly, where prayer is a lifestyle, and where ordinary people discover the extraordinary purpose God has written over their lives.\n\nWe believe church is far more than a Sunday gathering. It is a family that walks with you through the seasons — the celebrations, the waiting rooms, the fresh starts. So when you come, come as you are. You will find warm faces, honest teaching, worship that lifts your heart, and people who will genuinely pray with you.\n\nOur prayer for you is simple: that you would discover your purpose, take hold of your inheritance in Christ, and fulfil the destiny God has prepared for you. If you are in Indianapolis, we would love to meet you this Sunday. If you are far away, join us online — there is a seat for you here either way.",
          ),
          f("home.welcome.signature", "Signed by", "text", "Apostle Chuks & Evang. Josephine Akuma"),
          f("home.welcome.role", "Their role", "text", "Lead Pastors, Fountain of Life Church USA"),
        ],
      },
      heading("home.offer", "What we offer", "What we offer", "Everything you need to grow, all in one place", "Whether you gather with us in Indianapolis or online, these are the doors into the life of the church."),
      {
        title: "What we offer — cards",
        fields: [
          f("home.offer.1.title", "Card 1 title", "text", "Livestream Services"),
          f("home.offer.1.body", "Card 1 text", "textarea", "Join every Sunday and midweek gathering live from anywhere in the world."),
          f("home.offer.2.title", "Card 2 title", "text", "Daily Devotional"),
          f("home.offer.2.body", "Card 2 text", "textarea", "A fresh word, prayer and declaration for every day of the year."),
          f("home.offer.3.title", "Card 3 title", "text", "Teachings Library"),
          f("home.offer.3.body", "Card 3 text", "textarea", "Series, audio and articles that ground your faith in the Word."),
          f("home.offer.4.title", "Card 4 title", "text", "Book Store"),
          f("home.offer.4.body", "Card 4 text", "textarea", "Books and study resources from our pastors and guest ministers."),
        ],
      },
      heading("home.programs", "Upcoming programs", "Upcoming programs", "What is coming up at the house", "Conferences, prayer nights and gatherings we'd love to see you at."),
      heading("home.pastors", "Lead pastors", "Our Lead Pastors", "A word about our Lead Pastors", "Apostle Chuks Akuma and Evang. Josephine Akuma carry a heart to see every believer walk in purpose."),
      {
        title: "Sunday invitation band",
        fields: [
          f("home.sunday.title", "Heading", "text", "There is a place for you this Sunday"),
          f("home.sunday.body", "Text (the address is added after it)", "textarea", "Plan your visit to"),
          f("home.sunday.body2", "Text after the address", "textarea", "or partner with the work of the ministry through your giving."),
        ],
      },
      {
        title: "Devotional promo",
        fields: [
          f("home.devo.image", "Photo", "image", UNSPLASH("photo-1504052434569-70ad5836ab65")),
          f("home.devo.eyebrow", "Small label", "text", "Free monthly devotional"),
          f("home.devo.title", "Heading", "text", "Every month you will receive"),
          f("home.devo.points", "Points (one per line)", "lines", "A daily, uplifting devotional to meditate on and personalise.\nInspiring Bible quotations to deepen the day's message.\nPrayers and declarations to boldly speak over your life.\nA Bible reading plan to guide you through the Bible in one year."),
          f("home.devo.button", "Button", "text", "Read today's devotional"),
        ],
      },
    ],
  },
  {
    id: "leaders",
    label: "Lead pastors",
    path: "/about",
    groups: [
      {
        title: "Apostle",
        fields: [
          f("leader.1.name", "Name", "text", "Apostle Chuks Akuma"),
          f("leader.1.role", "Role", "text", "Lead Pastor"),
          f("leader.1.photo", "Photo", "image", apostlePhoto),
          f("leader.1.bio", "Biography", "paragraphs", "Apostle Chuks Akuma is the Lead Pastor of Fountain of Life Church USA in Indianapolis, Indiana. He carries a deep passion for teaching the Word of God with clarity and for raising believers who are grounded in prayer and confident in their identity in Christ.\n\nHis ministry is marked by a pastoral heart — patient with people, unwavering on the Word, and committed to seeing every member discover and fulfil their God-given destiny.", "The first paragraph also appears on the home page."),
        ],
      },
      {
        title: "Evangelist",
        fields: [
          f("leader.2.name", "Name", "text", "Evang. Josephine Akuma"),
          f("leader.2.role", "Role", "text", "Lead Pastor"),
          f("leader.2.photo", "Photo", "image", evangPhoto),
          f("leader.2.bio", "Biography", "paragraphs", "Evang. Josephine Akuma serves alongside her husband as Lead Pastor, with a special grace for women, families and the next generation. She leads with warmth, wisdom and a genuine love for people.\n\nThrough counselling, mentoring and the ministry of intercession, she nurtures a culture of care in the house — helping wives, mothers and young women stand strong in faith and purpose.", "The first paragraph also appears on the home page."),
        ],
      },
    ],
  },
  {
    id: "about",
    label: "About",
    path: "/about",
    groups: [
      {
        title: "Page banner",
        fields: [
          f("about.hero.eyebrow", "Small label", "text", "About us"),
          f("about.hero.title", "Tagline", "text", "Awakening the divine essence in you, fulfilling purpose."),
          f("about.hero.verse", "Scripture", "textarea", "“For with thee is the fountain of life: In thy light shall we see light.”"),
          f("about.hero.verseRef", "Scripture reference", "text", "Psalm 36:9 (KJV)"),
        ],
      },
      {
        title: "Vision & mission",
        fields: [
          f("about.vision.title", "Vision heading", "text", "Vision"),
          f("about.vision.body", "Vision", "textarea", "Our vision is to help men and women discover their purpose and inheritance in Christ and walk in them."),
          f("about.vision.refs", "Vision scriptures", "text", "Ephesians 2:10, Ephesians 1:11, and Colossians 1:12, KJV"),
          f("about.mission.title", "Mission heading", "text", "Mission"),
          f("about.mission.body", "Mission", "textarea", "Our mission is to proclaim the truth of the gospel of Christ and reveal the glory of God to all nations, awakening the destinies of men and women so they may fulfill God’s divine purpose."),
          f("about.mission.refs", "Mission scriptures", "text", "Colossians 1:28–29 [TPT], Romans 8:28 [KJV], and Ephesians 5:14 [KJV]"),
          f("about.vision.cta", "Invitation", "text", "Join us and be a part of this vision."),
        ],
      },
      {
        title: "What we believe — heading",
        fields: [
          f("about.beliefs.title", "Heading", "text", "What we believe"),
          f("about.beliefs.intro", "Introduction", "textarea", "The truths that anchor this house, with the scriptures they stand on. Tap any statement to read it in full."),
        ],
      },
      {
        title: "What we believe — statements",
        fields: [
          f("about.belief.1.title", "Belief 1", "text", "The Word of God"),
          f("about.belief.1.body", "Belief 1 text", "paragraphs", "The Bible is the inspired Word of God, a revelation from God to mankind, the infallible rule of faith and conduct, and is superior to conscience and reason, but not contrary to reason (2 Timothy 3:15–16; 1 Peter 2:2)."),
          f("about.belief.2.title", "Belief 2", "text", "God Revealed Himself"),
          f("about.belief.2.body", "Belief 2 text", "paragraphs", "The one true God has revealed Himself as the eternally self-existent, self-revealed \"I AM\" and has further revealed Himself as embodying the principles of relationship and association, i.e., Father, Son, and Holy Ghost (Deuteronomy 6:4; Mark 12:29; Isaiah 43:10, 11; Matthew 28:19)."),
          f("about.belief.3.title", "Belief 3", "text", "God Created Man"),
          f("about.belief.3.body", "Belief 3 text", "paragraphs", "Man was created good and upright, for God said, \"Let us make man in our image, after our likeness.\" But man, by voluntary transgression, fell, and his only hope of redemption is in Jesus Christ the Son of God (Genesis 1:26–31, 3:1–7, and Romans 5:12–21)."),
          f("about.belief.4.title", "Belief 4", "text", "God's Grace"),
          f("about.belief.4.body", "Belief 4 text", "paragraphs", "The grace of God, which brings salvation, has appeared to all men through the preaching of repentance toward God and faith toward the Lord Jesus Christ. Man is saved by the washing of regeneration and renewing of the Holy Ghost, and, being justified by grace through faith, he becomes an heir of God according to the hope of eternal life (Titus 2:11; Romans 10:13–15; Luke 23:47; Titus 3:5–7).\n\nThe \"inward\" evidence to the believer of his salvation is the direct witness of the Spirit (Romans 8:16). The \"outward\" evidence of his salvation to all men is a life of righteousness and true holiness."),
          f("about.belief.5.title", "Belief 5", "text", "The Ordinance of Water Baptism"),
          f("about.belief.5.body", "Belief 5 text", "paragraphs", "The ordinance of baptism as a burial with Christ should be observed as commanded in the Scriptures by all who have repented and in their hearts have truly believed in Christ as Savior and Lord. In so doing, they have the body washed in pure water as an outward symbol of cleansing, while their hearts have already been sprinkled with the blood of Christ as an inner cleansing. Thus, they declare to the world that they have died with Jesus and that they have also been raised with Him to walk in newness of life (Matthew 28:19; Acts 10:47–48; Romans 6:4; Acts 20:21; Hebrews 10:22)."),
          f("about.belief.6.title", "Belief 6", "text", "The Lord's Supper"),
          f("about.belief.6.body", "Belief 6 text", "paragraphs", "The Lord’s Supper, or Holy Communion, consists of bread and the fruit of the vine. It symbolizes our sharing in the divine nature of our Lord Jesus Christ (2 Peter 1:4) and is a memorial of His suffering and death (1 Corinthians 11:26).\n\nIt is enjoined on all believers “until He comes.”"),
          f("about.belief.7.title", "Belief 7", "text", "Baptism of the Holy Spirit"),
          f("about.belief.7.body", "Belief 7 text", "paragraphs", "All believers are entitled to the baptism of the Holy Spirit. All believers should ardently expect and earnestly seek the promise of the Father, the baptism in the Holy Ghost and fire, according to the command of our Lord Jesus Christ. This was the normal experience of all in the early Christian church. With it comes the enduement of power for life and service, the bestowment of the gifts and their uses in the work of the ministry (Luke 24:29; Acts 1:4, Acts 1:8, 1 Corinthians 12:1–31).\n\nThis wonderful experience is distinct from and subsequent to the experience of the new birth (Acts 10:44–46; 11:14–16; 15:7–9).\n\nThe baptism of the Holy Spirit is a unique work of the Holy Spirit, an evidence of which is the speaking with other tongues as the Spirit of God gives them utterance (Acts 2:4). The manifestation of speaking in other tongues, in this instance, is the same in essence as the gift of tongues (1 Corinthians 12:4–10, 28, Mark 16:17) but different in purpose and use."),
          f("about.belief.8.title", "Belief 8", "text", "A Life of Holiness"),
          f("about.belief.8.body", "Belief 8 text", "paragraphs", "The Scriptures teach a life of holiness without which no man shall see the Lord.\n\nBy the power of the Holy Ghost we are able to obey the command, \"Be ye holy, for I am holy.\" Entire sanctification is the will of God for all believers, and should be earnestly pursued by walking in obedience to God's Word (Hebrews 12:14; 1 Peter 1:15–16; 1 Thessalonians 5:23–24; 1 John 2:6)."),
          f("about.belief.9.title", "Belief 9", "text", "The Church"),
          f("about.belief.9.body", "Belief 9 text", "paragraphs", "The church is the body of Christ, the habitation of God through the Spirit with divine appointments for the fulfillment of the great commission. Each believer, born of the Spirit, is an integral part of the church of the firstborn, whose members are registered in heaven (Ephesians 1:22–23, Ephesians 2:22, Hebrews 10:25)."),
          f("about.belief.10.title", "Belief 10", "text", "The Great Commission"),
          f("about.belief.10.body", "Belief 10 text", "paragraphs", "We believe Jesus Christ is the only way of salvation. Christ has commissioned His people, the church, to go into the entire world to disciple, baptize, and teach everyone everywhere to obey His Word. We desire, by His grace, to play our part in reaching the world with the Gospel of Jesus Christ (Matthew 28:19, Mark 13:10, 1 Corinthians 9:16)."),
          f("about.belief.11.title", "Belief 11", "text", "Deliverance"),
          f("about.belief.11.body", "Belief 11 text", "paragraphs", "Colossians 1:13 (KJV) — “who hath delivered us from the power of darkness, and hath translated us into the kingdom of his dear Son:”\n\nMany believers are still tormented by the devil today. Colossians 1:13 is true, but the devil still afflicts many (Luke 13:16). We believe in exercising the authority that is in the name of Jesus.\n\n1. Deliverance from satanic affliction and bondage. This involves casting out devils, deliverance from sickness, torments and every work of the devil against you (Acts 10:38, Luke 13:16, Luke 10:9).\n\n2. Deliverance into your inheritance in Christ through the teaching of the truth of the word of God and its application (Proverbs 11:9, Hosea 4:6)."),
          f("about.belief.12.title", "Belief 12", "text", "The Resurrection"),
          f("about.belief.12.body", "Belief 12 text", "paragraphs", "This is also known as the rapture. The resurrection of those who have fallen asleep in Christ and their translation, together with those who are alive and remain unto the coming of the Lord, is the imminent and blessed hope of the church (1 Thessalonians 4:16–17; Titus 2:13; 1 Corinthians 15:51–52; Romans 8:23).\n\nThe revelation of the Lord Jesus Christ from heaven, the salvation of the nation of Israel, and the Millennial reign of Christ on earth are the scriptural promise and the world's hope (2 Thessalonians 1:7; Revelation 19:11–14; Romans 11:26–27; Revelation 20:1–7)."),
        ],
      },
      heading("about.leaders", "Leadership heading", "Leadership", "Meet our lead pastors", "Fountain of Life Church USA is led by Apostle Chuks Akuma and his wife, Evang. Josephine Akuma."),
      {
        title: "She Awakes & Awake Daily Devotional",
        fields: [
          f("about.sheawakes.title", "She Awakes heading", "text", "She Awakes"),
          f("about.sheawakes.body", "She Awakes text", "paragraphs", "She Awakes Women's Ministry is a vibrant community committed to empowering women through spiritual growth, community engagement, and personal development. Our mission is to help women discover their purpose, build nurturing homes, cultivate deep connections, and actively engage in meaningful community service. We offer a range of programs, including outreach campaigns, mentorship opportunities, Bible studies, and workshops, all designed to foster spiritual and personal growth. Our goal is to create a safe environment where women can develop, uplift, and encourage one another through God’s Word, fellowship, and shared godly experiences.\n\nJoin us in celebrating the incredible strength and resilience of women as we inspire and support one another on our faith journeys and in making a positive impact in the world."),
          f("about.sheawakes.image", "She Awakes photo", "image", evangPhoto),
          f("about.awake.title", "Devotional heading", "text", "Awake Daily Devotional"),
          f("about.awake.body", "Devotional text", "textarea", "Awake Daily Devotional is a monthly publication featuring articles for each day of the month. As you read through its pages, you will experience the rich presence of God and the refreshment of His Word, helping you to develop intimacy with God and an enduring walk with Him."),
        ],
      },
      {
        title: "Church services",
        fields: [
          f("about.services.title", "Heading", "text", "Church services"),
          f("about.services.intro", "Introduction", "textarea", "Gather with us in person at 2415 Directors Row, Suite H, or join online."),
          f("about.services.weekly", "Weekly services", "lines", "Sunday service — Every Sunday, 10:00 a.m.–noon\nMidweek service — Every Wednesday, 7:00–8:30 p.m.\nEvangelism — Every Saturday", "One per line, written as Name — when."),
          f("about.services.monthly", "Monthly activities", "lines", "Communion Service — First Sunday of each month at 10:00 a.m.\nBoiling Point — An intensive 10-hour prayer service on the last Friday of each month, starting at 4:00 p.m.", "One per line, written as Name — when."),
          f("about.services.other", "Other activities", "lines", "School of Discipleship — Enrollment is ongoing! Come and be taught the foundational principles of your new life in Christ, sound doctrine, and the pathway to true discipleship.\nWater Baptism Class — Enroll now! Ready to take the next step in your faith? Join us and be baptized in water!", "One per line, written as Name — details."),
        ],
      },
      {
        title: "Get involved",
        fields: [
          f("about.volunteer.title", "Volunteers heading", "text", "Volunteers needed!"),
          f("about.volunteer.body", "Volunteers text", "textarea", "Join us in Choir, Media, ushering, the evangelism team, Children’s Church, and more. Your service to the Lord makes a difference!"),
          f("about.partner.title", "Partner heading", "text", "Not yet a partner?"),
          f("about.partner.body", "Partner text", "textarea", "We’d love to have you join this powerful Kingdom assignment! Reach out to the number below to get started."),
          f("about.questions.body", "Questions text", "textarea", "For more information or questions, speak with one of our officials after service or contact us using the details below."),
        ],
      },
    ],
  },
  {
    id: "ministries",
    label: "Ministries",
    path: "/ministries",
    groups: [
      hero("ministries", "Ministries", "Find your place in the family", "Serve with a ministry unit, grow with a cell. There is room for your gifts here."),
      {
        title: "Ministry units form",
        fields: [
          f("ministries.units.title", "Heading", "text", "Request to join a ministry unit"),
          f("ministries.units.intro", "Introduction", "textarea", "Pick the unit you'd love to serve in. A unit leader will reach out to talk through next steps with you."),
        ],
      },
      {
        title: "Cells form",
        fields: [
          f("ministries.cells.title", "Heading", "text", "Join a cell today"),
          f("ministries.cells.intro", "Introduction", "textarea", "Cells are small groups that meet through the week to pray, study the Word and do life together."),
          f("ministries.cell.she_awake.body", "She Awakes (Women) description", "textarea", "Women growing together in the Word, prayer and sisterhood."),
          f("ministries.cell.men.body", "Men's Cell description", "textarea", "Men building strong faith, strong homes and accountability."),
          f("ministries.cell.youth_teens.body", "Youth & Teens description", "textarea", "Young people discovering purpose and friendship in Christ."),
          f("ministries.cell.other.body", "Another cell description", "textarea", "Looking for something else, or a cell near you? Let us know."),
        ],
      },
    ],
  },
  {
    id: "livestream",
    label: "Livestream",
    path: "/livestream",
    groups: [
      hero("livestream", "Livestream", "Worship with us from anywhere", "Our services stream every Sunday at 10:00 AM and Wednesday at 7:00 PM (ET)."),
      { title: "Player", fields: [f("livestream.offline.image", "Photo shown while offline", "image", UNSPLASH("photo-1438232992991-995b7058bbb3", 1600))] },
    ],
  },
  {
    id: "give",
    label: "Give",
    path: "/give",
    groups: [
      hero("give", "Give", "Partner with the mission", "Every offering helps us reach our city, care for families and take the gospel further."),
      {
        title: "Other ways to give",
        fields: [
          f("give.zelle", "Zelle email", "text", "flcusa.info@gmail.com"),
          f("give.zelle.note", "Zelle note", "text", "Send from your bank app to this email."),
          f("give.cashapp", "Cash App cashtag", "text", "$FLCUSA"),
          f("give.cashapp.note", "Cash App note", "text", "Search the cashtag in Cash App."),
          f("give.paypal", "PayPal email", "text", "flcusa.info@gmail.com"),
          f("give.paypal.note", "PayPal note", "text", "Send as Friends & Family where possible."),
          f("give.cheque", "Cheques payable to", "text", "Fountain of Life Church USA Inc."),
          f("give.cheque.note", "Cheque note", "text", "Make cheques payable to this name. Drop in the offering box or mail to the church."),
        ],
      },
      heading("give.details", "Giving details heading", "Giving details", "Ways your offering serves", "Choose any of these in the form — every offering goes directly into the work of the ministry."),
      {
        title: "Giving details — cards",
        fields: [
          f("give.option.1.title", "Card 1", "text", "Tithes"),
          f("give.option.1.body", "Card 1 text", "textarea", "Honour God with the first tenth of your increase."),
          f("give.option.2.title", "Card 2", "text", "Offerings"),
          f("give.option.2.body", "Card 2 text", "textarea", "Freewill offerings that keep the work of the house going."),
          f("give.option.3.title", "Card 3", "text", "Partnership"),
          f("give.option.3.body", "Card 3 text", "textarea", "Partner with specific church projects and programs."),
          f("give.option.4.title", "Card 4", "text", "Online Offerings"),
          f("give.option.4.body", "Card 4 text", "textarea", "Give easily through our secure online platform."),
          f("give.note", "Note under the cards", "textarea", "Card payments go through our secure card processor — choose any category in the form to give with a credit or debit card. For more information, email info@flcusa.org. God bless you!"),
        ],
      },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    groups: [
      hero("contact", "Contact", "We would love to hear from you", "Send a message, request prayer, or plan your first visit with us in Indianapolis."),
      {
        title: "Page text",
        fields: [
          f("contact.form.title", "Form heading", "text", "Send a message"),
          f("contact.form.note", "Note under the form", "text", "We usually respond within two business days."),
          f("contact.visit.title", "Visit box heading", "text", "Visit us"),
        ],
      },
    ],
  },
  {
    id: "prayer",
    label: "Prayer request",
    path: "/prayer-request",
    groups: [
      hero("prayer", "Prayer", "Let us pray with you", "Share what you are believing God for. Our intercessory team prays over every request received."),
      {
        title: "Side panels",
        fields: [
          f("prayer.care.title", "Care box heading", "text", "You are not alone"),
          f("prayer.care.body", "Care box text (the phone number is added after it)", "textarea", "Every request is treated with care and prayed over by our intercessors. If your need is urgent, please call"),
          f("prayer.meetings.title", "Prayer meetings heading", "text", "Prayer meetings"),
          f("prayer.meetings.list", "Prayer meetings (one per line)", "lines", "Tuesday Prayer Line — 6:00 AM (ET)\nWednesday Midweek Service — 7:00 PM (ET)\nNight of Intercession — last Friday, 10:00 PM (ET)"),
        ],
      },
    ],
  },
  {
    id: "salvation",
    label: "Salvation",
    path: "/salvation",
    groups: [
      hero("salvation", "Salvation", "The most important decision you will ever make", "Jesus loves you and gave His life for you. Today you can receive Him and begin a brand new life."),
      {
        title: "The prayer",
        fields: [
          f("salvation.prayer.title", "Heading", "text", "Prayer of salvation"),
          f("salvation.prayer.text", "Prayer", "paragraphs", "O Lord God, I believe with all my heart in Jesus Christ, the Son of the living God. I believe He died for me, You raised Him from the dead, and He is alive today. I confess with my mouth that Jesus Christ is LORD. From this moment, I accept JESUS CHRIST into my heart as my personal LORD and SAVIOR. I declare that I am saved. LORD, take full control of my life, fill me with the Holy Spirit, and help me to serve You, live for You, and glorify You now and forever. Amen!", "From the Prayer of Salvation page of the Awake Daily Devotional."),
          f("salvation.after", "What happens next", "paragraphs", "If you prayed that prayer sincerely, the Bible says you are now a child of God (John 1:12) and a new creation in Christ (2 Corinthians 5:17). Heaven is celebrating over you today.\n\nYour next steps: begin reading the Bible daily, talk to God in prayer, and join a Bible-believing church family. We would love to be that family for you."),
        ],
      },
      {
        title: "Form",
        fields: [
          f("salvation.form.title", "Form heading", "text", "Did you pray this prayer today?"),
          f("salvation.form.intro", "Form introduction", "textarea", "If you said this prayer of salvation, fill in this form so we can celebrate with you, send you resources and walk with you from here."),
        ],
      },
    ],
  },
  {
    id: "pages",
    label: "Other pages",
    groups: [
      hero("programs", "Programs", "What's coming up", "Join us in person or online. Click any program for full details and to indicate your interest.", "Programs banner"),
      hero("teachings", "Teachings", "Grow deeper in the Word", "Each collection gathers messages, audio and written teaching around one theme.", "Teachings banner"),
      hero("books", "Book store", "Resources for the journey", "Buy any title from the church bookstore, with pickup at church or shipping to you, or order it on Amazon.", "Book store banner"),
      hero("blog", "Blog", "Words for the journey", "Encouragement, teaching and news from the house.", "Blog banner"),
      heading("devotional.daily", "Devotional — daily archive", "Daily archive", "Every devotional, day by day", "Choose a year and month, then tap any day to read that devotional."),
      heading("devotional.monthly", "Devotional — monthly PDFs", "Monthly archives", "Download the devotional PDFs", "Choose a year to see every month's devotional available for download."),
      hero("membership", "Membership", "Become a part of our family", "We are glad you are here. Fill in the form below and a member of our team will be in touch.", "Membership banner"),
      hero("checkin", "Service Check-In", "Check In", "Let us know you've arrived for service today.", "Check-in banner"),
    ],
  },
  {
    id: "cta",
    label: "Call-to-action bands",
    groups: (
      [
        ["salvation", "Salvation", "Prayer of salvation", "Give your life to Christ today", "Say a simple prayer of salvation and begin a brand-new life with Jesus. We will walk with you from here.", "Say the prayer"],
        ["prayer", "Prayer request", "Prayer request", "Let us stand with you in prayer", "Share what you are believing God for. Our intercessory team prays over every single request received.", "Submit a request"],
        ["give", "Give", "Partner with us", "Give toward the work of the ministry", "Your giving fuels outreach, missions and every soul reached through this house.", "Give now"],
        ["visit", "Plan a visit", "Plan a visit", "There is a place for you this Sunday", "Tell us when you are coming and we will be ready to welcome you personally.", "Plan your visit"],
      ] as const
    ).map(([id, title, eyebrow, heading, body, action]) => ({
      title,
      fields: [
        f(`cta.${id}.eyebrow`, "Small label", "text", eyebrow),
        f(`cta.${id}.title`, "Heading", "text", heading),
        f(`cta.${id}.body`, "Text", "textarea", body),
        f(`cta.${id}.action`, "Button", "text", action),
      ],
    })),
  },
];

export const CONTENT_FIELDS: Record<string, ContentField> = Object.fromEntries(
  CONTENT_PAGES.flatMap((p) => p.groups.flatMap((g) => g.fields.map((fl) => [fl.key, fl]))),
);

/* ------------------------------- Runtime -------------------------------- */

export type ContentOverrides = Record<string, string>;

/** Reads every saved override. Never throws — the site falls back to defaults. */
export async function fetchSiteContent(): Promise<ContentOverrides> {
  if (!isSupabaseConfigured) return {};
  try {
    const { data, error } = await supabase.from("site_content").select("key, value");
    if (error || !data) return {};
    return Object.fromEntries(data.map((r) => [r.key as string, r.value as string]));
  } catch {
    return {};
  }
}

const ContentContext = createContext<ContentOverrides>({});

export function ContentProvider({ overrides, children }: { overrides: ContentOverrides; children: ReactNode }) {
  return <ContentContext.Provider value={overrides}>{children}</ContentContext.Provider>;
}

/** `const t = useContent(); t("home.hero.title")` — the saved value, or the default. */
export function useContent() {
  const overrides = useContext(ContentContext);
  return useCallback(
    (key: string) => {
      const saved = overrides[key];
      if (saved !== undefined && saved.trim() !== "") return saved;
      return CONTENT_FIELDS[key]?.default ?? "";
    },
    [overrides],
  );
}

/** Splits a paragraphs field on blank lines. */
export function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Splits a lines field into its non-empty lines. */
export function lines(text: string) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

/** Renders *word* as a gold accent, the rest as plain text. */
export function Accented({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
          <span key={i} className="text-accent">
            {part.slice(1, -1)}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
