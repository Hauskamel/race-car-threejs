import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as CANNON from 'cannon-es';
import CannonDebugger from 'cannon-es-debugger';

import Car from './car';



const device = {
  width: window.innerWidth,
  height: window.innerHeight,
  pixelRatio: window.devicePixelRatio
};



export default class Three {
  constructor(canvas) {
    this.canvas = canvas;

    // Loaders
    this.loader = new GLTFLoader();

    // Scene
    this.scene = new THREE.Scene();

    // Camera
    this.controls = new THREE.Controls();
    this.camera = new THREE.PerspectiveCamera(
      75,
      device.width / device.height,
      1,
      2000
    );
    this.camera.position.set(12, 15, 12);

    // axes helper
    this.axesHelper = new THREE.AxesHelper(100);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true
    });

    this.renderer.setSize(device.width, device.height);
    this.renderer.setPixelRatio(Math.min(device.pixelRatio, 2));

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;

    // Physics
    this.physicsWorld = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0),
      broadphase: new CANNON.SAPBroadphase()
    })
  
    this.cannonDebugger = new CannonDebugger(this.scene, this.physicsWorld, {});

    // Textcontent
    this.cameraPositionDiv = document.querySelector("#cameraPosition");

    // car
    this.car = new Car(this.scene, this.physicsWorld);

    // Clock
    this.clock = new THREE.Clock();

    // adding to the scene
    this.scene.add(this.camera);
    this.scene.add(this.axesHelper);

    // Setup
    this.setLights();
    this.setRaceTrackModel();
    this.setResize();
    this.setupPhysicsObjects();
    this.driveCar();

    // Start render loop
    this.render();
  }



  // ===============================
  // LIGHTS
  // ===============================
  setLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(3, 5, 2);
    directionalLight.castShadow = true

    const pointLight1 = new THREE.PointLight(0xffffff, 2)
    pointLight1.position.set(10,10,10)
    
    this.scene.add(pointLight1)
    this.scene.add(ambientLight);
    this.scene.add(directionalLight);
  }



  // ===============================
  // GLTF MODELS
  // ===============================
  setRaceTrackModel () {
    this.loader.load('/models/low_poly_race_track/scene.gltf',
      (gltf) => {
        const raceTrack = gltf.scene;

        raceTrack.scale.set(1.5,1.5,1.5);
        raceTrack.position.set(0, 0, 0);

        this.scene.add(raceTrack);
      }, undefined,
      (error) => {
        console.error('GLTF load error:', error);
      }
    )
  }



  // ===============================
  // PHYSICS
  // ===============================
  // ---> setup of all physical objects (car, floor,...)
  setupPhysicsObjects () {
    const size = 4.3;
    const halfExtents = new CANNON.Vec3(size, size, size);

    // FLOOR
    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Plane(halfExtents)
    });
    groundBody.position.set(0, 3.2, 0);
    groundBody.quaternion.setFromEuler(-Math.PI / 2,0, 0);
    this.physicsWorld.addBody(groundBody);
  }


  
  // ===============================
  // CAR DRIVING LOGIC
  // ===============================
  driveCar () {
    window.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") {
        this.accelarateCar();
      } else if (event.key === "ArrowDown") {
        this.decelerateCar();
      }      
    })
  }


  
  // ===============================
  // RESIZE
  // ===============================
  setResize() {
    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    device.width = window.innerWidth;
    device.height = window.innerHeight;

    this.camera.aspect = device.width / device.height;

    this.camera.updateProjectionMatrix();

    this.renderer.setSize(device.width, device.height);
    this.renderer.setPixelRatio(Math.min(device.pixelRatio, 2));
  }



  // ===============================
  // RENDER LOOP
  // ===============================
  render() {
    this.physicsWorld.fixedStep();
    this.cannonDebugger.update();

    // current camera position
    this.cameraPositionDiv.textContent = `x: ${this.camera.position.x.toFixed(0)}, y: ${this.camera.position.y.toFixed(0)}, z: ${this.camera.position.z.toFixed(0)}`

    // Controls damping
    this.controls.update();

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.render.bind(this));
  }
}