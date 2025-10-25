import * as React from "react";
import {  StyleSheet, View, Image, Pressable, SafeAreaView } from "react-native";
import Text from '../../utils/Text';
import { useNavigation } from '@react-navigation/native';
import IconPng from "../../static/image/Icon.png";
import Group from "../../static/image/Group.jpg";
import { Button } from "native-base";
import { useDispatch, useSelector } from 'react-redux';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const StartNetWork = () => {
        const navigation = useNavigation();
        const dispatch = useDispatch();
        const { personFlag } = useSelector(state => state.Distribution);


        return (
                <SafeAreaView style={styles.container}>
                        <View style={styles.pressable}>
                                <View style={styles.navBar}>
                                        <View style={[styles.navBarSmall, styles.navBarSmallFlexBox]}>
                                                <View style={styles.leftControl}>
                                                        <Pressable style={[styles.pressable1, styles.toggleFlexBox]} onPress={() => {
                                                                // if (personFlag === true) {
                                                                //         navigation.navigate('我的', {
                                                                //                 screen: 'Mine',
                                                                //         });
                                                                //         navigation.navigate('HomeMenu')
                                                                // } else {
                                                                //         navigation.navigate('Confirm')
                                                                // }
                                                                navigation.navigate('DeviceSetupScreen')
                                                        }}>
                                                                 <MaterialCommunityIcons
                                                                        name={'chevron-left'}
                                                                        color={'#000'}
                                                                        size={24}
                                                                        />
                                                        </Pressable>
                                                </View>
                                                <View style={styles.text} />
                                        </View>
                                </View>
                                <View style={[styles.view, styles.viewLayout]}>
                                        <View style={styles.child} />
                                        <Text style={styles.text2}>开始配网</Text>
                                </View>
                                <View style={styles.centerStyle}>
                                        <Image style={styles.item} resizeMode="cover" source={Group} />
                                        <Text style={[styles.xxxxx, styles.gm3Typo]}>网关二维码/条形码通常贴在室外机上或者附带的说明书中</Text>
                                </View>
                                <View style={styles.centerStyle}>
                                <Button style={[styles.button3, styles.barLayout]} _text={styles.button1}
                                         onPress={() => {
                                                dispatch({
                                                        type:'Distribution/updateState',
                                                        payload:{
                                                                cameraType:'start'
                                                        }
                                                })
                                                 navigation.navigate('cameraBarCode');
                                                 }}
                                         >扫描</Button>
                                </View>

                        </View>
                </SafeAreaView>
        );
};

