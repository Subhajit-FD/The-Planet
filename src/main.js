import gsap from "gsap";
import "./style.css";

import * as THREE from "three";
import {HDRLoader} from "three/addons/loaders/HDRLoader.js";
import {SplitText} from "gsap/SplitText";


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  25,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 9;
const canvas = document.getElementById("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const textureLoader = new THREE.TextureLoader();

const radius = 1;
const segments = 70;
const textures = ["./csilla/color.png","./earth/map.jpg","./venus/map.jpg","./volcanic/color.png"]

const planetData = [
  { name: "Earth", description: "A planet full of life." },
  { name: "Venus", description: "The hottest planet in our solar system." },
  { name: "Volcanic", description: "A fiery planet of molten rock." },
  { name: "Csilla", description: "A cold, distant world." },
];

const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");

const loader = new HDRLoader();
const envMap = await loader.loadAsync( 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/moonlit_golf_2k.hdr' );
envMap.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = envMap;



const sphereGroup = new THREE.Group();

for (let i = 0; i < 4; i++) {
  const texture = textureLoader.load(textures[i]);
  texture.colorSpace = THREE.SRGBColorSpace;

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius, segments, segments),
    new THREE.MeshStandardMaterial({map:texture})
  );
 

  const angle = (i / 4) * (Math.PI * 2);
  const orbitRadius = 5;
  sphere.position.x = Math.cos(angle) * orbitRadius;
  sphere.position.z = Math.sin(angle) * orbitRadius;
  

  sphereGroup.add(sphere);
}
sphereGroup.rotation.x = 0.1;
sphereGroup.position.y = -0.4;
scene.add(sphereGroup);


let activePlanetIndex = 0;
let isAnimating = false; // Flag to prevent multiple animations from stacking

gsap.registerPlugin(SplitText);

function updatePlanetInfo(index) {
  const currentPlanet = planetData[index];

  // Clear previous SplitText instances if they exist and animate out
  if (title.split && title.split.revert) title.split.revert();
  if (subtitle.split && subtitle.split.revert) subtitle.split.revert();

  // Update text content
  title.textContent = currentPlanet.name;
  subtitle.textContent = currentPlanet.description;

  // Animate new text in using SplitText
  title.split = new SplitText(title, { type: "words" });
  subtitle.split = new SplitText(subtitle, { type: "chars" });

  gsap.from(title.split.words, {
    opacity: 0,
    y: 20,
    duration: 0.3,
    stagger: 0.05,
    ease: "power2.out",
    delay: 0.1, // Slight delay after rotation starts
  });

  gsap.from(subtitle.split.chars, {
    opacity: 0,
    y: 20,
    duration: 0.3,
    stagger: 0.02,
    ease: "power2.out",
    delay: 0.2, // Slight delay after title
  });
}

// Initial display of the first planet's info
updatePlanetInfo(activePlanetIndex);

function rotateAndDisplayNextPlanet() {
  if (isAnimating) return; // Prevent new animations if one is already in progress

  isAnimating = true;
  const nextPlanetIndex = (activePlanetIndex + 1) % planetData.length;

  gsap.to(sphereGroup.rotation, {
    y: sphereGroup.rotation.y + Math.PI / 2, // Rotate by a fixed amount
    duration: 2,
    ease: "expo.inOut",
    onComplete: () => {
      activePlanetIndex = nextPlanetIndex; // Update active index only after animation completes
      updatePlanetInfo(activePlanetIndex);
      isAnimating = false;
    },
  });
}

if (window.innerWidth < 768) {
  window.addEventListener("pointermove", rotateAndDisplayNextPlanet);
} else {
  window.addEventListener("wheel", rotateAndDisplayNextPlanet);
}


const starsTexture = textureLoader.load("./stars.jpg");
starsTexture.colorSpace = THREE.SRGBColorSpace;
const bigSphere = new THREE.Mesh(
  new THREE.SphereGeometry(50, 64, 64),
  new THREE.MeshStandardMaterial({
    map: starsTexture,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.4,
  })
);
scene.add(bigSphere);

const preLoader = document.getElementById("pre-loader");
const count = {value: 0};
const tl = gsap.timeline();
tl.to(count, {
  value: 100,
  duration: 3,
  ease: "circ.inOut",
  onUpdate: () => {
    preLoader.innerHTML = `${Math.floor(count.value)}%`;
  }
})
.to(preLoader, {
  top: "-100%",
  duration: 1,
  ease: "power2.inOut"
}, "-=0.5");

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  sphereGroup.children.forEach((sphere) => {
    sphere.rotation.y = clock.getElapsedTime() * 0.2;
  });
  renderer.render(scene, camera);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", onWindowResize);

animate();



