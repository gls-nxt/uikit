import { Button } from '@components/button';
import { Toaster } from '@components/toaster/toaster';
import { useToast } from '@components/use-toast';
import { InfoIcon } from '@icons';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Toast } from './toast';

const meta = {
  args: {},
  argTypes: {
    action: {
      control: 'object',
      description: 'An additional action that can be displayed on the toast.',
      table: {
        category: 'Behavior',
        defaultValue: { summary: 'undefined' },
        type: { summary: 'ToastProps["action"]' },
      },
    },
    allowSwiping: {
      control: 'boolean',
      description:
        'Enable or disable the swipe to close behavior. This should be used consciously as it can affect the UX.',
      table: {
        category: 'Behavior',
        defaultValue: { summary: 'true' },
        type: { summary: 'boolean' },
      },
    },
    className: {
      control: 'text',
      description: 'An additional className for the root of our toast.',
      table: {
        defaultValue: { summary: 'undefined' },
        type: { summary: 'string' },
      },
    },
    close: {
      control: 'boolean',
      description: 'Whether the toast should be closable via a close button.',
      table: {
        category: 'Behavior',
        defaultValue: { summary: 'true' },
        type: { summary: 'boolean' },
      },
    },
    'data-testid': {
      control: 'text',
      description: 'Sets a `data-testid` attribute to the toast for testing purposes.',
      table: {
        category: 'Testing',
        defaultValue: { summary: 'undefined' },
        type: { summary: 'string' },
      },
    },
    description: {
      control: 'text',
      description: 'The description of the toast.',
      table: {
        type: { summary: 'React.ReactNode' },
      },
    },
    duration: {
      control: 'number',
      description: 'The lifetime duration of the toast in milliseconds`.',
      table: {
        category: 'Behavior',
        defaultValue: { summary: '5000' },
        type: { summary: 'number' },
      },
    },
    id: {
      control: false,
    },
    prefix: {
      control: 'text',
      description: 'The prefix of the toast.',
      table: {
        category: 'Content',
        defaultValue: { summary: 'undefined' },
        type: { summary: 'React.ReactNode' },
      },
    },
    preserve: {
      control: 'boolean',
      description: 'Whether the toast should be dismissed automatically.',
      table: {
        category: 'Behavior',
        defaultValue: { summary: 'false' },
        type: { summary: 'boolean' },
      },
    },
    title: {
      control: 'text',
      description: 'The title of the toast.',
      table: {
        type: { summary: 'React.ReactNode' },
      },
    },
  },
  component: Toast,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/rUvwRrvXRta7egY4ju7JQm/Unity-Design-System?m=auto&node-id=3338-7960',
    },
    docs: {
      description: {
        component: 'The Toast component is used to display a toast message to the user.',
      },
      story: {
        iframeHeight: 400,
        inline: false,
      },
    },
    layout: 'padded',
  },
  title: 'Components/Toast',
} satisfies Meta<typeof Toast>;

export default meta;

type Story = StoryObj<typeof Toast>;

const Template: Story = {
  render: function ToastStory(args) {
    const { toast } = useToast();

    return (
      <div>
        <Toaster />
        <Button onClick={() => toast(args)}>Show toast</Button>
      </div>
    );
  },
};

export const Default: Story = {
  ...Template,
  args: {
    action: {
      altText: 'Undo',
      label: 'Undo',
      onClick: () => console.log('Undo'),
    },
    close: true,
    description: 'This is a toast message description',
    title: 'This is a toast message',
  },
};

export const WithPrefix: Story = {
  ...Template,
  args: {
    close: true,
    description: 'This is a toast message description',
    prefix: <InfoIcon aria-hidden="true" size="md" />,
    title: 'This is a toast message',
  },
};

export const PromiseToast: Story = {
  render: function PromiseToastStory() {
    const { toast } = useToast();

    const promise = () =>
      new Promise((resolve) => setTimeout(() => resolve({ title: 'Success' }), 2000));

    return (
      <div>
        <Toaster />
        <Button
          onClick={() =>
            toast.promise(promise(), {
              error: { title: 'Error' },
              pending: {
                description: 'You can add all properties to each state',
                title: 'Loading...',
              },
              success: {
                action: {
                  altText: 'Undo',
                  label: 'Undo',
                  onClick: () => console.log('Undo'),
                },
                description: '',
                title: 'This was a Success',
              },
            })
          }
        >
          Show toast
        </Button>
      </div>
    );
  },
};
