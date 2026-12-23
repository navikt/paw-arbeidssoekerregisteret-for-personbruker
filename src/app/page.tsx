import { erStottetSprak, lagHentTekstForSprak, type Sprak } from '@navikt/arbeidssokerregisteret-utils';
import { Box, Loader } from '@navikt/ds-react';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { fetchArbeidssoekerregisteretSnapshot, fetchTilgjengeligEgenvurdering } from '@/app/actions';
import { fetchTilgjengeligeBekreftelser } from '@/app/bekreftelse/actions';
import { fetchBrukerprofil, fetchLedigStillinger } from '@/app/brukerprofil-api';
import { TilgjengeligBekreftelseLink } from '@/components/bekreftelse/tilgjengelig-bekreftelse-link';
import Breadcrumbs from '@/components/breadcrumbs/breadcrumbs';
import Egenvurdering from '@/components/egenvurdering/egenvurdering';
import Feil from '@/components/feil';
import SettSprakIDekorator from '@/components/sett-sprak-i-dekorator';
import { HovedsideInnhold, HovedsideRamme } from '@/components/sider/hovedside';
import StyrkloftSkyra from '@/components/skyra/styrkloft-skyra';
import StyrkWidget from '@/components/styrkloft/styrk-widget';
import { BREADCRUMBS_TITLES, BREADCRUMBS_URLS } from '@/lib/breadcrumbs-tekster';
import { hentInnloggingsNivaa } from '@/lib/hent-innloggings-nivaa';
import { hentJobbmuligheterUrl } from '@/lib/hent-jobbmuligheter-url';
import { leggSprakTilEksternUrl } from '@/lib/sprak-avhengig-url';
import { isEnabled } from '@/lib/unleash-is-enabled';
import unleashKeys from '@/unleash-keys';
import type { NextPageProps } from '../../types/next';

interface Props {
    sprak: Sprak;
}

interface SamletInformasjonProps extends Props {
    snapshotPromise: ReturnType<typeof fetchArbeidssoekerregisteretSnapshot>;
    bekreftelserPromise: ReturnType<typeof fetchTilgjengeligeBekreftelser>;
    egenvurderingPromise: ReturnType<typeof fetchTilgjengeligEgenvurdering>;
    brukerprofilPromise: ReturnType<typeof fetchBrukerprofil>;
    skyraPromise: ReturnType<typeof isEnabled>;
}

async function SamletInformasjonServerComponent({
    sprak,
    snapshotPromise,
    bekreftelserPromise,
    egenvurderingPromise,
    brukerprofilPromise,
    skyraPromise,
}: SamletInformasjonProps) {
    const [{ data: snapshotData, error: snapshotError }, { data: innloggingsNivaa }] = await Promise.all([
        snapshotPromise,
        hentInnloggingsNivaa(),
    ]);

    if (snapshotError) {
        return (
            <HovedsideInnhold
                sprak={sprak}
                snapshot={snapshotData}
                innloggingsNivaa={innloggingsNivaa}
                registrerArbeidssokerUrl={leggSprakTilEksternUrl(process.env.REGISTRER_ARBEIDSSOKER_URL!, sprak)}
                oppdaterOpplysningerUrl={leggSprakTilEksternUrl(
                    process.env.REGISTRER_ARBEIDSSOKER_URL!,
                    sprak,
                    'oppdater-opplysninger',
                )}
                error={
                    <Box marginBlock="space-0 space-24">
                        <Feil sprak={sprak} error={snapshotError?.message} />
                    </Box>
                }
            />
        );
    }

    return (
        <HovedsideInnhold
            sprak={sprak}
            snapshot={snapshotData}
            innloggingsNivaa={innloggingsNivaa}
            registrerArbeidssokerUrl={leggSprakTilEksternUrl(process.env.REGISTRER_ARBEIDSSOKER_URL!, sprak)}
            oppdaterOpplysningerUrl={leggSprakTilEksternUrl(
                process.env.REGISTRER_ARBEIDSSOKER_URL!,
                sprak,
                'oppdater-opplysninger',
            )}
            bekreftelse={
                <Suspense fallback={<Loader />}>
                    <TilgjengeligBekreftelseKomponent sprak={sprak} bekreftelserPromise={bekreftelserPromise} />
                </Suspense>
            }
            egenvurdering={
                <Suspense fallback={<Loader />}>
                    <EgenvurderingServerKomponent sprak={sprak} egenvurderingPromise={egenvurderingPromise} />
                </Suspense>
            }
            styrk={
                <Suspense>
                    <StyrkLoftServerKomponent
                        sprak={sprak}
                        brukerprofilPromise={brukerprofilPromise}
                        skyraPromise={skyraPromise}
                        jobbmuligheterUrl={hentJobbmuligheterUrl()}
                    />
                </Suspense>
            }
        />
    );
}

