-- Supabase Row-Level Security Policies for Sajilo Milan
-- Run after db/migrations/001_initial_schema.sql in Supabase PostgreSQL

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE education_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE shortlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public active profiles readable by authenticated members unless hidden or blocked
CREATE POLICY "member_profiles_public_read" ON member_profiles
  FOR SELECT USING (
    is_draft = FALSE
    AND profile_visibility <> 'hidden'
    AND NOT EXISTS (
      SELECT 1 FROM blocked_users b
      WHERE (b.blocker_user_id = member_profiles.user_id AND b.blocked_user_id = auth.uid()::text)
         OR (b.blocked_user_id = member_profiles.user_id AND b.blocker_user_id = auth.uid()::text)
    )
  );

-- Owners manage their own profile
CREATE POLICY "member_profiles_owner_all" ON member_profiles
  FOR ALL USING (user_id = auth.uid()::text);

-- Verification documents strictly private to owner and admin roles
CREATE POLICY "verifications_owner_read" ON profile_verifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM member_profiles mp
      WHERE mp.id = profile_verifications.profile_id
        AND mp.user_id = auth.uid()::text
    )
  );

-- Messages strictly private to conversation participants
CREATE POLICY "messages_participant_access" ON messages
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM conversations c
      JOIN member_profiles mp ON (mp.id = c.participant_one_id OR mp.id = c.participant_two_id)
      WHERE c.id = messages.conversation_id
        AND mp.user_id = auth.uid()::text
    )
  );

-- Notifications private to owner
CREATE POLICY "notifications_owner_access" ON notifications
  FOR ALL USING (user_id = auth.uid()::text);

-- Payments and subscriptions private to owner
CREATE POLICY "payments_owner_read" ON payments
  FOR SELECT USING (user_id = auth.uid()::text);

CREATE POLICY "subscriptions_owner_read" ON subscriptions
  FOR SELECT USING (user_id = auth.uid()::text);
