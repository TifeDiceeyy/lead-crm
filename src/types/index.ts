// ─── Lead Sources ────────────────────────────────────────────────────────────

export type LeadSource =
  | 'web_form'
  | 'typeform'
  | 'jotform'
  | 'formstack'
  | 'tally'
  | 'calendly'
  | 'facebook_lead_ads'
  | 'gmail'
  | 'google_ads'
  | 'chatbot'
  | 'phone'
  | 'referral'
  | 'webinar'
  | 'linkedin'
  | 'csv_import'

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  web_form:          'Web / Landing Page Form',
  typeform:          'Typeform',
  jotform:           'JotForm',
  formstack:         'Formstack',
  tally:             'Tally',
  calendly:          'Calendly',
  facebook_lead_ads: 'Facebook Lead Ads',
  gmail:             'Gmail (Cold Outreach Replies)',
  google_ads:        'Google Ads Lead Forms',
  chatbot:           'Chatbot / Live Chat',
  phone:             'Phone / Call Tracking',
  referral:          'Referral Programs',
  webinar:           'Webinar Registrations',
  linkedin:          'LinkedIn Lead Gen Forms',
  csv_import:        'CSV / Bulk Import',
}

export const LEAD_SOURCE_DESCRIPTIONS: Record<LeadSource, string> = {
  web_form:          'Your own form POSTs to an n8n webhook. Works with any HTML form.',
  typeform:          'Connect your Typeform account. n8n handles the webhook subscription.',
  jotform:           'Connect your JotForm account. n8n handles the webhook subscription.',
  formstack:         'Connect your Formstack account. n8n handles the webhook subscription.',
  tally:             'Paste your n8n webhook URL into Tally\'s webhook settings.',
  calendly:          'Connect your Calendly account. Fires on every new booking.',
  facebook_lead_ads: 'Connect your Meta Business account. Fires on every new lead ad submission.',
  gmail:             'n8n polls Gmail for new replies to your cold outreach emails.',
  google_ads:        'Paste your n8n webhook URL into Google Ads Lead Form settings.',
  chatbot:           'Your chatbot POSTs lead data to this webhook URL when a session ends.',
  phone:             'CallRail or similar call tracking tools POST to this webhook on new calls.',
  referral:          'ReferralHero, PartnerStack, etc. POST to this webhook on new referrals.',
  webinar:           'Zoom, Eventbrite, Demio etc. POST to this webhook on new registrations.',
  linkedin:          'n8n polls LinkedIn\'s API on a schedule to retrieve new lead gen form submissions.',
  csv_import:        'Upload a CSV file and n8n will batch-import all rows as leads.',
}

// ─── Scoring ─────────────────────────────────────────────────────────────────

export type ScoringMethod = 'rule_based' | 'bant' | 'ai'

export interface RuleBasedWeights {
  budget: number          // 0-100
  company_size: number    // 0-100
  website_visits: number  // 0-100
  phone: number           // 0-100
}

export interface RuleBasedThresholds {
  budget: number          // e.g. 5000
  company_size: number    // e.g. 50
  website_visits: number  // e.g. 3
  high: number            // e.g. 80
  medium: number          // e.g. 40
}

export interface BantFields {
  budget_field: string       // which form field maps to Budget
  budget_threshold: number   // minimum budget to score positively
  authority_field: string    // which form field maps to job title
  need_field: string         // which form field maps to Need (message/interest)
  timeline_field: string     // which form field maps to Timeline
}

export interface ScoringConfig {
  method: ScoringMethod
  weights?: RuleBasedWeights
  thresholds?: RuleBasedThresholds
  bant_fields?: BantFields
}

// ─── Form Fields ─────────────────────────────────────────────────────────────

export type FieldType = 'text' | 'email' | 'phone' | 'number' | 'textarea' | 'dropdown' | 'url'

export interface DropdownOption {
  label: string
  value: string
}

export interface FormField {
  id: string
  label: string
  name: string          // maps to the normalized lead field key
  type: FieldType
  required: boolean
  placeholder?: string
  options?: DropdownOption[]  // for dropdown type only
  helpText?: string
}

// ─── Branding ────────────────────────────────────────────────────────────────

export interface BrandingConfig {
  businessName: string
  logoUrl?: string
  primaryColor: string    // hex e.g. '#6366f1'
  formTitle: string
  formSubtitle?: string
}

// ─── Post-submission ─────────────────────────────────────────────────────────

export type SubmissionAction = 'message' | 'redirect' | 'show_score'

export interface SubmissionConfig {
  action: SubmissionAction
  successMessage?: string   // for 'message'
  redirectUrl?: string      // for 'redirect'
}

// ─── Storage ─────────────────────────────────────────────────────────────────

export type StorageMethod = 'localStorage' | 'json' | 'supabase'

export interface StorageConfig {
  method: StorageMethod
  supabaseUrl?: string
  supabaseKey?: string
}

// ─── Source Webhook URLs ─────────────────────────────────────────────────────

export type SourceWebhookUrls = Partial<Record<LeadSource, string>>

// ─── Full Business Config ────────────────────────────────────────────────────

export interface BusinessConfig {
  webhookUrl: string                    // master n8n webhook URL
  enabledSources: LeadSource[]
  sourceWebhookUrls: SourceWebhookUrls  // per-source webhook URLs from n8n
  fields: FormField[]
  scoring: ScoringConfig
  branding: BrandingConfig
  submission: SubmissionConfig
  storage: StorageConfig
  configuredAt?: string                 // ISO timestamp
}

// ─── Normalized Lead Object ───────────────────────────────────────────────────

export type LeadQuality = 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE'
export type LeadStatus =
  | 'Sent to Sales'
  | 'Auto-reply Sent'
  | 'Low Priority'
  | 'Dropped No Email'
  | 'New'

export interface NormalizedLead {
  source: LeadSource
  source_id?: string
  captured_at: string
  first_name?: string
  last_name?: string
  name?: string
  email?: string
  phone?: string
  company?: string
  job_title?: string
  company_size?: string
  industry?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  interest?: string
  budget_range?: string
  budget?: number
  website_visits?: number
  timeline?: string
  message?: string
  lead_score: number
  lead_quality: LeadQuality
  status: LeadStatus
  scoring_method?: ScoringMethod | 'none'
  [key: string]: unknown  // allow extra dynamic fields
}

// ─── API Payloads ────────────────────────────────────────────────────────────

export interface LeadSubmitPayload {
  [key: string]: unknown
  scoring_config?: ScoringConfig
}

export interface WebhookTestResult {
  success: boolean
  latency_ms: number
  response?: unknown
  error?: string
}

export interface WebhookResponse {
  lead_score: number
  lead_quality: LeadQuality
  status: LeadStatus
  scoring_method: ScoringMethod | 'none'
}
