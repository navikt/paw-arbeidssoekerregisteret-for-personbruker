import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Kvittering } from '@/components/bekreftelse/kvittering';
import type { Brukerprofil, LedigeStillinger } from '@/model/brukerprofil';

vi.mock('@/lib/tracking', () => ({
    loggAktivitet: vi.fn(),
    loggDirektemeldtStillinger: vi.fn(),
    loggStyrkeloft: vi.fn(),
    loggUnderkategoriFilter: vi.fn(),
    loggVisning: vi.fn(),
}));

vi.mock('@/components/skyra/styrkloft-skyra', () => ({
    default: () => null,
}));

vi.mock('@/components/ux-signals/vis-widget-for-aktive-styrkeloeftere', () => ({
    default: () => null,
}));

const STILLING_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
const JOBBMULIGHETER_URL = 'https://www.nav.no/jobbmuligheter';

const brukerprofil: Brukerprofil = {
    identitetsnummer: '42',
    tjenestestatus: 'AKTIV',
    stillingssoek: [
        {
            soekType: 'STED_SOEK_V1',
            soekeord: [],
            styrk08: ['2514'],
            fylker: [{ navn: 'Oslo', fylkesnummer: '03', kommuner: [] }],
        },
    ],
    flagg: [{ navn: 'DIREKTEMELDTE_STILLINGER' }],
};

const ledigeStillinger: LedigeStillinger = {
    soek: {
        soekType: 'STED_SOEK_V1',
        soekeord: [],
        styrk08: ['2514'],
        fylker: [{ navn: 'Oslo', fylkesnummer: '03', kommuner: [] }],
    },
    resultat: [
        {
            arbeidsplassenNoId: STILLING_ID,
            tittel: 'Reservert teststilling',
            stillingbeskrivelse: 'Utvikler',
            publisert: '2026-12-01T10:00:00Z',
            soeknadsfrist: { raw: 'Snarest', fristType: 'Snarest' },
            land: 'Norge',
            kommune: 'Oslo',
            sektor: 'Privat',
            selskap: 'Testbedrift AS',
            tags: ['DIREKTEMELDT_V1'],
        },
    ],
};

async function renderKvittering() {
    return act(async () =>
        render(
            <Kvittering
                sprak="nb"
                erUtmeldt={false}
                harFlereBekreftelser={false}
                onClick={vi.fn()}
                brukerprofil={brukerprofil}
                jobbmuligheterUrl={JOBBMULIGHETER_URL}
            />,
        ),
    );
}

describe('Kvittering med reserverte stillinger', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: true, status: 200, json: async () => ledigeStillinger })),
        );
        Element.prototype.scrollIntoView = vi.fn();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('lenke til reservert stilling peker til jobbmuligheter', async () => {
        await renderKvittering();

        const lenke = await screen.findByRole('link', { name: 'Reservert teststilling' });

        expect(lenke).toHaveAttribute('href', `${JOBBMULIGHETER_URL}/stilling/${STILLING_ID}`);
    });

    test('lenke til flere jobbmuligheter peker til søkesiden', async () => {
        await renderKvittering();

        const lenke = await screen.findByRole('link', { name: 'Se flere jobbmuligheter på nav.no' });

        expect(lenke).toHaveAttribute('href', `${JOBBMULIGHETER_URL}/sok`);
    });
});
