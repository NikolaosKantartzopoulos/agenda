export const enMessages = {
    common: {
        search: 'Search…',
        optional: 'Optional',
        total: 'Total',
    },
    teams: {
        usernamePlaceholder: 'Username',
        inviteNotePlaceholder: 'Note (optional)',
        teamNamePlaceholder: 'Team name',
    },
    settings: {
        displayNamePlaceholder: 'Display name',
    },
    finances: {
        categoryNameExample: 'e.g. supermarket',
        categoryUtilitiesExample: 'e.g. utilities',
        subcategoryNameExample: 'e.g. groceries (Lidl)',
        subcategoryMarketExample: 'e.g. supermarket',
    },
    calendar: {
        optionalLocationPlaceholder: 'Location',
    },
    targets: {
        descriptionExample: 'e.g. daily meditation, read 20 pages…',
    },
    recipes: {
        ingredientsPlaceholder: '### Ingredients\n- 1 cup flour\n- ...',
        stepsPlaceholder: '### Steps\n1. Preheat the oven…',
    },
    seasonalProduce: {
        title: 'Seasonal Produce',
        fruits: 'Fruits',
        vegetables: 'Vegetables',
        herbs: 'Herbs',
        nuts: 'Nuts',
        all: 'All',
        noItems: 'No items found in the current window.',
        inSeasonNow: 'In season now',
        upcoming: 'Upcoming',
        climateNote: 'Seasons are approximate for Greek climate.',
        emojiExample: 'e.g. 🍓',
    },
} as const;

type DeepStringRecord<T> = {
    [K in keyof T]: T[K] extends object ? DeepStringRecord<T[K]> : string;
};

export type Messages = DeepStringRecord<typeof enMessages>;

type NestedKeyOf<T, Prefix extends string = ''> = T extends object
    ? {
          [K in keyof T & string]: T[K] extends object
              ? NestedKeyOf<T[K], Prefix extends '' ? K : `${Prefix}.${K}`>
              : Prefix extends '' ? K : `${Prefix}.${K}`;
      }[keyof T & string]
    : never;

export type MessageKey = NestedKeyOf<typeof enMessages>;
