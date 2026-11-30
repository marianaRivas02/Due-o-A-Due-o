// Achica una foto y la convierte en texto para guardarla en localStorage
// (localStorage solo guarda texto y tiene unos 5 MB)
// Por defecto: ancho máximo 800 px y calidad 70 %
export function comprimirImagen(archivo: File, anchoMaximo = 800, calidad = 0.7): Promise<string> {
  // La página espera la respuesta (Promise)
  return new Promise((resolve, reject) => {
    // Dirección temporal para poder abrir la foto
    const urlTemporal = URL.createObjectURL(archivo);
    // Crea una imagen para cargar la foto
    const imagen = new Image();

    // Cuando la foto termina de cargar
    imagen.onload = () => {
      // Cuánto achicarla; si ya es pequeña, la deja igual (1)
      const escala = Math.min(1, anchoMaximo / imagen.width);
      // Lienzo invisible para dibujar la foto
      const lienzo = document.createElement('canvas');
      // Tamaño nuevo del lienzo
      lienzo.width = Math.round(imagen.width * escala);
      lienzo.height = Math.round(imagen.height * escala);
      // El "pincel" para dibujar en el lienzo
      const contexto = lienzo.getContext('2d');
      // Borra la dirección temporal, ya no se necesita
      URL.revokeObjectURL(urlTemporal);

      // Si no hay pincel, error
      if (!contexto) {
        reject(new Error('No se pudo procesar la imagen.'));
        return;
      }
      // Dibuja la foto más pequeña en el lienzo
      contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      // Convierte el dibujo en texto JPEG con calidad 70 %
      resolve(lienzo.toDataURL('image/jpeg', calidad));
    };

    // Si la foto está dañada o no es imagen
    imagen.onerror = () => {
      URL.revokeObjectURL(urlTemporal);
      reject(new Error(`No se pudo leer la imagen ${archivo.name}.`));
    };

    // Empieza a cargar la foto
    imagen.src = urlTemporal;
  });
}