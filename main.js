import * as THREE from 'https://cdn.skypack.dev/three@0.129.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.skypack.dev/three@0.129.0/examples/jsm/loaders/GLTFLoader.js';
import { gsap } from 'https://cdn.skypack.dev/gsap';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('container3D').appendChild(renderer.domElement);

// 1. إضاءة بيضاء قوية عشان تظهر الألوان الطبيعية للنحلة
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5); 
scene.add(ambientLight);

const topLight = new THREE.DirectionalLight(0xffffff, 2);
topLight.position.set(5, 5, 5);
scene.add(topLight);

let bee;
let mixer;
const loader = new GLTFLoader();

loader.load('./demon_bee_full_texture.glb', (gltf) => {
    bee = gltf.scene;
    
    // 2. إرجاع الألوان الطبيعية مع إضافة "لمعة" خفيفة
    bee.traverse((node) => {
        if (node.isMesh) {
            // بنخليها تستقبل الإضاءة بشكل طبيعي من غير ما نغير لونها لدهبي
            node.material.emissive = new THREE.Color(0xffffff); 
            node.material.emissiveIntensity = 0.1; // لمعة خفيفة جداً عشان تنور في الضلمة
        }
    });

    bee.scale.set(2.5, 2.5, 2.5);
    bee.position.set(0, -1, 0);
    scene.add(bee);
    
    mixer = new THREE.AnimationMixer(bee);
    if (gltf.animations.length > 0) {
        mixer.clipAction(gltf.animations[0]).play();
    }
    modelMove();
});

camera.position.z = 6;

// 3. حركة النحلة مع الماوس (تفاعل حقيقي)
window.addEventListener('mousemove', (e) => {
    if (bee) {
        // حساب مكان الماوس وتحويله لحركة دوران ناعمة
        const rotationX = (e.clientY / window.innerHeight - 0.5) * 0.5;
        const rotationY = (e.clientX / window.innerWidth - 0.5) * 0.5;
        
        gsap.to(bee.rotation, {
            x: rotationX,
            y: rotationY + 1.5, // 1.5 عشان تكون باصة للجنب شوية زي البداية
            duration: 0.5,
            ease: "power1.out"
        });
    }
});

// 4. مصفوفة الأماكن (باقي الكود زي ما هو)
const modelPositions = [
    { id: 'banner', position: { x: 0, y: -1, z: 2 }, rotation: { x: 0, y: 1.5, z: 0 } },
    { id: 'intro', position: { x: 2, y: -1, z: 0 }, rotation: { x: 0, y: -0.5, z: 0 } },
    { id: 'description', position: { x: -2, y: -1, z: 0 }, rotation: { x: 0.5, y: 0.8, z: 0 } },
    { id: 'contact', position: { x: 0, y: -0.5, z: 2.5 }, rotation: { x: 0, y: 3.14, z: 0 } },
];

const modelMove = () => {
    const sections = document.querySelectorAll('.section');
    let currentSection = 'banner';
    sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= window.innerHeight / 3) currentSection = section.id;
    });

    let activePos = modelPositions.findIndex((val) => val.id == currentSection);
    if (activePos >= 0 && bee) {
        let newCoords = modelPositions[activePos];
        gsap.to(bee.position, { x: newCoords.position.x, y: newCoords.position.y, z: newCoords.position.z, duration: 2 });
        gsap.to(bee.rotation, { x: newCoords.rotation.x, y: newCoords.rotation.y, z: newCoords.rotation.z, duration: 2 });
    }
};

window.addEventListener('scroll', () => { if (bee) modelMove(); });

function animate() {
    requestAnimationFrame(animate);
    if (mixer) mixer.update(0.015); 
    renderer.render(scene, camera);
}
animate();