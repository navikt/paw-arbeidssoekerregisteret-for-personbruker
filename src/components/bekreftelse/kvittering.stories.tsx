import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { HttpResponse, http } from 'msw';
import { expect, fn, userEvent } from 'storybook/test';
import { Kvittering } from './kvittering';

const meta = {
    title: 'Bekreftelse/Komponenter/Kvittering',
    component: Kvittering,
    tags: ['autodocs'],
    args: {
        jobbmuligheterUrl: 'https://www.nav.no/jobbmuligheter',
    },
    parameters: {
        nextjs: {
            appDirectory: true,
        },
    },
} satisfies Meta<typeof Kvittering>;

export default meta;
type Story = StoryObj<typeof meta>;

export const KvitteringStory: Story = {
    args: {
        sprak: 'nb',
        erUtmeldt: false,
        harFlereBekreftelser: false,
        onClick: () => console.log('onClick'),
    },
};

export const KvitteringBokmal: Story = {
    args: {
        sprak: 'nb',
        erUtmeldt: false,
        harFlereBekreftelser: false,
        onClick: fn(),
    },
    play: async ({ canvas }) => {
        const heading = await canvas.findByRole('heading', {
            level: 1,
            name: 'Du har bekreftet at du fortsatt vil være registrert som arbeidssøker',
        });
        await expect(heading).toBeVisible();
        await expect(heading).toHaveFocus();
        await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
        await expect(
            await canvas.findByRole('heading', { level: 2, name: /^Suksess:\s*Vi har registrert svaret ditt$/ }),
        ).toBeVisible();
    },
};

export const KvitteringNynorsk: Story = {
    args: {
        sprak: 'nn',
        erUtmeldt: false,
        harFlereBekreftelser: false,
        onClick: fn(),
    },
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('heading', {
                name: 'Du har stadfesta at du fortsatt vil være registrert som arbeidssøkjar',
            }),
        ).toBeVisible();
    },
};

export const KvitteringEngelsk: Story = {
    args: {
        sprak: 'en',
        erUtmeldt: false,
        harFlereBekreftelser: false,
        onClick: fn(),
    },
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('heading', {
                name: 'You have confirmed that you still wish to be registered as a jobseeker',
            }),
        ).toBeVisible();
    },
};

export const KvitteringUtmeldtStory: Story = {
    args: {
        sprak: 'nb',
        erUtmeldt: true,
        harFlereBekreftelser: false,
        onClick: () => console.log('onClick'),
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
    },
    play: async ({ canvas }) => {
        const heading = await canvas.findByRole('heading', {
            level: 1,
            name: 'Du er ikke lenger registrert som arbeidssøker',
        });
        await expect(heading).toBeVisible();
        await expect(heading).toHaveFocus();
        await expect(
            await canvas.findByRole('heading', {
                level: 2,
                name: 'Fra og med idag vil du ikke lenger være registrert som arbeidssøker',
            }),
        ).toBeVisible();
    },
};

export const KvitteringFlereBekreftelserStory: Story = {
    args: {
        sprak: 'nb',
        erUtmeldt: false,
        harFlereBekreftelser: true,
        onClick: fn(),
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
    },
    play: async ({ canvas, args }) => {
        await expect(await canvas.findByRole('button', { name: 'Bekreft neste periode' })).toBeVisible();
        await userEvent.click(await canvas.findByRole('button', { name: 'Bekreft neste periode' }));
        await expect(args.onClick).toHaveBeenCalledTimes(1);
    },
};

export const KvitteringMedStartStyrkKomponentStory: Story = {
    args: {
        sprak: 'nb',
        erUtmeldt: false,
        harFlereBekreftelser: false,
        onClick: () => console.log('onClick'),
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'INAKTIV',
        },
    },
};

export const KvitterinMedStillingerKomponent: Story = {
    parameters: {
        msw: {
            handlers: [
                http.get(`${process.env.NEXT_PUBLIC_BASE_PATH}/api/brukerprofil/ledigestillinger`, () => {
                    return HttpResponse.json({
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
                    });
                }),
            ],
        },
    },
    args: {
        sprak: 'nb',
        erUtmeldt: false,
        harFlereBekreftelser: false,
        onClick: () => console.log('onClick'),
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
    },
};

export const KvitterinMedAvmeldtStillinger: Story = {
    parameters: {
        msw: {
            handlers: [
                http.get(`${process.env.NEXT_PUBLIC_BASE_PATH}/api/brukerprofil/ledigestillinger`, () => {
                    return HttpResponse.json({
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
                    });
                }),
            ],
        },
    },
    args: {
        sprak: 'nb',
        erUtmeldt: false,
        harFlereBekreftelser: false,
        onClick: () => console.log('onClick'),
        brukerprofil: {
            identitetsnummer: '42',
            tjenestestatus: 'OPT_OUT',
            stillingssoek: [],
        },
    },
};
