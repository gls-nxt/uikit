import { cx } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { Typography } from '../typography';
import styles from './alert.module.css';

export type AlertTitleProps = ComponentPropsWithoutRef<typeof Typography>;

export const AlertTitle = ({
  children,
  className,
  color,
  fontWeight = 'medium',
  size = 3,
  ...props
}: AlertTitleProps) => (
  <Typography
    className={cx(color ? undefined : styles.alertTitle, className)}
    color={color}
    fontWeight={fontWeight}
    size={size}
    {...props}
  >
    {children}
  </Typography>
);

AlertTitle.displayName = 'AlertTitle';
