import {VStack} from 'native-base';
import React from 'react';
import {Pressable} from 'react-native';
import ArrowA from './ArrowA';
import ArrowD from './ArrowD';
import ButtonA from './ButtonA';
import GestureB from './GestureB.svg';
import TextA from './TextA';
import GestureD from './GestureD.svg';
import TextB from './TextB.svg';
import TextC from './TextC.svg';
import TextD from './TextD.svg';
import GestureF from './GestureF.svg';
import {useDispatch} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

const renderText = step => {
  switch (step) {
    case 1:
      return <TextA />;
    case 2:
      return <TextB />;
    case 3:
      return <TextC />;
    case 4:
      return <TextD />;
    default:
      return <></>;
  }
};

const TooltipComponent = ({
  isFirstStep,
  isLastStep,
  handleNext,
  handlePrev,
  handleStop,
  currentStep,
}) => {
  const dispatch = useDispatch();
  const handleNextStep = () => {
    AsyncStorage.setItem('newTourGuide', JSON.stringify(true));
    if (currentStep?.order === 3) {
      dispatch({
        type: 'Control/updateState',
        payload: {tabIndex: 1},
      });
      setTimeout(() => {
        handleNext();
      }, 200);
      return;
    }
    if (isLastStep) {
      handleStop();
      dispatch({
        type:'Control/updateState',
        payload:{
          isTourActive:false,
          tabIndex:0,
        }
      })
    } else {
      handleNext();
    }
  };
  return (
    <VStack justifyContent={'center'} alignItems={'center'}>
      {currentStep?.order < 4 && <ArrowA />}
      {currentStep?.order === 2 && <GestureB />}
      {currentStep?.order === 4 && <GestureD style={{marginTop:-20}}/>}
      {renderText(currentStep?.order)}
      <Pressable
        style={{alignSelf: currentStep?.order === 5 ? 'flex-end' : 'center',marginTop:5,padding:currentStep?.order === 5? 10:40, paddingTop: currentStep?.order === 5? 20:40}}
        onPress={handleNextStep}>
        <ButtonA />
      </Pressable>
      {currentStep?.order === 5 && <GestureF style={{marginTop:-20}}/>}
      {currentStep?.order === 4 && <ArrowD  style={{marginTop:-10}}/>}
    </VStack>
  );
};

export default TooltipComponent;
