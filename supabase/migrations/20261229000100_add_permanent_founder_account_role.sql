ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_role text NOT NULL DEFAULT 'member';

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_account_role_check
  CHECK (account_role IN ('member', 'founder'));

UPDATE public.profiles p
SET account_role = CASE
  WHEN lower(u.email) = 'sahithshanmukhabv@gmail.com' THEN 'founder'
  ELSE 'member'
END
FROM auth.users u
WHERE u.id = p.id;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  requested_type text;
  assigned_role text;
BEGIN
  requested_type := new.raw_user_meta_data ->> 'account_type';
  assigned_role := CASE
    WHEN lower(COALESCE(new.email, '')) = 'sahithshanmukhabv@gmail.com'
      THEN 'founder'
    ELSE 'member'
  END;

  INSERT INTO public.profiles (id, full_name, account_type, account_role)
  VALUES (
    new.id,
    COALESCE(NULLIF(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 'New User'),
    CASE WHEN requested_type IN ('brand', 'organization') THEN requested_type ELSE 'brand' END,
    assigned_role
  )
  ON CONFLICT (id) DO UPDATE
  SET account_role = EXCLUDED.account_role;

  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.prevent_unapproved_account_type_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
BEGIN
  IF NEW.account_role IS DISTINCT FROM OLD.account_role THEN
    RAISE EXCEPTION 'Account role changes are not permitted';
  END IF;

  IF NEW.account_type IS DISTINCT FROM OLD.account_type
     AND lower(COALESCE(auth.jwt() ->> 'email', '')) <> 'sahithshanmukhabv@gmail.com' THEN
    RAISE EXCEPTION 'Account type changes are not permitted for this account';
  END IF;
  RETURN NEW;
END;
$function$;
