-- +goose Up
CREATE TABLE IF NOT EXISTS site_settings (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    portal_name TEXT NOT NULL,
    portal_domain TEXT NOT NULL,
    agency_name TEXT NOT NULL,
    portal_description TEXT NOT NULL,
    copyright_text TEXT NOT NULL,
    office_name TEXT NOT NULL,
    office_address TEXT NOT NULL,
    office_phone TEXT NOT NULL,
    official_email TEXT NOT NULL,
    service_hours_label TEXT,
    helpdesk_whatsapp TEXT,
    office_maps_url TEXT,
    trust_note TEXT NOT NULL,
    standards_note TEXT NOT NULL,
    hotlines JSONB NOT NULL DEFAULT '[]'::jsonb,
    social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by UUID REFERENCES staff_members(id) ON DELETE SET NULL
);

INSERT INTO site_settings (
    id,
    portal_name,
    portal_domain,
    agency_name,
    portal_description,
    copyright_text,
    office_name,
    office_address,
    office_phone,
    official_email,
    service_hours_label,
    helpdesk_whatsapp,
    office_maps_url,
    trust_note,
    standards_note,
    hotlines,
    social_links
) VALUES (
    1,
    'Pemprov Sulteng',
    'sultengprov.go.id',
    'Dinas Komunikasi, Informatika, Persandian & Statistik Provinsi Sulawesi Tengah',
    'Portal Resmi Pemerintah Provinsi Sulawesi Tengah — Mengintegrasikan profil kelembagaan 13 kab/kota & 49 OPD, pelayanan publik SPBE, liputan foto & video kegiatan daerah, transparansi APBD, serta layanan PPID & LaporSulteng.',
    '© 2026 Dinas Komunikasi, Informatika, Persandian & Statistik Provinsi Sulawesi Tengah',
    'Kantor Gubernur Sulawesi Tengah',
    'Jl. Dr. Sam Ratulangi No. 101, Palu',
    '(0451) 421111',
    'ppid@sultengprov.go.id',
    'Senin–Jumat, 08:00–16:00 WITA',
    NULL,
    NULL,
    'Tanpa Wajib Login · Dilindungi UU PDP No. 27/2022',
    'WCAG 2.2 AA · UU PDP No. 27/2022 · UU KIP No. 14/2008',
    '[
        {
            "id": "darurat-112",
            "label": "Darurat Terpadu",
            "shortLabel": "Darurat",
            "number": "112",
            "note": "Gratis 24 Jam · Bencana, Damkar, Evakuasi",
            "showInTopBar": true,
            "showInFooter": true,
            "sortOrder": 0
        },
        {
            "id": "medis-119",
            "label": "Medis & Ambulans",
            "shortLabel": "Medis",
            "number": "119",
            "note": "PSC 119 · Ambulans & IGD Rujukan",
            "showInTopBar": true,
            "showInFooter": true,
            "sortOrder": 1
        },
        {
            "id": "basarnas-115",
            "label": "Basarnas & BPBD",
            "shortLabel": "Basarnas",
            "number": "115",
            "note": "Evakuasi Banjir & Longsor 24 Jam",
            "showInTopBar": false,
            "showInFooter": false,
            "sortOrder": 2
        }
    ]'::jsonb,
    '[]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- +goose Down
DROP TABLE IF EXISTS site_settings;
