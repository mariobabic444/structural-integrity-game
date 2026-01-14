import Matter from "matter-js";
import { Box } from "./Renderer";
import { Dimensions } from "react-native";

const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;

export default (restart) => {
    let engine = Matter.Engine.create({ enableSleeping: false });
    let world = engine.world;

    // Ground
    let ground = Matter.Bodies.rectangle(windowWidth / 2, windowHeight - 50, windowWidth, 100, { 
        isStatic: true,
        label: "Ground"
    });

    // Wobbly Building
    // A stack of blocks that are slightly off-center
    let stack = [];
    const boxSize = 60;
    const startX = windowWidth / 2;
    const startY = windowHeight - 150;

    for (let i = 0; i < 5; i++) {
        let offset = Math.random() * 20 - 10; // Random offset between -10 and 10
        let box = Matter.Bodies.rectangle(startX + offset, startY - (i * boxSize), boxSize, boxSize, {
            frictionAir: 0.05,
            restitution: 0.2,
            label: "BuildingBlock"
        });
        stack.push(box);
    }

    Matter.World.add(world, [ground, ...stack]);

    const entities = {
        physics: { engine: engine, world: world },
        ground: { body: ground, size: [windowWidth, 100], color: "#444", renderer: Box },
    };

    stack.forEach((box, index) => {
        entities[`box${index}`] = { 
            body: box, 
            size: [boxSize, boxSize], 
            color: index % 2 === 0 ? "#8B4513" : "#A0522D", // Wood colors
            renderer: Box 
        };
    });

    return entities;
};
