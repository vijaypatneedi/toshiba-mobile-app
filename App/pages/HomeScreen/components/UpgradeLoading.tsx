import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Box, Actionsheet, Center, ScrollView } from 'native-base';
import Text from '../../../utils/Text';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { useDispatch, useSelector } from 'react-redux';

const UpgradeLoading = () => {
  const { openUpgradeLoading, fillNumber, openUpgradeModal } = useSelector(state => state.Upgrade);
  const dispatch = useDispatch();
  const maxFill = useRef(parseInt(fillNumber));

  const progressDone = () => {
    if (fillNumber === '100%') {
      dispatch({
        type: 'Upgrade/updateState',
        payload: {
          openUpgradeLoading: false,
          openUpgradeSuccess: true,
        },
      });
    }
  };

  const currentFill = parseInt(fillNumber) > maxFill.current ? parseInt(fillNumber) : maxFill.current;
  if (currentFill > maxFill.current) {
    maxFill.current = currentFill;
  }

  return (
    <View>
      <Actionsheet isOpen={openUpgradeLoading && openUpgradeModal}>
        <Actionsheet.Content>
          <Box w={'100%'}>
            <ScrollView h={580} px={4} mt="8">
              <Text style={styles.title}>升级</Text>
              <Center style={styles.description}>
                <AnimatedCircularProgress
                  size={120}
                  width={10}
                  fill={currentFill}
                  tintColor="#1BAF2D"
                  onAnimationComplete={() => progressDone()}
                  backgroundColor="#fff"
                  duration={0}
                  rotation={0}> 
                  {fill => (
                    <Text
                      style={{
                        color: '#141923',
                        fontSize: 16,
                        fontWeight: '600',
                      }}>
                      {currentFill + '%'}
                    </Text>
                  )}
                </AnimatedCircularProgress>
                <Text style={styles.pending}>设备升级中...</Text>
                <Text style={styles.sourcesOfParticula}>
                </Text>
              </Center>
            </ScrollView>
          </Box>
        </Actionsheet.Content>
      </Actionsheet>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    alignSelf: 'stretch',
    fontSize: 22,
    lineHeight: 32,
    fontWeight: '600',
    color: '#000',
  },
  description: {
    // alignSelf: 'stretch',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    marginTop: 124,
  },
  pending: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    marginTop: 24,
    color: '#000',
  },
  sourcesOfParticula: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#000',
  },
});

export default UpgradeLoading;