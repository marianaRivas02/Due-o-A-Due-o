// Component: para crear el componente
import { Component } from '@angular/core';
// RouterLink: para el botón que lleva a Publicar
import { RouterLink } from '@angular/router';
// Componente de íconos y la lista de nombres de íconos válidos
import { Icono, NombreIcono } from '../../componentes/icono/icono';

// Molde de cada paso de "Cómo funciona"
interface Paso {
  titulo: string;
  texto: string;
  // Solo puede ser un nombre de ícono que exista
  icono: NombreIcono;
}

// Molde de cada plan
interface PlanInfo {
  nombre: string;
  precio: string;
  // Lista de lo que incluye
  beneficios: string[];
  // true si es el recomendado (borde naranja y sello)
  recomendado: boolean;
}

// Molde de cada pregunta frecuente
interface Pregunta {
  pregunta: string;
  respuesta: string;
}

@Component({
  // Etiqueta del componente
  selector: 'app-informativo',
  // Lo que usa el HTML
  imports: [RouterLink, Icono],
  // Archivos de HTML y estilos
  templateUrl: './informativo.html',
  styleUrl: './informativo.css',
})
export class Informativo {
  // Los 3 pasos de "Cómo funciona" (el HTML los recorre con @for)
  protected readonly pasos: Paso[] = [
    { titulo: 'Crea tu cuenta', texto: 'Regístrate gratis como propietario o como comprador.', icono: 'usuario' },
    { titulo: 'Publica o busca', texto: 'Sube tu inmueble con fotos o encuentra el que necesitas cerca de ti.', icono: 'publicar' },
    { titulo: 'Habla directo', texto: 'Comprador y dueño se contactan sin intermediarios ni comisiones.', icono: 'correo' },
  ];

  // Los 3 planes; Destacado es el recomendado
  protected readonly planes: PlanInfo[] = [
    { nombre: 'Básico', precio: '$0', beneficios: ['Publicación por 30 días', 'Hasta 5 fotos', 'Contacto directo'], recomendado: false },
    { nombre: 'Destacado', precio: '$29.900/mes', beneficios: ['Aparece en el inicio', 'Hasta 10 fotos', 'Estadísticas de visitas'], recomendado: true },
    { nombre: 'Premium', precio: '$59.900/mes', beneficios: ['Todo lo de Destacado', 'Primero en las búsquedas', 'Soporte prioritario'], recomendado: false },
  ];

  // Las 4 preguntas frecuentes
  protected readonly preguntas: Pregunta[] = [
    { pregunta: '¿Cobran comisión por vender o arrendar?', respuesta: 'No. El negocio es directo entre el dueño y el interesado. Solo pagas el plan si eliges uno de pago.' },
    { pregunta: '¿Cómo sé que el dueño es real?', respuesta: 'Cada publicación está ligada a una cuenta con correo verificado. Si ves algo raro, puedes reportarlo en Soporte.' },
    { pregunta: '¿Qué documentos necesito para arrendar?', respuesta: 'Normalmente cédula, certificado laboral o de ingresos y un codeudor. El dueño define los requisitos.' },
    { pregunta: '¿En qué ciudades funcionan?', respuesta: 'Por ahora en Manizales, Villamaría, Chinchiná y Neira (Caldas).' },
  ];
}