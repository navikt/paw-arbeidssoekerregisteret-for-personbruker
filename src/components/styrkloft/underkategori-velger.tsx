import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, XMarkIcon } from '@navikt/aksel-icons';
import { lagHentTekstForSprak, type Sprak } from '@navikt/arbeidssokerregisteret-utils';
import { ActionMenu, Box, Button, Chips, ErrorMessage, HStack } from '@navikt/ds-react';
import { useEffect, useId, useRef, useState } from 'react';
import { alfabetiskSortering } from '@/lib/hent-yrkeskategorier';
import { loggUnderkategoriFilter } from '@/lib/tracking';

type SavedState = {
    [key: string]: {
        [key: string]: boolean;
    };
};

type Options = { navn: string; underKategorier: { navn: string }[] }[];

interface Props {
    triggerText: string;
    options: Options;
    values: string[];
    onChange: (values: string[]) => void;
    sprak: Sprak;
    showError: boolean;
    errorMessage: string;
}

function hentAktiveKategorier(options: any[], aktivNode: string | null) {
    if (aktivNode === null) {
        return options;
    }

    const underKategorier = options.find((o) => o.navn === aktivNode)?.underKategorier;
    return underKategorier ?? options;
}

function hentVelgAlleChecked(savedState: SavedState, aktivNode: string) {
    const vals = Object.values(savedState[aktivNode]);

    if (vals.every((val) => val)) {
        return true;
    } else if (vals.some((val) => val)) {
        return 'indeterminate';
    } else {
        return false;
    }
}

function getUiState(options: Options, savedValues: string[]): SavedState {
    return options.reduce((acc, opt) => {
        acc[opt.navn] = opt.underKategorier!.reduce(
            (res, kat) => {
                res[kat.navn] = savedValues.includes(kat.navn);
                return res;
            },
            {} as { [key: string]: boolean },
        );
        return acc;
    }, {} as SavedState);
}

function uiStateToValues(savedState: SavedState): string[] {
    return Object.values(savedState).flatMap((underKategorier) => {
        return Object.keys(underKategorier).filter((key) => underKategorier[key]);
    });
}

function uiStateToChips(savedState: SavedState): string[] {
    return Object.keys(savedState)
        .reduce((res, key) => {
            if (Object.values(savedState[key]).every((underKategori) => underKategori)) {
                return res.concat(key);
            } else {
                const aktiveUnderKategorier = Object.keys(savedState[key]).filter(
                    (underKategori) => savedState[key][underKategori],
                );

                return res.concat(aktiveUnderKategorier);
            }
        }, [] as string[])
        .sort(alfabetiskSortering);
}

function toggleOffChip(savedState: SavedState, kategori: string): SavedState {
    if (savedState[kategori]) {
        const newState = Object.keys(savedState[kategori]).reduce((acc, key) => {
            return { ...acc, [key]: false };
        }, {});
        return { ...savedState, [kategori]: newState };
    } else {
        return Object.keys(savedState).reduce((acc, key) => {
            const newState = Object.keys(savedState[key]).reduce((acc, underKategori) => {
                const value = underKategori === kategori ? false : savedState[key][underKategori];
                return { ...acc, [underKategori]: value };
            }, {});
            return { ...acc, [key]: newState };
        }, {});
    }
}

const TEKSTER = {
    nb: {
        tilbake: 'Tilbake',
        lukk: 'Lukk',
        velgAlle: 'Velg alle',
    },
    nn: {
        tilbake: 'Tilbake',
        lukk: 'Lukk',
        velgAlle: 'Vel alle',
    },
    en: {
        tilbake: 'Back',
        lukk: 'Close',
        velgAlle: 'Select all',
    },
};

