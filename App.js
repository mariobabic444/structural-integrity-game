import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { GameEngine } from 'react-native-game-engine';
import Matter from 'matter-js';
import Physics from './game/Physics';
import CreateEntities from './game/Entities';
import { Box } from './game/Renderer';

const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;

export default function App() {
  const [running, setRunning] = useState(true);
  const [gameEngine, setGameEngine] = useState(null);
  const [entities, setEntities] = useState(CreateEntities());
  const [selectedTool, setSelectedTool] = useState(null); // 'plank', 'weight', 'tape'
  const [timeLeft, setTimeLeft] = useState(15); // 15 seconds inspection
  const [inventory, setInventory] = useState({ plank: 3, weight: 2 });

  useEffect(() => {
    let interval;
    if (running && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setRunning(false);
      Alert.alert("Inspection Passed!", "The building held up!", [
        { text: "Next Level", onPress: resetGame }
      ]);
    }
    return () => clearInterval(interval);
  }, [running, timeLeft]);

  const resetGame = () => {
    setRunning(true);
    setTimeLeft(15);
    setInventory({ plank: 3, weight: 2 });
    setEntities(CreateEntities());
    if (gameEngine) gameEngine.swap(CreateEntities());
  };

  const handleTouch = (e) => {
    if (!running || !selectedTool) return;
    
    const { pageX, pageY } = e.nativeEvent;
    const { engine } = entities.physics;

    if (inventory[selectedTool] > 0) {
      let body;
      let size;
      let color;

      if (selectedTool === 'plank') {
        size = [150, 20];
        body = Matter.Bodies.rectangle(pageX, pageY, 150, 20, {
             density: 0.002, friction: 0.5, label: "Plank" 
        });
        color = '#DAA520';
      } else if (selectedTool === 'weight') {
        size = [40, 40];
        body = Matter.Bodies.rectangle(pageX, pageY, 40, 40, {
             density: 0.05, friction: 0.9, label: "Weight" 
        });
        color = '#333';
      }

      if (body) {
        Matter.World.add(engine.world, body);
        
        // Add to entities for rendering
        const id = `item_${Date.now()}`;
        entities[id] = { body, size, color, renderer: Box };
        
        setInventory(prev => ({
          ...prev,
          [selectedTool]: prev[selectedTool] - 1
        }));
      }
    } else {
        Alert.alert("Out of stock!", `You have no more ${selectedTool}s.`);
    }
  };

  return (
    <View style={styles.container}>
        <GameEngine
            ref={(ref) => setGameEngine(ref)}
            style={styles.gameContainer}
            systems={[Physics]}
            entities={entities}
            running={running}
            onEvent={(e) => {
              if (e.type === "game-over") {
                setRunning(false);
                Alert.alert("Collapsed!", "The building fell down.", [
                    { text: "Try Again", onPress: resetGame }
                ]);
              }
            }}
        >
            <TouchableOpacity 
                style={styles.touchLayer} 
                onPress={handleTouch} 
                activeOpacity={1}
            />
        </GameEngine>

        <View style={styles.uiContainer}>
            <View style={styles.timerBox}>
                <Text style={styles.timerText}>Inspection in: {timeLeft}s</Text>
            </View>

            <View style={styles.toolbar}>
                <TouchableOpacity 
                    style={[styles.toolBtn, selectedTool === 'plank' && styles.selectedBtn]} 
                    onPress={() => setSelectedTool('plank')}
                >
                    <Text style={styles.toolText}>Plank ({inventory.plank})</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.toolBtn, selectedTool === 'weight' && styles.selectedBtn]} 
                    onPress={() => setSelectedTool('weight')}
                >
                    <Text style={styles.toolText}>Weight ({inventory.weight})</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.resetBtn} 
                    onPress={resetGame}
                >
                    <Text style={styles.resetText}>Reset</Text>
                </TouchableOpacity>
            </View>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB', // Sky blue
  },
  gameContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  touchLayer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  uiContainer: {
    position: 'absolute',
    top: 50,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '85%',
  },
  timerBox: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 10,
  },
  timerText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  toolbar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 20,
    gap: 10,
    elevation: 5,
  },
  toolBtn: {
    padding: 15,
    backgroundColor: '#ddd',
    borderRadius: 10,
  },
  selectedBtn: {
    backgroundColor: '#4CAF50',
  },
  toolText: {
    fontWeight: 'bold',
  },
  resetBtn: {
    padding: 15,
    backgroundColor: '#FF6347',
    borderRadius: 10,
  },
  resetText: {
    color: 'white',
    fontWeight: 'bold',
  }
});