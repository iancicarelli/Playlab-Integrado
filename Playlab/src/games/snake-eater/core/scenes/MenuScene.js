import Phaser from 'phaser';
import { crearTecladoYTactil } from '@/controles/ControlCombinado';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.sys.game.canvas;
    this.add.text(width / 2, height / 2 - 50, 'Snake Eater', {
      fontSize: '48px',
      color: '#fff'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 20, 'Presiona ENTER o toca la pantalla', {
      fontSize: '30px',
      color: '#0f0'
    }).setOrigin(0.5);

    const controllerType = this.registry.get('controllerType') || 'keyboard';
    const empezar = () => this.scene.start('GameScene', { controllerType });

    this.input.keyboard.once('keydown-ENTER', empezar);

    // El menú se maneja igual en los tres modos: tocar o espacio también empiezan
    const control = crearTecladoYTactil();
    control.alActuar(({ nombre, fase }) => {
      if (nombre === 'accion' && fase === 'inicio') empezar();
    });
    control.iniciar();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => control.detener());
    this.events.once(Phaser.Scenes.Events.DESTROY, () => control.detener());
  }
}