interface BekreftelseProps extends Props {
    bekreftelserPromise: ReturnType<typeof fetchTilgjengeligeBekreftelser>;
}

const TilgjengeligBekreftelseKomponent = async ({ sprak, bekreftelserPromise }: BekreftelseProps) => {
    const { data, error } = await bekreftelserPromise;

    if (error) {
        return null;
    }

    return <TilgjengeligBekreftelseLink tilgjengeligeBekreftelser={data!} sprak={sprak} />;
};

interface EgenvurderingProps extends Props {
    egenvurderingPromise: ReturnType<typeof fetchTilgjengeligEgenvurdering>;
}

const EgenvurderingServerKomponent = async ({ sprak, egenvurderingPromise }: EgenvurderingProps) => {
    const { data } = await egenvurderingPromise;

    if (!data?.grunnlag) {
        return null;
    }

    return (
        <Box marginBlock="space-16">
            <Egenvurdering sprak={sprak} profilering={data.grunnlag} />
        </Box>
    );
};

interface StyrkLoftProps extends Props {
    brukerprofilPromise: ReturnType<typeof fetchBrukerprofil>;
    skyraPromise: ReturnType<typeof isEnabled>;
    jobbmuligheterUrl: string;
}

const StyrkLoftServerKomponent = async ({
    sprak,
    brukerprofilPromise,
    skyraPromise,
    jobbmuligheterUrl,
}: StyrkLoftProps) => {
    const [{ data, error }, erSkyraAktiv] = await Promise.all([brukerprofilPromise, skyraPromise]);

    if (error || !data) {
        return null;
    }

    const harAktiveSoek = data.tjenestestatus === 'AKTIV' && (data.stillingssoek ?? []).length > 0;
    const ledigeStillinger = harAktiveSoek ? (await fetchLedigStillinger()).data : undefined;

    return (
        <>
            {erSkyraAktiv && (
                <StyrkloftSkyra
                    brukerprofil={data}
                    slug={'arbeids-og-velferdsetaten-nav/styrkeloft-eksperimentavslutning'}
                />
            )}
            <StyrkWidget
                sprak={sprak}
                brukerprofil={data}
                ledigeStillinger={ledigeStillinger}
                jobbmuligheterUrl={jobbmuligheterUrl}
            />
        </>
    );
};

export default async function Home({ params }: NextPageProps) {
    const sprak = (await params).lang ?? 'nb';

    if (!erStottetSprak(sprak)) {
        notFound();
    }

    const title = lagHentTekstForSprak(BREADCRUMBS_TITLES, sprak);
    const url = lagHentTekstForSprak(BREADCRUMBS_URLS, sprak);

    // Start all API fetches immediately in parallel before any await
    const snapshotPromise = fetchArbeidssoekerregisteretSnapshot();
    const bekreftelserPromise = fetchTilgjengeligeBekreftelser();
    const egenvurderingPromise = fetchTilgjengeligEgenvurdering();
    const brukerprofilPromise = fetchBrukerprofil();
    const skyraPromise = isEnabled(unleashKeys.BRUK_SKYRA);

    return (
        <HovedsideRamme>
            <SettSprakIDekorator sprak={sprak} />
            <Breadcrumbs
                breadcrumbs={['minside', 'registeret'].map((key) => ({
                    title: title(key),
                    url: url(key),
                }))}
            />
            <Suspense fallback={<Loader />}>
                <SamletInformasjonServerComponent
                    sprak={sprak}
                    snapshotPromise={snapshotPromise}
                    bekreftelserPromise={bekreftelserPromise}
                    egenvurderingPromise={egenvurderingPromise}
                    brukerprofilPromise={brukerprofilPromise}
                    skyraPromise={skyraPromise}
                />
            </Suspense>
        </HovedsideRamme>
    );
}
