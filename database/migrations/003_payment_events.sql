CREATE TABLE payment_event (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    payment_id integer NOT NULL UNIQUE REFERENCES payment(id),
    outcome text NOT NULL CHECK (outcome IN ('SUCCEEDED', 'FAILED')),
    created_at timestamptz NOT NULL DEFAULT now()
);
