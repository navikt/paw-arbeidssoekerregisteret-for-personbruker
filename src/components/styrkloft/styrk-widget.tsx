'use client';

import type { Sprak } from '@navikt/arbeidssokerregisteret-utils';
import { useMemo, useReducer, useState } from 'react';
import { SWRConfig } from 'swr';
import useSWRImmutable from 'swr/immutable';
import { initialStyrkState, reducer } from '@/components/styrkloft/reducer';
import StyrkLoft from '@/components/styrkloft/styrk-loft';
import byggStillingssoekPayload from '@/lib/bygg-stillingssoek-payload';
import type { Brukerprofil, LedigeStillinger, Tjenestestatus } from '@/model/brukerprofil';
import type { StillingsSoekPayload } from '@/model/stillings-soek';

interface Props {
    sprak: Sprak;
    brukerprofil: Brukerprofil;
    ledigeStillinger?: LedigeStillinger;
    jobbmuligheterUrl?: string;
}

function fetcher(path: string, body: any) {
    return fetch(path, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    }).then((response) => {
        if (!response.ok) {
            throw new Error(response.statusText);
        }
        return;
    });
}

const swrFetcher = (url: string) => {
    return fetch(url).then((response) => {
        if (!response.ok) {
            throw new Error(response.statusText);
        }
        return response.json();
    });
};

const LEDIGE_STILLINGER_URL = `${process.env.NEXT_PUBLIC_BASE_PATH}/api/brukerprofil/ledigestillinger`;

const useOnFetchStillinger = () => {
    return useSWRImmutable(LEDIGE_STILLINGER_URL, swrFetcher, {
        suspense: true,
        revalidateOnMount: true,
    });
};

function StyrkWidget(props: Props) {
    // Serverdata gjelder bare det opprinnelige søket. Etter at brukeren lagrer et nytt søk
    // skal vi ikke vise gamle resultater mens nye hentes.
    const [brukFallback, settBrukFallback] = useState(true);
    const fallback = useMemo(
        () => (brukFallback && props.ledigeStillinger ? { [LEDIGE_STILLINGER_URL]: props.ledigeStillinger } : {}),
        [brukFallback, props.ledigeStillinger],
    );

    const onSubmitTjenesteStatus = (status: Tjenestestatus) => {
        return fetcher(`${process.env.NEXT_PUBLIC_BASE_PATH}/api/brukerprofil/tjenestestatus`, {
            tjenestestatus: status,
        });
    };

    const onSubmitStillingsSoek = (val: StillingsSoekPayload) => {
        settBrukFallback(false);
        return fetcher(
            `${process.env.NEXT_PUBLIC_BASE_PATH}/api/brukerprofil/stillingsoek`,
            byggStillingssoekPayload(val),
        );
    };

    const [state, dispatch] = useReducer(reducer, props.brukerprofil, initialStyrkState);

    return (
        <SWRConfig value={{ fallback }}>
            <StyrkLoft
                sprak={props.sprak}
                jobbmuligheterUrl={props.jobbmuligheterUrl}
                useOnFetchStillinger={useOnFetchStillinger}
                onSubmitStillingsSoek={onSubmitStillingsSoek}
                onSubmitTjenestestatus={onSubmitTjenesteStatus}
                state={state}
                dispatch={dispatch}
            />
        </SWRConfig>
    );
}

export default StyrkWidget;
