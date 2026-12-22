import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import AktivBruker from '@/components/styrkloft/aktiv-bruker';
import type { Tjenestestatus } from '@/model/brukerprofil';

const meta = {
    title: 'Styrkløft/Komponenter/Aktiv bruker',
    component: AktivBruker,
    tags: ['autodocs'],
    args: {
        jobbmuligheterUrl: 'https://www.nav.no/jobbmuligheter',
    },
} satisfies Meta<typeof AktivBruker>;

export default meta;
type Story = StoryObj<typeof meta>;

const ledigStillingerRespons = {
    data: {
        soek: {
            fylker: [
                {
                    navn: 'Buskerud',
                    kommuner: [
                        {
                            navn: 'Bergen',
                            kommunenummer: '4601',
                        },
                    ],
                    fylkesnummer: '46',
                },
            ],
            styrk08: ['2114'],
        },
        resultat: [
            {
                arbeidsplassenNoId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                tittel: 'Nittedal Tannlegesenter har ledig stilling som tannhelsesekretær/tannlegeassistent, er du den rette?',
                stillingbeskrivelse: 'Tannlegeassistent, Tannhelsesekretær, Klinikkassistent',
                selskap: 'Nittedal Tannlegesenter Og Tannlegevakt',
                kommune: 'Nittedal, Norge, Oslo, Akershus',
                soeknadsfrist: {
                    raw: 'Søk senest torsdag 6. november',
                },
            },
            {
                arbeidsplassenNoId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                tittel: 'Do you want to be part of developing WorldHotels and taking the brand to new heights in Scandinavia?',
                stillingbeskrivelse: 'Head of Performance WorldHotels',
                selskap: 'BWH Hotels Scandinavia',
                kommune: 'Oslo',
                soeknadsfrist: {
                    raw: 'Søk snarest mulig',
                },
            },
        ],
    },
};

export const Default: Story = {
    args: {
        useOnFetchStillinger() {
            return ledigStillingerRespons;
        },
        onSubmitTjenestestatus: (status: Tjenestestatus) => Promise.resolve(),
        onSubmitStillingsSoek: (data: any) => Promise.resolve(),
        onSettEndreSok: (val) => console.log('onSettEndreSok', val),
        onVisAvmeldModal: (val) => console.log('onVisAvmeldModal', val),
        state: {
            submittedTjenestestatus: null,
            visAvsluttModal: false,
            visEndreSok: false,
            brukerprofil: {
                identitetsnummer: '42',
                tjenestestatus: 'AKTIV',
            },
        },
        sprak: 'nb',
    },
};

export const Bokmal: Story = {
    args: { ...Default.args, sprak: 'nb' },
};

export const Nynorsk: Story = {
    args: { ...Default.args, sprak: 'nn' },
};

export const Engelsk: Story = {
    args: { ...Default.args, sprak: 'en' },
};

export const IngenTreff: Story = {
    args: {
        ...Default.args,
        useOnFetchStillinger() {
            return { data: { soek: { fylker: [], styrk08: [] }, resultat: [] } };
        },
    },
};
