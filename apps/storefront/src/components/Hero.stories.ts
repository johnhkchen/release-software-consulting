import type { Meta, StoryObj } from '@storybook/svelte';
import Hero from './Hero.svelte';
import { noodleHero, teaHero } from '../../.storybook/data/heroes';

const meta = {
    title: 'Components/Hero',
    component: Hero,
    argTypes: {
        theme: {
            control: 'select',
            options: ['warm', 'cool', 'neutral'],
        },
    },
} satisfies Meta<Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoodleShop: Story = {
    args: noodleHero,
};

export const TeaEmporium: Story = {
    args: teaHero,
};

export const NeutralDefault: Story = {
    args: {
        title: "Generic Store",
        subtitle: "We sell things.",
        ctaText: "Browse",
        ctaLink: "/browse",
        backgroundImage: "placeholder.jpg",
        theme: 'neutral', // explicitly set
    },
};
