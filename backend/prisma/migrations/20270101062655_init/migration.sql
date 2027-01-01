-- CreateTable
CREATE TABLE "platform_configurations" (
    "configuration_id" BIGSERIAL NOT NULL,
    "setting_key" VARCHAR(100) NOT NULL,
    "setting_value" DECIMAL(10,2) NOT NULL,
    "effective_from" TIMESTAMPTZ(6),
    "effective_until" TIMESTAMPTZ(6),
    "description" TEXT,
    "updated_by" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_configurations_pkey" PRIMARY KEY ("configuration_id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "notification_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "notification_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "message" TEXT NOT NULL,
    "related_entity_type" VARCHAR(50),
    "related_id" BIGINT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("notification_id")
);

-- CreateTable
CREATE TABLE "documents" (
    "document_id" BIGSERIAL NOT NULL,
    "verification_id" BIGINT NOT NULL,
    "document_type" VARCHAR(100) NOT NULL,
    "document_name" VARCHAR(255) NOT NULL,
    "file_url" TEXT NOT NULL,
    "document_status" VARCHAR(30) NOT NULL DEFAULT 'pending',
    "rejection_reason" TEXT,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "expiry_date" DATE,
    "uploaded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("document_id")
);

-- CreateTable
CREATE TABLE "verifications" (
    "verification_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "verification_status" VARCHAR(30) NOT NULL DEFAULT 'pending',
    "submitted_at" TIMESTAMPTZ(6),
    "reviewed_at" TIMESTAMPTZ(6),
    "reviewed_by" BIGINT,
    "rejection_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verifications_pkey" PRIMARY KEY ("verification_id")
);

-- CreateTable
CREATE TABLE "messages" (
    "message_id" BIGSERIAL NOT NULL,
    "conversation_id" BIGINT NOT NULL,
    "sender_id" BIGINT NOT NULL,
    "message_text" TEXT NOT NULL,
    "message_status" VARCHAR(20) NOT NULL DEFAULT 'sent',
    "sent_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "delivered_at" TIMESTAMPTZ(6),
    "read_at" TIMESTAMPTZ(6),

    CONSTRAINT "messages_pkey" PRIMARY KEY ("message_id")
);

-- CreateTable
CREATE TABLE "conversations" (
    "conversation_id" BIGSERIAL NOT NULL,
    "shipper_id" BIGINT NOT NULL,
    "transporter_id" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversations_pkey" PRIMARY KEY ("conversation_id")
);

-- CreateTable
CREATE TABLE "settlements" (
    "settlement_id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "transporter_id" BIGINT NOT NULL,
    "settlement_amount" DECIMAL(12,2) NOT NULL,
    "settlement_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "transaction_reference" VARCHAR(255),
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "last_attempt_at" TIMESTAMPTZ(6),
    "next_retry_at" TIMESTAMPTZ(6),
    "last_error_message" TEXT,
    "failure_type" VARCHAR(30),
    "destination_account_holder" VARCHAR(150) NOT NULL,
    "destination_account_number" TEXT NOT NULL,
    "destination_ifsc_code" VARCHAR(11) NOT NULL,
    "settled_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "settlements_pkey" PRIMARY KEY ("settlement_id")
);

