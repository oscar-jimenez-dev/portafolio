document.addEventListener('DOMContentLoaded', () => {
  const normalizar = (texto = '') =>
    texto
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const navbar = document.querySelector('.navbar');

  // Desplazamiento que respeta la altura de la barra fija superior
  const irAElemento = (elemento) => {
    if (!elemento) return;
    const altoNavbar = navbar ? navbar.offsetHeight : 70;
    const posicionDestino =
      elemento.getBoundingClientRect().top + window.scrollY - altoNavbar - 20;

    window.scrollTo({
      top: Math.max(0, posicionDestino),
      behavior: 'smooth',
    });
  };

  // 1. BOTONES DE PROYECTOS
  
  const botonesFiltro = document.querySelectorAll('.filtro-btn');
  const tarjetasProyecto = document.querySelectorAll('.proyecto-card');
  const gridProyectos = document.getElementById('lista-proyectos');

  if (botonesFiltro.length > 0 && tarjetasProyecto.length > 0) {
    let mensajeVacio = null;

    if (gridProyectos) {
      mensajeVacio = document.createElement('p');
      mensajeVacio.textContent = 'Aún no hay proyectos en esta categoría.';
      mensajeVacio.style.display = 'none';
      mensajeVacio.style.gridColumn = '1 / -1';
      mensajeVacio.style.color = 'var(--texto-suave)';
      gridProyectos.appendChild(mensajeVacio);
    }

    const filtrarYMostrar = (categoria, destinoHref = null, conScroll = false) => {
      const catBuscada = normalizar(categoria);
      let visibles = [];

      tarjetasProyecto.forEach((tarjeta) => {
        const catTarjeta = normalizar(tarjeta.dataset.categoria);
        const coincide = catBuscada === 'todos' || catTarjeta === catBuscada;

        tarjeta.classList.toggle('oculto', !coincide);
        tarjeta.classList.remove('destacado');
        tarjeta.style.display = coincide ? '' : 'none';

        if (coincide) {
          visibles.push(tarjeta);
          if (conScroll) {
            tarjeta.classList.remove('animar-entrada');
            void tarjeta.offsetWidth;
            tarjeta.classList.add('animar-entrada');
          }
        }
      });

      if (mensajeVacio) {
        mensajeVacio.style.display = visibles.length === 0 ? 'block' : 'none';
      }

      // Lleva al usuario directo al proyecto correspondiente y que se ilumine
      if (conScroll && visibles.length > 0) {
        let objetivo = null;

        if (destinoHref && destinoHref.startsWith('#')) {
          const candidato = document.querySelector(destinoHref);
          if (candidato && !candidato.classList.contains('oculto')) {
            objetivo = candidato;
          }
        }

        if (!objetivo) {
          objetivo = catBuscada === 'todos' ? gridProyectos : visibles[0];
        }

        irAElemento(objetivo);

        // Ilumina brevemente las tarjetas
        if (catBuscada !== 'todos') {
          visibles.forEach((tarjeta) => {
            tarjeta.classList.add('destacado');
            setTimeout(() => tarjeta.classList.remove('destacado'), 1300);
          });
        }
      }
    };

    botonesFiltro.forEach((boton) => {
      boton.addEventListener('click', (evento) => {
        evento.preventDefault();

        botonesFiltro.forEach((btn) => {
          btn.classList.remove('activo');
          btn.setAttribute('aria-pressed', 'false');
        });

        boton.classList.add('activo');
        boton.setAttribute('aria-pressed', 'true');

        const categoria = boton.dataset.categoria || boton.textContent;
        const destino = boton.getAttribute('href');
        filtrarYMostrar(categoria, destino, true);
      });
    });

    // Estado inicial sin mover el scroll al cargar la página
    const botonInicial =
      document.querySelector('.filtro-btn.activo') || botonesFiltro[0];
    if (botonInicial) {
      botonInicial.classList.add('activo');
      botonInicial.setAttribute('aria-pressed', 'true');
      filtrarYMostrar(
        botonInicial.dataset.categoria || botonInicial.textContent,
        null,
        false
      );
    }
  }

  
  // 2. Iluminacion de botones
  
  const enlacesNav = document.querySelectorAll('.nav-links a');
  const secciones = document.querySelectorAll('main section[id]');

  const marcarEnlaceActivo = (idSeccion) => {
    enlacesNav.forEach((enlace) => {
      const coincide = enlace.getAttribute('href') === `#${idSeccion}`;
      enlace.classList.toggle('enlace-activo', coincide);
    });
  };

  enlacesNav.forEach((enlace) => {
    enlace.addEventListener('click', () => {
      const destino = enlace.getAttribute('href') || '';
      if (destino.startsWith('#')) {
        marcarEnlaceActivo(destino.slice(1));
      }
    });
  });

  if (secciones.length > 0 && enlacesNav.length > 0) {
    const actualizarAlHacerScroll = () => {
      const llegoAlFinal =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 10;

      if (llegoAlFinal) {
        marcarEnlaceActivo(secciones[secciones.length - 1].id);
        return;
      }

      const posicion = window.scrollY + 140;
      let seccionActual = secciones[0].id;

      secciones.forEach((seccion) => {
        if (posicion >= seccion.offsetTop) {
          seccionActual = seccion.id;
        }
      });

      marcarEnlaceActivo(seccionActual);
    };

    window.addEventListener('scroll', actualizarAlHacerScroll, { passive: true });
    actualizarAlHacerScroll();
  }

  
  // 3. Menú de celular

  const btnMenu = document.getElementById('btn-menu');
  const navMenu = document.getElementById('nav-menu');

  if (btnMenu && navMenu) {
    const cerrarMenu = () => {
      navMenu.classList.remove('abierto');
      btnMenu.classList.remove('activo');
      btnMenu.setAttribute('aria-expanded', 'false');
    };

    btnMenu.addEventListener('click', (evento) => {
      evento.stopPropagation();
      const estaAbierto = navMenu.classList.toggle('abierto');
      btnMenu.classList.toggle('activo', estaAbierto);
      btnMenu.setAttribute('aria-expanded', String(estaAbierto));
    });

    enlacesNav.forEach((enlace) => {
      enlace.addEventListener('click', cerrarMenu);
    });

    document.addEventListener('click', (evento) => {
      if (
        navMenu.classList.contains('abierto') &&
        !navMenu.contains(evento.target) &&
        !btnMenu.contains(evento.target)
      ) {
        cerrarMenu();
      }
    });

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') {
        cerrarMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        cerrarMenu();
      }
    });
  }

  
  const btnTema = document.getElementById('btn-tema');

  const leerTema = () => {
    try {
      return localStorage.getItem('tema');
    } catch {
      return null;
    }
  };

  const guardarTema = (valor) => {
    try {
      localStorage.setItem('tema', valor);
    } catch {
     
    }
  };

  const aplicarTema = (esOscuro) => {
    document.body.classList.toggle('dark-mode', esOscuro);
    if (btnTema) {
      btnTema.textContent = esOscuro ? 'Modo claro' : 'Modo oscuro';
      btnTema.setAttribute('aria-pressed', String(esOscuro));
    }
  };

  aplicarTema(leerTema() === 'oscuro');

  if (btnTema) {
    btnTema.addEventListener('click', () => {
      const seraOscuro = !document.body.classList.contains('dark-mode');
      aplicarTema(seraOscuro);
      guardarTema(seraOscuro ? 'oscuro' : 'claro');
    });
  }

  // año automatico
  const anioEl = document.getElementById('anio');
  if (anioEl) {
    anioEl.textContent = new Date().getFullYear();
  }
});