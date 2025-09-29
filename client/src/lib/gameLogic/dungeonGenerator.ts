import * as THREE from "three";

export interface Room {
  id: string;
  position: [number, number, number];
  size: [number, number];
  type: 'start' | 'chamber' | 'corridor' | 'treasure' | 'boss';
  connections: string[];
  hasItems: boolean;
  hasMonster: boolean;
}

export interface Door {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  roomA: string;
  roomB: string;
  isOpen: boolean;
  isLocked: boolean;
}

export interface DungeonLayout {
  rooms: Room[];
  doors: Door[];
  playerSpawn: [number, number, number];
  exitPosition: [number, number, number];
}

export class DungeonGenerator {
  private roomCounter = 0;
  private doorCounter = 0;
  private random: () => number;

  generateDungeon(seed: number = Date.now(), complexity: number = 3): DungeonLayout {
    // Reset counters for new dungeon
    this.roomCounter = 0;
    this.doorCounter = 0;
    
    // Set up seeded random function
    this.random = this.seededRandom(seed);
    
    const rooms: Room[] = [];
    const doors: Door[] = [];
    
    // Start room (always at origin)
    const startRoom = this.createRoom([0, 0, 0], [12, 12], 'start');
    rooms.push(startRoom);
    
    // Generate main chambers
    const mainChambers = this.generateMainChambers(complexity);
    rooms.push(...mainChambers);
    
    // Connect rooms with corridors and doors
    const { corridors, roomDoors } = this.connectRooms(rooms);
    rooms.push(...corridors);
    doors.push(...roomDoors);
    
    // Add treasure rooms
    const treasureRooms = this.addTreasureRooms(rooms, complexity);
    rooms.push(...treasureRooms);
    
    // Add boss room at the end
    const bossRoom = this.createBossRoom(rooms);
    rooms.push(bossRoom);
    
    // Distribute items and monsters
    this.distributeContent(rooms);
    
    return {
      rooms,
      doors,
      playerSpawn: [0, 1, 0],
      exitPosition: [bossRoom.position[0], 1, bossRoom.position[2]]
    };
  }

  private createRoom(
    position: [number, number, number], 
    size: [number, number], 
    type: Room['type'],
    hasItems: boolean = false,
    hasMonster: boolean = false
  ): Room {
    return {
      id: `room_${this.roomCounter++}`,
      position,
      size,
      type,
      connections: [],
      hasItems,
      hasMonster
    };
  }

  private generateMainChambers(complexity: number): Room[] {
    const chambers: Room[] = [];
    const numChambers = 2 + complexity;
    
    const positions = [
      [20, 0, 0],
      [-20, 0, 15],
      [15, 0, -20],
      [-15, 0, -15],
      [25, 0, 20],
      [-25, 0, -20]
    ];
    
    for (let i = 0; i < Math.min(numChambers, positions.length); i++) {
      const size: [number, number] = [
        8 + this.random() * 6, 
        8 + this.random() * 6
      ];
      
      chambers.push(this.createRoom(
        positions[i] as [number, number, number],
        size,
        'chamber'
      ));
    }
    
    return chambers;
  }

  private connectRooms(rooms: Room[]): { corridors: Room[], roomDoors: Door[] } {
    const corridors: Room[] = [];
    const doors: Door[] = [];
    
    // Connect each room to at least one other room
    for (let i = 1; i < rooms.length; i++) {
      const currentRoom = rooms[i];
      const targetRoom = rooms[Math.floor(this.random() * i)];
      
      // Create corridor between rooms
      const corridor = this.createCorridor(currentRoom, targetRoom);
      if (corridor) {
        corridors.push(corridor);
        
        // Create doors
        const door1 = this.createDoor(currentRoom, corridor);
        const door2 = this.createDoor(corridor, targetRoom);
        doors.push(door1, door2);
        
        // Update connections
        currentRoom.connections.push(corridor.id);
        corridor.connections.push(currentRoom.id, targetRoom.id);
        targetRoom.connections.push(corridor.id);
      }
    }
    
    return { corridors, roomDoors: doors };
  }

