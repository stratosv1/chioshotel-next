-- Bed setup: Rooms 3 and 5 have a double + sofa bed (as on the public room pages);
-- Apartments 8 and 9 have a double + 2 single beds (owner correction 2026-10-11).
update booking_core.room_features
set
  bed_setup = case
    when room_number in (3, 5) then '{"double_bed":1,"sofa_bed":1}'::jsonb
    else '{"double_bed":1,"single_bed":2}'::jsonb
  end,
  source_note = 'Bed setup corrected to match owner-confirmed site content, 2026-12-23',
  updated_at = now()
where room_number in (3, 5, 8, 9);
