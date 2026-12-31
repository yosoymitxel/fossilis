// Fossilis · configuración de Tailwind para el CSS precompilado.
// El cargador de desarrollo inyectaba esta misma extensión desde index.html;
// ahora vive aquí y se compila una vez con `npm run build`.
module.exports = {
  content: [
    './index.html',
    './desarrollo.html',
    './src/**/*.{js,jsx}',
    './herramientas/**/*.html'
  ],
  future: {hoverOnlyWhenSupported: true},   // en táctil el hover se queda pegado tras tocar
  theme: {
    extend: {
      colors: {
        esquisto: 'rgb(var(--fondo) / <alpha-value>)',
        sedimento: 'rgb(var(--superficie) / <alpha-value>)',
        borde: 'rgb(var(--borde) / <alpha-value>)',
        tenue: 'rgb(var(--tenue) / <alpha-value>)',
        hueso: 'rgb(var(--tinta) / <alpha-value>)',
        cinta: 'rgb(var(--acento) / <alpha-value>)',
        arena: 'rgb(var(--arena) / <alpha-value>)',
        arcilla: 'rgb(var(--arcilla) / <alpha-value>)',
        piedra: 'rgb(var(--piedra) / <alpha-value>)'
      },
      textColor: {   // el acento y los materiales, como letra, llevan su versión legible en las salas claras
        cinta: 'rgb(var(--acento-letra) / <alpha-value>)',
        arena: 'rgb(var(--arena-letra) / <alpha-value>)',
        arcilla: 'rgb(var(--arcilla-letra) / <alpha-value>)'
      },
      fontFamily: {
        display: ['Archivo', 'system-ui', 'sans-serif'],
        sans: ['Archivo', 'system-ui', 'sans-serif']
      }
    }
  }
};
