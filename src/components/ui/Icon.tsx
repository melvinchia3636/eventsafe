import { Icon as Iconify, type IconProps } from "@iconify/react";

export type AppIconProps = Omit<IconProps, "icon"> & {
  icon: string;
  className?: string;
};

export function Icon({ icon, className = "h-4 w-4", ...props }: AppIconProps) {
  return <Iconify icon={icon} className={className} aria-hidden="true" {...props} />;
}
