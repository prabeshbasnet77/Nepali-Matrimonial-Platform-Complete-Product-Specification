-- Sajilo Milan - Nepali Matrimonial Platform
-- Initial PostgreSQL Schema Migration (001_initial_schema.sql)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  phone TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'super_admin', 'moderator', 'support')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'deactivated', 'deleted')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ne')),
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role, account_status);

CREATE TABLE IF NOT EXISTS member_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  profile_code TEXT NOT NULL UNIQUE,
  created_for TEXT NOT NULL DEFAULT 'self' CHECK (created_for IN ('self', 'son', 'daughter', 'brother', 'sister', 'relative', 'friend')),
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  date_of_birth DATE NOT NULL,
  marital_status TEXT NOT NULL DEFAULT 'never_married' CHECK (marital_status IN ('never_married', 'divorced', 'widowed', 'awaiting_divorce')),
  height_cm INTEGER NOT NULL CHECK (height_cm BETWEEN 120 AND 230),
  weight_kg INTEGER CHECK (weight_kg BETWEEN 30 AND 180),
  religion TEXT DEFAULT 'Hindu',
  community TEXT,
  gotra TEXT,
  mother_tongue TEXT NOT NULL DEFAULT 'Nepali',
  province TEXT NOT NULL,
  district TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Nepal',
  current_residence TEXT,
  bio TEXT,
  hobbies TEXT,
  diet TEXT DEFAULT 'non_vegetarian' CHECK (diet IN ('vegetarian', 'non_vegetarian', 'eggetarian', 'vegan')),
  smoking TEXT DEFAULT 'no' CHECK (smoking IN ('no', 'occasionally', 'yes')),
  drinking TEXT DEFAULT 'no' CHECK (drinking IN ('no', 'occasionally', 'yes')),
  manglik TEXT DEFAULT 'does_not_matter' CHECK (manglik IN ('yes', 'no', 'partial', 'does_not_matter')),
  profile_visibility TEXT NOT NULL DEFAULT 'all_members' CHECK (profile_visibility IN ('all_members', 'verified_only', 'hidden')),
  photo_visibility TEXT NOT NULL DEFAULT 'all_members' CHECK (photo_visibility IN ('all_members', 'connected_only', 'verified_only')),
  contact_visibility TEXT NOT NULL DEFAULT 'accepted_interests' CHECK (contact_visibility IN ('accepted_interests', 'premium_only', 'private')),
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected', 'needs_more_info')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  registration_step INTEGER NOT NULL DEFAULT 1,
  is_draft BOOLEAN NOT NULL DEFAULT FALSE,
  profile_completion INTEGER NOT NULL DEFAULT 0 CHECK (profile_completion BETWEEN 0 AND 100),
  views_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_gender_status ON member_profiles(gender, is_draft, profile_visibility);
CREATE INDEX IF NOT EXISTS idx_profiles_location ON member_profiles(province, district, city);
CREATE INDEX IF NOT EXISTS idx_profiles_verification ON member_profiles(verification_status, is_featured);
CREATE INDEX IF NOT EXISTS idx_profiles_dob ON member_profiles(date_of_birth);
CREATE INDEX IF NOT EXISTS idx_profiles_religion_comm ON member_profiles(religion, community);

