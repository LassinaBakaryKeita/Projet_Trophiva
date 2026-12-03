import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PublicHeaderComponent } from './public-header.component';
import { PublicFooterComponent } from './public-footer.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, PublicHeaderComponent, PublicFooterComponent],
  template: `
    <div class="public-shell">
      <app-public-header></app-public-header>
      <main class="public-main">
        <router-outlet></router-outlet>
      </main>
      <app-public-footer></app-public-footer>
    </div>
  `,
  styles: [`
    .public-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .public-main {
      flex: 1;
    }
  `]
})
export class PublicLayoutComponent { }
