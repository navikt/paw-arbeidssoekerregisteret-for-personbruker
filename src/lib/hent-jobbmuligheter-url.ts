import { logger } from '@navikt/next-logger';

const FALLBACK_URL = 'https://www.nav.no/jobbmuligheter';

function hentJobbmuligheterUrl() {
    const url = process.env.JOBBMULIGHETER_URL?.trim();
    if (!url) {
        logger.error('JOBBMULIGHETER_URL mangler, bruker fallback-url');
        return FALLBACK_URL;
    }
    return url;
}

export { hentJobbmuligheterUrl };
