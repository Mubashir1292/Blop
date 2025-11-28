import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const MyIcon = () => {
  return (
    <View>
      <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width={24} height={24}>
        <Path
          fillRule="evenodd"
          d="M10.5 6a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm0 6a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm0 6a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z"
          clipRule="evenodd"
        />
      </Svg>
    </View>
  );
};

export default MyIcon;
