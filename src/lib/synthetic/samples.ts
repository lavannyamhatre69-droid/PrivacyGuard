import { SyntheticSample } from '../../types/detection';

export const SYNTHETIC_SAMPLES: SyntheticSample[] = [
  {
    id: 'support-ticket',
    title: 'Customer Support & Billing Ticket',
    category: 'Customer Support',
    description: 'Support inquiry containing customer name, email, phone number, address, and card details.',
    content: `Ticket #84920 - Urgent Billing Dispute
From: Sarah Jenkins (sarah.jenkins88@examplemail.com)
Phone: (415) 555-0198
Date: 2026-11-20

Hello Support Team,

My monthly enterprise subscription was charged twice yesterday.
Please reverse the duplicate transaction immediately.
Billing Address: 742 Evergreen Terrace, Suite 400, Springfield, IL 62704
Card used on file: 4532 0156 8921 4416
Expiry: 08/28
Cardholder: Sarah M Jenkins
My alternate phone is +1-202-555-0143 if you need to reach me directly.

Thank you,
Sarah Jenkins`,
  },
  {
    id: 'healthcare-record',
    title: 'Healthcare Patient Intake Summary',
    category: 'Healthcare',
    description: 'Clinical consultation note with patient name, DOB, SSN, contact info, and medical diagnosis.',
    content: `Patient Intake & Clinical Summary - Clinic Visit 104
Date of Visit: 2026-10-15
Attending Physician: Dr. Robert Vance, MD

Patient Name: Michael Anthony Rodriguez
DOB: 04/18/1982
SSN: 219-45-7890
Emergency Contact: Elena Rodriguez (elena.rodriguez.work@healthco.org)
Contact Number: 312-555-0182
Residential Address: 1204 Pine Valley Way, Apt 3B, Chicago, IL 60614

Clinical Diagnosis:
Patient presents with chronic hypertension and mild arrhythmia. Currently prescribed Lisinopril 20mg daily. Patient reports allergy to Penicillin. Follow-up consultation scheduled in 6 weeks.`,
  },
  {
    id: 'devops-log',
    title: 'DevOps Cloud Incident Log',
    category: 'Engineering / DevOps',
    description: 'Server crash log with live AWS access key, internal database credential, and IP addresses.',
    content: `[2026-11-27T08:14:22Z] [ERROR] Worker pool worker-east-04 crashed with exit code 1
[2026-11-27T08:14:23Z] [INFO] Initiating crash dump to S3 bucket 'prod-vault-backup'
[2026-11-27T08:14:23Z] [DEBUG] Connecting using AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
[2026-11-27T08:14:24Z] [DEBUG] Connecting to primary database cluster at 192.168.1.105:5432
[2026-11-27T08:14:24Z] [WARN] Connection timeout from client IP 203.0.113.45.
[2026-11-27T08:14:25Z] [ERROR] Handshake failed with db_password="SuperSecretPassword99!" on user "admin_prod"
[2026-11-27T08:14:26Z] [CRITICAL] Stack trace sent to security admin: devops-lead@cloudcorp-systems.io`,
  },
  {
    id: 'resume-cv',
    title: 'Executive Resume / CV',
    category: 'Human Resources',
    description: 'Job applicant resume with full name, home address, phone, email, and social profiles.',
    content: `David K. Patterson
580 California Street, 12th Floor, San Francisco, CA 94104
Email: david.patterson.tech@fastmail-corp.net
Direct Mobile: (415) 555-0129
LinkedIn: linkedin.com/in/david-patterson-cloud

Professional Summary:
Senior Cloud Security Architect with 12+ years experience building zero-trust infrastructure.
Previous Employment:
- Principal SecOps Engineer at CyberScale Systems (2020 - 2026)
- Systems Administrator at Bay Area Data Labs (2015 - 2020)
References available upon request via HR coordinator: recruitment@cyberscale.test (Phone: 650-555-0177)`,
  },
  {
    id: 'financial-wire',
    title: 'Commercial Bank Wire Transfer',
    category: 'Finance & Banking',
    description: 'Wire authorization notice with account holder, IBAN, bank routing, and national identifier.',
    content: `CONFIDENTIAL WIRE TRANSFER AUTHORIZATION
Transfer Reference: WT-2026-88719
Initiating Client: Jonathan Edward Hayes
Client National ID / SSN: 184-32-6751
Authorized Representative: jonathan.hayes@hayesholdings.com

Beneficiary Account Details:
Beneficiary Name: Jonathan Hayes
IBAN: US89370400440532013000
Bank Routing Transit Number: 021000021
Swift/BIC: CHASUS33XXX
Beneficiary Address: 350 Fifth Avenue, Suite 2200, New York, NY 10118
Confirmation phone: +1-212-555-0188`,
  },
];
