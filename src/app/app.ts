import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BannerCookies } from './componentes/banner-cookies/banner-cookies';
import { Footer } from './componentes/footer/footer';
import { Navbar } from './componentes/navbar/navbar';

/** Componente raíz: navbar arriba, la página de la ruta en el medio y el footer abajo. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer, BannerCookies],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
