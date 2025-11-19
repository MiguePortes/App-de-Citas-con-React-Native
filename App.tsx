import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Calendar } from "react-native-calendars";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";

import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

interface Cita {
  id: string;
  nombre: string;
  telefono: string;
  tipo: string;
  fecha: string;
  hora: string;
  fechaCompleta: string;
}

export default function App() {
  const [InputUno, setInputUno] = useState<string>("");
  const [InputDos, setInputDos] = useState<string>("");
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [selected, setSelected] = useState<string>("");
  const [time, setTime] = useState<Date>(new Date());
  const [show, setShow] = useState<boolean>(false);
  const [citas, setCitas] = useState<Cita[]>([]);

  const onChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShow(Platform.OS === "ios");
    if (selectedDate) setTime(selectedDate);
  };

  // ⭐ GUARDA ARCHIVO TXT EN TELÉFONO
  const guardarCitaTelefono = async (cita: Cita) => {
    try {
      const fileName = `cita-${cita.id}.txt`;

      // 🔥 Solución universal: usa documentDirectory o cacheDirectory
      const baseDir =
        (FileSystem as any).documentDirectory ||
        (FileSystem as any).cacheDirectory;
      const fileUri = baseDir + fileName;
      0;

      const contenido = `
CITA REGISTRADA

Nombre: ${cita.nombre}
Teléfono: ${cita.telefono}
Tipo de cita: ${cita.tipo}
Fecha: ${cita.fecha}
Hora: ${cita.hora}

Guardado: ${new Date().toLocaleString()}
`;

      await FileSystem.writeAsStringAsync(fileUri, contenido);

      await Sharing.shareAsync(fileUri);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "No se pudo guardar el archivo en el teléfono");
    }
  };

  // ⭐ GUARDAR CITA + DESCARGAR .TXT
  const guardarCita = async () => {
    if (!InputUno.trim()) return Alert.alert("Ingresa tu nombre");
    if (!InputDos.trim()) return Alert.alert("Ingresa tu número");
    if (!selectedValue) return Alert.alert("Selecciona un tipo de cita");
    if (!selected) return Alert.alert("Selecciona una fecha");

    const nuevaCita: Cita = {
      id: Date.now().toString(),
      nombre: InputUno,
      telefono: InputDos,
      tipo: selectedValue,
      fecha: selected,
      hora: `${time.getHours().toString().padStart(2, "0")}:${time
        .getMinutes()
        .toString()
        .padStart(2, "0")}`,
      fechaCompleta: new Date().toISOString(),
    };

    try {
      const almacenadas = await AsyncStorage.getItem("citas");
      const parsed: Cita[] = almacenadas ? JSON.parse(almacenadas) : [];
      const nuevas = [...parsed, nuevaCita];

      await AsyncStorage.setItem("citas", JSON.stringify(nuevas));
      setCitas(nuevas);

      limpiarFormulario();

      await guardarCitaTelefono(nuevaCita);
    } catch (error) {
      Alert.alert("Error", "No se pudo guardar la cita");
    }
  };

  const limpiarFormulario = () => {
    setInputUno("");
    setInputDos("");
    setSelectedValue("");
    setSelected("");
    setTime(new Date());
  };

  return (
    <ScrollView
      style={styles.scrollContainer}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Registro de Citas</Text>

        <View style={styles.box}>
          <Text style={styles.subtitulos}>Nombre:</Text>
          <TextInput
            style={styles.inputs}
            value={InputUno}
            onChangeText={setInputUno}
          />

          <Text style={styles.subtitulos}>Número de Teléfono:</Text>
          <TextInput
            style={styles.inputs}
            value={InputDos}
            onChangeText={setInputDos}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.box}>
          <Text style={styles.subtitulos}>Selecciona una opción:</Text>
          <Picker
            selectedValue={selectedValue}
            onValueChange={setSelectedValue}
            style={styles.pick}
          >
            <Picker.Item label="Selecciona una opción" value="" />
            <Picker.Item label="Dentista" value="Dentista" />
            <Picker.Item label="Medico" value="Medico" />
            <Picker.Item label="Odontologia" value="Odontologia" />
            <Picker.Item label="Dermatologos" value="Dermatologos" />
            <Picker.Item label="Neurologos" value="Neurologos" />
          </Picker>
        </View>

        <View style={styles.calendarBox}>
          <Text style={styles.subtitulos}>Selecciona una fecha:</Text>
          <Calendar
            onDayPress={(day) => setSelected(day.dateString)}
            markedDates={{
              [selected]: {
                selected: true,
                selectedColor: "#0800fcff",
                selectedTextColor: "white",
              },
            }}
            minDate={new Date().toISOString().split("T")[0]}
          />
        </View>

        <View style={styles.timeBox}>
          <Text style={styles.subtitulos}>Hora seleccionada:</Text>
          <Text>
            {time.getHours().toString().padStart(2, "0")}:
            {time.getMinutes().toString().padStart(2, "0")}
          </Text>

          <Button
            title="Elegir Hora"
            onPress={() => setShow(true)}
            color="#0800fcff"
          />

          {show && (
            <DateTimePicker
              value={time}
              mode="time"
              is24Hour={true}
              display="default"
              onChange={onChange}
            />
          )}
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Guardar Cita"
            onPress={guardarCita}
            color="#0800fcff"
          />
        </View>

        <StatusBar style="auto" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  container: { flex: 1, alignItems: "center", padding: 20 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20 },
  subtitulos: { fontSize: 16, marginBottom: 5 },
  box: { width: "90%", marginBottom: 20 },
  inputs: { backgroundColor: "#FFE5E0", padding: 12, borderRadius: 8 },
  pick: { backgroundColor: "#FFE5E0", borderRadius: 8 },
  calendarBox: { width: "90%", marginBottom: 20 },
  timeBox: { width: "90%", alignItems: "center", marginBottom: 20 },
  buttonContainer: { width: "90%", marginTop: 20 },
});
