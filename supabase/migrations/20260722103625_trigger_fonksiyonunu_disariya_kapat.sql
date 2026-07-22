-- yeni_musavir_olustur() bir trigger fonksiyonu; sadece auth.users insert'inde
-- çalışmalı. Ama public şemasında olduğu için Supabase onu /rest/v1/rpc/ altında
-- da yayınlıyordu -- yani dışarıdan çağrılabiliyordu. SECURITY DEFINER olduğu için
-- de tablo sahibinin yetkisiyle çalışırdı. Trigger'ın kendisi bu yetkiden
-- etkilenmiyor, o yüzden EXECUTE'u geri almak güvenli.
revoke execute on function public.yeni_musavir_olustur() from anon, authenticated, public;
