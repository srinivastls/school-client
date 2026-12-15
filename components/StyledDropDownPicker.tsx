import React from "react";
import DropDownPicker, {
  type DropDownPickerProps,
  type ValueType,
} from "react-native-dropdown-picker";

import { dropDownPickerStyles } from "../theme/dropdownStyles";

const StyledDropDownPicker = <T extends ValueType,>(
  props: DropDownPickerProps<T>
) => (
  <DropDownPicker
    {...props}
    style={[props.style, dropDownPickerStyles.field]}
    dropDownContainerStyle={[
      props.dropDownContainerStyle,
      dropDownPickerStyles.menu,
    ]}
    modalContentContainerStyle={[
      props.modalContentContainerStyle,
      dropDownPickerStyles.menu,
    ]}
    textStyle={[props.textStyle, dropDownPickerStyles.text]}
    placeholderStyle={[
      props.placeholderStyle,
      dropDownPickerStyles.placeholder,
    ]}
    listItemContainerStyle={[
      props.listItemContainerStyle,
      dropDownPickerStyles.listItem,
    ]}
    listItemLabelStyle={[
      props.listItemLabelStyle,
      dropDownPickerStyles.text,
    ]}
    selectedItemContainerStyle={[
      props.selectedItemContainerStyle,
      dropDownPickerStyles.selectedItem,
    ]}
    selectedItemLabelStyle={[
      props.selectedItemLabelStyle,
      dropDownPickerStyles.selectedItemText,
    ]}
  />
);

export default StyledDropDownPicker;
