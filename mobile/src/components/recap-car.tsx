import type { RecapChapter, RecapVehicle } from "@contract";
import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  photoBox,
  photosFor,
  type PhotoState,
} from "../../../shared/recap-photos";

export function RecapCar({
  vehicle,
  shot,
}: {
  vehicle: RecapVehicle;
  shot: RecapChapter["shot"];
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [state, setState] = useState<PhotoState>({});
  return (
    <View
      style={styles.stage}
      onLayout={({ nativeEvent: { layout } }) => setSize(layout)}
    >
      {photosFor(vehicle, shot, state).map(({ angle, url, frame, visible }) => (
        <Image
          key={angle}
          accessible={false}
          cachePolicy="memory-disk"
          contentFit="contain"
          priority={angle === "front" ? "high" : "normal"}
          source={url}
          onLoad={() => setState((s) => ({ ...s, [angle]: "ready" }))}
          onError={() => setState((s) => ({ ...s, [angle]: "failed" }))}
          style={[
            styles.image,
            photoBox(frame, size.width, size.height),
            { opacity: visible ? 1 : 0 },
          ]}
        />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  stage: { flex: 1, overflow: "hidden" },
  image: { position: "absolute" },
});
