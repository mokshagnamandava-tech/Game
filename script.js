// ============================================
// STACK GAME
// ============================================


// ============================================
// VARIABLES
// ============================================

let camera;
let scene;
let renderer;
let world;

let lastTime = 0;

let stack = [];
let overhangs = [];

let gameStarted = false;
let gameEnded = false;


// ============================================
// GAME SETTINGS
// ============================================

const boxHeight = 1;

const originalBoxSize = 3;

// Slower speed
const blockSpeed = 0.004;


// ============================================
// HTML ELEMENTS
// ============================================

const scoreElement =
  document.getElementById("score");

const instructionsElement =
  document.getElementById("instructions");

const resultsElement =
  document.getElementById("results");

const startBtn =
  document.getElementById("startBtn");

const restartBtn =
  document.getElementById("restartBtn");


// ============================================
// INITIALIZE
// ============================================

init();


// ============================================
// INIT
// ============================================

function init() {

  gameStarted = false;

  gameEnded = false;

  lastTime = 0;

  stack = [];

  overhangs = [];


  // ------------------------------------------
  // PHYSICS
  // ------------------------------------------

  world = new CANNON.World();

  world.gravity.set(
    0,
    -10,
    0
  );

  world.broadphase =
    new CANNON.NaiveBroadphase();

  world.solver.iterations = 20;


  // ------------------------------------------
  // CAMERA
  // ------------------------------------------

  const aspect =
    window.innerWidth /
    window.innerHeight;

  const width = 10;

  const height =
    width / aspect;


  camera =
    new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      0,
      100
    );


  camera.position.set(
    4,
    4,
    4
  );

  camera.lookAt(
    0,
    0,
    0
  );


  // ------------------------------------------
  // SCENE
  // ------------------------------------------

  scene =
    new THREE.Scene();


  // ------------------------------------------
  // FOUNDATION
  // ------------------------------------------

  addLayer(
    0,
    0,
    originalBoxSize,
    originalBoxSize,
    null
  );


  // ------------------------------------------
  // FIRST MOVING BLOCK
  // ------------------------------------------

  addLayer(
    -10,
    0,
    originalBoxSize,
    originalBoxSize,
    "x"
  );


  // ------------------------------------------
  // LIGHTS
  // ------------------------------------------

  const ambientLight =
    new THREE.AmbientLight(
      0xffffff,
      0.7
    );

  scene.add(
    ambientLight
  );


  const directionalLight =
    new THREE.DirectionalLight(
      0xffffff,
      0.7
    );

  directionalLight.position.set(
    10,
    20,
    10
  );

  scene.add(
    directionalLight
  );


  // ------------------------------------------
  // RENDERER
  // ------------------------------------------

  renderer =
    new THREE.WebGLRenderer({
      antialias: true
    });


  renderer.setPixelRatio(
    Math.min(
      window.devicePixelRatio || 1,
      2
    )
  );


  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );


  renderer.domElement.style.touchAction =
    "none";

  renderer.domElement.style.userSelect =
    "none";

  renderer.domElement.style.webkitUserSelect =
    "none";


  document.body.appendChild(
    renderer.domElement
  );


  // ------------------------------------------
  // ANIMATION
  // ------------------------------------------

  renderer.setAnimationLoop(
    animation
  );


  // ------------------------------------------
  // CONTROLS
  // ------------------------------------------

  setupControls();


  // ------------------------------------------
  // RESIZE
  // ------------------------------------------

  window.addEventListener(
    "resize",
    resizeGame
  );


  render();
}


// ============================================
// CONTROLS
// ============================================

