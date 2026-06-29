import { Ball } from './Ball.js';
import { BallBody } from '../physics/BallBody.js';
import {
  getTriangleRackPositions,
  assignBallNumbers,
  CUE_BALL_X,
  RACK_APEX_Z,
} from '../utils/rackLayout.js';
import { getBallColor, isStripeBall } from '../utils/ballColors.js';

/**
 * BallRack — creates cue ball + 15-ball triangle and registers with physics.
 *
 * Creates 16 balls and registers each with PhysicsEngine.
 */
export class BallRack {
  /**
   * @param {THREE.Scene} scene
   * @param {import('../physics/PhysicsEngine.js').PhysicsEngine} physics
   */
  constructor(scene, physics) {
    /** @type {Ball[]} */
    this.balls = [];

    /** @type {BallBody[]} */
    this.bodies = [];

    /** @type {Ball|null} */
    this.cueBall = null;

    /** @type {BallBody|null} */
    this.cueBallBody = null;

    this._createCueBall(scene, physics);
    this._createRack(scene, physics);
  }

  _createCueBall(scene, physics) {
    const x = CUE_BALL_X;
    const z = RACK_APEX_Z;
    const color = getBallColor(0);

    const ball = new Ball(x, z, color);
    const body = new BallBody(x, z, 0, 0);
    body.isCue = true;
    body.number = 0;

    ball.addToScene(scene);
    physics.register(body, ball);

    this.cueBall = ball;
    this.cueBallBody = body;
    this.balls.push(ball);
    this.bodies.push(body);
  }

  _createRack(scene, physics) {
    const positions = assignBallNumbers(getTriangleRackPositions());

    for (const { x, z, number } of positions) {
      const color = getBallColor(number);
      const ball = new Ball(x, z, color, { isStripe: isStripeBall(number), number });
      const body = new BallBody(x, z, 0, 0);
      body.isCue = false;
      body.number = number;

      ball.addToScene(scene);
      physics.register(body, ball);

      this.balls.push(ball);
      this.bodies.push(body);
    }
  }

  /** Count of object balls in rack (excluding cue) */
  get objectBallCount() {
    return this.bodies.length - 1;
  }
}
