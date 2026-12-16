import type { DbClient } from "./index";
import { hashPassword } from "@/lib/security";
import fs from "node:fs";
import path from "node:path";

export async function seedDatabase(db: DbClient) {
  // Ensure sample private verification document exists for seeded pending verification
  const privateVerDir = path.join(process.cwd(), "storage", "private", "verifications");
  const privateRecDir = path.join(process.cwd(), "storage", "private", "receipts");
  fs.mkdirSync(privateVerDir, { recursive: true });
  fs.mkdirSync(privateRecDir, { recursive: true });

  const sampleImgSrc = path.join(process.cwd(), "public", "images", "profiles", "male-1.jpg");
  const sampleDocDest = path.join(privateVerDir, "sample-citizenship.jpg");
  const sampleReceiptDest = path.join(privateRecDir, "sample-bank-slip.jpg");
  if (fs.existsSync(sampleImgSrc)) {
    if (!fs.existsSync(sampleDocDest)) fs.copyFileSync(sampleImgSrc, sampleDocDest);
    if (!fs.existsSync(sampleReceiptDest)) fs.copyFileSync(sampleImgSrc, sampleReceiptDest);
  }

  // 1. Membership Plans (NPR)
  const plans = [
    {
      id: "plan_free",
      code: "FREE",
      name_en: "Free Parichaya",
      name_ne: "निःशुल्क परिचय",
      description_en: "Essential profile creation and introductory discovery for individuals and families.",
      description_ne: "व्यक्ति तथा परिवारका लागि आधारभूत प्रोफाइल र प्रारम्भिक खोज सुविधा।",
      price_npr: 0,
      duration_days: 365,
      monthly_interest_limit: 5,
      daily_discovery_limit: 15,
      can_message_freely: false,
      can_view_contacts: false,
      priority_listing: false,
      features: JSON.stringify([
        "Verified profile creation (Self or Family)",
        "Up to 15 profile discoveries per day",
        "5 interest requests per month",
        "Basic province & community filters",
      ]),
    },
    {
      id: "plan_premium",
      code: "PREMIUM",
      name_en: "Premium Shubha",
      name_ne: "प्रिमियम शुभ",
      description_en: "Expanded matchmaking, direct messaging with accepted matches, and full filter access.",
      description_ne: "विस्तृत जोडी खोज, स्वीकृत जोडीसँग सन्देश र सबै फिल्टर सुविधा।",
      price_npr: 2499,
      duration_days: 90,
      monthly_interest_limit: 40,
      daily_discovery_limit: 100,
      can_message_freely: true,
      can_view_contacts: true,
      priority_listing: false,
      features: JSON.stringify([
        "Up to 100 profile discoveries daily",
        "40 interest requests per month",
        "Private messaging with accepted matches",
        "See who viewed your profile",
        "Request verified contact details",
      ]),
    },
    {
      id: "plan_elite",
      code: "ELITE",
      name_en: "Elite Swayamvar",
      name_ne: "एलिट स्वयम्बर",
      description_en: "Priority visibility, unlimited interests, and dedicated family matchmaking assistance.",
      description_ne: "प्राथमिकता दृश्यता, असीमित प्रस्ताव र विशेष पारिवारिक सहयोग।",
      price_npr: 5999,
      duration_days: 180,
      monthly_interest_limit: 500,
      daily_discovery_limit: 500,
      can_message_freely: true,
      can_view_contacts: true,
      priority_listing: true,
      features: JSON.stringify([
        "Unlimited discovery & priority placement",
        "Up to 500 interest requests per month",
        "Priority ID verification review",
        "Highlighted Elite badge on search results",
        "Dedicated family concierge support",
      ]),
    },
  ];

  for (const p of plans) {
    await db.query(
      `INSERT INTO membership_plans (id, code, name_en, name_ne, description_en, description_ne, price_npr, duration_days, monthly_interest_limit, daily_discovery_limit, can_message_freely, can_view_contacts, priority_listing, features_json, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,TRUE)
       ON CONFLICT (id) DO NOTHING`,
      [
        p.id,
        p.code,
        p.name_en,
        p.name_ne,
        p.description_en,
        p.description_ne,
        p.price_npr,
        p.duration_days,
        p.monthly_interest_limit,
        p.daily_discovery_limit,
        p.can_message_freely,
        p.can_view_contacts,
        p.priority_listing,
        p.features,
      ]
    );
  }

  // 2. Admin Accounts
  const admins = [
    {
      id: "usr_super_admin",
      email: "admin@sajilomilan.com.np",
      phone: "9801000001",
      pass: "Admin@1234",
      role: "super_admin",
      dept: "Executive & Security",
    },
    {
      id: "usr_moderator",
      email: "moderator@sajilomilan.com.np",
      phone: "9801000002",
      pass: "Mod@1234",
      role: "moderator",
      dept: "Verification & Trust",
    },
    {
      id: "usr_support",
      email: "support@sajilomilan.com.np",
      phone: "9801000003",
      pass: "Support@1234",
      role: "support",
      dept: "Member Care",
    },
  ];

  for (const a of admins) {
    await db.query(
      `INSERT INTO users (id, email, phone, password_hash, role, account_status, email_verified, phone_verified)
       VALUES ($1,$2,$3,$4,$5,'active',TRUE,TRUE)
       ON CONFLICT (id) DO NOTHING`,
      [a.id, a.email, a.phone, hashPassword(a.pass), a.role]
    );
    await db.query(
      `INSERT INTO admin_users (id, user_id, admin_role, department, is_active)
       VALUES ($1,$2,$3,$4,TRUE)
       ON CONFLICT (user_id) DO NOTHING`,
      [`adm_${a.role}`, a.id, a.role, a.dept]
    );
  }

  // 3. Realistic Demo Members
  const memberPassHash = hashPassword("Member@1234");
  const demoMembers = [
    {
      userId: "usr_m1",
      profileId: "prof_m1",
      code: "SM-1024",
      email: "aashika@example.com",
      phone: "9841223344",
      createdFor: "self",
      fullName: "Aashika Adhikari",
      gender: "female",
      dob: "1999-04-14",
      maritalStatus: "never_married",
      heightCm: 163,
      religion: "Hindu",
      community: "Brahmin (Bahun)",
      motherTongue: "Nepali",
      province: "Bagmati",
      district: "Kathmandu",
      city: "Baluwatar",
      bio: "Architect raised in Kathmandu with deep appreciation for Newari and Pahadi heritage, quiet Sunday mornings, and family values.",
      hobbies: "Heritage sketching, classical sitar, trekking, cooking",
      diet: "vegetarian",
      verificationStatus: "verified",
      isFeatured: true,
      photoUrl: "/images/profiles/female-1.jpg",
      planId: "plan_premium",
      degree: "Master's Degree",
      field: "Urban Architecture",
      institution: "Tribhuvan University (IOE Pulchowk)",
      sector: "private",
      profession: "Civil Engineer / Architect",
      company: "Himalayan Urban Studio",
      income: "NPR 12 - 20 Lakhs / yr",
      fatherOcc: "Retired Civil Engineer",
      motherOcc: "School Principal",
      familyType: "nuclear",
      familyValues: "moderate",
      prefMinAge: 26,
      prefMaxAge: 33,
      prefProvince: "Bagmati",
    },
    {
      userId: "usr_m2",
      profileId: "prof_m2",
      code: "SM-1025",
      email: "aarav@example.com",
      phone: "9851112233",
      createdFor: "self",
      fullName: "Aarav Shrestha",
      gender: "male",
      dob: "1997-08-22",
      maritalStatus: "never_married",
      heightCm: 177,
      religion: "Hindu",
      community: "Newar",
      motherTongue: "Nepal Bhasa (Newari)",
      province: "Bagmati",
      district: "Lalitpur",
      city: "Patan",
      bio: "Software engineering lead in Kathmandu working with international fintech teams. Family-oriented, calm, and looking for a thoughtful life partner.",
      hobbies: "Mountain cycling, photography, Nepali literature, family gatherings",
      diet: "non_vegetarian",
      verificationStatus: "verified",
      isFeatured: true,
      photoUrl: "/images/profiles/male-1.jpg",
      planId: "plan_elite",
      degree: "BE / B.Tech / Engineering",
      field: "Computer Engineering",
      institution: "Kathmandu University",
      sector: "private",
      profession: "Software Engineer / IT",
      company: "Kathmandu Tech Labs",
      income: "NPR 20 - 35 Lakhs / yr",
      fatherOcc: "Handicraft Exporter",
      motherOcc: "Homemaker",
      familyType: "joint",
      familyValues: "traditional",
      prefMinAge: 23,
      prefMaxAge: 29,
      prefProvince: "Bagmati",
    },
    {
      userId: "usr_m3",
      profileId: "prof_m3",
      code: "SM-1026",
      email: "pratiksha@example.com",
      phone: "9846011223",
      createdFor: "daughter",
      fullName: "Pratiksha Gurung",
      gender: "female",
      dob: "2000-01-19",
      maritalStatus: "never_married",
      heightCm: 160,
      religion: "Buddhist",
      community: "Gurung",
      motherTongue: "Gurung",
      province: "Gandaki",
      district: "Kaski",
      city: "Pokhara",
      bio: "Registered medical officer raised in Pokhara. Values honesty, warmth, cultural roots, and mutual support in career and family.",
      hobbies: "Baking, community health volunteering, hiking around Annapurna",
      diet: "non_vegetarian",
      verificationStatus: "verified",
      isFeatured: true,
      photoUrl: "/images/profiles/female-2.jpg",
      planId: "plan_premium",
      degree: "MD / MBBS / Medical",
      field: "Medicine (MBBS)",
      institution: "Manipal College of Medical Sciences",
      sector: "private",
      profession: "Doctor / Medical Professional",
      company: "Gandaki Medical Hospital",
      income: "NPR 12 - 20 Lakhs / yr",
      fatherOcc: "Former British Gurkha Officer",
      motherOcc: "Boutique Owner",
      familyType: "nuclear",
      familyValues: "moderate",
      prefMinAge: 25,
      prefMaxAge: 32,
      prefProvince: "any",
    },
    {
      userId: "usr_m4",
      profileId: "prof_m4",
      code: "SM-1027",
      email: "rohan@example.com",
      phone: "9842099887",
      createdFor: "son",
      fullName: "Dr. Rohan Karki",
      gender: "male",
      dob: "1995-11-05",
      maritalStatus: "never_married",
      heightCm: 175,
      religion: "Hindu",
      community: "Chhetri",
      motherTongue: "Nepali",
      province: "Koshi",
      district: "Morang",
      city: "Biratnagar",
      bio: "Orthopedic resident raised in Biratnagar. Close-knit family valuing education, humility, and respectful companionship.",
      hobbies: "Classical music, chess, badminton, travel",
      diet: "non_vegetarian",
      verificationStatus: "verified",
      isFeatured: true,
      photoUrl: "/images/profiles/male-2.svg",
      planId: "plan_free",
      degree: "MD / MBBS / Medical",
      field: "Orthopedics",
      institution: "BPKIHS Dharan",
      sector: "government",
      profession: "Doctor / Medical Professional",
      company: "Koshi Zonal Hospital",
      income: "NPR 12 - 20 Lakhs / yr",
      fatherOcc: "Senior Bank Manager",
      motherOcc: "College Lecturer",
      familyType: "joint",
      familyValues: "moderate",
      prefMinAge: 24,
      prefMaxAge: 30,
      prefProvince: "any",
    },
    {
      userId: "usr_m5",
      profileId: "prof_m5",
      code: "SM-1028",
      email: "srijana@example.com",
      phone: "9818004455",
      createdFor: "self",
      fullName: "Srijana Tuladhar",
      gender: "female",
      dob: "1998-06-30",
      maritalStatus: "never_married",
      heightCm: 158,
      religion: "Buddhist",
      community: "Newar",
      motherTongue: "Nepal Bhasa (Newari)",
      province: "Bagmati",
      district: "Kathmandu",
      city: "Lazimpat",
      bio: "Chartered Accountant working in corporate advisory. Believes marriage thrives on kindness, transparency, and shared festive traditions.",
      hobbies: "Pottery, finance mentoring, traditional Newari cuisine",
      diet: "vegetarian",
      verificationStatus: "pending",
      isFeatured: false,
      photoUrl: "/images/profiles/female-3.svg",
      planId: "plan_free",
      degree: "CA / ACCA / Finance",
      field: "Chartered Accountancy",
      institution: "ICAN Nepal",
      sector: "private",
      profession: "Chartered Accountant / Banker",
      company: "Everest Advisory Group",
      income: "NPR 12 - 20 Lakhs / yr",
      fatherOcc: "Jewellery Business",
      motherOcc: "Homemaker",
      familyType: "joint",
      familyValues: "traditional",
      prefMinAge: 26,
      prefMaxAge: 33,
      prefProvince: "Bagmati",
    },
    {
      userId: "usr_m6",
      profileId: "prof_m6",
      code: "SM-1029",
      email: "siddhartha@example.com",
      phone: "9855033221",
      createdFor: "self",
      fullName: "Siddhartha Poudel",
      gender: "male",
      dob: "1996-03-11",
      maritalStatus: "never_married",
      heightCm: 179,
      religion: "Hindu",
      community: "Brahmin (Bahun)",
      motherTongue: "Nepali",
      province: "Bagmati",
      district: "Chitwan",
      city: "Bharatpur",
      bio: "Civil engineer managing hydropower infrastructure projects. Seeking an educated, warm partner who values family harmony.",
      hobbies: "Reading history, cricket, gardening, spiritual retreats",
      diet: "vegetarian",
      verificationStatus: "verified",
      isFeatured: false,
      photoUrl: "/images/profiles/male-3.svg",
      planId: "plan_premium",
      degree: "Master's Degree",
      field: "Hydropower Engineering",
      institution: "Pulchowk Campus",
      sector: "private",
      profession: "Civil Engineer / Architect",
      company: "Trishuli Hydro Consortium",
      income: "NPR 20 - 35 Lakhs / yr",
      fatherOcc: "Agriculture & Teaching",
      motherOcc: "Homemaker",
      familyType: "nuclear",
      familyValues: "traditional",
      prefMinAge: 24,
      prefMaxAge: 29,
      prefProvince: "any",
    },
    {
      userId: "usr_m7",
      profileId: "prof_m7",
      code: "SM-1030",
      email: "manisha@example.com",
      phone: "9847055667",
      createdFor: "sister",
      fullName: "Manisha Thapa",
      gender: "female",
      dob: "1997-09-25",
      maritalStatus: "never_married",
      heightCm: 162,
      religion: "Hindu",
      community: "Magar",
      motherTongue: "Nepali",
      province: "Lumbini",
      district: "Rupandehi",
      city: "Butwal",
      bio: "Development sector program officer working on rural education in Lumbini. Warm, articulate, and family-oriented.",
      hobbies: "Travel writing, volunteering, yoga",
      diet: "non_vegetarian",
      verificationStatus: "pending",
      isFeatured: false,
      photoUrl: "/images/profiles/female-4.svg",
      planId: "plan_free",
      degree: "MBA / Management",
      field: "Development Management",
      institution: "Kathmandu University School of Management",
      sector: "ngo_ingo",
      profession: "NGO / INGO Specialist",
      company: "Nepal Education Initiative",
      income: "NPR 12 - 20 Lakhs / yr",
      fatherOcc: "Retired Army Captain",
      motherOcc: "Homemaker",
      familyType: "nuclear",
      familyValues: "moderate",
      prefMinAge: 27,
      prefMaxAge: 34,
      prefProvince: "any",
    },
    {
      userId: "usr_m8",
      profileId: "prof_m8",
      code: "SM-1031",
      email: "bibek@example.com",
      phone: "9804455661",
      createdFor: "self",
      fullName: "Bibek Jha",
      gender: "male",
      dob: "1996-12-03",
      maritalStatus: "never_married",
      heightCm: 174,
      religion: "Hindu",
      community: "Madhesi",
      motherTongue: "Maithili",
      province: "Madhesh",
      district: "Dhanusha",
      city: "Janakpur",
      bio: "Commercial banker based in Kathmandu with roots in Janakpur. Values cultural respect, humor, and balanced modern living.",
      hobbies: "Mithila art appreciation, acoustic guitar, culinary exploration",
      diet: "vegetarian",
      verificationStatus: "verified",
      isFeatured: false,
      photoUrl: "/images/profiles/male-4.svg",
      planId: "plan_free",
      degree: "MBA / Management",
      field: "Banking & Finance",
      institution: "Tribhuvan University",
      sector: "private",
      profession: "Chartered Accountant / Banker",
      company: "Nabil Heritage Bank",
      income: "NPR 12 - 20 Lakhs / yr",
      fatherOcc: "Advocate",
      motherOcc: "Homemaker",
      familyType: "joint",
      familyValues: "traditional",
      prefMinAge: 23,
      prefMaxAge: 29,
      prefProvince: "any",
    },
  ];

  for (const m of demoMembers) {
    await db.query(
      `INSERT INTO users (id, email, phone, password_hash, role, account_status, email_verified, phone_verified)
       VALUES ($1,$2,$3,$4,'member','active',TRUE,TRUE)
       ON CONFLICT (id) DO NOTHING`,
      [m.userId, m.email, m.phone, memberPassHash]
    );

    await db.query(
      `INSERT INTO member_profiles (
        id, user_id, profile_code, created_for, full_name, gender, date_of_birth,
        marital_status, height_cm, religion, community, mother_tongue, province, district, city,
        bio, hobbies, diet, verification_status, is_featured, registration_step, is_draft, profile_completion, views_count
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,6,FALSE,95,24)
       ON CONFLICT (id) DO NOTHING`,
      [
        m.profileId,
        m.userId,
        m.code,
        m.createdFor,
        m.fullName,
        m.gender,
        m.dob,
        m.maritalStatus,
        m.heightCm,
        m.religion,
        m.community,
        m.motherTongue,
        m.province,
        m.district,
        m.city,
        m.bio,
        m.hobbies,
        m.diet,
        m.verificationStatus,
        m.isFeatured,
      ]
    );

    await db.query(
      `INSERT INTO family_details (id, profile_id, family_type, family_values, father_occupation, mother_occupation, native_place)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (profile_id) DO NOTHING`,
      [`fam_${m.profileId}`, m.profileId, m.familyType, m.familyValues, m.fatherOcc, m.motherOcc, m.city]
    );

    await db.query(
      `INSERT INTO education_details (id, profile_id, highest_degree, field_of_study, institution, graduation_year)
       VALUES ($1,$2,$3,$4,$5,2020)
       ON CONFLICT (profile_id) DO NOTHING`,
      [`edu_${m.profileId}`, m.profileId, m.degree, m.field, m.institution]
    );

    await db.query(
      `INSERT INTO career_details (id, profile_id, employment_sector, profession, company_name, work_location, annual_income_npr)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (profile_id) DO NOTHING`,
      [`car_${m.profileId}`, m.profileId, m.sector, m.profession, m.company, m.city, m.income]
    );

    await db.query(
      `INSERT INTO partner_preferences (id, profile_id, min_age, max_age, min_height_cm, max_height_cm, preferred_province)
       VALUES ($1,$2,$3,$4,155,188,$5)
       ON CONFLICT (profile_id) DO NOTHING`,
      [`pref_${m.profileId}`, m.profileId, m.prefMinAge, m.prefMaxAge, m.prefProvince]
    );

    await db.query(
      `INSERT INTO profile_photos (id, profile_id, photo_url, is_primary, display_order, moderation_status)
       VALUES ($1,$2,$3,TRUE,1,'approved')
       ON CONFLICT (id) DO NOTHING`,
      [`pho_${m.profileId}`, m.profileId, m.photoUrl]
    );

    await db.query(
      `INSERT INTO subscriptions (id, user_id, plan_id, status, starts_at, expires_at)
       VALUES ($1,$2,$3,'active',NOW(), NOW() + INTERVAL '180 days')
       ON CONFLICT (id) DO NOTHING`,
      [`sub_${m.userId}`, m.userId, m.planId]
    );
  }

  // 4. Sample Verification Requests (for Admin Verification Portal)
  await db.query(
    `INSERT INTO profile_verifications (id, profile_id, document_type, document_number_masked, document_storage_path, status)
     VALUES
     ('ver_1', 'prof_m5', 'citizenship', '27-01-75-***42', 'verifications/sample-citizenship.jpg', 'pending'),
     ('ver_2', 'prof_m7', 'passport', 'PA***8912', 'verifications/sample-citizenship.jpg', 'pending'),
     ('ver_3', 'prof_m1', 'citizenship', '27-01-74-***19', 'verifications/sample-citizenship.jpg', 'approved')
     ON CONFLICT (id) DO NOTHING`
  );

  // 5. Sample Interests, Shortlists, Views, Conversation, Messages, Notifications
  await db.query(
    `INSERT INTO interests (id, sender_profile_id, receiver_profile_id, status, message, responded_at)
     VALUES
     ('int_1', 'prof_m2', 'prof_m1', 'accepted', 'Namaste Aashika ji, our families share similar cultural values and would love to connect respectfully.', NOW()),
     ('int_2', 'prof_m4', 'prof_m3', 'pending', 'Namaste Pratiksha ji, we appreciated your profile and medical journey in Pokhara.', NULL),
     ('int_3', 'prof_m6', 'prof_m1', 'pending', 'Namaste, would love for our families to introduce themselves.', NULL)
     ON CONFLICT (id) DO NOTHING`
  );

  await db.query(
    `INSERT INTO shortlists (id, profile_id, shortlisted_profile_id, note)
     VALUES
     ('sh_1', 'prof_m1', 'prof_m2', 'Strong family background in Patan'),
     ('sh_2', 'prof_m2', 'prof_m1', 'Architect in Baluwatar, aligned values')
     ON CONFLICT (id) DO NOTHING`
  );

  await db.query(
    `INSERT INTO profile_views (id, viewer_profile_id, viewed_profile_id)
     VALUES
     ('pv_1', 'prof_m2', 'prof_m1'),
     ('pv_2', 'prof_m6', 'prof_m1'),
     ('pv_3', 'prof_m1', 'prof_m2')
     ON CONFLICT (id) DO NOTHING`
  );

  await db.query(
    `INSERT INTO conversations (id, participant_one_id, participant_two_id, last_message_at, last_message_preview)
     VALUES ('conv_1', 'prof_m1', 'prof_m2', NOW(), 'Namaste Aarav ji, thank you for your thoughtful note!')
     ON CONFLICT (id) DO NOTHING`
  );

  await db.query(
    `INSERT INTO messages (id, conversation_id, sender_profile_id, body, is_read)
     VALUES
     ('msg_1', 'conv_1', 'prof_m2', 'Namaste Aashika ji, thank you for accepting our interest. Would your family be comfortable speaking this weekend?', TRUE),
     ('msg_2', 'conv_1', 'prof_m1', 'Namaste Aarav ji, thank you for your thoughtful note! Yes, Saturday afternoon works wonderfully for our parents.', FALSE)
     ON CONFLICT (id) DO NOTHING`
  );

  await db.query(
    `INSERT INTO notifications (id, user_id, type, title, title_ne, body, body_ne, link_url)
     VALUES
     ('not_1', 'usr_m1', 'interest_received', 'New Interest Received', 'नयाँ चासो प्राप्त भयो', 'Siddhartha Poudel sent an interest request.', 'सिद्धार्थ पौडेलले विवाह प्रस्ताव पठाउनुभएको छ।', '/dashboard/interests-received'),
     ('not_2', 'usr_m1', 'new_message', 'New Message from Aarav', 'आरभबाट नयाँ सन्देश', 'You have an unread message in your inbox.', 'तपाईंको इनबक्समा नपढिएको सन्देश छ।', '/dashboard/messages'),
     ('not_3', 'usr_m2', 'interest_accepted', 'Interest Accepted', 'प्रस्ताव स्वीकृत भयो', 'Aashika Adhikari accepted your interest.', 'आशिका अधिकारीले तपाईंको प्रस्ताव स्वीकार गर्नुभयो।', '/dashboard/messages')
     ON CONFLICT (id) DO NOTHING`
  );

  // 6. Sample Payments & Moderation Report
  await db.query(
    `INSERT INTO payments (id, user_id, plan_id, subscription_id, amount_npr, gateway, transaction_uuid, gateway_ref_id, receipt_storage_path, status, paid_at)
     VALUES
     ('pay_1', 'usr_m2', 'plan_elite', 'sub_usr_m2', 5999, 'esewa', 'TXN-SEED-ELITE-01', 'ESW-998811', NULL, 'verified', NOW() - INTERVAL '12 days'),
     ('pay_2', 'usr_m1', 'plan_premium', 'sub_usr_m1', 2499, 'khalti', 'TXN-SEED-PREM-02', 'KHL-441122', NULL, 'verified', NOW() - INTERVAL '5 days'),
     ('pay_3', 'usr_m6', 'plan_premium', NULL, 2499, 'bank_transfer', 'TXN-SEED-BANK-03', 'NABIL-2026-7712', 'receipts/sample-bank-slip.jpg', 'pending_verification', NULL)
     ON CONFLICT (id) DO NOTHING`
  );

  await db.query(
    `INSERT INTO reports (id, reporter_user_id, reported_profile_id, reason, details, status)
     VALUES ('rep_1', 'usr_m1', 'prof_m8', 'Incomplete career info verification', 'Requesting verification check on employment details.', 'open')
     ON CONFLICT (id) DO NOTHING`
  );

  // 7. Success Stories
  const stories = [
    {
      id: "story_1",
      couple: "Nabin & Kritika",
      location: "Kathmandu & Lalitpur",
      date: "Mangsir 2082",
      storyEn:
        "Both families connected through Sajilo Milan after verifying education and family background. A calm tea meeting in Patan blossomed into a joyful traditional wedding blessed by both families.",
      storyNe:
        "सजिलो मिलनमार्फत दुवै परिवारको परिचय र विश्वासपछि पाटनमा भएको भेटघाट सुखद वैवाहिक बन्धनमा परिणत भयो।",
      quoteEn: "The verified profiles gave our parents immediate peace of mind.",
      quoteNe: "प्रमाणित प्रोफाइलहरूले हाम्रो आमाबुबालाई ठूलो भरोसा दियो।",
      photo: "/images/story-couple-1.jpg",
    },
    {
      id: "story_2",
      couple: "Saurav & Anjali",
      location: "Pokhara & Chitwan",
      date: "Falgun 2082",
      storyEn:
        "Separated by cities but united by shared values, Saurav and Anjali met when Saurav's parents shortlisted Anjali's profile. Six months later, they tied the knot beside Phewa Lake.",
      storyNe:
        "पोखरा र चितवनका दुई परिवार सजिलो मिलनमार्फत जोडिँदै फेवातालको किनारमा सुन्दर विवाह सम्पन्न भयो।",
      quoteEn: "Respectful, dignified, and deeply rooted in Nepali family culture.",
      quoteNe: "नेपाली पारिवारिक संस्कारमा आधारित मर्यादित र सहज अनुभव।",
      photo: "/images/story-couple-2.jpg",
    },
  ];

  for (const s of stories) {
    await db.query(
      `INSERT INTO success_stories (id, couple_names, location, marriage_date, story_en, story_ne, quote_en, quote_ne, photo_url, is_featured, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE,TRUE)
       ON CONFLICT (id) DO NOTHING`,
      [s.id, s.couple, s.location, s.date, s.storyEn, s.storyNe, s.quoteEn, s.quoteNe, s.photo]
    );
  }

  // 8. FAQs
  const faqs = [
    {
      id: "faq_1",
      cat: "trust",
      qEn: "How does Sajilo Milan verify member profiles?",
      qNe: "सजिलो मिलनले प्रोफाइलहरू कसरी प्रमाणित गर्छ?",
      aEn: "Members can submit a Nepali Citizenship certificate, Passport, or National ID through our encrypted private portal. Our moderation team manually inspects and approves documents before awarding the Verified badge. Documents are never exposed publicly.",
      aNe: "सदस्यहरूले नेपाली नागरिकता, राहदानी वा राष्ट्रिय परिचयपत्र सुरक्षित निजी पोर्टलमार्फत पेश गर्न सक्छन्। हाम्रो टोलीले जाँच गरेपछि मात्र प्रमाणित ब्याज प्रदान गरिन्छ।",
      order: 1,
    },
    {
      id: "faq_2",
      cat: "family",
      qEn: "Can parents or siblings create a profile on behalf of a family member?",
      qNe: "के आमाबुबा वा दाजुभाइले परिवारको सदस्यको लागि प्रोफाइल बनाउन सक्छन्?",
      aEn: "Yes. During registration, you can indicate whether the profile is created for Self, Son, Daughter, Brother, Sister, or Relative so families know right away.",
      aNe: "हो, दर्ता गर्दा नै प्रोफाइल स्वयं, छोरा, छोरी, दाजुभाइ वा दिदीबहिनी कसका लागि बनाइएको हो भनी स्पष्ट खुलाउन सकिन्छ।",
      order: 2,
    },
    {
      id: "faq_3",
      cat: "privacy",
      qEn: "Are my phone number and photographs visible to everyone?",
      qNe: "के मेरो फोन नम्बर र फोटो सबैलाई देखिन्छ?",
      aEn: "Never without your permission. Contact details remain hidden unless you accept an interest or allow visibility, and you can restrict photographs to connected or verified members only.",
      aNe: "तपाईंको अनुमति बिना कहिल्यै देखिँदैन। सम्पर्क विवरण र फोटो दृश्यता सेटिङ तपाईंले नै नियन्त्रण गर्न सक्नुहुन्छ।",
      order: 3,
    },
    {
      id: "faq_4",
      cat: "payments",
      qEn: "Which payment methods are supported for membership upgrades?",
      qNe: "सदस्यता अपग्रेड गर्न कुन भुक्तानी माध्यमहरू उपलब्ध छन्?",
      aEn: "All membership plans are priced in NPR and support eSewa, Khalti, and verified Bank Transfer with server-side payment verification.",
      aNe: "सबै योजनाहरू नेपाली रुपैयाँ (NPR) मा छन् र eSewa, Khalti तथा बैंक ट्रान्सफरमार्फत भुक्तानी गर्न सकिन्छ।",
      order: 4,
    },
  ];

  for (const f of faqs) {
    await db.query(
      `INSERT INTO faqs (id, category, question_en, question_ne, answer_en, answer_ne, sort_order, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE)
       ON CONFLICT (id) DO NOTHING`,
      [f.id, f.cat, f.qEn, f.qNe, f.aEn, f.aNe, f.order]
    );
  }

  // 9. CMS Pages & Banners & Settings
  const cmsPages = [
    {
      slug: "about",
      titleEn: "About Sajilo Milan",
      titleNe: "सजिलो मिलनको बारेमा",
      contentEn:
        "Sajilo Milan was founded in Kathmandu with a clear purpose: to bring dignity, cultural authenticity, and verified trust to Nepali matchmaking.\n\nUnlike casual dating applications, Sajilo Milan honors the role of both individuals and families in building lifelong partnerships. Every profile goes through thoughtful quality checks, optional government ID verification, and granular privacy controls so families from Mechi to Mahakali and across the Nepali diaspora can connect with peace of mind.",
      contentNe:
        "सजिलो मिलनको स्थापना काठमाडौंमा नेपाली विवाह परम्परामा मर्यादा, सांस्कृतिक मौलिकता र प्रमाणित विश्वास ल्याउने उद्देश्यले गरिएको हो।\n\nव्यक्ति र परिवार दुवैको भूमिकालाई सम्मान गर्दै हामीले सुरक्षित गोपनीयता र परिचयपत्र प्रमाणीकरणसहितको विश्वसनीय मञ्च तयार गरेका छौँ।",
    },
    {
      slug: "privacy-policy",
      titleEn: "Privacy Policy",
      titleNe: "गोपनीयता नीति",
      contentEn:
        "1. Information Protection: Personal contact details (email, phone number) are never displayed publicly without your explicit consent or accepted interest.\n\n2. Verification Documents: Citizenship, passport, and national ID files are stored in isolated private storage accessible strictly to authorized verification moderators.\n\n3. User Controls: You may adjust photo visibility, hide your profile, block users, or permanently delete your account at any time from Dashboard Settings.",
      contentNe:
        "१. जानकारी सुरक्षा: तपाईंको फोन नम्बर र इमेल तपाईंको सहमति बिना सार्वजनिक गरिँदैन।\n\n२. प्रमाणीकरण कागजात: नागरिकता वा राहदानी निजी सुरक्षित भण्डारणमा राखिन्छ।\n\n३. प्रयोगकर्ता नियन्त्रण: तपाईंले ड्यासबोर्ड सेटिङबाट फोटो दृश्यता परिवर्तन गर्न वा खाता मेटाउन सक्नुहुन्छ।",
    },
    {
      slug: "terms",
      titleEn: "Terms and Conditions",
      titleNe: "नियम र सर्तहरू",
      contentEn:
        "1. Eligibility: Members must be of legal marriageable age under the laws of Nepal (20 years or older) and seeking genuine matrimonial alliances.\n\n2. Truthful Representation: Misrepresentation of identity, marital status, or uploading unauthorized photographs results in immediate suspension.\n\n3. Respectful Conduct: Harassment, solicitation, or fraudulent behavior is strictly prohibited and subject to moderation and permanent removal.",
      contentNe:
        "१. योग्यता: नेपालको कानुन अनुसार विवाहयोग्य उमेर (२० वर्ष वा सोभन्दा माथि) पुगेका व्यक्तिहरू मात्र दर्ता हुन पाउनेछन्।\n\n२. सत्य विवरण: गलत पहिचान वा झुटो जानकारी दिएमा खाता निलम्बन गरिनेछ।\n\n३. मर्यादित व्यवहार: अमर्यादित व्यवहार वा ठगी पूर्णतः निषेधित छ।",
    },
  ];

  for (const page of cmsPages) {
    await db.query(
      `INSERT INTO cms_pages (slug, title_en, title_ne, content_en, content_ne)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (slug) DO NOTHING`,
      [page.slug, page.titleEn, page.titleNe, page.contentEn, page.contentNe]
    );
  }

  await db.query(
    `INSERT INTO homepage_banners (id, title_en, title_ne, subtitle_en, subtitle_ne, cta_text_en, cta_text_ne, cta_url, image_url, is_active, sort_order)
     VALUES ('ban_main', 'Where Sacred Traditions Meet Meaningful Lifelong Unions.', 'पवित्र परम्परा र आत्मीय जीवनयात्राको सुमधुर संगम।', 'Trusted Nepali Matrimony across all 7 provinces & diaspora.', 'सातै प्रदेश र विदेशका नेपालीहरूका लागि विश्वसनीय मञ्च।', 'Create Your Profile', 'प्रोफाइल बनाउनुहोस्', '/register', '/images/hero-nepali-wedding.jpg', TRUE, 1)
     ON CONFLICT (id) DO NOTHING`
  );

  const settings = [
    ["site_name", "Sajilo Milan", "Public brand title"],
    ["support_email", "namaste@sajilomilan.com.np", "Primary member care email"],
    ["support_phone", "+977-1-5520900", "Kathmandu support helpline"],
    ["bank_transfer_details", "Nabil Bank Ltd | A/C Name: Sajilo Milan Matrimony Pvt. Ltd. | A/C No: 0101017500912 | Branch: Durbar Marg, Kathmandu", "Bank transfer instructions for manual NPR upgrades"],
    ["require_email_verification_for_interest", "false", "Whether email verification is mandatory before sending interests"],
  ];

  for (const [k, v, desc] of settings) {
    await db.query(
      `INSERT INTO platform_settings (key, value, description)
       VALUES ($1,$2,$3)
       ON CONFLICT (key) DO NOTHING`,
      [k, v, desc]
    );
  }

  await db.query(
    `INSERT INTO audit_logs (id, actor_user_id, actor_role, action, target_type, target_id, details_json)
     VALUES ('aud_seed_1', 'usr_super_admin', 'super_admin', 'SYSTEM_SEEDED', 'platform', 'initial', '{"note":"Initial demo dataset seeded"}')
     ON CONFLICT (id) DO NOTHING`
  );
}
