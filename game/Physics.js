import Matter from "matter-js";
import { Dimensions } from "react-native";

const windowHeight = Dimensions.get("window").height;

const Physics = (entities, { time, dispatch }) => {
    let engine = entities.physics.engine;
    Matter.Engine.update(engine, time.delta);

    // Check for Game Over (Collapse)
    // We check if any 'BuildingBlock' has fallen off the screen or too low
    const bodies = Matter.Composite.allBodies(engine.world);
    
    for (let body of bodies) {
        if (body.label === "BuildingBlock") {
            if (body.position.y > windowHeight) {
                dispatch({ type: "game-over" });
            }
        }
    }

    return entities;
};

export default Physics;