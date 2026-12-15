-- Enable full replica identity so UPDATE events include all columns (incl. read_at)
ALTER TABLE messages REPLICA IDENTITY FULL;