-- Rules that DBML cannot express. Run once, after the tables are created.

ALTER TABLE bookings ADD CONSTRAINT chk_bookings_one_source CHECK (
  (booking_type = 'load'  AND load_id IS NOT NULL AND quotation_id IS NOT NULL
                          AND trip_id IS NULL AND route_offer_id IS NULL)
  OR
  (booking_type = 'route' AND trip_id IS NOT NULL AND route_offer_id IS NOT NULL
                          AND load_id IS NULL AND quotation_id IS NULL)
);

CREATE UNIQUE INDEX uq_load_quotations_one_pending
  ON load_quotations (load_id, transporter_id) WHERE quotation_status = 'pending';

CREATE UNIQUE INDEX uq_route_offers_one_pending
  ON route_offers (trip_id, shipper_id) WHERE offer_status = 'pending';

ALTER TABLE ai_feedback ADD CONSTRAINT chk_ai_feedback_rating CHECK (rating BETWEEN 1 AND 5);

ALTER TABLE ai_action_requests ADD CONSTRAINT chk_ai_action_same_user
  CHECK (confirmed_by IS NULL OR confirmed_by = requested_by);

ALTER TABLE users ADD CONSTRAINT chk_users_one_sign_in
  CHECK (password_hash IS NOT NULL OR google_id IS NOT NULL);

ALTER TABLE documents ADD CONSTRAINT chk_documents_reason CHECK (
  document_status NOT IN ('rejected', 'resubmission_required')
  OR (rejection_reason IS NOT NULL AND btrim(rejection_reason) <> '')
);

ALTER TABLE bookings ADD CONSTRAINT chk_bookings_cancel_reason CHECK (
  booking_status <> 'cancelled'
  OR (cancellation_reason IS NOT NULL AND btrim(cancellation_reason) <> '')
);

ALTER TABLE otp_codes ADD CONSTRAINT chk_otp_codes_booking CHECK (
  (purpose = 'delivery_confirmation') = (booking_id IS NOT NULL)
);
