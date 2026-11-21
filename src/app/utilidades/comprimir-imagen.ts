/**
 * Reduce una foto y la convierte en texto (data URL) para poder guardarla en localStorage.
 * localStorage solo acepta texto y tiene poco espacio (unos 5 MB), por eso se achica:
 * ancho máximo 800 px y calidad JPEG 70 %.
 */
export function comprimirImagen(archivo: File, anchoMaximo = 800, calidad = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const urlTemporal = URL.createObjectURL(archivo);
    const imagen = new Image();

    imagen.onload = () => {
      const escala = Math.min(1, anchoMaximo / imagen.width);
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.round(imagen.width * escala);
      lienzo.height = Math.round(imagen.height * escala);

      const contexto = lienzo.getContext('2d');
      URL.revokeObjectURL(urlTemporal);
      if (!contexto) {
        reject(new Error('No se pudo procesar la imagen.'));
        return;
      }
      contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      resolve(lienzo.toDataURL('image/jpeg', calidad));
    };

    imagen.onerror = () => {
      URL.revokeObjectURL(urlTemporal);
      reject(new Error(`No se pudo leer la imagen ${archivo.name}.`));
    };

    imagen.src = urlTemporal;
  });
}
