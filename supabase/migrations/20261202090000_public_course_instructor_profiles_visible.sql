-- The public course catalog shows who teaches each course. The earlier policy
-- only applied to `authenticated`, so a signed-out visitor's
-- `instructor:profiles!courses_instructor_id_fkey(...)` embed came back null
-- for every row — and any code that treated a missing instructor as "not a
-- real course" rendered an empty catalog.
--
-- Widen the same rule to `anon` as well: only profiles that own at least one
-- published course become readable, nothing else.

drop policy if exists "Anyone can view instructor profiles of published courses" on "public"."profiles";

create policy "Anyone can view instructor profiles of published courses"
on "public"."profiles"
as permissive
for select
to public
using (
  exists (
    select 1
    from public.courses c
    where c.instructor_id = profiles.id
      and c.is_published = true
  )
);
