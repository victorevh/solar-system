import type { IUpdatable } from "./contracts";

export class UpdatableGroup implements IUpdatable {
  constructor(private readonly updatables: IUpdatable[]) {}

  update(deltaSeconds: number, timeScale: number): void {
    this.updatables.forEach((updatable) => {
      updatable.update(deltaSeconds, timeScale);
    });
  }
}
