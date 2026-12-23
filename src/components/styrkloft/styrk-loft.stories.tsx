import type { Sprak } from '@navikt/arbeidssokerregisteret-utils';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useReducer } from 'react';
import { expect, screen, userEvent } from 'storybook/test';
import { initialStyrkState, reducer } from '@/components/styrkloft/reducer';
import StyrkLoft from '@/components/styrkloft/styrk-loft';
import type { Brukerprofil, Tjenestestatus } from '@/model/brukerprofil';

interface StyrkLoftStoryProps {
    brukerprofil: Brukerprofil;
    onSubmitTjenestestatus(status: Tjenestestatus): Promise<void>;
    onSubmitStillingsSoek(data: any): Promise<void>;
    useOnFetchStillinger(): { data?: any; error?: Error };
    sprak: Sprak;
    jobbmuligheterUrl: string;
}

function StyrkLoftWithState(props: StyrkLoftStoryProps) {
    const [state, dispatch] = useReducer(reducer, props.brukerprofil, initialStyrkState);
    console.log('state', state);
    return <StyrkLoft {...props} state={state} dispatch={dispatch} />;
}

const meta = {
    title: 'Styrkløft/Styrkløft',
    component: StyrkLoftWithState,
    tags: ['autodocs'],
    args: {
        jobbmuligheterUrl: 'https://www.nav.no/jobbmuligheter',
    },
} satisfies Meta<typeof StyrkLoftWithState>;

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
                arbeidsplassenNoId: '3fa85f64-5717-4562-b3fc-2c963f66afa5',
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

export const Demo: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            console.log('onSubmitTjenestestatus', status);
            return Promise.resolve();
        },
        onSubmitStillingsSoek(data: any) {
            console.log('onSubmitStillingsSoek', data);
            return Promise.resolve();
            // return Promise.reject(new Error('feil'));
        },
        useOnFetchStillinger() {
            return { ...ledigStillingerRespons };
        },
        sprak: 'nb',
    },
};

export const NormalBokmal: Story = {
    ...Demo,
    args: {
        ...Demo.args,
        sprak: 'nb',
    },
};

export const NormalNynorsk: Story = {
    ...Demo,
    args: {
        ...Demo.args,
        sprak: 'nn',
    },
};

export const NormalEngelsk: Story = {
    ...Demo,
    args: {
        ...Demo.args,
        sprak: 'en',
    },
};

export const Avmeldt: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'OPT_OUT',
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            return Promise.resolve();
        },
        onSubmitStillingsSoek(data: any) {
            return Promise.resolve();
        },
        useOnFetchStillinger() {
            return { ...ledigStillingerRespons };
        },
        sprak: 'nb',
    },
};

export const AktivUtenLagretSøk: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'AKTIV',
            stillingssoek: [],
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            return Promise.resolve();
        },
        onSubmitStillingsSoek(data: any) {
            return Promise.resolve();
        },
        useOnFetchStillinger() {
            return ledigStillingerRespons;
        },
        sprak: 'nb',
    },
    async play(context) {
        await expect(context.canvas.queryByText('Avbryt')).toBeNull();
    },
};
export const MedLagretSøk: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'AKTIV',
            stillingssoek: [
                {
                    soekType: 'STED_SOEK_V1',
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
                    soekeord: ['Tryllekunstner'],
                    styrk08: ['124'],
                },
            ],
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            return Promise.resolve();
        },
        onSubmitStillingsSoek(data: any) {
            return Promise.resolve();
        },
        useOnFetchStillinger() {
            return { ...ledigStillingerRespons };
        },
        sprak: 'nb',
    },
};

export const MedFeilNårManLagrerTjenestestatus: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            return new Promise((_, reject) => {
                setTimeout(() => {
                    reject(new Error('feil'));
                }, 1000);
            });
        },
        onSubmitStillingsSoek(data: any) {
            return new Promise((_, reject) => {
                setTimeout(() => {
                    reject(new Error('feil'));
                }, 1000);
            });
        },
        useOnFetchStillinger() {
            return { ...ledigStillingerRespons };
        },
        sprak: 'nb',
    },
};

export const MedFeilNårManLagrerSøk: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            console.log('onSubmitTjenestestatus', status);
            return Promise.resolve();
        },
        onSubmitStillingsSoek(data: any) {
            return new Promise((_, reject) => {
                setTimeout(() => {
                    reject(new Error('feil'));
                }, 1000);
            });
        },
        useOnFetchStillinger() {
            return { ...ledigStillingerRespons };
        },
        sprak: 'nb',
    },
};

export const PlaywrightTestVisStillinger: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            return Promise.resolve();
        },
        onSubmitStillingsSoek(data: any) {
            return Promise.resolve();
        },
        useOnFetchStillinger() {
            return { ...ledigStillingerRespons };
        },
        sprak: 'nb',
    },
    async play(context) {
        const canvas = context.canvas;
        await userEvent.click(await canvas.findByText('Vis meg ledige stillinger'));
        await userEvent.click(await canvas.getByRole('button', { name: 'Velg yrkeskategori' }));
        await userEvent.click(await screen.findByText('IT'));
        await userEvent.click(await screen.findByText('Velg alle'));
        await userEvent.click(await canvas.getByRole('button', { name: 'Velg yrkeskategori' })); // lukk yrkeskategorier
        await userEvent.click(await canvas.getByRole('button', { name: 'Velg område' }));
        await userEvent.click(await screen.findByText('Oslo'));
        await userEvent.click(await screen.findByText('Velg alle'));
        await userEvent.click(await canvas.getByRole('button', { name: 'Velg område' })); // lukk områder
        await userEvent.click(await canvas.findByText('Lagre og vis stillinger'));

        await expect(await canvas.findByText('Tannlegeassistent, Tannhelsesekretær, Klinikkassistent')).toBeDefined();
    },
};

export const PlaywrightTestAvmelding: Story = {
    args: {
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
        onSubmitTjenestestatus(status: Tjenestestatus) {
            return Promise.resolve();
        },
        onSubmitStillingsSoek(data: any) {
            return Promise.resolve();
        },
        useOnFetchStillinger() {
            return { ...ledigStillingerRespons };
        },
        sprak: 'nb',
    },
    async play(context) {
        const canvas = context.canvas;
        await userEvent.click(await canvas.findByText('Nei takk, jeg ønsker ikke å se ledige stillinger'));

        await expect(await canvas.findByText('Valget ditt er registrert')).toBeDefined();
    },
};
