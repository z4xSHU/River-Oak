import { z } from "zod";

// ---------------------------------------------------------------------------
// VALIDATION LAYER
//
// Every field is re-validated here on the server, even though the frontend
// form already checks the same rules. A hacker can skip the frontend
// entirely and send requests straight to the API — this is the layer that
// actually protects the database.
// ---------------------------------------------------------------------------

export const applicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name is too short")
    .max(120, "Business name is too long"),

  annualRevenue: z
    .string()
    .trim()
    .min(1, "Please provide an approximate annual revenue")
    .max(60, "That doesn't look like a valid figure"),

  yearsOperating: z
    .string()
    .trim()
    .min(1, "Please provide how long you've been operating")
    .max(40),

  primaryChallenge: z
    .string()
    .trim()
    .min(10, "Please describe the challenge in a bit more detail")
    .max(2000, "Please keep this under 2000 characters"),

  successVision: z
    .string()
    .trim()
    .min(10, "Please describe your three-year vision in a bit more detail")
    .max(2000, "Please keep this under 2000 characters"),

  priorAdvisors: z.string().trim().max(2000).optional().or(z.literal("")),

  contactEmail: z.string().trim().email("Please provide a valid email address").max(200),

  // Honeypot — real visitors never see or fill this field. Bots that
  // auto-fill every input on a page will fill it, which is how we catch them.
  // Deliberately unconstrained here so a filled-in value never surfaces as
  // a validation error — the route handler checks it separately and
  // silently discards the submission, so the bot never learns it was caught.
  website: z.string().optional().or(z.literal("")),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
