
-- Drop old view and recreate with profiles columns inlined
drop view if exists freelance_projects_with_bid_count;

create view freelance_projects_with_bid_count as
  select
    fp.id,
    fp.client_id,
    fp.title,
    fp.description,
    fp.required_skills,
    fp.budget_min,
    fp.budget_max,
    fp.deadline,
    fp.category,
    fp.status,
    fp.awarded_bid_id,
    fp.created_at,
    fp.updated_at,
    coalesce(b.bid_count, 0) as bid_count,
    -- inline profile columns so PostgREST relationship expansion works
    jsonb_build_object(
      'id', p.id,
      'full_name', p.full_name,
      'company_name', p.company_name,
      'avatar_url', p.avatar_url,
      'location', p.location
    ) as profiles
  from freelance_projects fp
  left join (
    select project_id, count(*)::integer as bid_count
    from freelance_bids
    group by project_id
  ) b on b.project_id = fp.id
  left join profiles p on p.id = fp.client_id;
