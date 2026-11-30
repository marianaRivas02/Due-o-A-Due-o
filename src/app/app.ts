// Component: para crear el componente
import { Component } from '@angular/core';
// RouterOutlet: el hueco donde aparece la página actual
import { RouterOutlet } from '@angular/router';
// Banner de cookies
import { BannerCookies } from './componentes/banner-cookies/banner-cookies';
// Pie de página
import { Footer } from './componentes/footer/footer';
// Menú de arriba
import { Navbar } from './componentes/navbar/navbar';

// Componente raíz: navbar arriba, la página en el medio y el footer abajo
@Component({
  // Etiqueta que está en index.html; ahí arranca la app
  selector: 'app-root',
  // Piezas que usa app.html
  imports: [RouterOutlet, Navbar, Footer, BannerCookies],
  // Archivo con el HTML del esqueleto
  templateUrl: './app.html',
  // Archivo con los estilos del esqueleto
  styleUrl: './app.css',
})
// Vacía: no necesita lógica, solo arma el esqueleto
export class App {}