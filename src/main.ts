import "./styles.css";
import { AnimationLoop } from "./core/animationLoop";
import type { ISimulationSettings } from "./core/contracts";
import { createGui } from "./core/gui";
import { createSceneContext } from "./core/scene";
import { UpdatableGroup } from "./core/updatableGroup";
import { createSolarSystem } from "./solar/solarSystem";
import { CameraController } from "./systems/cameraController";
import { LabelSystem } from "./systems/labelSystem";

const TIME_SCALE = 10000;

async function init(): Promise<void> {
  const app = document.getElementById("app");

  if (!(app instanceof HTMLElement)) {
    throw new Error("Root element '#app' was not found.");
  }

  const sceneContext = createSceneContext(app);
  const solarSystem = await createSolarSystem(sceneContext.scene);

  const settings: ISimulationSettings = {
    timeScale: TIME_SCALE,
    showOrbits: true,
    showAxes: false,
    showLabels: true,
    focusPlanet: "None",
  };

  solarSystem.setOrbitsVisible(settings.showOrbits);

  const labelSystem = new LabelSystem({
    container: app,
    camera: sceneContext.camera,
    targets: solarSystem.getPlanetLabelTargets(),
  });
  labelSystem.setLabelsVisible(settings.showLabels);

  const cameraController = new CameraController({
    camera: sceneContext.camera,
    controls: sceneContext.controls,
    domElement: sceneContext.renderer.domElement,
    focusTargets: solarSystem.getPlanetFocusTargets(),
    onEarthAtmosphereStrengthChange: (value: number) => {
      solarSystem.setEarthAtmosphereStrength(value);
    },
  });

  const updatableGroup = new UpdatableGroup([solarSystem, cameraController, labelSystem]);

  createGui({
    settings,
    orbitController: solarSystem,
    labelController: labelSystem,
    focusController: cameraController,
    planetNames: cameraController.getPlanetNames(),
    axesHelper: sceneContext.axesHelper,
  });

  const loop = new AnimationLoop({
    settings,
    updatable: updatableGroup,
    controls: sceneContext.controls,
    renderer: sceneContext.renderer,
    scene: sceneContext.scene,
    camera: sceneContext.camera,
  });

  loop.start();
}

init().catch((error: unknown) => {
  console.error("Failed to initialize solar system", error);
});
