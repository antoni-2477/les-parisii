-- Manual transactional database verification; never part of @safe or CI.
-- Explicit order numbers avoid advancing the real order sequence. All changes roll back.
BEGIN;
DO $$
DECLARE joined record; second_join record; oid uuid; linked uuid;
BEGIN
  SELECT * INTO joined FROM public.join_waitlist('checklist-rollback@example.com','newsletter','en');
  IF joined.confirmed OR NOT joined.send_confirmation THEN RAISE EXCEPTION 'newsletter must await confirmation'; END IF;
  SELECT * INTO second_join FROM public.join_waitlist(' CHECKLIST-ROLLBACK@example.com ','newsletter','fr');
  IF second_join.subscriber_id <> joined.subscriber_id OR second_join.send_confirmation THEN RAISE EXCEPTION 'deduplication failed'; END IF;
  INSERT INTO public.commandes(stripe_session_id,environment,order_number,customer_name,customer_email,shipping_address,shipped_at,created_at)
  VALUES('cs_checklist_rollback','sandbox',999999999,'TEST_ROLLBACK','checklist-order@example.com','["test address"]',now()-interval '3 years',now()-interval '3 years') RETURNING id INTO oid;
  IF (SELECT product_id FROM public.commandes WHERE id=oid) <> 'la_casquette' THEN RAISE EXCEPTION 'product default failed'; END IF;
  INSERT INTO public.messages_contact(prenom,email,sujet,numero_commande,message)
  VALUES('TEST_ROLLBACK','checklist-message@example.com','commande','LP-999999999','Test transactionnel') RETURNING commande_id INTO linked;
  IF linked IS DISTINCT FROM oid THEN RAISE EXCEPTION 'link failed'; END IF;
  INSERT INTO public.messages_contact(prenom,email,sujet,numero_commande,message)
  VALUES('TEST_ROLLBACK','checklist-invalid@example.com','commande','texte 999999999','Test transactionnel') RETURNING commande_id INTO linked;
  IF linked IS NOT NULL THEN RAISE EXCEPTION 'invalid number linked'; END IF;
  INSERT INTO public.messages_contact(prenom,email,sujet,message,created_at)
  VALUES('TEST_ROLLBACK','checklist-old@example.com','autre','Test transactionnel',now()-interval '3 years');
  UPDATE public.liste_attente SET created_at=now()-interval '40 days' WHERE id=joined.subscriber_id;
  PERFORM public.purge_retention();
  IF EXISTS(SELECT 1 FROM public.messages_contact WHERE email='checklist-old@example.com') OR EXISTS(SELECT 1 FROM public.liste_attente WHERE id=joined.subscriber_id) THEN RAISE EXCEPTION 'purge failed'; END IF;
  IF (SELECT customer_email IS NOT NULL OR shipping_address <> '[]'::jsonb FROM public.commandes WHERE id=oid) THEN RAISE EXCEPTION 'order anonymization failed'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.messages_contact WHERE email='checklist-message@example.com' AND commande_id=oid) THEN RAISE EXCEPTION 'new message affected by purge'; END IF;
  DELETE FROM public.commandes WHERE id=oid;
  IF EXISTS(SELECT 1 FROM public.messages_contact WHERE email='checklist-message@example.com' AND commande_id IS NOT NULL) THEN RAISE EXCEPTION 'ON DELETE SET NULL failed'; END IF;
END $$;
ROLLBACK;
