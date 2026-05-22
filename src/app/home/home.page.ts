import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit
} from '@angular/core';
import {
  Gesture,
  GestureController
} from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class HomePage implements AfterViewInit {

  @ViewChild('gameCanvas', { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('gameArea', { static: true })
gameArea!: ElementRef;

constructor(
  private gestureCtrl: GestureController
) {}

  ctx!: CanvasRenderingContext2D;

  tileCount = 20;
  tileSize = 20;

  snake = [{ x: 10, y: 10 }];

  food = {
    x: 15,
    y: 15
  };

  velocityX = 1;
  velocityY = 0;

  score = 0;
  bestScore = 0;

  gameLoop: any;

  ngAfterViewInit() {
this.setupSwipeGesture();
    const canvas = this.canvasRef.nativeElement;

    this.ctx = canvas.getContext('2d')!;

    this.startGame();

    window.addEventListener(
      'keydown',
      this.handleKeyboard.bind(this)
    );
  }

  setupSwipeGesture() {

  const gesture: Gesture = this.gestureCtrl.create({
    el: this.gameArea.nativeElement,

    gestureName: 'swipe',

    onEnd: event => {

      const deltaX = event.deltaX;
      const deltaY = event.deltaY;

      // Horizontal swipe
      if (Math.abs(deltaX) > Math.abs(deltaY)) {

        if (deltaX > 0) {
          this.setDirection('RIGHT');
        } else {
          this.setDirection('LEFT');
        }

      } else {

        // Vertical swipe
        if (deltaY > 0) {
          this.setDirection('DOWN');
        } else {
          this.setDirection('UP');
        }
      }
    }
  });

  gesture.enable(true);
}

  startGame() {

    this.gameLoop = setInterval(() => {
      this.updateGame();
    }, 120);
  }

  updateGame() {

    const head = {
      x: this.snake[0].x + this.velocityX,
      y: this.snake[0].y + this.velocityY
    };

    if (
      head.x < 0 ||
      head.y < 0 ||
      head.x >= this.tileCount ||
      head.y >= this.tileCount
    ) {
      this.resetGame();
      return;
    }

    for (let part of this.snake) {
      if (part.x === head.x && part.y === head.y) {
        this.resetGame();
        return;
      }
    }

    this.snake.unshift(head);

    if (
      head.x === this.food.x &&
      head.y === this.food.y
    ) {

      this.score++;

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }

      this.generateFood();

    } else {
      this.snake.pop();
    }

    this.drawGame();
  }

  drawGame() {

    this.ctx.fillStyle = '#111827';

    this.ctx.fillRect(0, 0, 400, 400);

    this.ctx.strokeStyle = '#1f2937';

    for (let i = 0; i < this.tileCount; i++) {

      this.ctx.beginPath();
      this.ctx.moveTo(i * this.tileSize, 0);
      this.ctx.lineTo(i * this.tileSize, 400);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(0, i * this.tileSize);
      this.ctx.lineTo(400, i * this.tileSize);
      this.ctx.stroke();
    }

    this.ctx.fillStyle = '#39ff14';

    this.snake.forEach((segment, index) => {

      this.ctx.fillRect(
        segment.x * this.tileSize + 2,
        segment.y * this.tileSize + 2,
        this.tileSize - 4,
        this.tileSize - 4
      );

      if (index === 0) {

        this.ctx.fillStyle = 'white';

        this.ctx.beginPath();

        this.ctx.arc(
          segment.x * this.tileSize + 7,
          segment.y * this.tileSize + 7,
          2,
          0,
          Math.PI * 2
        );

        this.ctx.arc(
          segment.x * this.tileSize + 14,
          segment.y * this.tileSize + 7,
          2,
          0,
          Math.PI * 2
        );

        this.ctx.fill();

        this.ctx.fillStyle = '#39ff14';
      }
    });

    this.ctx.fillStyle = '#ff3b30';

    this.ctx.beginPath();

    this.ctx.arc(
      this.food.x * this.tileSize + 10,
      this.food.y * this.tileSize + 10,
      8,
      0,
      Math.PI * 2
    );

    this.ctx.fill();
  }

  generateFood() {

    this.food = {
      x: Math.floor(Math.random() * this.tileCount),
      y: Math.floor(Math.random() * this.tileCount)
    };
  }

  resetGame() {

    clearInterval(this.gameLoop);

    alert('Game Over');

    this.snake = [{ x: 10, y: 10 }];

    this.velocityX = 1;
    this.velocityY = 0;

    this.score = 0;

    this.generateFood();

    this.startGame();
  }

  setDirection(direction: string) {

    switch (direction) {

      case 'UP':

        if (this.velocityY !== 1) {
          this.velocityX = 0;
          this.velocityY = -1;
        }

        break;

      case 'DOWN':

        if (this.velocityY !== -1) {
          this.velocityX = 0;
          this.velocityY = 1;
        }

        break;

      case 'LEFT':

        if (this.velocityX !== 1) {
          this.velocityX = -1;
          this.velocityY = 0;
        }

        break;

      case 'RIGHT':

        if (this.velocityX !== -1) {
          this.velocityX = 1;
          this.velocityY = 0;
        }

        break;
    }
  }

  handleKeyboard(event: KeyboardEvent) {

    switch (event.key) {

      case 'ArrowUp':
        this.setDirection('UP');
        break;

      case 'ArrowDown':
        this.setDirection('DOWN');
        break;

      case 'ArrowLeft':
        this.setDirection('LEFT');
        break;

      case 'ArrowRight':
        this.setDirection('RIGHT');
        break;
    }
  }
}