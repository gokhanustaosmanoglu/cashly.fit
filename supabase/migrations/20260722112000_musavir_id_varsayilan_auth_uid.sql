-- musavir_id artık oturumdaki kullanıcıdan otomatik geliyor.
--
-- Öncesinde uygulama her insert'te musavir_id'yi elle yazmak zorundaydı.
-- Bu iki risk taşıyordu: (1) unutulursa not-null hatası, (2) yanlış değer
-- yazılırsa RLS reddederdi ama sebebi kullanıcıya anlaşılmaz görünürdü.
-- Varsayılan olarak auth.uid() koyunca uygulama bu alanı hiç bilmiyor --
-- bilmediği bir şeyi yanlış yazamaz.
--
-- RLS "with check" hâlâ devrede: birisi varsayılanı ezip başkasının id'sini
-- yazmaya kalkarsa yine engellenir. Bu bir kolaylık, güvenlik gevşemesi değil.

alter table mukellef    alter column musavir_id set default auth.uid();
alter table cari        alter column musavir_id set default auth.uid();
alter table fatura      alter column musavir_id set default auth.uid();
alter table cek         alter column musavir_id set default auth.uid();
alter table sabit_gider alter column musavir_id set default auth.uid();
