import React from "react";
import { View } from "react-native";

const Box = ({ body, size, color }) => {
  const width = size[0];
  const height = size[1];
  const x = body.position.x - width / 2;
  const y = body.position.y - height / 2;
  const angle = body.angle;

  return (
    <View
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: width,
        height: height,
        transform: [{ rotate: angle + "rad" }],
        backgroundColor: color || "pink",
        borderWidth: 1,
        borderColor: "black"
      }}
    />
  );
};

export { Box };