function setupControls() {


  // ------------------------------------------
  // START BUTTON
  // ------------------------------------------

  startBtn.addEventListener(
    "click",
    function (event) {

      event.preventDefault();

      event.stopPropagation();

      startGame();

    }
  );


  // ------------------------------------------
  // RESTART BUTTON
  // ------------------------------------------

  restartBtn.addEventListener(
    "click",
    function (event) {

      event.preventDefault();

      event.stopPropagation();

      restartGame();

    }
  );


  // ------------------------------------------
  // MOBILE TOUCH
  // ------------------------------------------

  renderer.domElement.addEventListener(
    "touchstart",
    function (event) {

      event.preventDefault();

      event.stopPropagation();


      if (!gameStarted) {
        return;
      }


      if (gameEnded) {
        return;
      }


      dropBlock();

    },
    {
      passive: false
    }
  );


  // ------------------------------------------
  // DESKTOP MOUSE
  // ------------------------------------------

  renderer.domElement.addEventListener(
    "mousedown",
    function (event) {

      event.preventDefault();


      if (!gameStarted) {
        return;
      }


      if (gameEnded) {
        return;
      }


      dropBlock();

    }
  );


  // ------------------------------------------
  // SPACEBAR
  // ------------------------------------------

  window.addEventListener(
    "keydown",
    function (event) {

      if (
        event.code !== "Space"
      ) {
        return;
      }


      event.preventDefault();


      if (!gameStarted) {
        return;
      }


      if (gameEnded) {
        return;
      }


      dropBlock();

    }
  );
}


// ============================================
// START GAME
// ============================================

function startGame() {

  gameStarted = true;

  gameEnded = false;

  lastTime = 0;


  // Hide start screen

  instructionsElement.style.display =
    "none";


  // Hide game over

  resultsElement.style.display =
    "none";


  // Reset score

  scoreElement.innerText =
    "0";


  // Reset arrays

  stack = [];

  overhangs = [];


  // ------------------------------------------
  // RESET PHYSICS
  // ------------------------------------------

  while (
    world.bodies.length > 0
  ) {

    world.removeBody(
      world.bodies[0]
    );

  }


  // ------------------------------------------
  // REMOVE OLD MESHES
  // ------------------------------------------

  const meshes =
    scene.children.filter(
      child =>
        child.type === "Mesh"
    );


  meshes.forEach(
    function (mesh) {

      scene.remove(
        mesh
      );

    }
  );


  // ------------------------------------------
  // FOUNDATION
  // ------------------------------------------

  addLayer(
    0,
    0,
    originalBoxSize,
    originalBoxSize,
    null
  );


  // ------------------------------------------
  // FIRST BLOCK
  // ------------------------------------------

  addLayer(
    -10,
    0,
    originalBoxSize,
    originalBoxSize,
    "x"
  );


  // ------------------------------------------
  // RESET CAMERA
  // ------------------------------------------

  camera.position.set(
    4,
    4,
    4
  );

  camera.lookAt(
    0,
    0,
    0
  );


  render();
}


// ============================================
// RESTART
// ============================================

function restartGame() {

  startGame();
}


// ============================================
// ADD LAYER
// ============================================

function addLayer(
  x,
  z,
  width,
  depth,
  direction
) {

  const y =
    boxHeight *
    stack.length;


  const layer =
    generateBox(
      x,
      y,
      z,
      width,
      depth,
      false
    );


  layer.direction =
    direction;


  stack.push(
    layer
  );
}


// ============================================
// ADD OVERHANG
// ============================================

function addOverhang(
  x,
  z,
  width,
  depth
) {

  const y =
    boxHeight *
    (stack.length - 1);


  const overhang =
    generateBox(
      x,
      y,
      z,
      width,
      depth,
      true
    );


  overhangs.push(
    overhang
  );
}


// ============================================
// CREATE BLOCK
// ============================================

