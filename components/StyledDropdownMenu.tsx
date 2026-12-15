import React from "react";
import { StyleSheet } from "react-native";
import { Button, Menu as PaperMenu } from "react-native-paper";

import { Colors, Metrics } from "../theme";

type MenuProps = React.ComponentProps<typeof PaperMenu>;
type ButtonProps = React.ComponentProps<typeof Button>;

const styleAnchor = (anchor: MenuProps["anchor"]) => {
  if (!React.isValidElement<ButtonProps>(anchor) || anchor.type !== Button) {
    return anchor;
  }

  const hasIcon = Boolean(anchor.props.icon);

  return React.cloneElement(anchor, {
    icon: anchor.props.icon ?? "chevron-down",
    style: [anchor.props.style, styles.anchor],
    contentStyle: [
      styles.anchorContent,
      anchor.props.contentStyle,
      !hasIcon && styles.trailingIcon,
    ],
    labelStyle: [anchor.props.labelStyle, styles.anchorLabel],
  });
};

const StyledDropdownMenu = Object.assign(
  (props: MenuProps) => (
    <PaperMenu
      {...props}
      anchor={styleAnchor(props.anchor)}
      contentStyle={[styles.content, props.contentStyle]}
      elevation={props.elevation ?? 3}
    />
  ),
  { Item: PaperMenu.Item }
);

const styles = StyleSheet.create({
  content: {
    backgroundColor: Colors.background,
    borderColor: Colors.border,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: Metrics.x1,
  },
  anchor: {
    borderColor: Colors.border,
    borderRadius: 12,
  },
  anchorContent: {
    minHeight: 48,
    paddingHorizontal: Metrics.x3,
  },
  anchorLabel: {
    flexShrink: 1,
    textAlign: "left",
  },
  trailingIcon: {
    flexDirection: "row-reverse",
  },
});

export { StyledDropdownMenu };