  private createCorridor(roomA: Room, roomB: Room): Room | null {
    const [x1, , z1] = roomA.position;
    const [x2, , z2] = roomB.position;
    
    // Create L-shaped corridor
    const midX = x1;
    const midZ = z2;
    
    const corridorWidth = 3;
    const corridorLength = Math.abs(x2 - x1) + Math.abs(z2 - z1);
    
    return this.createRoom(
      [(x1 + x2) / 2, 0, (z1 + z2) / 2],
      [corridorLength / 2, corridorWidth],
      'corridor'
    );
  }

  private createDoor(roomA: Room, roomB: Room): Door {
    const [x1, y1, z1] = roomA.position;
    const [x2, y2, z2] = roomB.position;
    
    // Calculate door position between rooms
    const doorX = (x1 + x2) / 2;
    const doorY = 0;
    const doorZ = (z1 + z2) / 2;
    
    // Calculate rotation based on room positions
    const angle = Math.atan2(z2 - z1, x2 - x1);
    
    return {
      id: `door_${this.doorCounter++}`,
      position: [doorX, doorY, doorZ],
      rotation: [0, angle, 0],
      roomA: roomA.id,
      roomB: roomB.id,
      isOpen: this.random() > 0.3, // 70% chance to be open
      isLocked: this.random() < 0.2 // 20% chance to be locked
    };
  }

  private addTreasureRooms(existingRooms: Room[], complexity: number): Room[] {
    const treasureRooms: Room[] = [];
    const numTreasureRooms = Math.floor(complexity / 2) + 1;
    
    const treasurePositions = [
      [30, 0, 10],
      [-30, 0, -10],
      [10, 0, 30],
      [-10, 0, -30]
    ];
    
    for (let i = 0; i < Math.min(numTreasureRooms, treasurePositions.length); i++) {
      treasureRooms.push(this.createRoom(
        treasurePositions[i] as [number, number, number],
        [6, 6],
        'treasure',
        true, // Has items
        true  // Has monster guarding
      ));
    }
    
    return treasureRooms;
  }

  private createBossRoom(existingRooms: Room[]): Room {
    // Find the furthest position from start
    let maxDistance = 0;
    let bossPosition: [number, number, number] = [40, 0, 40];
    
    const candidates = [
      [40, 0, 40],
      [-40, 0, 40],
      [40, 0, -40],
      [-40, 0, -40]
    ];
    
    candidates.forEach(pos => {
      const distance = Math.sqrt(pos[0] * pos[0] + pos[2] * pos[2]);
      if (distance > maxDistance) {
        maxDistance = distance;
        bossPosition = pos as [number, number, number];
      }
    });
    
    return this.createRoom(
      bossPosition,
      [15, 15],
      'boss',
      true, // Has valuable items
      true  // Has boss monster
    );
  }

  private distributeContent(rooms: Room[]): void {
    rooms.forEach(room => {
      switch (room.type) {
        case 'start':
          room.hasItems = false;
          room.hasMonster = false;
          break;
        case 'chamber':
          room.hasItems = this.random() < 0.4; // 40% chance
          room.hasMonster = this.random() < 0.3; // 30% chance
          break;
        case 'corridor':
          room.hasItems = this.random() < 0.1; // 10% chance
          room.hasMonster = this.random() < 0.2; // 20% chance
          break;
        case 'treasure':
          room.hasItems = true;
          room.hasMonster = this.random() < 0.8; // 80% chance
          break;
        case 'boss':
          room.hasItems = true;
          room.hasMonster = true;
          break;
      }
    });
  }

  private seededRandom(seed: number) {
    let state = seed;
    return function() {
      state = (state * 9301 + 49297) % 233280;
      return state / 233280;
    };
  }
}

export const dungeonGenerator = new DungeonGenerator();