function UnderkategoriVelger(props: Props) {
    const { triggerText, options, values, onChange, showError, errorMessage } = props;
    const [aktivNode, settAktivNode] = useState<string | null>(null);
    const id = useId();
    const errorId = useId();
    const forsteMenypunktRef = useRef<HTMLDivElement>(null);

    // Når visningen i menyen byttes, forsvinner menypunktet som hadde fokus.
    // Flytt fokus til første menypunkt i ny visning, ellers lukkes menyen.
    // biome-ignore lint/correctness/useExhaustiveDependencies: effekten skal kjøre når visningen (aktivNode) byttes
    useEffect(() => {
        forsteMenypunktRef.current?.focus();
    }, [aktivNode]);

    const tekst = lagHentTekstForSprak(TEKSTER, props.sprak);
    const aktiveKategorier = hentAktiveKategorier(options, aktivNode);
    const uiState = getUiState(options, values);

    return (
        <>
            <HStack align="start">
                <ActionMenu
                    onOpenChange={(open) => {
                        if (!open) {
                            settAktivNode(null);
                        }
                    }}
                >
                    <ActionMenu.Trigger>
                        <Box asChild flexShrink="0" height="fit-content" marginBlock="space-0 space-8">
                            <Button
                                id={id}
                                variant="secondary"
                                size={'small'}
                                icon={<ChevronDownIcon aria-hidden />}
                                iconPosition="right"
                                data-color={showError ? 'danger' : undefined}
                                aria-invalid={showError}
                                aria-describedby={showError ? errorId : undefined}
                            >
                                {triggerText}
                            </Button>
                        </Box>
                    </ActionMenu.Trigger>
                    <ActionMenu.Content>
                        {aktivNode !== null && (
                            <>
                                <ActionMenu.Item
                                    ref={forsteMenypunktRef}
                                    onSelect={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        settAktivNode(null);
                                        loggUnderkategoriFilter({ aktivitet: 'Trykker på Tilbake' });
                                    }}
                                >
                                    <ChevronLeftIcon aria-hidden fontSize="1.5rem" /> {tekst('tilbake')}
                                </ActionMenu.Item>
                                <ActionMenu.Divider />
                                <ActionMenu.CheckboxItem
                                    checked={hentVelgAlleChecked(uiState, aktivNode)}
                                    onCheckedChange={(checked) => {
                                        const newState = Object.keys(uiState[aktivNode]).reduce(
                                            (acc, key) => {
                                                acc[key] = checked;
                                                return acc;
                                            },
                                            {} as { [key: string]: boolean },
                                        );
                                        const newUIState = { ...uiState, [aktivNode]: newState };
                                        onChange(uiStateToValues(newUIState));
                                        loggUnderkategoriFilter({
                                            aktivitet: checked ? 'Trykker på velg alle' : 'Trykker på fjern alle',
                                        });
                                    }}
                                >
                                    {tekst('velgAlle')}
                                </ActionMenu.CheckboxItem>
                            </>
                        )}

                        {aktiveKategorier.map((kat: any, index: number) => {
                            const harUnderkategorier =
                                Array.isArray(kat.underKategorier) && kat.underKategorier.length > 0;
                            const checked = harUnderkategorier
                                ? hentVelgAlleChecked(uiState, kat.navn)
                                : uiState[aktivNode!][kat.navn];
                            return (
                                <ActionMenu.CheckboxItem
                                    key={kat.navn}
                                    ref={aktivNode === null && index === 0 ? forsteMenypunktRef : undefined}
                                    checked={checked}
                                    onCheckedChange={(checked) => {
                                        if (harUnderkategorier) {
                                            settAktivNode(kat.navn);
                                            loggUnderkategoriFilter({ aktivitet: 'Trykker på hovedkategori' });
                                        } else {
                                            const newState = {
                                                ...uiState,
                                                [aktivNode!]: { ...uiState[aktivNode!], [kat.navn]: checked },
                                            };
                                            onChange(uiStateToValues(newState));
                                            loggUnderkategoriFilter({ aktivitet: 'Trykker på underkategori' });
                                        }
                                    }}
                                >
                                    <HStack justify="space-between" wrap={false} flexGrow="1">
                                        {kat.navn}
                                        {harUnderkategorier && <ChevronRightIcon aria-hidden fontSize="1.5rem" />}
                                    </HStack>
                                </ActionMenu.CheckboxItem>
                            );
                        })}
                        {Boolean(aktivNode) && (
                            <>
                                <ActionMenu.Divider />
                                <ActionMenu.Item
                                    onSelect={() => {
                                        settAktivNode(null);
                                        loggUnderkategoriFilter({ aktivitet: 'Trykker på Lukk' });
                                    }}
                                >
                                    <XMarkIcon aria-hidden fontSize="1.5rem" />
                                    {tekst('lukk')}
                                </ActionMenu.Item>
                            </>
                        )}
                    </ActionMenu.Content>
                </ActionMenu>

                <Box asChild marginInline="space-8 space-0">
                    <Chips>
                        {uiStateToChips(uiState).map((c) => (
                            <Chips.Removable
                                data-color="neutral"
                                key={c}
                                onClick={() => {
                                    onChange(uiStateToValues(toggleOffChip(uiState, c)));
                                    loggUnderkategoriFilter({ aktivitet: 'Trykker på Chips' });
                                }}
                            >
                                {c}
                            </Chips.Removable>
                        ))}
                    </Chips>
                </Box>
            </HStack>
            {showError && (
                <ErrorMessage id={errorId} size={'small'} showIcon={true} role="alert">
                    {errorMessage}
                </ErrorMessage>
            )}
        </>
    );
}

export default UnderkategoriVelger;
