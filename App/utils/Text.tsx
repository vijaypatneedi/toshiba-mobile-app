import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useEffect } from 'react';
import { Text as CustomText } from 'react-native';

const Text: React.FC = (props) => {
  const { style } = props;
  const [fontSize, setFontSize] = useState(16); 
  const [temp, setTemp] = useState(false);

  const getAccord = async () => {
    try {
      const value = await AsyncStorage.getItem('CareF');
   
      
      setTemp(value === 'true');
      return value;
    } catch (error) {
      // Handle error retrieving data
    }
  };

  useEffect(() => {
    getAccord();
  }, []);

  // Helper function to extract fontSize from the style (could be array or object)
  const getFontSizeFromStyle = (style) => {
    if (Array.isArray(style)) {
      // Merge the array into a single object and check for fontSize
      const mergedStyle = Object.assign({}, ...style);
      return mergedStyle.fontSize || 16;
    }
    return style?.fontSize || 16;
  };

  // Set fontSize based on whether temp is true or false
  useEffect(() => {
    const extractedFontSize = getFontSizeFromStyle(style);
    setFontSize(extractedFontSize + (temp ? 4 : 0));
  }, [temp, style]);

  const updatedStyle = [{ ...(Array.isArray(style) ? Object.assign({}, ...style) : style), fontSize }];

  return (
    <CustomText style={updatedStyle} allowFontScaling={false} >{props.children}</CustomText>
  );
}; 

export default Text;
