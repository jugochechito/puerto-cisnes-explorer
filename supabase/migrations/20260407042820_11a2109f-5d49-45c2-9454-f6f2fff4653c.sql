ALTER TABLE public.membresias 
ADD COLUMN IF NOT EXISTS mercadopago_preapproval_id text,
ADD COLUMN IF NOT EXISTS auto_recurrente boolean NOT NULL DEFAULT false;