CREATE TABLE IF NOT EXISTS family_details (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE REFERENCES member_profiles(id) ON DELETE CASCADE,
  family_type TEXT DEFAULT 'nuclear' CHECK (family_type IN ('nuclear', 'joint', 'extended')),
  family_values TEXT DEFAULT 'moderate' CHECK (family_values IN ('traditional', 'moderate', 'liberal')),
  family_status TEXT DEFAULT 'middle_class' CHECK (family_status IN ('middle_class', 'upper_middle_class', 'affluent')),
  father_name TEXT,
  father_occupation TEXT,
  mother_name TEXT,
  mother_occupation TEXT,
  brothers_count INTEGER NOT NULL DEFAULT 0,
  brothers_married INTEGER NOT NULL DEFAULT 0,
  sisters_count INTEGER NOT NULL DEFAULT 0,
  sisters_married INTEGER NOT NULL DEFAULT 0,
  native_place TEXT,
  family_about TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education_details (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE REFERENCES member_profiles(id) ON DELETE CASCADE,
  highest_degree TEXT NOT NULL,
  field_of_study TEXT,
  institution TEXT,
  graduation_year INTEGER,
  additional_certifications TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS career_details (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE REFERENCES member_profiles(id) ON DELETE CASCADE,
  employment_sector TEXT DEFAULT 'private' CHECK (employment_sector IN ('private', 'government', 'business', 'self_employed', 'ngo_ingo', 'abroad', 'not_working', 'student')),
  profession TEXT NOT NULL,
  company_name TEXT,
  work_location TEXT,
  annual_income_npr TEXT,
  income_private BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS partner_preferences (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE REFERENCES member_profiles(id) ON DELETE CASCADE,
  min_age INTEGER NOT NULL DEFAULT 21 CHECK (min_age BETWEEN 18 AND 80),
  max_age INTEGER NOT NULL DEFAULT 35 CHECK (max_age BETWEEN 18 AND 80),
  min_height_cm INTEGER NOT NULL DEFAULT 150,
  max_height_cm INTEGER NOT NULL DEFAULT 195,
  preferred_marital_status TEXT DEFAULT 'any',
  preferred_religion TEXT DEFAULT 'any',
  preferred_community TEXT DEFAULT 'any',
  preferred_mother_tongue TEXT DEFAULT 'any',
  preferred_province TEXT DEFAULT 'any',
  preferred_district TEXT DEFAULT 'any',
  preferred_education TEXT DEFAULT 'any',
  preferred_profession TEXT DEFAULT 'any',
  preferred_diet TEXT DEFAULT 'any',
  preferred_family_values TEXT DEFAULT 'any',
  partner_expectations TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profile_photos (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  moderation_status TEXT NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_photos_profile ON profile_photos(profile_id, is_primary);

CREATE TABLE IF NOT EXISTS profile_verifications (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('citizenship', 'passport', 'national_id', 'driving_license')),
  document_number_masked TEXT NOT NULL,
  document_storage_path TEXT NOT NULL,
  selfie_storage_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'needs_more_info')),
  reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewer_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verifications_status ON profile_verifications(status, created_at);

CREATE TABLE IF NOT EXISTS interests (
  id TEXT PRIMARY KEY,
  sender_profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  receiver_profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
  message TEXT,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (sender_profile_id, receiver_profile_id),
  CHECK (sender_profile_id <> receiver_profile_id)
);

CREATE INDEX IF NOT EXISTS idx_interests_sender ON interests(sender_profile_id, status);
CREATE INDEX IF NOT EXISTS idx_interests_receiver ON interests(receiver_profile_id, status);

CREATE TABLE IF NOT EXISTS shortlists (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  shortlisted_profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, shortlisted_profile_id),
  CHECK (profile_id <> shortlisted_profile_id)
);

CREATE INDEX IF NOT EXISTS idx_shortlists_profile ON shortlists(profile_id);

CREATE TABLE IF NOT EXISTS profile_views (
  id TEXT PRIMARY KEY,
  viewer_profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  viewed_profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (viewer_profile_id <> viewed_profile_id)
);

CREATE INDEX IF NOT EXISTS idx_profile_views_viewed ON profile_views(viewed_profile_id, viewed_at DESC);

CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  participant_one_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  participant_two_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ,
  last_message_preview TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (participant_one_id, participant_two_id),
  CHECK (participant_one_id < participant_two_id)
);

CREATE INDEX IF NOT EXISTS idx_conversations_p1 ON conversations(participant_one_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_p2 ON conversations(participant_two_id, last_message_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id, created_at ASC);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('interest_received', 'interest_accepted', 'new_message', 'profile_verified', 'verification_update', 'membership', 'system')),
  title TEXT NOT NULL,
  title_ne TEXT,
  body TEXT NOT NULL,
  body_ne TEXT,
  link_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS membership_plans (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE CHECK (code IN ('FREE', 'PREMIUM', 'ELITE')),
  name_en TEXT NOT NULL,
  name_ne TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ne TEXT NOT NULL,
  price_npr INTEGER NOT NULL DEFAULT 0 CHECK (price_npr >= 0),
  duration_days INTEGER NOT NULL DEFAULT 30 CHECK (duration_days > 0),
  monthly_interest_limit INTEGER NOT NULL DEFAULT 5,
  daily_discovery_limit INTEGER NOT NULL DEFAULT 15,
  can_message_freely BOOLEAN NOT NULL DEFAULT FALSE,
  can_view_contacts BOOLEAN NOT NULL DEFAULT FALSE,
  priority_listing BOOLEAN NOT NULL DEFAULT FALSE,
  features_json TEXT NOT NULL DEFAULT '[]',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES membership_plans(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled', 'pending')),
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id, status, expires_at DESC);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES membership_plans(id),
  subscription_id TEXT REFERENCES subscriptions(id) ON DELETE SET NULL,
  amount_npr INTEGER NOT NULL CHECK (amount_npr >= 0),
  gateway TEXT NOT NULL CHECK (gateway IN ('esewa', 'khalti', 'bank_transfer')),
  transaction_uuid TEXT NOT NULL UNIQUE,
  gateway_ref_id TEXT,
  receipt_storage_path TEXT,
  status TEXT NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'pending_verification', 'verified', 'failed', 'refunded')),
  verified_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  verification_payload TEXT,
  notes TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_user_status ON payments(user_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  reporter_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_profile_id TEXT NOT NULL REFERENCES member_profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  assigned_admin_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, created_at DESC);

CREATE TABLE IF NOT EXISTS blocked_users (
  id TEXT PRIMARY KEY,
  blocker_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blocker_user_id, blocked_user_id),
  CHECK (blocker_user_id <> blocked_user_id)
);

CREATE TABLE IF NOT EXISTS success_stories (
  id TEXT PRIMARY KEY,
  couple_names TEXT NOT NULL,
  location TEXT NOT NULL,
  marriage_date TEXT NOT NULL,
  story_en TEXT NOT NULL,
  story_ne TEXT NOT NULL,
  quote_en TEXT,
  quote_ne TEXT,
  photo_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  admin_role TEXT NOT NULL CHECK (admin_role IN ('super_admin', 'moderator', 'support')),
  department TEXT DEFAULT 'Operations',
  permissions_json TEXT NOT NULL DEFAULT '[]',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  actor_role TEXT,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  details_json TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS platform_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  target TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('phone_verification', 'password_reset', 'login')),
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_target ON otp_codes(target, purpose, created_at DESC);

CREATE TABLE IF NOT EXISTS email_verifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL DEFAULT 'general',
  question_en TEXT NOT NULL,
  question_ne TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  answer_ne TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_pages (
  slug TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_ne TEXT NOT NULL,
  content_en TEXT NOT NULL,
  content_ne TEXT NOT NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS homepage_banners (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_ne TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  subtitle_ne TEXT NOT NULL,
  cta_text_en TEXT NOT NULL,
  cta_text_ne TEXT NOT NULL,
  cta_url TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
  assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
