import * as THREE from "three";

export function checkCollision(
  position: THREE.Vector3, 
  obstacles: THREE.Object3D[]
): boolean {
  const playerBoundingBox = new THREE.Box3().setFromCenterAndSize(
    position,
    new THREE.Vector3(0.6, 1.8, 0.6) // Player size
  );

  for (const obstacle of obstacles) {
    if ((obstacle as THREE.Mesh).geometry) {
      const obstacleBoundingBox = new THREE.Box3().setFromObject(obstacle);
      
      if (playerBoundingBox.intersectsBox(obstacleBoundingBox)) {
        return true; // Collision detected
      }
    }
  }
  
  return false; // No collision
}

export function getClosestCollisionPoint(
  position: THREE.Vector3,
  obstacles: THREE.Object3D[]
): THREE.Vector3 | null {
  let closestPoint: THREE.Vector3 | null = null;
  let closestDistance = Infinity;

  for (const obstacle of obstacles) {
    if ((obstacle as THREE.Mesh).geometry) {
      const obstacleBoundingBox = new THREE.Box3().setFromObject(obstacle);
      const clampedPoint = obstacleBoundingBox.clampPoint(position, new THREE.Vector3());
      const distance = position.distanceTo(clampedPoint);
      
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPoint = clampedPoint;
      }
    }
  }

  return closestPoint;
}

export function resolveCollision(
  currentPosition: THREE.Vector3,
  targetPosition: THREE.Vector3,
  obstacles: THREE.Object3D[]
): THREE.Vector3 {
  if (!checkCollision(targetPosition, obstacles)) {
    return targetPosition;
  }

  // Try sliding along walls
  const direction = targetPosition.clone().sub(currentPosition).normalize();
  const slideDistance = currentPosition.distanceTo(targetPosition);
  
  // Try X-axis slide
  const xSlide = currentPosition.clone().add(
    new THREE.Vector3(direction.x * slideDistance, 0, 0)
  );
  if (!checkCollision(xSlide, obstacles)) {
    return xSlide;
  }
  
  // Try Z-axis slide
  const zSlide = currentPosition.clone().add(
    new THREE.Vector3(0, 0, direction.z * slideDistance)
  );
  if (!checkCollision(zSlide, obstacles)) {
    return zSlide;
  }
  
  // If all else fails, stay at current position
  return currentPosition;
}
