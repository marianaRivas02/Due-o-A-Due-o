import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cookies } from '../../servicios/cookies';

/** Banner que pide aceptar o rechazar las cookies. Solo aparece si aún no ha respondido. */
@Component({
  selector: 'app-banner-cookies',
  imports: [RouterLink],
  templateUrl: './banner-cookies.html',
  styleUrl: './banner-cookies.css',
})
export class BannerCookies {
  protected readonly cookies = inject(Cookies);
}
