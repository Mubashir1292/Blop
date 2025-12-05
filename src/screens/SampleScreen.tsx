import React from 'react';
import { ScrollView } from 'react-native';
import SwitchableInputs from './SwitchableInputs'; // Assuming SwitchableInputs is in the same directory

const SampleScreen = () => {
  return (
    <ScrollView>
      <SwitchableInputs members={['1', '2', '3']} />
    </ScrollView>
  );
};

export default SampleScreen;
