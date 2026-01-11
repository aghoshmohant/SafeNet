import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo'; // Import Entypo for the profile icon

const TabBar = ({ state, descriptors, navigation }) => {
    const icons = {
        home: (props) => <AntDesign name="home" size={24} {...props} />,
        profile: (props) => <Entypo name="user" size={24} {...props} />, // Changed to "user" for profile
        disaster: (props) => <AntDesign name="warning" size={24} {...props} />, // Changed to "warning" for disaster
    };

    const primaryColor = '#0891b2';
    const gryColor = '#737373';

    return (
        <View style={styles.tabbar}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const label =
                    options.tabBarLabel !== undefined
                        ? options.tabBarLabel
                        : options.title !== undefined
                        ? options.title
                        : route.name;

                // Skip rendering for these routes
                if (['_sitemap', '+not-found'].includes(route.name)) return null;

                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name, route.params);
                    }
                };

                const onLongPress = () => {
                    navigation.emit({
                        type: 'tabLongPress',
                        target: route.key,
                    });
                };

                return (
                    <TouchableOpacity
                        key={route.name}
                        style={styles.tabbaritem}
                        accessibilityState={isFocused ? { selected: true } : {}}
                        accessibilityLabel={options.tabBarAccessibilityLabel}
                        testID={options.tabBarButtonTestID}
                        onPress={onPress}
                        onLongPress={onLongPress}
                    >
                        {
                        icons[route.name]({
                            color: isFocused ? primaryColor : gryColor
                        })
                        }
                        <Text
                            style={{
                                color: isFocused ? primaryColor : gryColor,
                                fontSize: 11,
                            }}
                        >
                            {label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    tabbar: {
        position: 'absolute',
        bottom: 25,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center', // Fixed typo
        backgroundColor: 'white', // Fixed typo
        marginHorizontal: 20,
        paddingVertical: 15, // Fixed typo
        borderRadius: 25,
        borderCurve: 'continuous',
        shadowColor: 'black', // Fixed typo
        shadowOffset: { width: 0, height: 10 },
        shadowRadius: 10, // Fixed typo
        shadowOpacity: 0.1, // Fixed typo
    },
    tabbaritem: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default TabBar;