-- CreateTable
CREATE TABLE "payments" (
    "payment_id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "payment_type" VARCHAR(20) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "payment_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "transaction_reference" VARCHAR(255),
    "payment_method" VARCHAR(50),
    "paid_at" TIMESTAMPTZ(6),
    "refund_amount" DECIMAL(12,2),
    "refund_status" VARCHAR(20),
    "refund_transaction_reference" VARCHAR(255),
    "refunded_at" TIMESTAMPTZ(6),
    "refund_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("payment_id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "booking_id" BIGSERIAL NOT NULL,
    "shipper_id" BIGINT NOT NULL,
    "transporter_id" BIGINT NOT NULL,
    "load_id" BIGINT,
    "trip_id" BIGINT,
    "quotation_id" BIGINT,
    "route_offer_id" BIGINT,
    "booking_type" VARCHAR(20) NOT NULL,
    "vehicle_registration_number" VARCHAR(30) NOT NULL,
    "agreed_amount" DECIMAL(12,2) NOT NULL,
    "advance_percentage_applied" DECIMAL(5,2) NOT NULL,
    "shipper_commission_percentage_applied" DECIMAL(5,2) NOT NULL,
    "transporter_commission_percentage_applied" DECIMAL(5,2) NOT NULL,
    "advance_due_at" TIMESTAMPTZ(6) NOT NULL,
    "booking_status" VARCHAR(30) NOT NULL DEFAULT 'confirmed',
    "cancellation_reason" TEXT,
    "cancelled_at" TIMESTAMPTZ(6),
    "cancelled_by" BIGINT,
    "picked_up_at" TIMESTAMPTZ(6),
    "delivered_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("booking_id")
);

-- CreateTable
CREATE TABLE "route_offers" (
    "route_offer_id" BIGSERIAL NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "shipper_id" BIGINT NOT NULL,
    "offered_amount" DECIMAL(12,2) NOT NULL,
    "offer_message" TEXT,
    "goods_type" VARCHAR(100),
    "total_weight" DECIMAL(12,2),
    "weight_unit" VARCHAR(20),
    "pickup_address" TEXT,
    "delivery_address" TEXT,
    "pickup_date" DATE,
    "offer_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "route_offers_pkey" PRIMARY KEY ("route_offer_id")
);

-- CreateTable
CREATE TABLE "trips" (
    "trip_id" BIGSERIAL NOT NULL,
    "transporter_id" BIGINT NOT NULL,
    "pickup_city" VARCHAR(100) NOT NULL,
    "pickup_state" VARCHAR(100) NOT NULL,
    "delivery_city" VARCHAR(100) NOT NULL,
    "delivery_state" VARCHAR(100) NOT NULL,
    "available_date" DATE NOT NULL,
    "available_capacity" DECIMAL(10,2) NOT NULL,
    "capacity_unit" VARCHAR(20) NOT NULL,
    "expected_rate" DECIMAL(12,2) NOT NULL,
    "additional_notes" TEXT,
    "trip_status" VARCHAR(20) NOT NULL DEFAULT 'open',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trips_pkey" PRIMARY KEY ("trip_id")
);

-- CreateTable
CREATE TABLE "load_quotations" (
    "quotation_id" BIGSERIAL NOT NULL,
    "load_id" BIGINT NOT NULL,
    "transporter_id" BIGINT NOT NULL,
    "quotation_amount" DECIMAL(12,2) NOT NULL,
    "quotation_message" TEXT,
    "quotation_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "load_quotations_pkey" PRIMARY KEY ("quotation_id")
);

-- CreateTable
CREATE TABLE "loads" (
    "load_id" BIGSERIAL NOT NULL,
    "shipper_id" BIGINT NOT NULL,
    "load_title" VARCHAR(200) NOT NULL,
    "goods_type" VARCHAR(100) NOT NULL,
    "total_weight" DECIMAL(12,2) NOT NULL,
    "weight_unit" VARCHAR(20) NOT NULL,
    "required_vehicle_type" VARCHAR(100),
    "description" TEXT,
    "pickup_address" TEXT NOT NULL,
    "pickup_city" VARCHAR(100) NOT NULL,
    "pickup_state" VARCHAR(100) NOT NULL,
    "pickup_pincode" VARCHAR(10) NOT NULL,
    "pickup_date" DATE NOT NULL,
    "delivery_address" TEXT NOT NULL,
    "delivery_city" VARCHAR(100) NOT NULL,
    "delivery_state" VARCHAR(100) NOT NULL,
    "delivery_pincode" VARCHAR(10) NOT NULL,
    "expected_delivery_date" DATE,
    "expected_budget" DECIMAL(12,2),
    "additional_notes" TEXT,
    "load_status" VARCHAR(20) NOT NULL DEFAULT 'open',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "loads_pkey" PRIMARY KEY ("load_id")
);

