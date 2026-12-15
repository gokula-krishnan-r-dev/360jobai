
-- Step 1: Delete bids for expired projects first (safety, even though count=0)
DELETE FROM freelance_bids
WHERE project_id IN (
  SELECT id FROM freelance_projects WHERE deadline < now()::date
);

-- Step 2: Delete all expired freelance projects
DELETE FROM freelance_projects WHERE deadline < now()::date;
