export interface MockHero {
    title: string;
    subtitle: string;
    ctaText: string;
    ctaLink: string;
    backgroundImage: string;
    theme: "warm" | "cool" | "neutral";
}

export const createMockHero = (overrides: Partial<MockHero> = {}): MockHero => {
    return {
        title: "Welcome to Our Store",
        subtitle: "The best products for you",
        ctaText: "Shop Now",
        ctaLink: "/products",
        backgroundImage: "hero-default.jpg",
        theme: "neutral",
        ...overrides,
    };
};

export const noodleHero = createMockHero({
    title: "Authentic Flavors of Japan",
    subtitle: "Hand-crafted noodles and rich broths delivered to your door.",
    ctaText: "Order Ramen",
    ctaLink: "/category/noodles",
    backgroundImage: "hero-ramen-shop.jpg",
    theme: "warm",
});

export const teaHero = createMockHero({
    title: "Tranquility in Every Cup",
    subtitle: "Rare teas sourced directly from artisanal growers.",
    ctaText: "Explore Teas",
    ctaLink: "/category/tea",
    backgroundImage: "hero-tea-garden.jpg",
    theme: "cool",
});
