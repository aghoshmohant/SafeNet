import { StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import { Picker } from '@react-native-picker/picker'


// Assuming hp and wp are responsive design helpers; replace with fixed values if unavailable
const hp = (value) => value * 8; // Dummy implementation (adjust as per your helper)
const wp = (value) => value * 4; // Dummy implementation (adjust as per your helper)

const DistrictPicke = ({
  pickerStyle,
  textStyle,
  onSelectionChange = () => {},
  hasShadow = true,
}) => {
  // Full Kerala data
  const keralaData = {
    Thiruvananthapuram: {
      Thiruvananthapuram: [
        'Andoorkonam', 'Attipra', 'Ayiroopara', 'Cheruvakkal', 'Kadakampally',
        'Kadinamkulam', 'Kalliyoor', 'Kazhakoottam', 'Keezhthonakkal', 'Kowdiar',
      ],
      Neyyattinkara: [
        'Athiyannoor', 'Chenkal', 'Karumkulam', 'Kollayil', 'Kottukal',
        'Kulathoor', 'Neyyattinkara', 'Perumpazhuthoor', 'Thirupuram', 'Vizhinjam',
      ],
      Nedumangad: [
        'Anad', 'Aruvikkara', 'Karakulam', 'Koliyakode', 'Manikkal',
        'Nedumangad', 'Panavoor', 'Peringamala', 'Vamanapuram', 'Vembayam',
      ],
      Chirayinkeezhu: [
        'Anchuthengu', 'Azhoor', 'Chirayinkeezhu', 'Edakkode', 'Kadakkavoor',
        'Kizhuvilam', 'Mudakkal', 'Perunguzhi', 'Sarkara', 'Vakkom',
      ],
    },
    Kollam: {
      Kollam: [
        'Shakthikulangara', 'Thrikkadavoor', 'Thrikkaruva', 'Mundakkal', 'Mangad',
        'Kilikollur', 'Elampalloor', 'Nedumpana', 'Pallimon', 'Mayyanad',
      ],
      Kottarakkara: [
        'Pavithreswaram', 'Puthoor', 'Ezhukone', 'Kareepra', 'Neduvathoor',
        'Kulakkada', 'Mylam', 'Melila', 'Chadayamangalam', 'Veliyam',
      ],
      Punalur: [
        'Anchal', 'Ariyankavu', 'Edamulackal', 'Karavaloor', 'Kulathupuzha',
        'Punalur', 'Thenmala', 'Thinkalkarikkom', 'Valakom', 'Yeroor',
      ],
      Karunagappally: [
        'Alappad', 'Chavara', 'Karunagappally', 'Kulashekharapuram', 'Ochira',
        'Panmana', 'Thazhava', 'Thekkumbhagam', 'Thevalakkara', 'Thodiyoor',
      ],
      Kunnathur: [
        'Kunnathur', 'Mynagappally', 'Poruvazhy', 'Sasthamcotta', 'Sooranad North',
        'Sooranad South', 'West Kallada',
      ],
      Pathanapuram: [
        'Pathanapuram', 'Pattazhy', 'Pidavoor', 'Piravanthoor', 'Thalavoor',
        'Vilakkudy', 'Enathu', 'Malayalapuzha', 'Kodumon', 'Angadi',
      ],
    },
    Pathanamthitta: {
      Adoor: [
        'Adoor', 'Erathu', 'Ezhamkulam', 'Kadampanad', 'Kalanjoor',
        'Kodumon', 'Kurampala', 'Pallickal', 'Pandalam', 'Thumpamon',
      ],
      Kozhenchery: [
        'Aranmula', 'Elanthoor', 'Kozhenchery', 'Mallapuzhassery', 'Naranganam',
        'Omalloor', 'Chenneerkara', 'Kidangannoor', 'Kulanada', 'Mezhuveli',
      ],
      Ranni: [
        'Ranni', 'Angadi', 'Chethackal', 'Kollamula', 'Pazhavangadi',
        'Perunad', 'Vadasserikkara', 'Athikkayam', 'Attachakkal', 'Chittar',
      ],
      Mallappally: [
        'Mallappally', 'Anicadu', 'Ezhumattoor', 'Kallooppara', 'Kottanad',
        'Kunnamthanam', 'Perumpetty', 'Puramattom', 'Thelliyoor', 'Keezhvaipur',
      ],
      Thiruvalla: [
        'Thiruvalla', 'Eraviperoor', 'Kaviyoor', 'Koipuram', 'Kuttoor',
        'Nedumpuram', 'Niranam', 'Peringara', 'Kadapra', 'Kuttapuzha',
      ],
    },
    Alappuzha: {
      Cherthala: [
        'Cherthala', 'Aroor', 'Kadakkarappally', 'Kanjikuzhy', 'Mararikulam North',
        'Mararikulam South', 'Pallippuram', 'Panavally', 'Thanneermukkam', 'Vayalar',
      ],
      Ambalappuzha: [
        'Ambalappuzha', 'Aryad South', 'Kalavoor', 'Komalapuram', 'Mannancherry',
        'Mullakkal', 'Paravoor', 'Pathirappally', 'Purakkad', 'Punnapra',
      ],
      Kuttanad: [
        'Champakulam', 'Edathua', 'Kainakary', 'Kavalam', 'Kunnumma',
        'Muttar', 'Nedumudi', 'Neerettupuram', 'Pulincunnoo', 'Veliyanad',
      ],
      Karthikappally: [
        'Arattupuzha', 'Cheppad', 'Cheruthana', 'Chingoli', 'Haripad',
        'Kandalloor', 'Karthikappally', 'Kayamkulam', 'Keerikkad', 'Pallippad',
      ],
      Chengannur: [
        'Chengannur', 'Ala', 'Budhanoor', 'Cheriyanad', 'Ennakkad',
        'Kurattissery', 'Mannar', 'Mulakuzha', 'Pandanad', 'Puliyoor',
      ],
      Mavelikkara: [
        'Mavelikkara', 'Chennithala', 'Chettikulangara', 'Kattanam', 'Mannarasala',
        'Nooranad', 'Palamel', 'Thamarakulam', 'Thekkekara', 'Vallikunnam',
      ],
    },
    Kottayam: {
      Kottayam: [
        'Aimanam', 'Arpookara', 'Athirampuzha', 'Chengalam East', 'Kumarakom',
        'Manarcad', 'Muttambalam', 'Nattakom', 'Onamthuruthu', 'Puthuppally',
      ],
      Changanassery: [
        'Changanassery', 'Chethipuzha', 'Kangazha', 'Karukachal', 'Kurichy',
        'Madappally', 'Paippad', 'Thottackad', 'Vakathanam', 'Vazhoor',
      ],
      Vaikom: [
        'Vaikom', 'Chempu', 'Kallara', 'Kothavara', 'Kulasekharamangalam',
        'Maravanthuruthu', 'Mulakulam', 'Njeezhoor', 'Thalayazham', 'Vechoor',
      ],
      Kanjirappally: [
        'Kanjirappally', 'Chirakkarode', 'Erumely', 'Koottickal', 'Manimala',
        'Mundakkayam', 'Parathode', 'Ponkunnam', 'Thampalakad', 'Koovappally',
      ],
      Meenachil: [
        'Bharananganam', 'Elackad', 'Kadaplamattom', 'Kanakkari', 'Kidangoor',
        'Kuravilangad', 'Lalam', 'Meenachil', 'Poovarani', 'Ramapuram',
      ],
    },
    Idukki: {
      Devikulam: [
        'Bisonvalley', 'Chinnakanal', 'Devikulam', 'Kanthalloor', 'Kottakamboor',
        'Kunchithanny', 'Mankulam', 'Marayoor', 'Munnar', 'Vattavada',
      ],
      Udumbanchola: [
        'Chathurangapara', 'Kattappana', 'Nedumkandam', 'Pampadumpara', 'Parathodu',
        'Rajakumari', 'Santhanpara', 'Senapathy', 'Udumbanchola', 'Upputhara',
      ],
      Thodupuzha: [
        'Alacode', 'Edavetty', 'Karimannoor', 'Karimkunnam', 'Kodikulam',
        'Kumaramangalam', 'Manakkad', 'Muttom', 'Purapuzha', 'Thodupuzha',
      ],
      Peerumade: [
        'Elappara', 'Kokkayar', 'Kumily', 'Manjumala', 'Peerumade',
        'Periyar', 'Peruvanthanam', 'Upputhode', 'Vagamon', 'Vandiperiyar',
      ],
      Idukki: [
        'Arakkulam', 'Idukki', 'Kanjikuzhy', 'Mariyapuram', 'Painavu',
        'Vazhathope', 'Vathikudy', 'Thankamani', 'Edamalakudy', 'Kamakshy',
      ],
    },
    Ernakulam: {
      Aluva: [
        'Aluva', 'Chengamanad', 'Choornikkara', 'Chowwara', 'Kuttamassery',
        'Malayattoor', 'Manjapra', 'Parakkadavu', 'Thekkumbhagom', 'Vadakkumbhagom',
      ],
      Kothamangalam: [
        'Kothamangalam', 'Eramalloor', 'Kavalangad', 'Keerampara', 'Kottappady',
        'Kuttampuzha', 'Nellikkuzhi', 'Pindimana', 'Thrikkariyoor', 'Varappetty',
      ],
      Muvattupuzha: [
        'Arakuzha', 'Avoly', 'Kalloorkkad', 'Manjalloor', 'Marady',
        'Muvattupuzha', 'Paipra', 'Palakkuzha', 'Pezhakkappilly', 'Valakom',
      ],
      Paravur: [
        'Chendamangalam', 'Ezhikkara', 'Kottuvally', 'Kunnukara', 'Moothakunnam',
        'Paravur', 'Puthenvelikkara', 'Vadakkekara', 'Varappuzha', 'Vazhikulangara',
      ],
      Kochi: [
        'Cheranalloor', 'Edappally', 'Elamkunnapuzha', 'Kochi', 'Mulavukad',
        'Nayarambalam', 'Pallippuram', 'Thrikkakara', 'Vypin', 'Willingdon Island',
      ],
      Kanayannur: [
        'Amballoor', 'Cheranalloor', 'Edakkattuvayal', 'Kanayannur', 'Kumbalam',
        'Mulamthuruthy', 'Nadama', 'Thiruvankulam', 'Udayamperoor', 'Vazhakkala',
      ],
      Kunnathunad: [
        'Aikaranad', 'Asamannoor', 'Kizhakkambalam', 'Kunnathunad', 'Mazhuvannoor',
        'Pattimattom', 'Puthencruz', 'Rayamangalam', 'Thiruvaniyoor', 'Vengoor',
      ],
    },
    Thrissur: {
      Thrissur: [
        'Adat', 'Arimpur', 'Avinissery', 'Chazhoor', 'Chembukkavu',
        'Kolazhy', 'Ollukkara', 'Puzhakkal', 'Thalore', 'Thrissur',
      ],
      Chavakkad: [
        'Chavakkad', 'Edakkazhiyoor', 'Engandiyoor', 'Guruvayoor', 'Kadappuram',
        'Orumanayoor', 'Punnayoor', 'Punnayurkulam', 'Thaikkad', 'Vadanappally',
      ],
      Kodungallur: [
        'Ala', 'Azhikode', 'Edavilangu', 'Eriyad', 'Kodungallur',
        'Mathilakam', 'Methala', 'Padinjare Vemballur', 'Panangad', 'Poyya',
      ],
      Mukundapuram: [
        'Alur', 'Irinjalakuda', 'Kattur', 'Kodakara', 'Kuzhur',
        'Mala', 'Muriyad', 'Pariyaram', 'Poomangalam', 'Puthukkad',
      ],
      Thalappilly: [
        'Chelakkara', 'Cheruthuruthy', 'Desamangalam', 'Kondazhy', 'Mullurkara',
        'Pazhayannur', 'Thiruvilwamala', 'Thonnurkara', 'Varavoor', 'Wadakkanchery',
      ],
      Chalakudy: [
        'Chalakudy', 'Athirappilly', 'Kadukutty', 'Kodassery', 'Koratty',
        'Meloor', 'Muringoor', 'Pariyaram', 'Puthenchira', 'Vettilappara',
      ],
      Kunnamkulam: [
        'Chowannur', 'Erumapetty', 'Kadangode', 'Kattakampal', 'Kunnamkulam',
        'Perumpilavu', 'Porkulam', 'Thichur', 'Veloor', 'Chemmanthatta',
      ],
    },
    Palakkad: {
      Palakkad: [
        'Kannadi', 'Kodumba', 'Malampuzha', 'Marutharode', 'Mundur',
        'Palakkad', 'Parli', 'Pirayiri', 'Puthuppariyaram', 'Elappully',
      ],
      Ottappalam: [
        'Ambalapara', 'Ananganadi', 'Chalissery', 'Lakkidi', 'Ottappalam',
        'Parudur', 'Sreekrishnapuram', 'Thrikkadeeri', 'Vaniyamkulam', 'Vellinezhi',
      ],
      Mannarkkad: [
        'Agali', 'Alanallur', 'Kottathara', 'Kottoppadam', 'Kumaramputhur',
        'Mannarkkad', 'Palakkayam', 'Pudur', 'Sholayar', 'Thachanattukara',
      ],
      Alathur: [
        'Alathur', 'Erimayur', 'Kizhakkancherry', 'Kottayi', 'Kuzhalmannam',
        'Mathur', 'Peringottukurissi', 'Tarur', 'Vadakkancherry', 'Vandazhy',
      ],
      Chittur: [
        'Chittur', 'Eruthempathy', 'Koduvayur', 'Kozhinjampara', 'Nalleppilly',
        'Pattanchery', 'Perumatty', 'Polpully', 'Thenkurissi', 'Vadakarapathy',
      ],
      Pattambi: [
        'Koppam', 'Kulukkallur', 'Muthuthala', 'Nellaya', 'Ongallur',
        'Pattambi', 'Thiruvegapura', 'Vallapuzha', 'Vilayur', 'Karimpuzha',
      ],
    },
    Malappuram: {
      Eranad: [
        'Areacode', 'Cheacode', 'Edavanna', 'Kavanoor', 'Kuzhimanna',
        'Malappuram', 'Manjeri', 'Pandikkad', 'Trikkalangode', 'Urangattiri',
      ],
      Nilambur: [
        'Amarambalam', 'Chaliyar', 'Chungathara', 'Edakkara', 'Karulai',
        'Moothedam', 'Nilambur', 'Pothukal', 'Vazhikkadavu', 'Wandoor',
      ],
      Perinthalmanna: [
        'Aliparamba', 'Angadippuram', 'Elamkulam', 'Keezhattur', 'Melattur',
        'Perinthalmanna', 'Pulamanthole', 'Thazhekode', 'Vettathur', 'Nenmini',
      ],
      Tirur: [
        'Kalpakanchery', 'Niramaruthur', 'Ozhur', 'Ponmundam', 'Purathur',
        'Thalakkad', 'Tirur', 'Triprangode', 'Valavannur', 'Vettom',
      ],
      Ponnani: [
        'Alamcode', 'Edappal', 'Ezhuvathiruthi', 'Kalady', 'Maranchery',
        'Nannamukku', 'Perumpadappa', 'Ponnani', 'Tavanur', 'Veliyancode',
      ],
      Tirurangadi: [
        'Moonniyur', 'Nannambra', 'Parappanangadi', 'Peruvallur', 'Thenhipalam',
        'Tirurangadi', 'Vallikkunnu', 'Chelembra', 'Pallikkal', 'Kannamangalam',
      ],
      Kondotty: [
        'Cherukavu', 'Chirayil', 'Kondotty', 'Kottukkara', 'Kumminiparamba',
        'Kuruppath', 'Morayur', 'Muthuvallur', 'Pallikkal', 'Pulikkal',
      ],
    },
    Kozhikode: {
      Kozhikode: [
        'Beypore', 'Cheruvannur', 'Elathur', 'Feroke', 'Kadalundi',
        'Kakkodi', 'Kozhikode', 'Kunnamangalam', 'Olavanna', 'Thalakulathur',
      ],
      Vadakara: [
        'Azhiyur', 'Chorode', 'Edacheri', 'Kottappally', 'Kunnummal',
        'Nadapuram', 'Onchiam', 'Thuneri', 'Vadakara', 'Vilangad',
      ],
      Koyilandy: [
        'Arikkulam', 'Balussery', 'Chengottukavu', 'Koorachundu', 'Kottur',
        'Koyilandy', 'Naduvannur', 'Panangad', 'Thikkodi', 'Ulliyeri',
      ],
      Thamarassery: [
        'Kattippara', 'Kodenchery', 'Kodiyathur', 'Koodaranji', 'Koorachundu',
        'Omassery', 'Puthuppadi', 'Thamarassery', 'Thiruvambady', 'Unnikulam',
      ],
    },
    Wayanad: {
      Mananthavady: [
        'Edavaka', 'Kanjirangad', 'Mananthavady', 'Nalloornad', 'Panamaram',
        'Payyampally', 'Thavinhal', 'Thirunelly', 'Thondernad', 'Vellamunda',
      ],
      'Sulthan Bathery': [
        'Ambalavayal', 'Cheeral', 'Kuppadi', 'Nenmeni', 'Noolpuzha',
        'Poothadi', 'Pulpally', 'Sulthan Bathery', 'Kidanganad', 'Meenangadi',
      ],
      Vythiri: [
        'Achooranam', 'Chundale', 'Kalpetta', 'Kaniyambetta', 'Kottathara',
        'Muppainad', 'Muttil', 'Padinharethara', 'Pozhuthana', 'Thariyode',
      ],
    },
    Kannur: {
      Kannur: [
        'Anjarakkandy', 'Azhikode', 'Chirakkal', 'Edakkad', 'Kannur',
        'Munderi', 'Muzhappilangad', 'Pallikkunnu', 'Puzhathi', 'Valapattanam',
      ],
      Thalassery: [
        'Dharmadam', 'Eranholi', 'Kadirur', 'Kodiyeri', 'Kolari',
        'New Mahe', 'Pinarayi', 'Thalassery', 'Thriprangottur', 'Panniyannur',
      ],
      Iritty: [
        'Aralam', 'Ayyankunnu', 'Iritty', 'Kottiyoor', 'Keezhur',
        'Kelakam', 'Kolayad', 'Payam', 'Peravoor', 'Ulikkal',
      ],
      Taliparamba: [
        'Alakode', 'Chapparapadavu', 'Chengalai', 'Cherukunnu', 'Eruvessi',
        'Kurumathur', 'Mayyil', 'Pariyaram', 'Taliparamba', 'Udayagiri',
      ],
      Payyannur: [
        'Cherupuzha', 'Cheruthazham', 'Eramam', 'Kadannappalli', 'Kankole',
        'Karivellur', 'Kuttur', 'Payyannur', 'Peringome', 'Ramanthali',
      ],
    },
    Kasaragod: {
      Kasaragod: [
        'Adhur', 'Bellur', 'Karadka', 'Kasaragod', 'Kolathur',
        'Kumbadaje', 'Madhur', 'Mogral', 'Muliyar', 'Puthige',
      ],
      Manjeshwaram: [
        'Badiyadka', 'Enmakaje', 'Hosabettu', 'Kumbala', 'Kunjathur',
        'Majibail', 'Manjeshwaram', 'Meenja', 'Paivalike', 'Vorkady',
      ],
      Vellarikundu: [
        'Balal', 'Kallar', 'Kinanoor', 'Kodom-Belur', 'Maloth',
        'Panathady', 'Parappa', 'Vellarikundu', 'West Eleri', 'East Eleri',
      ],
      Hosdurg: [
        'Ajanoor', 'Balla', 'Chittarikkal', 'Hosdurg', 'Kanhangad',
        'Kayyur', 'Nileshwaram', 'Pallikkara', 'Periya', 'Pilicode',
      ],
    },
  };

  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedTaluk, setSelectedTaluk] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');

  // Available districts, taluks, and villages based on selections
  const districts = Object.keys(keralaData);
  const taluks = selectedDistrict ? Object.keys(keralaData[selectedDistrict]) : [];
  const villages = selectedDistrict && selectedTaluk ? keralaData[selectedDistrict][selectedTaluk] : [];

  // Handle changes and pass selection to parent
  const handleDistrictChange = (value) => {
    setSelectedDistrict(value);
    setSelectedTaluk(''); // Reset taluk when district changes
    setSelectedVillage(''); // Reset village when district changes
    onSelectionChange({ district: value, taluk: '', village: '' });
  };

  const handleTalukChange = (value) => {
    setSelectedTaluk(value);
    setSelectedVillage(''); // Reset village when taluk changes
    onSelectionChange({ district: selectedDistrict, taluk: value, village: '' });
  };

  const handleVillageChange = (value) => {
    setSelectedVillage(value);
    onSelectionChange({ district: selectedDistrict, taluk: selectedTaluk, village: value });
  };

  return (
    <View style={[styles.container, pickerStyle]}>
      {/* District Picker */}
      <View style={styles.inputContainer}>
        <Text style={[styles.text, textStyle]}>Select District</Text>
        <View style={styles.inputWrapper}>
          <Picker
            selectedValue={selectedDistrict}
            onValueChange={handleDistrictChange}
            style={styles.picker}
          >
            <Picker.Item label="Choose a district" value="" style={{ color: 'rgba(0, 0, 0, 0.5)' }} />
            {districts.map((district) => (
              <Picker.Item key={district} label={district} value={district} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Taluk Picker (shown only if district is selected) */}
      {selectedDistrict && (
        <View style={styles.inputContainer}>
          <Text style={[styles.text, textStyle]}>Select Taluk</Text>
          <View style={styles.inputWrapper}>
            <Picker
              selectedValue={selectedTaluk}
              onValueChange={handleTalukChange}
              style={styles.picker}
            >
              <Picker.Item label="Choose a taluk" value="" style={{ color: 'rgba(0, 0, 0, 0.5)' }} />
              {taluks.map((taluk) => (
                <Picker.Item key={taluk} label={taluk} value={taluk} />
              ))}
            </Picker>
          </View>
        </View>
      )}

      {/* Village Picker (shown only if taluk is selected) */}
      {selectedTaluk && (
        <View style={styles.inputContainer}>
          <Text style={[styles.text, textStyle]}>Select Village</Text>
          <View style={styles.inputWrapper}>
            <Picker
              selectedValue={selectedVillage}
              onValueChange={handleVillageChange}
              style={styles.picker}
            >
              <Picker.Item label="Choose a village" value="" style={{ color: 'rgba(0, 0, 0, 0.5)' }} />
              {villages.map((village) => (
                <Picker.Item key={village} label={village} value={village} />
              ))}
            </Picker>
          </View>
        </View>
      )}
    </View>
  );
};

export default DistrictPicke;

const styles = StyleSheet.create({
    inputContainer: {
        marginTop: 25, // Match Volunteer role picker
      },
      text: {
        color: 'black', // Match Volunteer role picker
        fontWeight: 'bold', // Match Volunteer role picker
        fontSize: hp(1.8), // Match Volunteer role picker
        paddingLeft: 17, // Match Volunteer role picker
        paddingBottom: 5, // Match Volunteer role picker
      },
      inputWrapper: {
        height: hp(7), // Match Volunteer role picker
        borderWidth: 0.4, // Match Volunteer role picker
        borderColor: 'black', // Match Volunteer role picker
        borderRadius: 10, // Match Volunteer role picker
        borderCurve: 'continuous', // Match Volunteer role picker
        marginHorizontal: 15, // Match Volunteer role picker
        marginTop: 0, // Match Volunteer role picker
      },
      picker: {
        width: '100%',
        color: 'black', // Match Volunteer role picker
      },
    });