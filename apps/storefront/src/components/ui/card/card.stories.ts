import type { Meta, StoryObj } from '@storybook/svelte';
import Card from './card.svelte';

const meta = {
  title: 'UI/Card',
  component: Card,
  tags: ['autodocs'],
} satisfies Meta<Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    class: 'w-[350px] p-6',
  },
};

export const Narrow: Story = {
  args: {
    class: 'w-[250px] p-4',
  },
};

export const Wide: Story = {
  args: {
    class: 'w-[500px] p-6',
  },
};