function generateBox(
  x,
  y,
  z,
  width,
  depth,
  falls
) {


  // ------------------------------------------
  // THREE.JS
  // ------------------------------------------

  const geometry =
    new THREE.BoxGeometry(
      width,
      boxHeight,
      depth
    );


  const hue =
    Math.min(
      220,
      30 + stack.length * 5
    );


  const material =
    new THREE.MeshLambertMaterial({
      color:
        new THREE.Color(
          `hsl(${hue}, 100%, 50%)`
        )
    });


  const mesh =
    new THREE.Mesh(
      geometry,
      material
    );


  mesh.position.set(
    x,
    y,
    z
  );


  scene.add(
    mesh
  );


  // ------------------------------------------
  // CANNON.JS
  // ------------------------------------------

  const shape =
    new CANNON.Box(
      new CANNON.Vec3(
        width / 2,
        boxHeight / 2,
        depth / 2
      )
    );


  const mass =
    falls ? 5 : 0;


  const body =
    new CANNON.Body({
      mass: mass,
      shape: shape
    });


  body.position.set(
    x,
    y,
    z
  );


  world.addBody(
    body
  );


  return {

    threejs: mesh,

    cannonjs: body,

    width: width,

    depth: depth

  };
}


// ============================================
// DROP BLOCK
// ============================================

function dropBlock() {

  if (!gameStarted) {
    return;
  }


  if (gameEnded) {
    return;
  }


  splitBlock();
}


// ============================================
// SPLIT BLOCK
// ============================================

function splitBlock() {

  const topLayer =
    stack[
      stack.length - 1
    ];


  const previousLayer =
    stack[
      stack.length - 2
    ];


  if (
    !topLayer ||
    !previousLayer
  ) {
    return;
  }


  const direction =
    topLayer.direction;


  const size =
    direction === "x"
      ? topLayer.width
      : topLayer.depth;


  const delta =
    topLayer.threejs.position[
      direction
    ] -
    previousLayer.threejs.position[
      direction
    ];


  const overhangSize =
    Math.abs(delta);


  const overlap =
    size -
    overhangSize;


  // ------------------------------------------
  // SUCCESS
  // ------------------------------------------

  if (overlap > 0) {

    cutBox(
      topLayer,
      overlap,
      size,
      delta
    );


    const shift =
      (
        overlap / 2 +
        overhangSize / 2
      ) *
      Math.sign(delta);


    const overhangX =
      direction === "x"
        ? topLayer.threejs.position.x +
          shift
        : topLayer.threejs.position.x;


    const overhangZ =
      direction === "z"
        ? topLayer.threejs.position.z +
          shift
        : topLayer.threejs.position.z;


    const overhangWidth =
      direction === "x"
        ? overhangSize
        : topLayer.width;


    const overhangDepth =
      direction === "z"
        ? overhangSize
        : topLayer.depth;


    addOverhang(
      overhangX,
      overhangZ,
      overhangWidth,
      overhangDepth
    );


    // Score

    scoreElement.innerText =
      stack.length - 1;


    // Next direction

    const nextDirection =
      direction === "x"
        ? "z"
        : "x";


    const nextX =
      direction === "x"
        ? topLayer.threejs.position.x
        : -10;


    const nextZ =
      direction === "z"
        ? topLayer.threejs.position.z
        : -10;


    // Add next block

    addLayer(
      nextX,
      nextZ,
      topLayer.width,
      topLayer.depth,
      nextDirection
    );

  }

  else {

    gameOver();

  }
}


// ============================================
// CUT BLOCK
// ============================================

function cutBox(
  topLayer,
  overlap,
  size,
  delta
) {

  const direction =
    topLayer.direction;


  const newWidth =
    direction === "x"
      ? overlap
      : topLayer.width;


  const newDepth =
    direction === "z"
      ? overlap
      : topLayer.depth;


  topLayer.width =
    newWidth;

  topLayer.depth =
    newDepth;


  // Three.js

  topLayer.threejs.scale[
    direction
  ] =
    overlap / size;


  topLayer.threejs.position[
    direction
  ] -=
    delta / 2;


  // Cannon.js

  topLayer.cannonjs.position[
    direction
  ] -=
    delta / 2;


  const shape =
    new CANNON.Box(
      new CANNON.Vec3(
        newWidth / 2,
        boxHeight / 2,
        newDepth / 2
      )
    );


  topLayer.cannonjs.shapes = [];


  topLayer.cannonjs.addShape(
    shape
  );
}


