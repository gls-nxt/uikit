import Typography from '@components/typography';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Spinner } from './spinner';

const meta = {
  argTypes: {},
  component: Spinner,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/rUvwRrvXRta7egY4ju7JQm/Unity-Design-System?node-id=3310-42844&t=RsEZk5ynTtwz1GZg-4',
    },
    docs: {
      description: {
        component:
          'Spinners are animated indicators used to show that a process or action is currently in progress.',
      },
    },
    layout: 'padded',
  },
  title: 'Components/Spinner',
} satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: function Render(args) {
    const sizes = ['xl', 'lg', 'md', 'sm', 'xs'] as const;

    return (
      <div
        style={{
          alignItems: 'center',
          display: 'grid',
          gap: '16px',
          gridTemplateColumns: 'repeat(5, max-content)',
          justifyItems: 'center',
        }}
      >
        {sizes.map((size) => (
          <Typography color="muted" key={size} size={4}>
            {size}
          </Typography>
        ))}
        {sizes.map((size) => (
          <Spinner key={size} {...args} size={size} />
        ))}
      </div>
    );
  },
};

export const Colors: Story = {
  render: function Render(args) {
    const colors = ['primary', 'success', 'warning', 'muted', 'inverted'] as const;

    return (
      <div
        style={{
          alignItems: 'center',
          display: 'grid',
          gap: '16px',
          gridTemplateColumns: 'repeat(6, max-content)',
          justifyItems: 'center',
        }}
      >
        {colors.map((color) => (
          <Typography color="muted" key={color} size={4}>
            {color}
          </Typography>
        ))}
        {colors.map((color) => (
          <div
            key={color}
            style={{
              backgroundColor:
                color === 'inverted' ? 'var(--unity-color-surface-brand-strong)' : 'transparent',
              padding: '10px',
            }}
          >
            <Spinner key={color} {...args} color={color} />
          </div>
        ))}
      </div>
    );
  },
};
