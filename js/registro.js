// Seleccionar los elementos HTML
const formularioRegistro = document.querySelector('form');
const usuarioRegistro = document.querySelector('#usuario-registro');
const correoRegistro = document.querySelector('#correo-registro');
const contrasenaRegistro = document.querySelector('#contrasena-registro');
const confirmacionRegistro = document.querySelector('#confirmacion-registro');
const botonRegistro = document.querySelector('button[type="submit"]');

// Funcion para validar el formulario
function formularioEsValido() {
  // Validar el nombre de usuario
  const usuarioValido = usuarioRegistro.value.trim().length >= 3;
  // Validar el correo electronico
  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoRegistro.value.trim());
  // Validar la contrasena
  const contrasenaValida = contrasenaRegistro.value.length >= 8;
  // Devolver el resultado
  return usuarioValido && correoValido && contrasenaValida && confirmacionRegistro.value.length > 0;
}

// Actualizar el estado del boton
function actualizarEstadoBoton() {
  botonRegistro.disabled = !formularioEsValido();
}

// Revision de los campos
formularioRegistro.addEventListener('input', actualizarEstadoBoton);

// Control de envio del formulario
// Escuchar el evento submit
formularioRegistro.addEventListener('submit', function (evento) {
  // Evitar que la pagina se recargue
  evento.preventDefault();

  // Comprobar nuevamente los datos
  if (!formularioEsValido()) {
    // Mensaje si los datos son incorrectos
    alert('Completa todos los campos con datos validos.');
    return;
  }

  // Comprobar si las contrasenas coinciden
  if (contrasenaRegistro.value !== confirmacionRegistro.value) {
    // Mensaje si las contrasenas no coinciden
    alert('Las contrasenas no coinciden.');
    return;
  }

  // Mostrar mensaje si esta correcto
  alert('Formulario correcto. Aqui se conectaria el registro de la cuenta.');
});

// Estado inicial del boton
actualizarEstadoBoton();
