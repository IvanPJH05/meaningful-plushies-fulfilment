-- New scanner-only recordings keep the NFC + saved-video completion gate.
-- Existing timed/tablet and camera-label recordings retain their validation.
alter table public.packing_proof_videos drop constraint packing_proof_videos_capture_mode_check;
alter table public.packing_proof_videos add constraint packing_proof_videos_capture_mode_check check(capture_mode in ('timed','warehouse','scanner'));
alter table public.packing_proof_videos add constraint scanner_packing_requires_saved_video check(capture_mode<>'scanner' or (pack_after_save and duration_ms between 1000 and 180000));
do $migration$
declare body text;
begin
 body:=pg_get_functiondef('public.packing_station_complete(uuid,uuid,uuid,text,integer)'::regprocedure);
 if position('when proof.capture_mode=''warehouse'' then 200 else 12' in body)=0 then raise exception 'Packing completion definition changed; review before applying scanner completion.';end if;
 execute replace(body,'when proof.capture_mode=''warehouse'' then 200 else 12','when proof.capture_mode in (''warehouse'',''scanner'') then 200 else 12');
end;
$migration$;