const styles = StyleSheet.create({
        viewLayout: {
                width: 'auto',
                position: "absolute"
        },
        cameraPosition: {
                marginTop: -18.5,
                left: "50%",
                top: "50%",
                height: 37,
                backgroundColor: "#000",
                borderRadius: 100,
                overflow: "hidden"
        },
        navBarSmallFlexBox: {
                justifyContent: "space-between",
                alignItems: "center",
                flexDirection: "row",
                alignSelf: "stretch"
        },
        toggleFlexBox: {
                borderRadius: 360,
                alignItems: "center",
                flexDirection: "row"
        },
        titleClr: {
                color: "#141923",
                fontFamily: "Roobert TRIAL"
        },
        valueSpaceBlock: {
                marginLeft: 4,
                flexDirection: "row"
        },
        text1Typo: {
                fontSize: 18,
                lineHeight: 28,
                textAlign: "left"
        },
        gm3Typo: {
                fontSize: 14,
                color: "#141923"
        },
        low1Typo: {
                lineHeight: 12,
                fontSize: 12,
                bottom: 1,
                color: "#6b7583",
                fontWeight: "500",
                fontFamily: "Roobert TRIAL",
                position: "absolute"
        },
        barLayout: {
                height: 48,
                position: "absolute"
        },
        selected1Position: {
                bottom: 0,
                right: 0,
                left: 0,
                position: "absolute"
        },
        time: {
                top: 1,
                letterSpacing: 0,
                lineHeight: 21,
                fontFamily: "SF Pro Text",
                color: "#000005",
                height: 20,
                textAlign: "center",
                fontWeight: "600",
                fontSize: 16,
                width: 54,
                left: 0,
                position: "absolute"
        },
        statusbarTime: {
                borderRadius: 24,
                height: 21,
                width: 54
        },
        leftSide: {
                paddingLeft: 10,
                paddingBottom: 3,
                alignItems: "center",
                justifyContent: "center",
                alignSelf: "stretch",
                flex: 1
        },
        truedepthCamera: {
                marginLeft: -62.5,
                left: "50%",
                top: "50%",
                marginTop: -18.5,
                height: 37,
                backgroundColor: "#000",
                borderRadius: 100,
                overflow: "hidden"
        },
        facetimeCamera: {
                marginLeft: 25.5,
                width: 37,
                left: "50%",
                top: "50%",
                position: "absolute"
        },
        statusbarDynamicisland: {
                width: 125,
                height: 37,
                backgroundColor: "#000",
                borderRadius: 100
        },
        dynamicIsland: {
                alignItems: "center",
                justifyContent: "center",
                alignSelf: "stretch"
        },
        iconMobileSignal: {
                width: 18,
                height: 12
        },
        wifiIcon: {
                width: 17,
                marginLeft: 8,
                height: 12
        },
        statusbarBatteryIcon: {
                width: 27,
                height: 13,
                marginLeft: 8
        },
        signalWifiBattery: {
                flexDirection: "row"
        },
        rightSide: {
                paddingRight: 11,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                alignSelf: "stretch",
                flex: 1
        },
        statusbar: {
                height: 60,
                alignItems: "flex-end",
                justifyContent: "center",
                flexDirection: "row",
                alignSelf: "stretch"
        },
        stepperPadding: {
                height: 12,
                width: 393
        },
        icon: {
                width: 24,
                height: 24,
                overflow: "hidden"
        },
        pressable1: {
                padding: 8,
                justifyContent: "center"
        },
        leftControl: {
                zIndex: 0,
                alignItems: "center",
                flexDirection: "row",
                flex: 1
        },
        text: {
                marginLeft: -16.5,
                top: 10,
                width: 33,
                zIndex: 1,
                height: 24,
                left: "50%",
                alignItems: "center",
                position: "absolute"
        },
        navBarSmall: {
                paddingHorizontal: 10,
                paddingVertical: 2,
                top: 10,
        },
        navBar: {
                paddingBottom: 8,
                width: 393,
                left: 0,
                top: 0,
                position: "absolute"
        },
        title: {
                fontSize: 24,
                lineHeight: 32,
                textAlign: "center",
                fontWeight: "600"
        },
        pm25: {
                textAlign: "left",
                color: "#6b7583",
                fontWeight: "500",
                lineHeight: 24,
                fontFamily: "Roobert TRIAL",
                fontSize: 16
        },
        text1: {
                lineHeight: 28,
                color: "#141923",
                fontFamily: "Roobert TRIAL",
                fontWeight: "600"
        },
        gm3: {
                lineHeight: 20,
                marginLeft: 2,
                textAlign: "left",
                fontWeight: "500",
                fontFamily: "Roobert TRIAL"
        },
        value: {
                alignItems: "baseline"
        },
        temperature: {
                alignItems: "baseline",
                flexDirection: "row"
        },
        separatorIcon: {
                maxHeight: "100%",
                width: 1,
                marginLeft: 12,
                alignSelf: "stretch"
        },
        value1: {
                alignItems: "center"
        },
        humidity: {
                marginLeft: 12,
                alignItems: "baseline",
                flexDirection: "row"
        },
        stats: {
                marginTop: 8,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row"
        },
        airPurifierDetail: {
                alignItems: "center",
                width: 393
        },
        circleIcon: {
                marginTop: -99.42,
                marginLeft: -99.96,
                width: 200,
                height: 200,
                left: "50%",
                top: "50%",
                position: "absolute"
        },
        value2: {
                fontSize: 40,
                letterSpacing: -1,
                lineHeight: 48,
                fontWeight: "700",
                color: "#1baf2d",
                fontFamily: "Roobert TRIAL",
                textAlign: "center"
        },
        value3: {
                marginTop: 4,
                fontSize: 20,
                lineHeight: 28,
                textAlign: "center",
                fontWeight: "600"
        },
        wrapper: {
                marginTop: -39.42,
                marginLeft: -48.96,
                left: "50%",
                top: "50%",
                alignItems: "center",
                position: "absolute"
        },
        airPurifierDial: {
                width: 280,
                height: 280,
                marginTop: 24
        },
        label: {
                textAlign: "left",
                fontWeight: "500",
                lineHeight: 24,
                fontSize: 16
        },
        handleIcon: {
                width: 28,
                height: 28
        },
        toggle: {
                backgroundColor: "#d0d5db",
                paddingLeft: 2,
                paddingTop: 2,
                paddingRight: 16,
                paddingBottom: 2,
                minWidth: 52
        },
        autoWrapper: {
                alignItems: "center",
                alignSelf: "stretch"
        },
        low1: {
                textAlign: "left",
                left: 0
        },
        medium: {
                marginLeft: -22.5,
                left: "50%",
                textAlign: "center"
        },
        turbo: {
                textAlign: "right",
                right: 0
        },
        bar: {
                backgroundColor: "#dde1e4",
                borderRadius: 1000,
                marginTop: -36.5,
                height: 48,
                top: "50%",
                left: 0,
                right: 0
        },
        selected1: {
                backgroundColor: "#002eff",
                borderRadius: 1000,
                top: 0
        },
        thermostatknobIcon: {
                marginTop: -20,
                right: 4,
                width: 40,
                height: 40,
                top: "50%",
                position: "absolute"
        },
        selected: {
                width: 113,
                marginTop: -36.5,
                height: 48,
                top: "50%",
                left: 0
        },
        speedBar: {
                width: 353,
                height: 73,
                marginTop: 24
        },
        wrap3: {
                marginTop: 24,
                alignItems: "center"
        },
        airPurifierWrapper: {
                top: 143,
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                left: 0,
                position: "absolute"
        },
        homePosition: {
                transform: [
                        {
                                rotate: "180deg"
                        }
                ],
                height: 5,
                width: 139,
                bottom: 8,
                marginLeft: 69.5,
                left: "50%",
                backgroundColor: "#000",
                borderRadius: 100,
                position: "absolute"
        },
        homeIndicator: {
                height: 21
        },
        airPurifierBottomSheet: {
                shadowColor: "rgba(18, 18, 23, 0.04)",
                shadowOffset: {
                        width: 0,
                        height: -12
                },
                shadowRadius: 50,
                elevation: 50,
                shadowOpacity: 1,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                backgroundColor: "#f8fafc",
                height: 132,
                justifyContent: "flex-end",
                display: "none",
                alignItems: "center",
                overflow: "hidden"
        },
        d135099421Icon: {
                top: 37,
                left: 191,
                width: 199,
                height: 199,
                display: "none",
                position: "absolute"
        },
        icon1: {
                top: 516,
                left: 2,
                height: 315,
                display: "none",
                width: 393,
                position: "absolute"
        },
        child: {
                top: 20,
                left: 3,
                borderRadius: 4,
                backgroundColor: "#FFC7C8",
                width: 77,
                height: 8,
                position: "absolute"
        },
        text2: {
                color: "#1b1a18",
                fontFamily: "PingFang SC",
                fontSize: 20,
                textAlign: "left",
                fontWeight: "500",
                lineHeight: 32,
                left: 0,
                top: 0,
                position: "absolute"
        },
        view: {
                top: 60,
                left: 40,
                height: 32
        },
        xxxxx: {
                top: 467,
                // left: 116,
                width: 'auto',
                fontFamily: "PingFang SC",
                lineHeight: 24,
                textAlign: "center",
                position: "absolute"
        },
        centerStyle: {
                // flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                // top: 142,
        },
        item: {
                top: 142,
                // left: 40,
                // right:40,
                width: 300,
                height: 300,
                position: "absolute"
        },
        button1: {
                color: "#fff",
                fontFamily: "PingFang SC",
                lineHeight: 28,
                fontWeight: "500",
                fontSize: 18,
        },
        wrap: {
                paddingHorizontal: 8,
                paddingVertical: 0,
                flexDirection: "row"
        },
        button: {
                top: 560,
                // left: 118,
                backgroundColor: "#3763ff",
                width: 160,
                padding: 12,
                borderRadius: 360,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                overflow: "hidden"
        },
        button3: {
                top: 600,
                // left: 118,
                backgroundColor: "#E51F1C",
                width: 160,
                padding: 12,
                borderRadius: 360,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                overflow: "hidden"
        },
        pressable: {
                borderRadius: 48,
                backgroundColor: "#fff",
                width: "100%",
                height: 852,
                overflow: "hidden",
                flex: 1
        },
        container: {
                backgroundColor: "#fff",
                width: "100%",
                height: 852,
                flex: 1
        }
});

export default StartNetWork;