-- CreateTable
CREATE TABLE "bank_accounts" (
    "bank_account_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "account_holder_name" VARCHAR(150) NOT NULL,
    "account_number" TEXT NOT NULL,
    "ifsc_code" VARCHAR(11) NOT NULL,
    "bank_name" VARCHAR(150) NOT NULL,
    "verification_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "verified_at" TIMESTAMPTZ(6),
    "verified_by" BIGINT,
    "rejection_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "branch_name" VARCHAR(255) NOT NULL,

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("bank_account_id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "vehicle_id" BIGSERIAL NOT NULL,
    "transporter_id" BIGINT NOT NULL,
    "vehicle_type" VARCHAR(100) NOT NULL,
    "registration_number" VARCHAR(30) NOT NULL,
    "vehicle_capacity" DECIMAL(10,2) NOT NULL,
    "capacity_unit" VARCHAR(20) NOT NULL,
    "vehicle_model" VARCHAR(100) NOT NULL,
    "manufacturer" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("vehicle_id")
);

-- CreateTable
CREATE TABLE "transporter_profiles" (
    "transporter_id" BIGINT NOT NULL,
    "address" TEXT,
    "city" VARCHAR(100),
    "state" VARCHAR(100),
    "pincode" VARCHAR(10),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transporter_profiles_pkey" PRIMARY KEY ("transporter_id")
);

-- CreateTable
CREATE TABLE "shipper_profiles" (
    "shipper_id" BIGINT NOT NULL,
    "business_name" VARCHAR(150) NOT NULL,
    "business_registration_number" VARCHAR(100),
    "address" TEXT,
    "city" VARCHAR(100),
    "state" VARCHAR(100),
    "pincode" VARCHAR(10),
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shipper_profiles_pkey" PRIMARY KEY ("shipper_id")
);

-- CreateTable
CREATE TABLE "users" (
    "user_id" BIGSERIAL NOT NULL,
    "full_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone_number" VARCHAR(15) NOT NULL,
    "password_hash" TEXT,
    "google_id" VARCHAR(255),
    "role" VARCHAR(20) NOT NULL,
    "profile_photo_url" TEXT,
    "account_status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "email_verified_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "otp_codes" (
    "otp_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "booking_id" BIGINT,
    "purpose" VARCHAR(30) NOT NULL DEFAULT 'email_verification',
    "code_hash" TEXT NOT NULL,
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "used_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "otp_codes_pkey" PRIMARY KEY ("otp_id")
);

-- CreateTable
CREATE TABLE "user_sessions" (
    "session_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "refresh_token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("session_id")
);

-- CreateTable
CREATE TABLE "booking_tracking_events" (
    "tracking_event_id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "tracking_session_id" BIGINT,
    "event_type" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "created_by" BIGINT,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_tracking_events_pkey" PRIMARY KEY ("tracking_event_id")
);

-- CreateTable
CREATE TABLE "tracking_locations" (
    "location_id" BIGSERIAL NOT NULL,
    "tracking_session_id" BIGINT NOT NULL,
    "latitude" DECIMAL(10,7) NOT NULL,
    "longitude" DECIMAL(10,7) NOT NULL,
    "accuracy_meters" DECIMAL(8,2),
    "speed" DECIMAL(8,2),
    "heading" DECIMAL(6,2),
    "recorded_at" TIMESTAMPTZ(6) NOT NULL,
    "received_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tracking_locations_pkey" PRIMARY KEY ("location_id")
);

-- CreateTable
CREATE TABLE "tracking_sessions" (
    "tracking_session_id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "tracking_status" VARCHAR(20) NOT NULL DEFAULT 'waiting',
    "started_at" TIMESTAMPTZ(6),
    "paused_at" TIMESTAMPTZ(6),
    "ended_at" TIMESTAMPTZ(6),
    "last_latitude" DECIMAL(10,7),
    "last_longitude" DECIMAL(10,7),
    "last_location_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tracking_sessions_pkey" PRIMARY KEY ("tracking_session_id")
);

-- CreateTable
CREATE TABLE "ai_feedback" (
    "ai_feedback_id" BIGSERIAL NOT NULL,
    "ai_message_id" BIGINT NOT NULL,
    "user_id" BIGINT NOT NULL,
    "rating" INTEGER NOT NULL,
    "feedback_text" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_feedback_pkey" PRIMARY KEY ("ai_feedback_id")
);

-- CreateTable
CREATE TABLE "ai_action_requests" (
    "ai_action_id" BIGSERIAL NOT NULL,
    "ai_conversation_id" BIGINT NOT NULL,
    "ai_message_id" BIGINT,
    "requested_by" BIGINT NOT NULL,
    "confirmed_by" BIGINT,
    "action_type" VARCHAR(100) NOT NULL,
    "action_parameters" JSONB NOT NULL,
    "confirmation_required" BOOLEAN NOT NULL DEFAULT true,
    "action_status" VARCHAR(30) NOT NULL DEFAULT 'pending_confirmation',
    "action_result" JSONB,
    "failure_reason" TEXT,
    "idempotency_key" VARCHAR(150) NOT NULL,
    "confirmed_at" TIMESTAMPTZ(6),
    "executed_at" TIMESTAMPTZ(6),
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_action_requests_pkey" PRIMARY KEY ("ai_action_id")
);

-- CreateTable
CREATE TABLE "ai_messages" (
    "ai_message_id" BIGSERIAL NOT NULL,
    "ai_conversation_id" BIGINT NOT NULL,
    "sender_type" VARCHAR(20) NOT NULL,
    "message_content" TEXT,
    "tool_name" VARCHAR(100),
    "tool_call_id" VARCHAR(150),
    "metadata" JSONB,
    "model_provider" VARCHAR(50),
    "model_name" VARCHAR(100),
    "input_tokens" INTEGER,
    "output_tokens" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_messages_pkey" PRIMARY KEY ("ai_message_id")
);

-- CreateTable
CREATE TABLE "ai_conversations" (
    "ai_conversation_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "title" VARCHAR(200),
    "conversation_status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_conversations_pkey" PRIMARY KEY ("ai_conversation_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "platform_configurations_setting_key_key" ON "platform_configurations"("setting_key");

-- CreateIndex
CREATE UNIQUE INDEX "documents_verification_id_document_type_key" ON "documents"("verification_id", "document_type");

-- CreateIndex
CREATE UNIQUE INDEX "verifications_user_id_key" ON "verifications"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "conversations_shipper_id_transporter_id_key" ON "conversations"("shipper_id", "transporter_id");

-- CreateIndex
CREATE UNIQUE INDEX "settlements_booking_id_key" ON "settlements"("booking_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_booking_id_payment_type_key" ON "payments"("booking_id", "payment_type");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_load_id_key" ON "bookings"("load_id");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_trip_id_key" ON "bookings"("trip_id");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_quotation_id_key" ON "bookings"("quotation_id");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_route_offer_id_key" ON "bookings"("route_offer_id");

-- CreateIndex
CREATE UNIQUE INDEX "bank_accounts_user_id_key" ON "bank_accounts"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_transporter_id_key" ON "vehicles"("transporter_id");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_registration_number_key" ON "vehicles"("registration_number");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_number_key" ON "users"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "users_google_id_key" ON "users"("google_id");

-- CreateIndex
CREATE INDEX "otp_codes_user_id_purpose_created_at_idx" ON "otp_codes"("user_id", "purpose", "created_at");

-- CreateIndex
CREATE INDEX "otp_codes_booking_id_created_at_idx" ON "otp_codes"("booking_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "user_sessions_refresh_token_hash_key" ON "user_sessions"("refresh_token_hash");

-- CreateIndex
CREATE INDEX "booking_tracking_events_booking_id_occurred_at_idx" ON "booking_tracking_events"("booking_id", "occurred_at");

-- CreateIndex
CREATE INDEX "tracking_locations_tracking_session_id_recorded_at_idx" ON "tracking_locations"("tracking_session_id", "recorded_at");

-- CreateIndex
CREATE UNIQUE INDEX "tracking_sessions_booking_id_key" ON "tracking_sessions"("booking_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_feedback_ai_message_id_user_id_key" ON "ai_feedback"("ai_message_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_action_requests_idempotency_key_key" ON "ai_action_requests"("idempotency_key");

-- CreateIndex
CREATE INDEX "ai_action_requests_ai_conversation_id_created_at_idx" ON "ai_action_requests"("ai_conversation_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_action_requests_requested_by_action_status_idx" ON "ai_action_requests"("requested_by", "action_status");

-- CreateIndex
CREATE INDEX "ai_messages_ai_conversation_id_created_at_idx" ON "ai_messages"("ai_conversation_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "ai_messages_ai_conversation_id_tool_call_id_key" ON "ai_messages"("ai_conversation_id", "tool_call_id");

-- CreateIndex
CREATE INDEX "ai_conversations_user_id_updated_at_idx" ON "ai_conversations"("user_id", "updated_at");

-- AddForeignKey
ALTER TABLE "platform_configurations" ADD CONSTRAINT "platform_configurations_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_verification_id_fkey" FOREIGN KEY ("verification_id") REFERENCES "verifications"("verification_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "verifications" ADD CONSTRAINT "verifications_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "verifications" ADD CONSTRAINT "verifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("conversation_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_shipper_id_fkey" FOREIGN KEY ("shipper_id") REFERENCES "shipper_profiles"("shipper_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_transporter_id_fkey" FOREIGN KEY ("transporter_id") REFERENCES "transporter_profiles"("transporter_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_transporter_id_fkey" FOREIGN KEY ("transporter_id") REFERENCES "transporter_profiles"("transporter_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_shipper_id_fkey" FOREIGN KEY ("shipper_id") REFERENCES "shipper_profiles"("shipper_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_transporter_id_fkey" FOREIGN KEY ("transporter_id") REFERENCES "transporter_profiles"("transporter_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_load_id_fkey" FOREIGN KEY ("load_id") REFERENCES "loads"("load_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("trip_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_quotation_id_fkey" FOREIGN KEY ("quotation_id") REFERENCES "load_quotations"("quotation_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_route_offer_id_fkey" FOREIGN KEY ("route_offer_id") REFERENCES "route_offers"("route_offer_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "route_offers" ADD CONSTRAINT "route_offers_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("trip_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "route_offers" ADD CONSTRAINT "route_offers_shipper_id_fkey" FOREIGN KEY ("shipper_id") REFERENCES "shipper_profiles"("shipper_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_transporter_id_fkey" FOREIGN KEY ("transporter_id") REFERENCES "transporter_profiles"("transporter_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "load_quotations" ADD CONSTRAINT "load_quotations_load_id_fkey" FOREIGN KEY ("load_id") REFERENCES "loads"("load_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "load_quotations" ADD CONSTRAINT "load_quotations_transporter_id_fkey" FOREIGN KEY ("transporter_id") REFERENCES "transporter_profiles"("transporter_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "loads" ADD CONSTRAINT "loads_shipper_id_fkey" FOREIGN KEY ("shipper_id") REFERENCES "shipper_profiles"("shipper_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_transporter_id_fkey" FOREIGN KEY ("transporter_id") REFERENCES "transporter_profiles"("transporter_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "transporter_profiles" ADD CONSTRAINT "transporter_profiles_transporter_id_fkey" FOREIGN KEY ("transporter_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "shipper_profiles" ADD CONSTRAINT "shipper_profiles_shipper_id_fkey" FOREIGN KEY ("shipper_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "otp_codes" ADD CONSTRAINT "otp_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "otp_codes" ADD CONSTRAINT "otp_codes_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "booking_tracking_events" ADD CONSTRAINT "booking_tracking_events_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "booking_tracking_events" ADD CONSTRAINT "booking_tracking_events_tracking_session_id_fkey" FOREIGN KEY ("tracking_session_id") REFERENCES "tracking_sessions"("tracking_session_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "booking_tracking_events" ADD CONSTRAINT "booking_tracking_events_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "tracking_locations" ADD CONSTRAINT "tracking_locations_tracking_session_id_fkey" FOREIGN KEY ("tracking_session_id") REFERENCES "tracking_sessions"("tracking_session_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "tracking_sessions" ADD CONSTRAINT "tracking_sessions_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_feedback" ADD CONSTRAINT "ai_feedback_ai_message_id_fkey" FOREIGN KEY ("ai_message_id") REFERENCES "ai_messages"("ai_message_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_feedback" ADD CONSTRAINT "ai_feedback_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_action_requests" ADD CONSTRAINT "ai_action_requests_ai_conversation_id_fkey" FOREIGN KEY ("ai_conversation_id") REFERENCES "ai_conversations"("ai_conversation_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_action_requests" ADD CONSTRAINT "ai_action_requests_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_action_requests" ADD CONSTRAINT "ai_action_requests_confirmed_by_fkey" FOREIGN KEY ("confirmed_by") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_action_requests" ADD CONSTRAINT "ai_action_requests_ai_message_id_fkey" FOREIGN KEY ("ai_message_id") REFERENCES "ai_messages"("ai_message_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_messages" ADD CONSTRAINT "ai_messages_ai_conversation_id_fkey" FOREIGN KEY ("ai_conversation_id") REFERENCES "ai_conversations"("ai_conversation_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "ai_conversations" ADD CONSTRAINT "ai_conversations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- SmartLoad additional database constraints.
-- Source: smartload-extra-constraints-v7.sql

ALTER TABLE bookings
ADD CONSTRAINT chk_bookings_one_source CHECK (
  (booking_type = 'load' AND load_id IS NOT NULL AND quotation_id IS NOT NULL
    AND trip_id IS NULL AND route_offer_id IS NULL)
  OR
  (booking_type = 'route' AND trip_id IS NOT NULL AND route_offer_id IS NOT NULL
    AND load_id IS NULL AND quotation_id IS NULL)
);

CREATE UNIQUE INDEX uq_load_quotations_one_pending
ON load_quotations (load_id, transporter_id)
WHERE quotation_status = 'pending';

CREATE UNIQUE INDEX uq_route_offers_one_pending
ON route_offers (trip_id, shipper_id)
WHERE offer_status = 'pending';

ALTER TABLE ai_feedback
ADD CONSTRAINT chk_ai_feedback_rating
CHECK (rating BETWEEN 1 AND 5);

ALTER TABLE ai_action_requests
ADD CONSTRAINT chk_ai_action_same_user
CHECK (confirmed_by IS NULL OR confirmed_by = requested_by);

ALTER TABLE users
ADD CONSTRAINT chk_users_one_sign_in
CHECK (password_hash IS NOT NULL OR google_id IS NOT NULL);

ALTER TABLE documents
ADD CONSTRAINT chk_documents_reason CHECK (
  document_status NOT IN ('rejected', 'resubmission_required')
  OR (rejection_reason IS NOT NULL AND btrim(rejection_reason) <> '')
);

ALTER TABLE bookings
ADD CONSTRAINT chk_bookings_cancel_reason CHECK (
  booking_status <> 'cancelled'
  OR (cancellation_reason IS NOT NULL AND btrim(cancellation_reason) <> '')
);

ALTER TABLE otp_codes
ADD CONSTRAINT chk_otp_codes_booking CHECK (
  (purpose = 'delivery_confirmation') = (booking_id IS NOT NULL)
);