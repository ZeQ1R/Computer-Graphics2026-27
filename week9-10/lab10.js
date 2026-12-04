
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'lil-gui'

const scene = new THREE.Scene()

const width = innerWidth / 2

const camera = new THREE.PerspectiveCamera(55, width / innerHeight, 0.1, 100)
camera.position.set(7, 6, 10)


THREE.ColorManagement.enabled = true

document.body.style.margin = '0'
document.body.style.display = 'flex'

const renderersRGB = new THREE.WebGLRenderer({ antialias: true })
renderersRGB.setSize(width, innerHeight)
renderersRGB.shadowMap.enabled = true
renderersRGB.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(renderersRGB.domElement)

const linearRenderer = new THREE.WebGLRenderer({ antialias: true })
linearRenderer.setSize(width, innerHeight)
linearRenderer.shadowMap.enabled = true
linearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace
document.body.appendChild(linearRenderer.domElement)


renderersRGB.toneMapping = THREE.ReinhardToneMapping
renderersRGB.toneMappingExposure = 5

linearRenderer.toneMapping = THREE.ACESFilmicToneMapping
linearRenderer.toneMappingExposure = 5

const control = new OrbitControls(camera, renderersRGB.domElement)

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x453e3e, side: THREE.DoubleSide })
)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0xbb4d4d, roughness: 0.35 })
)
sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({ color: 0x60382f, roughness: 0.5 })
)
cube.castShadow = true
cube.position.set(0, 1.3, 1)

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({ color: 0xe9e14b, roughness: 0.4 })
)
torus.castShadow = true
torus.position.set(3, 1.5, 0)
scene.add(sphere, cube, torus)

// const ambientLight = new THREE.AmbientLight(0XFFFFFF, 0.5)
// scene.add(ambientLight)

// const directionalLight = new THREE.DirectionalLight(0XFFFFFF, 2)
// directionalLight.castShadow = true
// directionalLight.position.set(6, 9, 5)
// scene.add(directionalLight)

// const pointLight = new THREE.PointLight(0xFF0000, 7)
// pointLight.position.set(-4, 2, 2)
// scene.add(pointLight)

// const pointHelper = new THREE.Mesh(
//     new THREE.SphereGeometry(0.15, 16, 8),
//     new MeshStandardMaterial({ color: 0xff8844 })
// )
// scene.add(pointHelper)

// const spot = new THREE.SpotLight(0x0000ff, 100)
// spot.position.set(-6, 8, -4)
// spot.castShadow = true
// scene.add(spot)

// const spotHelper = new THREE.CameraHelper(spot.shadow.camera)
// scene.add(spotHelper)

const light1 = new THREE.PointLight(0xffffff, 10)
light1.position.set(-2, 4, 2)
const light2 = new THREE.PointLight(0xffffff, 10)
light2.position.set(2, 4, 2)
scene.add(light1, light2)

//TODO : add a lil-gui panel with H, S and V sliders. Use hsvToRGB to convert the values and apply them to the sphere's color
function hsvToRGB(h, s, v) {
    const c = v * s                                  // chroma: strength of the color
    const hp = h / 60                                // 360 / 6 = which of the 6 sectors
    const x = c * (1 - Math.abs((hp % 2) - 1))       // blend value: rises and falls within a sector
    let r = 0, g = 0, b = 0
    if (hp < 1) { r = c; g = x }                     // Red -> Yellow (0-60)
    else if (hp < 2) { r = x; g = c }                // Yellow -> Green (60-120)
    else if (hp < 3) { g = c; b = x }                // Green -> Cyan (120-180)
    else if (hp < 4) { g = x; b = c }                // Cyan -> Blue (180-240)
    else if (hp < 5) { r = x; b = c }                // Blue -> Magenta (240-300)
    else { r = c; b = x }                            // Magenta -> Red (300-360)
    const m = v - c                                  // lifts all channels so the brightest equals V
    return { r: r + m, g: g + m, b: b + m }
}

// LIL-GUI HSV CONTROLS
const gui = new GUI()

const params = {
    H: 0,
    S: 0.6,
    V: 0.75
}

function updateSphereColor() {
    const rgb = hsvToRGB(params.H, params.S, params.V)

    sphere.material.color.setRGB(
        rgb.r,
        rgb.g,
        rgb.b,
        THREE.SRGBColorSpace
    )
}

gui.add(params, 'H', 0, 360, 1).name('Hue (H)').onChange(updateSphereColor)
gui.add(params, 'S', 0, 1, 0.01).name('Saturation (S)').onChange(updateSphereColor)
gui.add(params, 'V', 0, 1, 0.01).name('Value (V)').onChange(updateSphereColor)

updateSphereColor()

function animate() {
    requestAnimationFrame(animate)
    control.update()
    // pointHelper.position.copy(pointLight.position)
    renderersRGB.render(scene, camera)
    linearRenderer.render(scene, camera)

}
animate()
