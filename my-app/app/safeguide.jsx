import { Image, StyleSheet, Text, View, TextInput, ScrollView } from 'react-native';
import React, { useState } from 'react';
import ScreenWrapper from '../components/ScreenWrapper';
import { StatusBar } from 'expo-status-bar';
import { hp, wp } from '../helper/common';
import BackButton from '../components/BackButton';
import { useRouter } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';

const safeGuide = {
  "Choking": { icon: 'hands-helping', tips: [
    "Encourage the person to cough forcefully",
    "Perform abdominal thrusts if unable to breathe",
    "For infants, give back slaps and chest thrusts",
    "Seek emergency help if unconscious",
    "Ensure food is cut into small pieces to prevent choking"
  ]},
  "Poisoning": { icon: 'skull-crossbones', tips: [
    "Identify the substance and seek medical help",
    "Do not induce vomiting unless instructed",
    "Move to fresh air if inhaled poison",
    "Wash affected skin with soap and water",
    "Store chemicals away from children"
  ]},
  "Fractures": { icon: 'bone', tips: [
    "Keep the injured limb immobilized",
    "Apply ice packs to reduce swelling",
    "Seek medical assistance immediately",
    "Use a splint to stabilize the area",
    "Avoid putting weight on the suspected fracture"
  ]},
  "Burns": { icon: 'fire', tips: [
    "Cool the burn with running water for 10 minutes",
    "Cover with a sterile, non-stick dressing",
    "Do not apply creams or oils",
    "Do not pop blisters",
    "Seek medical help for severe burns"
  ]},
  "Electric Shock": { icon: 'bolt', tips: [
    "Turn off the power source before touching the victim",
    "Call emergency services immediately",
    "Do not touch the person if they are in contact with electricity",
    "Perform CPR if unresponsive and not breathing",
    "Cover burns with a sterile bandage"
  ]},
  "Heatstroke": { icon: 'sun', tips: [
    "Move the person to a cool, shaded area",
    "Loosen or remove excess clothing",
    "Apply cool, wet cloths to the skin",
    "Encourage small sips of water",
    "Seek medical help if symptoms worsen"
  ]},
  "Animal Bites": { icon: 'paw', tips: [
    "Wash the wound with soap and water for at least 5 minutes",
    "Apply an antiseptic to reduce infection risk",
    "Cover with a clean bandage",
    "Seek medical attention if deep or from a wild animal",
    "Ensure tetanus and rabies vaccinations are up to date"
  ]},
  "Drowning": { icon: 'life-ring', tips: [
    "Remove the person from the water immediately",
    "Check for breathing and perform CPR if needed",
    "Turn the person on their side if vomiting",
    "Keep them warm and reassured",
    "Seek medical help even if they seem fine"
  ]},
  "Nosebleed": { icon: 'tint', tips: [
    "Sit upright and lean slightly forward",
    "Pinch the soft part of the nose for 10 minutes",
    "Apply a cold compress to the nose bridge",
    "Avoid tilting the head back",
    "Seek medical help if bleeding persists over 20 minutes"
  ]},
  "Eye Injury": { icon: 'eye', tips: [
    "Do not rub or apply pressure to the eye",
    "Flush the eye with clean water if chemicals are involved",
    "Cover the eye with a sterile dressing if injured",
    "Seek immediate medical attention",
    "Do not remove embedded objects"
  ]},
  "Sprains": { icon: 'running', tips: [
    "Rest the injured area",
    "Apply ice for 20 minutes every hour",
    "Compress with an elastic bandage",
    "Elevate to reduce swelling",
    "Avoid putting weight on the sprain"
  ]},
  "Allergic Reactions": { icon: 'allergies', tips: [
    "Identify the allergen and remove exposure",
    "Administer antihistamines if available",
    "Use an epinephrine auto-injector for severe reactions",
    "Seek emergency medical help immediately",
    "Monitor breathing and pulse until help arrives"
  ]},
  "Stroke": { icon: 'brain', tips: [
    "Recognize symptoms like facial drooping or slurred speech",
    "Call emergency services immediately",
    "Keep the person calm and still",
    "Do not give food or drink",
    "Note the time when symptoms started"
  ]},
  "Hypothermia": { icon: 'snowflake', tips: [
    "Move the person to a warm place",
    "Remove wet clothing and cover with blankets",
    "Provide warm, non-alcoholic drinks if conscious",
    "Avoid direct heat sources like hot water",
    "Seek medical help for severe cases"
  ]},
  "Seizures": { icon: 'head-side-virus', tips: [
    "Clear the area of hard or sharp objects",
    "Do not restrain the person",
    "Place them on their side to prevent choking",
    "Time the seizure and call for help if it lasts over 5 minutes",
    "Stay with them until they recover"
  ]},
  "Heart Attack": { icon: 'heartbeat', tips: [
    "Call emergency services immediately",
    "Have the person sit or lie down in a comfortable position",
    "Give aspirin if available and not allergic",
    "Monitor breathing and pulse",
    "Perform CPR if the person becomes unresponsive"
  ]}
};

const SafeGuide = () => {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');

  const filterSafeGuide = () => {
    if (!searchText.trim()) return safeGuide;
    const filtered = {};
    Object.keys(safeGuide).forEach((category) => {
      if (category.toLowerCase().includes(searchText.toLowerCase())) {
        filtered[category] = safeGuide[category];
      }
    });
    return filtered;
  };

  const filteredSafeGuide = filterSafeGuide();

  return (
    <ScreenWrapper>
      <StatusBar style="dark" />
      <ScrollView>
        <View style={styles.container}>
          <View style={styles.header}>
            <BackButton router={router} />
            <Image resizeMode="contain" source={require('../assets/images/SafeNetText.png')} style={styles.logo} />
          </View>
          <View style={{ padding: 20 }}>
            <TextInput
              style={styles.searchBar}
              placeholder="Search first aid tips (e.g., Burns)"
              value={searchText}
              onChangeText={(text) => setSearchText(text)}
            />
            <ScrollView style={styles.scrollContainer}>
              {Object.keys(filteredSafeGuide).map((category) => (
                <View key={category} style={styles.categoryBox}>
                  <View style={styles.categoryHeader}>
                    <FontAwesome5 name={filteredSafeGuide[category].icon} size={24} color="#555" />
                    <Text style={styles.categoryTitle}>{category}</Text>
                  </View>
                  {filteredSafeGuide[category].tips.map((item, index) => (
                    <Text key={`tip-${index}`} style={styles.guidelineText}>
                      • {item}
                    </Text>
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default SafeGuide;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: wp(100),
    alignItems: 'center',
  },
  logo: {
    width: wp(25),
    height: hp(5),
  },
  searchBar: {
    marginTop: 15,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#eaeaea',
    fontSize: 16,
  },
  scrollContainer: {
    marginTop: 20,
  },
  categoryBox: {
    backgroundColor: '#ffffff',
    padding: 20,
    marginVertical: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  guidelineText: {
    fontSize: 16,
    color: '#555',
    marginLeft: 10,
    marginVertical: 5,
  },
});