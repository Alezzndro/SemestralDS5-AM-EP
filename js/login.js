// Seleccionar los elementos HTML
const formularioLogin = document.querySelector('form');
const correoLogin = document.querySelector('#correo-login');
const contrasenaLogin = document.querySelector('#contrasena-login');
const botonLogin = document.querySelector('button[type="submit"]');

// Función para validar el formulario
function formularioEsValido() {
  // Primero validar el correo electronico
  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLogin.value.trim());
  // Segundo validar la contraseña
  const contrasenaValida = contrasenaLogin.value.trim().length > 0;

  // Devolver el resultado
  return correoValido && contrasenaValida;
}

// Actualizar el estado del botón
function actualizarEstadoBoton() {
  botonLogin.disabled = !formularioEsValido();
}

// Revision de ambos campos
formularioLogin.addEventListener('input', actualizarEstadoBoton);

// Control de envío del formulario
// Escuchar el evento submit
formularioLogin.addEventListener('submit', function (evento) {
  // Evitar que la pagina se recargue
  evento.preventDefault();

  // Comprobar nuevamente los datos
  if (!formularioEsValido()) {
    // Mensaje si los datos son incorrectos
    alert('Escribe un correo válido y una contraseña.');
    return;
  }

  // Mostrar mensaje si esta correcto
  alert('Formulario correcto. Aquí se conectaría el inicio de sesión.');
});

// Estado inicial del boton
actualizarEstadoBoton();
