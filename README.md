# FAYZ SAMO MED

## Run locally

1. Install packages with `npm install`.
2. Copy `.env.example` to `.env` and set `OPENAI_API_KEY` and `ADMIN_PIN`.
3. Configure Supabase using the steps below if public shared reviews are needed.
4. Start the website and API with `npm run dev:all`.

The OpenAI key is only read by the server. If the key is missing or the OpenAI account has no available API quota, AI Doctor uses a limited, safety-focused local response helper. Add API billing/credits for generated OpenAI answers.

## Shared reviews with Supabase

1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Copy the project URL and the `service_role` secret key from Project Settings → API.
4. Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_PIN` as environment variables in Vercel. Add the same values to local `.env` for development.
5. Redeploy the Vercel project.

Keep the Supabase service-role key and admin PIN private. Never add `.env` to Git. The service key is only used by server-side API functions. Review submissions are validated; admins can remove reviews from the Admin panel.

## Vercel

Import this repository into Vercel with the Vite preset, build command `npm run build`, and output directory `dist`. The `api/` folder contains Vercel serverless functions for AI Doctor, review storage, and admin verification.
