import GUI from "lil-gui";
import type {
  ILabelVisibilityController,
  IOrbitVisibilityController,
  IPlanetFocusController,
  ISimulationSettings,
} from "./contracts";

interface GuiDeps {
  settings: ISimulationSettings;
  orbitController: IOrbitVisibilityController;
  labelController: ILabelVisibilityController;
  focusController: IPlanetFocusController;
  planetNames: string[];
  axesHelper: { visible: boolean };
}

export function createGui({
  settings,
  orbitController,
  labelController,
  focusController,
  planetNames,
  axesHelper,
}: GuiDeps): GUI {
  const gui = new GUI({ title: "Simulation Controls" });

  gui
    .add(settings, "timeScale", 1000, 50000, 100)
    .name("Time Scale")
    .onChange((value: number) => {
      settings.timeScale = value;
    });

  gui
    .add(settings, "showOrbits")
    .name("Show Orbits")
    .onChange((value: boolean) => {
      orbitController.setOrbitsVisible(value);
    });

  gui
    .add(settings, "showLabels")
    .name("Show Labels")
    .onChange((value: boolean) => {
      labelController.setLabelsVisible(value);
    });

  gui
    .add(settings, "showAxes")
    .name("Show Axes")
    .onChange((value: boolean) => {
      axesHelper.visible = value;
    });

  gui
    .add(settings, "focusPlanet", ["None", ...planetNames])
    .name("Focus Planet")
    .onChange((value: string) => {
      settings.focusPlanet = value;
      focusController.focusPlanet(value === "None" ? null : value);
    });

  return gui;
}
