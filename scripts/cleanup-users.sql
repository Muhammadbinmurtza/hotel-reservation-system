-- Run this in Supabase SQL Editor to remove seed-created users
DO $$
DECLARE
  v_user_ids UUID[];
BEGIN
  SELECT ARRAY_AGG(id) INTO v_user_ids FROM auth.users WHERE email IN (
    'admin@hotel.pk', 'reception@hotel.pk', 'reception2@hotel.pk', 'hooruladdan1@gmail.com', 'hoor@gmail.com',
    'house@hotel.pk', 'manager@hotel.pk', 'guest1@test.pk', 'guest2@test.pk',
    'guest101@test.pk', 'guest102@test.pk', 'guest103@test.pk', 'guest104@test.pk',
    'guest105@test.pk', 'guest106@test.pk', 'guest107@test.pk', 'guest108@test.pk',
    'guest109@test.pk', 'guest110@test.pk', 'guest111@test.pk', 'guest112@test.pk',
    'guest113@test.pk', 'guest114@test.pk', 'guest115@test.pk'
  );

  -- Delete dependent records
  DELETE FROM maintenance_requests WHERE reported_by = ANY(v_user_ids) OR assigned_to = ANY(v_user_ids);
  DELETE FROM housekeeping_tasks WHERE assigned_to = ANY(v_user_ids) OR created_by = ANY(v_user_ids);
  DELETE FROM notifications WHERE user_id = ANY(v_user_ids);
  DELETE FROM reviews WHERE guest_id = ANY(v_user_ids);
  DELETE FROM payments WHERE received_by = ANY(v_user_ids);
  DELETE FROM invoices WHERE guest_id = ANY(v_user_ids) OR created_by = ANY(v_user_ids);
  DELETE FROM reservations WHERE guest_id = ANY(v_user_ids) OR created_by = ANY(v_user_ids) OR cancelled_by = ANY(v_user_ids);

  -- Now delete profiles and auth users
  DELETE FROM profiles WHERE id = ANY(v_user_ids);
  DELETE FROM auth.users WHERE id = ANY(v_user_ids);

  RAISE NOTICE 'Deleted % users', ARRAY_LENGTH(v_user_ids, 1);
END $$;
