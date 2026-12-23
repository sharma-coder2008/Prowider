-- Run after the existing lead_assignment table has been created.
CREATE TABLE notification_outbox (
    lead_id integer NOT NULL,
    provider_id integer NOT NULL,
    status text NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'FAILED', 'SENT')),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    last_error text,
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (lead_id, provider_id),
    FOREIGN KEY (lead_id, provider_id)
        REFERENCES lead_assignment (lead_id, provider_id)
);

CREATE INDEX notification_outbox_due_idx
    ON notification_outbox (next_attempt_at)
    WHERE status IN ('PENDING', 'FAILED');
