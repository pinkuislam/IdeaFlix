-- VisionScript AI — Allow PDF and DOCX export formats.
--
-- The initial schema constrained `exports.format` to json / markdown / zip.
-- Server-side export now also produces downloadable PDF and DOCX documents, so
-- widen the CHECK constraint to record those in export history. Existing rows
-- stay valid; the default remains 'json'. Keep this in sync with the
-- `ExportFormat` union in src/types/database.ts and src/lib/export/shared.ts.

alter table public.exports
  drop constraint if exists exports_format_check;

alter table public.exports
  add constraint exports_format_check
    check (format in ('json', 'markdown', 'zip', 'pdf', 'docx'));