// ============================================
// GAME OVER
// ============================================

function gameOver() {

  const topLayer =
    stack[
      stack.length - 1
    ];


  if (!topLayer) {
    return;
  }


  // Falling block

  addOverhang(
    topLayer.threejs.position.x,
    topLayer.threejs.position.z,
    topLayer.width,
    topLayer.depth
  );


  // Remove current block

  world.removeBody(
    topLayer.cannonjs
  );


  scene.remove(
    topLayer.threejs
  );


  gameEnded = true;


  // Show game over screen

  resultsElement.style.display =
    "flex";
}


// ============================================
// ANIMATION
// ============================================

function animation(time) {

  // First frame

  if (lastTime === 0) {

    lastTime =
      time;

    render();

    return;
  }


  // Calculate time

  const timePassed =
    Math.min(
      time - lastTime,
      50
    );


  lastTime =
    time;


  // ------------------------------------------
  // BEFORE START
  // ------------------------------------------

  if (!gameStarted) {

    updatePhysics(
      timePassed
    );

    render();

    return;
  }


  // ------------------------------------------
  // GAME OVER
  // ------------------------------------------

  if (gameEnded) {

    updatePhysics(
      timePassed
    );

    render();

    return;
  }


  // ------------------------------------------
  // CURRENT BLOCK
  // ------------------------------------------

  const topLayer =
    stack[
      stack.length - 1
    ];


  if (!topLayer) {
    return;
  }


  // ------------------------------------------
  // MOVE BLOCK
  // ------------------------------------------

  topLayer.threejs.position[
    topLayer.direction
  ] +=
    blockSpeed *
    timePassed;


  topLayer.cannonjs.position[
    topLayer.direction
  ] +=
    blockSpeed *
    timePassed;


  // ------------------------------------------
  // COMPLETELY MISSED
  // ------------------------------------------

  if (
    topLayer.threejs.position[
      topLayer.direction
    ] > 10
  ) {

    gameOver();

  }


  // ------------------------------------------
  // CAMERA
  // ------------------------------------------

  const targetCameraY =
    boxHeight *
    (stack.length - 2) +
    4;


  if (
    camera.position.y <
    targetCameraY
  ) {

    camera.position.y +=
      blockSpeed *
      timePassed;

  }


  // ------------------------------------------
  // PHYSICS
  // ------------------------------------------

  updatePhysics(
    timePassed
  );


  render();
}


// ============================================
// PHYSICS
// ============================================

function updatePhysics(
  timePassed
) {

  world.step(
    Math.min(
      timePassed / 1000,
      0.05
    )
  );


  overhangs.forEach(
    function (element) {

      element.threejs.position.copy(
        element.cannonjs.position
      );


      element.threejs.quaternion.copy(
        element.cannonjs.quaternion
      );

    }
  );
}


// ============================================
// RENDER
// ============================================

function render() {

  renderer.render(
    scene,
    camera
  );
}


// ============================================
// RESIZE
// ============================================

function resizeGame() {

  const aspect =
    window.innerWidth /
    window.innerHeight;


  const width = 10;


  const height =
    width /
    aspect;


  camera.left =
    -width / 2;


  camera.right =
    width / 2;


  camera.top =
    height / 2;


  camera.bottom =
    -height / 2;


  camera.updateProjectionMatrix();


  renderer.setPixelRatio(
    Math.min(
      window.devicePixelRatio || 1,
      2
    )
  );


  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );


  render();
}


// ============================================
// MOBILE PAGE PROTECTION
// ============================================

document.addEventListener(
  "touchmove",
  function (event) {

    event.preventDefault();

  },
  {
    passive: false
  }
);


document.addEventListener(
  "dblclick",
  function (event) {

    event.preventDefault();

  }
);


document.addEventListener(
  "contextmenu",
  function (event) {

    event.preventDefault();

  }
);