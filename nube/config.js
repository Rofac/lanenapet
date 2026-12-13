/* ================================================================
   CONFIGURACIÓN DE ESTA TIENDA (una copia de esta carpeta por cada tienda)
   1) "tienda": un nombre corto, sin espacios ni acentos (ej: "cupido"). No cambiarlo después.
   2) Los datos de Firebase: se copian de la consola de Firebase (ver GUIA_FIREBASE.txt).
      Mientras apiKey diga PEGAR_AQUI, el programa funciona en MODO PRUEBA (sin nube, sólo en ese navegador).
   3) "nombre" y "colores": cómo se ve la pantalla de ingreso y el catálogo online.
   ================================================================ */
window.CONFIG_NUBE = {
  tienda: 'lanena',
  nombre: 'La Nena Pet Shop',
  apiKey: 'AIzaSyDYjD07Fo7sPY9WeUp_QT0HO52pa9o9hRQ',
  authDomain: 'petshop-lanena.firebaseapp.com',
  projectId: 'petshop-lanena',
  storageBucket: 'petshop-lanena.firebasestorage.app',
  messagingSenderId: '526334421286',
  appId: '1:526334421286:web:71aa53eaf2f53d163eb9e7',
  colores: { side: '#2b2330', med: '#7a3d5f', vivo: '#e8508f', claro: '#fbd0e3', rgb: '232,80,143' },
  /* los locales (se cargan al crear la cuenta; después se cambian en Datos > Locales) */
  locales: [
    { nombre: 'Sáenz Peña', direccion: '9 de Julio 485, Sáenz Peña', whatsapp: '' },
    { nombre: 'Barranqueras', direccion: 'Diagonal Eva Perón 299, Barranqueras', whatsapp: '3624759699' },
  ],
};
