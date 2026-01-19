export interface MockProduct {
    name: string;
    slug: string;
    description: string;
    price: number;
    sku: string;
    facets: string[];
    featuredAsset: string;
}

export const createMockProduct = (overrides: Partial<MockProduct> = {}): MockProduct => {
    return {
        name: "Standard Widget",
        slug: "standard-widget",
        description: "A high-quality widget for all your needs.",
        price: 1999,
        sku: "WIDGET-001",
        facets: ["Widget", "General"],
        featuredAsset: "widget.jpg",
        ...overrides,
    };
};

export const noodleProduct = createMockProduct({
    name: "Spicy Miso Ramen",
    slug: "spicy-miso-ramen",
    description: "Rich pork broth with spicy miso paste, topped with chashu pork, bamboo shoots, and green onions.",
    price: 1450,
    sku: "NDL-MISO-001",
    facets: ["Noodles", "Soup", "Spicy"],
    featuredAsset: "ramen-miso.jpg",
});

export const teaProduct = createMockProduct({
    name: "Imperial Earl Grey",
    slug: "imperial-earl-grey",
    description: "Premium black tea infused with pure bergamot oil from Calabria.",
    price: 2400,
    sku: "TEA-BLK-EARL",
    facets: ["Tea", "Black Tea", "Premium"],
    featuredAsset: "tea-earl-grey.jpg",
});
